"""Clavis 222: the rooms Clavis carries are brought up to standard (Tabula's pale band at the foot of the page while typing; by Night
Tabula's status bar, Imago's ribbon, tabs, boxes and dividers, Abacus's formula examples and sheet tab; faint labels by Day).
This check reads the built page: each room it carries (lvres-apps-*) must be exactly the room file in vendor/apps, and those files
must hold the fixes. The frame-by-frame typing test and the Day and Night audit were run on these very files (see the release note).

    python3 -I tests/t_rooms222.py            (from the Clavis repository, after tools/build.py)"""
import base64, gzip, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page = open(os.path.join(HERE, "clavis.html"), encoding="utf-8").read()
ok = fail = 0


def check(cond, what):
    global ok, fail
    if cond:
        ok += 1; print("PASS", what)
    else:
        fail += 1; print("FAIL", what)


for name, marks in (("tabula.html", ["--cd-real-min", 'id="cd-rooms-std-1122"', "window.parent===window)return"]),
                    ("abacus.html", ['id="cd-rooms-std-1122"', "--cd-fold-ink"]),
                    ("slides.html", ['id="cd-rooms-std-1122"', "--cd-fold-ink", "--line:#343a41"]),
                    ("scriba.html", [])):
    m = re.search(r'<script type="text/plain" id="lvres-apps-%s">([A-Za-z0-9+/=]+)</script>' % re.sub("[^a-z0-9]", "-", name), page)
    check(bool(m), "the page carries apps/" + name)
    if not m:
        continue
    carried = gzip.decompress(base64.b64decode(m.group(1)))
    check(carried == open(os.path.join(HERE, "vendor", "apps", name), "rb").read(), "apps/%s in the page is the file in vendor/apps" % name)
    text = carried.decode("utf-8")
    for k in marks:
        check(k in text, "apps/%s holds %s" % (name, k))
    if name == "tabula.html":
        a = text.find('id="cd-rooms-std-1122"'); b = text.find("<body")
        check(0 < a < b, "Tabula's style block is in its own head, not in an export template")
import json
BUILD = json.load(open(os.path.join(HERE, "app.json"), encoding="utf-8"))["pass"]   # 222 or any build after it
check(BUILD >= 222 and ('<meta name="version" content="%d"' % BUILD) in page, "the page is build %d (222 or later)" % BUILD)
print("%d passed, %d failed" % (ok, fail))
sys.exit(1 if fail else 0)
