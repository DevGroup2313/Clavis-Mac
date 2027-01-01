# @@NAME_UPPER@@  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. See LICENCE.txt.
# -*- mode: python ; coding: utf-8 -*-
#
# @@NAME@@ for Mac: the PyInstaller recipe, as Carpe Diem's (arguments that exist in PyInstaller 5 and 6 only).
# Built on GitHub's Mac by .github/workflows/@@FILE@@-mac.yml, or on your Mac by "Build Mac App.command".

import os
import re
import sys

from PyInstaller.utils.hooks import collect_all

try:
    _pass = re.search(r'^Pass:\s*(\d+)', open('BUILD_INFO.txt', encoding='utf-8').read(), re.M).group(1)
except Exception:
    _pass = '1'

# build 224: the languages @@NAME@@ speaks. The Mac then says its own parts (the Open and Save windows, what the Edit menu adds) in the
# first of them among the computer's languages; without this list it takes the app for one that speaks English only
_langs = ('en', 'fr', 'ht', 'es', 'pt-BR', 'it', 'nl', 'de')

# On GitHub the app is built for Intel and Apple silicon at once (APP_TARGET_ARCH=universal2).
_target_arch = os.environ.get('APP_TARGET_ARCH') or None

extra_datas, extra_binaries, extra_hidden = [], [], []
# pywebview reads its own JavaScript from disk while a window opens, so its files travel inside the bundle
for _pkg in ('webview', 'proxy_tools', 'objc', 'Foundation', 'WebKit'):
    try:
        _d, _b, _h = collect_all(_pkg)
        extra_datas += _d
        extra_binaries += _b
        extra_hidden += _h
    except Exception as _e:
        print('@@FILE@@: nothing collected for %s (%s)' % (_pkg, _e))

a = Analysis(
    ['@@FILE@@_app.py'],
    pathex=[],
    binaries=extra_binaries,
    datas=extra_datas + [('@@FILE@@.html', '.'), ('@@FILE@@.icns', '.'), ('@@FILE@@.png', '.')]
        # build 178: the licence, the terms of use, the privacy notice and the notices of the work of others travel inside the app, as Ingenium's
        + [(_p, '.') for _p in ('LICENCE.txt', 'TERMS.txt', 'PRIVACY.txt', 'THIRD_PARTY_NOTICES.txt') if __import__('os').path.isfile(__import__('os').path.join(SPECPATH, _p))]
        # build 224: the question before the microphone is used, in each of @@NAME@@'s eight languages
        + [(os.path.join('lproj', _l + '.lproj', 'InfoPlist.strings'), _l + '.lproj') for _l in _langs],
    # pywebview chooses its backend while running, so nothing imports these by name: named here, or no window
    hiddenimports=['webview.platforms.cocoa', 'objc', 'Foundation', 'AppKit', 'WebKit', 'truststore', 'certifi'] + extra_hidden,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='@@NAME@@',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=True,
    target_arch=_target_arch,
    codesign_identity=None,
    entitlements_file=None,
    icon='@@FILE@@.icns',
)

coll = COLLECT(exe, a.binaries, a.datas, strip=False, upx=False, upx_exclude=[], name='@@NAME@@')

if sys.platform == 'darwin':
    app = BUNDLE(
        coll,
        name='@@NAME@@.app',
        icon='@@FILE@@.icns',
        bundle_identifier='@@APP_ID@@',
        info_plist={
            'CFBundleName': '@@NAME@@',
            'CFBundleDisplayName': '@@NAME@@',
            'CFBundleDevelopmentRegion': 'en',
            'CFBundleLocalizations': list(_langs),
            'CFBundleShortVersionString': _pass,
            'CFBundleVersion': _pass,
            'NSHighResolutionCapable': True,
            # build 112: the window follows the Mac's light or dark appearance, so Display's Auto sees it (pywebview's own
            # switch for this is set while the app runs, which a packaged app does not always honour)
            'NSRequiresAquaSystemAppearance': False,
            'LSMinimumSystemVersion': '11.0',
            'LSApplicationCategoryType': 'public.app-category.reference',
            # build 130: Scriba listens through the microphone; macOS asks with these words, and never without them
            'NSMicrophoneUsageDescription': 'Scriba writes what you say. What it hears stays on this device.',
            # build 164: the Mac lists @@NAME@@ among its web browsers and hands it the links it is asked to open (app.py: mac_link_events)
            'CFBundleURLTypes': [{'CFBundleURLName': 'Web site address', 'CFBundleTypeRole': 'Viewer', 'CFBundleURLSchemes': ['http', 'https']}],
            # build 173: and the pages saved on this computer it may be asked to open as the browser (HTML, XHTML; SVG and PDF where she
            # chooses Clavis for them): the Mac hands each with the Open Documents event (app.py: mac_link_events). Without these, the Mac
            # said that @@NAME@@ "cannot open files in the HTML text format".
            'CFBundleDocumentTypes': [
                {'CFBundleTypeName': 'Web page', 'CFBundleTypeRole': 'Viewer', 'LSHandlerRank': 'Default',
                 'LSItemContentTypes': ['public.html', 'public.xhtml']},
                {'CFBundleTypeName': 'Picture or document for the web', 'CFBundleTypeRole': 'Viewer', 'LSHandlerRank': 'Alternate',
                 'LSItemContentTypes': ['public.svg-image', 'com.adobe.pdf']},
            ],
        },
    )
