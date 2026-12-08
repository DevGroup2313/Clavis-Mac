"""Build 192 (8 December 2026): the Desk's Tabula, with every fix Ingenium's Tabula has had.

Her words (8 December 2026): "I want the Tabula fixes to be applied to all of my apps and editions that carry Tabula across the
board, not just limited to Ingenium's Tabula."

Found: the Desk carried Tabula's own file (vendor/apps/tabula.html, byte for byte Ingenium's source/build/apps/tabula.html) without
the fixes Ingenium lays on it when it builds its page. So Clavis's Tabula lacked: every part of a document kept when it saves itself,
a thesis of 100,000 words, paragraphs that run on across pages, the raised pages, footnotes at each page's foot, the larger store, no
"Header" and "Footer" words in its PDF and Word files, a ribbon that works at the first press, and Ingenium 8.42's: the Comments and
the Header and Footer by night, raised comment cards, no empty Header or Footer on a file opened from the device, the bar of Write,
Documents, Daily and Conversations that folds away, and no grey strip at the top.

Ingenium keeps those fixes in one list, source/build/apps/tabula_chain.py, which its own page now uses too. This tool runs that list
on Ingenium's tabula.html and writes the result here, so a Tabula fix made once reaches Clavis at its next build.

  python3 -I tools/tabula_from_ingenium.py [INGENIUM_APPS]
    INGENIUM_APPS: Ingenium's source/build/apps folder (by default ../Ingenium-Mac-Mini/source/build/apps, beside this repository)
    writes vendor/apps/tabula.html; then tools/build.py and tools/make_apps.py as usual.
"""
import hashlib
import importlib.util
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "vendor", "apps", "tabula.html")
MARKS = ["TABULA-841"]  # the newest step must be there: a sign that the whole list ran


def main():
    apps = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(ROOT), "Ingenium-Mac-Mini", "source", "build", "apps")
    apps = os.path.abspath(apps)
    chain = os.path.join(apps, "tabula_chain.py")
    if not os.path.isfile(chain):
        raise SystemExit("no tabula_chain.py in %s: Ingenium 8.42 or later is needed" % apps)
    spec = importlib.util.spec_from_file_location("tabula_chain", chain)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    with open(os.path.join(apps, "tabula.html"), encoding="utf-8") as f:
        src = f.read()
    out = mod.patch_all(src)
    missing = [m for m in MARKS if m not in out]
    if out == src or missing:
        raise SystemExit("the list of fixes did not run in full (missing: %s)" % (", ".join(missing) or "every change"))
    with open(OUT, "w", encoding="utf-8", newline="") as f:
        f.write(out)
    print("vendor/apps/tabula.html: Tabula with every fix (%d steps), %d characters from %d, sha256 %s"
          % (len(mod.CHAIN), len(out), len(src), hashlib.sha256(out.encode("utf-8")).hexdigest()[:16]))


if __name__ == "__main__":
    main()
