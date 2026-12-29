"""Clavis build 155: a tab wears the logo its page shows now, read again when the page changes it (platforms/desktop/app.py: ICON_JS,
LOOKSIG_JS, fetch_icon's "now", TabHost.look_of and icon_for, the Mac's and Windows's icons_again). Her words (29 November 2026):
"Clavis' web browser still does not recognise the websites logos and does not apply the right logo day mode look to Carpe Diem's demo
website. It also distorts other apps logos and does not show their Day and Night mode looks." Her demo takes its own Day and Night pair
apart as it loads and changes one logo in place with its own Night. Logos written into the page (data:image/...) are read without fetching,
so no server is needed here.
python3 -I tests/t_icons155.py"""
import base64, os, re, sys, time, types
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "platforms", "desktop", "app.py"), encoding="utf-8").read()
src = re.sub(r"@@(\w+)@@", lambda m: "42071" if m.group(1) == "PORT" else "155" if m.group(1) == "PASS" else "clavis" if m.group(1) == "FILE" else "Clavis", src)
m = types.ModuleType("clavisapp"); m.__file__ = os.path.join(HERE, "x.py")
exec(compile(src, "app.py", "exec"), m.__dict__)
passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)

RED = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==")
BLUE = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
def d(b):
    return "data:image/png;base64," + base64.b64encode(b).decode("ascii")
SVG = (b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><style>path{fill:#111}'
       b'@media (prefers-color-scheme: dark){path{fill:#eee}}</style><path d="M2 2h12v12H2z"/></svg>')
SVGD = "data:image/svg+xml;base64," + base64.b64encode(SVG).decode("ascii")
PAGE = "https://demo.example/"

print("1. the logo the page shows now")
# as her demo stands once its script has run by day: one 32-point link without media (its href the day seal), the .ico, a 512
c = [{"href": d(RED), "sizes": "32x32", "type": "image/png", "media": "", "on": True},
     {"href": PAGE + "favicon.ico", "sizes": "", "type": "image/x-icon", "media": "", "on": True}]
got = m.fetch_icon(c, PAGE, False)
ok(got.get("now") == d(RED), "a page with one logo: it is the one shown now")
ok(got.get("now_dark") is False, "shown by Day")
# a page that keeps its pair with media: by Night only the night link holds
c2 = [{"href": d(RED), "sizes": "32x32", "type": "image/png", "media": "(prefers-color-scheme: light)", "on": False},
      {"href": d(BLUE), "sizes": "32x32", "type": "image/png", "media": "(prefers-color-scheme: dark)", "on": True}]
got2 = m.fetch_icon(c2, "https://pair.example/", True)
ok(got2.get("now") == d(BLUE) and got2.get("dark") == d(BLUE) and got2.get("light") == d(RED), "a site with its own pair: by Night the night logo is the one shown, the pair kept")
got3 = m.fetch_icon([dict(x, on=not x["on"]) for x in c2], "https://pair.example/", False)
ok(got3.get("now") == d(RED), "the same links by Day: the day logo, not the logo kept from the Night (the cache knows which links hold)")
# an SVG that changes itself is held to the page's own Day or Night
gs = m.fetch_icon([{"href": SVGD, "sizes": "any", "type": "image/svg+xml", "media": "", "on": True}], "https://svg.example/", True)
now = base64.b64decode(gs.get("now", "").split(",", 1)[1]) if gs.get("now") else b""
ok(b"#eee" in now and b"prefers-color-scheme" not in now, "an SVG logo shown now by Night is held to its night look")
ok(not any(k in got for k in ("turned", "inverted")), "nothing is turned or recoloured")

print("2. the page changes its logo: the app reads it again")
pushed = []
m.tab_push = lambda window, ev: pushed.append(ev)
host = m.TabHost(window=None)
again = []
class Native:
    def icons_again(self, tid):
        again.append(tid)
host.native = Native()
host.info[7] = {"url": PAGE, "title": "Demo", "loading": False, "back": False, "fwd": False, "progress": 0, "err": ""}
host.icon_for(7, c, PAGE, sig="S1", dark=False)
for _ in range(50):
    if any(e.get("t") == "icon" for e in pushed):
        break
    time.sleep(0.05)
ev = [e for e in pushed if e.get("t") == "icon"]
ok(ev and ev[-1].get("now") == d(RED) and ev[-1].get("nowDark") is False, "the strip is told the logo shown now")
ok(host.icon_sigs.get(7) == "S1", "the links' signature is kept with the tab")
host.look_of(7, '{"look":"light","sig":"S1"}')
ok(again == [], "the same links: nothing read again")
host.look_of(7, '{"look":"dark","sig":"S2"}')
ok(again == [7], "the page changed its links (her demo by Night): read again, once")
ok(any(e.get("t") == "look" and e.get("look") == "dark" for e in pushed), "and its look is told, as before")
host.look_of(7, '{"look":"dark","sig":"S2"}')
ok(again == [7], "no second reading while the links stay as they are")
host.look_of(7, "light")
ok(any(e.get("t") == "look" and e.get("look") == "light" for e in pushed[-2:]), "a look told alone (an older script) still works")
host.look_of(99, '{"look":"dark","sig":"X"}')
ok(again == [7], "a tab that is not there: nothing")

print("3. the scripts")
ok("__LOOK__" not in m.LOOKSIG_JS and m.LOOK_JS in m.LOOKSIG_JS, "the 3-second look carries the look and the signature in one script")
ok("function __links()" in m.ICON_JS and "function __links()" in m.LOOKSIG_JS, "both read the links the same way, so their signatures compare")
ok("matchMedia(m).matches" in m._LINKS_JS and "on:on(m)" in m._LINKS_JS, "each link says whether its media holds now")
ok(hasattr(m, "_MacTabs") and "def icons_again" in src and src.count("def icons_again") == 2, "the Mac and Windows both read a tab's logos again")

print("%d passed, %d failed" % (passed, failed))
sys.exit(1 if failed else 0)
