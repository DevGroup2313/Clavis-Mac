"""Quiet Screen 5.1 (29 December 2026): the spots of the lake all round, in the places of the screen (places.py).

Her answer (29 December 2026), of how the places become navigable: "Views first, then 3D". The lake of the four quiet scenes is
rendered all round from three spots on the water (ring/land_lake360.py; the renders: .github/workflows/quiet-ring-render.yml): the
middle of the lake (the screen's own view, the land "lake"), by the island ("lake_b") and by the wooded point ("lake_c"). Each spot's
pictures are carried as a block of their own, read only when the boat goes there; a spot whose pictures are not there yet is left out,
and a place with one spot shows no lights on the water.
    python3 spots_places.py <places.py>"""
import sys

p = sys.argv[1]
s = open(p, encoding="utf-8").read()
if "SPOTS = {" in s:
    sys.exit("%s: the spots are in it already" % p)


def rep(old, new):
    global s
    if s.count(old) != 1:
        sys.exit("%s: expected once, found %d: %r" % (p, s.count(old), old[:80]))
    s = s.replace(old, new)


rep('''def land(pre):''', '''# 5.1 (29 December 2026): the spots of the lake all round, each its eye on the water (metres: x to the right of the first view, y ahead)
SPOTS = {"lake": [
    dict(id="a", land="lake", eye=[0, 0], en="The middle of the lake", fr="Le milieu du lac", ht="Mitan lak la", es="El centro del lago",
         pt="O meio do lago", it="Il centro del lago", nl="Het midden van het meer", de="Die Mitte des Sees"),
    dict(id="b", land="lake_b", eye=[20, 170], en="By the island", fr="Près de l’île", ht="Bò zile a", es="Junto a la isla",
         pt="Junto à ilha", it="Vicino all’isola", nl="Bij het eiland", de="Bei der Insel"),
    dict(id="c", land="lake_c", eye=[-69, 98], en="By the wooded point", fr="Près de la pointe boisée", ht="Bò pwent ki gen bwa a",
         es="Junto a la punta boscosa", pt="Junto à ponta arborizada", it="Vicino alla punta boscosa", nl="Bij de beboste landtong",
         de="Bei der bewaldeten Landzunge")]}


def _land_there(land_dir, lid):
    return all(os.path.exists(os.path.join(land_dir, lid + x)) for x in ("_land.jpg", "_lights.jpg", "_mask.png", "_glow.jpg", ".json"))


def spots_ready(land_dir):
    """the spots of each land whose pictures are all there (a land with fewer than two has none)"""
    out = {}
    for lid, L in SPOTS.items():
        have = [x for x in L if land_dir and _land_there(land_dir, x["land"])]
        if len(have) > 1:
            out[lid] = have
    return out


def land(pre):''')
rep('''        out.append('<script type="application/json" id="%s-place-%s">%s</script>' % (prefix, pid, js))
    return "\\n".join(out)''', '''        out.append('<script type="application/json" id="%s-place-%s">%s</script>' % (prefix, pid, js))
    # 5.1: the other spots of a land all round, each its own block
    for lid, L in spots_ready(land_dir).items():
        for x in L:
            if x["land"] in done:
                continue
            done.add(x["land"])
            js = json.dumps(land(os.path.join(land_dir, x["land"])), separators=(",", ":"))
            if "</" in js:
                raise SystemExit("places: the block of %s would close itself" % x["land"])
            out.append('<script type="application/json" id="%s-place-%s">%s</script>' % (prefix, x["land"], js))
    return "\\n".join(out)''')
# the wiring: each place standing on a land with spots is given them, named in the app's language
rep('''    rows = ",\\n    ".join(row(p) for p in (ready(land_dir) if land_dir else PLACES))''',
    '''    rows = ",\\n    ".join(row(p) for p in (ready(land_dir) if land_dir else PLACES))
    SP = spots_ready(land_dir) if land_dir else {}
    spots = "{" + ",".join("%s:[%s]" % (json.dumps(lid), ",".join("{" + ",".join("%s:%s" % (k, json.dumps(x[k], ensure_ascii=False))
                                                                                      for k in ("id", "land", "eye", "en", "fr", "ht", "es", "pt", "it", "nl", "de")) + "}"
                                                                         for x in L)) for lid, L in SP.items()) + "}"''')
rep('''"line: p['l' + c] || p.len, dayLine: p['dl' + c] || p.dlen, land: function () { return placeLand(p.of || p.id); }, "''',
    '''"line: p['l' + c] || p.len, dayLine: p['dl' + c] || p.dlen, land: function () { return placeLand(p.of || p.id); }, "
                "spots: (SPOTS[p.of || p.id] || null) && SPOTS[p.of || p.id].map(function (x) { return { id: x.id, eye: x.eye, name: x[c] || x.en, "
                "land: function () { return placeLand(x.land); } }; }), "''')
rep('''"line: f ? p.lfr : p.len, dayLine: f ? p.dlfr : p.dlen, land: function () { return placeLand(p.of || p.id); }, "''',
    '''"line: f ? p.lfr : p.len, dayLine: f ? p.dlfr : p.dlen, land: function () { return placeLand(p.of || p.id); }, "
                "spots: (SPOTS[p.of || p.id] || null) && SPOTS[p.of || p.id].map(function (x) { return { id: x.id, eye: x.eye, name: f ? x.fr : x.en, "
                "land: function () { return placeLand(x.land); } }; }), "''')
rep('''            "  var PLACE_LANDS = {}, PLACE_WAIT = {};\\n"''', '''            "  var PLACE_LANDS = {}, PLACE_WAIT = {};\\n"
            "  /* 5.1: the spots of a land all round (the boat goes from one to another) */\\n"
            "  var SPOTS = " + spots + ";\\n"''')
open(p, "w", encoding="utf-8").write(s)
print("the spots of the lake are in", p)
