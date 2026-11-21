"""The seal of Clavis, drawn as the family's finest seals are (Inkwell's, Ingenium's): a slim polished onyx bezel, one
gilt fillet, a domed face, a fine double gold ring, the name in spaced Cinzel capitals with a crisp engraved edge, the
day it was begun in small capitals below, a gold star at either side, fine rays, and one clear emblem: a gold key whose
bow holds the family's four-pointed star, set with a pearl.

Every part is lit with clean gradients and a single soft lift, never a blur or a heavy bevel, so the seal stays sharp
from the 1024-pixel icon down to the 32-pixel tab. It is drawn as layers that the app stacks in depth (src/seal3d.js
tilts them under the pointer and gives them the family's motion): the plate (bezel, face, rings, name, date, stars), the
rays, the key, and the star in its bow. Flattened, the same layers make the icons. The mark is the seal without its
lettering or rays, its emblem larger, for the bar and the browser tab, where letters would be too small to read.

    python3 -I tools/clavis_seal.py OUT_DIR     writes {plate,rays,key,star}-{day,night}.svg, seal-{day,night}.svg and
                                                mark-{day,night}.svg
"""
import math
import os
import sys

C = 320.0
DATE = "XIX · NOVEMBRIS · MMXXVI"
FONT = "'Clavis Cinzel B',Cinzel,'Trajan Pro',Georgia,serif"

PAL = {
    "day": dict(
        bezel=("#5d5d69", "#2b2b33", "#0d0d10"), bezel_hi="#ffffff", face=("#fffdf8", "#f7f1e4", "#e8dec8"),
        gold=("#fbf0c8", "#e6c77c", "#c99b47", "#8b6224"), ink=("#3d3d47", "#1d1d23", "#0c0c0f"), ink_lift="#ffffff",
        date="#8a6424", rays_op=(.5, .3), star=("#4e4e5a", "#1b1b21"), pearl=("#ffffff", "#efe6d3"),
        shadow="#1a1408", lift=.26, face_edge=.11),
    "night": dict(
        bezel=("#6a6a76", "#2c2c35", "#08080a"), bezel_hi="#fff3d0", face=("#2c2c33", "#1f1f25", "#141418"),
        gold=("#fcefc6", "#e8c77a", "#c99b47", "#8b6224"), ink=("#fcefc6", "#e6c77c", "#b88a3a"), ink_lift="#000000",
        date="#d9b25e", rays_op=(.62, .38), star=("#fbe9b6", "#c99d4c"), pearl=("#ffffff", "#e9ddc3"),
        shadow="#000000", lift=.5, face_edge=.3),
}

R_BEZEL, R_FILLET, R_FACE = 306, 290, 287
R_RING, R_RING2 = 207, 199          # the double gold ring round the emblem
R_NAME, R_DATE = 226, 255           # baselines: the name reads round the top, the date round the bottom
LAYERS = ("plate", "rays", "key", "star")


def P(x, y):
    return f"{x:.2f},{y:.2f}"


def polar(r, deg, cx=C, cy=C):
    a = math.radians(deg)
    return cx + r * math.cos(a), cy + r * math.sin(a)


def arc(r, a0, a1, sweep):
    (x0, y0), (x1, y1) = polar(r, a0), polar(r, a1)
    return f"M{P(x0, y0)} A{r},{r} 0 0 {sweep} {P(x1, y1)}"


def star4(cx, cy, r, waist, fill, extra=""):
    pts = []
    for i in range(8):
        a = math.radians(-90 + i * 45)
        rr = r if i % 2 == 0 else waist
        pts.append(P(cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return f'<polygon points="{" ".join(pts)}" fill="{fill}"{extra}/>'


def defs(k, p):
    g, b, f, ink = p["gold"], p["bezel"], p["face"], p["ink"]
    sh = p["shadow"]
    return f"""<defs>
<linearGradient id="{k}-bezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{b[0]}"/><stop offset=".45" stop-color="{b[1]}"/><stop offset="1" stop-color="{b[2]}"/></linearGradient>
<linearGradient id="{k}-bezel-hi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{p['bezel_hi']}" stop-opacity=".55"/><stop offset=".38" stop-color="{p['bezel_hi']}" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
<radialGradient id="{k}-face" cx="42%" cy="34%" r="76%"><stop offset="0" stop-color="{f[0]}"/><stop offset=".6" stop-color="{f[1]}"/><stop offset="1" stop-color="{f[2]}"/></radialGradient>
<radialGradient id="{k}-face-edge" cx="50%" cy="50%" r="50%"><stop offset=".9" stop-color="{sh}" stop-opacity="0"/><stop offset="1" stop-color="{sh}" stop-opacity="{p['face_edge']}"/></radialGradient>
<linearGradient id="{k}-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{g[0]}"/><stop offset=".38" stop-color="{g[1]}"/><stop offset=".72" stop-color="{g[2]}"/><stop offset="1" stop-color="{g[3]}"/></linearGradient>
<linearGradient id="{k}-gold-ring" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{g[0]}"/><stop offset=".5" stop-color="{g[2]}"/><stop offset="1" stop-color="{g[1]}"/></linearGradient>
<linearGradient id="{k}-gold-rod" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{g[3]}"/><stop offset=".3" stop-color="{g[0]}"/><stop offset=".55" stop-color="{g[1]}"/><stop offset="1" stop-color="{g[3]}"/></linearGradient>
<linearGradient id="{k}-ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{ink[0]}"/><stop offset=".55" stop-color="{ink[1]}"/><stop offset="1" stop-color="{ink[2]}"/></linearGradient>
<radialGradient id="{k}-pearl" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="{p['pearl'][0]}"/><stop offset="1" stop-color="{p['pearl'][1]}"/></radialGradient>
<filter id="{k}-lift" x="-10%" y="-10%" width="120%" height="124%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="{sh}" flood-opacity="{p['lift']}"/></filter>
<filter id="{k}-raise" x="-30%" y="-20%" width="160%" height="150%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="{sh}" flood-opacity="{min(.6, p['lift'] + .06)}"/></filter>
<filter id="{k}-cut" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
 <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b"/><feOffset in="b" dx="0" dy="2.2" result="o"/><feFlood flood-color="{sh}" flood-opacity="{min(.6, p['lift'] + .08)}"/><feComposite in2="o" operator="in" result="cast"/>
 <feOffset in="SourceAlpha" dx="1" dy="1.2" result="a1"/><feComposite in="SourceAlpha" in2="a1" operator="out" result="e1"/><feFlood flood-color="#ffffff" flood-opacity=".5"/><feComposite in2="e1" operator="in" result="hi"/>
 <feMerge><feMergeNode in="cast"/><feMergeNode in="SourceGraphic"/><feMergeNode in="hi"/></feMerge></filter>
<path id="{k}-top" d="{arc(R_NAME, 196, 344, 1)}"/><path id="{k}-bot" d="{arc(R_DATE, 158, 22, 0)}"/>
<clipPath id="{k}-inner"><circle cx="{C}" cy="{C}" r="{R_RING2 - 3}"/></clipPath>
</defs>"""


def lettering(k, p, text, size, spacing, path, r, a0, a1, fill, lift, lift_dy, weight):
    """Text round an arc, truly centred: the spacing after the last letter is taken back, so the name sits on the
    seal's axis. A one-pixel lift beneath gives it the crisp edge of a letter cut into the face."""
    length = r * math.radians(abs(a1 - a0))
    start = length / 2 + spacing / 2
    t = f'font-family="{FONT}" font-weight="{weight}" font-size="{size}" letter-spacing="{spacing}" text-anchor="middle"'
    out = []
    if lift:
        out.append(f'<text {t} fill="{lift[0]}" opacity="{lift[1]}" transform="translate(0,{lift_dy})"><textPath href="#{path}" startOffset="{start:.2f}">{text}</textPath></text>')
    out.append(f'<text {t} fill="{fill}"><textPath href="#{path}" startOffset="{start:.2f}">{text}</textPath></text>')
    return "".join(out)


def frame(k, p):
    """The bezel, the fillet and the face: the coin the seal is struck on."""
    return (f'<g filter="url(#{k}-lift)"><circle cx="{C}" cy="{C}" r="{R_BEZEL}" fill="url(#{k}-bezel)"/></g>'
            f'<circle cx="{C}" cy="{C}" r="{R_BEZEL - 1.2}" fill="none" stroke="url(#{k}-bezel-hi)" stroke-width="2.4"/>'
            f'<circle cx="{C}" cy="{C}" r="{R_FILLET}" fill="url(#{k}-gold)"/>'
            f'<circle cx="{C}" cy="{C}" r="{R_FACE}" fill="url(#{k}-face)"/>'
            f'<circle cx="{C}" cy="{C}" r="{R_FACE}" fill="url(#{k}-face-edge)"/>')


def plate(k, p):
    lift_name = (p["ink_lift"], .85 if p["ink_lift"] == "#ffffff" else .6)
    name = lettering(k, p, "CLAVIS", 60, 21, k + "-top", R_NAME, 196, 344, f"url(#{k}-ink)", lift_name, 1.3, 600)
    date = lettering(k, p, DATE, 19.5, 4.2, k + "-bot", R_DATE, 158, 22, p["date"], (p["ink_lift"], .5 if p["ink_lift"] == "#ffffff" else .55), 1, 600)
    stars = "".join(star4(*polar((R_RING + R_FACE) / 2 + 1, a), 10.5, 2.6, f"url(#{k}-gold)") for a in (180, 0))
    rings = (f'<circle cx="{C}" cy="{C}" r="{R_RING}" fill="none" stroke="url(#{k}-gold-ring)" stroke-width="3.2"/>'
             f'<circle cx="{C}" cy="{C}" r="{R_RING2}" fill="none" stroke="url(#{k}-gold-ring)" stroke-width="1.2" opacity=".85"/>')
    return frame(k, p) + rings + f'<g filter="url(#{k}-raise)">{stars}</g>' + name + date


def rays(k, p):
    """Fine gold rays from the heart of the seal to the ring, long and short in turn, so the app can turn them slowly."""
    out = []
    n = 40
    for i in range(n):
        a = i * 360 / n + 360 / n / 2
        long_ = i % 2 == 0
        r0, r1, w = 92, (192 if long_ else 160), (2.3 if long_ else 1.5)
        ax, ay = math.cos(math.radians(a)), math.sin(math.radians(a))
        px, py = -ay * w, ax * w
        out.append(f'<polygon points="{P(C + ax * r0 + px, C + ay * r0 + py)} {P(C + ax * r0 - px, C + ay * r0 - py)} {P(C + ax * r1, C + ay * r1)}" '
                   f'fill="url(#{k}-gold)" opacity="{p["rays_op"][0] if long_ else p["rays_op"][1]}"/>')
    return f'<g clip-path="url(#{k}-inner)">{"".join(out)}</g>'


# ---- the key: one gold key, upright, its bow a ring that holds the star ----
BOW = (C, 212.0)        # the centre of the bow
R_BOW, R_HOLE = 57.0, 39.0


def key_shape(k, p, cx=C, by=BOW[1], scale=1.0, length=286.0, edge=0.0):
    """The key along its own axis: a ring bow, a flared throat, two collars, a slender turned shaft with a band, and a
    stepped ward. Everything is gold, lit from the upper left; the shaft is lit as a rod. edge draws a fine dark line
    round every part, for the small mark, where gold alone would fade into the ivory."""
    s = scale
    ln = f' stroke="{p["gold"][3]}" stroke-width="{edge}" stroke-linejoin="round"' if edge else ""
    ring = (f'<path d="M{cx},{by - R_BOW * s} a{R_BOW * s},{R_BOW * s} 0 1,0 0.01,0 Z M{cx},{by - R_HOLE * s} a{R_HOLE * s},{R_HOLE * s} 0 1,1 -0.01,0 Z" '
            f'fill="url(#{k}-gold)" fill-rule="evenodd"{ln}/>')
    if not edge:
        ring += (f'<circle cx="{cx}" cy="{by}" r="{(R_BOW - .8) * s}" fill="none" stroke="{p["gold"][3]}" stroke-width="{1.1 * s}" opacity=".55"/>'
                 f'<circle cx="{cx}" cy="{by}" r="{(R_HOLE + .7) * s}" fill="none" stroke="{p["gold"][3]}" stroke-width="{1.1 * s}" opacity=".5"/>'
                 f'<circle cx="{cx}" cy="{by}" r="{(R_BOW + R_HOLE) / 2 * s}" fill="none" stroke="#fff6d8" stroke-width="{1 * s}" opacity=".45"/>')
    y0 = by + R_BOW * s - 3 * s          # the throat starts inside the ring
    throat = f'<path d="M{cx - 15 * s},{y0} L{cx + 15 * s},{y0} L{cx + 8.5 * s},{y0 + 17 * s} L{cx - 8.5 * s},{y0 + 17 * s} Z" fill="url(#{k}-gold)"{ln}/>'
    c1 = y0 + 16 * s
    collars = (f'<rect x="{cx - 17 * s}" y="{c1}" width="{34 * s}" height="{8 * s}" rx="{4 * s}" fill="url(#{k}-gold-rod)"{ln}/>'
               f'<rect x="{cx - 12.5 * s}" y="{c1 + 11 * s}" width="{25 * s}" height="{6 * s}" rx="{3 * s}" fill="url(#{k}-gold-rod)"{ln}/>')
    top, bot = c1 + 16 * s, by + length * s
    band = f'<rect x="{cx - 11.5 * s}" y="{top + (bot - top) * .36}" width="{23 * s}" height="{6 * s}" rx="{3 * s}" fill="url(#{k}-gold-rod)"{ln}/>' if length > 230 else ""
    shaft = f'<rect x="{cx - 7.5 * s}" y="{top}" width="{15 * s}" height="{bot - top}" rx="{7.5 * s}" fill="url(#{k}-gold-rod)"{ln}/>' + band
    # the ward: three steps of different reach, as a true lever key's bit is cut, so it never reads as a letter
    bx, b0 = cx + 6 * s, bot - 60 * s
    steps = [(0, 23), (9, 31), (24, 21), (32, 35), (48, 27), (56, 27)]
    d = f"M{bx},{b0}"
    for i, (y, x) in enumerate(steps):
        nxt = steps[i + 1][0] if i + 1 < len(steps) else 56
        d += f" H{bx + x * s} V{b0 + nxt * s}" if i + 1 < len(steps) else ""
    d += f" H{bx} Z"
    bit = f'<path d="{d}" fill="url(#{k}-gold)"{ln}/>'
    return ring + throat + collars + shaft + bit


def key(k, p):
    return f'<g filter="url(#{k}-raise)">{key_shape(k, p)}</g>'


def star_shape(k, p, cx, cy, r, pearl=True):
    """The family's four-pointed star (Ingenium's cut), each point in two facets, light and dark, with a pearl at its heart."""
    lt, dk = p["star"]
    out = []
    for rot in (0, 90, 180, 270):
        w = r * .5 * math.cos(math.radians(45))
        a = (f'<path fill="{lt}" d="M{cx},{cy} L{cx},{cy - r} C{cx - r * .06},{cy - r * .75} {cx - r * .18},{cy - r * .53} {cx - w},{cy - w} Z" transform="rotate({rot} {cx} {cy})"/>'
             f'<path fill="{dk}" d="M{cx},{cy} L{cx},{cy - r} C{cx + r * .06},{cy - r * .75} {cx + r * .18},{cy - r * .53} {cx + w},{cy - w} Z" transform="rotate({rot} {cx} {cy})"/>')
        out.append(a)
    if pearl:
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{r * .3}" fill="url(#{k}-gold)"/><circle cx="{cx}" cy="{cy}" r="{r * .2}" fill="url(#{k}-pearl)"/>'
                   f'<circle cx="{cx - r * .07}" cy="{cy - r * .07}" r="{r * .055}" fill="#ffffff" opacity=".95"/>')
    return "".join(out)


def star(k, p):
    return f'<g filter="url(#{k}-cut)">{star_shape(k, p, BOW[0], BOW[1], R_HOLE - 7)}</g>'


LAYER_FN = {"plate": plate, "rays": rays, "key": key, "star": star}


def mark(k, p):
    """The seal as it is seen small (the bar, the browser tab): the coin and a bold key drawn for 32 to 40 pixels, with
    a full ring bow, one collar, a stout shaft and a single-notched ward, edged in onyx by day so the gold stands clear
    of the ivory. The star in its bow is kept, small, so the mark is still Clavis's at a glance."""
    edge = p["ink"][2] if p["ink_lift"] == "#ffffff" else p["gold"][3]
    ln = f' stroke="{edge}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"'
    cx, by, R, r = C, 222.0, 108.0, 58.0
    bow = (f'<path d="M{cx},{by - R} a{R},{R} 0 1,0 0.01,0 Z M{cx},{by - r} a{r},{r} 0 1,1 -0.01,0 Z" fill="url(#{k}-gold)" fill-rule="evenodd"{ln}/>')
    y0 = by + R - 8
    body = (f'<rect x="{cx - 21}" y="{y0}" width="42" height="{532 - y0}" rx="21" fill="url(#{k}-gold-rod)"{ln}/>'
            f'<rect x="{cx - 40}" y="{y0 + 14}" width="80" height="24" rx="12" fill="url(#{k}-gold-rod)"{ln}/>'
            f'<path d="M{cx + 14},{430} H{cx + 82} V{464} H{cx + 52} V{486} H{cx + 82} V{526} H{cx + 14} Z" fill="url(#{k}-gold)"{ln}/>')
    gem = star_shape(k, p, cx, by, r - 12)
    ring = f'<circle cx="{C}" cy="{C}" r="{R_FACE - 16}" fill="none" stroke="url(#{k}-gold-ring)" stroke-width="6"/>'
    return (frame(k, p) + ring + f'<g filter="url(#{k}-raise)">{body}{bow}</g>' + f'<g filter="url(#{k}-cut)">{gem}</g>')


def svg(k, p, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="640" height="640" role="img" aria-label="Clavis">'
            f'{defs(k, p)}{body}</svg>')


def build(out):
    os.makedirs(out, exist_ok=True)
    for dress in ("day", "night"):
        p = PAL[dress]
        for name in LAYERS:
            k = "cv" + dress[0] + name[:2]
            with open(os.path.join(out, f"{name}-{dress}.svg"), "w", encoding="utf-8") as f:
                f.write(svg(k, p, LAYER_FN[name](k, p)))
        k = "cv" + dress[0]
        with open(os.path.join(out, f"seal-{dress}.svg"), "w", encoding="utf-8") as f:
            f.write(svg(k, p, "".join(LAYER_FN[n](k, p) for n in LAYERS)))
        k = "cv" + dress[0] + "m"
        with open(os.path.join(out, f"mark-{dress}.svg"), "w", encoding="utf-8") as f:
            f.write(svg(k, p, mark(k, p)))
    print("Clavis seal layers written to", out)


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else ".")
