"""Clavis build 147: the Mac and Windows apps' tabs (platforms/desktop/app.py: TabHost, tab_url_ok, new_window, the Mac's keys).
The platform's own web views are stood in for here (GitHub's Mac and PC run the real ones: @@NAME_UPPER@@_TEST_TABS in the builds).
python3 -I tests/t_tabs_host.py"""
import json, os, re, subprocess, sys, tempfile, threading, time, types
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "platforms", "desktop", "app.py"), encoding="utf-8").read()
src = re.sub(r"@@(\w+)@@", lambda m: "42071" if m.group(1) == "PORT" else "147" if m.group(1) == "PASS" else "clavis" if m.group(1) == "FILE" else "Clavis", src)
m = types.ModuleType("clavisapp"); m.__file__ = os.path.join(HERE, "x.py")
exec(compile(src, "app.py", "exec"), m.__dict__)
m.log_problem = lambda *a, **k: None
passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)

print("1. which pages a tab may open")
U = m.tab_url_ok
ok(U("https://example.com/a?b=c") and U("http://example.org/"), "a page on the web, by https or http")
ok(not U("http://127.0.0.1:42071/clavis.html") and not U("http://localhost:42071/") and not U("http://[::1]:42071/x"), "never Clavis's own address")
ok(U("http://127.0.0.1:8888/search"), "another address on this computer (her own SearXNG, say) is a page like any other")
ok(not U("https://user:pw@example.com/") and not U("javascript:alert(1)") and not U("file:///etc/passwd") and not U("data:text/html,hi"),
   "no name and password in an address, no script, no file, no data")
ok(not U("https://example.com/" + "a" * 9000), "nothing longer than a browser keeps")

class Ev:
    def __init__(self): self.h = []
    def __iadd__(self, f): self.h.append(f); return self
    def fire(self):
        for f in self.h: f()
class Win:
    def __init__(self):
        self.events = types.SimpleNamespace(loaded=Ev(), closing=Ev()); self.js = []; self.titles = []; self.uid = "master"; self.real_url = "http://127.0.0.1:42071/clavis.html"
    def run_js(self, code): self.js.append(code)
    def set_title(self, t): self.titles.append(t)
class Native:
    def __init__(self, host): self.host = host; self.calls = []
    def on_ui(self, fn): fn()
    def _sync(self, fn): return fn()
    def create(self, tid, url): self.calls.append(("create", tid, url)); self.host.views[tid] = ("view", None)
    def destroy(self, tid): self.calls.append(("destroy", tid)); self.host.views.pop(tid, None)
    def show(self, tid, hidden=False): self.calls.append(("show", tid, hidden))
    def place(self, r): self.calls.append(("place", r))
    def go(self, tid, what): self.calls.append(("go", tid, what))
    def load(self, tid, url): self.calls.append(("load", tid, url))
    def snapshot(self, tid, done): self.calls.append(("snap", tid)); done("data:image/jpeg;base64,AAAA")
def pushed(w, wait=1.0):
    t0 = time.time()
    while time.time() - t0 < wait:
        time.sleep(0.05)
    out = []
    for code in w.js:
        mm = re.match(r"window\.LV&&LV\.tabs&&LV\.tabs\.native\((.*)\);void 0$", code, re.S)
        if mm: out.append(json.loads(mm.group(1)))
    return out

print("2. a window's tabs")
w = Win(); host = m.TabHost(w, 1); n = Native(host); host.native = n
s = host.hello()
ok(s["ok"] is True and s["tabs"] == [] and s["active"] == 0 and s["win"] == 1, "hello: tabs are here, none open, Clavis shown")
a = host.open("https://example.com/", True)
ok(a > 0 and ("create", a, "https://example.com/") in n.calls and ("show", a, False) in n.calls and host.active == a, "a page opens in a tab of its own and shows")
ok(host.open("http://127.0.0.1:42071/clavis.html", True) == 0 and host.open("javascript:x", True) == 0, "Clavis's own page and scripts are refused")
b = host.open("https://example.org/", False)
ok(b > a and host.active == a and ("show", b, False) not in n.calls, "a tab opened behind waits, unseen")
ok(host.show(999) and host.active == 0, "an unknown tab shows Clavis")
host.show(b); ok(host.active == b, "a chosen tab shows")
host.layout({"x": 0, "y": 98.4, "w": 1180, "h": 742, "dpr": 2})
ok(host.rect == (0.0, 98.4, 1180.0, 742.0, 2.0) and n.calls[-1][0] == "place", "the hole is kept and the views laid there")
host.layout({"x": 0, "y": 0, "w": -5, "h": 10, "dpr": 99}); ok(host.rect[2] == 0 and host.rect[4] == 4.0, "a hole is never negative, its scale kept sane")
host.close(b, a); ok(b not in host.info and ("destroy", b) in n.calls and host.active == a, "a tab closed goes, its neighbour shows")
host.go(a, "reload"); host.go(a, "format c:"); ok(("go", a, "reload") in n.calls and ("go", a, "format c:") not in n.calls, "back, forward, reload, stop, and nothing else")
ok(host.load(a, "https://example.net/") and not host.load(a, "file:///x"), "a typed address loads in the tab; a file does not")

print("3. Clavis over the page")
n.calls.clear(); host.lower(True); time.sleep(0.3)
ok(("snap", a) in n.calls and ("show", a, True) in n.calls and host.lowered, "a still picture first, then the page set aside")
ok(any(e.get("t") == "snap" and e.get("id") == a and e["src"].startswith("data:image/jpeg") for e in pushed(w, 0.3)), "the picture reaches the page")
n.calls.clear(); host.lower(False); ok(("show", a, False) in n.calls and not host.lowered, "the live page comes back")
host.show(a); host.lower(True); host.show(0); n.calls.clear(); host.show(a); ok(("show", a, True) in n.calls, "while lowered, a tab chosen stays set aside")
host.lower(False)
# build 172: Clavis's parts over the live page, each with its corners' radius; a platform that cuts them out of the page's view is asked to
n.cut = lambda: n.calls.append(("cut",))
n.calls.clear(); host.set_solid({"rects": [[100, 120, 48, 48, 24], [300, 300, 200, 150]], "modal": False})
ok(host.solid["rects"] == [(100.0, 120.0, 48.0, 48.0, 24.0), (300.0, 300.0, 200.0, 150.0, 0.0)] and not host.solid["modal"] and ("cut",) in n.calls,
   "build 172: each part kept with its corners' radius (none given: square), and the platform asked to cut them out of the page's view")
host.layout({"x": 0, "y": 98, "w": 1180, "h": 742, "dpr": 1})
ok(host.passes(50, 500) and not host.passes(120, 140) and not host.passes(350, 350) and not host.passes(50, 20),
   "build 172: the pointer passes to the page beside them, never on them nor above the page")
host.set_solid({"rects": [[0, 0, 1180, 840]], "modal": True}); ok(host.solid["modal"] and not host.passes(50, 500), "a sheet over it all takes every press")
host.set_solid({"rects": [["x", 1, 2, 3]]}); ok(host.solid["rects"] == [], "a part not given as numbers is no part")
host.set_solid({"rects": [], "modal": False}); del n.cut

print("4. what a tab tells, and its keys")
w.js.clear(); w.titles.clear()
host.told(a, title="Example Domain", url="https://example.com/", loading=False, back=True, evil="x")
ev = [e for e in pushed(w, 0.4) if e.get("t") == "tab"]
ok(ev and ev[-1]["title"] == "Example Domain" and ev[-1]["back"] is True and "evil" not in ev[-1], "title, address and history reach the strip; nothing else")
time.sleep(0.2); ok(any("Example Domain · Clavis" == t for t in w.titles), "the window takes the page's title")
w.js.clear(); host.key("newwin"); host.key("reopen"); host.key("close"); host.key("nth3"); host.key("newwin", trusted=True)
k = [e["cmd"] for e in pushed(w, 0.4) if e.get("t") == "key"]
ok(k == ["close", "nth3", "newwin"], "a page may press close or a tab's number; only the app's own keys open a window (%s)" % k)
c = host.open("https://example.edu/", True); w.js.clear(); host.closed_by_page(c)
e = [x for x in pushed(w, 0.4) if x.get("t") == "close"]
ok(e and e[0]["id"] == c and e[0]["active"] == a and host.active == a, "a page that closes itself: its tab goes, the one before shows")
host.show(a); host.page_loaded(); ok(host.active == 0 and ("show", 0, False) in n.calls, "Clavis's page reloads (the lock): Clavis alone shows")
s = host.hello(); ok([t["id"] for t in s["tabs"]] == [a] and s["tabs"][0]["title"] == "Example Domain", "hello again: the open tabs come back to the page")

print("5. a new window")
made = []
fake = types.ModuleType("webview")
def create_window(title, url, **kw): made.append((title, url, kw)); return Win()
fake.create_window = create_window; fake.windows = [w]
sys.modules["webview"] = fake
ok(m.new_window("https://example.net/", w) and made and made[-1][1].startswith("http://127.0.0.1:42071/clavis.html?cvwin="), "Clavis's page again, marked as a window of its own")
h2 = m._TAB_STATE["hosts"][-1]
ok(h2.pending == "https://example.net/" and made[-1][2].get("js_api") is not None and made[-1][2]["js_api"]._host is h2, "its page is opened in its first tab once it says hello")
ok(m.new_window("file:///etc/passwd", w) and m._TAB_STATE["hosts"][-1].pending == "", "a window asked for with a file opens Clavis alone")

print("6. the Mac's keys (read from the key, not from the page)")
fakeAK = types.ModuleType("AppKit"); fakeAK.NSEventModifierFlagCommand = 1 << 20; fakeAK.NSEventModifierFlagControl = 1 << 18
fakeAK.NSEventModifierFlagShift = 1 << 17; fakeAK.NSEventModifierFlagOption = 1 << 19; sys.modules["AppKit"] = fakeAK
class K:
    def __init__(self, ch, code=0, cmd=False, ctrl=False, shift=False, alt=False):
        self.f = (cmd and 1 << 20) | (ctrl and 1 << 18) | (shift and 1 << 17) | (alt and 1 << 19); self.ch = ch; self.code = code
    def modifierFlags(self): return self.f
    def charactersIgnoringModifiers(self): return self.ch
    def keyCode(self): return self.code
C = m._mac_key_cmd
got = [C(K("t", cmd=True)), C(K("t", cmd=True, shift=True)), C(K("w", cmd=True)), C(K("n", cmd=True)), C(K("l", cmd=True)), C(K("r", cmd=True)),
       C(K("[", cmd=True)), C(K("]", cmd=True)), C(K("{", cmd=True, shift=True)), C(K("}", cmd=True, shift=True)), C(K("\t", 48, ctrl=True)),
       C(K("\t", 48, ctrl=True, shift=True)), C(K("1", cmd=True)), C(K("9", cmd=True)), C(K("=", cmd=True)), C(K("-", cmd=True)), C(K("0", cmd=True))]
ok(got == ["newtab", "reopen", "close", "newwin", "addr", "reload", "back", "forward", "prev", "next", "next", "prev", "nth1", "nth9", "zoomin", "zoomout", "zoom0"],
   "⌘T, ⌘⇧T, ⌘W, ⌘N, ⌘L, ⌘R, ⌘[ ⌘], ⌘⇧[ ⌘⇧], ⌃Tab, ⌃⇧Tab, ⌘1 to ⌘9, ⌘= ⌘- ⌘0 (%s)" % got)
ok([C(K("t")), C(K("c", cmd=True)), C(K("v", cmd=True)), C(K("t", ctrl=True)), C(K("w", cmd=True, alt=True))] == ["", "", "", "", ""],
   "typing, copy and paste, and other keys pass on untouched")

print("7. the page's own key script on Windows")
with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f:
    f.write(m.TAB_KEYS_JS); jsf = f.name
try:
    r = subprocess.run(["node", "--check", jsf], capture_output=True, text=True, timeout=30)
    ok(r.returncode == 0, "it is valid JavaScript")
except Exception as e:
    ok(False, "node could not check it: %s" % e)
finally:
    os.unlink(jsf)
ok("newwin" not in m.TAB_KEYS_FROM_PAGE and "reopen" not in m.TAB_KEYS_FROM_PAGE and "close" in m.TAB_KEYS_FROM_PAGE, "it can ask only harmless things")

print("8. build 173: a page saved on this computer, handed to Clavis (the Mac's Open Documents event, a file given at the start)")
import pathlib
d = tempfile.mkdtemp(); sub = os.path.join(d, "pics"); os.makedirs(sub)
for n in ("page.html", "notes.txt", os.path.join("pics", "b.svg"), "other.html"):
    open(os.path.join(d, n), "w").write("x")
u = m.handed_file(os.path.join(d, "page.html"))
ok(u.startswith("file:///") and u.endswith("/page.html") and U(u), "an HTML file the computer hands Clavis may open in a tab")
ok(m.handed_file(os.path.join(d, "notes.txt")) == "" and m.handed_file(os.path.join(d, "missing.html")) == "", "not a text file, not a file that is not there")
ok(m.handed_file(u) == u, "handed again as a file: address, it is the same page")
ok(U(pathlib.Path(os.path.join(d, "other.html")).as_uri()) and U(pathlib.Path(os.path.join(sub, "b.svg")).as_uri()), "a page beside it or below it may open too (its own links)")
ok(not U(pathlib.Path(os.path.join(d, "notes.txt")).as_uri()), "but no other kind of file")
outside = tempfile.mkdtemp(); open(os.path.join(outside, "x.html"), "w").write("x")
ok(not U(pathlib.Path(os.path.join(outside, "x.html")).as_uri()), "nor a page in another folder")
ok(not U(u.rsplit("/", 1)[0] + "/../" + os.path.basename(outside) + "/x.html") and not U(u.rsplit("/", 1)[0] + "/%2e%2e/" + os.path.basename(outside) + "/x.html"),
   "nor one reached by climbing out of the folder, plainly or escaped")
ok(not U("file://elsewhere" + u[7:]), "nor a file on another machine")
ok(m.links_given([os.path.join(d, "page.html"), "https://example.com/", "--flag", os.path.join(d, "notes.txt")]) == [u, "https://example.com/"],
   "a start given a file and a link opens both, and nothing else")

print("9. build 224: Travel's key that opens Iter, the VPN app, where it is on this computer")
class Work:
    here = True; opened = []
    @staticmethod
    def sharedWorkspace(): return Work
    @staticmethod
    def URLForApplicationToOpenURL_(u): return "file:///Applications/Iter.app" if Work.here and u == "iter:US" else None
    @staticmethod
    def openURL_(u): Work.opened.append(u); return True
fakeAK.NSWorkspace = Work
kept_found, kept_platform = sys.modules.get("Foundation"), sys.platform
found = types.ModuleType("Foundation"); found.NSURL = types.SimpleNamespace(URLWithString_=lambda t: t); sys.modules["Foundation"] = found
reg = types.ModuleType("winreg"); reg.HKEY_CLASSES_ROOT = 0; reg.command = None; reg.asked = []
class Key:
    def __enter__(self): return self
    def __exit__(self, *a): return False
def open_key(root, path):
    reg.asked.append(path)
    if reg.command is None: raise FileNotFoundError(2, "no such key")
    return Key()
reg.OpenKey = open_key; reg.QueryValueEx = lambda key, name: (reg.command, 1); sys.modules["winreg"] = reg
started = []; kept_start = getattr(os, "startfile", None); os.startfile = started.append
api = m.Api.__new__(m.Api)
try:
    sys.platform = "darwin"
    ok(api.iter_here() is True and Work.opened == [], "the Mac: Iter is there when a program answers its links, and asking opens nothing")
    ok(api.iter_open("fr") is True and Work.opened == ["iter:FR"], "the Mac: its link opens, the country in capitals (%s)" % Work.opened)
    bad = ["", None, "F", "FRA", "F1", "FR/x", "FR\n", " FR", "FR; open x", "https://example.com", "\u00e9\u00e9", 7, ["FR"]]
    ok(not any(api.iter_open(x) for x in bad) and Work.opened == ["iter:FR"], "nothing but two letters is ever handed over")
    Work.here = False
    ok(api.iter_here() is False and api.iter_open("FR") is False and len(Work.opened) == 1, "the Mac without Iter: no, and nothing opens")
    sys.platform = "win32"
    ok(api.iter_here() is False and api.iter_open("US") is False and started == [], "Windows without Iter: no, and nothing opens")
    reg.command = '"C:\\Program Files\\Iter\\Iter.exe" "%1"'
    ok(api.iter_here() is True and started == [] and set(reg.asked) == {r"iter\shell\open\command"}, "Windows: Iter is there when its links are registered, and asking opens nothing")
    ok(api.iter_open("ht") is True and started == ["iter:HT"] and not any(api.iter_open(x) for x in bad) and len(started) == 1, "Windows: its link opens, two letters and nothing else (%s)" % started)
    reg.command = ""
    ok(api.iter_here() is False, "Windows: an empty registration is no Iter")
    sys.platform = "linux"
    ok(api.iter_here() is False and api.iter_open("FR") is False, "any other computer: no")
finally:
    sys.platform = kept_platform
    if kept_found is None: sys.modules.pop("Foundation", None)
    else: sys.modules["Foundation"] = kept_found
    if kept_start is None: del os.startfile
    else: os.startfile = kept_start

print("%d passed, %d failed" % (passed, failed)); sys.exit(1 if failed else 0)
