@@NAME_UPPER@@ FOR WINDOWS  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
NO LICENCE IS GRANTED. See `Windows project/LICENCE.txt`.

# @@NAME@@ for Windows

<!-- download:begin -->
## Download @@NAME@@

Each device's newest build is on its repository's Releases page, named "@@NAME@@ <build> for <device> (<day>)" and marked the latest. The links below always give that newest build. Every file of this device's newest build is on [the Releases page](https://github.com/@@WIN_REPO@@/releases/latest).

| Your device | Download | How to install |
| --- | --- | --- |
| **Mac** | [@@NAME_DASH@@-Mac.zip](https://github.com/@@HOME_REPO@@/releases/download/@@FILE@@-mac/@@NAME_DASH@@-Mac.zip) | Unzip it and drag the app to Applications. The first time, right-click it and choose Open (on macOS 15 and later: System Settings, Privacy and Security, Open Anyway). |
| **Windows** | [@@NAME_DASH@@-Windows-Setup.exe](https://github.com/@@WIN_REPO@@/releases/download/@@FILE@@-windows/@@NAME_DASH@@-Windows-Setup.exe) (the installer), or [@@NAME_DASH@@-Windows.zip](https://github.com/@@WIN_REPO@@/releases/download/@@FILE@@-windows/@@NAME_DASH@@-Windows.zip) (one program, no install) | Double-click it. If SmartScreen warns, choose More info, then Run anyway. It needs no administrator password. |
| **iPhone and iPad** | [@@NAME@@.ipa](https://github.com/@@MOBILE_REPO@@/releases/download/@@FILE@@-ios/@@NAME@@.ipa) | On a computer (Windows or Mac), open Sideloadly, connect the iPhone or iPad with its cable, drag the file into Sideloadly, type your Apple ID and press Start. With a free Apple ID it must be installed again this way every 7 days; your work stays. |
| **Fire tablet and Android** | [@@FILE@@.apk](https://github.com/@@MOBILE_REPO@@/releases/download/@@FILE@@-apk/@@FILE@@.apk) | Open it on the tablet and tap Install (allow apps from unknown sources once). A new build installs over the old one and keeps your work. |

<!-- download:end -->

The Offline Project's search engine, as a Windows app. Everything in this repository is written by `tools/make_apps.py`
in @@HOME_REPO@@ (the app's own sources live there); change it there, not here.

**Install**: download [`@@NAME_DASH@@-Windows-Setup.exe`](https://github.com/@@WIN_REPO@@/releases/download/@@FILE@@-windows/@@NAME_DASH@@-Windows-Setup.exe),
the newest installer (the same file as `@@NAME_DASH@@-@@PASS@@-Windows-Setup.exe` on the Releases page), and run it. It installs for you
alone (no administrator password), puts @@NAME@@ in the Start menu, and copies your library aside before every install.
**Uninstall**: Settings, Apps, @@NAME@@, Uninstall. Your library stays in `%LOCALAPPDATA%\@@DATA@@` unless you delete it.
**Without installing**: `@@NAME@@-Windows.zip` holds the same app as one program; unzip it and double-click it.

Every change to `Windows project/` builds it again on GitHub's own Windows machine, which installs it, opens it and
uninstalls it before publishing it (`.github/workflows/@@FILE@@-windows.yml`).
