#!/usr/bin/env python3
"""The apps' stones in the Menu, drawn as cut gems (build 173).

Her words (3 December 2026): "The apps buttons do not look right, they look a bit too smooth and buttery and not like cut gemstones,
please fix that."

Each stone is a step cut (an emerald cut): an octagon with its corners cut at 45 degrees, two rings of flat facets stepping down to a
flat table, and, seen through the table, the pavilion's own step. Every facet is one flat colour with a hard edge (no blur, no gradient),
lit from above and to the left: the upper and left facets catch the light, the lower and right fall into shade, and the inner ring answers
the outer one the other way round, as a cut stone's steps do. The colours are the family's (Carpe Diem's and Ingenium's stones): Tabula
onyx, Abacus emerald, Imago claret, Scriba sapphire, Fontes champagne.

The drawing is laid on each key with border-image, sliced 9 pixels from every edge: the corners (where the facets meet at an angle) are
drawn at their true size whatever the key's width, and only the straight runs between them stretch. This prints the CSS block for
src/clavis.css; nothing else reads it.

    python3 -I tools/gem_cut.py > /tmp/gems.css
"""
import base64
import colorsys

W, H = 48, 26          # the drawing; the 9-pixel slices keep its corners true at any width
SLICE = 9

# the rings, outside in: (inset across, inset down, corner cut across, corner cut down)
RINGS = [
    (0.0, 0.0, 5.0, 5.0),    # the girdle: the stone's outline
    (3.2, 2.4, 3.3, 2.9),    # the outer step meets the inner step
    (6.2, 4.6, 1.6, 1.3),    # the inner step meets the table
]
PAVILION = (8.6, 7.0)      # the pavilion's step, seen through the table

# how much light each facet catches (+1 white, -1 black), in the order top, top right, right, bottom right, bottom, bottom left, left,
# top left; the inner ring answers the outer one the other way round
OUTER = [0.62, 0.10, -0.40, -0.80, -0.70, -0.25, 0.28, 0.88]
INNER = [-0.12, -0.35, 0.18, 0.05, 0.30, 0.12, -0.30, 0.20]

GEMS = {
    # name: (the table's colour, the lettering, light lettering?)
    "tabula": ("#27272a", "#ffffff"),
    "abacus": ("#285b43", "#ffffff"),
    "imago": ("#7f2632", "#ffffff"),
    "scriba": ("#2e4265", "#ffffff"),
    "fontes": ("#dcc28a", "#3d2a0c"),
}


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgbhex(c):
    return "#" + "".join("%02x" % max(0, min(255, round(v * 255))) for v in c)


def shade(base, t):
    """the base colour as a facet sees it: lighter towards the light (keeping its colour), darker away from it"""
    h, l, s = colorsys.rgb_to_hls(*hexrgb(base))
    if t >= 0:
        l2 = l + (0.93 - l) * t
        s2 = min(1.0, s * (1 + 0.2 * t))
    else:
        l2 = l * (1 + 0.86 * t)
        s2 = s
    return rgbhex(colorsys.hls_to_rgb(h, max(0.0, min(1.0, l2)), s2))


def ring(dx, dy, cx, cy):
    return [(dx + cx, dy), (W - dx - cx, dy), (W - dx, dy + cy), (W - dx, H - dy - cy),
            (W - dx - cx, H - dy), (dx + cx, H - dy), (dx, H - dy - cy), (dx, dy + cy)]


def pts(p):
    return " ".join("%g,%g" % (round(x, 2), round(y, 2)) for x, y in p)


def svg(base):
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" shape-rendering="geometricPrecision">' % (W, H, W, H)]
    rs = [ring(*r) for r in RINGS]
    # the table, and the pavilion's step under it, a little deeper
    out.append('<polygon points="%s" fill="%s"/>' % (pts(rs[2]), shade(base, 0.04)))
    px, py = PAVILION
    out.append('<rect x="%g" y="%g" width="%g" height="%g" fill="%s"/>' % (px, py, W - 2 * px, H - 2 * py, shade(base, -0.16)))
    out.append('<path d="M%g %gH%g" stroke="%s" stroke-width=".7" opacity=".55"/>' % (px, py + .35, W - px, shade(base, 0.55)))
    # the two rings of facets
    for (a, b, light) in ((rs[0], rs[1], OUTER), (rs[1], rs[2], INNER)):
        for i in range(8):
            j = (i + 1) % 8
            out.append('<polygon points="%s" fill="%s"/>' % (pts([a[i], a[j], b[j], b[i]]), shade(base, light[i])))
    # the edges catching the light: the girdle's top and left, the table's top; the lower edges in shade
    g, t = rs[0], rs[2]
    out.append('<polyline points="%s" fill="none" stroke="%s" stroke-width=".8" opacity=".85"/>' % (pts([g[6], g[7], g[0], g[1]]), shade(base, 0.96)))
    out.append('<polyline points="%s" fill="none" stroke="%s" stroke-width=".7" opacity=".7"/>' % (pts([t[7], t[0], t[1]]), shade(base, 0.8)))
    out.append('<polyline points="%s" fill="none" stroke="%s" stroke-width=".7" opacity=".6"/>' % (pts([t[3], t[4], t[5]]), shade(base, -0.85)))
    # the family's gold glints at two corners (Carpe Diem's stones)
    out.append('<polygon points="%s" fill="#f3d58e" opacity=".34"/>' % pts([rs[0][7], rs[0][0], rs[1][0], rs[1][7]]))
    out.append('<polygon points="%s" fill="#c9a15a" opacity=".28"/>' % pts([rs[0][3], rs[0][4], rs[1][4], rs[1][3]]))
    # the outline, so a pale stone stands clear of a white page
    out.append('<polygon points="%s" fill="none" stroke="%s" stroke-width=".9" opacity=".55"/>' % (pts(rs[0]), shade(base, -0.72)))
    out.append('</svg>')
    return "".join(out)


def url(s):
    return 'url("data:image/svg+xml;base64,%s")' % base64.b64encode(s.encode()).decode()


def main():
    print("/* the stones' drawings, made by tools/gem_cut.py */")
    for name, (base, ink) in GEMS.items():
        print('[data-gem="%s"]{--gem-cut:%s;--gem-ink:%s}' % (name, url(svg(base)), ink))


if __name__ == "__main__":
    main()
