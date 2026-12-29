"""Build 187: before the desktop app's page first opens, any keeper (service worker) at the app's own address is cleared, natively,
and nothing else. Checked on this computer (Linux) without a window:

    TMPDIR=<a folder of your own> python3 -I tests/u_keeper187.py          (from the clavis folder)

The app file is made from platforms/desktop/app.py with app.json's names, as tools/make_apps.py makes it, and loaded as a module.
Small stand-ins, written here, play the Mac's web view store (WebKit's WKWebsiteDataStore, with PyObjC's way of calling back on the
window's thread) and Windows's web view (WebView2's CallDevToolsProtocolMethodAsync, called on the window's thread).
1. A Mac: only the keepers and their stored copies (service-worker registrations, the fetch cache) of 127.0.0.1 and localhost are
   removed; other sites, and every other kind of data, are never named. A store that does not answer is waited for 10 s at most.
2. Windows: Storage.clearDataForOrigin, for the app's own address alone (127.0.0.1 and localhost at the app's port), with
   "service_workers,cache_storage" and nothing else. A refusal is said.
3. The window's first page is the app's own blank page; the app's page is opened once, after the clearing, whatever its outcome,
   and the log says what was done.
Invented content only.
"""
import importlib.util
import json
import os
import re
import sys
import tempfile
import threading
import time
import types

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESULTS = [0, 0]


def ok(cond, what):
    RESULTS[0 if cond else 1] += 1
    print(("PASS " if cond else "FAIL ") + what, flush=True)


def tokens():
    a = json.load(open(os.path.join(HERE, "app.json"), encoding="utf-8"))
    name, file = a["name"], a["file_name"]
    return {"NAME": name, "NAME_UPPER": name.upper(), "FILE": file, "DATA": a["data_folder"], "PORT": str(a["port"]),
            "PASS": str(a["pass"]), "BG": a.get("background", "#f5f2ea")}


def fill(text, tok):
    return re.sub(r"@@([A-Z_]+)@@", lambda m: tok[m.group(1)], text)


# ---------------------------------------------------------------- stand-ins for the Mac's web view store
class Rec:
    def __init__(self, name):
        self.name = name

    def displayName(self):
        return self.name


class Store:
    def __init__(self, names, answer=True, delay=0.05):
        self.names, self.answer, self.delay, self.removed, self.fetched = names, answer, delay, [], []

    def fetchDataRecordsOfTypes_completionHandler_(self, kinds, handler):
        self.fetched.append(sorted(kinds))
        if not self.answer:
            return
        threading.Timer(self.delay, lambda: handler([Rec(n) for n in self.names])).start()

    def removeDataOfTypes_forDataRecords_completionHandler_(self, kinds, recs, done):
        self.removed.append((sorted(kinds), sorted(r.displayName() for r in recs)))
        threading.Timer(self.delay, done).start()


def mac_modules(store, with_kinds=True):
    wk = types.ModuleType("WebKit")
    wk.WKWebsiteDataStore = types.SimpleNamespace(defaultDataStore=lambda: store)
    if with_kinds:
        wk.WKWebsiteDataTypeServiceWorkerRegistrations = "WKWebsiteDataTypeServiceWorkerRegistrations"
        wk.WKWebsiteDataTypeFetchCache = "WKWebsiteDataTypeFetchCache"
    wk.WKWebsiteDataTypeLocalStorage = "WKWebsiteDataTypeLocalStorage"
    wk.WKWebsiteDataTypeIndexedDBDatabases = "WKWebsiteDataTypeIndexedDBDatabases"
    fd = types.ModuleType("Foundation")
    fd.NSSet = types.SimpleNamespace(setWithArray_=lambda a: frozenset(a))
    po = types.ModuleType("PyObjCTools")
    ah = types.ModuleType("PyObjCTools.AppHelper")
    ah.callAfter = lambda fn, *a: threading.Timer(0.01, lambda: fn(*a)).start()   # on the window's thread, later
    po.AppHelper = ah
    return {"WebKit": wk, "Foundation": fd, "PyObjCTools": po, "PyObjCTools.AppHelper": ah}


# ---------------------------------------------------------------- stand-ins for Windows's web view
class Task:
    def __init__(self, faulted=False, after=0.05):
        self.t0, self.after, self.faulted = time.monotonic(), after, faulted

    @property
    def IsCompleted(self):
        return time.monotonic() - self.t0 >= self.after

    @property
    def IsFaulted(self):
        return self.faulted

    @property
    def IsCanceled(self):
        return False


class Core:
    def __init__(self, faulted=False):
        self.calls, self.faulted, self.thread = [], faulted, []

    def CallDevToolsProtocolMethodAsync(self, method, params):
        self.thread.append(threading.current_thread().name)
        self.calls.append((method, json.loads(params)))
        return Task(self.faulted)


class Form:
    def __init__(self, core, runs=True):
        self.browser = types.SimpleNamespace(webview=types.SimpleNamespace(CoreWebView2=core))
        self.runs = runs

    def BeginInvoke(self, action):
        if self.runs:
            threading.Thread(target=action, name="window-thread").start()


def win_modules():
    sysm = types.ModuleType("System")
    sysm.Action = lambda fn: fn
    return {"System": sysm}


class Loaded:
    def __init__(self):
        self.items = []

    def __iadd__(self, fn):
        self.items.append(fn)
        return self

    def set(self):
        for fn in list(self.items):
            fn()


class Window:
    def __init__(self, native=None, first=None):
        self.native = native
        self.events = types.SimpleNamespace(loaded=Loaded())
        self.loads = []
        self.url = first   # what the web view names its blank first page (None, or another name)

    def load_url(self, url):
        self.loads.append((time.monotonic(), url))
        self.url = url

    def get_current_url(self):
        return self.url


def main():
    tok = tokens()
    work = tempfile.mkdtemp(prefix="u187-")
    app_py = os.path.join(work, tok["FILE"] + "_app.py")
    src = fill(open(os.path.join(HERE, "platforms", "desktop", "app.py"), encoding="utf-8").read(), tok)
    with open(app_py, "w", encoding="utf-8") as fh:
        fh.write(src)
    os.environ[tok["NAME_UPPER"] + "_TEST_CLOSE"] = "1"   # the app's own tests: nothing is said in a dialog
    spec = importlib.util.spec_from_file_location("app187", app_py)
    app = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(app)
    said = []
    app.log_problem = lambda tag, exc_info=None: said.append(str(tag))
    port = int(tok["PORT"])
    home = "http://127.0.0.1:%d/%s.html" % (port, tok["FILE"])

    def with_modules(mods, fn):
        old = {k: sys.modules.get(k) for k in mods}
        sys.modules.update(mods)
        try:
            return fn()
        finally:
            for k, v in old.items():
                if v is None:
                    sys.modules.pop(k, None)
                else:
                    sys.modules[k] = v

    # ---------------------------------------------------------------- 1. a Mac
    st = Store(["127.0.0.1", "openstreetmap.org", "localhost", "lantern-shop.example", "::1"])
    out = with_modules(mac_modules(st), lambda: app._clear_keepers_mac(10))
    ok(out["ok"] and out["found"] == ["127.0.0.1", "localhost"], "a Mac: the keepers found at the app's address are named (%s)" % out)
    ok(st.fetched == [["WKWebsiteDataTypeFetchCache", "WKWebsiteDataTypeServiceWorkerRegistrations"]],
       "only keepers and their stored copies are asked for (%s)" % st.fetched)
    ok(st.removed == [(["WKWebsiteDataTypeFetchCache", "WKWebsiteDataTypeServiceWorkerRegistrations"], ["127.0.0.1", "localhost"])],
       "and only those of 127.0.0.1 and localhost are removed: no other site, no stored data or database (%s)" % st.removed)
    st = Store(["openstreetmap.org"])
    out = with_modules(mac_modules(st), lambda: app._clear_keepers_mac(10))
    ok(out["ok"] and out["found"] == [] and st.removed == [], "nothing at the app's address: nothing is removed (%s)" % out)
    st = Store(["127.0.0.1"], answer=False)
    t0 = time.monotonic()
    out = with_modules(mac_modules(st), lambda: app._clear_keepers_mac(1))
    ok(not out["ok"] and "no answer" in out["why"] and time.monotonic() - t0 < 3, "a store that does not answer is waited for no longer than asked (%s)" % out["why"])
    out = with_modules(mac_modules(Store([]), with_kinds=False), lambda: app._clear_keepers_mac(1))
    ok(out.get("none") is True and out["ok"], "a web view that keeps no keepers: nothing to do (%s)" % out)

    # ---------------------------------------------------------------- 2. Windows
    core = Core()
    out = with_modules(win_modules(), lambda: app._clear_keepers_windows(Window(Form(core)), 10))
    want = [("Storage.clearDataForOrigin", {"origin": "http://127.0.0.1:%d" % port, "storageTypes": "service_workers,cache_storage"}),
            ("Storage.clearDataForOrigin", {"origin": "http://localhost:%d" % port, "storageTypes": "service_workers,cache_storage"})]
    ok(out["ok"] and core.calls == want, "Windows: Storage.clearDataForOrigin for the app's address alone, keepers and their copies alone (%s)" % core.calls)
    ok(core.thread == ["window-thread", "window-thread"], "called on the window's own thread, as WebView2 asks")
    out = with_modules(win_modules(), lambda: app._clear_keepers_windows(Window(Form(Core(faulted=True))), 10))
    ok(not out["ok"] and "refused" in out["why"], "a refusal is said (%s)" % out["why"])
    t0 = time.monotonic()
    out = with_modules(win_modules(), lambda: app._clear_keepers_windows(Window(Form(Core(), runs=False)), 1))
    ok(not out["ok"] and "no answer" in out["why"] and time.monotonic() - t0 < 3, "a window that does not answer is waited for no longer than asked (%s)" % out["why"])
    out = with_modules(win_modules(), lambda: app._clear_keepers_windows(Window(None), 1))
    ok(not out["ok"] and out["why"], "no window: said, nothing called (%s)" % out["why"])

    # ---------------------------------------------------------------- 3. the order: a blank page, the clearing, then the app's page
    def opened(platform, mods, win, uncleared=False, boom=False, watched=False):
        app._KEEPER.update({"started": False, "said": "", "waiting": False})
        if watched:   # build 186's page watcher, as main() sets it before the clearing
            app._BRIDGE["checked"] = True
            app.watch_the_page(win, home)
        del said[:]
        real_sys = app.sys
        app.sys = types.SimpleNamespace(platform=platform, exc_info=sys.exc_info)
        if uncleared:
            os.environ[tok["NAME_UPPER"] + "_TEST_KEEPER"] = work
            os.environ[tok["NAME_UPPER"] + "_TEST_KEEPER_UNCLEARED"] = "1"
        real_mac = app._clear_keepers_mac
        if boom:
            app._clear_keepers_mac = lambda w: (_ for _ in ()).throw(RuntimeError("the store broke"))
        try:
            def go():
                app.open_after_clearing(win, home, 2)
                t0 = time.monotonic()
                win.events.loaded.set()   # the blank page has loaded
                for _ in range(100):
                    if win.loads:
                        break
                    time.sleep(0.05)
                win.events.loaded.set()   # the app's page has loaded: nothing is done again
                time.sleep(0.3)
                return t0
            return with_modules(mods, go)
        finally:
            app.sys = real_sys
            app._clear_keepers_mac = real_mac
            os.environ.pop(tok["NAME_UPPER"] + "_TEST_KEEPER", None)
            os.environ.pop(tok["NAME_UPPER"] + "_TEST_KEEPER_UNCLEARED", None)

    st = Store(["127.0.0.1"], delay=0.3)
    win = Window()
    opened("darwin", mac_modules(st), win)
    ok([u for _, u in win.loads] == [home] and st.removed, "a Mac: the app's page is opened once, after the keeper was removed (%s)" % win.loads)
    ok(any(s.startswith("keeper: cleared at the app's address (found at 127.0.0.1)") for s in said), "and the log says so: %s" % said)
    core = Core()
    win = Window(Form(core))
    opened("win32", win_modules(), win)
    ok([u for _, u in win.loads] == [home] and len(core.calls) == 2, "Windows: the app's page is opened once, after the clearing (%s)" % win.loads)
    ok(any(s.startswith("keeper: cleared at the app's address in") for s in said), "and the log says so: %s" % said)
    st = Store(["127.0.0.1"])
    win = Window()
    opened("darwin", mac_modules(st), win, uncleared=True)
    ok([u for _, u in win.loads] == [home] and not st.fetched and any("NOT cleared" in s and "for the build's test" in s for s in said),
       "the build's test without the clearing: nothing is asked of the store, the page opens, the log says so (%s)" % said)
    win = Window()
    opened("darwin", mac_modules(Store([])), win, boom=True)
    ok([u for _, u in win.loads] == [home] and any("NOT cleared" in s and "RuntimeError" in s for s in said),
       "a clearing that fails never keeps the app from opening, and the log says so (%s)" % said)
    win = Window()
    opened("linux", {}, win)
    ok([u for _, u in win.loads] == [home] and any("keeps none" in s for s in said), "elsewhere: nothing to clear, the page opens (%s)" % said)
    # build 186's page watcher brings a window that left the app's page back to it. While the blank first page is shown and the
    # keepers are cleared, it must wait, whatever the web view names that page: otherwise it would open the app's page before
    # the clearing, and a keeper left there would answer for it
    for first in (None, "about:blank", "data:text/html,blank"):
        st = Store(["127.0.0.1"], delay=0.3)
        win = Window(first=first)
        opened("darwin", mac_modules(st), win, watched=True)
        ok([u for _, u in win.loads] == [home] and st.removed and not any("left the app's page" in s for s in said),
           "the page watcher waits while the blank first page (%s) is shown: the app's page opens once, after the clearing (%s)" % (first, said))
    ok(app._KEEPER["waiting"] is False, "and it watches again once the app's page is opened")

    # ---------------------------------------------------------------- 4. the window's first page, in main()
    m = re.search(r"window = webview\.create_window\(WINDOW_TITLE, html=BLANK_PAGE, js_api=api", src)
    ok(bool(m), "the window opens on the app's own blank page, not on the app's address")
    ok("open_after_clearing(window, APP_URL)" in src, "and the app's page is opened by the clearing")
    ok(app.BLANK_PAGE.startswith("<!doctype html>") and "<script" not in app.BLANK_PAGE.lower() and tok["BG"] in app.BLANK_PAGE,
       "the blank page has no script, in the window's own colour")
    ok(app.keeper_origins() == ["http://127.0.0.1:%d" % port, "http://localhost:%d" % port], "the app's address, by both its names")
    print("%d passed, %d failed" % tuple(RESULTS), flush=True)
    return 1 if RESULTS[1] else 0


if __name__ == "__main__":
    sys.exit(main())
