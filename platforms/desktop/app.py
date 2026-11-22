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
    """A result's page opens in your own browser, never inside the app."""
    url = str(url or "")
    if not (url.startswith("https://") or url.startswith("http://")):
        return False
    try:
        import webbrowser
        return bool(webbrowser.open(url))
    except Exception:
        log_problem("open_url")
        return False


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


class Api:
    """What the page may ask of the app (window.pywebview.api)."""

    def __init__(self):
        self.window = None

    def save_file(self, name, mime, data_b64):
        return save_bytes(self.window, name, mime, data_b64)

    def open_url(self, url):
        return open_url(url)

    def read_clipboard(self):
        """The right-press menu's Paste reads the computer's clipboard through the app."""
        return read_clipboard()

    def write_clipboard(self, text):
        """The right-press menu's Copy and Cut put words on the computer's clipboard through the app."""
        return write_clipboard(text)

    def app_info(self):
        return {"app": "@@NAME@@", "build": "@@PASS@@", "shell": "desktop", "platform": sys.platform}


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
                window.resize(w, h)
                log_problem("test close: window resized to %dx%d" % (w, h))
                time.sleep(2.0)
            except Exception:
                log_problem("test close: the window would not resize", sys.exc_info())
        time.sleep(1.0)
        log_problem("test close: closing the window")
        try:
            window.destroy()
        except Exception:
            log_problem("test close: the window would not close", sys.exc_info())
    threading.Thread(target=go, daemon=True).start()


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
    api = Api()
    try:
        width, height = last_window_size()  # build 109: the size it was last closed at
        log_problem("start: window opened at %dx%d" % (width, height))
        window = webview.create_window(WINDOW_TITLE, app_html, js_api=api, width=width, height=height,
                                       min_size=(MIN_WIDTH, MIN_HEIGHT), background_color=BACKGROUND, text_select=True)
        api.window = window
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
    try:
        after = float(os.environ.get("@@NAME_UPPER@@_TEST_CLOSE") or 0)
    except ValueError:
        after = 0
    if after > 0:
        close_for_test(window, after)
    store = storage_dir()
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
