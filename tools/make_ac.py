"""Makes Clavis's autocorrect lists (build 184) from their open sources. Nothing here is guessed: every word comes from a list
made by people, and every source is read as data only.

    python3 -I tools/make_ac.py SOURCES_FOLDER

SOURCES_FOLDER holds what the lists are made from (they are not kept in the repository; each can be fetched again):
  en_US.aff, en_US.dic   SCOWL's American English Hunspell dictionary, 2020.12.07 (npm: dictionary-en 4.0.0; MIT and BSD)
  en_GB.aff, en_GB.dic   SCOWL's British English Hunspell dictionary, "ise" spelling, 2020.12.07 (npm: dictionary-en-gb 3.0.0)
  wiktionary-pg-2006-04.txt
                         the wikitext of Wiktionary's "Frequency lists/PG/2006/04" (pages 1-10000, 10001-20000, 20001-30000 and
                         30001-40000, one after another): how often each of the 40,000 commonest words is written in Project Gutenberg's
                         books, per billion words; by Wiktionary's editors, under CC BY-SA 4.0
  wikipedia-misspellings.txt
                         the wikitext of Wikipedia's "Lists of common misspellings/For machines"
                         (https://en.wikipedia.org/wiki/Wikipedia:Lists_of_common_misspellings/For_machines), as fetched on
                         5 December 2026; by Wikipedia's editors, under CC BY-SA 4.0
  lexique-grammalecte-fr-v7.7.txt
                         Grammalecte's French lexicon of inflected forms, version 7.7, by Olivier R. and Dicollecte
                         (https://grammalecte.net/, the file dic/lexique-grammalecte-fr-v7.7.zip; Mozilla Public License 2.0)
  kaikki-ht.jsonl        English Wiktionary's Haitian Creole entries as data, from kaikki.org (wiktextract), dump of 2026-10-01
                         (Wiktionary's text is under CC BY-SA 4.0)
  htwiki-pages-articles.xml.bz2
                         the Kreyòl Wikipedia's articles (https://dumps.wikimedia.org/htwiki/), dump of 1 December 2026
                         (CC BY-SA 4.0); only how often each word is written is taken from it

It writes, beside Clavis's SCOWL list (vendor/scowl-words.txt, which already gives every English word its commonness):
  vendor/ac-en.txt      the US and UK spellings paired (colour and color) and the words only one of them uses; the short forms
                        written without their apostrophe (dont, isnt); and Clavis's own words, which are never changed
  vendor/ac-en-fix.txt  everyday misspellings and the word meant (Wikipedia's list, under CC BY-SA 4.0)
  vendor/ac-en-freq.txt how often the commonest English words are written (Wiktionary's list, under CC BY-SA 4.0), in quarter decades
  vendor/ac-fr.txt      every French form (476,035) in order, in blocks of 32, each block's first form whole and each other form after
                        the part it shares with the one before; each form ends with how often it is written (a letter from A: a
                        quarter decade of its count in Grammalecte's corpus, A meaning not seen)
  vendor/ac-ht.txt      the Kreyòl words: Wiktionary's headwords, the words of Clavis's own Kreyòl (i18n/catalogue.json), a short
                        list of everyday words added by hand (marked below), and the words the Kreyòl Wikipedia writes often
"""
import bz2
import json
import math
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VENDOR = os.path.join(HERE, "vendor")


def write(name, lines):
    txt = "\n".join(lines) + "\n"
    open(os.path.join(VENDOR, name), "w", encoding="utf-8").write(txt)
    return len(txt.encode("utf-8"))


# ---------- English: the two Hunspell dictionaries expanded (SCOWL's affixes are one level deep) ----------
def parse_aff(path):
    rules = {"SFX": {}, "PFX": {}}
    flags, cross = {}, {}
    for line in open(path, encoding="utf-8"):
        p = line.split()
        if not p or p[0].startswith("#"):
            continue
        if p[0] in ("NOSUGGEST", "ONLYINCOMPOUND", "NEEDAFFIX", "FORBIDDENWORD", "FLAG"):
            flags[p[0]] = p[1]
        if p[0] in ("SFX", "PFX"):
            kind, fl = p[0], p[1]
            if len(p) == 4 and p[2] in ("Y", "N") and p[3].isdigit():
                cross[(kind, fl)] = p[2] == "Y"
                rules[kind].setdefault(fl, [])
                continue
            strip = "" if p[2] == "0" else p[2]
            add = p[3]
            if "/" in add:
                raise SystemExit("an affix with flags of its own is not handled: " + line)
            add = "" if add == "0" else add
            cond = p[4] if len(p) > 4 else "."
            rx = re.compile((cond + "$") if kind == "SFX" else ("^" + cond))
            rules[kind][fl].append((strip, add, rx, cross[(kind, fl)]))
    if flags.get("FLAG"):
        raise SystemExit("only one-character flags are handled")
    return rules, flags


def expand(aff, dic):
    rules, flags = parse_aff(aff)
    only_c, nosug = flags.get("ONLYINCOMPOUND"), flags.get("NOSUGGEST")
    need, forb = flags.get("NEEDAFFIX"), flags.get("FORBIDDENWORD")
    out, never = set(), set()
    for ln in open(dic, encoding="utf-8").read().split("\n")[1:]:
        ln = ln.strip()
        if not ln:
            continue
        stem, _, fl = ln.partition("/")
        fl = fl.split()[0] if fl else ""
        if (only_c and only_c in fl) or (forb and forb in fl):
            continue
        forms = set() if (need and need in fl) else {stem}
        sfx = [r for f in fl for r in rules["SFX"].get(f, []) if r[2].search(stem) and stem.endswith(r[0])]
        pfx = [r for f in fl for r in rules["PFX"].get(f, []) if r[2].search(stem) and stem.startswith(r[0])]
        for st, ad, _rx, cr in sfx:
            root = stem[:len(stem) - len(st)] if st else stem
            forms.add(root + ad)
            for pst, pad, _prx, pcr in pfx:
                if cr and pcr:
                    forms.add(pad + (root[len(pst):] if pst else root) + ad)
        for pst, pad, _prx, _pcr in pfx:
            forms.add(pad + (stem[len(pst):] if pst else stem))
        out |= forms
        if nosug and nosug in fl:
            never |= forms
    return out, never


G2U = [("our", "or"), ("ise", "ize"), ("isa", "iza"), ("isi", "izi"), ("yse", "yze"), ("ysi", "yzi"), ("tre", "ter"), ("bre", "ber"),
       ("chre", "cher"), ("ll", "l"), ("l", "ll"), ("ogue", "og"), ("ae", "e"), ("oe", "e"), ("ence", "ense"), ("mme", "m"), ("ey", "ay"),
       ("ou", "o"), ("ough", "ow"), ("que", "ck"), ("y", "i"), ("ium", "um"), ("oeuvre", "euver"), ("ce", "se"), ("tred", "tered"),
       ("tres", "ters"), ("tring", "tering"), ("ogues", "ogs"), ("eable", "able")]


def variants(w, rules):
    out = set()
    for a, b in rules:
        for m in re.finditer(re.escape(a), w):
            out.add(w[:m.start()] + b + w[m.end():])
    for x in list(out):          # two changes at once (manoeuvres, paediatrician)
        for a, b in rules:
            for m in re.finditer(re.escape(a), x):
                out.add(x[:m.start()] + b + x[m.end():])
    return out


def pairs(one, other, rules):
    """each word only `one` spelling uses, paired with the single word of the `other` spelling the patterns find for it"""
    got = {}
    for w in sorted(one - other):
        c = [x for x in variants(w, rules) if x in other]
        c1 = [x for x in c if x not in one]
        if len(c1) == 1:
            got[w] = c1[0]
        elif not c1 and len(c) == 1:
            got[w] = c[0]
    return got


def carried_scowl():
    """every word of Clavis's own SCOWL list (vendor/scowl-words.txt), lower case, as the page reads it"""
    words = set()
    for line in open(os.path.join(VENDOR, "scowl-words.txt"), encoding="utf-8"):
        for w in line.split()[1:]:
            words.add(re.sub(r"'s$", "", w.lower()))
    return words


SHORT_S = {"he", "she", "it", "that", "what", "who", "where", "there", "here", "how", "let"}
OWN_RX = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿœŒ]+")


def english(src, fr_forms, ht_words):
    us, never_us = expand(os.path.join(src, "en_US.aff"), os.path.join(src, "en_US.dic"))
    gb, never_gb = expand(os.path.join(src, "en_GB.aff"), os.path.join(src, "en_GB.dic"))
    g2u = pairs(gb, us, G2U)
    u2g = pairs(us, gb, [(b, a) for a, b in G2U])
    en_low = {w.lower() for w in us | gb} | carried_scowl()
    fr_low = {w.lower() for w in fr_forms}
    other = lambda w: w in fr_low or w in ht_words
    # the short forms written without their apostrophe: "dont" for "don't", "theyre" for "they're"
    ctr, clear = {}, {}
    for f in sorted(us | gb):
        if "'" not in f or f.count("'") != 1:
            continue
        head, tail = f.split("'")
        if tail not in ("t", "re", "ve", "ll", "d", "m") and not (tail == "s" and head.lower() in SHORT_S):
            continue
        if tail == "t" and not head.endswith("n"):
            continue
        bare = (head + tail).lower()
        if len(bare) < 3 or bare in en_low:
            continue
        (clear if other(bare) else ctr)[bare] = f
    # Clavis's own words: the names of its pages and the words of its own text no list holds (never changed)
    own = set()
    for e in json.load(open(os.path.join(HERE, "i18n", "catalogue.json"), encoding="utf-8")):
        for lg in ("en", "fr"):
            for w in OWN_RX.findall(e.get(lg) or ""):
                k = w.lower()
                if len(k) > 2 and k not in en_low and k not in fr_low and k not in ht_words:
                    own.add(k)
    lines = ["# Clavis autocorrect, English: from SCOWL's en_US and en_GB-ise Hunspell dictionaries (2020.12.07), made by tools/make_ac.py",
             "# uk>us: a word only British spelling uses, and the American one"]
    lines += [g + " " + u for g, u in sorted(g2u.items())]
    lines += ["# us>uk: a word only American spelling uses, and the British one"]
    lines += [u + " " + g for u, g in sorted(u2g.items())]
    lines += ["# uk only, no pair", " ".join(sorted(w for w in gb - us if w not in g2u))]
    lines += ["# us only, no pair", " ".join(sorted(w for w in us - gb if w not in u2g))]
    lines += ["# never offered (the dictionaries' NOSUGGEST words)", " ".join(sorted(never_us | never_gb))]
    lines += ["# short forms written without their apostrophe, and the form meant"]
    lines += [b + " " + f for b, f in sorted(ctr.items())]
    lines += ["# short forms written without their apostrophe, put right only in writing that is clearly English (the bare word is French or Kreyol too)"]
    lines += [b + " " + f for b, f in sorted(clear.items())]
    lines += ["# own: Clavis's own words, which no list holds and which are never changed", " ".join(sorted(own))]
    n = write("ac-en.txt", lines)
    print("English: %d US forms, %d UK forms; %d UK words paired, %d US words paired; %d short forms (%d only when clearly English); %d words of Clavis's own; %d bytes"
          % (len(us), len(gb), len(g2u), len(u2g), len(ctr), len(clear), len(own), n))
    print("  clearly English only:", " ".join(sorted(clear)))
    print("  own:", " ".join(sorted(own)))
    freq = english_freq(src)
    fixes(src, en_low, other, freq)


def english_freq(src):
    """how often each of the commonest English words is written (Wiktionary's counts from Project Gutenberg, per billion words)"""
    path = os.path.join(src, "wiktionary-pg-2006-04.txt")
    if not os.path.exists(path):
        print("no wiktionary-pg-2006-04.txt: vendor/ac-en-freq.txt left as it is")
        return {}
    got = {}
    for m in re.finditer(r"^\|\s*\d+\s*\|\|\s*\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\s*\|\|\s*([\d.]+)", open(path, encoding="utf-8").read(), re.M):
        w, n = m.group(1).strip(), float(m.group(2))
        if re.fullmatch(r"[a-z][a-z']*", w) and n >= 1 and w not in got:
            got[w] = n
    bands = {}
    for w, n in got.items():
        bands.setdefault(max(0, int(round(math.log10(n) * 4))), []).append(w)
    lines = ["# Clavis autocorrect, English: how often the commonest words are written, from Wiktionary's \"Frequency lists/PG/2006/04\"",
             "# (https://en.wiktionary.org/wiki/Wiktionary:Frequency_lists/PG/2006/04/1-10000 and the three pages after it; counts from Project",
             "# Gutenberg's books), by Wiktionary's editors, under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Made by",
             "# tools/make_ac.py: each line, a band (4 x log10 of the count per billion words) and its words; this list is shared under the same licence."]
    lines += [str(b) + " " + " ".join(sorted(bands[b])) for b in sorted(bands, reverse=True)]
    n = write("ac-en-freq.txt", lines)
    print("English frequencies: %d words in %d bands; %d bytes" % (len(got), len(bands), n))
    return got


def fixes(src, en_low, other, freq):
    path = os.path.join(src, "wikipedia-misspellings.txt")
    if not os.path.exists(path):
        print("no wikipedia-misspellings.txt: vendor/ac-en-fix.txt left as it is")
        return
    got, dropped = {}, {"several meant": 0, "a word already": 0, "meant unknown": 0, "form": 0}
    for line in open(path, encoding="utf-8"):
        m = re.match(r"^\s*(\S[^>]*?)->(.+?)\s*$", line)
        if not m:
            continue
        wrong, right = m.group(1).strip(), m.group(2).strip()
        if "," in right:
            # several words meant (wich: which, witch): kept only when one of them is written at least ten times as often as any other
            ts = [t.strip() for t in right.split(",")]
            fs = sorted(((freq.get(t.lower(), 0), t) for t in ts), reverse=True)
            if fs[0][0] > 0 and fs[0][0] >= 10 * fs[1][0]:
                right = fs[0][1]
                dropped["chosen of several"] = dropped.get("chosen of several", 0) + 1
            else:
                dropped["several meant"] += 1
                continue
        if not re.fullmatch(r"[a-z][a-z']*[a-z]", wrong) or len(wrong) < 3 or not re.fullmatch(r"[A-Za-z][A-Za-z' -]*[A-Za-z]", right):
            dropped["form"] += 1
            continue
        if wrong in en_low or other(wrong):
            dropped["a word already"] += 1
            continue
        if not all(p.lower() in en_low for p in right.split(" ")):
            dropped["meant unknown"] += 1
            continue
        got[wrong] = right
    lines = ["# Clavis autocorrect, English: everyday misspellings and the word meant, from Wikipedia's \"Lists of common misspellings/For machines\"",
             "# (https://en.wikipedia.org/wiki/Wikipedia:Lists_of_common_misspellings/For_machines), by Wikipedia's editors, as it stood on",
             "# 5 December 2026, under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Changed by tools/make_ac.py: only lines with",
             "# one word meant are kept (or, where several are given, the one Wiktionary's counts find at least ten times as often as any",
             "# other), and a misspelling that is a word in English, French or Kreyol, or a word meant that SCOWL does not hold, is left out.",
             "# This list is shared under the same licence.",
             "# fix"]
    lines += [w + " " + r for w, r in sorted(got.items())]
    n = write("ac-en-fix.txt", lines)
    print("English fixes: %d kept (%s); %d bytes" % (len(got), ", ".join("%d %s" % (v, k) for k, v in dropped.items()), n))


# ---------- French: every form, in order, with how often it is written ----------
def french_forms(src):
    forms = {}
    for line in open(os.path.join(src, "lexique-grammalecte-fr-v7.7.txt"), encoding="utf-8"):
        c = line.rstrip("\n").split("\t")
        if len(c) < 20 or not c[0].isdigit():
            continue
        w = c[2]
        if not w or " " in w or any(ord(ch) > 0xFFFF for ch in w):
            continue
        try:
            n = int(c[15])
        except ValueError:
            n = 0
        if forms.get(w, -1) < n:
            forms[w] = n
    # Grammalecte's corpus splits words at an apostrophe, so aujourd’hui and quelqu’un are never counted: they are given a middle band
    return {w: (20 if n <= 0 and "’" in w.strip("’") else 0 if n <= 0 else min(40, int(round(math.log10(n) * 4)))) for w, n in forms.items()}


def french(fr):
    words = sorted(fr)             # in code-point order, which is the order of JavaScript's own comparison for these letters
    lines = ["# Clavis autocorrect, French: Grammalecte's lexicon of inflected forms 7.7 (Olivier R., Dicollecte; MPL 2.0), made by",
             "# tools/make_ac.py. Every form in order, 32 to a line: the first whole, each other after the part it shares with the one before",
             "# (a first character from 0: how many letters it shares); each form ends with how often it is written (A + a quarter decade",
             "# of its count in Grammalecte's corpus; A = not seen)."]
    for i in range(0, len(words), 32):
        prev, toks = "", []
        for w in words[i:i + 32]:
            k = 0
            while k < len(prev) and k < len(w) and prev[k] == w[k] and k < 35:
                k += 1
            toks.append(chr(48 + k) + w[k:] + chr(65 + fr[w]))
            prev = w
        lines.append(" ".join(toks))
    n = write("ac-fr.txt", lines)
    print("French: %d forms, %d lines; %d bytes" % (len(words), len(lines) - 4, n))


# ---------- Kreyòl ----------
# Added by hand: everyday words in Kreyòl's standard spelling; only those neither Wiktionary nor Clavis's own Kreyòl holds are written.
BY_HAND = """aswè vit sila avan jiska kounye ayisyen mwen ou li nou yo se ap pral te ta pa ki kote poukisa kijan konbyen kilè ak avè
nan sou anba devan dèyè pou paske men epi oswa si lè travay manje fanmi zanmi bonjou bonswa mèsi kay lavi moun timoun pale konnen vle
kapab ka fè di bay pran vini ale renmen gade tande ekri chèche jwenn achte vann dòmi leve chita kanpe mache kouri bèl gwo piti bon move
nouvo vye anpil yon de twa kat senk sis sèt uit nèf dis ane jou semèn mwa maten lannwit jodi demen yè tout chak lòt menm sèlman toujou
janm deja ankò tou byen mal dousman isit la sa pi plis mwens kòm tankou pandan apre depi san kont lekòl liv lèt mo fraz kreyòl franse
angle pe"""
HT_ACC = {"a": "aà", "e": "eè", "o": "oò"}


def bare(w):
    return "".join(c for c in unicodedata.normalize("NFD", w) if unicodedata.category(c) != "Mn")


def accented(w):
    """every way of writing w with Kreyòl's accents (à, è, ò) on its a, e and o"""
    out = [""]
    for ch in w:
        out = [o + c for o in out for c in HT_ACC.get(ch, ch)] if len(out) <= 256 else out
    return set(out) - {w}


def wiki_counts(path):
    """how often each lower-case word is written in the Kreyòl Wikipedia's articles (its text only: no templates, links' targets,
    tables, references or addresses)"""
    counts, text, inside = {}, [], False
    rx_word = re.compile(r"[a-zàèòéêôûùâîç]+(?:-[a-zàèòéêôûùâîç]+)*")
    with bz2.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            if "<ns>" in line and "<ns>0</ns>" not in line:
                inside = False
            if "<text" in line:
                inside = True
                line = line.split(">", 1)[1] if ">" in line else ""
            if not inside:
                continue
            end = "</text>" in line
            if end:
                line = line.split("</text>", 1)[0]
            text.append(line)
            if end:
                t = "".join(text)
                text, inside = [], False
                if t.lstrip().lower().startswith("#redirect"):
                    continue
                t = re.sub(r"&lt;ref.*?&lt;/ref&gt;|&lt;[^&]*?&gt;", " ", t, flags=re.S)
                t = re.sub(r"\{\{[^{}]*\}\}", " ", t)
                t = re.sub(r"\{\{[^{}]*\}\}", " ", t)
                t = re.sub(r"\{\|.*?\|\}", " ", t, flags=re.S)
                t = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", t)
                t = re.sub(r"\[https?://\S+\s*([^\]]*)\]|https?://\S+", r" \1 ", t)
                for w in rx_word.findall(t):
                    counts[w] = counts.get(w, 0) + 1
    return counts


def kreyol(src):
    heads = set()
    for line in open(os.path.join(src, "kaikki-ht.jsonl"), encoding="utf-8"):
        d = json.loads(line)
        w = d.get("word", "")
        if w and " " not in w and not re.search(r"\d", w) and d.get("pos") not in ("character", "suffix", "prefix"):
            heads.add(w)
    ours = set()
    for e in json.load(open(os.path.join(HERE, "i18n", "catalogue.json"), encoding="utf-8")):
        for w in re.findall(r"[A-Za-zÀ-ÿ’']+", e.get("ht") or ""):
            if len(w) > 1 and w == w.lower() and not re.search(r"[’']", w):
                ours.add(w)
    hand = set(BY_HAND.split())
    aim = {w.lower() for w in heads | hand}
    seen = set()
    wiki = os.path.join(src, "htwiki-pages-articles.xml.bz2")
    if os.path.exists(wiki):
        counts = wiki_counts(wiki)
        for w, n in counts.items():
            if n < 5 or len(w) < 2:
                continue
            # Kreyòl has many pairs told apart only by an accent (koule and koulè, po and pò), so a word written this often is a word
            # in its own right, unless the same word with accents is written far more often (lekol 165 times, lekòl 1,519): a slip
            most = max([counts.get(a, 0) for a in accented(w)] or [0])
            if most >= (5 if n >= 20 else 2) * n:
                continue
            seen.add(w)
        seen -= heads | ours | hand
        print("Kreyòl Wikipedia: %d words written, %d written five times or more and kept" % (len(counts), len(seen)))
    lines = ["# Clavis autocorrect, Kreyòl, made by tools/make_ac.py. w: English Wiktionary's Haitian Creole headwords (from kaikki.org's",
             "# extraction of the dump of 2026-10-01); c: words of Clavis's own Kreyòl; h: everyday words added by hand; s: words the Kreyòl",
             "# Wikipedia writes five times or more (dump of 2026-12-01), kept only as words never to change. Wiktionary's and Wikipedia's text",
             "# are under CC BY-SA 4.0, and this list is shared under the same licence (https://creativecommons.org/licenses/by-sa/4.0/).",
             "w " + " ".join(sorted(heads)),
             "c " + " ".join(sorted(ours - heads)),
             "h " + " ".join(sorted(hand - heads - ours)),
             "s " + " ".join(sorted(seen))]
    n = write("ac-ht.txt", lines)
    print("Kreyòl: %d from Wiktionary, %d from Clavis, %d by hand, %d from Wikipedia; %d bytes"
          % (len(heads), len(ours - heads), len(hand - heads - ours), len(seen), n))
    return {w.lower() for w in heads | ours | hand}


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    fr = french_forms(sys.argv[1])
    french(fr)
    ht = kreyol(sys.argv[1])         # Wiktionary's, Clavis's own and the hand list (not Wikipedia's words, which guard Kreyòl writing only)
    english(sys.argv[1], fr, ht)
