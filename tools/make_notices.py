#!/usr/bin/env python3
"""Clavis's THIRD_PARTY_NOTICES.txt (build 178), made from the licence files that sit beside the parts Clavis carries, so that
every licence is reproduced word for word and the notice can never fall behind them. The licence (LICENCE.txt, clause 13) names
this file as the list of the work of others. Every copyright line below was read from the part itself on 4 December 2026: the
fonts' from their own name tables, PDF.js's and core-js's from vendor/pdf.min.js, citeproc-js's from vendor/citeproc.js.
Run from anywhere: python3 tools/make_notices.py (tools/make_apps.py runs it first)."""
import os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, "vendor")
RULE = "-" * 74


def read(*p):
    with open(os.path.join(HERE, *p), encoding="utf-8") as f:
        return f.read().replace("\r\n", "\n")


def after(text, n):
    """The text from its n-th line on (the lines above are Clavis's own note on where the file came from)."""
    return "\n".join(text.split("\n")[n:]).strip("\n")


def block(text):
    return RULE + "\n" + text.strip("\n") + "\n" + RULE


MIT_CORE_JS = """MIT License

Copyright (c) 2014-2023 Denis Pushkarev

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE."""


def styles():
    """The citation styles, each by the title its own file gives."""
    import re
    d = os.path.join(V, "csl")
    out = []
    for f in sorted(os.listdir(d)):
        if f.endswith(".csl"):
            m = re.search(r"<title>([^<]*)</title>", read("vendor", "csl", f))
            line = "   - " + (m.group(1).strip() if m else f) + " (" + f + ")"
            out.append(line if len(line) <= 76 else "   - " + (m.group(1).strip() if m else f) + "\n     (" + f + ")")
    out.append("   - The English locales (locales-en-GB.xml, locales-en-US.xml)")
    return "\n".join(out)


def ofl():
    """The SIL Open Font License, as fonts/OFL-Cormorant-Cinzel.txt carries it (from its first rule on)."""
    t = read("fonts", "OFL-Cormorant-Cinzel.txt")
    i = t.find("-----------------------------------------------------------\nSIL OPEN FONT LICENSE")
    if i < 0:
        raise SystemExit("make_notices: the OFL text was not found in fonts/OFL-Cormorant-Cinzel.txt")
    return t[i:].strip("\n")


def apache():
    """The Apache License 2.0, as vendor/PDFJS-LICENCE.txt carries it (from its title on)."""
    t = read("vendor", "PDFJS-LICENCE.txt")
    i = t.find("                                 Apache License")
    if i < 0:
        raise SystemExit("make_notices: the Apache text was not found in vendor/PDFJS-LICENCE.txt")
    return t[i:].strip("\n")


def notices():
    parts = [
        "CLAVIS: THIRD-PARTY NOTICES",
        "===========================",
        "",
        "Clavis itself is the work of Yannie D. Forest; see LICENCE.txt. Clavis also",
        "carries the following software, word lists, data, fonts and pictures made",
        "by others, inside its page (clavis.html) and so in every app made of it,",
        "each under its own licence, reproduced here as those licences require.",
        "",
        "1. WordNet 3.0, Princeton University (Clavis's dictionary, on the device)",
        block(read("vendor", "WORDNET-LICENCE.txt")),
        "",
        "2. SCOWL (Spell Checker Oriented Word Lists), version 2020.12.07, by Kevin",
        "   Atkinson (Clavis's spelling list, vendor/scowl-words.txt, is made from it)",
        block(after(read("vendor", "SCOWL-LICENCE.txt"), 3)),
        "",
        "3. citeproc-js, by Frank Bennett and contributors (Clavis's citations):",
        "   the file citeproc_commonjs.js of the package citeproc, version 2.4.63,",
        "   as published at https://www.npmjs.com/package/citeproc (inside it, the",
        "   citation processor gives its own version as 1.4.61). Its code is",
        "   unchanged: vendor/citeproc.js adds four lines before it and one after",
        "   it, only so that it loads in a page. It is offered under either the",
        "   Common Public Attribution License, version 1 or later, or the GNU",
        "   Affero General Public License, version 3 or later. The full texts of",
        "   both are at https://opensource.org/licenses/ and",
        "   https://www.gnu.org/licenses/.",
        block(read("vendor", "csl", "CITEPROC-LICENCE.txt")),
        "",
        "4. The Citation Style Language styles and locales (Clavis's citation",
        "   styles), unchanged, from https://github.com/citation-style-language/styles",
        "   and https://github.com/citation-style-language/locales, under the",
        "   Creative Commons Attribution-ShareAlike 3.0 Unported licence",
        "   (https://creativecommons.org/licenses/by-sa/3.0/). Each file names its",
        "   own authors in its <info> block:",
        styles(),
        "",
        "5. PDF.js 3.11.174 (pdfjs-dist, legacy build), Copyright 2023 Mozilla",
        "   Foundation, under the Apache License 2.0, reproduced at the end of this",
        "   file (Clavis reads the text of PDF files with it, and Scriba, on the",
        "   Desk, turns PDF slides into pictures with it). Its legacy build carries",
        "   core-js 3.32.2, (c) 2014-2023 Denis Pushkarev",
        "   (https://github.com/zloirock/core-js), under the MIT License:",
        block(MIT_CORE_JS),
        "",
        "6. Fluent Emoji (the pictures on the side keys on Windows 10), seven of",
        "   Microsoft's flat drawings, unchanged",
        "   https://github.com/microsoft/fluentui-emoji",
        block("\n".join(l[4:] if l.startswith("    ") else l.strip() for l in read("vendor", "emoji", "LICENSE-fluentui-emoji.txt").split("\n"))),
        "",
        "7. OurAirports (the airports in the Travel room's finder), from",
        "   https://ourairports.com/data/, which its maker places in the public",
        "   domain.",
        "",
        "8. The fonts, each under the SIL Open Font License, Version 1.1, below.",
        "   Each font file keeps its copyright notice in its own metadata.",
        "   - Cormorant Garamond, weights 500, 600 and 700 and 500 italic.",
        "     Copyright 2015 The Cormorant Project Authors",
        "     (github.com/CatharsisFonts/Cormorant)",
        "   - Cinzel, weight 600 (the subset the family's apps carry, named Doc",
        "     Capitals inside the file).",
        "     Copyright 2020 The Cinzel Project Authors",
        "     (https://github.com/NDISCOVER/Cinzel)",
        "   - Inter.",
        "     Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)",
        "   - Atkinson Hyperlegible, regular, italic and bold.",
        "     Copyright 2020 Braille Institute of America, Inc.",
        ofl(),
        "",
        "--------------------------------------------------------------------------",
        "The Apache License 2.0 (for PDF.js, number 5)",
        "--------------------------------------------------------------------------",
        "",
        apache(),
        "",
    ]
    return "\n".join(parts)


def main():
    text = notices()
    path = os.path.join(HERE, "THIRD_PARTY_NOTICES.txt")
    old = open(path, encoding="utf-8").read() if os.path.exists(path) else None
    if old != text:
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
    print("THIRD_PARTY_NOTICES.txt", len(text), "characters", "(unchanged)" if old == text else "(written)")


if __name__ == "__main__":
    main()
