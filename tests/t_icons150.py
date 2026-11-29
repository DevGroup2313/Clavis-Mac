"""Clavis build 150: the sites' logos by day and by night, fetched by the desktop app (platforms/desktop/app.py: fetch_icon, _icon_bytes,
_svg_held). Her words (29 November 2026): "I also want for Clavis' browser and all of the other apps' browsers to show the dark mode look of
the apps logos on Night mode". A small server on this computer stands in for the sites (the app's rule that logos come only from the open
internet is relaxed for its address alone, and tested as it is at the end).
python3 -I tests/t_icons150.py"""
import base64, http.server, os, re, sys, threading, types
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "platforms", "desktop", "app.py"), encoding="utf-8").read()
src = re.sub(r"@@(\w+)@@", lambda m: "42071" if m.group(1) == "PORT" else "150" if m.group(1) == "PASS" else "clavis" if m.group(1) == "FILE" else "Clavis", src)
m = types.ModuleType("clavisapp"); m.__file__ = os.path.join(HERE, "x.py")
exec(compile(src, "app.py", "exec"), m.__dict__)
passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)

PNG_DAY = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
PNG_NIGHT = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==")
SVG = (b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><style>path{fill:#111}'
       b'@media (prefers-color-scheme: dark){path{fill:#eee}}@media (prefers-color-scheme:light){path{stroke:#000}}</style>'
       b'<path d="M2 2h12v12H2z"/></svg>')
ROUTES = {"/day.png": ("image/png", PNG_DAY), "/night.png": ("image/png", PNG_NIGHT), "/logo.svg": ("image/svg+xml", SVG),
          "/page.html": ("text/html", b"<!doctype html><title>not a picture</title>"), "/flat.svg": ("image/svg+xml", b'<svg xmlns="http://www.w3.org/2000/svg"/>')}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path == "/away":
            self.send_response(302); self.send_header("Location", "http://10.11.12.13/day.png"); self.end_headers(); return
        if self.path == "/near":
            self.send_response(302); self.send_header("Location", "/night.png"); self.end_headers(); return
        if self.path == "/cookie.png":
            got = self.headers.get("Cookie")
            self.send_response(200); self.send_header("Content-Type", "image/png"); self.end_headers()
            self.wfile.write(PNG_NIGHT if got else PNG_DAY); return
        r = ROUTES.get(self.path)
        if not r:
            self.send_response(404); self.end_headers(); return
        self.send_response(200); self.send_header("Content-Type", r[0]); self.end_headers(); self.wfile.write(r[1])
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
B = "http://127.0.0.1:%d" % port
real_public = m._public_ip
m._public_ip = lambda host: host == "127.0.0.1"          # this computer stands in for the open internet; 10.11.12.13 stays private
def data_of(u):
    head, _, body = u.partition(",")
    return base64.b64decode(body) if u else b""
def fresh():
    m.ICON_CACHE.clear()

print("1. a site that gives its own logo for the night")
fresh()
got = m.fetch_icon([{"href": B + "/day.png", "sizes": "32x32"}, {"href": B + "/night.png", "sizes": "32x32", "media": "(prefers-color-scheme: dark)"},
                    {"href": B + "/favicon.ico"}], B + "/a")
ok(data_of(got["light"]) == PNG_DAY, "by day: the site's day logo")
ok(data_of(got["dark"]) == PNG_NIGHT, "by night: the site's own night logo")
fresh()
got = m.fetch_icon([{"href": B + "/night.png", "media": "screen and (prefers-color-scheme:dark)"}, {"href": B + "/day.png", "media": "(prefers-color-scheme: light)"}], B + "/a")
ok(data_of(got["light"]) == PNG_DAY and data_of(got["dark"]) == PNG_NIGHT, "the night logo first in the page, and media written otherwise, are read the same")

print("2. an SVG logo that changes itself by Day and Night is held to each")
fresh()
got = m.fetch_icon([{"href": B + "/logo.svg", "type": "image/svg+xml"}], B + "/b")
day, night = data_of(got["light"]).decode(), data_of(got["dark"]).decode()
ok(got["light"].startswith("data:image/svg+xml;base64,") and got["dark"].startswith("data:image/svg+xml;base64,"), "both are pictures (SVG)")
ok("@media (max-width:0px){path{fill:#eee}}" in day and "@media (min-width:0px){path{stroke:#000}}" in day, "by day: the night rules never hold, the day rules always")
ok("@media (min-width:0px){path{fill:#eee}}" in night and "@media (max-width:0px){path{stroke:#000}}" in night, "by night: the night rules always hold, the day rules never")
ok("prefers-color-scheme" not in day + night, "what the computer prefers no longer chooses")
fresh()
got = m.fetch_icon([{"href": B + "/flat.svg", "type": "image/svg+xml"}], B + "/b2")
ok(got["light"] and got["dark"] == "", "an SVG that never changes is one logo (the page's side cares for its night)")

print("3. safety")
fresh()
ok(m.fetch_icon([{"href": B + "/away"}], B + "/c") == {"light": "", "dark": ""}, "a redirect to an address not on the open internet is never followed")
fresh()
ok(data_of(m.fetch_icon([{"href": B + "/near"}], B + "/d")["light"]) == PNG_NIGHT, "a redirect on the open internet is followed")
fresh()
ok(m.fetch_icon([{"href": B + "/page.html"}], B + "/e") == {"light": "", "dark": ""}, "a page that is not a picture is never taken for a logo")
fresh()
ok(m.fetch_icon([{"href": "file:///etc/hosts"}, {"href": "javascript:alert(1)"}, {"href": "http://user:pw@127.0.0.1:%d/day.png" % port}], B + "/f") ==
   {"light": "", "dark": ""}, "no file, no script, no name and password")
inline = "data:image/png;base64," + base64.b64encode(PNG_NIGHT).decode()
fresh()
ok(data_of(m.fetch_icon([{"href": inline}], B + "/g")["light"]) == PNG_NIGHT, "a picture written into the page is read from it, with no fetching")
fresh()
ok(m.fetch_icon([{"href": "data:text/html;base64,PHNjcmlwdD4="}], B + "/h") == {"light": "", "dark": ""}, "something else written into the page is not")
fresh()
m.fetch_icon([{"href": B + "/cookie.png"}], B + "/i")
ok(len(m.ICON_CACHE) == 1 and data_of(list(m.ICON_CACHE.values())[0]["light"]) == PNG_DAY, "no cookie is sent with the request")
fresh()
m._public_ip = real_public
ok(m.fetch_icon([{"href": B + "/day.png"}], B + "/j") == {"light": "", "dark": ""}, "with the app's own rule: this computer's addresses are never asked")
ok(not m._icon_safe("http://192.168.1.1/x.png") and not m._icon_safe("http://localhost/x.png"), "nor the home network's")
import socket
_real_gai = socket.getaddrinfo
def _gai(host, port, *a, **k):
    table = {"nat64-public": "64:ff9b::b9c7:6c99", "nat64-home": "64:ff9b::c0a8:0101", "mapped-home": "::ffff:192.168.1.1"}
    if host in table:
        return [(socket.AF_INET6, 0, 0, "", (table[host], 0))]
    return _real_gai(host, port, *a, **k)
socket.getaddrinfo = _gai
ok(m._public_ip("nat64-public"), "build 152: on a network with IPv6 alone (NAT64), a site on the open internet still gives its logo")
ok(not m._public_ip("nat64-home") and not m._public_ip("mapped-home"), "while a home address carried the same way is still refused")
socket.getaddrinfo = _real_gai

print("4. build 151: an .ico is sent on as the PNG it holds (her site's: seven PNGs in one file, which her tab did not draw)")
import struct, zlib
def png_of(w, h, rgba):
    return m._png_of(w, h, [bytes(rgba) * w for _ in range(h)])
def ico_of(entries):
    """entries: (width, bits, blob); an .ico file holding them"""
    head = struct.pack("<HHH", 0, 1, len(entries)); pos = 6 + 16 * len(entries); dirs = b""; body = b""
    for w, bpp, blob in entries:
        dirs += struct.pack("<BBBBHHII", w % 256, w % 256, 0, 0, 1, bpp, len(blob), pos + len(body)); body += blob
    return head + dirs + body
def png_size(b):
    return struct.unpack(">II", b[16:24]) if b[:8] == b"\x89PNG\r\n\x1a\n" else None
def png_pixel(b, x, y):
    """one pixel of a PNG written by _png_of (8-bit RGBA, no filter)"""
    w, h = png_size(b); i = 8; data = b""
    while i < len(b):
        n = struct.unpack(">I", b[i:i + 4])[0]; t = b[i + 4:i + 8]
        if t == b"IDAT": data += b[i + 8:i + 8 + n]
        i += 12 + n
    raw = zlib.decompress(data); row = 1 + 4 * w; o = y * row + 1 + 4 * x
    return tuple(raw[o:o + 4])
sizes = [16, 32, 64, 128, 256]
multi = ico_of([(z, 32, png_of(z, z, (z % 250, 20, 30, 255))) for z in sizes])
got = m._ico_png(multi)
ok(png_size(got) == (64, 64), "of seven PNGs in one .ico, the one nearest the strip's size is taken (%s)" % (png_size(got),))
def dib(w, bpp, pixel, mask_clear=None, alpha=True, pal=None):
    """a bitmap entry: header, palette, colours (bottom row first), then the mask"""
    hdr = struct.pack("<IiiHHIIiiII", 40, w, w * 2, 1, bpp, 0, 0, 0, 0, len(pal or []), 0)
    pals = b"".join(bytes((c[2], c[1], c[0], 0)) for c in (pal or []))
    row = ((w * bpp + 31) // 32) * 4; mrow = ((w + 31) // 32) * 4; px = b""; mk = b""
    for y in range(w):
        line = b""
        for x in range(w):
            if bpp == 32: r, g, b, a = pixel(x, y); line += bytes((b, g, r, a if alpha else 0))
            elif bpp == 24: r, g, b, a = pixel(x, y); line += bytes((b, g, r))
        if bpp == 8: line = bytes(pixel(x, y) for x in range(w))
        px = line.ljust(row, b"\0") + px
        bits = 0; mline = bytearray(mrow)
        for x in range(w):
            if mask_clear and mask_clear(x, y): mline[x // 8] |= 0x80 >> (x % 8)
        mk = bytes(mline) + mk
    return hdr + pals + px + mk
b32 = ico_of([(16, 32, dib(16, 32, lambda x, y: (10, 200, 30, 255 if x < 8 else 0)))])
p = m._ico_png(b32)
ok(png_size(p) == (16, 16) and png_pixel(p, 2, 3) == (10, 200, 30, 255) and png_pixel(p, 12, 3)[3] == 0, "a 32-bit bitmap keeps its colours and its own clearness")
b32m = ico_of([(16, 32, dib(16, 32, lambda x, y: (90, 40, 160, 0), mask_clear=lambda x, y: y < 4, alpha=False))])
p = m._ico_png(b32m)
ok(png_pixel(p, 5, 10) == (90, 40, 160, 255) and png_pixel(p, 5, 1)[3] == 0, "a 32-bit bitmap with no clearness of its own takes it from the mask (the top rows clear)")
b24 = ico_of([(16, 24, dib(16, 24, lambda x, y: (250, 250, 20, 255), mask_clear=lambda x, y: x == 0))])
p = m._ico_png(b24)
ok(png_pixel(p, 4, 4) == (250, 250, 20, 255) and png_pixel(p, 0, 4)[3] == 0, "a 24-bit bitmap, its mask's clear column clear")
b8 = ico_of([(16, 8, dib(16, 8, lambda x, y: 1 if (x + y) % 2 else 0, pal=[(0, 0, 0), (255, 128, 0)]))])
p = m._ico_png(b8)
ok(png_pixel(p, 1, 0) == (255, 128, 0, 255) and png_pixel(p, 0, 0) == (0, 0, 0, 255), "a 256-colour bitmap reads its palette")
ok(m._ico_png(b"not an icon at all") is None and m._ico_png(b"\0\0\1\0\5\0" + b"\0" * 10) is None, "something that is not an .ico gives nothing")
m._public_ip = lambda host: host == "127.0.0.1"   # this computer stands in for the open internet again
fresh()
ROUTES["/favicon.ico"] = ("image/x-icon", multi)
got = m.fetch_icon([{"href": B + "/favicon.ico", "sizes": "48x48"}], B + "/m")
ok(got["light"].startswith("data:image/png;base64,") and png_size(data_of(got["light"])) == (64, 64), "an .ico fetched from a site comes to the tab as a PNG")
fresh()
ROUTES["/small.png"] = ("image/png", png_of(32, 32, (1, 2, 3, 255)))
got = m.fetch_icon([{"href": B + "/favicon.ico", "sizes": "48x48"}, {"href": B + "/small.png", "sizes": "32x32", "type": "image/png"}], B + "/n")
ok(png_size(data_of(got["light"])) == (32, 32), "a site's own PNG comes before its .ico of much the same size")
fresh()
inline = "data:image/x-icon;base64," + base64.b64encode(multi).decode()
got = m.fetch_icon([{"href": inline}], B + "/o")
ok(got["light"].startswith("data:image/png;base64,"), "an .ico written into the page is read and sent on as PNG too")

print("5. each site's logos are fetched once")
m._public_ip = lambda host: host == "127.0.0.1"
fresh()
a = m.fetch_icon([{"href": B + "/day.png"}], B + "/k")
ROUTES["/day.png"] = ("image/png", PNG_NIGHT)
b = m.fetch_icon([{"href": B + "/day.png"}], B + "/l")
ok(a == b and data_of(b["light"]) == PNG_DAY, "the second page of the same site takes the logos kept")
srv.shutdown()
print("%d passed, %d failed" % (passed, failed))
sys.exit(1 if failed else 0)
