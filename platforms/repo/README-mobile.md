@@NAME_UPPER@@ FOR FIRE TABLET, ANDROID, IPHONE AND IPAD  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
NO LICENCE IS GRANTED. See `Fire tablet project/LICENCE.txt` and `iphone-ipad/LICENCE.txt`.

# @@NAME@@ for tablets and phones

<!-- download:begin -->
## Download @@NAME@@

Each device's newest build is on its repository's Releases page, named "@@NAME@@ <build> for <device> (<day>)" and marked the latest. The links below always give that newest build. Every file of this device's newest build is on [the Releases page](https://github.com/@@MOBILE_REPO@@/releases/latest).

| Your device | Download | How to install |
| --- | --- | --- |
| **Mac** | [@@NAME_DASH@@-Mac.zip](https://github.com/@@HOME_REPO@@/releases/download/@@FILE@@-mac/@@NAME_DASH@@-Mac.zip) | Unzip it and drag the app to Applications. The first time, right-click it and choose Open (on macOS 15 and later: System Settings, Privacy and Security, Open Anyway). |
| **Windows** | [@@NAME_DASH@@-Windows-Setup.exe](https://github.com/@@WIN_REPO@@/releases/download/@@FILE@@-windows/@@NAME_DASH@@-Windows-Setup.exe) (the installer), or [@@NAME_DASH@@-Windows.zip](https://github.com/@@WIN_REPO@@/releases/download/@@FILE@@-windows/@@NAME_DASH@@-Windows.zip) (one program, no install) | Double-click it. If SmartScreen warns, choose More info, then Run anyway. It needs no administrator password. |
| **iPhone and iPad** | [@@NAME@@.ipa](https://github.com/@@MOBILE_REPO@@/releases/download/@@FILE@@-ios/@@NAME@@.ipa) | On a computer (Windows or Mac), open Sideloadly, connect the iPhone or iPad with its cable, drag the file into Sideloadly, type your Apple ID and press Start. With a free Apple ID it must be installed again this way every 7 days; your work stays. |
| **Fire tablet and Android** | [@@FILE@@.apk](https://github.com/@@MOBILE_REPO@@/releases/download/@@FILE@@-apk/@@FILE@@.apk) | Open it on the tablet and tap Install (allow apps from unknown sources once). A new build installs over the old one and keeps your work. |

<!-- download:end -->

The Offline Project's search engine, as an app for a Fire tablet or any Android device, and for iPhone and iPad.
Everything in this repository is written by `tools/make_apps.py` in @@HOME_REPO@@ (the app's own sources live
there); change it there, not here.

**Fire tablet, Android**: from the Releases page, download `@@FILE@@.apk` on the tablet and open it (allow your browser
to install apps when it asks). Every build is signed with the same key, so a new one installs over the old one and
keeps your library. Uninstall: hold @@NAME@@'s icon, Uninstall.

**iPhone, iPad**: from the Releases page, download `@@NAME@@.ipa` on a computer, open Sideloadly, connect the iPhone or
iPad with its cable, drag `@@NAME@@.ipa` in and press Start, as the family's apps are installed. Uninstall: hold its
icon, Remove App.

Every change to `Fire tablet project/` or `iphone-ipad/` builds it again on GitHub (`.github/workflows/@@FILE@@-apk.yml`,
`.github/workflows/@@FILE@@-ios.yml`) and publishes it.
