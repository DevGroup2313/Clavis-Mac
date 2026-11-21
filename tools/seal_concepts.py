"""New emblems for the seal of Clavis, offered side by side for the owner to choose (build 104).

Every concept keeps what was approved: the coin (the slim onyx bezel, the gilt fillet, the ivory face, onyx by night),
the double gold ring, CLAVIS in spaced capitals and the date round the bottom, a gold star at either side. Only the
emblem changes, so that the seal says what Clavis does, not only what it is called:

  A  The Lens Key      the key's bow is a magnifying lens with the family's star seen through it, over an open book,
                       with rays from the lens: a key that searches, and what it opens is knowledge.
  B  The Keyhole       a keyhole of light cut through an onyx heart, its rays spreading over the face, the star in the
                       round of the keyhole: what was locked, opened.
  C  The Key and Quill a compass rose behind a key crossed with a scholar's quill, the star in the key's bow: finding
                       the way, through what has been written.

Each has its small mark too (the same emblem without lettering), drawn for the bar and the browser tab, so the bar and
the home page show one design. Run:

    python3 -I tools/seal_concepts.py OUT_DIR     writes {a,b,c}-{seal,mark}-{day,night}.svg and sheet.html
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import clavis_seal as S  # noqa: E402

C = S.C
PAL = S.PAL


def P(x, y):
    return f"{x:.2f},{y:.2f}"


def extra_defs(k, p):
    """Gradients the new emblems need beyond the seal's own: lens glass, the light of the keyhole, book pages."""
    g = p["gold"]
    night = p["ink_lift"] != "#ffffff"
    page = ("#fffdf6", "#efe5cf") if not night else ("#f3e8cc", "#cdbb92")
    onyx = ("#2b2b33", "#0d0d10") if not night else ("#18181d", "#050507")
    return f"""<defs>
<radialGradient id="{k}-glass" cx="38%" cy="32%" r="78%"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff7e0" stop-opacity=".55"/><stop offset="1" stop-color="{g[1]}" stop-opacity=".28"/></radialGradient>
<radialGradient id="{k}-light" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#fffbe9"/><stop offset=".5" stop-color="{g[0]}"/><stop offset="1" stop-color="{g[1]}"/></radialGradient>
<linearGradient id="{k}-page" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{page[0]}"/><stop offset="1" stop-color="{page[1]}"/></linearGradient>
<radialGradient id="{k}-onyx" cx="45%" cy="35%" r="75%"><stop offset="0" stop-color="{onyx[0]}"/><stop offset="1" stop-color="{onyx[1]}"/></radialGradient>
<linearGradient id="{k}-feather" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="{page[1]}"/><stop offset="1" stop-color="{g[2]}"/></linearGradient>
</defs>"""


def rays_from(k, p, cx, cy, n, r0, r1a, r1b, w0, clip=True, op=None):
    out = []
    for i in range(n):
        a = math.radians(i * 360 / n + 360 / n / 2)
        long_ = i % 2 == 0
        r1, w = (r1a, w0) if long_ else (r1b, w0 * .66)
        ax, ay = math.cos(a), math.sin(a)
        px, py = -ay * w, ax * w
        o = (op or p["rays_op"])[0 if long_ else 1]
        out.append(f'<polygon points="{P(cx + ax * r0 + px, cy + ay * r0 + py)} {P(cx + ax * r0 - px, cy + ay * r0 - py)} {P(cx + ax * r1, cy + ay * r1)}" fill="url(#{k}-gold)" opacity="{o}"/>')
    body = "".join(out)
    return f'<g clip-path="url(#{k}-inner)">{body}</g>' if clip else body


# ------------------------------------------------------------------ A · the Lens Key
def book(k, p, cx, cy, w, h, lines=True):
    """An open book seen from the front: two pages rising from the spine, gilt-edged, a few lines of text."""
    g3 = p["gold"][3]
    lp = f"M{cx},{cy} C{cx - w * .3},{cy - h * .22} {cx - w * .72},{cy - h * .2} {cx - w},{cy - h * .02} L{cx - w},{cy + h * .62} C{cx - w * .7},{cy + h * .44} {cx - w * .3},{cy + h * .46} {cx},{cy + h * .66} Z"
    rp = f"M{cx},{cy} C{cx + w * .3},{cy - h * .22} {cx + w * .72},{cy - h * .2} {cx + w},{cy - h * .02} L{cx + w},{cy + h * .62} C{cx + w * .7},{cy + h * .44} {cx + w * .3},{cy + h * .46} {cx},{cy + h * .66} Z"
    cover = (f'<path d="M{cx},{cy + h * .74} C{cx - w * .32},{cy + h * .56} {cx - w * .74},{cy + h * .58} {cx - w * 1.06},{cy + h * .74} L{cx - w * 1.06},{cy + h * .66} '
             f'C{cx - w * .74},{cy + h * .5} {cx - w * .32},{cy + h * .48} {cx},{cy + h * .66} C{cx + w * .32},{cy + h * .48} {cx + w * .74},{cy + h * .5} {cx + w * 1.06},{cy + h * .66} '
             f'L{cx + w * 1.06},{cy + h * .74} C{cx + w * .74},{cy + h * .58} {cx + w * .32},{cy + h * .56} {cx},{cy + h * .74} Z" fill="url(#{k}-gold)"/>')
    out = [cover, f'<path d="{lp}" fill="url(#{k}-page)" stroke="{g3}" stroke-width="2.2" stroke-linejoin="round"/>',
           f'<path d="{rp}" fill="url(#{k}-page)" stroke="{g3}" stroke-width="2.2" stroke-linejoin="round"/>']
    if lines:
        for i in range(4):
            t = .14 + i * .11
            for sgn in (-1, 1):
                x0, x1 = cx + sgn * w * .16, cx + sgn * w * .84
                y0 = cy + h * t + 6
                out.append(f'<path d="M{x0},{y0 - h * .07} C{cx + sgn * w * .45},{y0 - h * .14} {cx + sgn * w * .7},{y0 - h * .12} {x1},{y0 - h * .04}" fill="none" stroke="{g3}" stroke-width="1.6" opacity=".45"/>')
    out.append(f'<path d="M{cx},{cy + 2} L{cx},{cy + h * .66}" stroke="{g3}" stroke-width="2.4"/>')
    return "".join(out)


def lens_key(k, p, cx, cy, R, r, ang, length, s=1.0, edge=0.0):
    """A key whose bow is a lens: a thick gold rim, glass with a glint, the shaft and ward running off at an angle."""
    ln = f' stroke="{p["gold"][3]}" stroke-width="{edge}" stroke-linejoin="round"' if edge else ""
    out = [f'<g transform="rotate({ang} {cx} {cy})">']
    y0 = cy + R - 4 * s
    out.append(f'<path d="M{cx - 13 * s},{y0} L{cx + 13 * s},{y0} L{cx + 8 * s},{y0 + 16 * s} L{cx - 8 * s},{y0 + 16 * s} Z" fill="url(#{k}-gold)"{ln}/>')
    c1 = y0 + 15 * s
    out.append(f'<rect x="{cx - 15 * s}" y="{c1}" width="{30 * s}" height="{8 * s}" rx="{4 * s}" fill="url(#{k}-gold-rod)"{ln}/>')
    top, bot = c1 + 10 * s, cy + length * s
    out.append(f'<rect x="{cx - 7 * s}" y="{top}" width="{14 * s}" height="{bot - top}" rx="{7 * s}" fill="url(#{k}-gold-rod)"{ln}/>')
    bx, b0 = cx + 5 * s, bot - 50 * s
    out.append(f'<path d="M{bx},{b0} H{bx + 26 * s} V{b0 + 12 * s} H{bx + 18 * s} V{b0 + 22 * s} H{bx + 30 * s} V{b0 + 36 * s} H{bx + 20 * s} V{b0 + 48 * s} H{bx} Z" fill="url(#{k}-gold)"{ln}/>')
    out.append(f'<path d="M{cx},{cy - R} a{R},{R} 0 1,0 0.01,0 Z M{cx},{cy - r} a{r},{r} 0 1,1 -0.01,0 Z" fill="url(#{k}-gold)" fill-rule="evenodd"{ln}/>')
    out.append('</g>')
    # the glass and its glint are drawn unrotated, so the light always falls from the upper left
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{k}-glass)"/>')
    if not edge:
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{R - 1}" fill="none" stroke="{p["gold"][3]}" stroke-width="1.2" opacity=".55"/>'
                   f'<circle cx="{cx}" cy="{cy}" r="{r + .8}" fill="none" stroke="{p["gold"][3]}" stroke-width="1.4" opacity=".6"/>'
                   f'<circle cx="{cx}" cy="{cy}" r="{(R + r) / 2}" fill="none" stroke="#fff6d8" stroke-width="1.1" opacity=".5"/>')
    gl = r * .72
    out.append(f'<path d="M{cx - gl * .82},{cy - gl * .2} A{gl},{gl} 0 0 1 {cx - gl * .2},{cy - gl * .82}" fill="none" stroke="#ffffff" stroke-width="{4.5 * s}" stroke-linecap="round" opacity=".9"/>')
    return "".join(out)


def concept_a(k, p, mark=False):
    if mark:
        # small: the lens key alone, bold and edged, so it stays clear at 16 to 36 pixels
        ring = f'<circle cx="{C}" cy="{C}" r="{S.R_FACE - 16}" fill="none" stroke="url(#{k}-gold-ring)" stroke-width="6"/>'
        return (S.frame(k, p) + ring
                + f'<g filter="url(#{k}-raise)">{lens_key(k, p, 268, 262, 104, 74, -42, 186, s=2.0, edge=8)}</g>'
                + f'<g filter="url(#{k}-cut)">{S.star_shape(k, p, 268, 262, 52)}</g>')
    lx, ly = 282, 246
    rays = rays_from(k, p, lx, ly, 36, 66, 188, 160, 2.0)
    return (S.plate(k, p) + rays + f'<g filter="url(#{k}-raise)">{book(k, p, 300, 374, 92, 70)}</g>'
            + f'<g filter="url(#{k}-raise)">{lens_key(k, p, lx, ly, 60, 42, -42, 196, s=1.12)}</g>'
            + f'<g filter="url(#{k}-cut)">{S.star_shape(k, p, lx, ly, 29)}</g>')


# ------------------------------------------------------------------ B · the Keyhole of Light
def keyhole(cx, cy, r, w0, w1, h):
    """A keyhole: a round head and a slot that widens downwards."""
    a = math.degrees(math.asin(w0 / r))
    x0, y0 = cx - w0, cy + r * math.cos(math.radians(a))
    x1, y1 = cx + w0, y0
    return (f"M{x0:.2f},{y0:.2f} A{r},{r} 0 1,1 {x1:.2f},{y1:.2f} L{cx + w1},{cy + h} Q{cx + w1},{cy + h + 8} {cx + w1 - 8},{cy + h + 8} "
            f"L{cx - w1 + 8},{cy + h + 8} Q{cx - w1},{cy + h + 8} {cx - w1},{cy + h} Z")


def concept_b(k, p, mark=False):
    night = p["ink_lift"] != "#ffffff"
    if mark:
        ring = f'<circle cx="{C}" cy="{C}" r="{S.R_FACE - 16}" fill="none" stroke="url(#{k}-gold-ring)" stroke-width="6"/>'
        heart = f'<circle cx="{C}" cy="{C}" r="{S.R_FACE - 34}" fill="url(#{k}-onyx)"/>'
        hole = f'<path d="{keyhole(C, 262, 82, 40, 62, 196)}" fill="url(#{k}-light)" stroke="{p["gold"][3]}" stroke-width="6"/>'
        return S.frame(k, p) + ring + heart + f'<g filter="url(#{k}-raise)">{hole}</g>' + f'<g filter="url(#{k}-cut)">{S.star_shape(k, p, C, 262, 58)}</g>'
    heart = (f'<circle cx="{C}" cy="{C}" r="{S.R_RING2 - 6}" fill="url(#{k}-onyx)"/>'
             f'<circle cx="{C}" cy="{C}" r="{S.R_RING2 - 6}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/>')
    hx, hy = C, 284
    rays = []
    for i in range(48):
        a = math.radians(i * 7.5 + 3.75)
        long_ = i % 2 == 0
        r0, r1, w = 52, (188 if long_ else 150), (2.6 if long_ else 1.6)
        ax, ay = math.cos(a), math.sin(a)
        px, py = -ay * w, ax * w
        rays.append(f'<polygon points="{P(hx + ax * r0 + px, hy + ay * r0 + py)} {P(hx + ax * r0 - px, hy + ay * r0 - py)} {P(hx + ax * r1, hy + ay * r1)}" fill="url(#{k}-gold)" opacity="{.75 if long_ else .45}"/>')
    rays_g = f'<g clip-path="url(#{k}-inner)">{"".join(rays)}</g>'
    glow = f'<circle cx="{hx}" cy="{hy}" r="96" fill="url(#{k}-light)" opacity="{.22 if not night else .3}" clip-path="url(#{k}-inner)"/>'
    hole = f'<path d="{keyhole(hx, hy, 50, 24, 38, 118)}" fill="url(#{k}-light)" stroke="{p["gold"][3]}" stroke-width="3"/>'
    rim = f'<path d="{keyhole(hx, hy, 50, 24, 38, 118)}" fill="none" stroke="#fff6d8" stroke-width="1.2" opacity=".6" transform="translate(-1,-1)"/>'
    return (S.plate(k, p) + heart + glow + rays_g + f'<g filter="url(#{k}-raise)">{hole}{rim}</g>'
            + f'<g filter="url(#{k}-cut)">{S.star_shape(k, p, hx, hy, 36)}</g>')


# ------------------------------------------------------------------ C · the Key and Quill on the Compass
def rose(k, p, cx, cy, R, r, op=1.0):
    lt, dk = p["star"]
    out = []
    for i in range(8):
        rr = R if i % 2 == 0 else r
        rot = i * 45
        w = rr * .16
        out.append(f'<g transform="rotate({rot} {cx} {cy})" opacity="{op}"><path d="M{cx},{cy} L{cx},{cy - rr} L{cx - w},{cy - w * 1.2} Z" fill="url(#{k}-gold)"/>'
                   f'<path d="M{cx},{cy} L{cx},{cy - rr} L{cx + w},{cy - w * 1.2} Z" fill="{p["gold"][3]}" opacity=".85"/></g>')
    return "".join(out)


def quill(k, p, x0, y0, x1, y1, width, edge=0.0):
    """A quill from its tip (x0,y0) to the end of its feather (x1,y1): a vane on either side of the shaft, a few barbs, a nib."""
    g3 = p["gold"][3]
    ln = f' stroke="{g3}" stroke-width="{edge}" stroke-linejoin="round"' if edge else f' stroke="{g3}" stroke-width="2"'
    L = math.hypot(x1 - x0, y1 - y0)
    ang = math.degrees(math.atan2(y1 - y0, x1 - x0))
    w = width
    vane = (f'M{L * .22},0 C{L * .38},{-w * 1.1} {L * .78},{-w * 1.15} {L},{-w * .1} C{L * .86},{w * .35} {L * .55},{w * .9} {L * .22},0 Z')
    out = [f'<g transform="translate({x0},{y0}) rotate({ang})">',
           f'<path d="{vane}" fill="url(#{k}-feather)"{ln}/>']
    if not edge:
        for i in range(7):
            t = .3 + i * .1
            out.append(f'<path d="M{L * t},{-w * .02} L{L * (t + .07)},{-w * .72 * (1 - abs(t - .62))}" stroke="{g3}" stroke-width="1.2" opacity=".5"/>')
    out.append(f'<path d="M0,0 L{L * .98},{-w * .06}" stroke="url(#{k}-gold-rod)" stroke-width="{5 if not edge else 12}" stroke-linecap="round"/>')
    out.append(f'<path d="M0,0 L{L * .12},{-w * .2} L{L * .14},{w * .14} Z" fill="url(#{k}-gold)"{ln}/>')
    out.append('</g>')
    return "".join(out)


def concept_c(k, p, mark=False):
    if mark:
        ring = f'<circle cx="{C}" cy="{C}" r="{S.R_FACE - 16}" fill="none" stroke="url(#{k}-gold-ring)" stroke-width="6"/>'
        return (S.frame(k, p) + ring + rose(k, p, C, C, 214, 120, .9)
                + f'<g filter="url(#{k}-raise)">{quill(k, p, 214, 508, 452, 144, 58, edge=7)}</g>'
                + f'<g filter="url(#{k}-raise)">{S.key_shape(k, p, cx=C, by=212, scale=1.55, length=196, edge=7)}</g>'
                + f'<g filter="url(#{k}-cut)">{S.star_shape(k, p, C, 212, 40)}</g>')
    return (S.plate(k, p) + f'<g clip-path="url(#{k}-inner)">{rose(k, p, C, C, 190, 112, .55)}</g>'
            + f'<g filter="url(#{k}-raise)">{quill(k, p, 252, 452, 418, 176, 38)}</g>'
            + f'<g filter="url(#{k}-raise)">{S.key_shape(k, p, cx=C, by=214, scale=.86, length=262)}</g>'
            + f'<g filter="url(#{k}-cut)">{S.star_shape(k, p, C, 214, 25)}</g>')


CONCEPTS = {"a": concept_a, "b": concept_b, "c": concept_c}


def svg(k, p, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="640" height="640" role="img" aria-label="Clavis">'
            f'{S.defs(k, p)}{extra_defs(k, p)}{body}</svg>')


def build(out):
    os.makedirs(out, exist_ok=True)
    for name, fn in CONCEPTS.items():
        for dress in ("day", "night"):
            p = PAL[dress]
            k = f"c{name}{dress[0]}"
            with open(os.path.join(out, f"{name}-seal-{dress}.svg"), "w", encoding="utf-8") as f:
                f.write(svg(k, p, fn(k, p)))
            k = f"c{name}{dress[0]}m"
            with open(os.path.join(out, f"{name}-mark-{dress}.svg"), "w", encoding="utf-8") as f:
                f.write(svg(k, p, fn(k, p, mark=True)))
    for dress in ("day", "night"):      # today's seal, for comparison
        p = PAL[dress]
        k = "cn" + dress[0]
        with open(os.path.join(out, f"now-seal-{dress}.svg"), "w", encoding="utf-8") as f:
            f.write(S.svg(k, p, "".join(S.LAYER_FN[n](k, p) for n in S.LAYERS)))
        k = "cn" + dress[0] + "m"
        with open(os.path.join(out, f"now-mark-{dress}.svg"), "w", encoding="utf-8") as f:
            f.write(S.svg(k, p, S.mark(k, p)))
    print("concepts written to", out)


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else ".")
