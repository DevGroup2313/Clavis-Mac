"""Clavis build 146: the Mac and Windows apps ask Brave Search and her SearXNG for the page (platforms/desktop/app.py web_get), and nothing else.
python3 -I tests/t_web_get.py   (no network: the app's request is stood in for)"""
import re, sys, types, os, urllib.request
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "platforms", "desktop", "app.py"), encoding="utf-8").read()
src = re.sub(r"@@(\w+)@@", lambda m: "42071" if m.group(1) == "PORT" else "146" if m.group(1) == "PASS" else "Clavis", src)
m = types.ModuleType("clavisapp"); m.__file__ = os.path.join(HERE, "x.py")
exec(compile(src, "app.py", "exec"), m.__dict__)
passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)
ok(m.web_allowed("https://api.search.brave.com/res/v1/web/search?q=a"), "Brave's web search is allowed")
ok(not m.web_allowed("http://api.search.brave.com/res/v1/web/search?q=a"), "Brave over plain http is refused")
ok(m.web_allowed("http://mac-mini.local:8888/search?q=a&format=json"), "her SearXNG in its JSON form is allowed")
ok(not m.web_allowed("http://mac-mini.local:8888/search?q=a"), "a SearXNG search without JSON is refused")
ok(not m.web_allowed("https://evil.example/steal?format=json"), "any other path is refused")
ok(not m.web_allowed("https://user:pw@api.search.brave.com/res/v1/web/search"), "an address carrying a password is refused")
ok(not m.web_allowed("file:///etc/passwd"), "a file is refused")
ok(m.web_get("https://evil.example/x") == {"status": 0, "error": "not allowed"}, "web_get refuses what is not allowed")
seen = {}
class R:
    status = 200
    def __init__(s, d): s.d = d
    def read(s, n): return s.d
    def __enter__(s): return s
    def __exit__(s, *a): return False
def fake(req, timeout=0, context=None):
    seen["h"] = dict(req.header_items()); seen["url"] = req.full_url; seen["t"] = timeout; return R(b'{"web":{"results":[]}}')
urllib.request.urlopen = fake
r = m.web_get("http://searx.local/search?q=a&format=json", {"X-Subscription-Token": "KEY", "Accept": "application/json"})
ok(r["status"] == 200 and "X-subscription-token" not in seen["h"], "her Brave key never goes to SearXNG")
r = m.web_get("https://api.search.brave.com/res/v1/web/search?q=a", {"X-Subscription-Token": "KEY", "Evil": "x"})
ok(seen["h"].get("X-subscription-token") == "KEY" and "Evil" not in seen["h"] and seen["t"] == 15, "the key goes to Brave, no other header passes, 15 seconds at most")
ok(m.Api().web_get("https://evil.example/x", {})["error"] == "not allowed", "the page's bridge (Api.web_get) refuses what is not allowed")
print("%d passed, %d failed" % (passed, failed)); sys.exit(1 if failed else 0)
