"""Clavis build 153: a site's logo is had on a Mac too. GitHub's Mac found that the app as packaged could not check any site's certificate
("unable to get local issuer certificate"), so no logo could be fetched there, and found that two pages of one address shared one logo, so a
page in its own Night wore another page's day logo. The app now checks a certificate the computer's own way first (truststore), then
certifi's list, the Mac's file and Python's default, trying the next way only when a certificate could not be checked; and it keeps a logo
by the site and the logos its page names, never keeping one that could not be had. A small https server on this computer, with a
certificate of its own, stands in for a site. python3 -I tests/t_icons153.py"""
import base64, http.server, os, re, ssl, subprocess, sys, tempfile, threading, types
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "platforms", "desktop", "app.py"), encoding="utf-8").read()
src = re.sub(r"@@(\w+)@@", lambda m: "42071" if m.group(1) == "PORT" else "153" if m.group(1) == "PASS" else "clavis" if m.group(1) == "FILE" else "Clavis", src)
m = types.ModuleType("clavisapp"); m.__file__ = os.path.join(HERE, "x.py")
exec(compile(src, "app.py", "exec"), m.__dict__)
passed = failed = 0
def ok(c, msg):
    global passed, failed
    print(("PASS " if c else "FAIL ") + msg); passed += bool(c); failed += (not c)
notes = []
m._tab_note = lambda s: notes.append(s)
PNG_DAY = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
PNG_NIGHT = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==")
down = {"on": False}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if down["on"] or self.path not in ("/day.png", "/night.png"):
            self.send_response(503 if down["on"] else 404); self.end_headers(); return
        self.send_response(200); self.send_header("Content-Type", "image/png"); self.end_headers()
        self.wfile.write(PNG_DAY if self.path == "/day.png" else PNG_NIGHT)
tmp = tempfile.mkdtemp()
key, crt = os.path.join(tmp, "k.pem"), os.path.join(tmp, "c.pem")
subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", key, "-out", crt, "-days", "2", "-subj", "/CN=127.0.0.1",
                "-addext", "subjectAltName=IP:127.0.0.1"], check=True, capture_output=True)
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
sctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); sctx.load_cert_chain(crt, key)
srv.socket = sctx.wrap_socket(srv.socket, server_side=True)
threading.Thread(target=srv.serve_forever, daemon=True).start()
B = "https://127.0.0.1:%d" % srv.server_address[1]
m._public_ip = lambda host: host == "127.0.0.1"          # this computer stands in for the open internet
def data_of(u):
    return base64.b64decode(u.partition(",")[2]) if u else b""

print("1. the ways a certificate is checked")
ways = m._ssl_contexts()
kinds = [k for k, _ in ways]
try:
    import truststore  # noqa: F401
    ok(kinds[0] == "system", "the computer's own trust first (%s)" % ", ".join(kinds))
except Exception:
    ok(kinds[0] != "system", "without truststore, the next way first (%s)" % ", ".join(kinds))
ok(kinds[-1] == "default" and all(c.verify_mode == ssl.CERT_REQUIRED and c.check_hostname for _, c in ways), "every way checks the certificate and the name")
ok(m._ssl_contexts() is ways, "made once")

print("2. a certificate one way cannot check: the next way is tried, and only then")
own = ssl.create_default_context(cafile=crt)
m._SSL_CONTEXTS[:] = [("system", ssl.create_default_context()), ("certifi", own), ("default", ssl.create_default_context())]
m.ICON_CACHE.clear(); notes.clear()
got = m.fetch_icon([{"href": B + "/day.png"}], B + "/a")
ok(data_of(got["light"]) == PNG_DAY, "the logo is had the second way")
ok(any("by the certifi way" in n for n in notes) and not any(B in n or "127.0.0.1" in n for n in notes), "the log says which way, never the site")
m._SSL_CONTEXTS[:] = [("system", ssl.create_default_context()), ("default", ssl.create_default_context())]
m.ICON_CACHE.clear(); notes.clear()
got = m.fetch_icon([{"href": B + "/day.png"}], B + "/a")
ok(got == {"light": "", "dark": ""}, "a certificate no way can check: no logo (never fetched unchecked)")
ok(any("certificate unchecked" in n for n in notes), "and the log says why, by kind")

print("3. kept by the site and the logos its page names; never a logo that could not be had")
m._SSL_CONTEXTS[:] = [("certifi", own)]
m.ICON_CACHE.clear()
a = m.fetch_icon([{"href": B + "/day.png"}], B + "/one.html")
b = m.fetch_icon([{"href": B + "/day.png", "media": "(prefers-color-scheme: light)"}, {"href": B + "/night.png", "media": "(prefers-color-scheme: dark)"}], B + "/two.html")
ok(data_of(a["light"]) == PNG_DAY and not a["dark"], "one page of the address: its day logo alone")
ok(data_of(b["light"]) == PNG_DAY and data_of(b["dark"]) == PNG_NIGHT, "another page of the same address naming a night logo: its own pair")
down["on"] = True
ok(m.fetch_icon([{"href": B + "/day.png"}], B + "/three.html") == a, "the same logos named again: kept, with no fetching")
m.ICON_CACHE.clear()
ok(m.fetch_icon([{"href": B + "/day.png"}], B + "/one.html") == {"light": "", "dark": ""}, "the site down: no logo")
down["on"] = False
ok(data_of(m.fetch_icon([{"href": B + "/day.png"}], B + "/one.html")["light"]) == PNG_DAY, "the site back: its logo, as nothing was kept of the failure")
srv.shutdown()
print("%d passed, %d failed" % (passed, failed))
sys.exit(1 if failed else 0)
