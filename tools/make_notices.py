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
        "8. Autocorrect's word lists (build 184), made by tools/make_ac.py and",
        "   carried inside the page (vendor/ac-*.txt). Each holds words, and how",
        "   often words are written, taken from the following and rearranged:",
        "   a. SCOWL's English Hunspell dictionaries, version 2020.12.07, en_US",
        "      and en_GB-ise, by Kevin Atkinson and those named below (the npm",
        "      packages dictionary-en 4.0.0 and dictionary-en-gb 3.0.0): the",
        "      American and British spellings in vendor/ac-en.txt. This is a",
        "      modified version: only the words they spell are taken, paired.",
        block(after(read("vendor", "HUNSPELL-EN-LICENCE.txt"), 3)),
        "",
        "   b. Grammalecte's French lexicon of inflected forms, version 7.7, by",
        "      Olivier R. and Dicollecte (https://grammalecte.net/), under the",
        "      Mozilla Public License 2.0, reproduced at the end of this file.",
        "      vendor/ac-fr.txt holds its forms, each with a band of how often it",
        "      is written, and is offered under the same licence; that file is",
        "      its own source form, and the lexicon itself can be had from",
        "      https://grammalecte.net/. The lexicon's own README:",
        block(after(read("vendor", "GRAMMALECTE-LICENCE.txt"), 3)),
        "",
        "   c. Wiktionary, by its editors, under the Creative Commons",
        "      Attribution-ShareAlike 4.0 International licence",
        "      (https://creativecommons.org/licenses/by-sa/4.0/):",
        "      - its Haitian Creole entries, as data from kaikki.org",
        "        (wiktextract), dump of 1 October 2026: the Kreyòl headwords in",
        "        vendor/ac-ht.txt;",
        "      - its frequency lists of Project Gutenberg's books (\"Frequency",
        "        lists/PG/2006/04\", words 1 to 40,000): how often each word is",
        "        written, in vendor/ac-en-freq.txt.",
        "   d. Wikipedia, by its editors, under the same licence:",
        "      - \"Wikipedia:Lists of common misspellings/For machines\", as",
        "        fetched on 5 December 2026: the misspellings and the words",
        "        meant, in vendor/ac-en-fix.txt;",
        "      - the Kreyòl Wikipedia's articles (dump of 1 December 2026): only",
        "        how often each word is written, for the Kreyòl words written",
        "        five times or more in vendor/ac-ht.txt.",
        "      The parts of vendor/ac-ht.txt, ac-en-freq.txt and ac-en-fix.txt",
        "      made from c and d are offered under the same licence, CC BY-SA",
        "      4.0. They were changed only by choosing and reordering the words",
        "      and their counts.",
        "",
        "9. The fonts, each under the SIL Open Font License, Version 1.1, below.",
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
        "10. The Quiet Screen's pictures made from the work of others (build 204),",
        "    inside the page:",
        "    a. \"Seagull\" by Dayvable, on Sketchfab,",
        "       https://sketchfab.com/3d-models/seagull-dc42ffc81c86480e9e7f7752fa134174,",
        "       under the Creative Commons Attribution 4.0 International licence",
        "       (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). It was",
        "       changed: its wing beat was made gentler, and the bird was rendered",
        "       from fifteen views as grey pictures, which are all that is carried.",
        "    b. The filmed waterfalls of the elven valley and of Velaris (build 212),",
        "       with the cliffs behind the two great falls and the forest at the",
        "       foot of Velaris's fall. Each film was changed for this use: held",
        "       steady, cut out, made into a loop, coloured for the hour, turned",
        "       round or straightened, and laid into a rendered landscape; only grey",
        "       frames of its water and pictures of its rock are carried.",
        "       \"Yosemite Upper Falls high flow Yosemite CA 2023-07-13 14-42-17 1.webm\"",
        "       by G. Edward Johnson, on Wikimedia Commons,",
        "       https://commons.wikimedia.org/wiki/File:Yosemite_Upper_Falls_high_flow_Yosemite_CA_2023-07-13_14-42-17_1.webm",
        "       under the Creative Commons Attribution 4.0 International licence",
        "       (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/): the great",
        "       fall of the elven valley and its cliff.",
        "       \"Bridalveil Falls from Valley View Yosemite CA 2023-07-13 18-05-30 1.webm\"",
        "       by G. Edward Johnson, on Wikimedia Commons,",
        "       https://commons.wikimedia.org/wiki/File:Bridalveil_Falls_from_Valley_View_Yosemite_CA_2023-07-13_18-05-30_1.webm",
        "       under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/): the",
        "       fall of Velaris, its cliff and its forest, and the elven valley's",
        "       fall on the right.",
        "       \"Falls Straight On\" (Deer Creek Falls), NPS Video: Blum, Wells, and",
        "       Wang, Grand Canyon National Park,",
        "       https://www.nps.gov/media/video/view.htm?id=46D6B336-AA98-49FB-B7F8-D238C47D12F9",
        "       a work of the U.S. National Park Service: the elven valley's fall on",
        "       the left. These makers do not endorse this work.",
        "       The rendered landscapes of the elven valley, of Velaris and of the",
        "       quiet scenes' lake: their rocks, trees, plants and building materials",
        "       are photo scans by the makers of Poly Haven, https://polyhaven.com,",
        "       CC0 1.0; Velaris's snowy mountains are measured ground from the U.S.",
        "       Geological Survey's 3D Elevation Program (public domain), read from",
        "       the Terrain Tiles set, then turned, mirrored and scaled, so that they",
        "       are no known place. The full moon of the quiet scenes: NASA's",
        "       Scientific Visualization Studio, CGI Moon Kit,",
        "       https://svs.gsfc.nasa.gov/4720 (public domain); NASA does not",
        "       endorse this work.",
        "    c. The ground of the Citadelle's mountain, from NASA's Shuttle Radar",
        "       Topography Mission (SRTM) at one arc second, in the public domain,",
        "       read from the tile N19W073 as served by the Terrain Tiles set on",
        "       Amazon Web Services:",
        "       https://s3.amazonaws.com/elevation-tiles-prod/skadi/N19/N19W073.hgt.gz",
        "    d. The clouds of the Quiet Screen's sky (build 205): cut from \"Kloofendal",
        "       48d Partly Cloudy (Pure Sky)\" by Greg Zaal, its sky edited by Jarod",
        "       Guest, from Poly Haven, https://polyhaven.com, given to the public",
        "       domain under the Creative Commons CC0 1.0 dedication. Only its",
        "       clouds are carried, as one grey picture. CC0 asks for no credit; it",
        "       is given all the same.",
        "    e. La Citadelle up close, the Quiet Screen's visit (build 207): two",
        "       pictures of the fortress on its mountain, by Day and by Night, made",
        "       for this app with Blender's path tracer (Blender was used as a tool",
        "       only; nothing of it is carried), and a map of where the wind bends",
        "       its plants. They were made from:",
        "       The ground's heights: NASA's SRTM, as in c.",
        "       The ground's colours: Copernicus Sentinel-2 data (the scene of 18",
        "       January 2023, tile 18QYG, level 2A, read through Element 84's Earth",
        "       Search on Amazon Web Services). Contains modified Copernicus",
        "       Sentinel data 2023.",
        "       Where the forest stands and how tall it is: High Resolution Canopy",
        "       Height Maps by WRI and Meta, accessed on 18 December 2026 from",
        "       https://registry.opendata.aws/dataforgood-fb-forests, under the",
        "       Creative Commons Attribution 4.0 International licence (CC BY 4.0,",
        "       https://creativecommons.org/licenses/by/4.0/). Meta and World",
        "       Resources Institute (WRI) - 2024. High Resolution Canopy Height Maps",
        "       (CHM). Source imagery for CHM (c) 2016 Maxar. It was changed: laid",
        "       on the place's own flat map, its heights set where the trees stand",
        "       in the pictures.",
        "       The fortress's outline and the paths: (c) OpenStreetMap",
        "       contributors, under the Open Database License 1.0 (ODbL),",
        "       https://www.openstreetmap.org/copyright",
        "       The trees, plants and rocks, the surfaces of the ground and of the",
        "       walls, and the sky by Day: from Poly Haven (https://polyhaven.com),",
        "       given to the public domain under the Creative Commons CC0 1.0",
        "       dedication, which asks for no credit; it is given all the same.",
        "       Island Tree 01, 02 and 03, Jacaranda Tree, Fern 02 and Forest Ground",
        "       04 by Rob Tuytel and Rico Cilliers; Searsia Burchellii, Searsia",
        "       Lucida and Wild Rooibos Bush by James Ray Cock and Jenelle van",
        "       Heerden; Grass Medium 02, Shrub 04 and Boulder 01 by Rico Cilliers;",
        "       Rock Moss Set 01 by Kless Gyzen; Leafy Grass and Old Stone Wall by",
        "       Charlotte Baglioni; Red Laterite Soil Stones and Clay Roof Tiles 02",
        "       by Amal Kumar; Cobblestone Floor 04, Defense Wall 02, Red Brick 03",
        "       and Rough Plaster Brick by Rob Tuytel; the sky, Kloofendal 48d",
        "       Partly Cloudy (Pure Sky), by Greg Zaal and Jarod Guest, its sun",
        "       taken out and set again where it stands at the hour of the picture.",
        "       The stars by Night: from NASA's Scientific Visualization Studio,",
        "       \"Deep Star Maps 2020\", visualizations by Ernie Wright,",
        "       https://svs.gsfc.nasa.gov/4851, made from the Hipparcos-2, Tycho-2",
        "       and Gaia Data Release 2 (ESA) star catalogues. NASA is acknowledged",
        "       as the source, as NASA's media guidelines ask",
        "       (https://www.nasa.gov/nasa-brand-center/images-and-media/).",
        "       The facts on its card are from the English Wikipedia article",
        "       \"Citadelle Laferri\u00e8re\", read on 19 December 2026, in the app's",
        "       own words.",
        "",
        "--------------------------------------------------------------------------",
        "The Apache License 2.0 (for PDF.js, number 5)",
        "--------------------------------------------------------------------------",
        "",
        apache(),
        "",
        "--------------------------------------------------------------------------",
        "The Mozilla Public License 2.0 (for Grammalecte's lexicon, number 8 b)",
        "--------------------------------------------------------------------------",
        "",
        read("vendor", "MPL-2.0.txt").strip("\n"),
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
