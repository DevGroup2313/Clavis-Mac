"""Clavis's editions (build 222): the Committee demo and the Public sample, made from the same sources as the full Clavis by
tools/build.py's build(edition), as Carpe Diem's two demonstrations are made from Carpe Diem. Each stores under a prefix of its own
(src/edition.js) and names itself (src/edition_app.js): the Committee demo shows its terms at its first opening and a mark that names
the copy. No access code.

The owner's words (26 November 2026): "I need a committee demo and public sample demo version of Clavis as well for my portfolio and
demonstrations"; and (30 December 2026): "their committee demos should be featured on the Offline Project app and website". This
driver was not kept in the repository before build 222; build.py's edition support (build 128) was.

    python3 -I tools/editions.py committee OUT_DIR [--copy CV-XXXXXX] [--who "a committee"] [--until YYYY-MM-DD]
    python3 -I tools/editions.py sample OUT_DIR
writes OUT_DIR/index.html and OUT_DIR/sw.js."""
import os, random, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "tools"))
import build  # noqa: E402

KINDS = {
    "committee": {"key": "committee", "prefix": "clavis-committee:", "cache": "clavis-committee",
                  "name": {"en": "Committee demo", "fr": "Démo du comité", "ht": "Demo pou komite"}},
    "sample": {"key": "sample", "prefix": "clavis-sample:", "cache": "clavis-sample",
               "name": {"en": "Public sample", "fr": "Échantillon public", "ht": "Echantiyon piblik"}},
}


def copy_code():
    return "CV-" + "".join(random.SystemRandom().choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(6))


def main(a):
    if len(a) < 2 or a[0] not in KINDS:
        sys.exit(__doc__)
    kind, out = a[0], a[1]
    opt = {"--copy": "", "--who": "", "--until": ""}
    i = 2
    while i < len(a):
        if a[i] in opt and i + 1 < len(a):
            opt[a[i]] = a[i + 1]; i += 2
        else:
            sys.exit("not understood: " + a[i])
    if opt["--copy"] and not re.match(r"^CV-[A-Z2-9]{6}$", opt["--copy"]):
        sys.exit("--copy is CV- and six letters or figures")
    if opt["--until"] and not re.match(r"^\d{4}-\d\d-\d\d$", opt["--until"]):
        sys.exit("--until is a date, YYYY-MM-DD")
    ed = dict(KINDS[kind])
    if kind == "committee":
        ed.update({"copy": opt["--copy"] or copy_code(), "who": opt["--who"], "until": opt["--until"]})
    page, sw = build.build(ed)
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)
    open(os.path.join(out, "sw.js"), "w", encoding="utf-8").write(sw)
    print(kind, ed.get("copy", ""), len(page.encode("utf-8")), "bytes ->", out)


if __name__ == "__main__":
    main(sys.argv[1:])
