"""Build 186: the desktop app's own address and the guard in front of its bridge, checked on this computer (Linux) without a window.

    python3 -I tests/u_address186.py          (from the clavis folder)

The app file is made from platforms/desktop/app.py with app.json's names, as tools/make_apps.py makes it, and loaded as a module.
1. The page server: the app takes a free address and serves its page there, and nothing else; a request addressed to another name
   is refused; a second hold of the same address is refused; a program already holding the address stops the app (no window);
   a connection left idle, and every connection left open at the end, is ended at once (nothing lingers in TIME_WAIT).
2. The bridge: a small stand-in for pywebview (written here, with the same two callers as pywebview 6.2.1: WebKit's message handler
   on a Mac and WebView2's on Windows) passes calls through the guard. Only the app's own calls, by their exact names, from the app's
   own page itself, reach the dispatcher.
3. A tab never opens the app's own address, however it is spelled.
Invented content only.
"""
import http.client
import importlib.util
import json
import os
import re
import socket
import subprocess
import sys
import tempfile
import textwrap
import threading
import time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESULTS = [0, 0]


def ok(cond, what):
    RESULTS[0 if cond else 1] += 1
    print(("PASS " if cond else "FAIL ") + what, flush=True)


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def tokens():
    a = json.load(open(os.path.join(HERE, "app.json"), encoding="utf-8"))
    name, file = a["name"], a["file_name"]
    return {"NAME": name, "NAME_UPPER": name.upper(), "FILE": file, "DATA": a["data_folder"], "PORT": str(a["port"]),
            "PASS": str(a["pass"]), "BG": a.get("background", "#f5f2ea")}


def fill(text, tok):
    return re.sub(r"@@([A-Z_]+)@@", lambda m: tok[m.group(1)], text)


def time_waits(port):
    """Connections in TIME_WAIT whose local end is the given port (read from /proc/net/tcp)."""
    n = 0
    try:
        for line in open("/proc/net/tcp").read().splitlines()[1:]:
            parts = line.split()
            if len(parts) > 3 and parts[3] == "06" and int(parts[1].split(":")[1], 16) == port:
                n += 1
    except Exception:
        return -1
    return n


def raw(port, data, timeout=5):
    s = socket.create_connection(("127.0.0.1", port), timeout=timeout)
    s.sendall(data)
    out = b""
    try:
        while True:
            b = s.recv(65536)
            if not b:
                break
            out += b
            if b"\r\n\r\n" in out and b"Content-Length: 0" not in out and len(out) > 4096:
                break
    except Exception:
        pass
    s.close()
    return out


def main():
    tok = tokens()
    work = tempfile.mkdtemp(prefix="u186-")
    app_py = os.path.join(work, tok["FILE"] + "_app.py")
    with open(app_py, "w", encoding="utf-8") as fh:
        fh.write(fill(open(os.path.join(HERE, "platforms", "desktop", "app.py"), encoding="utf-8").read(), tok))
    page = os.path.join(work, tok["FILE"] + ".html")
    body = ('<!doctype html><html><head><meta charset="utf-8"><meta name="version" content="186"><title>Mireille</title></head>'
            '<body>' + ("Ana reads by the lantern. " * 4000) + '</body></html>').encode("utf-8")
    with open(page, "wb") as fh:
        fh.write(body)
    os.environ[tok["NAME_UPPER"] + "_TEST_CLOSE"] = "1"   # the app's own tests: nothing is said in a dialog
    spec = importlib.util.spec_from_file_location("app186", app_py)
    app = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(app)
    said = []
    app.log_problem = lambda tag, exc_info=None: said.append(str(tag))
    port = free_port()
    app.APP_PORT = port
    app.APP_URL = "http://127.0.0.1:%d%s" % (port, app.APP_PATH)
    app.IDLE_S = 1
    fname = tok["FILE"]

    # ---------------------------------------------------------------- 1. the page server
    t0 = time.monotonic()
    ok(app.own_the_address(page) is True, "the app takes its free address (%.2f s)" % (time.monotonic() - t0))
    ok(any("is this copy's own (held alone" in s for s in said), "and says how it holds it: %s" % [s for s in said if "address:" in s][-1:])

    def get(path, method="GET", headers=None):
        c = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
        c.request(method, path, headers=headers or {})
        r = c.getresponse()
        data = r.read()
        c.close()
        return r, data

    r, data = get("/%s.html" % fname)
    h = {k.lower(): v for k, v in r.getheaders()}
    ok(r.status == 200 and data == body, "the page, whole, at /%s.html (%d bytes)" % (fname, len(data)))
    ok(h.get("content-type") == "text/html; charset=utf-8" and h.get("x-content-type-options") == "nosniff",
       "named as a page, never guessed (%s, %s)" % (h.get("content-type"), h.get("x-content-type-options")))
    ok(h.get("x-frame-options") == "SAMEORIGIN" and h.get("content-security-policy") == "frame-ancestors 'self'",
       "no page elsewhere may hold it in a frame (%s; %s)" % (h.get("x-frame-options"), h.get("content-security-policy")))
    ok(h.get("cross-origin-resource-policy") == "same-origin" and "no-store" in h.get("cache-control", ""),
       "no page elsewhere may read it, and nothing keeps an old copy (%s; %s)" % (h.get("cross-origin-resource-policy"), h.get("cache-control")))
    ok(h.get("server") == tok["NAME"], "the server names only the app (%r)" % h.get("server"))
    r, data = get("/")
    ok(r.status == 200 and data == body, "the page at / too")
    r, data = get("/%s.html?cvwin=2&private=1" % fname)
    ok(r.status == 200 and data == body, "a second window's address (?cvwin=2) is the same page")
    r, data = get("/%s.html" % fname, "HEAD")
    ok(r.status == 200 and data == b"" and r.getheader("Content-Length") == str(len(body)), "HEAD: the length alone")
    for p in ("/%s_app.py" % fname, "/sw.js", "/../%s.html" % fname, "/%s.html/" % fname, "/vendor/x.js", "/js_api/1"):
        r, data = get(p)
        ok(r.status == 404, "nothing else is served: %s gives %d" % (p, r.status))
    r, data = get("/%s.html" % fname, headers={"Host": "evil.example:%d" % port})
    ok(r.status == 421, "a request addressed to another name (a page renaming itself 127.0.0.1) is refused (%d)" % r.status)
    r, data = get("/%s.html" % fname, headers={"Host": "127.0.0.1"})
    ok(r.status == 421, "and one without the app's port (%d)" % r.status)
    r, data = get("/%s.html" % fname, headers={"Host": "localhost:%d" % port})
    ok(r.status == 200, "localhost with the app's port is the app (%d)" % r.status)
    out = raw(port, b"GET /%s.html HTTP/1.0\r\n\r\n" % fname.encode())
    ok(out.startswith(b"HTTP/1.1 421"), "a request naming no host is refused (%r)" % out[:12])
    for m in ("POST", "PUT", "OPTIONS", "DELETE"):
        r, data = get("/%s.html" % fname, m)
        ok(r.status == 501, "%s is not answered (%d)" % (m, r.status))
    r, data = get("/%s.html" % fname, headers={"Range": "bytes=0-16383"})
    ok(r.status == 206 and data == body[:16384] and r.getheader("Content-Range") == "bytes 0-16383/%d" % len(body),
       "the start of the page alone, for build 137's question (%d, %s)" % (r.status, r.getheader("Content-Range")))
    ok(app.build_served_at(port) == (True, "186"), "build 137's question has its answer: %s" % (app.build_served_at(port),))
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    c.request("GET", "/%s.html" % fname)
    a = c.getresponse().read()
    sock1 = c.sock
    c.request("GET", "/")
    b = c.getresponse().read()
    ok(a == body and b == body and c.sock is sock1, "two pages on one connection kept open (as the web view keeps it)")
    c.close()

    # a second hold of the same address: refused while the app holds it
    try:
        s2 = app._page_server("own", False)
        s2.server_close()
        second = "taken"
    except OSError as e:
        second = "refused (%s)" % e.__class__.__name__
    ok(second.startswith("refused"), "no second hold of the same address while the app holds it: %s" % second)

    # a connection left idle: ended at once (RST), nothing lingers
    before = time_waits(port)
    s = socket.create_connection(("127.0.0.1", port), timeout=5)
    time.sleep(app.IDLE_S + 1.5)
    try:
        got = s.recv(10)
        idle = "closed quietly (%r)" % got
    except ConnectionResetError:
        idle = "ended at once"
    except Exception as e:
        idle = "other: %r" % e
    s.close()
    ok(idle == "ended at once", "a connection left idle is let go after %d s, ended at once: %s" % (app.IDLE_S, idle))
    ok(time_waits(port) == before == 0, "and nothing of it lingers on the app's side (TIME_WAIT: %d, before %d)" % (time_waits(port), before))

    # the end: every connection left open is ended at once; any that comes after too
    app.IDLE_S = 60
    held = [socket.create_connection(("127.0.0.1", port), timeout=5) for _ in range(3)]
    time.sleep(0.4)
    with app._OWN_LOCK:
        open_now = len(app._OWN["open"])
    app.release_the_address()
    ends = []
    for s in held:
        try:
            got = s.recv(10)
            ends.append("closed (%r)" % got)
        except ConnectionResetError:
            ends.append("reset")
        except Exception as e:
            ends.append(repr(e))
        s.close()
    ok(open_now >= 3 and ends == ["reset"] * 3, "at the end, every connection left open is ended at once (%d open: %s)" % (open_now, ends))
    late = socket.create_connection(("127.0.0.1", port), timeout=5)
    try:
        got = late.recv(10)
        lr = "closed (%r)" % got
    except ConnectionResetError:
        lr = "reset"
    late.close()
    ok(lr == "reset", "and one that comes after the end is ended at once too (%s)" % lr)
    time.sleep(0.3)
    ok(time_waits(port) == 0, "nothing lingers on the app's side after the end (TIME_WAIT: %d)" % time_waits(port))

    # another program holds the address first: the app stops, says so, and opens no window
    port2 = free_port()
    squat = socket.socket()
    squat.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    squat.bind(("127.0.0.1", port2))
    squat.listen(8)
    stop = []

    def answer():
        squat.settimeout(0.3)
        while not stop:
            try:
                c, _ = squat.accept()
                c.close()
            except Exception:
                pass
    threading.Thread(target=answer, daemon=True).start()
    probe = textwrap.dedent("""
        import importlib.util, sys, time
        spec = importlib.util.spec_from_file_location("app186b", sys.argv[1]); app = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(app); said = []
        app.log_problem = lambda tag, exc_info=None: said.append(str(tag))
        app.APP_PORT = int(sys.argv[3]); t0 = time.monotonic(); r = app.own_the_address(sys.argv[2])
        print("RESULT", r, round(time.monotonic() - t0, 1)); print("\\n".join(said))
    """)
    env = dict(os.environ)
    out = subprocess.run([sys.executable, "-I", "-c", probe, app_py, page, str(port2)], capture_output=True, text=True, timeout=60, env=env).stdout
    stop.append(1)
    squat.close()
    m = re.search(r"RESULT (\w+) ([\d.]+)", out)
    ok(m is not None and m.group(1) == "False", "another program already holds the address: the app does not open (%s)" % (m.group(0) if m else out[-300:]))
    ok("could not be taken" in out and "no window was opened" in out, "and says so in its log: %s" %
       ([l for l in out.splitlines() if "could not be taken" in l][:1],))
    ok(m is not None and 9.0 <= float(m.group(2)) <= 14.0, "after waiting about 10 seconds for an earlier copy that is closing (%s s)" % (m.group(2) if m else "?"))

    # ---------------------------------------------------------------- 2. the bridge
    stub = os.path.join(work, "stub")
    os.makedirs(os.path.join(stub, "webview", "platforms"))
    open(os.path.join(stub, "webview", "__init__.py"), "w").close()
    open(os.path.join(stub, "webview", "platforms", "__init__.py"), "w").close()
    with open(os.path.join(stub, "webview", "util.py"), "w") as fh:
        fh.write("CALLS = []\n\ndef js_bridge_call(window, func_name, param, value_id):\n    CALLS.append((func_name, param))\n")
    with open(os.path.join(stub, "webview", "platforms", "cocoa.py"), "w") as fh:   # as pywebview 6.2.1's BrowserView.JSBridge calls it
        fh.write(textwrap.dedent("""
            import json
            from webview.util import js_bridge_call
            class JSBridge:
                def __init__(self, window): self.window = window
                def userContentController_didReceiveScriptMessage_(self, controller, message):
                    body = json.loads(message.body())
                    js_bridge_call(self.window, body['funcName'], body['params'], body['id'])
        """))
    sys.path.insert(0, stub)
    import webview.util as wu
    import webview.platforms.cocoa as cocoa   # loaded before the guard: the guard must be set in it too
    ok(app.guard_the_bridge() is True, "the guard is set: %s" % [s for s in said if s.startswith("bridge: guarded")][-1:])
    with open(os.path.join(stub, "webview", "platforms", "edgechromium.py"), "w") as fh:   # as pywebview 6.2.1's EdgeChrome calls it
        fh.write(textwrap.dedent("""
            import json
            from webview.util import js_bridge_call
            class EdgeChrome:
                def __init__(self, window): self.pywebview_window = window
                def on_script_notify(self, _, args):
                    func_name, func_param, value_id = json.loads(args.get_WebMessageAsJson())
                    func_param = json.loads(func_param)
                    js_bridge_call(self.pywebview_window, func_name, func_param, value_id)
        """))
    import webview.platforms.edgechromium as edge   # loaded after the guard: it takes the guarded dispatcher from webview.util

    class URL:
        def __init__(self, u): self.u = u
        def absoluteString(self): return self.u

    class Req:
        def __init__(self, u): self.u = u
        def URL(self): return URL(self.u)

    class Frame:
        def __init__(self, main, u): self.main, self.u = main, u
        def isMainFrame(self): return self.main
        def request(self): return Req(self.u)

    class Message:
        def __init__(self, name, params, main, u): self.b, self.f = json.dumps({"funcName": name, "params": params, "id": "1"}), Frame(main, u)
        def body(self): return self.b
        def frameInfo(self): return self.f

    class Args:
        def __init__(self, name, params, src): self.m, self.Source = json.dumps([name, json.dumps(params), "1"]), src
        def get_WebMessageAsJson(self): return self.m

    class Win:
        uid = "master"
    mac, win = cocoa.JSBridge(Win()), edge.EdgeChrome(Win())
    home = app.APP_URL

    def mac_call(name, params, main=True, u=home):
        n = len(wu.CALLS)
        mac.userContentController_didReceiveScriptMessage_(None, Message(name, params, main, u))
        return len(wu.CALLS) > n

    def win_call(name, params, src=home):
        n = len(wu.CALLS)
        win.on_script_notify(None, Args(name, params, src))
        return len(wu.CALLS) > n

    ok(mac_call("tabs_open", ["https://example.org/"]), "Mac: the app's own call from its own page is answered")
    ok(mac_call("save_file", ["a.txt", "text/plain", ""], u=home + "?cvwin=2"), "Mac: and from a second window of the app")
    ok(mac_call("pywebviewAsyncCallback", ["1"]), "Mac: pywebview's own call from the app's page is answered")
    for name in ("_window.evaluate_js", "_window.load_url", "__init__.__globals__.update", "tabs_open.__func__.__globals__.update",
                 "_tabs", "__class__", "no_such_call", "tabs_open.__self__", ""):
        ok(not mac_call(name, ["window.__b186=1"]), "Mac: %r is refused" % name)
    ok(not mac_call("tabs_open", ["https://example.org/"], main=False), "Mac: a frame inside the app's page cannot call (the map's frame, a Studio page)")
    for u in ("https://evil.example/", "http://127.0.0.1:%d/other.html" % port, "http://localhost:%d/%s.html" % (port, fname),
              "http://127.0.0.1:%d/%s.html" % (port + 1, fname), "https://127.0.0.1:%d/%s.html" % (port, fname),
              "http://x@127.0.0.1:%d/%s.html" % (port, fname), "file:///tmp/%s.html" % fname, "about:blank", ""):
        ok(not mac_call("tabs_open", ["https://example.org/"], u=u), "Mac: a page at %r cannot call" % u)
    ok(win_call("web_get", ["https://example.org/", {}]), "Windows: the app's own call from its own page is answered")
    ok(not win_call("_window.evaluate_js", ["window.__b186=1"]), "Windows: a private name is refused")
    ok(not win_call("tabs_open", ["https://example.org/"], "https://evil.example/"), "Windows: a page at another address cannot call")
    n = len(wu.CALLS)
    wu.js_bridge_call(Win(), "tabs_open", ["https://example.org/"], "1")
    ok(len(wu.CALLS) == n, "a caller the guard does not know is checked by the window's address, and refused here (no window)")
    ok(wu.CALLS[0] == ("tabs_open", ["https://example.org/"]) and len(wu.CALLS) == 4, "only the 4 answered calls reached the dispatcher (%d)" % len(wu.CALLS))
    ok(any("refused '_window.evaluate_js' from http://127.0.0.1:%d (not one of the app's calls)" % port in s for s in said),
       "a refusal is written in the log, with the page's site alone")
    ok(any("(a frame inside the page)" in s for s in said) and any("from https://evil.example (a page at another address)" in s for s in said),
       "and says why: a frame, another address")
    ok(not any("/other.html" in s or "example.org" in s for s in said), "the log keeps no page's path or what was searched")
    ok(app.bridge_in_place() is True and any(s.startswith("bridge: in place in cocoa, edgechromium") for s in said),
       "once a page has loaded, the guard is found in place: %s" % [s for s in said if s.startswith("bridge: in place")][-1:])
    ok(sorted(app._BRIDGE["names"]) == sorted(n for n in vars(app.Api) if not n.startswith("_") and callable(getattr(app.Api, n))),
       "the calls answered are exactly the app's public ones (%d)" % len(app._BRIDGE["names"]))

    # ---------------------------------------------------------------- 3. a tab never opens the app's own address
    for u in ("http://127.0.0.1:%d/" % port, "http://127.1:%d/" % port, "http://2130706433:%d/" % port, "http://0x7f.1:%d/" % port,
              "http://localhost.:%d/" % port, "http://0.0.0.0:%d/" % port, "http://[::1]:%d/" % port, "http://LOCALHOST:%d/" % port):
        ok(app.tab_url_ok(u) is False, "a tab never opens the app's own address: %s" % u)
    for u in ("https://example.org/", "http://127.0.0.1:8080/", "http://example.com:%d/" % port, "http://deadbeef.cafe/"):
        ok(app.tab_url_ok(u) is True, "a page elsewhere opens in a tab: %s" % u)
    for u in (home, home + "?cvwin=3", "http://127.0.0.1:%d/" % port):
        ok(app.is_app_address(u), "the app's own address: %s" % u)

    print("u_address186: %d passed, %d failed" % tuple(RESULTS))
    return 0 if RESULTS[1] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
