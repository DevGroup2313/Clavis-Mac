"""Clavis's words in three languages: the catalogue, the check, and the review sheet.

Clavis writes its English at the call site with its French beside it, T("English", "Français"), and keeps its Kreyòl
in one dictionary keyed by the English line (src/i18n/ht.js), as the family keeps its French. This tool reads every
line the app can show from its sources, so that none is left out:

  - every T("…", "…") with both lines written out,
  - every NT("…", "…", "…"), What's new's entries (build 188 draws each as a card, so they are held whole and cut into sentences there),
  - every LV.plural(n, "one", "many", "un", "plusieurs"),
  - every pair ["English", "Français"] in the app's tables (the tour, the sources, the tabs, the facts),
  - every line of the shared panels' dictionary (src/i18n/panels.js), which have no French at their call sites.

    python3 -I tools/i18n.py           writes i18n/catalogue.json and i18n/review.html, and lists every line that
                                       has no Kreyòl yet (exit 1 if any)
"""
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, "src")
OUT = os.path.join(HERE, "i18n")
FILES = ["core.js", "answers.js", "web.js", "scholar.js", "offline.js", "search.js", "ui.js", "ui2.js", "support.js", "side.js", "schedae.js", "edit.js",
         "dropdown.js", "fontes.js", "app.js", "desk.js", "studio.js", "travel.js", "status.js", "tabs.js", "browser.js", "shelf175.js", "home175.js", "sky.js", "terms.js", "vesta.js", "presence.js"]
LIT = r'"(?:[^"\\]|\\.)*"'
CAT = LIT + r'(?:\s*\+\s*' + LIT + r')*'          # a line written in pieces: "…"+"…"
T_CALL = re.compile(r'(?<![\w.])T\(\s*(' + CAT + r')\s*,\s*(' + CAT + r')\s*(?:,\s*(' + CAT + r')\s*)?[,)]')
NT_CALL = re.compile(r'(?<![\w.])NT\(\s*(' + CAT + r')\s*,\s*(' + CAT + r')\s*(?:,\s*(' + CAT + r')\s*)?[,)]')
PLURAL = re.compile(r'LV\.plural\([^,]+,\s*(' + LIT + r')\s*,\s*(' + LIT + r')\s*,\s*(' + LIT + r')\s*,\s*(' + LIT + r')\s*\)')
PAIR = re.compile(r'\[\s*(' + LIT + r')\s*,\s*(' + LIT + r')\s*\]')


def js(s):
    """A JavaScript string literal (or several joined with +) as the text it stands for."""
    return "".join(json.loads(x.replace("\\'", "'")) for x in re.findall(LIT, s))


def worth(en, fr):
    """A pair from a table is a line to translate when its English reads as words and its French is not a sign."""
    if not re.search(r"[A-Za-z]", en) or not re.search(r"[A-Za-zÀ-ÿ]", fr):
        return False
    if re.search(r"!important|var\(--|^[\w-]+:[^ ]", fr) or re.match(r"^[.#:*\[]", en):   # a style rule (a selector and its CSS), not words
        return False
    if en == fr:                              # spelled alike in English and French: a label still to say in Kreyòl
        return bool(re.fullmatch(r"[A-Z][\w&’' -]{0,30}", en))
    if re.fullmatch(r"[a-z0-9-]+", en):      # an id beside its label (a citation style, a tab), not a line to translate
        return False
    if re.fullmatch(r"[a-z]{2}(-[A-Z]{2})?", en):   # build 216: a language's code beside its name (en-US, English (US)), not a line
        return False
    return bool(re.search(r"\s|^[A-Z]", en)) or len(en) > 3


def dictionary(name):
    p = os.path.join(SRC, "i18n", name)
    if not os.path.exists(p):
        return {}
    s = open(p, encoding="utf-8").read()
    return json.loads(s[s.index("{"):s.rindex("}") + 1])


def catalogue():
    lines = {}

    def add(en, fr, where, kind, ht=None):
        if not en.strip():
            return
        e = lines.setdefault(en, {"en": en, "fr": fr, "where": [], "kind": kind})
        if ht:
            e["ht"] = ht
        elif kind != "panel":
            e["bare"] = True                  # a call site with no Kreyòl of its own: the dictionary must hold it
        if fr and not e["fr"]:
            e["fr"] = fr
        if where not in e["where"]:
            e["where"].append(where)

    for f in FILES:
        src = re.sub(r"/\*[\s\S]*?\*/", "", open(os.path.join(SRC, f), encoding="utf-8").read())   # not the comments
        for m in T_CALL.finditer(src):
            add(js(m.group(1)), js(m.group(2)), f, "line", js(m.group(3)) if m.group(3) else None)
        for m in NT_CALL.finditer(src):
            add(js(m.group(1)), js(m.group(2)), f, "line", js(m.group(3)) if m.group(3) else None)
        for m in PLURAL.finditer(src):
            a, b, c, d = (js(m.group(i)) for i in range(1, 5))
            add(a, c, f, "word")
            add(b, d, f, "word")
        for m in PAIR.finditer(src):
            en, fr = js(m.group(1)), js(m.group(2))
            if worth(en, fr):
                add(en, fr, f, "table")
    panels = dictionary("panels.js")
    for en, v in panels.items():
        add(en, v.get("fr", ""), "shared panels", "panel")
    return lines


PLACE = {"core.js": "Everywhere", "app.js": "Everywhere", "answers.js": "Answers worked out on the device", "web.js": "Sources, labels and facts",
         "scholar.js": "Scholarly", "offline.js": "Offline", "search.js": "Tabs", "ui.js": "Welcome card, search and results",
         "ui2.js": "Library, history, Display and About", "support.js": "Tour, Clepsydra and side buttons",
         "side.js": "Reminders and the Clepsydra", "schedae.js": "Schedae (sticky notes)", "edit.js": "The right-press menu", "dropdown.js": "Lists",
         "fontes.js": "Fontes", "shared panels": "Thoughts panel and quiet screen", "desk.js": "The Desk", "studio.js": "The Author Studio",
         "travel.js": "Travel", "status.js": "Online and the sign-in", "tabs.js": "Tabs and windows",
         "browser.js": "The browser's Home and its pages", "shelf175.js": "Home's bookcase", "home175.js": "Home, the search page",
         "sky.js": "The sky and the day", "vesta.js": "Vesta", "presence.js": "At the desk (the Status panel)"}


def review(lines, ht, panels):
    rows = []
    for e in sorted(lines.values(), key=lambda e: (list(PLACE).index(e["where"][0]) if e["where"][0] in PLACE else 99, e["en"].lower())):
        k = e.get("ht") or (ht.get(e["en"]) if e["kind"] != "panel" else panels.get(e["en"], {}).get("ht"))
        rows.append(f'<tr><td>{html.escape(", ".join(dict.fromkeys(PLACE.get(w, w) for w in e["where"])))}</td><td>{html.escape(e["en"])}</td>'
                    f'<td lang="fr">{html.escape(e["fr"] or "")}</td><td lang="ht">{html.escape(k or "")}</td><td></td></tr>')
    return f"""<!doctype html>
<!-- CLAVIS | Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Clavis: every line in three languages</title>
<style>
body{{margin:0;padding:24px 18px 60px;background:#f5f2ea;color:#1c1b1f;font:15px/1.5 Georgia,'Iowan Old Style',serif}}
h1{{font-weight:600;margin:0 0 4px}} p{{max-width:70ch;color:#45434b}}
table{{border-collapse:collapse;width:100%;background:#fffdf8;box-shadow:0 0 0 1px rgba(40,30,12,.15)}}
th,td{{text-align:left;vertical-align:top;padding:7px 9px;border-bottom:1px solid rgba(40,30,12,.12)}}
th{{position:sticky;top:0;background:#ece7dc;font:600 13px/1.3 -apple-system,'Segoe UI',sans-serif}}
td:first-child{{font:12px/1.4 -apple-system,'Segoe UI',sans-serif;color:#5c5962;white-space:nowrap}}
td:last-child{{min-width:9em}} @media print{{th{{position:static}}}}
</style></head><body>
<h1>Clavis: every line in three languages</h1>
<p>Every line Clavis can show, in English, French and Haitian Creole ({len(rows)} lines). Read the French and the Kreyòl
as a native speaker would, and write any correction in the last column. Where a line has a gap, it has no translation
yet.</p>
<table><thead><tr><th>Where</th><th>English</th><th>Français</th><th>Kreyòl</th><th>Correction</th></tr></thead>
<tbody>{"".join(rows)}</tbody></table></body></html>
"""


def main():
    lines = catalogue()
    ht = dictionary("ht.js")
    panels = dictionary("panels.js")
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "catalogue.json"), "w", encoding="utf-8") as f:
        json.dump(sorted(lines.values(), key=lambda e: e["en"].lower()), f, ensure_ascii=False, indent=0)
    with open(os.path.join(OUT, "review.html"), "w", encoding="utf-8") as f:
        f.write(review(lines, ht, panels))
    no_fr = [e["en"] for e in lines.values() if not e["fr"]]
    no_ht = [e["en"] for e in lines.values() if not (e.get("ht") or (panels.get(e["en"], {}).get("ht") if e["kind"] == "panel" else ht.get(e["en"])))
             or (e.get("bare") and e["kind"] != "panel" and not ht.get(e["en"]))]
    stale = [k for k in ht if k not in lines]
    print(f"{len(lines)} lines: {sum(e['kind'] == 'line' for e in lines.values())} lines, "
          f"{sum(e['kind'] == 'word' for e in lines.values())} counted words, {sum(e['kind'] == 'table' for e in lines.values())} from tables, "
          f"{sum(e['kind'] == 'panel' for e in lines.values())} in the shared panels")
    print(f"without French: {len(no_fr)}   without Kreyòl: {len(no_ht)}   Kreyòl no longer used: {len(stale)}")
    for en in no_fr[:20]:
        print("  no French:", en[:100])
    if "-v" in sys.argv:
        for en in no_ht:
            print("  no Kreyòl:", en[:120])
    return 1 if (no_ht or no_fr) else 0


if __name__ == "__main__":
    sys.exit(main())
