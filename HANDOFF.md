# Clavis: handoff for the next session

Paste the block below into a new Claude Code session to carry on exactly where this one stopped. It is updated at
every shipped stage.

```text
Continue building Clavis, my search engine app for The Offline Project.

REPOSITORIES (clone all four side by side in one folder, as clavis (or Clavis-Mac), clavis-window, clavis-ios-android
  and Offline-project-forest: app.json's "targets" expect those folder names next to the Mac repository)
- DevGroup2313/Clavis-Mac: the app's sources (src/, tools/, tests/, art/, platforms/, app.json) and "Mac project/".
- DevGroup2313/Clavis-Window: "Windows project/" (written by Clavis-Mac's tools/make_apps.py; never edit it by hand).
- DevGroup2313/Clavis-IOS-Android: "Fire tablet project/" and "iphone-ipad/" (written by make_apps.py too).
- DevGroup2313/Offline-project-forest: the website; clavis/ is the web copy (written by make_apps.py, which skips it
  when that repository is not cloned beside the others).
- BRANCHES: builds 102 and 103 are on branch claude/festive-einstein-sjyhuk in the three Clavis repositories. The
  default branch, claude/offline-search-engine-scholarly-32qvhe, still holds build 101 until I approve bringing it
  forward (a fast-forward: the new builds sit directly on top of it). Ship in verifiable stages: after each stage, commit,
  push, and give me a short release note plus an updated handoff prompt in the chat (and update HANDOFF.md here).
- Reference (clone read-only): DevGroup2313/Ingenium-Mac-Mini (source/build/thoughts = the shared thoughts panel and
  quiet screen; source/build/jewels = the family's cut-stone keys; source/offline_project/french = the family's French
  toolkit), DevGroup2313/Carpe-Diem-Gift (its French: tr(key, english) + UI_FR, fr_engine.js, the harvest test),
  DevGroup2313/Inkwell-Mac-Mini (web/Inkwell.html: the door and keys Clavis's now follow), DevGroup2313/Forge-Mac,
  DevGroup2313/The-forge-IOS.

WHAT I WANT
- My own alternative to Google with no AI at all, in the same family as Carpe Diem, The Forge, Ingenium and Inkwell
  (design, graphics, AuDHD accessibility), working offline with online access for searches, with its own Scholarly
  mode, at the same level of quality as my other apps: sleek, refined, elegant, never bulky.
- Fully translated to French and Haitian Creole, done the way Carpe Diem's French was done and verified so nothing is
  left untranslated or wrong (my parents are native French speakers).
- The family's animated, popped-out, 3D layered depth look. No green. The seal must be one harmonious design.
- A REAL app on every device (Mac, Windows, Fire tablet, iPhone/iPad): the Python wrap (pywebview) on computers, its
  icon on my devices, installed and uninstalled as an app.

STATE
- Stage 1 shipped: the working app, smoke test (tests/t_smoke.js, every outside answer mocked by tests/mock.js).
- Stage 2 shipped: six name/seal choices (kept in Offline-project-forest's history, lucerna/docs/concepts). I chose Clavis.
- Stage 2b shipped: the four app projects and their GitHub workflows.
- Stage 4 shipped: Clavis everywhere (build 101).
- Stage 4b shipped (this one, build 102): I said build 101's keys were big and bulky and its seal amateurish. Now:
  THE SEAL (I approved it, 21 November 2026: "the Key and the Star"): a slim polished onyx bezel, one gilt fillet, an
  ivory face (onyx by night), a fine double gold ring, CLAVIS in spaced Cinzel capitals with a crisp engraved edge,
  XIX · NOVEMBRIS · MMXXVI in small gold capitals, a gold star at either side, fine gold rays, and one gold key whose
  ring bow holds the family's four-pointed star (Ingenium's cut, two facets to a point) with a pearl. Drawn by
  tools/clavis_seal.py as four layers (plate, rays, key, star) that src/seal3d.js stacks in depth with the family's
  motion. The MARK is the seal without lettering, its key drawn bold with a fine onyx edge: the bar, the browser tab
  and the smallest app icons (Windows 16-64 px, Mac 32 and 64 px) use it. Three other seals were drawn for comparison
  and not chosen: the key through an open book, two crossed keys, the first concept redrawn.
  THE KEYS are Inkwell's: slim capsules raised on a thin lip of their own colour with a gilt hairline; the key that
  matters is onyx by day and gold by night; a choice among several sits in one inset track with the chosen one raised
  (the Everyday/Scholarly switch, Day/Dusk/Night, every Display choice); tabs are quiet words with the chosen one an
  onyx capsule; the search box is one capsule with a gilt ring while in use; the side buttons are bare glyphs, as
  Carpe Diem's and Ingenium's are. Keys never move under a reaching hand (the pointer only warms them); pressed, they
  seat into their lip. The cut stones are gone from Clavis (in the family they are only for app launchers).
  NO SCROLL BARS: my rule for every app. None is drawn anywhere in Clavis (the page, every panel, the shared thoughts
  panel, the Android and iPhone web views); everything still scrolls. The smoke test draws scroll bars as a real screen
  does and fails if Clavis shows one.
  Also: the welcome card fits a short window (under 760 px high); the last traces of the old green are gone (the night
  key's lip, the Dress tip in English and French); figures in Cormorant are lining (the version, the library count).
  Smoke test 78/78. Build 102 publishes from claude/festive-einstein-sjyhuk to each repository's Releases page
  (clavis-mac, clavis-windows, clavis-apk, clavis-ios).
- Stage 3 shipped (build 103): Clavis speaks English, French and Haitian Creole. The English is at each call site with
  its French beside it; the Kreyòl is one dictionary keyed by the English line (src/i18n/ht.js, 598 lines), the shared
  panels' words another (src/i18n/panels.js: the quiet screen in French and Kreyòl, the thoughts panel in Kreyòl, its
  French being its own), shown by src/panels_lang.js without changing the panels (Carpe Diem's fr_engine way). Kreyòl
  dates are written by Clavis (samdi 21 novanm 2026); counted words take no plural (5 rezilta); numbers as Haiti writes
  them (1 234,5). The language is chosen in the bar (a list: English, Français, Kreyòl), the menu and Display. In
  Kreyòl the encyclopaedia (Auto) opens in French, which holds far more; Kreyòl is a choice under Search. One glossary:
  Kenbe (Keep), Pita (Later), Li isit la (Read here), Akademik (Scholarly), Chak jou (Everyday), san koneksyon
  (offline), evalyasyon pa lòt espesyalis (peer review), Bwat la (the Inbox), Limyè (Dress), Labrin (Dusk).
  tools/i18n.py lists every line (677) and writes i18n/review.html, every line in the three languages for my parents to
  check, with a column for corrections. tests/t_lang.js walks every room in French and Kreyòl and fails on any English
  left behind (all passed); the smoke test is 80/80 (its "with no connection" step timed out once in five runs: a wait
  in the test to harden, not a fault seen in the app).
- WAITING ON ME: my parents' corrections to i18n/review.html (the Kreyòl was written by Claude, not a native speaker).
  Bring each correction into src/i18n/ht.js (or the French at its call site) and run both tests.
- The website's copy (Offline-project-forest/clavis) still holds build 101: that repository was not attached in this
  session. Attach it beside the others and run tools/make_apps.py again to bring it to the current build.
- Open questions for me: bring the default branch forward to build 102? The three Clavis repositories are public
  (Carpe Diem's are private), so the Android signing key kept in them (the family's recipe) is readable; if I make
  them private, swap in a fresh key (platforms/android/app.keystore, alias clavis) before I rely on the tablet app.
  The four old Lucerna releases on Offline-project-forest can be deleted if I say so.
- Next: my parents' corrections (above); then Stage 5 (devices, polish, a link from the website's hall).

HOW IT IS BUILT AND TESTED (in the clavis folder)
- python3 -I tools/seal_art.py   -> art/seal (the four layers, the 1024 icon seal, the 128 mark)
- python3 -I tools/build.py      -> clavis.html (the whole app in one file), sw.js, icons/
- python3 -I tools/make_apps.py  -> Mac project/ here, the other repos' projects, their workflows, the web copy
- python3 -I tools/i18n.py       -> i18n/catalogue.json and i18n/review.html; lists any line without its Kreyòl
- python3 -m http.server 8151, then node tests/t_smoke.js http://127.0.0.1:8151/clavis.html OUT_DIR
  and node tests/t_lang.js http://127.0.0.1:8151/clavis.html OUT_DIR (the language harvest)
- app.json: name Clavis, ids com.yannieforest.clavis / com.yannie.clavis, data folder Clavis, port 42071, build 103.
  Raise "pass" for each shipped build. Releases: tags clavis-mac (Clavis-Mac), clavis-windows (Clavis-Window),
  clavis-apk and clavis-ios (Clavis-IOS-Android). Every push that changes a project folder, on any branch, builds
  that app and replaces its release.

THE FAMILY'S CONVENTIONS (keep them)
- "© 2026 Yannie D. Forest. All rights reserved." and "Designed and built by Yannie D. Forest"; show only the build
  number, no build dates. Copyright header with NO LICENCE IS GRANTED in READMEs.
- No endless scrolling; settings in rooms with a plain line saying what each holds, a tip under every choice, a
  "find a setting" box and a "show every setting" key; dropdowns legible in dark mode; fits an iPhone screen; raised
  keys (Depth: Raised/Flat); Day/Dusk/Night/Auto; Motion Full/Calm/Still; the 💭 thoughts panel and the quiet screen
  carried whole. Nothing that moves under a reaching hand: only glyphs and layers move, never the button itself.
- No scroll bar is ever drawn in any app; scrolling is always kept.
- Sleek and refined, never bulky: Inkwell's capsule keys and Ingenium's restraint are the measure.
```

## Stages

| Stage | What | State |
| --- | --- | --- |
| 1 | The working app, smoke-tested, works by double-click | shipped |
| 2 | New name, seal and colour choices | shipped; Clavis chosen |
| 2b | Real installable apps: Mac, Windows, Fire tablet, iPhone/iPad | shipped; all four built on GitHub |
| 4 | Clavis: the layered seal, onyx and gold, its own repositories | shipped (build 101) |
| 4b | The refined seal (the Key and the Star), Inkwell's capsule keys, no scroll bars | shipped (build 102) |
| 3 | French and Haitian Creole, every line, tested; awaiting native review | shipped (build 103) |
| 5 | Devices, polish, the website's hall | to do |
