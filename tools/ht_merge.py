"""Merges a batch of Kreyòl lines (a JSON object, English -> Kreyòl) into src/i18n/ht.js, keeping it sorted.

    python3 -I tools/ht_merge.py BATCH.json [BATCH.json ...]

Every key must be a line the catalogue knows (i18n/catalogue.json), so a typo in the English cannot slip in unseen.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(HERE, "src", "i18n", "ht.js")
HEAD = ("/* CLAVIS · KREYÒL. Every line of Clavis in Haitian Creole, keyed by its English line (the French is beside the\n"
        "   English at each call site). Written to be read by a native speaker: i18n/review.html sets all three side by side.\n"
        "   tools/i18n.py lists any line without its Kreyòl; tools/ht_merge.py adds a batch. */\n")


def main():
    s = open(P, encoding="utf-8").read()
    d = json.loads(s[s.index("{"):s.rindex("}") + 1])
    known = {e["en"] for e in json.load(open(os.path.join(HERE, "i18n", "catalogue.json"), encoding="utf-8"))}
    bad = []
    for f in sys.argv[1:]:
        for en, ht in json.load(open(f, encoding="utf-8")).items():
            if en not in known:
                bad.append(en)
                continue
            d[en] = ht
    if bad:
        print("not in the catalogue (check the English):")
        for b in bad:
            print("  ", json.dumps(b, ensure_ascii=False))
    body = ",\n".join(f"{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, ensure_ascii=False)}" for k, v in sorted(d.items(), key=lambda kv: kv[0].lower()))
    open(P, "w", encoding="utf-8").write(HEAD + "window.LV_HT={\n" + body + "\n};\n")
    print(len(d), "Kreyòl lines in", os.path.relpath(P, HERE))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
