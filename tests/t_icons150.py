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
ok(data_of(m.ICON_CACHE[B]["light"]) == PNG_DAY, "no cookie is sent with the request")
fresh()
m._public_ip = real_public
ok(m.fetch_icon([{"href": B + "/day.png"}], B + "/j") == {"light": "", "dark": ""}, "with the app's own rule: this computer's addresses are never asked")
ok(not m._icon_safe("http://192.168.1.1/x.png") and not m._icon_safe("http://localhost/x.png"), "nor the home network's")

print("4. each site's logos are fetched once")
m._public_ip = lambda host: host == "127.0.0.1"
fresh()
a = m.fetch_icon([{"href": B + "/day.png"}], B + "/k")
ROUTES["/day.png"] = ("image/png", PNG_NIGHT)
b = m.fetch_icon([{"href": B + "/day.png"}], B + "/l")
ok(a == b and data_of(b["light"]) == PNG_DAY, "the second page of the same site takes the logos kept")
srv.shutdown()
print("%d passed, %d failed" % (passed, failed))
sys.exit(1 if failed else 0)
