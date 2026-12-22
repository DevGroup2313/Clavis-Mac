"""Clavis's local service: lets another app on this computer (Othello) search and read pages through Clavis.

No AI is used here: searching asks the same open indexes as Clavis's page, and reading fetches one page,
takes out its main text, its details and the links it cites, and hands them over. Nothing read is kept.

It listens on 127.0.0.1 only and answers only requests that carry the key written in service.json in
Clavis's own folder (readable by this computer's user alone). It honours each site's robots.txt, waits
between requests to the same site, refuses addresses on the local network, and names itself honestly.

    POST /v1/search {"q": "...", "sources": ["gdelt", "wikipedia", "hn", "marginalia"], "max": 10}
    POST /v1/read   {"url": "https://..."}
    POST /v1/browse {"url": "https://...", "capture": {"to": "http://127.0.0.1:PORT/...", "key": "...", "label": "..."}}
    GET  /v1/status
"""

from __future__ import annotations

import ipaddress
import json
import os
import re
import secrets
import socket
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 42072                 # beside Clavis's own address (42071)
MAX_PAGE = 5_000_000         # bytes read from one page at most
MAX_TEXT = 200_000           # characters of main text handed over at most
SAME_SITE_GAP = 2.0          # seconds between two requests to the same site
TIMEOUT = 20
VERSION = "1"
STATE: dict = {"browse": None, "agent": "Clavis", "server": None, "key": None}
_last_hit: dict[str, float] = {}
_robots: dict[str, tuple[float, urllib.robotparser.RobotFileParser | None]] = {}
_lock = threading.Lock()


class Refused(Exception):
    """The request is not allowed (robots.txt, a local address, a page that is not a web page)."""


# ------------------------------------------------------------------ fetching politely

def user_agent() -> str:
    return f"{STATE['agent']} (+https://github.com/DevGroup2313/clavis-mac; reads pages for a person)"


def _ssl_context():
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return ssl.create_default_context()


def check_address(url: str) -> urllib.parse.SplitResult:
    """Only public http(s) addresses: never this computer or the local network."""
    u = urllib.parse.urlsplit(url)
    if u.scheme not in ("http", "https") or not u.hostname or u.username or u.password or len(url) > 8192:
        raise Refused("only public http or https addresses can be read")
    try:
        infos = socket.getaddrinfo(u.hostname, u.port or (443 if u.scheme == "https" else 80), proto=socket.IPPROTO_TCP)
    except socket.gaierror:
        raise Refused(f"the address {u.hostname} could not be found")
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            raise Refused("addresses on this computer or the local network are not read")
    return u


def _wait_turn(host: str) -> None:
    with _lock:
        wait = _last_hit.get(host, 0) + SAME_SITE_GAP - time.time()
        _last_hit[host] = max(time.time(), _last_hit.get(host, 0) + SAME_SITE_GAP)
    if wait > 0:
        time.sleep(wait)


class _CheckedRedirects(urllib.request.HTTPRedirectHandler):
    """Each redirect is checked before it is followed, so a page cannot send Clavis to this computer or the local network."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        check_address(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _open(url: str, accept: str, limit: int):
    req = urllib.request.Request(url, headers={"User-Agent": user_agent(), "Accept": accept,
                                               "Accept-Language": "en;q=0.9, *;q=0.5"})
    opener = urllib.request.build_opener(_CheckedRedirects(), urllib.request.HTTPSHandler(context=_ssl_context()))
    with opener.open(req, timeout=TIMEOUT) as r:
        data = r.read(limit + 1)
        return r, data


def robots_allow(url: str) -> bool:
    u = urllib.parse.urlsplit(url)
    root = f"{u.scheme}://{u.netloc}"
    now = time.time()
    cached = _robots.get(root)
    if cached is None or now - cached[0] > 3600:
        parser = urllib.robotparser.RobotFileParser()
        try:
            _wait_turn(u.netloc)
            r, data = _open(root + "/robots.txt", "text/plain", 500_000)
            parser.parse(data.decode("utf-8", "replace").splitlines())
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                parser.disallow_all = True   # the site refuses robots.txt itself: treat as "keep out"
            else:
                parser.allow_all = True      # no robots.txt: everything may be read
        except Exception:
            parser = None                    # unreachable: decided below
        _robots[root] = (now, parser)
        cached = _robots[root]
    parser = cached[1]
    if parser is None:
        return True
    return parser.can_fetch("Clavis", url)


# ------------------------------------------------------------------ reading one page (no AI)

SKIP_TAGS = {"script", "style", "noscript", "svg", "nav", "header", "footer", "aside", "form", "button", "select",
             "iframe", "template", "dialog"}
NOISE = re.compile(r"(^|[\s_-])(nav|menu|footer|header|sidebar|cookie|consent|subscribe|newsletter|related|promo|advert|"
                   r"banner|share|social|comment|breadcrumb|popup|modal|paywall|signup|outbrain|taboola)([\s_-]|$)", re.I)
BLOCKS = {"p", "h1", "h2", "h3", "h4", "li", "blockquote", "pre", "figcaption"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class PageReader(HTMLParser):
    def __init__(self, base: str):
        super().__init__(convert_charrefs=True)
        self.base = base
        self.meta: dict = {}
        self.ld: list[str] = []
        self.title = ""
        self.blocks: list[dict] = []
        self._stack: list[tuple[str, bool]] = []   # (tag, is noise)
        self._in_title = False
        self._in_ld = False
        self._ld_buf: list[str] = []
        self._block: dict | None = None
        self._article = 0
        self._link: dict | None = None
        self.lang = ""

    def _hidden(self) -> bool:
        return any(noise for _t, noise in self._stack)

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "html":
            self.lang = a.get("lang", "")[:12]
        if tag == "meta":
            key = (a.get("property") or a.get("name") or a.get("itemprop") or "").lower()
            if key and a.get("content"):
                self.meta.setdefault(key, a["content"].strip())
            return
        if tag == "link" and a.get("rel", "").lower() == "canonical" and a.get("href"):
            self.meta.setdefault("canonical", urllib.parse.urljoin(self.base, a["href"]))
            return
        if tag == "title":
            self._in_title = True
        if tag == "script" and "ld+json" in a.get("type", "").lower():
            self._in_ld, self._ld_buf = True, []
        if tag in VOID:
            return
        noise = tag in SKIP_TAGS or bool(NOISE.search(a.get("class", "") + " " + a.get("id", ""))) or \
            a.get("role", "") in ("navigation", "banner", "contentinfo", "complementary") or "hidden" in a or \
            a.get("aria-hidden") == "true"
        if tag in ("article", "main") and not noise:
            self._article += 1
        self._stack.append((tag, noise))
        if tag in BLOCKS and not self._hidden() and self._block is None:
            self._block = {"tag": tag, "text": [], "links": [], "in_article": self._article > 0}
        if tag == "a" and self._block is not None and a.get("href"):
            href = urllib.parse.urljoin(self.base, a["href"])
            if href.startswith(("http://", "https://")):
                self._link = {"url": href.split("#")[0], "text": []}

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag == "script" and self._in_ld:
            self._in_ld = False
            self.ld.append("".join(self._ld_buf))
        if tag == "a" and self._link is not None and self._block is not None:
            text = " ".join("".join(self._link["text"]).split())
            if text:
                self._block["links"].append({"url": self._link["url"], "text": text[:200]})
            self._link = None
        if self._block is not None and tag == self._block["tag"]:
            text = " ".join("".join(self._block["text"]).split())
            if text:
                self.blocks.append({**self._block, "text": text})
            self._block = None
        for i in range(len(self._stack) - 1, -1, -1):  # close up to the matching tag (pages are often untidy)
            if self._stack[i][0] == tag:
                if tag in ("article", "main") and not self._stack[i][1]:
                    self._article = max(0, self._article - 1)
                del self._stack[i:]
                break

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._in_ld:
            self._ld_buf.append(data)
            return
        if self._block is not None and not self._hidden():
            self._block["text"].append(data)
            if self._link is not None:
                self._link["text"].append(data)


def _ld_article(chunks: list[str]) -> dict:
    """The news article described in the page's JSON-LD (headline, dates, authors, publisher), if any."""
    def walk(node):
        if isinstance(node, list):
            for n in node:
                yield from walk(n)
        elif isinstance(node, dict):
            yield node
            for key in ("@graph", "mainEntity", "itemListElement"):
                if key in node:
                    yield from walk(node[key])
    for chunk in chunks:
        try:
            data = json.loads(chunk.strip())
        except ValueError:
            continue
        for node in walk(data):
            kind = node.get("@type")
            kinds = kind if isinstance(kind, list) else [kind]
            if any(str(k).endswith(("NewsArticle", "Article", "BlogPosting", "Report")) for k in kinds if k):
                authors = node.get("author") or []
                authors = authors if isinstance(authors, list) else [authors]
                names = [a.get("name") if isinstance(a, dict) else str(a) for a in authors]
                pub = node.get("publisher") or {}
                return {"headline": node.get("headline"), "published": node.get("datePublished"),
                        "modified": node.get("dateModified"), "authors": [n for n in names if n][:10],
                        "publisher": pub.get("name") if isinstance(pub, dict) else None}
    return {}


def extract(html: str, url: str) -> dict:
    reader = PageReader(url)
    try:
        reader.feed(html)
        reader.close()
    except Exception:
        pass   # an untidy page still gives what was read so far
    blocks = reader.blocks
    inside = [b for b in blocks if b["in_article"]]
    chosen = inside if sum(len(b["text"]) for b in inside) >= 500 else \
        [b for b in blocks if len(b["text"]) >= 60 or b["tag"] in ("h1", "h2", "h3")]
    lines, total = [], 0
    for b in chosen:
        line = ("## " + b["text"]) if b["tag"] in ("h1", "h2", "h3") else ("> " + b["text"]) if b["tag"] == "blockquote" else b["text"]
        if total + len(line) > MAX_TEXT:
            break
        lines.append(line)
        total += len(line) + 2
    host = urllib.parse.urlsplit(url).hostname or ""
    site = host[4:] if host.startswith("www.") else host
    links, seen = [], set()
    for b in chosen:
        for link in b["links"]:
            if link["url"] in seen:
                continue
            seen.add(link["url"])
            lh = urllib.parse.urlsplit(link["url"]).hostname or ""
            links.append({**link, "outside": not (lh == host or lh.endswith("." + site))})
    ld = _ld_article(reader.ld)
    m = reader.meta
    text = "\n\n".join(lines)
    out = {
        "url": url, "canonical": m.get("canonical"), "site": m.get("og:site_name") or ld.get("publisher") or site,
        "title": (ld.get("headline") or m.get("og:title") or reader.title or "").strip()[:500],
        "description": (m.get("og:description") or m.get("description") or "")[:1000],
        "published": ld.get("published") or m.get("article:published_time") or m.get("datepublished") or m.get("date"),
        "modified": ld.get("modified") or m.get("article:modified_time"),
        "authors": ld.get("authors") or ([m["author"]] if m.get("author") else []),
        "language": reader.lang or m.get("og:locale", ""), "text": text, "characters": len(text),
        "links": links[:200], "note": None,
    }
    if len(text) < 400:
        out["note"] = ("Little text was found: the page may need a subscription, a consent click, or builds its "
                       "text with scripts. Only the page's details could be read.")
    return out


def read_page(url: str) -> dict:
    u = check_address(url)
    if not robots_allow(url):
        raise Refused(f"{u.hostname} asks robots not to read this page (robots.txt), so Clavis does not")
    _wait_turn(u.netloc)
    try:
        r, data = _open(url, "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5", MAX_PAGE)
    except urllib.error.HTTPError as e:
        return {"url": url, "status": e.code, "error": f"the site answered HTTP {e.code}"}
    final = r.geturl()
    if final != url:
        check_address(final)
        if not robots_allow(final):
            raise Refused("the page moved to an address that robots.txt keeps closed")
    ctype = (r.headers.get("Content-Type") or "").lower()
    if "html" not in ctype and "xml" not in ctype:
        raise Refused(f"this is not a web page ({ctype or 'unknown type'}); Clavis reads web pages only")
    if len(data) > MAX_PAGE:
        data = data[:MAX_PAGE]
    charset = r.headers.get_content_charset() or "utf-8"
    try:
        html = data.decode(charset, "replace")
    except LookupError:
        html = data.decode("utf-8", "replace")
    out = extract(html, final)
    out.update(status=int(r.status), fetched_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), robots="allowed")
    return out


# ------------------------------------------------------------------ searching (the same open indexes as the page)

def _get_json(url: str, headers: dict | None = None) -> dict:
    u = urllib.parse.urlsplit(url)
    _wait_turn(u.netloc)
    req = urllib.request.Request(url, headers={"User-Agent": user_agent(), "Accept": "application/json", **(headers or {})})
    with urllib.request.urlopen(req, timeout=TIMEOUT, context=_ssl_context()) as r:
        return json.loads(r.read(3_000_000).decode("utf-8", "replace") or "{}")


def _strip(html: str) -> str:
    return " ".join(re.sub(r"<[^>]+>", " ", html or "").split())


def search_gdelt(q: str, n: int) -> list[dict]:
    d = _get_json("https://api.gdeltproject.org/api/v2/doc/doc?" + urllib.parse.urlencode(
        {"query": q, "mode": "artlist", "format": "json", "sort": "hybridrel", "maxrecords": min(n, 75)}))
    out = []
    for a in d.get("articles") or []:
        seen = a.get("seendate") or ""
        m = re.match(r"(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z", seen)
        out.append({"source": "gdelt", "title": a.get("title"), "url": a.get("url"), "site": a.get("domain"),
                    "date": f"{m[1]}-{m[2]}-{m[3]}T{m[4]}:{m[5]}:{m[6]}Z" if m else None, "date_is": "first seen by GDELT",
                    "language": a.get("language"), "country": a.get("sourcecountry")})
    return out


def search_wikipedia(q: str, n: int, lang: str = "en") -> list[dict]:
    d = _get_json(f"https://{lang}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "query", "list": "search", "srsearch": q, "format": "json", "srlimit": min(n, 20)}))
    return [{"source": "wikipedia", "title": r["title"], "snippet": _strip(r.get("snippet", "")),
             "url": f"https://{lang}.wikipedia.org/wiki/" + urllib.parse.quote(r["title"].replace(" ", "_")),
             "date": r.get("timestamp"), "date_is": "last edited"} for r in (d.get("query") or {}).get("search", [])]


def search_hn(q: str, n: int) -> list[dict]:
    d = _get_json("https://hn.algolia.com/api/v1/search?" + urllib.parse.urlencode({"query": q, "tags": "story",
                                                                                   "hitsPerPage": min(n, 30)}))
    return [{"source": "hn", "title": h.get("title"), "url": h.get("url") or f"https://news.ycombinator.com/item?id={h['objectID']}",
             "date": h.get("created_at"), "discussion": f"https://news.ycombinator.com/item?id={h['objectID']}"}
            for h in d.get("hits") or [] if h.get("title")]


def search_marginalia(q: str, n: int, key: str = "public") -> list[dict]:
    d = _get_json("https://api2.marginalia-search.com/search?" + urllib.parse.urlencode({"query": q, "count": min(n, 20), "dc": 2}),
                  headers={"API-Key": key or "public"})
    return [{"source": "marginalia", "title": r.get("title"), "url": r.get("url"), "snippet": r.get("description")}
            for r in d.get("results") or []]


SOURCES = {"gdelt": search_gdelt, "wikipedia": search_wikipedia, "hn": search_hn, "marginalia": search_marginalia}


def search(q: str, sources: list[str] | None = None, n: int = 10) -> dict:
    q = " ".join(str(q or "").split())[:500]
    if not q:
        raise Refused("nothing to search for")
    results, problems = [], {}
    for name in sources or ["gdelt", "wikipedia", "hn"]:
        fn = SOURCES.get(name)
        if fn is None:
            problems[name] = "unknown source"
            continue
        try:
            results += fn(q, n)
        except urllib.error.HTTPError as e:
            problems[name] = f"HTTP {e.code}" + (" (busy: try again later)" if e.code == 429 else "")
        except Exception as e:
            problems[name] = str(e)[:200]
    return {"query": q, "results": results, "problems": problems}


# ------------------------------------------------------------------ the local server

class Handler(BaseHTTPRequestHandler):
    server_version = "ClavisService/" + VERSION

    def log_message(self, *args):
        pass

    def _send(self, code: int, data: dict) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _allowed(self) -> bool:
        host = (self.headers.get("Host") or "").split(":")[0]
        if host not in ("127.0.0.1", "localhost"):          # a web page cannot reach us by another name
            return False
        if self.headers.get("Origin"):                       # web pages are refused; apps send no Origin
            return False
        given = self.headers.get("X-Clavis-Key") or ""
        return bool(STATE["key"]) and secrets.compare_digest(given, STATE["key"])

    def do_GET(self):
        if not self._allowed():
            return self._send(403, {"error": "not allowed"})
        if self.path == "/v1/status":
            return self._send(200, {"name": "Clavis", "service": VERSION, "abilities": ["search", "read", "browse"],
                                    "sources": sorted(SOURCES), "browse": STATE["browse"] is not None})
        self._send(404, {"error": "not found"})

    def do_POST(self):
        if not self._allowed():
            return self._send(403, {"error": "not allowed"})
        try:
            length = min(int(self.headers.get("Content-Length") or 0), 100_000)
            body = json.loads(self.rfile.read(length) or b"{}")
        except ValueError:
            return self._send(400, {"error": "the request is not JSON"})
        try:
            if self.path == "/v1/search":
                return self._send(200, search(body.get("q"), body.get("sources"), int(body.get("max") or 10)))
            if self.path == "/v1/read":
                return self._send(200, read_page(str(body.get("url") or "")))
            if self.path == "/v1/browse":
                if STATE["browse"] is None:
                    return self._send(409, {"error": "Clavis's window is not open, so it cannot browse"})
                capture = body.get("capture")
                if capture is not None:
                    to = urllib.parse.urlsplit(str(capture.get("to") or ""))
                    if to.scheme != "http" or to.hostname != "127.0.0.1":
                        raise Refused("saved posts may only go to an app on this computer")
                ok = STATE["browse"](str(body.get("url") or ""), capture)
                return self._send(200 if ok else 400, {"opened": bool(ok)})
        except Refused as e:
            return self._send(422, {"refused": str(e)})
        except Exception as e:
            return self._send(502, {"error": str(e)[:300]})
        self._send(404, {"error": "not found"})


def start(folder: str | None, agent: str = "Clavis", browse=None, port: int = PORT) -> dict | None:
    """Start the service in the background and write service.json (address and key) for apps on this computer."""
    STATE.update(agent=agent, browse=browse, key=secrets.token_urlsafe(32))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    except OSError:
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)   # the usual address is taken: any free one
    STATE["server"] = server
    threading.Thread(target=server.serve_forever, name="clavis-service", daemon=True).start()
    info = {"url": f"http://127.0.0.1:{server.server_address[1]}", "key": STATE["key"], "service": VERSION,
            "pid": os.getpid()}
    if folder:
        path = os.path.join(folder, "service.json")
        try:
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "w") as fh:
                json.dump(info, fh)
            info["file"] = path
        except OSError:
            pass
    return info


def stop() -> None:
    server = STATE.get("server")
    if server:
        server.shutdown()
        STATE["server"] = None
