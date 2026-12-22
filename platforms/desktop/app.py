#!/usr/bin/env python3
# @@NAME_UPPER@@  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. No copying, adaptation, redistribution, reverse
# engineering or commercial use without the author's written permission.
# See LICENCE.txt. Every distributed copy carries a build marker.
"""
@@NAME@@ — desktop app (Mac and Windows), made the way Carpe Diem's is.

A thin native-window shell around the search engine. All of the app lives in
the bundled page (@@FILE@@.html); this program serves that page from this
computer only, at @@NAME@@'s own address (127.0.0.1:@@PORT@@), and shows it in
a native window with the system's own web view. Searches go out to the sources
you leave switched on; everything you keep stays in your own profile.

Run it with:   python @@FILE@@_app.py
"""

import os
import subprocess
import sys

WINDOW_TITLE = "@@NAME@@"
DEFAULT_WIDTH = 1240
DEFAULT_HEIGHT = 840
MIN_WIDTH = 380
MIN_HEIGHT = 560
APP_PORT = @@PORT@@          # @@NAME@@'s own address, as Carpe Diem has 42049: no other app answers here
BACKGROUND = "@@BG@@"


def tell_user(text, title="@@NAME@@"):
    """Say something the person will actually see: a dialog on Windows and Mac, the terminal otherwise."""
    try:
        sys.stderr.write(text if text.endswith("\n") else text + "\n")
    except Exception:
        pass
    if sys.platform.startswith("win"):
        try:
            import ctypes
            ctypes.windll.user32.MessageBoxW(0, str(text), str(title), 0x40)
            return
        except Exception:
            pass
    if sys.platform == "darwin":
        try:
            import subprocess
            body = str(text).replace("\\", "\\\\").replace('"', '\\"')
            head = str(title).replace('"', '\\"')
            subprocess.run(["osascript", "-e", 'display dialog "%s" with title "%s" buttons {"OK"} default button "OK"' % (body, head)],
                           check=False, timeout=120)
        except Exception:
            pass


def open_in_browser(app_html):
    """Last resort: the page itself is the whole application, so the browser can run it."""
    try:
        import webbrowser
        from pathlib import Path
        webbrowser.open(Path(app_html).as_uri())
        return True
    except Exception:
        return False


def resource_path(filename):
    base = getattr(sys, "_MEIPASS", None) or os.path.dirname(os.path.abspath(__file__))
    return os.path.join(base, filename)


def find_app_html():
    """The bundled page, wherever PyInstaller put it (Contents/Resources on a Mac, the unpack folder on Windows)."""
    here_script = os.path.dirname(os.path.abspath(__file__))
    try:
        here_exe = os.path.dirname(os.path.abspath(sys.executable))
    except Exception:
        here_exe = here_script
    for path in [resource_path("@@FILE@@.html"),
                 os.path.normpath(resource_path(os.path.join("..", "Resources", "@@FILE@@.html"))),
                 os.path.join(here_exe, "@@FILE@@.html"),
                 os.path.normpath(os.path.join(here_exe, "..", "Resources", "@@FILE@@.html")),
                 os.path.join(here_script, "@@FILE@@.html"),
                 os.path.join(os.getcwd(), "@@FILE@@.html")]:
        if path and os.path.isfile(path):
            return path
    return None


def storage_dir():
    """Where the web view keeps your library, history and settings: your own profile, never the app's folder,
    so updating or uninstalling the app never touches it (as Carpe Diem keeps CarpeDiem/storage)."""
    home = os.path.expanduser("~")
    if sys.platform.startswith("win"):
        base = os.environ.get("LOCALAPPDATA") or os.path.join(home, "AppData", "Local")
    elif sys.platform == "darwin":
        base = os.path.join(home, "Library", "Application Support")
    else:
        base = os.environ.get("XDG_DATA_HOME") or os.path.join(home, ".local", "share")
    path = os.path.join(base, "@@DATA@@", "storage")
    try:
        os.makedirs(path, exist_ok=True)
        return path
    except Exception:
        log_problem("storage_dir: could not create %r" % path)
        return None


def window_file():
    """Build 109: where the window's last size is kept, beside the library (never in the app's folder)."""
    store = storage_dir()
    return os.path.join(os.path.dirname(store), "window.json") if store else None


def last_window_size():
    """Build 109. Her words (22 November 2026): "I also want for Clavis to remember the last size that its recently closed window was
    open on the same way that Ingenium does instead of having to constantly keep on resizing the window on my devices." The size the
    window last had, in the units pywebview opens a window with (points on a Mac, logical pixels on Windows, as its resized event
    reports them), or the first size when there is none or it cannot be read."""
    path = window_file()
    try:
        import json
        with open(path, "r", encoding="utf-8") as f:
            d = json.load(f)
        w, h = int(d.get("width", 0)), int(d.get("height", 0))
        if MIN_WIDTH <= w <= 16384 and MIN_HEIGHT <= h <= 16384:
            return w, h
    except Exception:
        pass
    return DEFAULT_WIDTH, DEFAULT_HEIGHT


def remember_window_size(window):
    """Build 109: each new size is written down a moment after the window stops changing, and once more as it closes."""
    import threading
    state = {"size": None, "timer": None, "lock": threading.Lock()}

    def write():
        path, size = window_file(), state["size"]
        if not path or not size:
            return
        try:
            import json
            tmp = path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump({"width": size[0], "height": size[1]}, f)
            os.replace(tmp, path)
        except Exception:
            log_problem("remember_window_size: could not write %r" % path, sys.exc_info())

    def resized(width, height):
        try:
            w, h = int(width), int(height)
        except Exception:
            return
        if w < MIN_WIDTH or h < MIN_HEIGHT:
            return
        with state["lock"]:
            state["size"] = (w, h)
            if state["timer"]:
                state["timer"].cancel()
            t = threading.Timer(0.8, write)
            t.daemon = True
            state["timer"] = t
            t.start()

    def closing():
        with state["lock"]:
            if state["timer"]:
                state["timer"].cancel()
        write()

    try:
        window.events.resized += resized
        window.events.closing += closing
    except Exception:
        log_problem("remember_window_size: this pywebview has no resized event", sys.exc_info())


def crash_log_path():
    try:
        base = os.path.dirname(os.path.abspath(sys.executable if getattr(sys, "frozen", False) else __file__))
        probe = os.path.join(base, ".@@FILE@@_write_test")
        with open(probe, "w") as fh:
            fh.write("")
        os.remove(probe)
        return os.path.join(base, "@@FILE@@_crash.log")
    except Exception:
        return os.path.join(os.path.expanduser("~"), "@@FILE@@_crash.log")


def log_problem(tag, exc_info=None):
    """A fault leaves a note to read instead of vanishing."""
    import datetime
    import traceback
    try:
        with open(crash_log_path(), "a", encoding="utf-8") as fh:
            fh.write("\n=== %s  %s ===\n" % (datetime.datetime.now().isoformat(timespec="seconds"), tag))
            if exc_info:
                traceback.print_exception(exc_info[0], exc_info[1], exc_info[2], file=fh)
            elif sys.exc_info()[0] is not None:
                traceback.print_exc(file=fh)
    except Exception:
        pass


def save_bytes(win, name, mime, data_b64):
    """Write an exported file (BibTeX, RIS, the library) from Python, through the system's Save dialog. A web view's
    own download path is where Carpe Diem's export crash was, so it is never used."""
    import base64
    try:
        raw = base64.b64decode(data_b64 or "")
    except Exception:
        log_problem("save_bytes: undecodable payload")
        return False
    keep = " ._-()[]"
    safe = "".join(c for c in str(name or "download") if c.isalnum() or c in keep).strip() or "download"
    target, shown = None, False
    try:
        import webview
        w = win
        if w is None:
            ws = [x for x in (getattr(webview, "windows", None) or []) if x is not None]
            w = ws[0] if ws else None
        if w is not None:
            shown = True
            res = w.create_file_dialog(webview.SAVE_DIALOG, save_filename=safe)
            if res:
                target = res if isinstance(res, str) else res[0]
    except Exception:
        log_problem("save_bytes: file dialog unavailable")
        shown, target = False, None
    if shown and not target:
        return "cancelled"
    if not target:
        d = os.path.join(os.path.expanduser("~"), "Downloads")
        target = os.path.join(d if os.path.isdir(d) else os.path.expanduser("~"), safe)
    try:
        with open(target, "wb") as fh:
            fh.write(raw)
        return target
    except Exception:
        log_problem("save_bytes: write failed")
        return False


def open_url(url):
    """A page opens in the computer's own browser: Display's "Pages you open" set to your browser, or Clavis's browser's way out
    (build 139: otherwise a result's page opens in Clavis's own browser, browse below)."""
    url = str(url or "")
    if not (url.startswith("https://") or url.startswith("http://")):
        return False
    try:
        import webbrowser
        return bool(webbrowser.open(url))
    except Exception:
        log_problem("open_url")
        return False


# ---------------------------------------------------------------- Clavis's own browser (build 139)
# Her words (28 November 2026): "I want Clavis to have its own browser, please build one for the app. I don't like being redirected
# to safari to view the results of my searches." A page opened from Clavis (a result, a source, a fare) opens in a window of Clavis's
# own: the computer's own web view, as Clavis's window is, with Clavis's bar at its foot (back, forward, reload, the page's address,
# Copy link, and the computer's browser for when it is wanted). One window serves every page; it comes forward with each one.
# The page in it is given nothing of the app: no bridge, no files, no clipboard, no library. It is a window on the web, nothing more.
# Display's "Pages you open" sends them to the computer's browser instead (open_url, above).
BROWSER = {"window": None, "lang": "en"}

# Clavis's bar, drawn into each page the window shows once it has loaded. Every part is made with the page's own DOM calls and its
# styles set one by one, so a site's Content Security Policy and Trusted Types (which refuse inline styles and markup in strings)
# cannot keep it out; it sits in a shadow root of its own, so a site's styles cannot reach it. A link that asks for a new window
# opens in this one, so a page never sends you out of Clavis; Ctrl or Cmd with [ and ], Alt with the arrows, L and R do what a
# browser's do.
BAR_JS = r"""
(function () {
  if (window.__clavisBar) { try { window.__clavisBar.paint(); } catch (e) {} return; }
  var LANG = "__CLAVIS_LANG__";
  var WORDS = {
    en: { back: "Back", fwd: "Forward", reload: "Reload", addr: "This page’s address: type another, or words to search, and press Enter",
          copy: "Copy link", copied: "Link copied", out: "Open in your browser", fold: "Fold Clavis’s bar", open: "Clavis’s bar" },
    fr: { back: "Retour", fwd: "Avancer", reload: "Actualiser", addr: "L’adresse de cette page : tapez-en une autre, ou des mots à chercher, puis Entrée",
          copy: "Copier le lien", copied: "Lien copié", out: "Ouvrir dans votre navigateur", fold: "Replier la barre de Clavis", open: "La barre de Clavis" },
    ht: { back: "Retou", fwd: "Avanse", reload: "Rechaje", addr: "Adrès paj sa a: tape yon lòt, oswa mo pou chèche, epi peze Antre",
          copy: "Kopye lyen an", copied: "Lyen an kopye", out: "Louvri l nan navigatè w", fold: "Pliye ba Clavis la", open: "Ba Clavis la" }
  };
  var W = WORDS[LANG] || WORDS.en;
  var NS = "http://www.w3.org/2000/svg";
  var D = document, host = D.createElement("div"), root, bar, addr, folded = false;
  try { folded = sessionStorage.getItem("clavis-bar-folded") === "1"; } catch (e) {}
  function night() { try { return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); } catch (e) { return false; } }
  function colours() {
    return night()
      ? { face: "rgba(31,24,37,0.96)", edge: "rgba(212,189,226,0.24)", ink: "#d4bde2", ink2: "#b9a6c6", hover: "rgba(212,189,226,0.14)",
          well: "rgba(255,255,255,0.07)", seal: "#d4bde2", sealInk: "#1f1825",
          shadow: "inset 0 1px 0 rgba(255,255,255,0.07), 0 2px 6px rgba(0,0,0,0.45), 0 12px 28px rgba(0,0,0,0.5)" }
      : { face: "rgba(251,250,245,0.97)", edge: "rgba(97,56,106,0.18)", ink: "#61386a", ink2: "#7d6684", hover: "rgba(97,56,106,0.10)",
          well: "rgba(97,56,106,0.06)", seal: "#61386a", sealInk: "#fbfaf5",
          shadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 2px 6px rgba(74,44,62,0.14), 0 12px 28px rgba(74,44,62,0.2)" };
  }
  function css(el, o) { for (var k in o) { try { el.style[k] = o[k]; } catch (e) {} } return el; }
  function icon(d, size) {
    var s = D.createElementNS(NS, "svg"), p = D.createElementNS(NS, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", String(size || 18)); s.setAttribute("height", String(size || 18));
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.9");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", d); s.appendChild(p); return s;
  }
  var C = colours();
  function key(d, label, fn) {
    var b = D.createElement("button");
    b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
    css(b, { display: "inline-flex", alignItems: "center", justifyContent: "center", width: "34px", height: "34px", margin: "0", padding: "0",
             border: "0", borderRadius: "999px", background: "transparent", color: C.ink, cursor: "pointer", flex: "none",
             transition: "background-color .15s ease, transform .15s ease" });
    b.appendChild(icon(d));
    b.addEventListener("mouseenter", function () { b.style.background = C.hover; });
    b.addEventListener("mouseleave", function () { b.style.background = "transparent"; b.style.transform = "none"; });
    b.addEventListener("mousedown", function () { b.style.transform = "translateY(1px)"; });
    b.addEventListener("mouseup", function () { b.style.transform = "none"; });
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); fn(b); });
    return b;
  }
  function shortAddress() {
    var h = location.hostname.replace(/^www\./, "");
    return h || location.href;
  }
  function go(v) {
    v = String(v || "").trim(); if (!v) return;
    if (/^https?:\/\//i.test(v)) { location.assign(v); return; }
    if (!/\s/.test(v) && /^[^\s\/]+\.[a-z]{2,}(\/|$|:|\?)/i.test(v)) { location.assign("https://" + v); return; }
    location.assign("https://duckduckgo.com/?q=" + encodeURIComponent(v));
  }
  function copy(b) {
    var u = location.href, done = function () { flash(b, W.copied); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(u).then(done, function () { old(); }); return; } } catch (e) {}
    old();
    function old() { try { var t = D.createElement("textarea"); t.value = u; css(t, { position: "fixed", opacity: "0", left: "-9999px" });
      root.appendChild(t); t.select(); D.execCommand("copy"); t.remove(); done(); } catch (e) {} }
  }
  function flash(b, text) {
    if (!addr) return; var was = addr.textContent; addr.textContent = text; addr.style.color = C.ink;
    setTimeout(function () { if (addr && addr.textContent === text) addr.textContent = was; }, 1400);
  }
  function edit() {
    var f = D.createElement("input");
    f.type = "text"; f.value = location.href; f.setAttribute("aria-label", W.addr); f.spellcheck = false;
    css(f, { width: "100%", boxSizing: "border-box", height: "30px", padding: "0 12px", border: "1px solid " + C.edge, borderRadius: "999px",
             background: C.well, color: C.ink, font: "500 13px -apple-system, 'Segoe UI', system-ui, sans-serif", outline: "none" });
    addr.textContent = ""; addr.appendChild(f); f.focus(); f.select();
    f.addEventListener("keydown", function (e) {
      e.stopPropagation();
      if (e.key === "Enter") { e.preventDefault(); go(f.value); }
      else if (e.key === "Escape") { e.preventDefault(); paint(); }
    });
    f.addEventListener("blur", function () { setTimeout(paint, 120); });
  }
  function paint() {
    C = colours();
    if (!root) return;
    while (root.firstChild) root.removeChild(root.firstChild);
    bar = D.createElement("div");
    bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", W.open);
    css(bar, { display: "flex", alignItems: "center", gap: "2px", padding: "4px", borderRadius: "999px", background: C.face,
               border: "1px solid " + C.edge, boxShadow: C.shadow, color: C.ink, boxSizing: "border-box",
               font: "500 13px/1 -apple-system, 'Segoe UI', system-ui, sans-serif", backdropFilter: "saturate(160%) blur(12px)",
               webkitBackdropFilter: "saturate(160%) blur(12px)", maxWidth: "min(720px, calc(100vw - 24px))" });
    var seal = D.createElement("button");
    seal.type = "button"; seal.title = folded ? W.open : W.fold; seal.setAttribute("aria-label", seal.title);
    seal.setAttribute("aria-expanded", folded ? "false" : "true");
    css(seal, { display: "inline-flex", alignItems: "center", justifyContent: "center", width: "30px", height: "30px", margin: "0 2px",
                padding: "0", border: "0", borderRadius: "999px", background: C.seal, color: C.sealInk, cursor: "pointer", flex: "none",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(0,0,0,0.25)" });
    seal.appendChild(icon("M12 3.2a8.8 8.8 0 1 0 0 17.6a8.8 8.8 0 1 0 0-17.6zM12 7.4a4.6 4.6 0 1 0 0 9.2a4.6 4.6 0 1 0 0-9.2zM12 1.6v3.2M12 19.2v3.2M1.6 12h3.2M19.2 12h3.2", 17));
    seal.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); folded = !folded;
      try { sessionStorage.setItem("clavis-bar-folded", folded ? "1" : "0"); } catch (x) {} paint(); });
    bar.appendChild(seal);
    if (!folded) {
      bar.appendChild(key("M14.5 5.5 8 12l6.5 6.5", W.back, function () { history.back(); }));
      bar.appendChild(key("M9.5 5.5 16 12l-6.5 6.5", W.fwd, function () { history.forward(); }));
      bar.appendChild(key("M19.2 12a7.2 7.2 0 1 1-2.1-5.1M19.4 4.6v4.2h-4.2", W.reload, function () { location.reload(); }));
      addr = D.createElement("div");
      addr.setAttribute("role", "button"); addr.tabIndex = 0; addr.title = W.addr; addr.textContent = shortAddress();
      css(addr, { flex: "1 1 auto", minWidth: "120px", maxWidth: "360px", height: "30px", lineHeight: "30px", padding: "0 14px", margin: "0 4px",
                  borderRadius: "999px", background: C.well, color: C.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  cursor: "text", boxSizing: "border-box", textAlign: "center" });
      addr.addEventListener("click", function (e) { e.stopPropagation(); if (!addr.querySelector("input")) edit(); });
      addr.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); edit(); } });
      bar.appendChild(addr);
      bar.appendChild(key("M10 14a4.5 4.5 0 0 0 6.4 0l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4l-1.1 1.1M14 10a4.5 4.5 0 0 0-6.4 0L5 12.6a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1", W.copy, copy));
      bar.appendChild(key("M14 4.5h5.5V10M19.5 4.5 11 13M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10", W.out,
                          function () { window.open(location.href, "_blank", "noopener"); }));
    } else { addr = null; }
    root.appendChild(bar);
  }
  host.id = "clavis-browser-bar";
  css(host, { position: "fixed", left: "50%", bottom: "14px", transform: "translateX(-50%)", zIndex: "2147483647", margin: "0", padding: "0",
              border: "0", background: "transparent", display: "block", width: "auto", height: "auto", pointerEvents: "auto" });
  root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  paint();
  (D.documentElement || D.body).appendChild(host);
  /* a link that asks for a new window opens here, so a page never sends you out of Clavis */
  D.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var t = (a.getAttribute("target") || "").toLowerCase();
    if (!t || t === "_self" || t === "_parent" || t === "_top" || a.hasAttribute("download")) return;
    var u = a.href || "";
    if (!/^https?:\/\//i.test(u)) return;
    e.preventDefault(); location.assign(u);
  }, true);
  D.addEventListener("keydown", function (e) {
    var mod = e.metaKey || e.ctrlKey, k = (e.key || "").toLowerCase();
    if ((mod && k === "[") || (e.altKey && k === "arrowleft")) { e.preventDefault(); history.back(); }
    else if ((mod && k === "]") || (e.altKey && k === "arrowright")) { e.preventDefault(); history.forward(); }
    else if (mod && k === "l") { e.preventDefault(); if (folded) { folded = false; paint(); } if (addr) edit(); }
    else if (mod && k === "r") { e.preventDefault(); location.reload(); }
  }, true);
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paint); } catch (e) {}
  window.__clavisBar = { paint: paint, host: host };
})();
"""


def browse(url, lang="en"):
    """A page opens in Clavis's own browser window (her words, 28 November 2026); the computer's browser if that cannot be."""
    url = str(url or "")
    if not (url.startswith("https://") or url.startswith("http://")) or len(url) > 8192:
        return False
    BROWSER["lang"] = lang if lang in ("en", "fr", "ht") else "en"
    try:
        import webview
    except Exception:
        log_problem("browse: no web view here; the computer's browser opens the page")
        return open_url(url)
    w = BROWSER.get("window")
    if w is not None:
        try:
            w.load_url(url)
            for step in ("restore", "show"):
                try:
                    getattr(w, step)()
                except Exception:
                    pass
            return True
        except Exception:
            log_problem("browse: the open window did not take the page; a new one opens")
            BROWSER["window"] = None
    try:
        width, height = last_window_size()
        w = webview.create_window(WINDOW_TITLE, url, width=max(900, width - 60), height=max(640, height - 40),
                                  min_size=(MIN_WIDTH, MIN_HEIGHT), background_color=BACKGROUND, text_select=True)
    except Exception:
        log_problem("browse: the window could not be made; the computer's browser opens the page", sys.exc_info())
        return open_url(url)
    BROWSER["window"] = w

    def loaded():
        try:
            w.evaluate_js(BAR_JS.replace("__CLAVIS_LANG__", BROWSER.get("lang", "en")))
        except Exception:
            log_problem("browse: the bar was not drawn on this page")
        try:
            t = " ".join(str(w.evaluate_js("document.title") or "").split())[:120]
            w.set_title(("%s · %s" % (t, WINDOW_TITLE)) if t else WINDOW_TITLE)
        except Exception:
            pass

    def closed():
        if BROWSER.get("window") is w:
            BROWSER["window"] = None

    try:
        w.events.loaded += loaded
        w.events.closed += closed
    except Exception:
        log_problem("browse: the window's events")
    return True


# ---------------------------------------------------------------- research windows for another app (Othello)
# Othello asks, through Clavis's local service (@@FILE@@_service.py), for a page to open so that a person can look at it
# themselves: for instance their own X or TikTok, signed in with their own account. The window carries one small panel,
# "Save to <app>". Nothing is taken from the page unless the person presses it, and then only the address, the title,
# the words the person selected and their note. The window keeps its sign-ins in Clavis's own storage, like every window.
RESEARCH = {"window": None, "bridge": None}

CAPTURE_JS = r"""
(function () {
  if (window.__clavisCapture) return;
  var NONCE = "__NONCE__", LABEL = "__LABEL__", APP = "__APP__";
  var host = document.createElement("div");
  host.style.setProperty("position", "fixed"); host.style.setProperty("right", "14px"); host.style.setProperty("bottom", "14px");
  host.style.setProperty("z-index", "2147483647");
  var root = host.attachShadow({mode: "closed"});
  function el(tag, css, text) { var e = document.createElement(tag); for (var k in css) e.style.setProperty(k, css[k]); if (text) e.textContent = text; return e; }
  var box = el("div", {"background": "#1f2a38", "color": "#f7f4ed", "font": "13px -apple-system, Segoe UI, sans-serif", "padding": "10px 12px",
    "border-radius": "10px", "box-shadow": "0 6px 24px rgba(0,0,0,.35)", "width": "260px"});
  var title = el("div", {"font-weight": "600", "margin-bottom": "4px"}, "Save to " + APP);
  var label = el("div", {"opacity": ".75", "font-size": "12px", "margin-bottom": "6px"}, LABEL);
  var hint = el("div", {"opacity": ".75", "font-size": "11.5px", "margin-bottom": "6px"}, "Select the words you want to keep (a caption, a comment), then press Save. Only what you choose is sent.");
  var note = el("textarea", {"width": "100%", "box-sizing": "border-box", "height": "48px", "border-radius": "6px", "border": "0", "padding": "4px", "font": "12px sans-serif"});
  note.placeholder = "Your note (optional)";
  var save = el("button", {"margin-top": "6px", "background": "#f7f4ed", "color": "#1f2a38", "border": "0", "border-radius": "6px",
    "padding": "5px 10px", "font-weight": "600", "cursor": "pointer"}, "Save this post");
  var state = el("div", {"font-size": "12px", "margin-top": "5px", "min-height": "1em"});
  var keep = "";
  document.addEventListener("selectionchange", function () { var t = String(window.getSelection() || ""); if (t.trim()) keep = t; });
  save.addEventListener("click", function () {
    var api = window.pywebview && window.pywebview.api;
    if (!api || !api.capture) { state.textContent = "Not ready yet: try again in a moment."; return; }
    state.textContent = "Saving…";
    api.capture({url: location.href, title: document.title, selected: keep.slice(0, 8000), note: note.value.slice(0, 2000)}, NONCE)
      .then(function (r) { state.textContent = r && r.ok ? "Saved to " + APP + "." : "Not saved: " + ((r && r.error) || "no answer"); if (r && r.ok) { note.value = ""; keep = ""; } })
      .catch(function (e) { state.textContent = "Not saved: " + e; });
  });
  box.appendChild(title); box.appendChild(label); box.appendChild(hint); box.appendChild(note); box.appendChild(save); box.appendChild(state);
  root.appendChild(box);
  (document.documentElement || document.body).appendChild(host);
  window.__clavisCapture = true;
})();
"""


class CaptureBridge:
    """The research window's only link to the app: one call, used by the panel above, checked against a secret
    word that the page's own scripts never see."""

    def __init__(self, cfg, nonce):
        self._cfg = cfg
        self._nonce = nonce

    def capture(self, item, nonce):
        import json
        import secrets
        import urllib.request
        if not isinstance(item, dict) or not secrets.compare_digest(str(nonce or ""), self._nonce):
            return {"ok": False, "error": "not allowed"}
        data = {"url": str(item.get("url") or "")[:4000], "title": str(item.get("title") or "")[:500],
                "selected": str(item.get("selected") or "")[:8000], "note": str(item.get("note") or "")[:2000],
                "label": str(self._cfg.get("label") or "")[:200], "by": "a person, in Clavis",
                "saved_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
        req = urllib.request.Request(self._cfg["to"], data=json.dumps(data).encode("utf-8"), method="POST",
                                     headers={"Content-Type": "application/json", "X-App-Key": str(self._cfg.get("key") or "")})
        try:
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))  # this computer only, never a proxy
            with opener.open(req, timeout=15) as r:
                return {"ok": 200 <= r.status < 300}
        except Exception as e:
            log_problem("capture: the app did not take the post: %s" % e)
            return {"ok": False, "error": "the app did not answer"}


def research_browse(url, capture=None):
    """Open a page for a person to browse; with `capture`, the window carries the Save panel (see above)."""
    import secrets
    url = str(url or "")
    if not (url.startswith("https://") or url.startswith("http://")) or len(url) > 8192:
        return False
    if not capture:
        return browse(url)
    try:
        import webview
    except Exception:
        return open_url(url)
    nonce = secrets.token_urlsafe(24)
    app = "".join(c for c in str(capture.get("app") or "Othello") if c.isalnum() or c in " -")[:40] or "Othello"
    label = " ".join(str(capture.get("label") or "").split())[:120]
    js = (CAPTURE_JS.replace("__NONCE__", nonce).replace("__APP__", app)
          .replace("__LABEL__", label.replace("\\", " ").replace('"', "'")))
    old = RESEARCH.get("window")
    if old is not None:
        try:
            old.destroy()
        except Exception:
            pass
    bridge = CaptureBridge(capture, nonce)
    try:
        w = webview.create_window("%s · research for %s" % (WINDOW_TITLE, app), url, js_api=bridge, width=1100, height=820,
                                  min_size=(MIN_WIDTH, MIN_HEIGHT), background_color=BACKGROUND, text_select=True)
    except Exception:
        log_problem("research_browse: the window could not be made", sys.exc_info())
        return False
    RESEARCH.update(window=w, bridge=bridge)

    def loaded():
        for code in (BAR_JS.replace("__CLAVIS_LANG__", BROWSER.get("lang", "en")), js):
            try:
                w.evaluate_js(code)
            except Exception:
                log_problem("research_browse: a panel was not drawn on this page")

    try:
        w.events.loaded += loaded
    except Exception:
        log_problem("research_browse: the window's events")
    return True


# ---------------------------------------------------------------- the clipboard, for the page's right-press menu
# The family's own helpers (Carpe Diem build 1048, Ingenium R78, Lakay): a web view will not hand the clipboard to the
# page unless the keyboard is used, so the edit menu asks the app instead. Read only when Paste is pressed, written
# only when Copy or Cut is pressed; nothing is kept or sent anywhere.
def _html_fragment(raw):
    """The fragment inside Windows' "HTML Format" (a header of byte offsets, then the page)."""
    import re
    if not raw:
        return ""
    raw = raw.split(b"\0", 1)[0]
    m0 = re.search(rb"StartFragment:\s*(\d+)", raw)
    m1 = re.search(rb"EndFragment:\s*(\d+)", raw)
    if m0 and m1:
        a, b = int(m0.group(1)), int(m1.group(1))
        if 0 <= a < b <= len(raw):
            return raw[a:b].decode("utf-8", "replace")
    k = raw.find(b"<")
    return raw[k:].decode("utf-8", "replace") if k >= 0 else ""


def _win_clipboard():
    import ctypes
    from ctypes import wintypes
    u = ctypes.WinDLL("user32", use_last_error=True)
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    u.OpenClipboard.argtypes = [wintypes.HWND]
    u.OpenClipboard.restype = wintypes.BOOL
    u.CloseClipboard.restype = wintypes.BOOL
    u.EmptyClipboard.restype = wintypes.BOOL
    u.IsClipboardFormatAvailable.argtypes = [wintypes.UINT]
    u.IsClipboardFormatAvailable.restype = wintypes.BOOL
    u.GetClipboardData.argtypes = [wintypes.UINT]
    u.GetClipboardData.restype = wintypes.HANDLE
    u.SetClipboardData.argtypes = [wintypes.UINT, wintypes.HANDLE]
    u.SetClipboardData.restype = wintypes.HANDLE
    u.RegisterClipboardFormatW.argtypes = [wintypes.LPCWSTR]
    u.RegisterClipboardFormatW.restype = wintypes.UINT
    k.GlobalLock.argtypes = [wintypes.HGLOBAL]
    k.GlobalLock.restype = wintypes.LPVOID
    k.GlobalUnlock.argtypes = [wintypes.HGLOBAL]
    k.GlobalUnlock.restype = wintypes.BOOL
    k.GlobalSize.argtypes = [wintypes.HGLOBAL]
    k.GlobalSize.restype = ctypes.c_size_t
    k.GlobalAlloc.argtypes = [wintypes.UINT, ctypes.c_size_t]
    k.GlobalAlloc.restype = wintypes.HGLOBAL
    k.GlobalFree.argtypes = [wintypes.HGLOBAL]
    k.GlobalFree.restype = wintypes.HGLOBAL
    return ctypes, u, k


def _win_open(u):
    import time
    for _ in range(20):  # another program may hold the clipboard for a moment; try for about a second
        if u.OpenClipboard(None):
            return True
        time.sleep(0.05)
    return False


def read_clipboard():
    """The words on the computer's clipboard (and their HTML, where there is some), for the page's own Paste."""
    out = {"ok": True, "text": "", "html": ""}
    try:
        if sys.platform == "darwin":
            try:
                from AppKit import NSPasteboard  # part of pywebview's own Mac backend
                pb = NSPasteboard.generalPasteboard()
                out["text"] = str(pb.stringForType_("public.utf8-plain-text") or "")
                out["html"] = str(pb.stringForType_("public.html") or "")
            except Exception:
                import subprocess
                env = dict(os.environ, LANG="en_US.UTF-8", LC_ALL="en_US.UTF-8")
                r = subprocess.run(["/usr/bin/pbpaste", "-Prefer", "txt"], capture_output=True, timeout=5, env=env)
                out["text"] = r.stdout.decode("utf-8", "replace")
        elif sys.platform.startswith("win"):
            ctypes, u, k = _win_clipboard()
            if not _win_open(u):
                return {"ok": False, "error": "the clipboard is busy in another program"}
            try:
                if u.IsClipboardFormatAvailable(13):  # CF_UNICODETEXT
                    h = u.GetClipboardData(13)
                    p = k.GlobalLock(h) if h else None
                    if p:
                        try:
                            out["text"] = ctypes.wstring_at(p)
                        finally:
                            k.GlobalUnlock(h)
                fmt = u.RegisterClipboardFormatW("HTML Format")
                if fmt and u.IsClipboardFormatAvailable(fmt):
                    h = u.GetClipboardData(fmt)
                    p = k.GlobalLock(h) if h else None
                    if p:
                        try:
                            raw = ctypes.string_at(p, k.GlobalSize(h))
                        finally:
                            k.GlobalUnlock(h)
                        out["html"] = _html_fragment(raw)
            finally:
                u.CloseClipboard()
        else:
            import shutil
            import subprocess
            for cmd in (["wl-paste", "--no-newline"], ["xclip", "-selection", "clipboard", "-o"], ["xsel", "--clipboard", "--output"]):
                if shutil.which(cmd[0]):
                    r = subprocess.run(cmd, capture_output=True, timeout=5)
                    out["text"] = r.stdout.decode("utf-8", "replace")
                    return out
            return {"ok": False, "error": "no clipboard tool on this computer"}
    except Exception as exc:
        log_problem("read_clipboard", sys.exc_info())
        return {"ok": False, "error": str(exc)}
    return out


def write_clipboard(text):
    """Puts words on the computer's clipboard (the menu's Copy and Cut), so they paste into any other program."""
    text = "" if text is None else str(text)
    try:
        if sys.platform == "darwin":
            try:
                from AppKit import NSPasteboard, NSPasteboardTypeString
                pb = NSPasteboard.generalPasteboard()
                pb.clearContents()
                return {"ok": bool(pb.setString_forType_(text, NSPasteboardTypeString))}
            except Exception:
                import subprocess
                env = dict(os.environ, LANG="en_US.UTF-8", LC_ALL="en_US.UTF-8")
                subprocess.run(["/usr/bin/pbcopy"], input=text.encode("utf-8"), timeout=5, env=env, check=True)
                return {"ok": True}
        if sys.platform.startswith("win"):
            ctypes, u, k = _win_clipboard()
            data = ctypes.create_unicode_buffer(text)
            size = ctypes.sizeof(data)
            if not _win_open(u):
                return {"ok": False, "error": "the clipboard is busy in another program"}
            try:
                u.EmptyClipboard()
                h = k.GlobalAlloc(0x0002, size)  # GMEM_MOVEABLE
                if not h:
                    return {"ok": False, "error": "no memory for the clipboard"}
                p = k.GlobalLock(h)
                if not p:
                    k.GlobalFree(h)
                    return {"ok": False, "error": "the clipboard memory could not be locked"}
                ctypes.memmove(p, data, size)
                k.GlobalUnlock(h)
                if not u.SetClipboardData(13, h):
                    k.GlobalFree(h)
                    return {"ok": False, "error": "the clipboard refused the words"}
            finally:
                u.CloseClipboard()
            return {"ok": True}
        import shutil
        import subprocess
        for cmd in (["wl-copy"], ["xclip", "-selection", "clipboard"], ["xsel", "--clipboard", "--input"]):
            if shutil.which(cmd[0]):
                subprocess.run(cmd, input=text.encode("utf-8"), timeout=5, check=True)
                return {"ok": True}
        return {"ok": False, "error": "no clipboard tool on this computer"}
    except Exception as exc:
        log_problem("write_clipboard", sys.exc_info())
        return {"ok": False, "error": str(exc)}


def system_dark():
    """True when the computer is set to dark, False when light, None when the app gives no answer of its own (build 126).

    Her words (27 November 2026): "Clavis' auto theme mode is broken, it does not turn the app to night mode on auto when my laptop is on
    night mode". On a Mac the app gives no answer: the web view follows the Mac's appearance as it changes (the app allows the dark
    appearance: NSRequiresAquaSystemAppearance is off), while the setting this used to read (AppleInterfaceStyle) can stay behind when
    the appearance is Auto, and it won over the web view, so Clavis stayed in its day dress at night. On Windows the web view follows
    the app mode only, so Windows is dark here when either its app mode or its own mode (the taskbar's) is dark."""
    try:
        if sys.platform.startswith("win"):
            import winreg
            dark = False
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize") as key:
                for name in ("AppsUseLightTheme", "SystemUsesLightTheme"):
                    try:
                        value, _ = winreg.QueryValueEx(key, name)
                        if int(value) == 0:
                            dark = True
                    except OSError:
                        pass
            return dark
    except Exception:
        return None
    return None


# build 146, her words (29 November 2026): "I want the search bar to complete searches on a similar scale to duckduckgo and google, loading search
# results 10 at a time". Brave Search (with her own key) and her own SearXNG do not answer a page's own request (no CORS), so the app asks them
# for Clavis's page. Only those two: Brave's search API over https, and a SearXNG search in its JSON form (her own, often on her home network);
# nothing else goes through here, only GET, at most 3 MB, in 15 seconds. The key travels only to Brave.
WEB_GET_MAX = 3 * 1024 * 1024


def _ssl_context():
    """Certificates for https: certifi's when the app carries it, else the Mac's own list (/etc/ssl/cert.pem), else Python's default (the
    Windows store)."""
    import ssl
    files = []
    try:
        import certifi
        files.append(certifi.where())
    except Exception:
        pass
    files += ["/etc/ssl/cert.pem", "/private/etc/ssl/cert.pem"]
    for f in files:
        if f and os.path.isfile(f):
            try:
                return ssl.create_default_context(cafile=f)
            except Exception:
                pass
    return ssl.create_default_context()


def web_allowed(url):
    """Whether web_get may ask this address: Brave's search API (https), or a SearXNG search in its JSON form."""
    import urllib.parse
    try:
        u = urllib.parse.urlsplit(str(url or ""))
    except Exception:
        return False
    if u.scheme not in ("https", "http") or not u.hostname or u.username or u.password:
        return False
    if u.scheme == "https" and u.hostname == "api.search.brave.com" and u.path.startswith("/res/v1/"):
        return True
    q = urllib.parse.parse_qs(u.query)
    return u.path.rstrip("/").endswith("/search") and q.get("format") == ["json"]


def web_get(url, headers=None):
    import urllib.error
    import urllib.request
    url = str(url or "")
    if len(url) > 4096 or not web_allowed(url):
        return {"status": 0, "error": "not allowed"}
    h = {"Accept": "application/json", "User-Agent": "Clavis/@@PASS@@ (The Offline Project)"}
    for k, v in (headers or {}).items():
        if k in ("X-Subscription-Token", "Accept-Language", "Accept") and isinstance(v, str) and len(v) < 400 and "\n" not in v and "\r" not in v:
            h[k] = v
    if "X-Subscription-Token" in h and "api.search.brave.com" not in url.split("/")[2]:
        del h["X-Subscription-Token"]  # the key goes to Brave alone
    try:
        req = urllib.request.Request(url, headers=h, method="GET")
        ctx = _ssl_context() if url.startswith("https://") else None
        with urllib.request.urlopen(req, timeout=15, context=ctx) as r:
            data = r.read(WEB_GET_MAX + 1)
            if len(data) > WEB_GET_MAX:
                return {"status": 0, "error": "too large"}
            return {"status": int(r.status), "text": data.decode("utf-8", "replace")}
    except urllib.error.HTTPError as e:
        return {"status": int(e.code), "error": str(e.reason)[:200]}
    except Exception as e:
        return {"status": 0, "error": str(e)[:200]}


class Api:
    """What the page may ask of the app (window.pywebview.api)."""

    def __init__(self):
        # build 142: the window is kept under a name with an underscore. pywebview builds the page's window.pywebview.api by walking
        # every public attribute of this object, and a public `window` led it into the window itself, whose properties wait on the
        # page: Windows's start then stalled in webview/util.py get_functions now and then (builds 138 and 141 in GitHub's builds).
        # pywebview leaves names that begin with an underscore alone.
        self._window = None

    def save_file(self, name, mime, data_b64):
        return save_bytes(self._window, name, mime, data_b64)

    def open_url(self, url):
        return open_url(url)

    def browse(self, url, lang="en"):
        """build 139: a page opens in Clavis's own browser window (browse, above)."""
        return browse(url, lang)

    def read_clipboard(self):
        """The right-press menu's Paste reads the computer's clipboard through the app."""
        return read_clipboard()

    def write_clipboard(self, text):
        """The right-press menu's Copy and Cut put words on the computer's clipboard through the app."""
        return write_clipboard(text)

    def app_info(self):
        return {"app": "@@NAME@@", "build": "@@PASS@@", "shell": "desktop", "platform": sys.platform}

    def web_get(self, url, headers=None):
        """build 146: Brave Search and her SearXNG, asked for the page (web_get, above); nothing else."""
        return web_get(url, headers if isinstance(headers, dict) else {})

    def system_dark(self):
        """Whether the computer is set to dark, for Display's Auto (build 112: her words, "The app still does not read match my
        device when it is set to Auto"). The page asks on opening, when the window comes back and once a minute; the web view
        alone did not always say. None when the computer gives no answer, and the page then keeps the web view's own word."""
        return system_dark()


def skip_server_name_lookup():
    """Start the page server without asking the network who this computer is (on macOS Sequoia that lookup asks to
    find devices on local networks, and the window stays blank while it waits: Carpe Diem build 1042)."""
    try:
        import http.server
        import socketserver

        def server_bind(self):
            socketserver.TCPServer.server_bind(self)
            host, port = self.server_address[:2]
            self.server_name = host
            self.server_port = port

        http.server.HTTPServer.server_bind = server_bind
    except Exception:
        log_problem("could not skip the page server's name lookup")


def let_go_of_idle_connections():
    """Build 107. The page server answers each connection on a thread of its own, and those threads were not
    background threads. The web view opens connections ahead of need and may leave one open, sending nothing; the
    thread serving it then waits for ever. When the window closed, Python waited for that thread before ending, so the
    app stayed in the Dock, answered nothing, showed the spinning wheel and had to be forced to quit (her words,
    22 November 2026: "it just shows the little rainbow spinning wheel and does not ever close until I force quit").
    Now no page-server thread can hold the app open, and a connection left idle is let go after 30 seconds."""
    try:
        import socketserver
        socketserver.ThreadingMixIn.daemon_threads = True
        socketserver.ThreadingMixIn.block_on_close = False
        from wsgiref.simple_server import WSGIRequestHandler
        WSGIRequestHandler.timeout = 30
    except Exception:
        log_problem("could not let the page server's idle connections go")


def end_now(code=0):
    """Build 107. The window is closed, so the app ends now, whatever is still waiting: on a Mac, a question the page
    asked the app just before it closed waits for an answer on a main loop that has already stopped, and would wait
    for ever. A short pause comes first, so the web view's own processes finish writing your library and settings."""
    import time
    try:
        sys.stdout.flush()
        sys.stderr.flush()
    except Exception:
        pass
    time.sleep(1.0)
    os._exit(code)


def close_for_test(window, after):
    """For the build's own test on GitHub's machines only (the variable @@NAME_UPPER@@_TEST_CLOSE, never set on your
    computers): after a while, leave a connection waiting on the page server as the web view does, then close the
    window as its red button does, so the build can see that the app ends."""
    import socket
    import threading
    import time

    done = []

    def go():
        time.sleep(after)
        try:
            close_for_test.held = socket.create_connection(("127.0.0.1", APP_PORT), timeout=5)  # kept open, sending nothing
        except Exception:
            log_problem("test close: no connection to the page server")
        size = os.environ.get("@@NAME_UPPER@@_TEST_RESIZE") or ""
        if "x" in size:  # build 109's test: the window is resized as a person would drag it, before it is closed
            try:
                w, h = [int(n) for n in size.split("x", 1)]
                log_problem("test close: resizing the window to %dx%d" % (w, h))
                window.resize(w, h)
                log_problem("test close: window resized to %dx%d" % (w, h))
                time.sleep(2.0)
            except Exception:
                log_problem("test close: the window would not resize", sys.exc_info())
        time.sleep(1.0)
        log_problem("test close: closing the window")
        try:
            import faulthandler
            faulthandler.cancel_dump_traceback_later()
        except Exception:
            pass
        try:
            window.destroy()
        except Exception:
            log_problem("test close: the window would not close", sys.exc_info())
        done.append(True)

    # build 126: the watchdog is faulthandler's own C thread, which writes where every thread waits even when one of them holds Python's
    # lock and no Python thread can run (builds 116, 122 and 123 stalled so on GitHub's Windows machine, and a Python watchdog said nothing)
    try:
        import faulthandler
        close_for_test.fh = open(crash_log_path(), "a", encoding="utf-8")
        close_for_test.fh.write("\n=== test close: a watchdog is set for %d seconds after opening ===\n" % int(after + 25))
        close_for_test.fh.flush()
        faulthandler.dump_traceback_later(after + 25, repeat=False, file=close_for_test.fh, exit=False)
    except Exception:
        log_problem("test close: no watchdog", sys.exc_info())
    threading.Thread(target=go, daemon=True).start()


# ---------------------------------------------------------------------------------------------------------------
# build 112: Windows, as Ingenium and the Forge open there (Ingenium 6.4, app_win_64.py). Her words (26 November 2026):
# "Clavis keeps on crashing when I try to open it and use it on my HP laptops". Three causes, each met as Ingenium meets it:
#  - a second copy opened while the first is still starting fights it for the same Edge WebView2 storage and address, and
#    one of them falls over: only one copy opens; a second press brings the first one's window forward;
#  - some graphics chips (AMD Radeon, common on HP laptops) and some drivers stop Edge WebView2 drawing: after a run that
#    did not finish, and from the first start on AMD Radeon, the window is drawn without the chip's help ("safe graphics"),
#    remembered for that PC;
#  - the app's own address (127.0.0.1 port @@PORT@@) still held by a copy that is closing: said plainly, never a crash.
# ---------------------------------------------------------------------------------------------------------------
import re
import time

SINGLE_INSTANCE_NAME = "Local\\@@DATA@@.windows.single"
SAFE_GRAPHICS_ARGS = "--disable-gpu-compositing --disable-features=CalculateNativeWinOcclusion"
_single_instance = []


def _bring_window_forward(wait_s=30.0):
    """Find the open copy's window by its title (only pywebview's own window class, or one of its message boxes, counts)
    and bring it forward; the first copy may still be making its window, so this looks again for up to wait_s seconds."""
    import ctypes
    from ctypes import wintypes
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.FindWindowExW.argtypes = (wintypes.HWND, wintypes.HWND, wintypes.LPCWSTR, wintypes.LPCWSTR)
    user32.FindWindowExW.restype = wintypes.HWND
    user32.GetClassNameW.argtypes = (wintypes.HWND, wintypes.LPWSTR, ctypes.c_int)
    user32.GetClassNameW.restype = ctypes.c_int
    user32.IsIconic.argtypes = (wintypes.HWND,)
    user32.IsIconic.restype = wintypes.BOOL
    user32.ShowWindow.argtypes = (wintypes.HWND, ctypes.c_int)
    user32.ShowWindow.restype = wintypes.BOOL
    user32.SetForegroundWindow.argtypes = (wintypes.HWND,)
    user32.SetForegroundWindow.restype = wintypes.BOOL

    def find():
        after = None
        for _ in range(64):
            hwnd = user32.FindWindowExW(None, after, None, WINDOW_TITLE)
            if not hwnd:
                return None
            name = ctypes.create_unicode_buffer(256)
            user32.GetClassNameW(hwnd, name, 256)
            if name.value.startswith("WindowsForms") or name.value == "#32770":
                return hwnd
            after = hwnd
        return None

    end = time.monotonic() + wait_s
    hwnd = find()
    while not hwnd and time.monotonic() < end:
        time.sleep(0.25)
        hwnd = find()
    if not hwnd:
        return False
    user32.ShowWindow(hwnd, 9 if user32.IsIconic(hwnd) else 5)
    user32.SetForegroundWindow(hwnd)
    return True


def another_copy_is_open():
    """True when @@NAME@@ is already open in this sign-in on Windows: its window is brought forward and this copy ends at once.
    A named mutex; the first copy keeps its handle for its whole life and Windows lets go of it when that copy ends, so a crash
    never leaves the name behind. Anything that goes wrong here opens the app as usual."""
    if not sys.platform.startswith("win"):
        return False
    try:
        import ctypes
        from ctypes import wintypes
        kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel32.CreateMutexW.argtypes = (ctypes.c_void_p, wintypes.BOOL, wintypes.LPCWSTR)
        kernel32.CreateMutexW.restype = wintypes.HANDLE
        handle = kernel32.CreateMutexW(None, False, SINGLE_INSTANCE_NAME)
        err = ctypes.get_last_error()
        if not handle:
            log_problem("single copy: no guard on this PC (error %d); opening as usual" % err)
            return False
        if err != 183:   # ERROR_ALREADY_EXISTS
            _single_instance.append(handle)
            return False
        try:
            kernel32.CloseHandle.argtypes = (wintypes.HANDLE,)
            kernel32.CloseHandle(handle)
        except Exception:
            pass
    except Exception as exc:
        log_problem("single copy: no guard on this PC (%s); opening as usual" % (exc,))
        return False
    try:
        if _bring_window_forward():
            log_problem("start: already open; brought its window forward")
        else:
            log_problem("start: already open, but its window has not appeared yet")
            tell_user("@@NAME@@ is still opening.\n\nIts window will appear in a moment.")
    except Exception as exc:
        log_problem("start: already open; its window could not be brought forward (%s)" % (exc,))
    return True


def _beside_store(name):
    d = storage_dir()
    d = os.path.dirname(d.rstrip("\\/")) if d else os.path.expanduser("~")
    return os.path.join(d, name)


def begin_session():
    """How many earlier runs ended without closing their window (a crash, a forced end); this run is counted until it closes."""
    path = _beside_store("@@FILE@@_session.flag")
    prior = 0
    try:
        if os.path.isfile(path):
            with open(path, encoding="utf-8") as fh:
                prior = int((fh.read().strip() or "1"))
    except Exception:
        prior = 1
    try:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(str(prior + 1))
    except Exception:
        pass
    return prior


def end_session():
    """A run whose window was closed takes its mark away, so only bad endings are counted."""
    try:
        path = _beside_store("@@FILE@@_session.flag")
        if os.path.isfile(path):
            os.remove(path)
    except Exception:
        pass


def _graphics_chips():
    """The names of this PC's graphics chips, as Windows lists them, or [] when they cannot be read."""
    names = []
    try:
        import winreg
        base = r"SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}"
        with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, base) as root:
            for i in range(32):
                try:
                    sub = winreg.EnumKey(root, i)
                except OSError:
                    break
                if not sub.isdigit():
                    continue
                try:
                    with winreg.OpenKey(root, sub) as k:
                        names.append(str(winreg.QueryValueEx(k, "DriverDesc")[0]))
                except OSError:
                    continue
    except Exception:
        pass
    return names


def prepare_windows_graphics(prior_bad):
    """Choose the arguments Edge WebView2 starts with (Windows only); True when safe graphics are used. Full graphics on a PC
    that has never had a run end badly; safe graphics from the first start that finds an unfinished run, remembered for that
    PC; on AMD Radeon graphics, safe from the first start. Must run before the window is made."""
    if not sys.platform.startswith("win"):
        return False
    existing = os.environ.get("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "").strip()
    path = _beside_store("@@FILE@@_safe_graphics.txt")
    remembered = os.path.isfile(path)
    chips = _graphics_chips()
    amd = [c for c in chips if re.search(r"radeon|\bamd\b|\bati\b", c, re.I)]
    if not remembered and prior_bad < 1 and not amd:
        log_problem("graphics: full (%s)" % (", ".join(chips) or "chip not named"))
        return False
    if remembered:
        why = "safe graphics are on for this PC, after a run that did not finish (delete %s to try full graphics again)" % path
    else:
        why = (("AMD Radeon graphics (%s): safe graphics from the first start" % ", ".join(amd)) if amd and prior_bad < 1
               else "safe graphics switched on by themselves, because the last run did not finish")
        try:
            with open(path, "w", encoding="utf-8") as fh:
                fh.write("Safe graphics are on for @@NAME@@ on this PC since %s: %s.\n"
                         "With safe graphics the window is drawn without the graphics chip's help, a little less smooth and safe.\n"
                         "To try full graphics again: close @@NAME@@, delete this file, and open @@NAME@@.\n" % (time.strftime("%d %B %Y at %H:%M"), why))
        except Exception as exc:
            log_problem("graphics: safe graphics could not be remembered on this PC (%s)" % (exc,))
    if "--disable-gpu-compositing" not in existing:
        os.environ["WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"] = (existing + " " + SAFE_GRAPHICS_ARGS).strip()
    log_problem("graphics: " + why)
    return True


def port_is_free(port):
    """Whether no live copy answers at the app's own address. A copy that has just ended can leave its address settling for a
    moment, which a new page server takes without trouble; only a server that still answers counts as holding it."""
    import socket
    try:
        socket.create_connection(("127.0.0.1", port), timeout=0.4).close()
        return False
    except OSError:
        return True


def testing():
    """The build's own tests on GitHub's machines set these, and make copies that hang on purpose: the guards stand aside for them."""
    return any(os.environ.get(k) for k in ("@@NAME_UPPER@@_TEST_CLOSE", "@@NAME_UPPER@@_TEST_UNFIXED", "@@NAME_UPPER@@_TEST_RESIZE"))


# ---------------------------------------------------------------------------------------------------------------
# build 112: the Mac's icon, as Ingenium gives its own (R102). Her words (26 November 2026): "The Mac mini ... versions of the
# Clavis app have this weird shrink effect to the app's logo and also add this grey-ish white square around the app's logo
# design. I want that removed ... Ingenium has found and implemented a fix for this particular problem for the mac mini".
# macOS 26 sets an app's shipped icon in a grey rounded square and shrinks it unless it is Apple's rounded square; a custom
# icon it leaves as it is. So on macOS 26 and later the app gives its own copy the round astrolabe as its custom icon, once
# for each copy (a new build arrives without one), after macOS has let it open; the shortcuts to it on the Desktop too.
# ---------------------------------------------------------------------------------------------------------------
def give_bundle_its_logo(picture="@@FILE@@.png"):
    if sys.platform != "darwin":
        return
    try:
        if int(os.uname().release.split(".")[0]) < 25:   # Darwin 25 is macOS 26
            return
        bundle = os.path.abspath(sys.executable)
        while bundle and bundle != os.path.dirname(bundle) and not bundle.endswith(".app"):
            bundle = os.path.dirname(bundle)
        if not bundle.endswith(".app") or not os.path.isdir(bundle):
            return
        pic = resource_path(picture)
        if not os.path.isfile(pic):
            return
        from AppKit import NSImage, NSWorkspace
        img = NSImage.alloc().initWithContentsOfFile_(pic)
        if img is None:
            return
        if os.access(bundle, os.W_OK) and not os.path.exists(os.path.join(bundle, "Icon\r")):
            ok = NSWorkspace.sharedWorkspace().setIcon_forFile_options_(img, bundle, 0)
            log_problem("mac: the logo was %s as this copy's own icon (%s)" % ("given" if ok else "refused", bundle))
        _logo_on_shortcuts(bundle, img)
    except Exception:
        log_problem("mac: custom icon", sys.exc_info())


def _logo_on_shortcuts(bundle, img):
    """The shortcuts to this app on the Desktop (Finder aliases, links) get the round logo too, once each."""
    import json
    from AppKit import NSWorkspace
    from Foundation import NSURL
    ws = NSWorkspace.sharedWorkspace()
    real = os.path.realpath(bundle)
    rec_path = _beside_store("logo_shortcuts.json")
    rec = {}
    try:
        if os.path.isfile(rec_path):
            with open(rec_path, encoding="utf-8") as fh:
                rec = json.load(fh) or {}
    except Exception:
        rec = {}
    desk = os.path.expanduser("~/Desktop")
    if not os.path.isdir(desk):
        return
    changed = False
    for name in sorted(os.listdir(desk)):
        p = os.path.join(desk, name)
        try:
            ours = False
            if os.path.islink(p):
                ours = os.path.realpath(p) == real
            elif os.path.isfile(p):
                url = NSURL.fileURLWithPath_(p)
                res = NSURL.URLByResolvingAliasFileAtURL_options_error_(url, 1 << 8, None)
                to = res[0] if isinstance(res, tuple) else res
                if to is not None and to.path() and os.path.realpath(str(to.path())) != os.path.realpath(p):
                    ours = os.path.realpath(str(to.path())) == real
            if not ours:
                continue
            st = os.lstat(p)
            if rec.get(p) == [st.st_ino, int(st.st_mtime)]:
                continue
            if ws.setIcon_forFile_options_(img, p, 0):
                st = os.lstat(p)
                rec[p] = [st.st_ino, int(st.st_mtime)]
                changed = True
                log_problem("mac: the logo was given to the shortcut " + p)
        except Exception:
            log_problem("mac: shortcut icon " + p, sys.exc_info())
    if changed:
        try:
            with open(rec_path, "w", encoding="utf-8") as fh:
                json.dump(rec, fh)
        except Exception:
            pass


def show_seal_in_dock(picture):
    """macOS 26 sets an app's own icon in a grey square when it is not Apple's rounded square, so while the app runs
    the Dock is given the round seal at its full size. Anywhere else nothing changes."""
    if sys.platform != "darwin":
        return
    try:
        pic = resource_path(picture)
        if not os.path.isfile(pic):
            return
        from AppKit import NSApplication, NSImage
        img = NSImage.alloc().initWithContentsOfFile_(pic)
        if img is not None:
            NSApplication.sharedApplication().setApplicationIconImage_(img)
    except Exception:
        log_problem("dock seal", sys.exc_info())


def unfixed_for_test():
    """The build's test runs the app once without build 107's fix, to show the hang it removes (GitHub only)."""
    return os.environ.get("@@NAME_UPPER@@_TEST_UNFIXED") == "1"


def main():
    if not testing() and another_copy_is_open():
        return
    skip_server_name_lookup()
    if not unfixed_for_test():
        let_go_of_idle_connections()
    app_html = find_app_html()
    if not app_html:
        tell_user("Could not find @@FILE@@.html, the page that is the whole app.\n\n"
                  "Keep @@FILE@@.html beside this program, or open it on its own: it is the whole app.")
        sys.exit(1)
    try:
        import webview
    except BaseException:
        log_problem("import webview failed", sys.exc_info())
        if open_in_browser(app_html):
            tell_user("@@NAME@@ has opened in your browser, because the part that draws its own window is missing.\n\n"
                      "Everything works the same there.")
            return
        tell_user("@@NAME@@ needs pywebview to open its window:  pip install pywebview")
        sys.exit(1)
    try:
        webview.settings["OPEN_EXTERNAL_LINKS_IN_BROWSER"] = True
        webview.settings["ALLOW_DOWNLOADS"] = True
    except Exception:
        pass
    try:
        import platform
        log_problem("start: python %s on %s %s | pywebview %s" % (platform.python_version(), platform.system(), platform.release(),
                                                                 getattr(webview, "__version__", "unknown")))
    except Exception:
        pass
    prior_bad = 0 if testing() else begin_session()
    if prior_bad:
        log_problem("start: %d earlier run(s) did not finish" % prior_bad)
    try:
        if not testing():
            prepare_windows_graphics(prior_bad)
    except Exception:
        log_problem("graphics: could not be chosen; full graphics", sys.exc_info())
    if not testing() and not port_is_free(APP_PORT):
        # a copy that is closing lets go of the app's address in a moment: wait for it quietly, then open whatever happens
        # (a dialog here would stand in the way of a start that would have worked; pywebview reports a real failure itself)
        for _ in range(16):
            time.sleep(0.5)
            if port_is_free(APP_PORT):
                break
        else:
            log_problem("start: the app's address 127.0.0.1:%d is still in use; opening anyway" % APP_PORT)
    api = Api()
    try:
        width, height = last_window_size()  # build 109: the size it was last closed at
        log_problem("start: window opened at %dx%d" % (width, height))
        window = webview.create_window(WINDOW_TITLE, app_html, js_api=api, width=width, height=height,
                                       min_size=(MIN_WIDTH, MIN_HEIGHT), background_color=BACKGROUND, text_select=True)
        api._window = window
        remember_window_size(window)
    except BaseException:
        log_problem("create_window failed", sys.exc_info())
        if open_in_browser(app_html):
            tell_user("@@NAME@@ could not open its own window on this computer, so it has opened in your browser.\n\n"
                      "Details were written to:\n  %s" % crash_log_path())
            return
        sys.exit(1)

    def _hook(exc_type, exc, tb):
        log_problem("uncaught", (exc_type, exc, tb))
        sys.__excepthook__(exc_type, exc, tb)
    sys.excepthook = _hook

    show_seal_in_dock("@@FILE@@.png")
    give_bundle_its_logo("@@FILE@@.png")
    try:
        after = float(os.environ.get("@@NAME_UPPER@@_TEST_CLOSE") or 0)
    except ValueError:
        after = 0
    if after > 0:
        close_for_test(window, after)
    store = storage_dir()
    try:  # the local service that lets Othello search, read and open pages through @@NAME@@ (@@FILE@@_service.py)
        import @@FILE@@_service as service
        info = service.start(os.path.dirname(store) if store else None, agent="@@NAME@@/@@PASS@@", browse=research_browse)
        log_problem("service: listening at %s" % (info or {}).get("url"))
    except Exception:
        log_problem("service: did not start; other apps cannot use @@NAME@@ as their browser", sys.exc_info())
    try:
        # private_mode=False and storage_path are what keep your library between openings
        if store:
            webview.start(gui=None, debug=False, private_mode=False, storage_path=store, http_port=APP_PORT)
        else:
            webview.start(gui=None, debug=False, private_mode=False, http_port=APP_PORT)
    except TypeError:
        log_problem("webview.start refused private_mode or storage_path: this pywebview is too old and the library will not persist")
        webview.start(gui=None, debug=False)
    except Exception:
        log_problem("webview.start failed", sys.exc_info())
        if open_in_browser(app_html):
            tell_user("@@NAME@@ could not open its own window on this computer, so it has opened in your browser.\n\n"
                      "On Windows that usually means a missing Edge WebView2 runtime.\nDetails were written to:\n  %s" % crash_log_path())
        return
    if not testing():
        end_session()  # the window was closed: this run finished


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception:
        log_problem("fatal")
        tell_user("@@NAME@@ stopped unexpectedly.\n\nDetails were written to:\n  %s\n\n@@FILE@@.html still opens the whole app." % crash_log_path())
        sys.exit(1)
    if not unfixed_for_test():
        end_now(0)  # build 107: the window is closed; nothing left waiting may keep the app open
