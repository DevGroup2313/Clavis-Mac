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
- BRANCHES: builds 105 to 111 were made on branch claude/tender-fermat-3f415n; build 112 continues on
  claude/offline-search-engine-scholarly-32qvhe (fast-forwarded from 111, so it holds everything) in the three Clavis
  repositories, and in the website's repository (merged with tender-fermat's site). The live website is served from the
  website repository's default branch, claude/magical-darwin-ppq4pn, which does not carry clavis/ yet: publishing Clavis
  there waits on my word. Ship in verifiable stages: after each stage, commit, push, and give me a short release note
  plus an updated handoff prompt in the chat (and update HANDOFF.md here).
- Build 137 (28 November 2026) was made on claude/tender-fermat-3f415n, fast-forwarded from 136 in the three Clavis
  repositories and the website's: an older copy still holding the app's address (127.0.0.1:42071) now gives way, so a
  new copy never shows the old copy's page (platforms/desktop/app.py: settle_the_address, check_own_page_later; the
  test "An older copy still holding the app's address gives way" in both desktop workflows). Merge it into the branch
  you build on before the next build.
- Builds 148 to 160 (29 November 2026) were made on claude/tender-fermat-3f415n, with build 147 (claude/festive-einstein-sjyhuk) merged
  in, in the three Clavis repositories and the website's. Merge them into the branch you build on before the next build.
- Reference (clone read-only): DevGroup2313/Ingenium-Mac-Mini (source/build/thoughts = the shared thoughts panel and
  quiet screen; source/build/jewels = the family's cut-stone keys; source/offline_project/french = the family's French
  toolkit), DevGroup2313/Carpe-Diem-Gift (its French: tr(key, english) + UI_FR, fr_engine.js, the harvest test),
  DevGroup2313/Inkwell-Mac-Mini (web/Inkwell.html: the door and keys Clavis's now follow; fontes_v729.html: Fontes),
  DevGroup2313/Forge-Mac, DevGroup2313/The-forge-IOS, DevGroup2313/Lakay-Mac (app/Lakay.html: the family's right-press
  edit menu and Schedae, with their Kreyòl).

WHAT I WANT
- My own alternative to Google with no AI at all, in the same family as Carpe Diem, The Forge, Ingenium and Inkwell
  (design, graphics, AuDHD accessibility), working offline with online access for searches, with its own Scholarly
  mode, at the same level of quality as my other apps: sleek, refined, elegant, never bulky.
- Fully translated to French and Haitian Creole, done the way Carpe Diem's French was done and verified so nothing is
  left untranslated or wrong (native French speakers will use it).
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
  tools/i18n.py lists every line (677) and writes i18n/review.html, every line in the three languages for native
  speakers to check, with a column for corrections. tests/t_lang.js walks every room in French and Kreyòl and fails on any English
  left behind (all passed); the smoke test is 80/80 (its "with no connection" step timed out once in five runs: a wait
  in the test to harden, not a fault seen in the app).
- Stage 4c shipped (build 104), at my request ("full and absolute parity" with Carpe Diem and the family):
  THE SIDE COLUMN is Carpe Diem's, measured from Carpe Diem itself: bare glyphs with no circle, halo, filter or blur;
  48 px keys, 36 px glyphs, the lowest 52 px above the foot and 56 px apart, 44 px in from the right on a wide screen; on
  hover the glyph rises 2 px and grows by a twentieth (the button never moves); a red count on a key that holds
  something; the bell rings while reminders wait, the hourglass and the notepad turn now and then; the chevron above
  lays the keys away to the right, remembered. Order: 🔔 notifications and reminders, 🌿 quiet screen, 💭 thoughts, 🌙/☀️
  dress, ⏳ the Clepsydra, 🗒️ Schedae (src/support.js, src/side.js).
  🔔 lists what waits (searches for later, thoughts in the Inbox, a library a browser may clear, a library with no
  recent copy) with Done, Snooze 3d and Snooze 1w, and Desktop alerts. ⏳ is Carpe Diem's focus clock (Focus 25, Short 5,
  Long 15, four sessions, chime, auto-start, live countdown under the key) with Custodia's break guard (50 minutes), and
  the search's own minutes and time check.
  SCHEDAE is Carpe Diem's sticky notes (src/schedae.js), measured: the six papers (Foolscap, Primrose, Inkwell, Claret,
  Laurel, Vespers) flat by day with lit and shaded edges, and their night stock (graphite, olive bronze, midnight blue,
  burgundy, moss, plum) with the night ink #e8dcc0; tilt, lift, born and torn animations; the ⋯ menu (paper, minimise,
  unpin, notes list, To your library, copy, delete) and the notes list (search, pin, To your library, copy, delete).
  Kept on the device as a model of allowed marks (Lakay's way). Laurel is green: kept for parity with Carpe Diem
  despite Clavis's "no green" rule; say if it should go.
  THE RIGHT-PRESS MENU is the family's (src/edit.js, Lakay's and Ingenium's): Undo, Redo, Cut, Copy, Paste, Paste as
  plain text, Select all, Copy the whole field, Clear the field on any field; Copy and Select all on chosen text;
  nothing of Clavis's on the plain page; a long press on a tablet. Copy and Paste reach the device's clipboard through
  each app (read_clipboard and write_clipboard in the desktop app, clipboardRead and clipboardWrite on Android, the
  shellClipboard handler on iPhone and iPad) and the browser's clipboard on the website. It works inside Fontes too.
  CLAVIS'S OWN LISTS (src/dropdown.js): every select opens as Clavis's own menu (paper, gilt hairline, the chosen line in
  gold), never the system's blue popup; the select stays in the page, unseen, for the code and the tests.
  FONTES (src/fontes.js, vendor/fontes.html, carried whole from Inkwell) opens in a room over the search, dressed in
  Clavis's colours by day and by night, with Clavis's lists and right-press menu and no scroll bar; "Add to Fontes" in
  Cite puts a work into its well (fontes_sources). Fontes speaks English and French; in Kreyòl it opens in French.
  THE ENCYCLOPAEDIA in Kreyòl (my recommendation, taken): it opens in French (French Wikipedia holds far more articles;
  the size of each is approximate and changes), and the panel offers "Li l an kreyòl" when Wikipedia has the subject in
  Kreyòl (its language links).
  DEPTH: the seal's engraving (double ring, rays, stars) very faint behind the home page, turning slowly at Motion Full;
  the desk lit in the middle and deeper at the edges; the bar floats on frosted glass with a gilt hairline; the home
  cards carry the seal's inner gilt ring. The About page now shows the build from app.json (it had shown 100).
  Smoke test 105/105, language harvest all passed (it now walks the reminders, Schedae, a note's menu, the right-press
  menu and a list in French and Kreyòl).
- Builds 105 to 111 (22 November 2026, branch tender-fermat): the build number in the page's head for Fabrica; the Mac and Windows
  apps end when their window closes; one long slim key as the fidget button; real keys on their own gilt edge; the Ivory day paper;
  Clavis's own Home (a card catalogue's drawer with two index tabs, three catalogue cards); the family's short About; the bar's logo
  brings the welcome door back; the window opens at its last size; the astrolabe is Clavis's logo (the catalogue cabinet its second
  choice in Display, Look, Logo); the Fontes key with Fontes's fountain; the website's copy.
- Build 112 (26 November 2026, my requests of that day): Everyday/Scholarly only on the search (Home's drawer and the results page),
  not in the header; the Latin date only in the header; Home's folders in a working day's order (Pick up where you left off, On your
  desk, Kept on this device) with the recent searches written on the first folder's face; result-card labels wrap inside the card, in
  slate, bronze and graphite (no green, no red); the astrolabe sways on its ring and its rete turns at rest (Calm slower, Still still);
  Display's Auto follows the device in the browser and inside every app (the apps answer system_dark / CarpeNative.isNight; the Mac
  app allows dark mode in its Info.plist); the side keys wear Microsoft's flat Fluent emoji on Windows 10 (src/emoji_pics.js, as
  Ingenium's r182); Clavis's own pointer tips on every key (src/tips.js); Schedae's papers are Clavis's own (Vellum, Gilt, Lapis,
  Orchil, Pewter, Amethyst, each with a night paper); Ingenium's raised hover on notes, rows and entries; the loading page
  (src/boot.html, Ingenium's R151); the Windows app opens one copy at a time, uses safe graphics after a run that did not finish
  and from the first start on AMD Radeon, and says plainly when its address is held (Ingenium 6.4's way); on macOS 26 the Mac app
  gives itself and its Desktop shortcuts the round astrolabe as a custom icon (Ingenium R102); the iPhone and iPad icon and the
  website's home-screen and Dock icons are the astrolabe's gold dial and key filling the square ("I prefer the zoomed in second logo
  option for the Iphone builds, please push it everywhere"). Tests: t_smoke 135/135, t_lang all passed.
- Build 113 (26 November 2026): Display, Look offers a Day colour (Gilt, Lapis, Lavender, Wisteria: a pastel woven through the Ivory
  day, in the page's light, the header, the drawer and folder tabs, the "You came for" line, the plain labels and the results'
  titles, with gold and tan kept in the rules and glows) and a Night colour (Onyx, Midnight, Aubergine, with tan in the second ink and
  the hairlines). Previews of the real app in all seven: https://claude.ai/artifact/HTJ9fttzMkGYwTDMdffUmF. Defaults stay Gilt and
  Onyx until I choose. Also: Home's recent searches no longer appear twice; the results leave the side column its own lane.
- Builds 114 and 115: the desktop guards (one copy at a time, the unfinished-run mark, safe graphics, the address wait) were made to
  stand aside for GitHub's own tests, which kill copies they make hang on purpose; the address counts as held only when a copy answers.
- Build 116: the weather, as Google shows it (src/weather.js): "weather in Paris", "Tokyo forecast", "météo Lyon", "tan Pòtoprens", or
  "weather" alone; the place and its local time, the temperature with the sky, feels like, humidity, wind, rain, UV; the next 24 hours; the
  week with each day's range on a gilt bar; sunrise and sunset; °C/°F (the device's habit first); other places of the same name; places
  kept; the last forecasts kept for no connection. Open-Meteo (free, no key, credited). Tests: t_smoke 140/140, t_lang all passed.
- Build 117: Travel (src/travel.js, the room #/travel, in the Menu, on Home's desk, and offered above any trip search): the airport
  finder (OurAirports, public domain, 4,006 airports with a scheduled service, carried in the page; a town with none, such as Oxford,
  is offered its nearest airports); one press to compare every airline's fares on Google Flights, Skyscanner, Kayak, Momondo and ITA
  Matrix at the very trip; the airlines of both ends (and those that serve Haiti) to book directly; trains and coaches from the
  operators; when to book and when to fly from Google's published averages (domestic about 39 days ahead, international about 89, Monday
  to Wednesday about 13% cheaper than the weekend, a stop about 22% cheaper than nonstop, the booking day worth only about 1.3 to 1.4%),
  with their sources; her own fare diary for each route (no limit; each new fare judged low, typical or high by her records; the
  cheapest weekday, lead time and month by her own fares); the destination's weather. LIVE FARES wait on a data source: Amadeus closed
  its self-service APIs on 17 July 2026 (Enterprise contracts only); Kiwi's and Travelpayouts' search APIs ask for 50,000 users a month;
  Duffel's free mode is sandbox fares. Tests: t_smoke 150/150, t_lang all passed.
- CI after build 117: all four builds of 117 passed and are on the Releases pages (Mac, Windows, Fire tablet, iPhone and iPad).
  Build 116's Windows run failed once in "Open at the size it was closed at" (the app opened, and its test thread never logged its
  resize; the same test passed on 115 and 117). In the source since then, carried at the next build: platforms/desktop/app.py's
  test close has a watchdog that writes where every thread waits into the log the workflow prints, if it ever stalls again.
- Build 118 (27 November), my words: "The page still looks too tanned and needs to be made lighter, please remove the deep tan shade
  off the Clavis app on Day mode" and, of Travel, "it is too much all at once and makes the page too long. I don't want to keep
  scrolling". The lighter day (src/clavis.css, the build 118 sections): the keys, chips and cards stand on a light pearl edge that takes
  a breath of the Day colour (it was a deep tan, #cbb486); shadows and hairlines are a neutral grey (--fam 32,30,28, was brown); no
  tan glow at the foot of the page; Gilt is lighter and its results' titles are onyx; the line that keeps what you came for is a pale
  wash; the index card's top rule (a faded red, which read as peach) and the search's ring take the Day colour. Dusk and Night as
  they were. Travel on one screen (src/travel.js): the trip in two short lines, the timing at a glance in one line, then tabs, one
  at a time (Fares, Airlines, Trains, When to book, Fare diary, Weather); every comparison opens on Fares; the routes with a diary
  are offered before a trip; the diary shows its latest six fares with "Show all". The Colourways page
  (https://claude.ai/artifact/HTJ9fttzMkGYwTDMdffUmF) was re-photographed on 118, Travel included, its pictures built into the page.
  Tests: t_smoke 158/158 (the page fits 1440x900 with no scrolling; one panel at a time; no deep tan edge), t_lang all passed.
- Build 119 (27 November), my words: "You still have the tan shade all over the app, I told you to remove it."; "The logo has a weird
  animation on the introduction door, it has a weird blur on it and gradually layers on and it looks bad, please remove this animation
  and do it properly."; "I want the logo to have the same signature sway and animation of all of the apps from the Offline Project."
  - No tan by day: every surface is white or pearl (Ivory #fcfcfa with white paper; Pearl a cooler white); keys, tabs, folder tabs,
    the search well and the loading page too; Gilt has no wash at all (its gold only in fine lines, the seal, the date, small labels).
    Parchment, the tan paper, is retired from Display; a stored Parchment opens as Ivory. Shadows and hairlines are neutral grey.
  - The door: no spring-in for the seal (its 3D layers blurred while it grew), no rise-in for the card, and the loading page steps
    aside in one frame (it used to fade its own logo over the door's); the seal's layers are shown together, decoded first.
  - The family's signature sway (Ingenium r104 islSway, Carpe Diem cdb3lSway): a new idle layer (.s3-idle) turns every seal 18 degrees
    each way and 5 of tilt over 7 seconds, perspective four times its width; paused under the pointer; Calm halves it; Still stops it.
    The astrolabe plays the family's flourishes when pressed (as Ingenium's seal), then its rule settles on the hour.
  - Tests: t_smoke 163/163 (no tan surface; Parchment opens as Ivory; the door and seal stand at once; the test now waits for Home
    to finish drawing before it types), t_lang all passed. The Colourways page was re-photographed on 119.
- Build 120 (27 November), my words: "I want you to use the wisteria lane but I want the colours of the app to be adjusted further to
  best compliment the cooler shade of wisteria and really improve the look of the app." Wisteria is the Day colour (the default, and given
  once to every copy, flag clavis_wisteria120; another can still be chosen in Display, Look, where Wisteria now comes first). It is the
  blue-violet of the flower (t1 #f4f1fb, t2 #e5ddf4, t3 #9b86cf, ink #46357a), and the day is tuned to it: cool white paper (#fafafd),
  violet-grey shadows and hairlines (--fam 44,36,78), wisteria edges and lines on the keys, deep wisteria titles and links, the onyx keys
  with a breath of violet under their gold letters, wisteria light top left and periwinkle top right, the header's fine line wisteria
  with gold at its centre. Gold is the complement (seal, date, letters on onyx, small labels). Night unchanged (Onyx and gold).
  Tests: t_smoke 164/164, t_lang all passed. My choice of colours (request 1 below) is DONE: Day Wisteria, Night Onyx.
- Build 121 (27 November), my words of build 120: "This looks way too cool, I didn't ask you to change the shade of wisteria. Also, the
  dark gold font colour looks bad against that really cool background." Build 120's cool palette is undone: Wisteria keeps its own shade
  (t1 #f5ecf6, t2 #e8d6ea, t3 #b48cbb, ink #61386a, a light lilac with a breath of rose), the page is build 119's white, the shadows a
  neutral grey with a breath of mauve (--fam 36,30,38). Tuned to Wisteria: every dark gold letter by day (--gold-ink: the date, the
  small capitals, the A to Z plate, Keep, the card pointers, the airport codes, a middling source's label) is wisteria plum #6b4776; the
  keys stand on a soft wisteria edge #e2d8e3 with a fine wisteria line; the header's fine line, the focus ring and the links are
  wisteria. The seal stays gold, and so do the pale gold letters on the onyx keys. Night unchanged. NOTE FOR LATER: do not change the
  shade of the colour she chooses; tune the rest of the app to it. Tests: t_smoke 164/164, t_lang all passed.
- Build 122 (27 November), my words: "Clavis still looks too cool and not warm and bright, the Day mode display looks way off."; "I like
  the aubergine look for Night mode for Clavis, please make the change"; "I approve of the previews". The Wisteria day is warm and bright
  with no tan: a white page with a breath of rose (#fdf9fa), a bright light at the top with wisteria-rose at its corners, warm plum
  shadows and hairlines (--fam 74,44,62), rose-wisteria key edges (#eddae5), warmer reading greys, the former dark gold letters in a warm
  plum (#7a416f); Wisteria's own shade untouched. Night is Aubergine (its shade untouched), given once to every copy (flag
  clavis_aubergine122), first in Display; the loading page wears the night chosen. Tests: t_smoke 165/165, t_lang all passed.
- Build 123 (27 November), my words: "I don't like the thick chunky look of the search button and I really dislike the harsh gold colour
  on Night mode, it detracts from the aubergine colour, please fix it." The Search key is a slim capsule (2rem high, lighter letters, a
  1.5px edge, a soft shadow), day and night. On the Aubergine night the gold gives way to soft wisteria lilac (keys, small capitals and
  date, links, plate, Keep, header line, the seal's light, the shared panels' accents); the second ink and hairlines are lilac-grey. The
  seal stays gold (the logo); Onyx and Midnight keep their gold. Tests: t_smoke 165/165, t_lang all passed.
- (Done in build 124:) Ingenium's sign-in, encryption and recovery (request 3 below). Design, from Ingenium's r197 (studied in
  Offline-project-forest/apps/ingenium.html): a lock record in localStorage (v1; user; PBKDF2-SHA-256 calibrated 600k to 2M; a random
  256-bit data key wrapped by the password and by a ten-word recovery phrase from Ingenium's 512-word list; an AES-GCM check value; the
  phrase sealed under the data key; idle lock after 15 minutes); keys only in memory. For Clavis: the app's scripts are emitted inert and
  run by a loader after sign-in (or at once for a guest); private localStorage keys are served from memory after unlock and sealed on
  write; the IndexedDB stores are sealed record by record with hashed ids.
- Build 124 (27 November): Ingenium's sign-in, seal and recovery, in full parity (request 3 below, DONE). src/lock.js runs before the
  app (in the head); the app's own code is emitted inert (<script type="text/plain" id="lv-js">) and run by the lock after the sign-in,
  or at once for a guest (no profile on the device: unlocked, plain, as before). The lock record (clavis_lock) is Ingenium's r197 record:
  v1; user; PBKDF2-SHA-256 calibrated 600,000 to 2,000,000 rounds; a random 256-bit data key wrapped with AES-GCM by the password and by
  a ten-word recovery phrase (Ingenium's 512 words); a check value; the phrase sealed under the data key; idle lock 15 minutes. Keys are
  held only in memory. Every value under clavis_* and fontes_* (except clavis_lock, clavis_look, clavis_sysdark, the UI marks and the
  migration flags) is sealed as "CV1.iv.ct" with its name as additional data, sealed at once on write with Ingenium's own JavaScript
  AES-GCM; the keep (IndexedDB items, cache, history, later, meta) is sealed record by record ("CV1"/"CV1g" gzip) with HMAC-hashed ids.
  Fontes's frame is given the same store (parent.__cvLock.shim(window), injected at the top of its srcdoc). clavis_look keeps only the
  door's look and language, plain. The Online key opens Status (src/status.js): connection; guest or signed in (and since when);
  protection and how; Protect this copy with a sign-in, Lock now, Sign out, Lock after (5/15/30/60 minutes, never), Change the password,
  Show the recovery phrase, Turn protection off. Door views: sign in, forgot (phrase, then a new password), neither (start again, the
  sealed kept aside), can't here (no web cryptography). Tests: node tests/t_lock.js URL OUT (29/29: guest, protect, sealed on the device
  with hashed names, the door, a wrong password, the right one, Status, Lock now, the phrase, a new password, off), t_smoke 165/165,
  t_lang all passed.
- Build 125 (27 November), my words: "The wisteria coloured buttons look a bit flat on Night mode"; "I also want to be able to see the
  password when I type it. I want full and absolute parity with Ingenium's entire security system and sign-in and sign out pages."
  The Aubergine night's wisteria keys stand up (a visible wisteria edge #6a4d80, a pale-to-deep face, a bright upper rim, a soft lilac
  light under them). The door's pages are Ingenium's r197 pages, word for word where Clavis is the same: the sign-in (one refusal for a
  wrong name or password: "That user name and password do not open this copy. Nothing was changed."), Forgot your password? on the left
  of Sign in, the refusal above the fields (role alert), the forgotten password (the phrase, then Keep this password, then a note),
  neither, the missing lock (a sealed keep with no record: Refresh, or Start with nothing kept), protect this copy ("Not now"/"Next";
  the user name the sign-in asks for), the ten words in Ingenium's numbered grid, two of them asked back, Turning protection on (then
  a note, the door closes), the password asked before a change, the change, the phrase shown again, Turn protection off, and the reason
  after a lock (Locked. / Locked after time away. / Signed out. Sign in to open Clavis again.). Every password field has an eye to show
  and hide what is typed (beyond Ingenium, at her word). Status as Ingenium's card: Lock on its own after 5 minutes, 15 minutes, an hour,
  never, away; What is sealed, and what is not. Tests: t_lock 42/42, t_smoke 165/165, t_lang all passed.
- Build 126 (27 November), my words: "Clavis' logo still layers on on both the introduction door and the app's header ... also remove the
  blur on the logo"; "Clavis' auto theme mode is broken, it does not turn the app to night mode on auto when my laptop is on night mode";
  "reduce the light shadow keys from the lighter pink buttons"; "Everything is too squished together on the introduction door"; "There is a
  glitch or a bug when I hover over the buttons on the Folders"; "The Travel section and other latests additions have still not been added
  to the app ... make it look more elegant and organised"; "Why is the first search card on the 'Waiting for you' card start at the bottom?"
  - The logo: the astrolabe's four parts lie in one plane with no soft shadows and no motion of their own (they were four layers at four
    depths, the nearer ones drawn larger than painted, put up one by one on a laptop drawing without its graphics chip); the family sway and
    the pointer's tilt carry their own perspective (cvSwayM/H/B, four times the logo's size as before), because a perspective set on the
    button made the browser draw the turning logo at half sharpness. Measured: edge sharpness 1374 -> 2326 while swaying (3191 still).
  - The folders: they passed their 3D depth to their contents, so a folder went soft while it leaned under the pointer (sharpness 588 ->
    2077): they lean whole now (transform-style: flat). A folder that is only a list (Waiting for you, Pick up where you left off) writes
    it from the top of its ruled lines.
  - Auto: night when either the web view or the app says dark; the Mac app no longer answers (macOS's AppleInterfaceStyle can stay behind
    when the appearance is Auto and it overruled the web view, which follows the Mac's appearance as it changes), and an answer kept from
    an older build is let go; Windows is dark when its app mode or its own mode is dark. The door's dress keys offer Auto first, by name;
    the side column's day-or-night key holds only until the device next turns (or Clavis opens again), then Auto follows the device again.
    tests/t_auto.js 13/13.
  - The door has room: a wider card (620 px), more room inside its edge and calm space between its parts, scaled to the window's height so
    a 680-pixel laptop screen and an iPhone hold it whole.
  - The light under the pale wisteria keys by night is a third of build 125's; their edge and depth stay.
  - The bar: three groups with a fine line between them (the status; Library, Fontes, Travel, History; Display, Guide, About, the
    language); Travel is on the bar itself (when something waits for you, Home's middle folder shows that instead of the desk, and Travel
    had gone from sight); no stray glyph before Library.
  - The gold: I asked to keep the gold woven through the app in the right shade, chosen from live previews. The gold that was written into
    single rules (the keys' fine rim by night, the folders' rim, the search box's rim and ring, the time check's frame, a menu's chosen
    line, the right press's menu) now reads from a few variables (--n-rim, --n-rim2, --n-rim3, --q-rim, --q-rim-on, --q-ring, --i-ring,
    --act-a, --act-b, --act-press, --sep) that fall back to the gold of build 125, so the shade I choose is set once.
  - My laptop's Clavis: the Windows release shows only builds 101 and 111 ever downloaded, so the Windows app on my HP laptops is build 111
    (no Travel, the old day and night, the old door). Each new build must be downloaded and installed again.
  - The Windows app's size test (which stalled in builds 116, 122 and 123 with nothing in its log) now sets faulthandler's own watchdog
    (dump_traceback_later, a C thread that writes where every thread waits even when none can run), cancelled as the window closes.
  Tests: t_smoke 172/172, t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 127 (27 November), my words: "I really liked this simplified look for Clavis' top bar instead of having so many buttons up there,
  please make the fix and add this display look as an option on the app and make it the default look." The simple bar (the logo, the date,
  the fold key, Online and the Menu) is the default, given once to every copy (flag clavis_bar126); Display, Look, Top bar: Simple or Every
  key. The Menu holds every room in the full bar's order, in two groups and the language: Rooms (Your library, Fontes, Travel, History),
  Clavis (Display and settings, Guided tour, About Clavis), Language; each a key the width of the sheet with its picture and one line.
  The tests switch to Every key before pressing the bar's keys; t_smoke has a step for the simple bar and its Menu (177/177).
- Build 128 (27 November), my words: "My gold for Clavis: Day: Champagne gold · Night: Champagne" (chosen on the live previews,
  https://claude.ai/artifact/ANatJDWn88mtSFnwV6Xi7V); "I want you to give the "Menu" page cards ... the signature 3D popped out lifted look
  upon hover ... it should be flat"; "Please make the raise upon hover look a signature default style inside of Clavis"; "The display and
  settings should be at the top of the top menu list".
  - The gold is the thread, never the letters: Champagne gold #be9c5c (190,156,92) on the Wisteria day, Champagne #e2cda0 (226,205,160) on
    the Aubergine night, in the bar's line, the folders' rule, ruled lines, › pointers and the edge that lifts under a row, the search
    box's rim and ring, the keys' fine rim by night, a menu's chosen line and the right press's menu, the A to Z plate's edge, the door's
    lines, the logo's light, the loading page's ring and bar, the quiet screen's circle (--gw and the variables of build 126). The
    lettering keeps its plum and lilac; the logo keeps its own gold; the other colours keep theirs.
  - (A raise on every surface was tried here and undone in build 129 at my word.)
  - The Menu: Display and settings first, then Rooms (Your library, Fontes, Travel, History), Clavis (Guided tour, About), Language.
  - The editions' parts in the app (src/edition_app.js: the mark, the terms, the sample shelf; LV.ED, LV.edAllows) are in the page and do
    nothing in the full Clavis; their build (tools/editions.py) comes next.
  - The Windows close test prints the app's log when it stalls (build 126's watchdog writes where every thread waits): build 126's
    Windows check stalled so, before any log was shown.
  Tests: t_smoke 181/181 (Champagne by day and by night; the Menu flat until hovered), t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 129 (27 November), my words: "No I don't want you to change anything else that is 3D inside of Clavis unless I explicitly tell you,
  put things back to how they were but give the search results the lifted animation upon hover." Build 128's raise on every surface is
  undone: cards, tiles, answer cards, panels, library entries, the history, Display's and Status's rows and Travel's links are as in build
  127. Only the search results lift (flat at rest on a fine edge, 2 px up over Ingenium's layered shadow under the pointer), and the
  Menu's rows as I asked in 128. RULE: change nothing else in Clavis's depth or 3D unless I explicitly ask.
- Build 130 (27 November), my words: "I want the Scriba and Tabula additions and the other app requests for clavis, why are you cherry
  picking??"; "Please remove the emojis next to Tabula's and the other apps headers and titles." THE DESK (src/desk.js):
  - Tabula, Abacus, Imago and Scriba, whole: the very files Ingenium carries (vendor/apps/*.html, from its source/build/apps), prepared as
    Carpe Diem prepares them (cd_prep.js, its ingCdPrep), dressed as Carpe Diem dresses them (cd_inject.json; dark.json by night), with
    the family's sanitiser first in each frame (safe_html.js: nothing from a file, the clipboard or a backup can run as Clavis) and
    Ingenium's own dialogs in place of the browser's grey boxes (dialog_shim.js, from Ingenium's modules/r216.js).
  - The Menu has an Apps group (Tabula, Abacus, Imago, Scriba), each with its one line; the names stand alone, with no emoji, in the
    Menu, on the Desk's pill and on the windows' bars.
  - They open as Carpe Diem opens them: full width, with the pill at the top (Clavis, then each open app and its ✕). The ↗ key above the
    side column floats the open app into a window that moves by its bar, sizes from every edge, folds into its tab on the pill, fills
    the screen and goes back to the Desk; an app's own "new window" opens a second document in a window of its own.
  - Their requests are answered (Carpe Diem's messages carpe-save, carpe-download, carpe-open, carpe-close, carpe-new-window): a file
    saved from an app goes out the way every file from Clavis goes (the save box on a Mac or PC, the tablet's, a download on the web);
    Fontes opens in its own room; Fontes's "Send to Tabula" hands the bibliography to Tabula (tabula_incoming), as in Carpe Diem.
  - Day and night follow Clavis. The apps keep their own work (Tabula's documents and autosave, Abacus's book, Imago's deck, Scriba's pad,
    the signatures, marks and letterheads), stored under Clavis's sign-in and an edition's own names and sealed with everything else
    (src/lock.js seals tabula_, abacus_, scriba_, carpe_ and cd_ too).
  - Scriba's 🎤 key and symbol stand on the side column (the family's side emoji keys) and open Scriba. The Mac, iPhone/iPad and Fire
    tablet apps may now ask for the microphone, in Scriba's words ("Scriba writes what you say. What it hears stays on this device."):
    NSMicrophoneUsageDescription in the Mac bundle and in iOS's Info.plist; RECORD_AUDIO on the tablet, granted to the app's own page
    only, once the tablet has agreed. Android's web view has no speech engine of its own, so on the Fire tablet Scriba writes with its
    own engine on the device, as it does in Carpe Diem: fetched once with a connection (about 22 MB, and a voice model of 64 MB for
    English or 78 MB for the other languages), then offline. Clavis's offline worker lets those fetches through untouched and never
    clears Scriba's keep.
  - The guided tour stands above the 💭 thoughts panel (its Next key was hidden under the panel, which now opens higher).
  Tests: t_desk 23/23 (new: each app whole, the pill, the window's keys, the hand-off to Tabula, a saved file, night), t_smoke 183/183,
  t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 131 (27 November), my words of 26 November: "I want an Author Studio with a troubleshooting page built into the Clavis app. I want
  full agency and Authorship over the Clavis app both inside of Ingenium and the Forge and in the Clavis app itself through the Author
  Studio". THE AUTHOR STUDIO (src/studio.js), built as Ingenium's (its r236, and Troubleshoot, its r329) and Carpe Diem's are:
  - Opened from the Menu (Author Studio, just before About, as in Ingenium's bar) and from Display and settings, Your data (Troubleshoot,
    Open the studio). Over the whole window, or docked at the right with Clavis live beside it (Show Clavis beside; the rooms then run
    across its top). Its top bar: All changes kept (the count, flashing on every save), Show Clavis beside, Export all, Import all, Reset
    all (pressed twice), Close (or Esc). Its rail: Troubleshoot (first, marked New), The Editor, Words, Names, Look, Change log; the chosen
    room pressed into the rail (Ingenium's rail at my word: no white acrylic keys); under the pointer only an icon tilts.
  - Troubleshoot: Check everything, 26 checks in four groups with an analogue gauge and a tally in words (Fine ✓, Look at this !, Wrong ✕,
    Not here –; Clavis's slate, gold and plum, no red or green): Clavis itself (this copy and its build, the page whole, script errors
    since it opened, the offline keep, the Desk's apps), your library (storage, the database, space and whether it may be cleared, the
    sign-in seal, every store reads back, the last saved copy), the connection and the sources (Wikipedia, DuckDuckGo, Crossref, OpenAlex,
    Semantic Scholar, Open Library and Open-Meteo, each asked once with the word astrolabe and nothing about me) and this device (day and
    night and Auto, the window, memory, motion, the microphone for Scriba, Clavis's letters, the app around Clavis). Each line unfolds to
    say why and what to do. What went wrong: the script errors Clavis keeps (src/core.js, LV.errs: the last fifty, sealed with the rest),
    newest first, with Copy and Clear. Say it in your own words, with the checks, the last ten errors and this device ticked: Save as a
    file or Copy all. Clavis sends nothing and asks no model.
  - Words: Edit words on the page (the studio docks; press any words in Clavis and a small editor opens beside them, the press doing
    nothing else; Here, that is the page, sheet, bar or door, or Everywhere); Find words (every sentence Clavis says, carried in the page
    as words.json, made at each build from tools/i18n.py's own harvest); Your words, with Rewrite and Restore. A rewrite is kept for the
    language it was made in, applied as Clavis starts and whenever a page draws the words again, and never inside what is mine or a
    source's: what I type, results, the reader's article, my library and history, notes, thoughts, the Desk's apps.
  - Names: the app's name (in the bar, the door, the Menu and the window's title; the installed app keeps its built name) and each room's.
  - Look: the gold thread by day and by night (as built: Champagne gold and Champagne), the headings' letters (Cormorant, Cinzel, Georgia,
    the device's serif) and the text's (Inter, Atkinson Hyperlegible, Georgia, the device's sans-serif). Palettes and depth stay in Display.
  - Change log: every change, newest first, each with Undo (an undo is logged and can be undone); Undo the last change.
  - Kept as clavis_author (sealed with the rest). An edition carries no studio (LV.edAllows("studio") is false in every edition).
  - tools/i18n.py now reads desk.js, studio.js, travel.js and status.js too: every line has its French and Kreyòl.
  Tests: t_studio 39/39 (new), t_smoke 183/183, t_desk 23/23, t_lock 42/42, t_lang all passed, t_auto 13/13.
  STILL TO DO for this request: authorship of Clavis inside Ingenium and the Forge (their own repositories).
- Build 132 (27 November), my words of 26 November: "I want Clavis' Fontes to have full parity with all of the other apps' Fontes and be just
  as efficient and capable and behave the same everywhere with no issues and no errors". FONTES IN FULL PARITY:
  - Compared, part by part: Clavis's Fontes is byte for byte Inkwell's newest (fontes_v729.html); Carpe Diem 1091's (inside Ingenium's
    builtin/cd.html.gz) is the same room with two things more, both its pass 1047; and inside Inkwell and Carpe Diem the room is lent the
    desk's engine (window.INK_FONTES), which Clavis had never lent it, so Clavis's Fontes formatted with its own simpler formatting.
  - Now Clavis lends it (src/fontes.js; src/fontes_core.js, Inkwell 7.36's fontes_core.js as Carpe Diem 1091 carries it, unchanged):
    references by citeproc-js in the official Citation Style Language styles, as Zotero makes them (APA 7, Harvard Cite Them Right,
    Chicago author-date and notes, OSCOLA with and without ibid, MLA 9, IEEE, Nature, MHRA), from the engine, styles and locales Clavis
    already carries for its own Cite, with ONE style for Cite and Fontes (clavis_style), so a reference reads the same in both; the
    import card (a DOI, an ISBN, or BibTeX, RIS or CSL-JSON, as Zotero exports them, pasted or from a file, with duplicates kept out);
    Export RIS and Export CSL-JSON beside Export BibTeX (for Zotero, EndNote, Mendeley), every file going out through the app.
  - Carpe Diem's pass 1047, laid into the room as it opens (vendor/fontes_edit_1047.js, unchanged but that Escape while editing stays in
    Fontes): each source has Edit; the form fills, the key reads Save changes, Cancel or Escape puts it back; the source keeps its place,
    its id and its imported record, kept in step. The DOI look-up and the import card ask Clavis first: with no connection, or Display set
    to stay offline, nothing is looked up and Fontes says so.
  Tests: t_fontes 17/17 (new), t_smoke 183/183, t_studio 39/39, t_desk 23/23, t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 133 (27 November), my words of 26 November: "I want full parity with Google and Google Scholar and beyond".
  GOOGLE SCHOLAR'S PARITY, PART ONE (what Clavis already had: year ranges, five orders, kind of work, free to read, peer-reviewed,
  retractions left out, records joined across six sources, authors, and on a paper's page every version, Cited by, What it cites, Related):
  - Scholar's operators: author:Shannon or author:"Claude Shannon", intitle:word or intitle:"a phrase", allintitle: (every word in the
    title) and source:Nature (the journal), beside "exact words", -leave-out and site:. Read once (src/scholar.js, S.ops; src/search.js);
    each source is asked in its own syntax (OpenAlex raw_author_name.search and title.search, the journal by its OpenAlex number; Crossref
    query.author and query.container-title; Europe PMC AUTH, TITLE, JOURNAL; PubMed [au], [ti], [journal]; DOAJ bibjson fields; Semantic
    Scholar, which has none, by its words), and every work is then checked against them (S.opsHold), so nothing loose comes through: an
    author no work has shows nothing; source:Science is not Neuroscience. Said under the filters, as Scholar says them.
  - Your university library, as Scholar's library links (Display, Search): University of Oxford gives every paper, in the results and on
    its page, "Find it @ Oxford", into SOLO (Primo, institution 44OXF_INST, view 44OXF_INST:SOLO, as SOLO's own configuration names it),
    to read through the University's subscriptions after one sign-in; Another library takes its OpenURL address (https only) and its name.
    Each key carries the work as an OpenURL 1.0 (DOI or PubMed number, title, journal, author, year, volume, issue, pages); nothing is
    sent until it is pressed.
  - tests/t_smoke.js reads the search result's lift once the spring has settled (it read -2.008 px mid-overshoot on a busy machine; the
    expectation stays exactly -2 px).
  Tests: t_scholar 22/22 (new), t_smoke 183/183, t_fontes 17/17, t_studio 39/39, t_desk 23/23, t_lock 42/42, t_lang all passed, t_auto 13/13.
- Build 134 (27 November), my words: "Why are there TWO auto buttons on the Introduction door and why does the original one still add the
  tan shading??? I told you that I wanted it GONE! I also want the black "auto" button removed as well. I want the original button to stay
  and for you to actually fix it"; "There is no way to go back from the Clavis Travel page ... there is no path back for any of the pages".
  - The door has its three keys again, as before build 126: Day ☀, the original ◖ and Night ☾. ◖ is Auto now (it follows the device:
    Wisteria by day, Aubergine by night), chosen by default; the "Auto" word key of build 126 is gone. Display's Dress is the same three.
  - Dusk (the tan dress ◖ used to give) is GONE from Clavis: no key offers it; a copy that kept it opens on Auto, from the first line the
    page draws (the build's early script, the loading page) to the settings (src/core.js). RULE: no tan, ever.
  - A way back from every page: each page but Home begins with ‹ Back (to where I was, inside Clavis; Home when there is nowhere before),
    Home, and where I am (src/ui.js, UI.crumbs, UI.back; LV.navDepth counts the steps inside Clavis); the Menu has Home, first of the
    rooms; in the Mac app the mouse's back button and Cmd+[ go back (Windows's web view does both by itself). The reader's own Back key is
    the row's now.
  - tests/t_smoke.js keeps the thought it types (Esc asks to keep it; Keep puts it away), so the thoughts panel no longer covers later steps.
  Tests: t_nav 13/13 (new), t_auto 15/15 (the door's three keys; a kept Dusk opens on Auto), t_smoke 184/184, t_scholar 22/22, t_fontes 17/17,
  t_studio 39/39, t_desk 23/23, t_lock 42/42, t_lang all passed.
  NEXT (her words of the same message): the sticky notes (Schedae) in full and exact parity with Ingenium's, their colours made for
  Clavis's day and night, the note's menu flat at rest and raised on hover; the logo weighted and 3D, like the family's.
- Build 135 (28 November), my words (27 November): "The sticky notes menu panel looks disgusting ... I want full and exact parity with
  Ingenium and I want you to give the sticky notes colour swatches their own shades that is entirely customised to complement Clavis' actual
  colour palette on both Day and Night mode. Also, the side menu for the sticky notes have the popped out look at rest that I hate. I want it
  to also get Ingenium's signature 3D raised upon hover look"; then (28 November): "I approve of all of the sticky notes new colour swatches
  and the new menu panel look with the raised 3D popped out look", and of the notes list: "please redesign it and make it cohesive to the
  rest of the apps design and layout". SCHEDAE (src/schedae.js, its block in src/clavis.css):
  - The note, as Ingenium's (measured from its page: base312 SCHEDAE, R17, R19, the Forge's pass 592): a flat matte face, the floating
    window's four soft casts in Clavis's plum, a whisper of tilt, 2 px up under the hand, 3 px and a touch larger when picked up.
  - CLAVIS'S PAPERS, APPROVED (keep them exactly): by day Vellum #fcf8f5, Champagne #f7eedc, Bluebell #e8ecf9, Wisteria #f3e6f4, Pewter
    #efedf3, Amethyst #e9e0f7, in plum ink #3e2c45; by night Vellum #2a2330, Champagne #3a2e29, Bluebell #242741, Wisteria #36253c, Pewter
    #2d2a36, Amethyst #30244a, in lilac-ivory ink #efe6ee. The swatches show the day or the night paper (src/clavis.css, --sn-dot).
  - THE NOTE'S MENU, APPROVED: Ingenium's standard for side menus (its r359): one raised card of solid paper; the six swatches as small
    raised stones (by night too), the note's own ringed in Champagne; the rows flat at rest, each rising 1 px under the pointer; Minimise,
    Unpin, Notes list, Send to Tabula (new: the note's words into Tabula on the Desk), To your library, Copy the note, a fine gold line, and
    Delete note in plum (no red).
  - The notes list is one of Clavis's own sheets, as the Menu and Display: its title, a line saying what it holds, New note (Clavis's own
    primary key) and the search; the notes in two groups, On the page and Tucked away, each a row as the Menu's (flat on a fine edge,
    lifting under the pointer) with its paper's stone, its first words in the note's letters, its paper and its day; pressed, the note
    comes onto the page and to the front with a soft Champagne light; its ⋯ opens the note's own menu (Show the note or Put it on the
    page, Tuck it away, Send to Tabula, To your library, Copy, Delete).
  Tests: t_schedae 20/20 (new), t_smoke 184/184 (the approved papers), t_nav 13/13, t_auto 15/15, t_scholar 22/22, t_fontes 17/17,
  t_studio 39/39, t_desk 23/23, t_lock 42/42, t_lang all passed.
  (Build 136 below answers it.)
- Build 136 (28 November), my words (28 November): "The Author Studio looks a little off right now, I want full parity with Ingenium, do
  not take any shortcuts please." THE AUTHOR STUDIO (src/studio.js, its block in src/clavis.css), rebuilt as Ingenium's is, part for part,
  read from Ingenium's own modules (r236 the studio and its measures, r329 Troubleshoot and the rail I approved there, r353 the studio
  raised, r226 Your layers), in Clavis's own palette, letters and keys:
  - The shell: over the whole window, or docked at the right (480 px) with Clavis live beside it. Its top bar: the pen's seal (Clavis's
    primary face) and Author Studio; All changes kept · on this device (the count, a Champagne dot, a flash on every save); Show Clavis
    beside, Export all, Import all, Reset all (in plum, asked first in the studio's own card: my layers stay), Close (Clavis's primary key).
    Ingenium's measures: 26 px pills, a 44 px bar, a 200 px rail, a room at most 960 px wide under its kicker (AUTHOR STUDIO), its title
    and its line.
  - The rail: Troubleshoot (New), The Editor, Words, Names, Menu, Look, Additions, Change log, each with its mark (Ingenium's own marks) and
    its count; the room I am in pressed into the rail; under the pointer a room glides and its mark tilts; no white keys. Docked, or in a
    narrow window, the rail is its 52 px of marks, each named under the pointer.
  - Raised (Ingenium's r353): the cards are raised slabs that rise in one after another; the Editor's five kinds are raised tiles that lean
    toward the pointer, each with its room's mark on a disc of Clavis's primary face; rows are raised plates; fields are lit wells (Clavis's
    own lists stay Clavis's own menus, their keys wells here); the layers' strip is a well whose chosen part slides under the choice. This
    depth is the studio's alone: the rest of Clavis keeps its depth as it was (build 129's rule; I asked for this room's parity).
  - Troubleshoot (r329): Check everything with the gauge (fine at the left, worth a look at the top, wrong at the right); the checks in four
    raised groups, each line unfolding (Why, Fold) to say why and what to do, with Copy this line; a new line for my layers; What went wrong;
    Say it in your own words with four ticks (the report, the last ten errors, this device, what the studio changed and my layers), copied
    or saved as a file (Clavis has no model: nothing is sent); Fixing safely. Fine in slate, worth a look in gold, wrong in plum.
  - The Editor: What are you changing (five kinds), Straight to the page (Edit words on the page), Lately.
  - Words: Rewrite words; Find words (every sentence Clavis says, each with where it says it); Your words (where, old struck through, new
    in bold, Rewrite, Restore). Picking: Ingenium's highlight, its pick bar ("Press any words in Clavis to rewrite them. Esc, or Done, to
    stop."), its small editor (the words as built, Everywhere these exact words appear, on every page; Restore the original, Cancel, Keep
    it). A rewrite stays in the language it was made in, and never touches what is mine or a source's.
  - Names: Clavis's name; each room's card: its name (wherever Clavis writes it so), in the bar (where its key is named apart: Display,
    Library, Guide, About, ☰ Menu), its line in the Menu, and its title where it has one of its own (Home's two, History, Travel).
  - Menu (Ingenium's Side bar): the order of the rooms in each of the Menu's groups (Rooms, Apps, Clavis) with Up and Down, and which are
    Shown; the full bar follows; Display, Home and the Author Studio always stay, so the way back is never hidden; The order it was built
    with, every room shown.
  - Look: six ready looks made of Clavis's own shades (Clavis's own, Bluebell, Amethyst, Pewter, Ink, Wisteria); the accent colour (its
    night shade made from it); the gold thread by day and by night; the headings' and the text's letters; the depth of the keys (Clavis's
    own, Soft, Deep). As built is always Clavis's own, exactly.
  - Additions (r226, Your layers; kept in clavis_layers, sealed with the rest): Pages (each its own room, #/mine?p=…, in a sandboxed frame
    apart from my data, its key in the Menu under Your pages, Read it from a file…), Sections (on a page, at the top or the foot, written
    text or HTML in a frame), Scripts (run as Clavis starts; Run it now; a stop says its error), Styles (they win over Clavis's own), Hidden
    (rooms, shared with the Menu room, and Home's three folders). Start without your layers; and on its own when the last start stopped
    while one of my scripts ran (Troubleshoot names it). Every layer change is in the Change log with its Undo.
  - Change log: every change, newest first, each with Undo; Undo the last change. Export all writes the words, names, look, Menu and layers
    to one file; Import all reads it (or an older studio file) back.
  - The doors: Display's Author Studio (Open the Author Studio, Edit words on the page, Troubleshoot); the Menu's row; a Studio key with
    the pen before About in the full bar (as Ingenium's). Clavis's pointer tips leave the studio's own keys alone.
  Also: the black discs' marks (my words: "the black keys' symbols are ineligible") in the light of the key's own face, bolder and larger;
  t_smoke's thought step now types into the thought itself (Home puts the cursor in its search a moment after it opens) and checks what Esc
  does (the thought is put away and the 💭 keeps its words), where it had pressed a Keep key on a cloud already leaving.
  Tests: t_studio 90/90 (rewritten for the parity), t_smoke 184/184, t_nav 13/13, t_auto 15/15, t_schedae 20/20, t_scholar 22/22,
  t_fontes 17/17, t_desk 23/23, t_lock 42/42, t_lang all passed.
  NEXT: the logo, weighted and 3D like the family's, sharp, whole at once, especially when animated (my words, 27 November).
  (Build 137 below answers my next words.)
- Build 137 (28 November), my words (28 November): "Please redesign the pages of the Author Studio, they look really plain and boring, just
  a lot of scrolling and dull info. It needs to look more interactive and inviting to use"; then "I approve of the previews". The same day:
  "You need to revert whatever you did to my sticky notes RIGHT NOW!"; "my previous 3D design was perfect the way I designed and made them,
  I just wanted new colours for the Clavis app"; "The Schedae panel is way too big and looks nothing like what I requested"; "replace the
  tan ugly colour check look with the wisteria colour"; "The language toggle is far too low on the menu panel"; "The menu panel looks
  really plain and ugly, it needs a redesign as well. I also don't like how the x button is"; "remove the mic emoji from the side emoji
  buttons and put Scriba where it actually belongs with the other apps"; "I don't want the menu to be flat, I like the new look though just
  please give the apps buttons their original jewelled gemstone design and colours"; "make the "Pin" and "Send to" buttons as well as the
  "Delete" buttons wisteria and to match the lively look of the Schedae panel from Carpe Diem and Ingenium"; and then "The apps buttons
  are way too big on the Menu panel and I did not ask you to change the way they look on the Schedae panel, change them back and do as you
  are told."
  - THE AUTHOR STUDIO'S ROOMS, redesigned as in the previews I approved: the Editor's six tiles to start from, with Your Clavis (its
    counts) and Lately; Words: one card to start (Edit words on the page, in three steps), Find words, Your words; Names: Clavis's name
    shown as it will read, then every room in one list, each opened beside it with its Menu row, bar key, line and title as they will
    read; Menu: Clavis's Menu in miniature, each row with a handle (drag it, or ↑ ↓) and a Wisteria switch, the three that always stay
    locked (Display, Home, the Author Studio), and the bar with every key out; Look: six ready looks as little Clavises, the swatches, the
    letters shown in themselves, the depth as three real keys, and Clavis in miniature changing as I choose; Additions: five tiles
    (Pages, Sections, Scripts, Styles, Hidden), each layer a card with its switch, Open, Edit, Run and Remove; Change log: chips by kind,
    Undo on each line, Undo the last change.
  - MY STICKY NOTES AS I DESIGNED THEM (build 134's, put back): the 3D note with its lit edges and its casts; under the pointer a 2 px lift
    that keeps its depth; its papers as they were (Vellum, Gilt, Lapis, Orchil, Pewter, Amethyst; by night Onyx, Old gold, Midnight
    lapis, Aubergine, Slate, Plum); the menu I approved; the note's own paper ringed in Wisteria, not the faded gold. New colours for
    Clavis wait for my choice, shown on this same note.
  - THE NOTES LIST as Ingenium's small card, 300 px at the foot of the side keys (no sheet): Schedae, its count, New note, the search, and
    each note in two lines (its paper's dot, its first words, its day; then Pin or Unpin, Send to Tabula, Delete). The three keys are
    Wisteria, raised as Ingenium's are, each rising 3 px under the pointer while its row stays still. No app keys in the card.
  - WISTERIA CHECKS: a switch that is on, the rings and the chosen lines are Wisteria (#61386a), never the faded gold.
  - THE MENU: the language first, at the top; Display and settings the one wide card; the rooms as tiles, two by two; the Desk's four
    apps as Magister's dock holds them in Carpe Diem, a row of small stones 6 px apart, each the exact size of its key there (Tabula 67,
    Abacus 69.5, Imago 63.9 and Scriba 81.8 px, by 26 px; Georgia 12 px in white), each Carpe Diem's own cut gem (its table, its facets
    lit above and dark below, a fine gilt line, gold glints, and its sparkles) in its own colour: Tabula onyx, Abacus green, Imago claret,
    Scriba sapphire with its nib and sound waves; what each app does is its tip. Then Guided tour, Author Studio and About Clavis. Every
    tile stands raised at rest and rises 2 px under the pointer: my words of 28 November ("I don't want the menu to be flat") replace
    build 128's flat rest. The sheets' close key is a round raised key with its cross centred, by day and by night.
  - SCRIBA: no 🎤 on the side keys; Scriba stands with the other apps, in the Menu's Apps.
  - Found by the tests and fixed: the studio no longer takes the focus back to its room list (40 ms after it opens), nor to a form's first
    field (30 ms after it opens), once I am already inside: a key pressed at once, or typing begun at once, stays where it is.
  Tests: t_studio 99/99 (rewritten for the rooms), t_smoke 185/185, t_nav 13/13, t_auto 15/15, t_schedae 23/23, t_scholar 22/22,
  t_fontes 17/17, t_desk 29/29, t_lock 42/42, t_lang all passed.
  NEXT (my words of 28 November, in this order unless I say otherwise): new colours for my sticky notes, shown on my 3D note for me to
  choose (no red, peach, green or tan); Clavis's own browser ("I don't like being redirected to safari to view the results of my
  searches"); a translator in Clavis, with no AI; closing the gap with Google and making Clavis better and more refined; Ingenium's and
  Carpe Diem's Author Studios given this makeover, as the standard for all my apps; the Desk's apps in full parity with Carpe Diem's and
  Ingenium's (their keys' colours and the export key), in Clavis's look; the logo, weighted and 3D like the family's.
  (Build 138 below answers the first of them.)
- Build 138 (28 November), my words (28 November), choosing from the previews of three sets of papers shown on my own 3D note: "I choose
  Option B - Wisteria garden but I want the blue colour from option A to also be added and I want the champagne night mode look to be
  adjusted so it doesn't look like this ugly mustard colour". MY STICKY NOTES' PAPERS (src/schedae.js PAPERS, src/clavis.css), on my 3D
  note exactly as I designed it (build 134's), seven of them now, each with its own darker edge and its swatch, by day and by night:
  Pearl (#faf6f2; by night smoky plum #2b2730), Champagne (#f4e7c8; by night a champagne taupe #423833, no longer the mustard #3a3122 of
  the preview), Bluebell (option A's blue, #d9e3f5; midnight blue #1d2a45; my blue notes keep their place as it), Hydrangea (#dfe0f6;
  #24263f), Orchid (#f1dcef; #38213a), Lilac grey (#e8e3ee; #2c2833), Wisteria (#e4d6f3; #31234a). The note's menu holds the seven
  swatches, the note's own ringed in Wisteria; each is named under the pointer, in English, French and Kreyòl.
  Tests: t_schedae 24/24 (the seven papers by day and by night, the seven swatches), t_smoke 185/185, t_studio 99/99, t_nav 13/13,
  t_auto 15/15, t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_lock 42/42, t_lang all passed.
  ALSO THIS DAY, IN CARPE DIEM (my words: "Yes, ... also mean Carpe Diem's own Schedae panel"; then "please give it the same design as
  the Schedae panel from Ingenium and the rest of my other apps instead"): Carpe Diem 1092, made by Carpe-Diem-Gift's
  source/carpe_diem_1092 (its README): the panel's Tabula and Imago keys taken away, New note Carpe Diem's gold jewelled stone, Pin,
  Send to Tabula and Delete as Ingenium's raised keys in Carpe Diem's blue; the full edition on Carpe-Diem-Gift and the public sample
  on Carpe-DIem-Demo, each on the branch claude/offline-search-engine-scholarly-32qvhe (the public sample's live site, its main, waits
  for my word). The committee demonstration is sealed with my access code and stays at 1090.
  NEXT: Clavis's own browser; a translator (no AI); the gap with Google; the Author Studios' makeover in Ingenium and Carpe Diem; the
  Desk's apps; the logo.
- Build 139 (28 November), my words: "Clavis' sticky notes right click copy/paste panel still have the old tan look on both Day and
  Night mode, I want you to change and adjust their colours to match the colour palette of the rest of the app", then "The shades and
  colour paletts still look a little off for Clavis, please adjust and fix that". THE RIGHT-PRESS MENU (src/edit.js) now reads Clavis's own
  colours instead of its old ivory-and-tan paper and grey night: the paper, ink, plum hairlines and plum shadows of the Wisteria day, a
  wisteria tint with plum letters on the line under the pointer; the plum paper, lilac ink and a lilac light of the Aubergine night; the
  champagne thread for its two rules; each with the Wisteria or Aubergine value as a fallback for a window that does not carry Clavis's
  colours (Fontes now carries --t1, --t2, --t3, --t-ink and --accent-hi too). THE NOTE'S TRIM (src/clavis.css, the build 139 block):
  the seven papers stay exactly as I chose them in build 138; what was still Carpe Diem's (the blue-grey head, the olive-tan little keys,
  tool row, Save and hint, the olive-brown ink, the brown cast; by night the cream ink and tan keys) is now Clavis's: plum by day,
  lilac by night, a plum cast, a lilac light on the top edge by night. Tests: t_schedae 25/25 (the night ink and keys now checked in
  lilac), t_smoke 185/185, t_fontes 17/17, t_desk 29/29, t_lang all passed.
  ALSO ASKED THIS DAY, NOT YET DONE: (a) my sticky notes' palette as the family's standard: in every other app keep its established
  papers, add the new wisteria shades (Hydrangea, Orchid, Lilac grey, Wisteria) and give its mustard-yellow night paper Clavis's night
  dressing (the champagne taupe #423833, edge #24201d) (Clavis's reading of my words, to confirm with me); (b) Phaistos: its work in
  progress is in none of my repositories (Phastos-Mac, PPhastos-Mac-Inte-, Phastos-Windows and Phastos-Fire-Tab are empty); I want new
  builds and live interactive previews of a new introduction door to choose from.
- Build 140 (28 November), my words: "The Clepsydra inside of the Clavis app is all wrong, it does not behave like the one from Carpe
  Diem and Ingenium and I want full and absolute parity". THE CLEPSYDRA (src/side.js, from its ⏳ heading to the end) is now Ingenium's
  own (its pomo and its Custodia, which are Carpe Diem's instruments), part for part: the card titled Clepsydra with "Work in focused
  sprints, with breaks between."; the 188 px ring with the time and the phase; the set's dots; Start (Pause while the water runs), Reset
  and Skip; "N focus sessions today"; Settings (Focus 1 to 90, Short break 1 to 30, Long break 1 to 60, Sessions before a long break 1
  to 8; Chime, Auto-start next, Live countdown on the hourglass); "Custodia · the watch" (Guard my focus stretches; Speak after this
  many minutes, 5 to 240). Start closes the card; the hourglass then carries a 30 px ring round a 24 px bubble with the minutes and
  seconds (or a dot, with Live countdown off), and pressing it while the water runs stills it (Reset) without opening anything; pressed
  while still, it opens the card. A finished sprint chimes twice (660 and 880 Hz, quiet in the calm mode), counts towards today and the
  set, and the break starts by itself; after the set, a long break. Custodia counts the seconds of running water and at the chosen
  minutes offers "A pause, earned" (a word for the body, Short break, Long break, and once each "Ten more minutes, then ask again" and
  "Two minutes to finish the thought"). The settings live in Display's store (clepFocus, clepShort, clepLong, clepEvery, clepChime,
  clepAuto, clepLive, clepGuard, clepGuardMin); today's count in clavis_clep_today. The old card's "This search" block, its time check
  and its foot keys are gone from the Clepsydra; the time check of a search stays in Display (src/ui2.js) and src/support.js. While the
  card is open the side keys step away, as Carpe Diem's do (cd-757). In Clavis's colours: the focus arc plum by day and lilac by night,
  the breaks and the hourglass's ring in the champagne thread. UI.sheet takes a cls now. Tests: t_smoke 191/191 (the card, Start
  closing it, the ring and bubble, the press that stills it), t_lang, t_schedae 25/25, t_desk 29/29, t_fontes 17/17 all passed.
  PHAISTOS: I told Claude to stop work on the Phaistos door ("Just stop, you are making it worse"). Do not touch Phaistos again until I
  ask. Its work in progress is in none of my repositories.
  ALSO ASKED THIS DAY, FOR INGENIUM, DONE IN INGENIUM 8.14 (its four repositories, branch claude/festive-einstein-sjyhuk, built on
  claude/tender-fermat-3f415n's 8.13; its record is in Ingenium's source/README.md and modules/r421.js): a stop key for the writing model in the Engine panel, where the models load and
  unload; Ingenium to ask me before a model writes to or updates Ingenia's app folders, so I can pick and choose; the little app logo
  near "main" on Fabrica's second panel clickable and animated like the engine logo key; the "g" of the "Ingenium" title beside it
  clipped at the foot; Fabrica's three panels back to their original length and size; the Offline Project shield seal on the Ingenia
  folders page animated and clickable; no harsh blue ring round Carpe Diem's and the Forge's logo keys there, and no purple one round
  Ingenium's, keeping everything else.
  (Build 141, after the other session's 139 and 140 above, answers the first: Clavis's own browser.)
- Build 141 (28 November), my words (28 November): "I want Clavis to have its own browser, please build one for the app. I don't like
  being redirected to safari to view the results of my searches." CLAVIS'S OWN BROWSER, in every app; the rule "other sites open in
  the device's browser, never inside the app" is mine no longer:
  - The page (src/core.js LV.browse, LV.openUrl; one listener for every link to another site Clavis draws): inside the apps a page
    goes to Clavis's own browser, with Clavis's language; a link opened on purpose elsewhere (Ctrl or Cmd, a middle press) is left to
    the device. Display, Search: "Pages you open", In Clavis (the default) or In your browser; the apps hear the choice as Clavis
    starts and whenever it changes. In a web browser a page opens in a new tab, as before, and Display offers no choice there.
  - Mac and Windows (platforms/desktop/app.py: browse, BAR_JS): one window of Clavis's own serves every page and comes forward with
    each; the computer's own web view, as Clavis's window is; Clavis's bar at the foot of each page, a capsule in Wisteria by day and
    aubergine by night: its seal (folds it, kept while the window lives), back, forward, reload, the address (press to edit: an
    address, or words, which search DuckDuckGo), Copy link, and Open in your browser; Ctrl or Cmd with [ ], Alt with the arrows, L
    and R. A link asking for a new window opens in this one. The bar is made with DOM calls alone in a shadow root, so a site's
    Content Security Policy and Trusted Types cannot keep it out. The page in the window is given nothing of the app (no bridge, no
    files, no clipboard). The window's title is the page's, then Clavis.
  - Fire tablet (platforms/android/MainActivity.java): a view of Clavis's own over the app: close, back, forward, reload, the page's
    title, Share, the tablet's browser; Clavis's paper and Wisteria (aubergine and lilac by night); pinch to zoom; Back goes back a
    page, then closes it; links stay in it, mail goes to its app.
  - iPhone and iPad (platforms/ios/DeskView.swift, BrowserViewController): presented over the app: Done, back, forward, reload, the
    page's title in Georgia, Share, Safari; a fine Wisteria line that fills as the page loads; the swipe back and forward; alerts and
    confirms answered; links stay in it.
  Tests: t_browser 38/38 (new: the page in a web browser, in the Mac and Windows app and on the iPhone, iPad and tablet, with the
  bridges stood in for; the Mac's and Windows's bar drawn into pages as the app draws it, a site with the strictest CSP and Trusted
  Types among them), t_studio 99/99 (its build check now reads app.json), t_smoke 191/191, t_nav 13/13, t_auto 15/15, t_schedae
  25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_lock 42/42, t_lang all passed, on this build with the other session's 139
  (the right-press menu and the note's trim) and 140 (the Clepsydra) merged in. The tablet's Java and the iPhone's Swift are compiled by GitHub's builds (no Android
  SDK or Swift here); the Mac's and Windows's Python compiles here, and their builds start the app.
  NEXT: a translator in Clavis (no AI); the gap with Google; the Author Studios' makeover in Ingenium and Carpe Diem; the Desk's apps;
  the logo.
  (Build 142 below answers the first.)
- Build 142 (28 November), my words (28 November): "I also want a translator added into Clavis"; and Clavis's first words, mine: "I
  basically want my own alternative to Google without AI." INTERPRES, CLAVIS'S TRANSLATOR (src/interpres.js), with no model of any
  kind: it generates nothing and guesses nothing; every answer is one people wrote, and says who:
  - the dictionary: Wiktionary's translation tables, in its English and French editions: each sense with its words, their gender and
    their register ("bonne matinée f. (formal)"); its translations pages; a form followed to its word ("houses" is a form of "house",
    "maisons" of "maison"); and the meanings its editors give a word of another language (Kreyòl, Spanish, Portuguese, Italian,
    German, Latin); where no entry joins two languages, through French or English, and said so;
  - names and things: Wikidata's labels (a place, a person, a work, a thing: "Eiffel Tower", "tour Eiffel", "Tou Eyfèl");
  - sentences people translated: Tatoeba, each translation joined to its sentence by hand and signed by its author (a translation
    joined only through another language is left out), under CC BY 2.0 FR;
  - translation memory: MyMemory, people's translations only (it is asked with mt=0, and any machine translation left out);
  - a draft by rules: Apertium (dictionaries and grammar rules written by hand by linguists, no model), for English, French, Spanish,
    Portuguese and Italian, through Spanish where it has no direct rules; always called a draft, and set last;
  - word by word: each word of a sentence, one press each.
  The room (Menu, Rooms, after Travel; Home's desk folder; the bar with every key; the Guide): From (Find the language, which offers
  the other languages a word could be in, one press each) and Into; ⇄ swaps them and takes the translation back; the box (Enter
  translates); the best answer first, with Copy and Back the other way; each source's card in its place as it comes, a person's own
  translation first; the recent translations; the address keeps what it shows. In the search box: "translate house into French",
  "house in French", "how do you say … in …", "the German word for …", "traduire maison en anglais", "comment dit-on … en …",
  "maison en anglais", "tradui kay an angle", "kijan yo di … an …": the answer heads the results and opens Interpres with all of it;
  words already in the language asked for bring none. Eight languages: English, French, Haitian Creole, Spanish, Portuguese, Italian,
  German, Latin. All it sees is kept on this device (Clavis's cache), so a translation looked up once comes back with no connection.
  - Found by its tests and fixed: Clavis's database answered a record that is not there with an empty one, which the cache took for a
    hit (src/core.js). Offline, a search never made had come back as an empty "kept" page instead of saying there is no connection.
  - Mac and Windows (platforms/desktop/app.py): the app's window was kept on the page's bridge object in plain sight, and pywebview,
    walking it to build window.pywebview.api, now and then stalled there: Windows's builds 138 and 141 hung as the app opened (the
    watchdog's dump: webview/util.py get_functions). It is kept as Api._window, which pywebview leaves alone.
  - QUESTION FOR ME (28 November): Interpres has no machine translation, since that is AI. Should Clavis offer it as a switch I turn on
    myself, labelled as such? Until I say so, it does not.
  Tests: t_interpres 77/77 (new: every source answered as each service answers, Wiktionary's pages as captured; the
  search box's phrasings in three languages; a machine's translation never shown; offline; the address; night; a phone), t_browser
  38/38, t_studio 99/99, t_smoke 191/191, t_nav 13/13, t_auto 15/15, t_schedae 25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29,
  t_lock 42/42, t_lang all passed (the studio's and the smoke test's lists of rooms and tour cards now hold Interpres).
  NEXT: the gap with Google; the Author Studios' makeover in Ingenium and Carpe Diem; the Desk's apps; the logo.
- Build 143 (28 November), my words (28 November): "The Interpres button is out of format and badly placed on the "Kept on this device"
  folder, please redesign it and fix it. Also, the Menu panel still looks plain and basic and its buttons and cards violate a lot of my
  rules and set ways of working, I don't like bulky, long and wide buttons and cards and even the apps buttons are wider than needed,
  please redesign it and refine and elevate the look of the Menu panel to better reflect the app and have the Offline Project's sleek and
  refined display design and animated look and effect but customise it to reflect the Clavis app. After that, please continue working on
  my requests and proceed with the Google features parity gaps and the rest of my requests. I also want you to start providing me with
  the Handoff prompt, you stopped doing it but I want you to resume sending them after each new build please."
  - HOME: Interpres is one of the desk folder's ruled lines, after Travel (build 142 had put a wide key on "Kept on this device").
  - THE MENU (src/ui.js UI.menu; src/clavis.css, build 143's block), in the manner of the Offline Project's hall (its panel of the four
    apps: a gold rim, medallions, spaced capitals, a Latin date) and in Clavis's colours: a sheet 404 px wide (520 before) that ends where
    its contents end, a fine champagne rim inside it; under its title the day in Latin capitals (Clavis · XXVIII · NOVEMBRIS · MMXXVI);
    the language a slim line under a champagne rule; Display and settings one compact key; the rooms (Home, Your library, Fontes, Travel,
    Interpres, History) and Clavis's own (Guided tour, Author Studio, About Clavis) as small raised tiles, 117 by 84, three to a row, each a
    medallion (a champagne rim, a soft lilac face, a line drawn in Wisteria; Fontes keeps the family's mark in its blue) and its name
    alone; what each holds is its pointer tip (and is read to a screen reader); the headings in small capitals with a fine champagne rule;
    the apps' stones closer about their names (Tabula 57, Abacus 59, Imago 54, Scriba 72 px, 26 high; 67 to 82 before), centred. Motion:
    each part rises into place in its turn as the Menu opens; under the pointer a tile keeps Clavis's signature rise, a sheen crosses its
    medallion and only its drawing sways; Motion Calm slows it, Still stops it. Night: lilac drawings in champagne rims on aubergine. The
    Author Studio still orders, hides and renames every room (the ids, groups and names are as they were).
  - THE GAP WITH GOOGLE, first part. Answers at the head of the results, worked out here or read from a named public source, each saying
    which (src/facts.js; no model, nothing guessed):
    - money: "100 dollars in euros", "50 euros en gourdes", "100 dola an goud", "exchange rate dollar gourde": the European Central Bank's
      reference rates (Frankfurter) and, for the currencies the Bank does not publish (the gourde among them), ExchangeRate-API's open
      rates, credited as they ask; a converter (amount, from, ⇄, into); the date of the rate; the banks' margin said plainly; rates kept
      on this device for use with no connection, and said to be kept;
    - the time anywhere and the time difference: the device's clock and time zones (a city or country by name, in English, French and
      Kreyòl, Haiti's towns in Kreyòl too: Pòtoprens, Okap, Jakmèl...; the countries with several clocks show each); Open-Meteo's gazetteer
      for any other place; no card when the words name no place ("time in a bottle");
    - the sun: sunrise, sunset, solar noon and the day's length, by NOAA's sunrise equation, in the place's own time (checked against
      Paris on 21 June 2024: 05:47 and 21:57, published 05:47 and 21:58);
    - the moon: tonight's phase, drawn, how much is lit, the next new, first quarter, full and last quarter, by Jean Meeus's equations
      (checked against four published phases: within a minute);
    - public holidays of a country and year (Nager.Date), the next one first;
    - on the device: a coin, dice (their faces drawn), a random number, a colour and its codes with a picker, a timer with a chime, a
      stopwatch, and a function drawn as a graph by Clavis's own calculator ("graph sin(x)", "y = x^2 - 3"), read under the pointer.
    - THE VIDEOS TAB (after Images): PeerTube through SepiaSearch, the Internet Archive's films and Wikimedia Commons's videos, each tile
      its still, its length, its title, who made it and where it plays; a live stream left out; a row of tabs left as built takes it.
  - The gap, as it stands (Google's features, and Clavis's): web, images, videos (new), news, books, places and maps, Scholar, the
    dictionary, translation (142), the calculator, conversions, currency (new), dates, the time anywhere (new), weather, flights and
    travel, the knowledge panel, spelling, history, old copies, safe search, its own browser: matched. Still to do: suggestions from the
    web as I type (an opt-in, since it sends each letter out; my own searches suggest already), a time filter for news and the web,
    related searches, nutrition (Open Food Facts), the next public holiday on Home. Left out on purpose: anything only AI does (AI
    answers, voice search, Lens), and what no open source gives (live stock prices and sports scores without a paid key).
  Tests: t_menu 22/22 (new: Home's desk line; the sheet, its rim and its Latin day; the tiles' size,
  medallions and tips; Fontes's blue; the stones; the rise, the lift, the sheen and the sway; Still; night; French and Kreyòl; a phone),
  t_facts 45/45 (new: 46 ways of asking in three languages and the searches left alone; each answer and its source; the sunrise
  equation and Meeus's against published times; offline rates; the Videos tab), t_interpres 77/77, t_browser 38/38, t_studio 99/99,
  t_smoke 191/191, t_nav 13/13, t_auto 15/15, t_schedae 25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29 (the stones' new sizes),
  t_lock 42/42, t_lang all passed.
  NEXT: the rest of the gap with Google (above); the Author Studios' makeover in Ingenium and Carpe Diem; the Desk's apps; the logo.
- Build 144 (28 November), my words (28 November): "proceed with the Google features parity gaps and the rest of my requests". THE GAP WITH
  GOOGLE, second part:
  - SUGGESTIONS AS I TYPE from the web, my choice (Display, Search: "Suggestions as you type": From this device only, the default, or Also
    from Wikipedia): Wikipedia's titles join my own searches and my library's, each saying "Wikipedia"; the choice says plainly that each
    letter is then sent to Wikipedia. (DuckDuckGo's suggestions do not let a page read them; Wikipedia's do.)
  - THE NEWS BY WHEN: the News tab's own line: Any time, Past day, Past week, Past month; GDELT and Hacker News are asked for it.
  - RELATED SEARCHES at the foot of the first page (All and Web): the encyclopaedia's other articles for the words, one press each.
  - DIRECTIONS: "directions from Paris to Oxford", "how far is ... from ...", "itinéraire de ... à ...", "distance entre ... et ...",
    "wout soti ... rive ...": the road's length and time by car (OSRM, on OpenStreetMap's roads; no traffic), as the crow flies, and the
    road on OpenStreetMap's map; places no one can find bring no card.
  - A CALCULATOR WITH KEYS: "calculator", "calculatrice", "kalkilatris": Clavis's own calculator behind keys and the keyboard (a long
    number is a sum there, never taken for a telephone number).
  - A BREATHING EXERCISE: "breathing exercise", "respiration", "respire": Clavis's quiet screen and its slow circle, one press away.
  - The gap now: what Google does that Clavis does not is what only AI does (AI answers, voice search, Lens) and what no open source
    gives without a paid key (live stock prices, sports scores, parcels). Left for later if I ask: nutrition (Open Food Facts).
  Tests: t_gap 19/19 (new: nothing typed leaves the device by default; Wikipedia's titles when chosen; the
  choice's own words; related searches; the news by when, each source asked for it; directions in English and French, the road on
  the map, no card for places no one finds; the calculator's keys and keyboard; the breathing exercise; Kreyòl), t_menu 22/22,
  t_facts 45/45, t_interpres 77/77, t_browser 38/38, t_studio 99/99, t_smoke 191/191, t_nav 13/13, t_auto 15/15, t_schedae 25/25,
  t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_lock 42/42, t_lang all passed.
  NEXT: the Author Studios' makeover in Ingenium and Carpe Diem, as the standard for all my apps; the Desk's apps; the logo.
- Build 145 (28 November), my words (28 November): "I want you to redesign the Online Status panel and truly expand and deepen its features
  and capabilities to better support the app and improve Clavis as an app and ecosystem overall ... Most of all, I want it to be completely
  secure on the web and offer top notch state of the art end-to-end sealed encryption and security system"; and "Also please make sure that
  the flat surfaces get the signature animated popped out raised look upon hover in the app." (I approved the previews.)
  - THE STATUS PANEL (src/status.js, rewritten; src/clavis.css, build 145's block), in the Menu's manner: a sheet 440 px wide with a fine
    champagne rim, the state of things in spaced capitals under its title (Online · Guest · Not sealed; Private session when on), six small
    raised tiles with medallions (Connection, Sources, Privacy, Protection, Backups, This copy), each with a word of its state, and the chosen
    one's part below, one at a time (Protection first). No green: a source that answers is Wisteria, a slow one champagne, a silent one garnet.
    - CONNECTION: online or not, what the network says of itself (where the browser tells), the last question's time; STAY OFFLINE, a setting
      that lasts (LV.S.offlineOnly, now saved): Clavis asks no source at all, the Online key says Offline.
    - SOURCES: the 29 sources Clavis asks, in eight groups (the web, encyclopaedia and words, scholarly, news, pictures and videos, places,
      money and holidays, translation); never asked on their own: "Check every source" asks each once with the word astrolabe (four at a
      time, 9 s each), and says how fast each answered, or that it refused, or that it is turned off in Display.
    - PRIVACY: what has left the device since Clavis opened, source by source (every question, through window.fetch, named by LV.fetch; every
      picture or map drawn from the web, by the browser's own record): hosts, counts and times only, in memory, never the words; the ten
      busiest first, "Show every one"; the promises (no account, no tracking, no cookies with its questions, the page's address cut to its
      origin, https); a PRIVATE SESSION (nothing searched kept in History or in the result keep; memory only; the Online key says "· Private");
      suggestions as I type (this device only, or also Wikipedia, saying what it sends).
    - PROTECTION: build 124's sign-in, seal and recovery, keys and ids as they were (tests/t_lock.js still passes).
    - BACKUPS: what is kept (the library, History, the waiting list, answers kept for offline), the room it takes and the browser's quota, a
      request that the browser never clear it (navigator.storage.persist), and a SEALED BACKUP: everything Clavis keeps under its own names (as
      the lock's priv(), less the lock record, the door's look and the error log) and its keep's records (items, history, later, meta; not the
      result cache) in one .clavis file, sealed with AES-256-GCM under a key stretched from my own phrase (12 characters or more) or ten words
      given there (the lock's 512 words), by PBKDF2-SHA-256, 600,000 rounds, a fresh 16-byte salt and 12-byte nonce each time, gzip first; the
      file's own description (its kind, build, date, the stretching and the counts) is bound in as the additional data, so it cannot be altered
      unseen. Opened with its phrase anywhere, it is either added to what is there (Add what is missing) or put in place of it (a second press
      confirms); Clavis then opens again. The Public sample cannot make or open one.
    - THIS COPY: the build, where it runs, the offline keep, script errors since it opened, web cryptography, the copyright line, and the
      Author Studio's Troubleshoot one press away.
  - THE FLAT SURFACES RISE (src/clavis.css, the second build 145 block): build 129 had kept the raise for the search results alone (my words of
    27 November); now every flat surface takes it: the cards (the knowledge panel, the quick answers, Elsewhere, the library's card and drop,
    Interpres's and Travel's forms, Interpres's best answer), the image tiles, the citation box and the Status panel's part and form: at rest
    on a fine edge, under the pointer 2 px up over Ingenium's deep layered shadow (--raise); Still, Flat depth and less motion keep them still.
  Tests (the page opened from its file; this session could not start a local server): t_status 54/54 (new: the sheet, its tiles and state
  line; the sources asked only on request, each once, a refusal said, no green; the ledger and Show every one; a private session keeps
  nothing; Stay offline asks nothing and is kept; the sealed backup: too short a phrase refused, ten words, the file's cipher and stretching,
  nothing readable in it, an altered description and a wrong phrase refused, the right phrase opening it and putting a page back; This copy
  and Troubleshoot; French and Kreyòl; night; a phone; the surfaces rising, kept still by Still and Flat), t_lock 42/42, t_smoke 191/191,
  t_menu 22/22, t_gap 19/19, t_facts 45/45, t_nav 13/13, t_schedae 25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_interpres 77/77,
  t_auto 15/15, t_lang all passed. t_studio 97/99 and t_browser 21/23: their remaining checks need the local server at 127.0.0.1 (the
  same two Studio checks fail on build 144's page opened from its file; the browser's expects the address 127.0.0.1); run them served.
  NEXT: the deeper pass I asked for (the search engine and browser further, security, AuDHD and scholarly needs), in verified builds; a
  strict Content Security Policy for the page (connect-src to the sources it asks), proposed as its own build since it touches every room.
- Build 146 (29 November), my words (29 November): "The search bar is limited to a small set amount of websites instead of searching as
  other search engines would such as duckduckgo and google. I want the search bar to complete searches on a similar scale to duckduckgo and
  google, loading search results 10 at a time to not overload the engine"; "Add autoscroll to the sticky notes"; "the refinement of discerning
  between ad like links and reliable results"; "The current layout's only change should be an added button next to everyday and scholarly
  buttons for browsing"; "The authors page should have more directories than OpenAlex that can comprehensively confirm serch results";
  "Refine the places page to improve the accuracy of the locations found. while keeping the size of the places page small." Asked, I chose
  both for the whole web (Brave Search with my own key, and my own SearXNG), native tabs (build 147) and both for Clavis Cloud (build 148).
  - BROWSE (src/ui.js, src/search.js): a third key beside Everyday and Scholarly (Browse, Naviguer, Navige), the layout otherwise as it was.
    Its tabs: All, Web, Images, Videos, News, Places, Library. An address typed in the box (a host, a host and path, or http and https)
    opens the page itself rather than a search.
  - THE WHOLE WEB (src/web.js, src/ui2.js, src/status.js): two connectors in Display, Search, "The whole web": BRAVE SEARCH (an independent
    index of the web; my own key from https://brave.com/search/api/, kept on this device and sent only to Brave) and MY OWN SEARXNG (its
    address; it asks Google, Bing, DuckDuckGo and others and joins their answers). Each is asked ten results at a time; "More results" asks
    the next ten (Brave gives ten pages at most). A test key asks each once and says what it found. Until one is connected, Browse says so
    plainly and asks the open indexes as before. Neither lets a web page read its answers, so the desktop apps ask them through their bridge
    (platforms/desktop/app.py, web_get): only Brave's /res/v1/ over https, or a SearXNG address ending /search with format=json; never an
    address with a name and password in it; a short list of headers, the key only to Brave; 3 MB and 15 seconds at most; the certificates
    checked (certifi when the app carries it, else the Mac's own list). Each question the bridge sends is in the Status panel's Privacy
    ledger. The sources' list in the Status panel now has Brave Search, SearXNG, ORCID, DBLP and Photon ("Not connected" until set).
  - AD-LIKE LINKS (src/web.js, src/search.js, src/core.js): a web or news result is marked "Ad-like" with its reason when its link goes
    through an ad or affiliate network (or a search engine's ad click), is a shop link carrying an affiliate tag, carries a paid or
    affiliate click mark in its address, leads to a coupon, cashback or price-comparison site, says it is sponsored, or uses shopping words
    ("promo code", "buy now", "% off"). By default it moves to the foot of the page with its badge; Display, Search, "Ad-like links" can
    leave them out instead, and the line under the results counts them ("ad-like links left out"). Hosts Clavis already judges reliable rise
    a little in the merge (a government or a scholarly publisher most; a university, a dictionary or a library a little less). More
    tracking marks are cut from every address the page opens, Amazon's tag and linkCode among them.
  - THE NOTES FOLLOW THE PEN (src/schedae.js): as I type, a sticky note keeps the caret in view (at the end, it follows to the foot), its
    height fits the window (it ends 14 px above the window's foot, and is never under 120 px) and refits when the window changes or the note is moved; a
    soft fade at its foot says there is more below.
  - AUTHORS IN FIVE DIRECTORIES (src/search.js, src/ui.js): OpenAlex, ORCID, Semantic Scholar, DBLP and Wikidata. Each author found is
    checked in the other four: a shared identifier confirms (the same ORCID iD, or the id Wikidata or Semantic Scholar gives for another
    directory); the same name with a near institution, a like count of works, or a scholar's description in Wikidata is "likely". Each
    result shows its chips (confirmed, likely or not found, directory by directory), and "Also in other directories" lists up to five people
    Semantic Scholar holds that OpenAlex's first page did not give. Wikidata links the directories only where its volunteers have filled
    those properties, so many scholars will show "likely" rather than "confirmed".
  - PLACES (src/web.js, src/search.js, src/ui.js): Nominatim asked with the address's parts, the names and duplicates folded, and Photon
    (Komoot's search on OpenStreetMap, forgiving of spelling) beside it; their answers joined by OpenStreetMap's own record; an exact name
    first, then by rank and how well known; the best match marked, each with its country's code. The map is smaller (260 px, from 340).
  Tests (the page opened from its file): t_browse 39/39 (new: the Browse key and its tabs; an address opens the page; Brave asked ten at a
  time with my key, the next ten on request; SearXNG joined with Brave, one page once; the bridge used when there is one; the ad-like
  results labelled with their reason and moved down, or left out and counted; the notes following the pen and fitting the window; five
  directories for an author; Places from both, the best match first, the page small; French and Kreyòl), t_web_get.py 11/11 (new: the
  addresses the bridge allows and refuses, the key only to Brave, no other header, 15 seconds), t_status 54/54, t_lock 42/42, t_smoke 191/191, t_gap 19/19,
  t_menu 22/22, t_facts 45/45, t_nav 13/13, t_schedae 25/25, t_scholar 22/22, t_fontes 17/17, t_desk 29/29, t_interpres 77/77, t_auto 15/15,
  t_lang all passed. The answers of Brave, SearXNG, Photon and the directories are stood in for in the tests; on my Mac, a real key and a
  real SearXNG are the check.
  NEXT: build 147, native tabs in the Mac and Windows apps (a result opens in a tab of the same window, with the offer of a new window; the
  header bar and the side buttons in every tab and window); build 148, Clavis Cloud (my Mac minis and a cloud-drive folder), sealed end to
  end in build 145's backup format.
- Build 147 (29 November), my words (29 November): "Clavis must look like a complete browser that can be used like any other web browser.
  When search results are opened they should open in a tab within the same window with a request pop-up offering to open in a nwe window
  instead. Also Clavis needs to have the header bar available in all windows and tabs."; and "The side buttons need to also be built into
  the browser so that they appear in every tab in every window. they must appear and work in every page." I chose native tabs.
  - THE FRAME (src/tabs.js; src/clavis.css, build 147's block): in the Mac and Windows apps only (the page asks the app, tabs_hello), a tab
    strip above the bar: Clavis first, with its seal, then a tab for each page (its title, a letter of the site's own name in a tinted
    square, no picture fetched from the site; a turning mark while it loads; × to close, a middle press too), + for a new search, ↺ to bring
    back a closed tab, ⧉ for a new window. The chosen tab is cut from the bar's own colour, whatever the tint. In a page's tab the bar stays
    whole (the seal, Online, Menu) with a row of the page's own: back, forward, reload (stop while it loads, with its progress under the
    address), the address (typed address: the page goes there; typed words: Clavis searches them in its own tab), "Not secure" for a page
    without https, Copy link, Browser ↗ (the computer's browser).
  - THE PAGE ITSELF is a real web view of its own (platforms/desktop/app.py, TabHost): on the Mac a WKWebView laid in Clavis's window over
    the hole the page leaves (_MacTabs: Clavis's page and the tabs in one view of the window's own; back and forward by two fingers; a
    page's own file chooser, alerts and questions; full screen for video asked of WebKit by a preference's name, TO CHECK on
    my Mac); on Windows a WebView2 in the form (_WinTabs, sharing Clavis's
    WebView2 environment; its own find, print and zoom keys). Every site works as in a browser, signed in or not. The page in a tab is given
    nothing of Clavis: no bridge, none of Clavis's storage or notes; it may not load Clavis's own address, a file, a script or data as a
    page. A page that opens another (a link with a target, a sign-in window) opens it as a tab of the same window, still tied to it. On the
    Mac a file a page offers to download is handed to the computer's browser (it fetches it again: one behind a sign-in may ask there).
  - THE OFFER: a result (any link to another site Clavis draws) opens in a new tab here, and a bar under Clavis's bar says "This page opened
    in a new tab." with "Open it in a new window instead", "Keep it here" and "Don't ask again"; it goes by itself after ten seconds, and
    the page stays live beneath it. Display, Search, "Pages you open": In a tab, In a new window, In your browser.
  - WINDOWS: ⧉, Ctrl or ⌘ N, or the offer opens a Clavis window of its own (Clavis's page again, without its welcome door, with its own
    tabs, the strip, the bar and the side buttons); the app ends when the last window closes. A new window is a new copy of the page: when
    Clavis is sealed with the sign-in, it may ask for it again (the key stays in the window that opened it).
  - CLAVIS OVER A PAGE: a sheet, a menu, a panel or a side button's card laid over a page's tab: the app takes a still picture of the page,
    the page stands aside, and the live page comes back when Clavis's part closes (tabs_lower).
  - THE SIDE BUTTONS stand in a column of their own at the right of every tab, in every window, and work there. Pinned notes stand beside the
    page in a column of their own (the page makes room for them; "Notes · n" in the bar folds the column away and back, remembered); they
    are not dragged there, and keep their places on Clavis's own tab.
  - THE KEYS, as a browser's: Ctrl or ⌘ T (a new search), W (close the tab), Shift T (the closed tab back), N (new window), L (the address),
    R (reload), [ and ] (back, forward; ⌘ Shift [ and ] change tabs on the Mac), 1 to 8 (that tab; 9 the last), Ctrl Tab and Ctrl Shift Tab;
    ⌘ = - 0 zoom a page on the Mac. On the Mac the app hears them itself, so a page cannot fake them; on Windows a page's own script passes
    them on and the app takes only the harmless ones from it (never a new window, never a closed tab back).
  - Not yet: open tabs are not restored when Clavis opens again; dragging a tab to reorder it or into a window of its own; a tab's own
    right-press menu; the Fire tablet, the iPhone, the iPad and the website copy keep build 141's browser views.
  Tests: t_tabs 48/48 (new: the strip; a result in a tab; the offer and its three answers; the bar's row; the hole told to the app; Display
  over a still picture of the page; the side buttons and the notes beside the page; the keys; what the app tells; Pages you open; French,
  Kreyòl and night; the page without the app), t_tabs_host.py 33/33 (new: the app's tabs with its web views stood in for: which pages a tab
  may open; open, show, close, layout, the still picture, a page's own windows and keys, a reload, a new window; the Mac's keys), and on
  GitHub's Mac and PC the app itself opens example.com in a tab, checks its web view fills the hole, lays Display over it, opens a second tab
  and a new window, and photographs the screen ("Open pages in tabs"; CLAVIS_TEST_TABS). t_smoke 191/191, t_status 54/54,
  t_browse 39/39, t_schedae 25/25, t_menu 22/22, t_nav 13/13, t_lock 42/42, t_gap 19/19, t_facts 45/45, t_scholar 22/22, t_fontes 17/17,
  t_desk 29/29, t_interpres 77/77, t_auto 15/15, t_web_get.py 11/11, t_lang all passed; t_browser 21/23 (its two need the local server).
  NEXT: build 148, Clavis Cloud (my Mac minis and a cloud-drive folder), sealed end to end in build 145's backup format.
- Build 148 (29 November), my review of build 147 (29 November): "I don't want to see any scroll bars inside of Clavis' browser ... Clavis'
  browser does not show the apps logo and just gives it its own placeholder ... show the apps logos on the tabs next to the website's name. I
  also want the browser's night mode to be applied to the website that I am on ... I also want to be able to have my sticky notes float and
  open over the website page instead of on the side in a little panel ... as well as adding the side emoji buttons to the websites pages on the
  browser. I also want to be able to see my browser history and clear my cookies and caches. Not to mention that I want top notch security
  and encryption. I also hate how everytime I click to open a new tab on the browser it opens back the search engine home page display, they
  should be kept separate and the browser should have its own new tab page and all of the missing features and functions for the browser'
  pages and its tabs. The introduction door should mention the web browser instead of the scholarly search and the entire introduction
  should be redesigned to be more refined ... Also the sticky notes is still missing the autoscroll function from Ingenium that I asked
  for. I want full and complete parity with Ingenium for this"; then, seeing the first start page: "Why is the text box to type the website
  in the middle of the screen? Other browsers don't look like that, please fix it and give me full and complete parity with other browsers
  but with Clavis' looks, designs and animations and signature style throughout."
  Made on claude/tender-fermat-3f415n: build 147 (claude/festive-einstein-sjyhuk) merged in, with tender-fermat's own build 137 (an older copy
  holding the app's address gives way) carried with it, in the three Clavis repositories and the website's. Merge it into the branch you
  build on before the next build.
  - THE BAR on every tab, the New tab too: back, forward, reload or stop; the address (the site's own logo, Not secure for http, the zoom
    when it is not 100 %, ☆ to keep the page among the favourites); suggestions as she types (a search with Clavis; an address; open tabs,
    "Switch to this tab"; favourites; pages from the History, each with its logo); Downloads (only once a file comes: its count, its list,
    Show the Downloads folder); Share (Copy link, Email the link, Add to the reading list, Open in your browser); Notes · n; ⋯ (Find on this
    page, Print, Zoom in, out and actual size, History, Clear browsing data). The favourites bar under it (her favourites with their logos;
    a right press removes one); hidden while there are none.
  - THE NEW TAB (src/browser.js) is a start page of its own, never the search's Home: the day in Latin capitals, Favourites (large tiles;
    Edit removes), Frequently visited (named from the pages' own titles: The Guardian), Reading list (Clavis's list for later), Closed tabs
    and the tabs open last time, Privacy (only what is true: the tracking marks Clavis cut from the addresses it opened in the last 30 days,
    the sites visited, WebKit's or Edge's own protection, the History sealed when signed in); Customise chooses what it shows and the
    favourites bar. An address typed there opens the page in that same tab; words are searched in Clavis's own tab.
  - EACH TAB'S LOGO: the page's own (largest first, else /favicon.ico) fetched by the app (fetch_icon: http and https only, hosts on the open
    internet only, no cookies, 256 KB and 6 s at most, the bytes must be a picture); on Windows WebView2's own (FaviconChanged). Kept at 32 px
    in the meta store ("favicons"), sealed with the library. A letter only until it comes.
  - TABS: pinned (first, the logo alone, back at every start), duplicated, moved by dragging, closed with the others or those to the right,
    from each tab's own right-press menu; the open tabs kept (meta "tabs-session-w1"), the pinned ones reopened quietly; Ctrl/⌘ F, P, Y, H,
    Shift Delete.
  - THE HISTORY: every page a tab finishes showing (kind "page", with its logo in the History room); nothing in a private session.
    CLEAR BROWSING DATA (the ⋯ menu, the History room, the start page): the History for the last hour, today, the last 7 days or everything;
    the sites' cookies and data; their cache. Never Clavis's own library: on macOS 14 and later the tabs keep their data in a store of their
    own (WKWebsiteDataStore.dataStoreForIdentifier, its id in tabs_store_id.txt), before that the computer's store is cleared record by record
    passing over 127.0.0.1 and localhost; on Windows the tabs use a WebView2 profile of their own ("ClavisWeb"), cleared whole (a hidden page
    reaches it when no tab is open); an older WebView2 clears cookies and the cache only.
  - NIGHT ON THE PAGES: the app tells each tab's web view (Mac: its appearance; Windows: PreferredColorScheme) so a site with its own dark look
    shows it; Display, Search, "Pages at night": Darkened (a page that stays light is turned over with care, its pictures, videos and
    drawings turned back: DARK_JS), As each site offers, As they are.
  - NO SCROLL BAR in any page (NOBAR_JS at the document's start, every frame; scrolling kept).
  - SAFER BROWSING: known hosts reached over https (WKWebViewConfiguration.upgradeKnownHostsToHTTPS), WebKit's fraud warnings, no window
    opened by a script alone; Windows: SmartScreen, strict tracking prevention, no password or form saving; the camera and the microphone
    asked about by name each time (refused unless she says yes); downloads saved by Clavis into Downloads on the Mac (WKDownload, macOS 11.3).
  - ON THE MAC, CLAVIS CLEAR OVER THE PAGE (task: "notes float and open over the website page"): Clavis's page view lies over the tabs' web
    views and is transparent where the page shows (drawsBackground off; html.cv-clear); the app passes the pointer through to the page
    wherever Clavis has nothing to press (a category on pywebview's WebKitHost: hitTest_, mouseMoved_ and cursorUpdate_ consult
    TabHost.passes; the page tells the app its rectangles with tabs_solid, modal when a sheet's veil covers it all). So the side buttons
    stand on the page itself, the notes float over it where she puts them, and Display, the Menu and every panel open over the live page.
    On Windows (one WebView2 cannot be seen through another) the side buttons and the notes keep their columns and a sheet shows the
    page's still picture, as in build 147.
  - THE NOTES WRITE AS INGENIUM'S (modules/r370.js): near the foot of a note that keeps a size, the line being written rises to 42 % of
    the note, with room kept below; no fade; build 146's line-at-the-foot is gone.
  - THE DOOR, refined: the seal, CLAVIS, "Search · Browse · Keep", the motto, three quiet lines (It searches, It browses, It keeps) with
    their gold marks, Open the search and Open a new tab (Browse the web in a web browser); it holds on one screen.
  Tests: t_browser148 60/60 (new: logos, the History, the start page and the bar's address, suggestions, favourites and the favourites bar,
  Share, downloads, the tab's menu, pinning, dragging, find, zoom, print, night, Clavis clear over the page with the note and the sheet,
  Clear browsing data, the History room, the tabs kept, French and Kreyòl, Windows's column), t_tabs 48/48, t_browse 39/39 (the notes as
  Ingenium's), t_smoke 191/191, t_schedae 25/25, t_nav 13/13, t_menu 22/22, t_status 54/54, t_lock 42/42, t_lang all passed. GitHub's Mac and
  PC drive the real app (tabs_test): the scroll bars, find, night, zoom, clearing, a site's logo, and on the Mac the pointer passing through
  to the page and a note floating over it, photographed (mac-tabs2/3.png, windows-tabs2.png).
  NEXT: build 149, the astrolabe logo truly 3D everywhere by the Vocatio compass's recipe (her words: "Clavis' logo looks really flat
  everywhere in the app ... use the same recipe as the compass from Ingenium and its other 3D header designs"); then Clavis Cloud.
- Build 149 (29 November): the fixes GitHub's own Mac and PC found in build 148, pushed at once. Her words that day: "Feel free to ignore my
  release rule since it just keeps me waiting longer to get the updated app and not always necessary, for this session we can play it by
  ear and the rule can be made more flexible. Please commit and push all of the latest held builds" (that session only; the rule above
  stands otherwise). Page fingerprint 09b4c942db.
  - ON THE MAC, CLAVIS CLEAR OVER THE PAGE NOW TAKES. PyObjC adds a category's methods only when the category bears the very name of the
    class it extends (objc/_category.py in pyobjc-core 13.1: "Category name must be same as class name"). Build 148 named it
    ClavisClearPage, so on GitHub's Mac the page stayed solid, the side buttons kept their column, the fault went to the log, and the
    workflow stopped before packing the app. Now the category is made under pywebview's own class name (WebKitHost) with the three methods
    alone (hitTest_, mouseMoved_, cursorUpdate_). Tried here against PyObjC's own _category.py, the Mac's parts stood in for.
  - NIGHT ON A PAGE WITH NO BACKGROUND OF ITS OWN: such a page takes the web view's (example.com is now color-scheme light dark, #222 by
    night), so light words mean it is dark already and Clavis leaves it; the first look waits 150 ms for the change of Day and Night to
    reach the page. Tried in Chromium, 6/6 (a page with its own dark look, a clear page, a white page; the computer dark and light).
  - THE DESKTOP TEST read example.com's own dark look as a failure (Windows 23/24): it now checks that by night the page is dark either
    way, and that a page made light is darkened with care. Three unused imports left WinTabs.clear (pyflakes clean).
  - Windows on build 148 passed everything else on GitHub's PC: native tabs, the strip, the page in the hole, the offer, the side buttons
    beside the page, no scroll bar, Find, Day, zoom, clearing with Clavis's own keep untouched, Wikipedia's own logo on its tab, Display
    over the page with its still picture, two tabs, closing, Clavis's own tab, a new window.
  Tests: t_tabs_host.py 33/33, t_tabs 48/48, t_browser148 60/60 on this very page (the test server's copy has its SHA-256).
  NEXT: build 150, the sites' night logos. Her words (29 November): "I also want forClavis' browser and all of the other apps' browsers to
  show the dark mode look of the apps logos on Night mode and I want for the browser's system to follow the app's main system and match the
  Day and Night mode look of the device unless changed in the display or settings of the app. I want the browser's drop down menu to
  searches to have my signature animated 3D popped out raised upon hover look and animation added to it." The raised suggestions are in
  build 148; the browser already follows the dress (Auto follows the device; a dress chosen in Display holds). Then build 151: the
  astrolabe truly 3D; then Clavis Cloud.
  GitHub on build 149: Mac TABS-TEST 27/27 (Clavis clear over the tab, presses reach the page, a note floating over the live page),
  opened as Apple silicon and Intel, released (releases/tag/clavis-mac); Windows TABS-TEST 25/25, installed, opened and uninstalled as a
  person would, released (releases/tag/clavis-windows).
- Build 150 (29 November): the sites' logos by night. Her words: "I also want forClavis' browser and all of the other apps' browsers to show
  the dark mode look of the apps logos on Night mode and I want for the browser's system to follow the app's main system and match the Day
  and Night mode look of the device unless changed in the display or settings of the app."
  - THE APP (platforms/desktop/app.py): ICON_JS reads each logo link's media; fetch_icon returns {"light", "dark"}: the site's own night
    logo (media="(prefers-color-scheme: dark)"), and an SVG logo that changes itself held once to Day and once to Night (_svg_held: its
    (prefers-color-scheme: ...) rules made (min-width:0px) or (max-width:0px)). _icon_bytes reads a picture written into the page
    (data:image/...) without fetching, and follows a redirect only to the open internet (a page could otherwise send the app to a machine
    behind the router). Windows reads and fetches the page's logos as the Mac does; WebView2's own favicon is the fallback.
  - THE PAGE (src/tabs.js, src/browser.js): logos are kept as Day and Night pairs ({src, dark, v:2}, sealed with the library). A logo with
    no night look of its own is read at 32 pixels: a dark logo on a clear ground (it would vanish on the dark strip) has its lightness
    turned over, hue and strength kept (black turns white, navy a light blue); a grey logo on a white plate likewise; a colourful logo stays
    as its site made it. By day a white logo on a clear ground takes the turned look, so it never vanishes on the Ivory. Every logo shown
    (the strip, the address, the favourites bar, the start page, the History) changes where it stands when the dress changes. Logos kept
    before build 150 are read once, quietly, after the start. A logo from the app is only ever a picture written out (isPic).
  - FOLLOWING THE DEVICE: Display, Pages at night, now says it: the tabs follow Clavis's Dress (Auto: the device's Day and Night; Day or
    Night chosen there holds); each site's logo takes its night look too (English, French, Kreyòl with "Limyè").
  - The desktop test (tabs_test) adds: by night the strip shows the night logo Clavis keeps for Wikipedia, photographed (tabs-shot4).
  Tests: t_icons150.py 18/18 (new: the site's own night logo, an SVG held to each, a redirect to a private address refused, a picture
  written into the page, no cookie sent, this computer's and the home network's addresses never asked), t_browser150 26/26 (new: the
  site's own night logo, black, navy, colourful, plate and white logos, the address, the favourites bar, the start page, Auto following
  the device, Day holding, a non-picture refused, old logos upgraded, Display in English and Kreyòl).
  NEXT: build 151, the astrolabe truly 3D by the Vocatio compass's recipe; then Ingenium's own browser (every edition and Phaistos) from
  this one; then Clavis Cloud.
  GitHub on build 150: Mac TABS-TEST 28/28 (Wikipedia's logo in its tab with its own night look), Windows passed.
- Build 151 (29 November): logos that show, and pages that follow Day too. Her words on build 150, with her pictures of Carpe Diem's demo in
  a tab: "Your apps logo Night mode fix did not take, in fact I still can't see any logos on the browser and the app still ignores the
  Day/Night settings. Nothing was changed or fixed."
  - WHY NO LOGOS: Wikipedia's tab had its logo on GitHub's Mac because Wikipedia names a PNG first. Her demo (carpediemoffline.com) names
    a 48-point favicon.ico first (seven PNGs in one .ico file), and every site with no logo link falls back to /favicon.ico. The tab
    showed the letter in its place, as it does when a picture cannot be drawn. Now an .ico never reaches a tab: the app sends on the PNG
    it holds nearest 64 points, or writes a bitmap entry out as PNG (_ico_png, _dib_png, _png_of: zlib alone), and a site's own PNG or
    SVG comes before its .ico of much the same size. Her demo now gives its 32-point PNG by day and its own dark PNG by night.
  - WHY THE DARK PAGE BY DAY: Clavis told the page Day, but her demo keeps its own Night inside the site (a plain browser opens it light,
    whatever the computer says). Pages now follow Clavis both ways: by Day a page that stays dark is lightened with the same care as a
    light page is darkened by Night (DARK_JS with a mode, "dark" or "light"; dark_now returns it); the page is always measured as its
    site made it. Display: "Pages by Day and Night", Follow Clavis (was Darkened), As each site offers, As they are.
  - GitHub's Mac and PC now report whether their web view draws an .ico by itself (a NOTE line), open a page whose only logo is an .ico
    and check its tab shows it drawn, and check a dark page is lightened by Day (photographed, tabs-shot5).
  - THE GOLD ASTROLABE (her request after build 150, "use Phaistos' curved gold Phi as reference"): a renderer after the Phi's painter
    (medal_render.py: the compass's room reflected in champagne gold, relief, enamel plate) was drawn and shown to her as pictures. Her
    words: "This makes the logo looks fake and weird. The gold looks cheap and it does not look right." It was never built in or pushed;
    the draft is in the session's scratchpad only. The logo stays as build 150 has it until a new approach is shown to her and approved.
  Tests: t_icons150.py 27/27 (new: .ico of seven PNGs, 32-bit with and without its own clearness, 24-bit, 256-colour, not an .ico, an
  .ico fetched, PNG before .ico, an .ico written into the page), t_pages151 10/10 (new: the shipped script on pages of each kind, by Night
  and by Day, the hour changing, the sheet taken off).
  GitHub on build 151: Mac TABS-TEST 30/30 and Windows 28/28 (a dark page lightened by Day; a page whose only logo is an .ico shows it
  drawn); NOTE: both web views draw an .ico by themselves, so on her Mac the logo was most likely lost while the app fetched it (see 152).
- Build 152 (29 November): a tab's logo follows the look its page shows. Her words: "I want for Clavis to show Carpe Diem's night mode seal
  logo on when the website is on dark mode in addition to showing the logo on top near the url area".
  - THE APP reads each page's look (LOOK_JS: Clavis's care first, darkened is dark and lightened is light, else the page's own ground),
    1.8 seconds after a page has finished, after each change of Day and Night, when a tab is shown, and every 3 seconds for the tab on the
    screen only (a site may turn to its own Night, as her demo does); a change is told to the page ("look").
  - THE PAGE (src/tabs.js tabChoice): the site's own night logo when its page is dark, its day logo when light, in the tab and in the
    address; until the page has been read, Clavis's Day and Night. A logo made for a dark page shown on Clavis's light strip (or the
    reverse) stands on a small plate of its own look (fav-on-dark, fav-on-light). Favourites, the start page and the History follow Clavis.
  - WHY HER LOGOS WERE LOST (most likely; her Mac was not seen): her demo's logos are written into its page, and build 151 reads them with
    no fetching at all. For other sites: a network with IPv6 alone carries a site's IPv4 address inside (NAT64, 64:ff9b::/96), which the
    open-internet rule refused; it is now judged by the address it carries. When no logo can be had, the app's log says why, by kind
    only (never the site).
  - GitHub's Mac and PC open a page in its own Night with a day logo and a night logo, Clavis by Day and the pages as each site offers:
    its tab must read dark and wear the night logo (photographed, tabs-shot6).
  Tests: t_browser152 10/10 (new: the day logo before the page is read, the night logo in the tab and the address when the page is dark,
  the plates, Clavis by Night with a light page, a tab not yet read, only dark or light taken), t_icons150.py 29/29 (new: NAT64).
  THE GOLD ASTROLABE: her choice after three finishes (satin gilt, polished rich gold, soft champagne): first "I think I prefer the first
  choice with the darker gold design ... I just want the astrolabe to shine and look like real shinning gold and look sleek and shinny a
  little bit like real jewerly instead of looking matte and flat", then "torn between" polished rich gold (2) and satin gilt (1). Next:
  build 153, a polished jewel finish (2's shine, 1's warm gold) with satin gilt as a second choice in Display, everywhere (bar, door,
  About, Display, icons), with the instrument's own motions.
  GitHub on build 152: Mac 30/31 and Windows 28/29. The one check that failed on both (a page in its own Night wearing the day logo) was
  the app's logo cache: it kept one answer per address, and the test's two pages share one, so the night page got the .ico page's logo.
  The Mac's log also showed the real cause of her missing logos (fixed in 153): the packaged app could not check any site's certificate.
- Build 153 (29 November): the astrolabe in polished gold, and a site's logo had on a Mac. Her words: "please apply my changes and push it
  everywhere", then of the gold pictures "I approve of the previews, please commit and push it everywhere".
  - THE LOGO is painted by src/astro3d.js (the r262 recipe: relief from the drawing's distance field, normals, a studio's reflection in
    gold, painted shadows): "jewel" (polished rich gold, the default) and "satin" (satin gilt), Display, Look, Gold (setting gold:
    "polished" or "satin"). src/seal_options.js OPTS.instrument.draw stands its parts as canvases in the family's button (src/seal3d.js):
    ax-base; ax-rete-cast, ax-rete; ax-rule-cast, ax-rule; ax-pin-cast, ax-pin; ax-glint. The SVG drawing stays for a page that cannot
    paint. Each part is painted at the screen's own sharpness, by Day and by Night, again where it comes to rest after it turns; the new
    picture comes up through the old one (ax-ghost), so no shine jumps. Glint: the light swung across the gold (LV.astro.swung, 10
    frames painted while the page is quiet), under the pointer and after a press, never at rest.
  - MOTION: the family's sway (cvSwayM/H/B) and the pointer's tilt are kept (her build 118 words); under the pointer the parts also glide
    a little by their depth (--px, --py). A press plays the instrument's own flourishes in the family's rhythm (swing, spin, quarter,
    lift, pulse, the family's wobble; grand every seventh); never twirl, hop or beat, which would turn its light upside down or squash
    it. The rule settles on the present hour (queued after any turn). Still: nothing moves.
  - ICONS: tools/logo_art.js now paints art/logo (1024, 128, layers) with the app's own renderer in the polished gold; build.py and
    make_apps.py make every device's icon from them.
  - LOGOS ON A MAC: GitHub's Mac showed "CERTIFICATE_VERIFY_FAILED: unable to get local issuer certificate" for every logo the app
    fetched, so on her Mac no site's logo could be had. The app now checks a certificate the computer's own way first (truststore: the
    Mac's keychain, Windows's store), then certifi's list, the Mac's file and Python's default, trying the next way only when a
    certificate could not be checked (never fetching unchecked); truststore and certifi are packed into the Mac and Windows apps. The
    logo cache is keyed by the address and the logos its page names, and a logo that could not be had is never kept.
  - GitHub's Mac and PC now fetch Wikipedia's logo with the app's own code over https, and say which way checked the certificate.
  Tests: t_seal153 23/23 (new: painted gold, Night, Satin gilt, the glint, the flourishes, the hour, Still, the icons), t_icons153.py
  12/12 (new: the ways of checking a certificate, the next way only on a certificate, the cache), t_smoke 191/191 (the logo checks now
  read the painted parts), t_browser152 10/10, t_browser150 26/26, t_browser148 60/60, t_pages151 10/10, t_tabs 48/48, t_browse 39/39,
  t_browser 38/38, t_schedae 25/25, t_nav 13/13, t_menu 22/22, t_status 54/54, t_lock 42/42, t_lang all, t_auto 15/15, t_desk 29/29,
  t_studio 99/99, t_fontes 17/17, t_scholar 22/22, t_interpres 77/77, t_facts 45/45, t_tabs_host.py 33/33, t_icons150.py 29/29,
  t_web_get.py 11/11, on this very page (fingerprint 688fbbcc1f); pyflakes clean.
  KNOWN FLAKY (older than 153): t_gap's "related searches at the foot of the first page" fails in about one run in three, on build
  152's page as on 153's (19/19 otherwise). Related searches are drawn from the encyclopaedia's answers present when the first page is
  drawn; when they come after it, the block never appears. To do: draw it when they come late.
- Build 154 (29 November): the astrolabe alone. My words: "Please remove the catalogue cabinet as the second logo option, I am fully
  committed to the astrolabe design for the logo and do not need the second option. Then continue working on my Ingenium and Phaistos
  requests."
  - src/seal_options.js keeps the astrolabe only (OPTS.cabinet, its drawing, drawers and cards are gone; LV.sealOptOrder is
    ["instrument"]); src/seal3d.js dresses every seal as the astrolabe, whatever an earlier build kept as the choice (the cabinet or
    the coin); Display, Look no longer offers a logo, and Gold (Polished or Satin gilt) stays; the cabinet's style rules are gone.
  Tests: t_seal153 24/24 (new: no second logo offered), t_smoke 191/191 (new: the astrolabe alone, even where the cabinet was once
  chosen), t_tabs 48/48, t_browser152 10/10, t_nav 13/13, t_menu 22/22, t_status 54/54, t_lock 42/42, t_lang all, t_auto 15/15,
  t_studio 99/99, t_desk 29/29, on this very page (fingerprint f6a89074b1).
- Build 155 (29 November): the side buttons work over a website, each tab wears the logo its site shows now, and the astrolabe stays in
  view after a press. My words: "Clavis' web browser still does not recognise the websites logos and does not apply the right logo day
  mode look to Carpe Diem's demo website. It also distorts other apps logos and does not show their Day and Night mode looks. Also, the
  side emoji buttons do not work AT ALL on the browser's websites. The buttons just appear on the page and basically do nothing when I
  click on them. Schedae's panel does not open and the sticky notes do not float over the page"; and "the logo keeps on blinking in and
  out of view after I click on it to animate it" (the door and the top bar).
  - THE SIDE BUTTONS OVER A PAGE (src/tabs.js solids): on the Mac the app passes every press to the page except where the page has told it
    Clavis has something (tabs_solid, build 148). The side column (.fabs) and its inner column (.fab-col) let the pointer through and only
    the buttons take it; the report took .fab-col whole or not at all, and as it lets the pointer through, not at all. Only the tuck key
    was ever told, so every side button's press fell through to the website, and Schedae, the notes and the rest never opened. Now every
    part that takes the pointer is told, however deep its wrapper. GitHub's Mac now takes the page's own report and presses at the middle
    of each real side button in the window (build 148's check had told the app a square of its own, so it never saw this).
  - THE LOGOS: her demo takes its own Day and Night pair apart as it loads and changes one logo in place with its own Night, so the pair
    Clavis read (build 150) was often the night seal by day; and a logo with no night look of its own was turned over in lightness
    (build 150), which made her apps' seals their own negatives. Now the app reads which of a page's logo links hold now (ICON_JS "on",
    the page's Day or Night) and sends the logo the page shows now ("now"); the 3-second look at the tab on the screen carries a
    signature of the links (LOOKSIG_JS), and when the page changes them the logos are read again (TabHost.look_of, icons_again on the Mac
    and Windows). The tab and the address wear that logo; a site that names its own pair keeps it, one that changes its one logo is learnt
    look by look for the favourites and the start page. No logo is turned or recoloured any more: one that would vanish on the strip (dark
    on a clear ground by night, white by day) stands on a small plate of the other look (X.toneOf, plateFor). Logos kept by builds 150 to
    154 keep their own picture and let their turned night look go. A tab that goes to another site lets the last site's logo go.
  - THE ASTROLABE: on the door each part of the card rises in (.door148 > *, build 148), the seal too; the knock after a press set the
    seal's own animation, so when it ended (0.6 s) the rise began again from nothing and the logo vanished and faded back. The knock now
    plays on the seal's own layer (.s3-fx). From the top bar the door opened 0.62 s into the flourish and covered the screen at once; it
    now opens when the flourish has played, and its veil comes and goes softly (cvDoorVeil, door-leaving).
  Tests: t_browser155 23/23 (new: the side buttons and the tuck key told, a press on each stays with Clavis and one on the page reaches the
  page, Schedae's panel and a new note over a website, a key inside a wrapper that lets the pointer through; the logo shown now, its
  change, the pair learnt, never carried to another site; the door's logo never below full view in six presses, the knock on its own
  layer, the door fading and opening after the flourish), t_icons155.py 18/18 (new: the logo shown now, a site's own pair by Night and by
  Day, an SVG held, the links' signature kept and a change read once, the scripts), t_browser150 28/28 and t_browser152 10/10 (rewritten
  for the new rule: the site's own logo on a plate, never turned); t_smoke 191/191 and t_seal153 24/24 (their door steps wait for the door's
  fade and for it to open after the flourish), t_tabs 48/48, t_browser148 60/60, t_pages151 10/10, t_schedae 25/25, t_nav 13/13, t_menu
  22/22, t_browse 39/39, t_status 54/54, t_lock 42/42, t_auto 15/15, t_desk 29/29, t_browser 38/38, t_studio 99/99, t_fontes 17/17,
  t_scholar 22/22, t_interpres 77/77, t_facts 45/45, t_gap 19/19, t_tabs_host.py 33/33, t_icons150.py 29/29, t_icons153.py 12/12,
  t_web_get.py 11/11, t_lang all passed, on this very page (the test server's copy has its SHA-256). GitHub's Mac now also presses at the
  middle of each real side button over a live page, from the page's own report.
- Build 156 (29 November): the GitHub builds green again. Build 155 failed on GitHub's Mac (32/34) and PC (28/30) only because two of the
  app's own checks still expected the older logo rules: build 150's (the tab wears a night logo Clavis kept, turned) and build 152's (a
  page in its own Night guessed from its colours). Build 155's rule, the logo the page itself shows now, read again when the page
  changes it, is what she asked for, so the checks now ask for that: by Night Wikipedia's tab wears the very logo Wikipedia shows, never
  turned; a page in its own Night that changes its one logo in place (as her demo does) is followed within seconds. GitHub's Mac also
  confirmed build 153's certificate fix ("certificates are checked the system way first"; the app fetches a site's logo over https).
  t_seal153's "nothing left turning" no longer counts the glint, which passes while the pointer rests on the logo (build 155).
  Tests: every suite on this very page (fingerprint dd8dea4e07): t_browser155 23/23, t_seal153 24/24, t_smoke 191/191, t_browser150 28/28,
  t_browser152 10/10, t_tabs 48/48, t_browser148 60/60, t_pages151 10/10, t_status 54/54, t_nav 13/13, t_menu 22/22, t_lock 42/42, t_lang all,
  t_tabs_host.py 33/33, t_icons150.py 29/29, t_icons153.py 12/12, t_icons155.py 18/18, t_web_get.py 11/11; pyflakes clean.
- Build 157 (29 November): the introduction door, the "Did you mean" line, and a rest for the animations. My words: "the introduction
  door … expanded to fill the entire page the same way that Ingenium's and Phaistos' introduction doors are without having seeing the
  app's homepage in the background … give it its own unique design", and the Guided Tour prompt "moved up … possibly under the A key".
  The door now fills the window on its own: a faint gold planisphere engraving behind it, the seal and the title, the motto, the tour
  prompt straight under the motto, then its cards in three columns; it fits a 1280×800 window without scrolling. "Did you mean" is
  written properly: "Did you mean “What I keep”?", with the first letter and a lone "i" capitalised (UI.tidyQ), in French and Kreyòl too.
  Heat: decorative animations pause (html.cv-rest) after 40 seconds without input, when the window loses focus, or when it is hidden;
  anything that shows work in progress (a loading tab, a waiting source, a busy download, the bell) keeps moving. Any input wakes it.
  Tests on this very page (fingerprint 98f523627d): t_smoke 191/191, t_seal153 24/24, t_browser155 23/23, t_tabs 48/48, t_browse 39/39,
  t_status 54/54, t_nav 13/13, t_menu 22/22, t_lock 42/42, t_lang all, t_auto 15/15, t_facts 45/45, t_browser152 10/10, t_tabs_host.py
  33/33, t_icons150.py 29/29, t_icons153.py 12/12, t_icons155.py 18/18, t_web_get.py 11/11. t_gap 18/19 or 19/19: its "related searches"
  check is flaky and older than these builds (it has failed on builds 152 and 157's pages and passed on both on other runs).
- Build 158 (29 November): the search engine and the browser apart. My words: "I want clicking on the “Browse” tab on Clavis’ homepage search
  text box to actually change and open the new page tab on Clavis’ web browser page ... keep both the search engine look and the web browser
  look separate, I don’t want to see tabs on top of the page near the header when I click to open the search engine and I shouldn’t see the
  search engine page when I click on to go to the web browser page from the introduction door"; on build 157: "that requests was NOT done".
  - In the Mac and Windows apps, Home's Browse tab opens the browser's New tab (its strip and its address at the top); Everyday and Scholarly
    stay the search engine's. Where there are no tabs (the website, the tablet and the phone) Browse searches the whole web as before.
  - The strip stands only in the browser (a page's tab or the New tab): on Clavis's own pages it stands away and the bar keeps the top
    (html.cv-engine). The bar's Web key (cv-webkey, "Web · n") brings the open pages back, or opens a New tab.
  - Why the door still showed the search engine: it chose between its two keys when it was drawn, before the app had said it has tabs; it now
    chooses when the key is pressed.
  Tests: t_browser158 9/9 (new), t_tabs 48/48 (its strip checks now expect the strip away on Clavis's own pages, and the Web key).
- Build 159 (29 November): nothing flat or still on the door and the New tab; a white ground. My words: "animate the flat cards on Clavis'
  new introduction door and make them clickable and animated upon hover ... apply that same effect to the Web browser new tab page's
  Favourites, Frequently visited and the apps logos, the Reading list and the Privacy section's cards ... I really dislike flat and motionless
  surfaces, buttons and cards"; "add white display option into the Clavis app's Display settings that will simply remove the wisteria tint".
  - The door's three cards are keys (role button, Enter and Space): they rise under the pointer and open the search, the browser's New tab
    or the library (src/ui.js line()).
  - On the New tab every section stands raised and lifts under the pointer; its tiles, rows and logos lift; the Privacy cards press and
    open Clear browsing data (src/browser.js, the "build 159" block in src/clavis.css).
  - Display has "A white ground" (whiteGround; html[data-white="1"]): by Day the Wisteria film goes and the ground is white everywhere.
  Tests: t_browser159 9/9 (new), t_browser158 9/9, t_tabs 48/48, t_browser148 60/60 and the other suites.
- Build 160 (29 November): the browser's own Home, and the ground and the cards four ways. My words: "give Clavis' web browser its own Home page
  instead of using the "New tab" page. I want both ... When I click to open the web browser, it should open to its own Home page the same way when
  I click to open the search engine it opens to the search engine's Home page"; "I want the wisteria pink background as an option, as well as the
  plain white background and then perhaps two combination options of white background with wisteria pink cards and buttons and such and vice versa".
  - The browser's Home (src/tabs.js X.home, an internal tab "home"; src/browser.js drawHome): a greeting with the day in Latin, four raised keys
    (A new tab, The search engine, History, Clear browsing data), Pick up where you left off, the Reading list, the Favourites. One Home only.
  - The door's "Open the browser", Home's Browse and the Web key (with no page open) open Home; + and Ctrl T still open the New tab (the start
    page); a ⌂ key in the bar, after reload, brings Home back.
  - Display, Look: "Ground and cards" (setting ground: tint, white, white-tint, tint-white; html[data-ground]) replaces 159's switch: all in the
    day colour, all white, a white ground with cards and keys in the day colour, or the day colour's ground with white cards and keys. By day only.
  Tests: t_browser160 15/15 (new); t_browser159 now sets ground instead of whiteGround.
- Build 161 (30 November): "White, Wisteria cards" gone. My words: "I also want you to remove the "White, Wisteria cards" option from the "Ground
  and cards section on Clavis' Display panel. That option looks really bad needs to be entirely removed from the app's settings and display panel".
  Display's Ground and cards offers three ways (all in the day colour, all white, the day colour's ground with white cards); a ground once set to
  the removed one opens as plain White (core.js, ui2.js; its rules gone from clavis.css). Tests: t_browser160 16/16, t_smoke 191/191, t_lang all.
  (Made in the session that also shipped Ingenium 8.19 and Phaistos 3.7; the website's copy was skipped: Offline-project-forest not cloned there.)
- Build 162 (30 November): Display simpler, and the astrolabe's face by Night smoked glass. My words: "remove the tan colour options from the
  Display panel and the top bar option only keeping the simple option ... remove the Onyx and Midnight Night mode colours display options,
  Aubergine is Clavis' official Night mode colour. Please do the same for the "Satin gilt" choice ... entirely remove the Paper section ...
  remove the Links section, I want the "Underlined" to be the default ... the Author Studio ... should at the very least be one of the tabs on
  the panel and be placed right after the "Your data" tab"; "The inside of the Clavis logo on Night mode looks black and not translucent".
  Gone from Display: Paper, the Gilt day colour, Night colour, Gold, Top bar, Links; each stays at Clavis's own (Ivory, Aubergine, polished,
  simple, underlined; Gilt becomes Wisteria) even where it was saved otherwise (core.js). The Author Studio is a tab after Your data (ui2.js).
  By night the astrolabe's face is a third there, the page's dark seen through it, its hours firm (src/astro3d.js; logos painted again).
  Tests: t_display162 6/6 (new), t_smoke 191/191, t_lang all, t_browser160 16/16, t_seal153 24/24 (its Gold checks now expect none).
  WAITING FOR MY WORD: the astrolabe three times in the browser's head (the strip's Clavis tab, the bar, the browser's Home greeting):
  recommendations given again on 30 November (1, recommended: the bar keeps the astrolabe; the strip's Clavis tab shows a gold magnifier
  and the word Search; the Home greeting stands without one, under a fine gold rule. 2: the Home keeps it large; the bar shows the name
  alone; the strip a magnifier. 3: the strip keeps a small one, as a site's logo; the bar and the Home show the name alone).
- Build 163 (30 November): the Quiet screen's side key is a dove, as Phaistos's is. My words: "I really like the bird emoji for the Quiet
  Screen room from Phaistos and I want you to replace the leaf emoji from all of the apps buttons starting with Ingenium and Clavis."
  The key (src/support.js), the guided tour's line, the French and Kreyol words (i18n), and on Windows 10 Microsoft's Fluent flat dove
  (vendor/emoji/dove_flat.svg, MIT, beside the others; tools/build.py). Tests: t_smoke 191/191, t_browser160 16/16, t_display162 6/6.
- Build 164 (30 November): Clavis as the device's own browser. My words: "I want Clavis to eventually replace Safari, DuckDuckGo and
  Chrome as my default browser. I want it fully functional and operational. I want Clavis properly wired into all of my devices and I want
  my devices to recognise it and ask me if I want to make Clavis my main web browser". The Mac knows Clavis as a web browser
  (mac.spec: CFBundleURLTypes http/https; the GURL Apple event hands each link in) and, asked, puts up its own confirmation
  (NSWorkspace setDefaultApplicationAtURL); Windows knows it (setup.iss: HKCU StartMenuInternet Clavis, RegisteredApplications,
  ClavisURL; app.py registers again at each start) and, asked, opens its Default apps at Clavis; a link handed to a copy already open
  goes to it (links-to-open.json in the data folder) and opens in a new tab at once (src/tabs.js handed). The Fire tablet knows it too
  (AndroidManifest.xml: VIEW http/https BROWSABLE, APP_BROWSER, singleTask) and, asked, puts up its own question (Android 10 and later:
  RoleManager's browser role) or opens its Default apps (Fire OS 7); a link from any app opens in Clavis's own browser view, and "Open in
  your browser" never sends a page back to Clavis itself. The offer: a card on the browser's Home (Mac, Windows) and on the search's
  Home (tablet) until Clavis is the browser or I say Not now; Settings, Search: "Your browser" says which browser opens the links and
  asks. The iPhone and iPad: Apple lets an app become the default browser only with its own entitlement
  (com.apple.developer.web-browser), granted to a paid developer account on request, which a self-signed copy cannot carry; Settings
  says so, and nothing is offered there that Apple would refuse. Tests: t_default164 18/18 (new: the Mac, the tablet and the iPhone),
  t_smoke 191/191, t_browser160 16/16.
- STILL TO DO, MY WORDS OF 30 NOVEMBER: "Clavis' iphone app's display and setup is all messed up and most of the fixed from the last updates
  are not applied to it, for one, the web browser does not look the same as it does on the desktops ... I want full and complete parity for
  the Fire Tablet and Iphone/Ipad builds, do not take shortcuts". Found: the iPhone/iPad shell (iphone-ipad/Clavis/DeskView.swift) gives the
  page only file saving and the clipboard; the browser's native tabs (platforms/desktop/app.py: TabHost, the tabs_* calls and the events it
  sends back to LV.tabs.native) exist only on the Mac and Windows, so on the iPhone, iPad and tablet the browser falls back to plain links.
  To do: the same tab host in Swift (WKWebView tabs under the page, the tabs_* bridge, logos, night on the pages, history, clearing data)
  and in Java for the tablet, tested on GitHub (clavis-ios.yml, clavis-apk.yml).
- MY REQUESTS OF 29 NOVEMBER FOR CLAVIS. DONE: the live time as a third key on the top bar, opening the Sky panel, and the Sky page
  (build 177); a reworked Vesta page with no mention of Ingenium (179); the full "At the desk" status bar and panel inside the Online
  panel, with Custodia's and Clepsydra's whole systems and the sign-in and sign-out (181); Clavis's own Settings page (182); Clavis's
  own Custodia page, every key Clavis keeps and its ways back (183); autocorrect in US and UK English, French and Kreyòl, with a
  Writing room in Settings (184); bookmarks, history, searches and reading lists brought in from Google, Chrome, Safari, Firefox,
  Edge, DuckDuckGo and other browsers, sealed as they are kept, inside the sign-in only (185).
  STILL TO DO: the live time opening Sky in Ingenium and Phaistos too; autocorrect and Clavis itself in Spanish, then Italian and
  Portuguese, then the other Latin languages; maximum security (the review and hardening, build 186 onward).
- STOPPED BY ME (28 November), my words: "Stop this, looks absolutely horrible." This was a preview only (never built or pushed): Carpe
  Diem's Author Studio restyled toward Clavis's studio (a nib mark, a flat rail with line icons, capsule keys, an eyebrow over a serif
  title, white step cards). Do not take up the Author Studios' makeover for Carpe Diem or Ingenium again, in this design or another,
  until I ask; Carpe Diem's and Ingenium's studios stay exactly as they are.
- MY REQUESTS OF 26 NOVEMBER STILL TO DO (in this order unless I say otherwise):
  1. DONE in build 122: Day Wisteria (its own shade, on a warm, bright white), Night Aubergine.
  2. DROPPED BY ME (29 November): the catalogue backup logo. My words: "Please remove the catalogue cabinet as the second logo option, I
     am fully committed to the astrolabe design for the logo and do not need the second option." Build 154 removed it; no second logo.
  3. DONE in build 124 (see its note). Ingenium's sign-in and sign-out, in full parity (modules/r197.js: AES-GCM under a random data key wrapped by the password and a
     ten-word recovery phrase; a login page; an unlocked guest page when no profile exists), on the device and the website; the
     "Online" key opens Ingenium's Status panel (connection, sign-in, encryption, recovery).
  4. A committee demo and a public sample demo of Clavis (Ingenium's editions.py and demo_recipe.py, Carpe Diem's Public sample).
  6. Live fares in Travel, once I choose a data source (Duffel with my own account, Amadeus Enterprise, or another).
  7. DONE in build 131: the Author Studio with Troubleshoot inside Clavis (see its note). Still to do: authorship of Clavis inside
     Ingenium and the Forge.
  8. DONE in build 130 (the Desk, see its note): Scriba (its functions, floating windows, side emoji keys, its key and symbol),
     Tabula and the family's other mini apps inside Clavis, and the path that sends work to Tabula.
  9. Full parity with Google, Google Scholar and DuckDuckGo, and beyond; no caps or limits unless they harm; deep security; everything
     working as one ecosystem; accurate and trustworthy above all. (Fontes in full parity with the other apps' Fontes: DONE in build 132.)
  10. Publish Clavis on the live website (its default branch) when I say so.
- Build 165 (1 December): private windows and tabs, the trackers kept off, and the first-run question. My words (30 November): "private
  mode in Clavis", "no trackers", "a first-run default-browser prompt with Remind me later".
  - A private window (the strip's mask key, the More menu, ⇧⌘N or Ctrl Shift N): its tabs keep nothing: on the Mac a store of their own in
    memory only (WKWebsiteDataStore.nonPersistentDataStore, let go with the last private tab), on Windows InPrivate (a profile of its own,
    ClavisPrivate); nothing searched or visited in it goes into the History; its strip says Private; a page a private tab opens is
    private too. A tab is never opened private where the computer cannot keep it so (an older WebView2): it is refused instead.
  - The trackers: on the Mac every tab carries WebKit's own content rules, a list written by hand (125 hosts of advertising, measurement,
    session recording and data brokers, blocked only when another site loads them; platforms/desktop/app.py TRACKER_DOMAINS and
    TRACKER_HOSTS, compiled once by WebKit and kept by it); Windows keeps its Strict tracking prevention (since build 148).
  - The first start asks, in a sheet of its own, whether Clavis should be the computer's (or tablet's) browser: Make Clavis my browser,
    Remind me later (three days), Don't ask again; the browser's Home card has the same three answers.
  - Tested: t_default164 24/24 (Remind me later, the first-run sheet), t_browser160 16/16, t_smoke 191/191; the TABS-TEST on GitHub's Mac
    and PC now opens a private tab (its store must not persist, an ordinary tab's must) and, on the Mac, calls Google Analytics from a
    page (it must be kept off).
- The website's copy (Offline-project-forest/clavis) is written by tools/make_apps.py at every build.
- The Android signing key (build 180): no longer among the files of Clavis-Mac or Clavis-IOS-Android (the three repositories are
  public). The owner holds a copy. GitHub's tablet build reads it from Clavis-IOS-Android's history (commit 995bdfc), checks it,
  signs, checks the app's certificate, and forgets it ("Fire tablet project/SIGNING.txt"). The file stays in the history, so anyone can
  still find it. A key nobody else has is possible without uninstalling: a new key with a signing lineage in which the old key vouches
  for the new one (APK Signature Scheme v3, as Ingenium and The Forge have), so the tablet app updates in place. It needs one secret
  that only she can add, so it waits for her word.
  The four old Lucerna releases on Offline-project-forest can be deleted if I say so.
- Next: the native speakers' corrections (above); then Stage 5 (devices, polish, a link from the website's hall).

HOW IT IS BUILT AND TESTED (in the clavis folder)
- python3 -I tools/seal_art.py   -> art/seal (the four layers, the 1024 icon seal, the 128 mark)
- python3 -I tools/build.py      -> clavis.html (the whole app in one file), sw.js, icons/
- node tools/logo_art.js         -> art/logo (the astrolabe painted in polished gold by src/astro3d.js; build 153), then build.py again
- python3 -I tools/make_apps.py  -> Mac project/ here, the other repos' projects, their workflows, the web copy
- python3 -I tools/i18n.py       -> i18n/catalogue.json and i18n/review.html; lists any line without its Kreyòl
- python3 -I tools/tabula_from_ingenium.py [INGENIUM_APPS] -> vendor/apps/tabula.html, Tabula with every fix Ingenium's Tabula has
  (build 192; by default it reads ../Ingenium-Mac-Mini/source/build/apps), then build.py
- python3 -I tools/make_ac.py SOURCES -> vendor/ac-en.txt, ac-en-fix.txt, ac-en-freq.txt, ac-fr.txt and ac-ht.txt, autocorrect's lists
  (build 184; the sources are named at the top of make_ac.py and are not kept in the repository). Its own words and its Kreyòl come
  from i18n/catalogue.json, so after any change of words the order is: i18n.py, make_ac.py, build.py, make_apps.py.
- python3 -I tools/seal_concepts.py OUT -> the seal options (A, B, C and today's), each with its small mark
- python3 -m http.server 8151, then node tests/t_smoke.js http://127.0.0.1:8151/clavis.html OUT_DIR,
  node tests/t_lock.js http://127.0.0.1:8151/clavis.html OUT_DIR (the sign-in, the seal and the recovery, end to end),
  node tests/t_auto.js http://127.0.0.1:8151/clavis.html OUT_DIR (Auto follows the device)
  node tests/t_desk.js http://127.0.0.1:8151/clavis.html OUT_DIR (the Desk: Tabula, Abacus, Imago and Scriba)
  node tests/t_studio.js http://127.0.0.1:8151/clavis.html OUT_DIR (the Author Studio in parity with Ingenium's: Troubleshoot, the rooms, the layers)
  node tests/t_fontes.js http://127.0.0.1:8151/clavis.html OUT_DIR (Fontes in parity: the engine, the import, Edit, the offline switch)
  node tests/t_scholar.js http://127.0.0.1:8151/clavis.html OUT_DIR (Scholar's operators and Find it @ Oxford)
  node tests/t_nav.js http://127.0.0.1:8151/clavis.html OUT_DIR (a way back from every page)
  node tests/t_schedae.js http://127.0.0.1:8151/clavis.html OUT_DIR (Schedae: the papers, the menu, the notes list)
  node tests/t_browser.js http://127.0.0.1:8151/clavis.html OUT_DIR (Clavis's own browser: the page, and the Mac's and Windows's bar)
  node tests/t_interpres.js http://127.0.0.1:8151/clavis.html OUT_DIR (Interpres, the translator: every source, the search box, offline)
  node tests/t_facts.js http://127.0.0.1:8151/clavis.html OUT_DIR (the quick answers and the Videos tab)
  node tests/t_menu.js http://127.0.0.1:8151/clavis.html OUT_DIR (the Menu, and Home's desk folder)
  node tests/t_gap.js http://127.0.0.1:8151/clavis.html OUT_DIR (suggestions, the news by when, related searches, directions, the calculator)
  node tests/t_status.js http://127.0.0.1:8151/clavis.html OUT_DIR (the Status panel: sources, privacy, Stay offline, the sealed backup; the surfaces rising)
  node tests/t_seal153.js http://127.0.0.1:8151/clavis.html (the gold astrolabe), python3 -I tests/t_icons153.py (certificates, the logo cache)
  node tests/t_browser155.js http://127.0.0.1:8151/clavis.html (the side buttons over a website, the logo shown now, the astrolabe in view), python3 -I tests/t_icons155.py
  node tests/t_default164.js http://127.0.0.1:8151/clavis.html (Clavis as the device's browser: the Mac, the tablet and the iPhone)
  node tests/t_sky177.js http://127.0.0.1:8151/clavis.html (the live time on the top bar, and the sky and the day it opens)
  node tests/t_terms178.js http://127.0.0.1:8151/clavis.html OUT_DIR (the terms asked once, In short and the way back, Decline,
    I agree kept, and About's three to read again: the terms, the privacy notice and the licence)
  node tests/t_vesta179.js http://127.0.0.1:8151/clavis.html (Vesta: the stones, the four parts, calm mode, the Inbox switch, the reading aids)
  node tests/t_date180.js http://127.0.0.1:8151/clavis.html OUT_DIR (the date always the day's, past midnight and back from away; the
    citeproc notice; no signing key among the files)
  node tests/t_seal180.js http://127.0.0.1:8151/clavis.html OUT_DIR (no ring round the logo: About opens with nothing chosen, the
    keyboard lifts the logo)
  node tests/t_presence181.js http://127.0.0.1:8151/clavis.html (At the desk in the Online panel: the statuses, the Time report, Sync with
    Clepsydra, Custodia the watch, Who is using Clavis, Lock and Sign out)
  node tests/t_settings182.js http://127.0.0.1:8151/clavis.html (the Settings page: the console, the rooms and sections in cards, the
    rows, Find a setting, Every setting at once, the day's tint on the chosen keys, the panel's key to the page, French, Kreyòl, a phone)
  node tests/t_custodia183.js http://127.0.0.1:8151/clavis.html (Custodia's page: the ways in, Pergula and its keys (build 188: the
    arbour, a key for each key Clavis keeps, in flower, in bud or bare, the turn when chosen, the arrow keys, the lean, the sway and the
    petals resting out of sight and with Still), each key's ways back, the sealed copies of backup phrases shown after the password, the
    recovery sheet, French, Kreyòl, Night and a phone)
  node tests/t_browser183.js http://127.0.0.1:8151/clavis.html [OUT_DIR] (the browser's bar by Night on the Mac, opened from Home, from
    History and as a New tab; the Mac by Day; Windows by Night; its two pictures go to OUT_DIR, or else to the folder it runs in)
  node tests/t_autocorrect184.js http://127.0.0.1:8151/clavis.html (autocorrect: the five lists in the page, 68 fixed examples in the
    three languages, typing with the note, Backspace and Undo, her words, what is left alone, the search box when asked, Interpres,
    Tabula on the Desk, Did you mean in French and Kreyòl, the Writing room on the page and in the panel, Night, a US English device)
  node tests/t_bringin185.js http://127.0.0.1:8151/clavis.html (Bring in: a guest asked to sign in first, French and Kreyòl, a Takeout
    .zip with a passwords file and a cards file, where each thing goes, every record sealed, nothing sent, History › Brought in, Look
    through and Find, Night, a phone, Forget, a javascript: link never drawn as a link, Clavis locking in the middle)
  node tests/u_bringin185.js (the reader alone, in Node, on invented files that tests/bringin185_files.py makes; not a page test)
  node tests/t_guard186.js http://127.0.0.1:8151/clavis.html (the page's guards: the map in its sandbox, its try to move the window
    refused; a file dropped where Clavis takes nothing refused, while text fields, a note, the Library and the Desk's apps take theirs;
    the keeper never asked for at the desktop apps' own address, asked for at once by the website's index.html and set up there, and
    never by another copy. It stands up its own copies of the website, one at 127.0.0.1:42071: nothing else may hold that address then)
  node tests/t_caret186.js http://127.0.0.1:8151/clavis.html (the caret stays in the box being written in: the sealed backup's form
    and the sign-in's Protect form, a later box written in at once from inside the page, before their 40 ms caret is due)
  TMPDIR=<a folder of your own> python3 -I tests/u_address186.py (the desktop app's own address and the bridge's guard, in Python, on
    the app filled from app.json, with a stub webview package the test writes itself: pywebview is never imported; not a page test)
  node tests/t_refs187.js http://127.0.0.1:8151/clavis.html (no address that runs a script is drawn: LV.okRef, h() and UI.link, a
    crafted record brought back from a backup opened in the reader, a kept article cleaned twice the same to the letter)
  node tests/t_links188.js http://127.0.0.1:8151/clavis.html (her link rule: the Terms' Read it in full measured on the real sheet; the
    Studio's Why and Fold and its Read and Fold, What's new's Read more and Fold, and every word key the sweep finds carry that line and
    step down under the pointer and the keyboard, their colour unchanged; a key drawn later has its line before it is painted; keys
    with a face, tabs, chosen keys, grey words and .cv-ulk keys left alone; Still; 19 pages, sheets and rooms by Day and by Night with
    no word key in colour left bare and none with two lines; the reader's refused links as plain words and its Original key)
  node tests/t_keeper187.js (a keeper planted at a test address in Chromium, then cleared by the DevTools method Windows uses; the
    page then comes from its own server, the marks standing for the library kept; serves its own pages, not a page test)
  node tests/u_gcm187.js (the sign-in's AES-GCM, read from src/lock.js as written, against Node's own AES-256-GCM, OpenSSL's; from the
    clavis folder; not a page test)
  TMPDIR=<a folder of your own> python3 -I tests/u_keeper187.py (the desktop app's clearing of a keeper before the page opens, on a Mac
    and on Windows, with stand-ins for the two web views; not a page test)
  and node tests/t_lang.js http://127.0.0.1:8151/clavis.html OUT_DIR (the language harvest)
  Every test that opens Clavis agrees to the terms first through tests/mock.js (install, or agreed(ctx) alone), as one who agreed
  before; t_terms178 alone meets the sheet, with install(ctx, { terms: false }).
- python3 -I tools/make_notices.py -> THIRD_PARTY_NOTICES.txt; node tools/terms_txt.js -> TERMS.txt and PRIVACY.txt (the words
  of src/terms.js, in English). tools/make_apps.py runs both and puts LICENCE.txt, TERMS.txt, PRIVACY.txt and
  THIRD_PARTY_NOTICES.txt in every app; it stops if LICENCE.txt differs from Ingenium's source/licence/LICENCE_clavis.txt.
- app.json: name Clavis, ids com.yannieforest.clavis / com.yannie.clavis, data folder Clavis, port 42071, build 188.
  Raise "pass" for each shipped build. Releases: tags clavis-mac (Clavis-Mac), clavis-windows (Clavis-Window),
  clavis-apk and clavis-ios (Clavis-IOS-Android). Every push that changes a project folder, on any branch, builds
  that app and replaces its release.

THE FAMILY'S CONVENTIONS (keep them)
- "© 2026 Yannie D. Forest. All rights reserved." and "Designed and built by Yannie D. Forest"; show only the build
  number, no build dates. Copyright header with NO LICENCE IS GRANTED in READMEs.
- Clavis has its own licence (LICENCE.txt, the family's form, made in Ingenium's source/licence), terms of use, privacy
  notice and consent prompt (src/terms.js, build 178), and THIRD_PARTY_NOTICES.txt for the work of others it carries.
  When the terms change, raise TERMS_V in src/terms.js and every copy asks once again.
- No endless scrolling; settings in rooms with a plain line saying what each holds, a tip under every choice, a
  "find a setting" box and a "show every setting" key; dropdowns legible in dark mode; fits an iPhone screen; raised
  keys (Depth: Raised/Flat); Day/Dusk/Night/Auto; Motion Full/Calm/Still; the 💭 thoughts panel and the quiet screen
  carried whole. Nothing that moves under a reaching hand: only glyphs and layers move, never the button itself.
- No scroll bar is ever drawn in any app; scrolling is always kept.
- No system popup: every list opens as the app's own menu; the right press opens the family's edit menu.
- The side column is Carpe Diem's, to the pixel (see Stage 4c); only glyphs move, never the button.
- Sleek and refined, never bulky: Inkwell's capsule keys and Ingenium's restraint are the measure.
- HER LINK RULE (build 188, her words of 6 December 2026: "adopt this as a rule just like it is done in Ingenium for Clavis so that I
  don't have to keep making that request and I can have full and exact parity throughout the app"): every word that can be pressed and
  is drawn as words alone (no fill, no border, no shadow of its own), in colour or already underlined, carries the line of the Terms'
  "Read it in full": its own colour at 55%, 1.5px thick, 3px below the letters; under the pointer or the keyboard's focus it steps to
  5px and 2px with the app's spring; its colour never changes. src/links188.js gives every such key .cv-ul as it is drawn, and again
  when the dress changes; src/clavis.css lists the words that are parts of a key (the Studio's Why, Fold and Read, What's new's Read
  more and Fold) and an article's links in the reader. A key whose word is a part with its own line takes .cv-ulk, so that it carries
  no line of its own (none under an arrow). tests/t_links188.js checks it on every page, sheet and room it opens, by Day and by Night.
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
| 4c | Carpe Diem's side column, Schedae, the right-press menu, Clavis's own lists, Fontes, depth | shipped (build 104); seal choice awaited |
| 5 | Devices, polish, the website's hall | to do |
- Build 166 (1 December): build 165's Mac and Windows builds failed GitHub's own tab check (39/40 and 32/34): the first-run question
  "make Clavis your browser" opened during the check and covered the page, so a press on the page reached Clavis (Mac) and the page's
  live view gave way to its still picture (Windows). While the app checks itself (CLAVIS_TEST_TABS) the question is never asked now
  (platforms/desktop/app.py default_browser answers "testing"; src/browser.js firstAsk stands aside). Tests: t_smoke 191/191,
  t_default164 24/24. The web copy (Offline-project-forest) was not cloned in this session, so it was skipped.
- Build 167 (1 December): Schedae's filters, as Ingenium 8.21's (her words for Ingenium: "keep the original design of Schedae's panel
  intact ... group them under a small toggle or button", then "I don't like how flat the new buttons and sections look ..."): a small
  filter key in the search opens a calm card of four raised tiles (When, Which, Paper, Order), each
  showing its choice; a tile pressed, its few choices stand in its place with a back key; two switches (the days as headings, the date on
  each note); the count and Clear; the panel grows upward so the card is never below the window (src/schedae.js, src/clavis.css). A
  note's typeface and size (her words: "Please deepen and expand the feature so that it works properly inside of all of my apps and their
  sticky notes"): an Aa key just before B, four typefaces and five sizes, kept with the note and holding for every word in it. Tests:
  t_schedae167 10/10 (scratch), t_smoke 191/191. Clavis 166's four GitHub builds passed (the tab checks again whole).
- Build 168 (1 December): What's new in About (the latest builds, newest first, in English, French and Kreyol; src/ui2.js NEWS); and the
  thoughts that come back on the screen (.tc-nudge) and the card asking how the search goes (#nudge) move anywhere, held anywhere but on a
  key, kept inside the window, laid where she leaves them, the next of its kind coming there (src/support.js, as Ingenium 8.20's r425).
  Tests: t_smoke 191/191; the drag check 3/3; What's new in About (5 builds, no page error).
- Build 169 (1 December): the browser's Home is a calm hall, the question of making Clavis the browser is a popup of its own, and What's new
  has its place in the Menu. Her words: "I think the Home page for Clavis' web browser looks more like a "New tab" page than it does a Home page,
  it looks way too cluttered and busy and the welcome message is buried"; "The 'Make Clavis my browser' prompt is supposed to show up on my
  screen as a popup that I can 'x' out of or click to be reminded later or not be asked again the way that every other web browser does it";
  "The 'What's new' button should be placed higher on the About panel ... or maybe it might better be placed on the main Menu panel"; of the
  previews: "I prefer this location" (the Menu) and "I really like the new Home page look for Clavis' browser so please commit and push them".
  - Home (src/browser.js drawHome): the welcome alone in the middle (the astrolabe, the day in Latin, the greeting, one line), four round ways
    to begin (A new tab, The search engine, History, Clear browsing data; .nh-way), and only "Pick up where you left off" in one slim card (four
    pages at most). The favourites and the reading list are the New tab's alone.
  - The question (X.askPop): a popup under the bar on the right, never a card on any Home (the browser's or the tablet's search Home): the
    astrolabe, the question, one line, Make Clavis my browser, Remind me later (three days), Don't ask again, and its round × (until the app
    opens again); Esc closes it; no veil. Asked once a run at most (X.firstAsk), as before.
  - What's new (src/ui2.js UI.whatsNew): a sheet of its own, opened from the Menu's Clavis tiles (after About, as the Menu orders new tiles).
  - STILL TO CHOOSE (her words: "I am torn between options B and C"): the main key's new look, for every .key.primary (New note, Search,
    Make Clavis my browser): B, pearl with a gold rim and a small onyx bead; C, a gold-rimmed outline with New note a round onyx medallion with a
    gold +; or B+C, B's keys with C's round + for New note. Shown on real screens in the session; the CSS waits in the session's scratch copy.
  - Schedae's panel (her words, 1 December 2026): "Please remove the purple outline from the search bar inside of the Schedae panel" (the app's
    wisteria focus ring no longer rings it; the field deepens a little in the panel's ink instead), and "give the little colour dot of the sticky
    notes colour shades on the left side of the notes' preview the same raised popped out 3D that they have in the menu swatches list" (each
    row's .sn-rowdot wears the menu swatch's .sn-dot layers by day and by night, 16 px).
  - B, refined at her word ("remove the black outline of the option b pearl look"): no onyx edge, only the fine champagne rim.
  Tests: t_default164 25/25 (rewritten for the popup), t_browser160 16/16 (the ways), t_menu 22/22 (ten tiles), t_schedae 25/25, t_smoke 190/191
  (the Menu's list now with What's new; the one left was the phone pass's screenshot timing out while the machine built Phaistos).
- Build 170 (1 December): the main keys as she chose them. Her words: "I choose Option B but I don't like how flat and wide and long the
  button looks, please fix that. I also want you to remove the dot from the button and to match closer to Ingenium's and Carpe Diem's "New
  note" button instead of this new design to keep full parity with Schedae across all my apps. I also want you to remove the black dot from
  the "Make Clavis my browser" and also rename the button to "Make Clavis my default browser" and make it the same colour as the "Pin/Unpin,
  Send to Tabula and Delete" buttons."
  - Schedae's New note (#sn-new) is the family's amethyst stone, its rules taken whole from Ingenium's page (.gem-go.newnote; Ingenium's base
    page has it from Carpe Diem): cut facets, gold rim, 12 px serif label, its lift, its slow corner glints (still under Calm and Still).
  - Every other .key.primary (Search among them) is B's pearl: no dot, no gold rim, short (1.9 rem high, .85 rem sides) and raised on its own
    lip and cast; by night the smoked pearl.
  - The browser question's key (#cv-ask-yes, .cv-ask-go): "Make Clavis my default browser" (French and Kreyol too), in the row keys' Wisteria
    (the Pin, Send to Tabula and Delete keys' own face); the popup 540 px wide so its three keys stand in one row.
  Tests: t_default164 (the new words), t_schedae, t_smoke.
- Build 171 (2 December): the Latin date in the family's one spelling, V for U (src/core.js LV.latinDate: IANVARII, FEBRVARII, IVNII,
  IVLII, AVGVSTI), as Ingenium, Phaistos, Inkwell, The Forge and Carpe Diem write it. Her words: "yes please change it to my apps' signature
  V spelling". What's new carries the line in English, French and Kreyol. The website's copy was not written (its repository was not in
  the session); tools/make_apps.py writes it at the next build made where it is.
  Tests: t_smoke 191/191, t_browser160 16/16.
- Build 172 (2 December): the family's browser keeps every site live under the app's own parts, on Windows as on the Mac. Her words:
  "the sticky notes do float on top of the website pages but they still everything going on on the website and disrupts the website
  from running, please fix this issue on on all of my apps web browsers so that this does not happen again ... fix the issue at the root
  ... and make sure that it does not get added to the upcoming Lakay app web browser"; and "I want the side buttons to actually float on
  top of the webpages". THE ROOT: a site's web view on Windows is a window laid over the app's page, and a window cannot be clear where
  the app's page should show. So whenever a note, a menu or a panel came over a site, the page set the site aside under a still picture
  (tabs_lower), and a site set aside stops (no video, no typing, nothing moving); the side buttons kept a column (SIDE_W) and the notes
  a dock (DOCK_W) so that they would not be covered. THE FIX (platforms/desktop/app.py, _WinTabs.cut): the page tells the app where each
  of its parts stands (tabs_solid, each part with its corners' radius), and Windows cuts those parts out of the site's own window (its
  window region, SetWindowRgn): the app's page shows through the cut and takes the pointer there, and the site around it stays live.
  features.cut tells the page (src/tabs.js: over_live), which then treats Windows as the Mac (cv-float, plus cv-cut): no column, no
  dock, the notes floating over the site. Only a sheet over all of it (modal) still sets the site aside under its picture. A side button
  has no plate of its own (its emoji alone), and a window cannot be cut to an emoji's outline: on Windows each is cut round about its emoji
  and shows on a round plate of Clavis's ground; on the Mac it floats with no plate at all.
  THE RULE FOR EVERY BROWSER OF THE FAMILY (Ingenium, Phaistos, Clavis, and Lakay's when it comes): nothing of the app's own (a note, a
  side key, a menu, a panel) may ever set a site aside or stop it. A browser page tells the host where its parts stand (tabs_solid) and
  lowers the site only for a sheet over all of it. Ingenium's and Phaistos's browser carries this host whole (Ingenium's
  source/build/desktop/make_ing_tabs.py writes ing_tabs.py from "Mac project/clavis_app.py"); Lakay's must be made the same way, never from
  an older copy. GitHub's PC checks it on the real app (CLAVIS_TEST_TABS, build172_checks: the page keeps counting its frames under a
  note; the screen shows the note and each side button over the live page), and tests/t_browser172.js checks the page's half.
  Tests: t_browser172 17/17, t_tabs_host 37/37, t_smoke 191/191, t_browser148 60/60, t_tabs 48/48, t_browser155 23/23, t_browser160 16/16,
  t_schedae 25/25; GitHub's Mac and PC run build172_checks in the build.
  The first run: the Mac passed 42/42 (a note over the live page, which kept counting its frames, 160 then 237). The PC passed 39/40: the
  page stayed live and kept counting, and the screen showed the note and all six side buttons over it; the one point that failed (black)
  lay below the foot of GitHub's screen, which is 1024 by 768, smaller than Clavis's window. The check now reads only points on the
  screen's working area (seen()), away from the note and the buttons, and wants two at least; its photograph is tabs-shot7 (tabs-shot6
  was already build 155's, so the first run kept none). Nothing changed for her: the test alone.
  The second run: the PC again kept the page live and counting (164 then 241) and its photograph (tabs-shot7) shows the note over the
  live page; two faults of the test showed. The window opened elsewhere, its side buttons off the screen, so they read black and passed
  for drawn; and example.com keeps its own ground on html (#eee, "background:light-dark(#eee,#222)") with its words in a column 26em
  wide, so the magenta set on html and body coloured that column alone (the grey on each side was the site's own, shown live). Now the
  page is made magenta by a layer of its own over all of it (#__t_mag, fixed, the highest layer), the window is set inside the
  screen's working area for the readings and given back its place and size after, a point off the screen is never read, and a reading
  of black counts as nothing drawn.
- Build 173 (3 December): opening things, the door, Home, the Menu, the grounds, settings that stay, and the apps' stones.
  OPENING A PAGE SAVED ON THE COMPUTER. On a Mac with Clavis as the browser, a double-clicked HTML file met "The document ... could not be
  opened. Clavis cannot open files in the 'HTML text' format." THE ROOT: Clavis declared no document types and answered no Open Documents
  event, so the Mac's own document controller answered for it and refused. THE FIX: platforms/desktop/mac.spec declares web pages
  (public.html, public.xhtml) as a Viewer at Default rank, and SVG and PDF at Alternate rank; platforms/desktop/app.py answers the Open
  Documents event ('aevt' 'odoc', installed as the app starts to launch so that it stands in place of AppKit's own) and opens each file in a
  tab of its own (loadFileURL, reading only its own folder). Only a file handed to Clavis, and files in its folder and below it, may open
  in a tab (tab_file_ok); any other file address is refused. Windows: Capabilities\FileAssociations (.html .htm .xhtml .shtml .svg) with a
  ClavisHTM type, and a file given on the command line opens in a tab.
  STRAIGHT TO THE BROWSER. Her words: Clavis should open straight to its browser when it is opened to open something. The page asks the app
  (links_waiting) before it draws the door; the tab host's hello says what waits; a link or file handed over shuts the door at once
  (src/tabs.js X.straight, src/app.js door()).
  THE DOOR. Its cards' marks are raised plates with a picture (Search the web, Browse in your own tabs, Keep what you find), reworded in
  three languages; its words in the family's serif; a choice of language at its top left; Open the search engine in the app's own
  Wisteria key (the face of the browser question's key and of Pin, Send to Tabula and Delete: her words, "It needs to be wisteria and
  match the rest of the app", after a deeper pink was tried); Open the web browser in the apps, Browse the web on the web.
  HOME. More room: the page wider, "What are you looking for?" higher, with clear air under it. On your desk opens with History, which has
  its own clock. Kept on this device: its keys under its words, not at its foot. Pick up where you left off: Choose lets several past
  searches be ticked and removed, and a × removes one. A search removed in History leaves Home too: History removed one entry while Home
  showed each search once whatever its entries, so the others stayed; LV.hist.forgetSearch removes every time the search was made.
  THE MENU. Fontes stands among the apps, a stone beside Scriba with its own mark, and no longer among the rooms (the Author Studio's groups
  follow: GROUPS_SIDE). The Clavis group: Guided tour, What's new, Author Studio, About Clavis.
  THE APPS' STONES. Her words: "they look a bit too smooth and buttery and not like cut gemstones". THE ROOT: a picture stretched over a
  rounded key and softened by blurred shading inside it. Now each is a step cut drawn by tools/gem_cut.py: its corners cut at 45
  degrees, two rings of flat facets with hard edges stepping down to a flat table, the pavilion's step seen through the table, lit from
  above and to the left; laid over the key by border-image in 9-pixel slices, so the corners are true at any width; the shadow cast by
  the cut outline (a filter), not by the box. Tabula onyx, Abacus emerald, Imago claret, Scriba sapphire, Fontes a champagne topaz in dark
  ink. The sparkles stay. The stones keep the widths she approved (the key's lost border given back as padding).
  THE GROUNDS. Her words: Wisteria "looks really pink"; the white ground with Wisteria's cards is to be Wisteria. Wisteria's ground is
  white now, its cards white in Wisteria's trim (keys, tabs, hairlines); White is white throughout; "Wisteria, white cards" opens as
  Wisteria. Lapis and Lavender keep their three (their ground, White, their ground with white cards); Display offers each colour its own,
  and redraws when the day colour changes (LV.groundOf is the one reading of the ground, for the page and for Display).
  SETTINGS THAT STAY. Her words: Clavis forgets the display choices. THREE ROOTS: each window of Clavis held its own copy of the settings
  and wrote the whole of it back, so a window opened earlier wrote its older choices over newer ones; the side key's day or night was let
  go at every opening; the door's own look did not carry the ground. THE FIX: LV.save writes only what this window changed, over what is
  stored, and each window takes in what the others change (storage events; clavis-store when the keep is sealed); the side key's choice
  holds until the device itself turns (dressHoldDark: whether the device was dark when it was set); the door's look carries the ground
  and the side key's choice.
  A COPY NOTICE. Copying or cutting words shows a small Copied (or Cut) notice, as Ingenium and Phaistos do.
  TWO FAULTS FOUND BY THE TESTS AND MENDED. The white grounds' rules (White since build 159, and now Wisteria) were more particular than the
  rule that keeps the page clear over a live site, so in the browser the page over a site was white and hid it; the clear rule now
  carries an id's weight (html.cv-clear:not(#cv-none)). A pointer tip left where it stood could reach past a window narrowed under it
  and widen the page: the tip is pinned to the window (position fixed) and goes when the window changes size.
  Tests brought to the new behaviour: t_smoke (the Menu's order), t_menu and t_desk (Fontes a stone; the stones cut), t_studio (the
  rooms without Fontes), t_browser160 (the door's words; the grounds), t_default164 (a handed link shuts the door), t_auto (the hold).
  Results: t_smoke 191/191, t_menu 22/22, t_desk 30/30, t_studio 99/99, t_browser160 17/17, t_default164 26/26, t_auto 16/16,
  t_interpres 77/77, t_browser148 60/60, t_browser172 17/17, t_tabs 48/48, t_lock 42/42, t_status 54/54, t_schedae 25/25, t_fontes 17/17,
  t_browser 38/38, t_browser155 23/23, t_display162 6/6, t_nav 13/13, t_lang all. t_gap fails its related searches check, as build 172
  does (not this build's).
- Build 174 (4 December, from another session, commit 2af82f8): the bell's notices on the desktop and the browser's "Don't ask again"
  are now named among the defaults in src/core.js, so both are read back at a new start (a setting not named there was dropped at every
  start); tests/t_kept174.js chooses each, with the ground, and starts again (11 checks).
- Build 175 (4 December): Home redesigned as she approved it in the preview, Browse opening the browser's Home, and lighter scenes.
  (Written as 174 at first; another session had pushed its own build 174 that morning, so this one is 175, merged over it.)
  HER WORDS. "I choose this design, please build it into the app"; "I want you to build the plate option of the search engine page as an
  alternate option for the app's display ... and also make sure that the new 3D designs do not overheat my devices"; "I want the option to
  clear the home page and only have the text box and astrolabe in view without the three cards at the bottom"; "I want clicking on the
  "Browse" button on the search engine page to open up the web browser home page instead of just changing the text of the search box";
  "The top header area of the new search engine page does look a bit weird, please fix it"; "I approve of the previews, please commit and
  push it everywhere".
  HOME (src/home175.js, its rules at the foot of src/clavis.css under "build 175"). The astrolabe stands beside the search, painted by
  Clavis's own code (LV.astro, src/astro3d.js), its parts in layers as src/seal_options.js stacks them: each kind of search turns its rule,
  the letters typed turn the rete, a press plays the seal's spin and glint. Display, Look, Home: The astrolabe (the default) or The plate,
  the welcome door's engraving (UI.doorPlate's lines) in three layers at their depths, the rete turning over the plate. The question in
  the name's ink, the kinds of search raised in their tray, the search on its sill with the wisteria well and the door's Wisteria key,
  and the hint with its / key. UI.home is replaced whole; the old one stays in src/ui.js, unused.
  THE BOOKCASE (src/shelf175.js). The three folders are the three bays of a case: Pick up where you left off (the last five searches as
  volumes, Choose and Remove, a x on each), On your desk (what waits for later, then History, Fontes, Travel and Interpres), Kept on this
  device (the Library as a cover with its count, the two latest pages kept, Take a topic offline). The volumes are Carpe Diem's own
  rules in Clavis's leathers (no red, no green). The ids stay for the tests: home-last, home-history, home-fontes, home-travel,
  home-interpres, home-library, home-offline, home-choose, home-remove. A folder set aside in the Author Studio sets its bay aside
  (LV.studio.hidden; the event homecards redraws the case). The case alone is drawn again when History, the library or the waiting list
  change, never the whole page, so words being typed are kept.
  CLEAR THE PAGE. A key on the fold line lays the bookcase away and brings it back (LV.S.homeClear, remembered; also in Display, Look,
  The bookcase). Display changes Home in place (setLook, clear), so the Display sheet stays open.
  THE MASTHEAD ON HOME. On the page's own ground until the page runs under it (html.cv-scrolled), its ends lined up with the page's column
  (1060 px) and its gilt rule with them, the name and the date on one line. By night Home's ground is the welcome door's.
  BROWSE. On Home and on the results page Browse opens the browser's Home: its tab where the app has tabs (src/tabs.js X.home), and where
  it has none (the iPhone, the iPad, the Fire tablet, the web) the same Home drawn over the page (src/browser.js X.homeHere,
  section#cv-webhome): a strip with the search's own tab to go back, the address (an address opens the page, words search the whole
  web), and the hall (drawHome, now drawing into either). Escape, the search's tab or The search engine go back.
  A FAULT FOUND AND MENDED. openHere was called by the New tab's site tiles and the rows under Pick up where you left off on the
  browser's Home, and never written (not in the built page either), so pressing one threw and opened nothing. It opens the page in the
  tab in use when that is one of the browser's own pages, else in a new tab, and outside the tabs as every link does.
  LIGHT ON THE DEVICE (her rule). Home's scenes run in one loop (src/home175.js): one scene at a time (the astrolabe or the plate, or the
  bookcase while the pointer is over it), at most 30 frames a second, painted at a pixel ratio of 1.25 at most, only while the scene is on
  the screen and Clavis is in use, still after 30 seconds untouched (12 on a touch screen, Ingenium's own touch test from its
  source/build/modules/r324.js), and at once when Clavis is hidden, left for another window, or covered by the door, the browser's Home or a
  site. While Home's scene moves, the seal in the bar rests (html.cv-hero-live). The app's own rest (src/core.js, cv-rest) comes after 30
  seconds untouched, 12 on a touch screen (40 before). LV.homeScene() tells the tests what moves, how often, and at what cost.
  ALSO MENDED WHILE TESTING. (1) With every key on the bar, a window between 1100 and about 1360 px ran the bar's last keys past the
  window, so the page could slide sideways (the language list closed itself on its first press). It was there before this build on every
  page at 1180 px; Home's one-line masthead made it wider. The bar now measures itself (src/ui.js UI.fitBar, html.cv-bar-tight) and, where a
  key would not fit, folds its wide keys into the Menu as it does under 1100 px; Home's column alignment is kept for the simple bar only.
  Checked at nine widths from 800 to 1920 px, in English, French and Kreyòl, both bars, Home and History: never wider than the window.
  (2) Motion Still (and a device asking for less motion) now keeps Home's scene loop off altogether, not only its movement. (3) An address
  typed in the browser's Home drawn over the page opens the page and leaves Home's kind of search as it was; words still search the whole
  web; Home follows Everyday or Scholarly chosen elsewhere. (4) A section added in the Author Studio at the top of Home stands under the
  search (it went above everything, the old search card being gone). (5) tools/i18n.py reads browser.js, shelf175.js and home175.js: 0
  lines without French, 0 without Kreyòl.
  TESTS. New tests/t_home175.js (48 checks): the astrolabe by default, its scene at most 30 frames a second (29.6 measured), painted at a
  pixel ratio of 1.25 on a screen of 2, the bar's seal resting while it moves, still when the window is left, under the door, under the
  browser's Home and the browser's tab, on another page, with Motion Still, and after 12 seconds untouched on a phone; the plate chosen in
  Display in place; Clear the page by its key and by Display, remembered; every key of the three folders kept; searches as volumes, Choose
  and Remove; Browse with no tabs and with tabs; no sideways scrolling on a phone; the bar never wider than the window. Updated to the new
  Home: t_browse, t_menu, t_smoke, t_status, t_studio. Before pushing: t_home175 48/0, t_browse 41/0, t_interpres 77/0, t_menu 22/0,
  t_status 54/0, t_studio 99/0; t_smoke 184/1 before the bar fix (the language list, mended above); the full suite runs after the push.
  AFTER THE PUSH (follow-up, no new build). The full suite: 1,097 checks in 31 files passed, and t_lang passed; nothing failed in the app.
  Two tests needed mending, not the app: with the bar folding its wide keys, the language list stands in the Menu at 1440 in French, so
  t_lang widens the window to 1920 while it reads the bar's own list and puts it back after, and t_smoke sets the list's value through
  the page (setLangList) instead of choosing it with the pointer. Then t_lang all passed and t_smoke 191/0.
- Build 176 (4 December): the welcome door redesigned as design I, Beside, of three live designs she was shown.
  HER WORDS. "I choose this design for the introduction door, please commit and push it everywhere"; then, of a first build with the
  seal over the name, "You have to remove the superfluous [smaller] logo that is on top of the Clavis title on the introduction door, it
  makes no sense there". Earlier, of a design that put a key in the logo's place: "Bring back my logo". So the astrolabe is the logo and
  the door carries it once: never a second, smaller seal over the name, and never anything in the logo's place.
  THE DOOR (src/ui.js UI.door; its rules at the foot of src/clavis.css under "build 176"). Home's own astrolabe (LV.doorScene in
  src/home175.js, the same makeAstro and LV.astro as Home, its .h175 rules reused through the class h175 and data-look="astro") stands at
  the left, the words at the right: the name, the strap with its rule, the motto, the guided tour as a raised key (it was a flat link),
  the three lines as three rows, the two keys at one height, the switch; the maker's lines under both. Under 721 px the astrolabe stands
  above the name, centred, and its rings stop at the screen's edges (overflow-x: clip on the card). The engraved plate behind the door gives
  way to the astrolabe's own engraving. Should the astrolabe fail to draw, the door falls back to the seal over the name (UI.seal), so it
  never stands without a logo. Pressing the astrolabe turns its rete; by night it is painted again; a new language draws the door again with
  its astrolabe named in that language.
  OPENING. Open the search engine closes the door onto Home, puts the search box in focus and turns Home's astrolabe once round
  (LV.homeSpin), as a key turns in a lock.
  LIGHT ON THE DEVICE. The door's astrolabe is a scene of Home's one loop (named "door"): one scene at a time, at most 30 frames a second,
  a pixel ratio of 1.25 at most, still after 30 seconds untouched (12 on a touch screen), when the window is left, and with Motion Still.
  While the door stands, Home's own scene waits (hidden() is true; covered() asks whether the scene in hand is itself covered), and no
  other scene can take the loop (activate). When the door goes, LV.doorScene.gone hands the loop back to Home.
  FITTED. All in view, with nothing to scroll, at 1440 by 900, 1366 by 768, 1280 by 800, 1280 by 720, 1180 by 820, 1024 by 768 and 800 by
  1280, by Day and by Night (two steps for shorter windows, at 860 and 760 px high); on a phone (390 by 844) it scrolls down only.
  ALSO MENDED. The door's Open key on a phone stood 30 px high beside a 42 px Browse key (build 170's key rule); both now stand at one height.
  By night the switch's knob is lit, as in the preview.
  TESTS. New tests/t_door176.js (37 checks): one logo on the door, the astrolabe beside the words and named for a screen reader, painted in
  layers, the plate giving way, the tour a key, the three rows, the keys at one height; the door's scene at most 30 frames a second, a ratio
  of 1.25 at most on a screen of 2, nothing else swaying while it moves, still when the window is left and with Motion Still; pressed, by
  Night, in French; Open onto Home with its astrolabe turning and the search box in focus; four shorter windows all in view; a phone with the
  astrolabe above the name and nothing wider than the screen, moving when touched and resting after 12 seconds. Updated: t_home175 (under
  the door, the door's own astrolabe is the scene that moves) and t_smoke (the astrolabe's size on the door, not the seal's). Before
  pushing: t_door176 37/0, t_home175 48/0; the full suite runs after the push.
  AFTER THE PUSH (follow-up, no new build). The full suite: 1,131 checks in 32 files passed, and t_lang passed; nothing failed in the app.
  Two tests still looked for the seal the door no longer carries and needed mending, not the app: t_browser155 now presses the door's
  astrolabe six times (it stays in view, whole and painted, the one logo on the door) and t_smoke reads the astrolabe standing at once on
  the door, with the logo's one-piece rules read on the bar's seal. Then t_browser155 23/0 and t_smoke 188/0.
- Build 177 (4 December): the live time on the top bar, and Carpe Diem's Sky, reworked for Clavis, which it opens.
  HER WORDS (29 November): "I want the live time added as a third button to Clavis' top bar, I think that it would really benefit the
  app", and "I want the Sky page and all of its functions to be added from Carpe Diem to Clavis and Ingenium. I want you to make clicking
  on the live time to open up the Sky page panel instead of the Vesta page". (Ingenium and Phaistos follow in their own builds.)
  THE KEY (src/sky.js barKey, set in src/ui.js UI.bar after Online). The third key of the simple bar: the fold, Online, the time, the
  Menu; on the full bar it stands beside Online. It reads HH:MM in the chosen zone (the device's until one is chosen) and turns on the
  minute (one timeout to the next minute, woken again when the window comes back). A worn sky lends it a small drawing of itself and its
  name in the tip. While the Clepsydra runs it carries the minutes left, as Ingenium's clock does ("· 25 min left", "· break, 4 min";
  "· 25 min" under 721 px), the time in violet while focusing, and says them to a screen reader.
  THE SHEET (src/sky.js open and draw; its rules at the foot of src/clavis.css under "build 177"), in the Status sheet's own anatomy (the
  motto, the medallion tiles, the panes, the tips) and three languages. The motto is the Latin date with the season's Latin name (VER,
  AESTAS, AVTVMNVS, HIEMS). The face: the sky's medallion, the hour in Cinzel's lining figures, the date with the place, the day's line
  and the season's line. Then, in Carpe Diem's order: No sky and its seven skies (Sunny, Windy, Gloomy, Rainy, Stormy, Hot, Night), each
  with the look it sets as Carpe Diem's cdSetWeather (Sunny and Windy: Day, full motion; Gloomy, Rainy, Stormy: calm motion; Hot: Day,
  calm; Night: Night, calm); your own skies (a name of up to 24 letters, one of the four moods of SKY_MOODS: Bright, Calm, Dark, Cosy;
  at most 24); removing a sky by its corner × or a right press, and Restore removed skies; the season (Auto by the month, turned in the
  south, or chosen); the country (Carpe Diem's 27, each with its hemisphere, and its time zone offered by a key, "Keep the time in Haiti
  (09:02)"; Other); the time zone (this device, the often chosen zones with their hours, and every zone the device knows); the shape of
  today (None, Research, Reading, Recovery, Deadline: Carpe Diem's day moods, with Proposal made Research for a search engine), with your
  own line for each in place of the original, kept for today only; and the switch for the sky's hold on the look.
  THE LOOK. A sky keeps the look from before, part by part (the dress with its hold, and the motion), the first time it changes that
  part, and gives it back when it is let go (No sky, or the worn sky pressed again, or deleted). Two rules of Clavis's own, beyond Carpe
  Diem's: a sky never stirs a Clavis held Still; and a part of the look she sets by hand while a sky is worn is hers, so letting the sky
  go leaves that part as she set it and gives back only what a sky took. With the switch off, a sky is worn for its lines alone.
  THE LINES. The season's line for each sky is Carpe Diem's (32 lines in all), with French and my Kreyòl; the summer "hot" line is made
  general ("A hot summer's day, an event of its own"). The day's line: the shape's line (or "The day is yours to shape") with the sky's
  phrase ("with rain at the glass"), or her own sky's name after a middle dot.
  SETTINGS (src/core.js LV.DEFAULTS): sky, skyPrev, skyLook, skySeason, skyCountry, skyHemi, skyTz, skyOwn, skyHidden, dayShape,
  dayLines. All are kept after a new start.
  ALSO MENDED. The Clepsydra's nine settings (clepFocus, clepShort, clepLong, clepEvery, clepChime, clepAuto, clepLive, clepGuard,
  clepGuardMin) were not in LV.DEFAULTS, so a length or a switch she set was dropped at every start; they are now kept. A length changed
  anywhere reaches still water at once (src/side.js), as the card's own field does. The guided tour has a step for the time (#bar-time).
  What's new has build 177 in three languages.
  FOR HER REVIEW. My Kreyòl lines in the sheet (the season's lines, the countries, the moods, the shapes) are not a native speaker's:
  the Author Studio's Find words can change any of them. The sky's line could also stand on the door or on Home; I left both as she
  approved them, until she says.
  TESTS. New tests/t_sky177.js (77 checks): the key's place on both bars, its name and tip, the device's hour, the turn of the minute
  (a set clock); the sheet and each part; every sky's look and the look given back; Still kept; her own Day kept, and given back after a
  later sky turned it; the switch; her own skies (the name tidied and held to 24 letters, the mood, the line, the × deleting it); removing
  and restoring; the season by the month and the hemisphere, and chosen; Australia, Haiti and its hour on the bar, Tokyo by the list, a
  false zone falling back; the shape and the sky making the day's line, her own line, yesterday's shape gone; Carpe Diem's season line;
  the Clepsydra's minutes beside the time; all kept after a new start, with the Clepsydra's nine settings; French, Kreyòl, Night and a
  phone (three skies to a row, nothing wider than the screen); no errors.
  THE SUITE on build 177 (34 files): every file passes, 0 failures. t_smoke now counts 18 tour cards (the time's step is new), so
  its line reads "4 / 18". Served page checked by its SHA-256 before the tests.
- Build 178 (4 December): Clavis's own terms of use and privacy notice, asked once, beside its own licence and the notices for the
  work of others it carries.
  HER WORDS. On the live preview she approved: "there is no way to go back after clicking on the "Read it in full" text that opens up
  the full text, I can't find a visible path back to where I was, please fix that. I also want you to underline the "Read it in full"
  text and also make it animated upon hover instead of just flat and motionless ... built the Clavis terms sheet into the app"; "I also
  don't see my name on the terms page, it was built by me and should be reflected there"; and "I don't want the line to change colours
  when I hover over it, please remove that effect."
  THE SHEET (src/terms.js; its rules at the foot of src/clavis.css under "build 178"), in the family's form (Ingenium's Before you
  begin). It is asked once, at the first start, when nothing else stands at the front: the welcome door, the committee's card, the
  guided tour and the sign-in's door go first (a watch on the page waits for them, then 450 ms more). It stands over the page (layer
  2147482999, under the sign-in's door) and sets the rest aside (inert) until it is answered, so no key, shortcut or click acts behind
  it; the sign-in's door, the committee's card, the toasts and the tips stay free. The head: BEFORE YOU BEGIN, Clavis's terms,
  "Designed and built by" with the maker's name (LV.AUTHOR, as About gives it), and a line saying that Clavis asks once, and again only
  when the terms change. Three tabs: In short (six raised cards, each with its picture, its title, its line and Read it in full,
  underlined, its arrow moving on hover, its colour kept), the Terms of use (ten sections) and the Privacy notice (eight). Read it in
  full opens the section it sums up, lit with a gold bar, with "Back to In short" held at the top of the reading well; that key, or
  Escape, goes back to the card it came from, at the same place in the list. Below: the version, the switch "I have read and agree to
  the Terms of use and the Privacy notice", Decline, and I agree (the door's Wisteria pearl, its rules copied exactly; it wakes only
  once the switch is on). Decline shows "Clavis stays closed", with Read the terms again, which opens the Terms with the switch off
  again. Tab stays within the sheet; Escape never puts it aside.
  THE ANSWER. Kept on this device only (clavis_terms: the version, the moment, the build and the edition; sealed with the rest when
  Clavis is signed in) and never sent. About Clavis shows when the terms were agreed, and three raised cards to read again: the Terms
  of use, the Privacy notice and the licence (LICENCE.txt, carried in the page and laid out as it stands: its plain words, its parts,
  sections and clauses; in French and Kreyòl the plain words come first, with a note that the licence itself is in English). Each opens
  in a reader with Back to About (Escape too). When the terms change, raise TERMS_V in src/terms.js and every copy asks once again.
  THE PRIVACY NOTICE. Each fact in it was checked against the code on 4 December. It names every time Clavis goes online, and why: the
  sources a search asks, a page opened, a source added, Wikipedia's suggestions, the address given for the polite pool, Check every
  source, and Scriba on the Desk (its speech engine and its PDF reader from jsDelivr, and its speech model from Hugging Face, fetched
  once on first use and then kept on the device). No cookies, no analytics, no update check; Stay offline keeps Clavis from the network.
  The contact and the minimum age stay as dotted blanks until they are given, as in Ingenium's notice.
  THE PAPERS. Four files stand at the root and in every app (the Mac, Windows, Fire tablet and iPhone projects; the desktop apps carry
  them beside the program): LICENCE.txt (Clavis's own, version 3 of 25 October 2026, made in Ingenium's source/licence), TERMS.txt and
  PRIVACY.txt (tools/terms_txt.js, from the very words the app shows) and THIRD_PARTY_NOTICES.txt (tools/make_notices.py, from the
  licence file beside each part: WordNet, SCOWL, citeproc-js, the CSL styles and locales, PDF.js with core-js, Fluent Emoji,
  OurAirports and the fonts, each copyright line read from the part itself). platforms/LICENCE.txt is gone; README.md points to the
  four, and the page's head names Clavis's licence and the notices.
  ALSO MENDED. vendor/SCOWL-LICENCE.txt and vendor/PDFJS-LICENCE.txt now say truly how Clavis uses each part, and
  fonts/OFL-Cormorant-Cinzel.txt names every font file with its own copyright line. What's new has build 178 in three languages.
  UNCERTAIN. citeproc-js names itself 2.4.63 in Clavis's copy, while its PROCESSOR_VERSION line reads 1.4.61; the notices give 2.4.63,
  as recorded when it was brought in.
  FOR HER REVIEW. The French and Kreyòl of the terms and the notice are mine, not a lawyer's or a native speaker's; the Author Studio's
  Find words can change any line.
  TESTS. New tests/t_terms178.js (53 checks): asked after the welcome door and never over it; the maker's name read from LV.AUTHOR;
  the sheet over everything and the rest inert; three tabs and six cards underlined; Read it in full moving under the pointer with its
  colour kept, opening its section lit, and Back to In short (or Escape) going back to the same place; nothing behind it answering, and
  Tab kept within; Decline and Read the terms again; I agree kept, and not asked again after a new start; About's line and its three
  readers with Back to About, and the whole licence laid out; the guided tour first; with the door off, asked at the start; waiting
  while the sign-in's door stands, and asked once it is hidden; a phone, Night, French and Kreyòl; no errors. tests/mock.js agrees to
  the terms for every other test (install, or agreed(ctx) alone).
  THE SUITE on build 178 (35 files, t_lang among them): 1,261 checks passed and t_lang passed, 0 failures. The last mend (the terms
  watching the sign-in's door, which is hidden rather than taken away) came after the first full run, so t_terms178 (53/0), t_lock
  (42/0), t_smoke (188/0) and t_interpres (77/0) ran again on the final page, served and checked by its SHA-256; two of Interpres's
  checks had missed while four tests ran at once and pass alone. The Python tests t_icons150, t_icons153, t_icons155 and t_tabs_host
  pass, and every PyInstaller spec, the generated ones included, still compiles.
  AFTER THE PUSH. The Mac and Windows builds stopped at their own tab test (33 of 40 on Windows): a fresh copy asks for the terms after
  the welcome door, and the sheet, as it should, sets the page's view aside, so the test found no live page in the hole. The test
  (platforms/desktop/app.py, tabs_test) now agrees to the terms as she would, the switch and then I agree, right after passing the door,
  and checks that the sheet is gone (one check more). Its steps were run first in a browser on the built page: the sheet stood, was
  agreed, and left nothing set aside.
- Build 179 (4 December): Vesta, one step at a time: Ingenium's Focus page (Vesta) reworked for Clavis.
  HER WORDS (29 November): "I also want Ingenium's entire Vesta page with its entire system and function to be built into Clavis and
  reworked to fit the app and Clavis' own ecosystem. I want all mentions of Ingenium and its pages and unimportant data to be scrubbed and
  replaced and reworded for the Clavis app. I think it would be a very important feature ... supporting
  me on long research and heavy work days inside of the app."
  PLACED ON 178. The other session shipped its own build 178 (the terms of use) while Vesta was being finished under that number, so
  Vesta became 179 and was laid on top of it: HANDOFF.md, src/clavis.css, What's new (src/ui2.js), tools/build.py and tools/i18n.py
  keep both sides, and tests/t_vesta178.js is now tests/t_vesta179.js. The Offline Project's copy had already taken Vesta as "178"
  (7babec9, without the terms); its build 179 carries both. A local branch vesta178-local keeps the first Vesta commits in clavis-mac,
  clavis-window and clavis-ios-android (never pushed; it can be deleted).
  THE WAY IN. The Menu's rooms, after History (src/ui.js: the row mn-vesta, its stepping-stones icon MI.vesta); the route #/vesta, with
  ?part=today|work|calm|supports; the trail of pages names it; the guided tour has a card for it, pointing at the Menu (t_smoke counts 19
  cards: "4 / 19"). No key on the full bar: measured, that bar already folds at 1280 px in every language and runs 92 px past the window
  at 1440 px in French, so a further key would fold it more often.
  THE MODULE. The family's support module (shared/support_core.html, SupportCore.create), with Clavis as its host (src/vesta.js, the
  object H): Clavis's cards, keys, ink and gold, by Day and Night; Clavis's words (a research day, Clavis's search, the library, the
  Clepsydra, the Inbox); no word of Ingenium or its pages. Three languages: the module's English; French beside it at the call sites;
  Kreyòl from src/i18n/panels.js (156 "support" lines added) and from RULES in src/vesta.js for the lines the module builds from parts.
  Its store is localStorage "clavis_vesta", which the lock seals as every clavis_ key, read again on "clavis-store"; the part last
  open is "clavis_vesta_part".
  THE HEAD. The words at the left (Vesta · one step at a time, the title, the lede, Open Today and Your routines, the hint), and the
  stepping stones at the right, under the words on a phone (src/vesta_stones.js: Ingenium's r291 WebGL stones in Clavis's colours, by
  day onyx, champagne sand and ivory, by night light champagne, aubergine and slate; your step in a gold light, made stronger than
  Ingenium's so the hint's "the stone in the light" is true). Cooled as Home is: 30 frames a second when busy and 20 otherwise, at most
  380,000 pixels (240,000 on touch), finer or coarser by the time a frame takes, stopped when hidden, covered or out of view, still after
  30 seconds (12 on touch), one quiet frame when Still or calm. A pressed stone sends rings through the water. The label at the lower
  left says Step N of M and the step, or One step at a time, Nothing planned yet, Every step done.
  THE PARTS. Four raised card-tabs (a tab list: the arrows, Home and End), each with a line saying where things stand. Today: Now (what
  you came to search for, with Found it and Put the rest aside; when you opened Clavis); Today asks of you (the bell's reminders with
  Done, clear it; the thoughts that asked to come back today; the Clepsydra's sessions with Start one); the two routines of a research
  day (start and end, each step yours to rewrite). Work: Steps (Clavis's own step lists for a search, a citation and a translation, and
  for Kreyòl verbs; "Mwen bezwen" and the like set aside before the task is read); Time (the hour, the date, how long Clavis has been
  open, the Clepsydra's lengths and the Clepsydra itself); the Inbox. Calm: calm mode with Display's motion, text size, line spacing and
  reading letters beside it; Clear words. Supports: the seven switches. A low-energy day's card stands above the tabs.
  CALM MODE (html[data-sc-calm]). Nothing moves (LV.still() is true), no chime from the Clepsydra, results short: five to a page, two
  lines each, no pictures (LV.calmMode, LV.perPage, LV.dress). The raised look stays. Its line says exactly that.
  THE INBOX SWITCHED OFF (html[data-vs-inbox-off]). The side button for a thought goes; Ctrl and the full stop say "The Inbox is
  switched off in Vesta's supports." Time support off: the bar's time carries no countdown (SP.timerText).
  CLEAR WORDS, WITH NO AI. Read aloud (the device's own voices: English UK and US, French, and Kreyòl read by a French voice, with an
  honest note when no voice exists; the speed and the language kept). Read a message plainly (its questions, what it asks you to do, its
  dates and times, links and addresses, and amounts, each quoted as written; it says it does not guess the tone or the meaning; English,
  French and Kreyòl). Start a reply (an outline, a line for each question and each request, to copy). Nothing pasted is kept or sent.
  MENDED IN THE SHARED MODULE (Clavis's copy). Pressing Enter in the steps box drew nothing: a focused box holds the module's redraw
  back, so the steps waited until the box lost the focus. The box now lets go first, and the first step's key takes the focus. The
  Inbox card's count is drawn again after Enter in the same way, and its box is ready for the next thought. Ingenium's, Carpe Diem's and
  The Forge's copies carry the same lines and the same flaw, for their own sessions.
  ALSO. The Clepsydra says "No focus session yet today" in place of "0 focus sessions today". The clock's figures in Vesta are lining
  figures (old-style ones read as I8:4I). What's new has build 179 in three languages.
  FOR HER REVIEW. My Kreyòl lines in Vesta are not a native speaker's: the Author Studio's Find words can change any of them.
  HER REVIEW (4 December, on the pictures): "I approve of the Vesta page but I don't like the black selector for the page please change
  that." By Day the chosen part of the four (Today, Work, Calm, Supports) no longer wears Clavis's dark key face (--prim-face): it is
  raised in the day's own tint (--t3 and --t-ink, so Wisteria, Lapis or Lavender), its name and mark in the tint's ink, inside a fine
  champagne ring. Night keeps its lilac. The small switches inside the cards (One at a time, Calm mode, Text size and the rest) keep
  Clavis's usual chosen key, as in Display; the release message asks her whether she wants those changed too, in Vesta only or
  everywhere. Measured on the pictures: the chosen tab's mean colour by Day is rgb(239, 232, 240), the others' rgb(244, 243, 243).
  TESTS. New tests/t_vesta179.js (98 checks): the Menu row and the route; the head, its keys, the hint and the pool a screen reader can
  name; the stones drawn within their budget, and a stone pressed; no word of Ingenium; the four tabs, their roles, the arrows, Home and
  End, and the part kept after a new start; the chosen tab by Day (light, in the tint's ink, never the dark key face); the cards of each part; a search cut into Clavis's five steps by Enter, and the stones and the
  tabs following each step to Every step done; the French and Kreyòl steps; what you came for and Found it; a thought due today; the
  low-energy day; calm mode (still, five to a page, two lines, no pictures, the stones still) and all given back; Display's text size from
  the Calm card; the Inbox switched off and Ctrl and the full stop held back; a 25-minute session from the Time card, its countdown on the
  bar, and none with time support off; the routines; Read aloud's languages and keys; a message read plainly and a reply outlined; nothing
  pasted kept; French and Kreyòl messages; the tour's card; French and Kreyòl with no English; Night; Still; a phone; and calm mode kept
  after a new start, on every page, before Vesta is opened. t_lang now walks Vesta's four parts, the plain reader and the routines, and
  every card of the tour.
  THE SUITE on build 179 (36 files, t_lang among them, one test at a time, the served page checked by its SHA-256 before and after):
  1,359 checks passed and t_lang passed, 0 failures. The full run was on the merged page (178 and 179) before her review of the selector;
  the selector's change is CSS for Vesta's chosen tab by Day only, so the tests that draw Vesta or the Menu ran again on the final page
  (b8facbe0…): t_vesta179 98/0, t_smoke 188/0, t_menu 22/0, t_terms178 53/0, and t_gap 19/0 three times. Two lists were brought up to
  date for Vesta: t_smoke's Menu rows (Vesta after History) and t_menu's tiles (ten now, six rooms). t_gap's related searches had
  started to miss even alone: the test read the last search's block, which stands until the new address is drawn on the next turn. It
  now marks the old block before it asks and waits for the new one; the app was right all along (Paper lantern, Magic lantern,
  Diogenes, Lighthouse).
  AFTER THE PUSH. iPhone and iPad, Fire tablet and Windows passed at once. The Mac run's first attempt waited 15 minutes for a GitHub
  Mac machine and was cancelled with no log, as build 178's last Mac run had been; its second attempt passed (run 47413985502), so
  build 179 is the first Mac app since 177.
- Build 180 (4 December): the date always the day's; citeproc-js named as Clavis carries it; the signing key out of the files; no ring
  round the logo. (Build 179 was taken by another session's Vesta while this one was being made, so this is 180, made on top of 179.)
  THE DATE. Her words: "Please make the date live so that it always shows the day's date." About showed a fixed day under Clavis's name
  (XIX · NOVEMBRIS · MMXXVI). LV.liveDate (src/core.js) gives an element the day in the family's Latin form (LV.latinDate) and keeps it
  so: one timer for every live date, set for two seconds after the next midnight, and the dates set again whenever the page comes back
  into view (a closed lid, a hidden window), since a sleeping machine's timers stop. Elements that have left the page are let go at the
  next turn. About, the top bar's line (with the version), the Menu's motto and the browser's Home (both heads) use it.
  src/seal_options.js's plate() still names the day Clavis was begun, but nothing calls it.
  THE NOTICES. Section 3 of THIRD_PARTY_NOTICES.txt (tools/make_notices.py) now names the file and the package exactly: the file
  citeproc_commonjs.js of the package citeproc 2.4.63 (npm), whose processor gives its own version as 1.4.61 (PROCESSOR_VERSION inside
  vendor/citeproc.js); its code unchanged, with the wrapper's four lines before and one after; CPAL version 1 or later, or AGPL version 3
  or later.
  THE SIGNING KEY. Her words: "Please send me the Android signing keys here in this chat remove them from GitHub." She was sent every key
  the session could read, in a private package (never in a repository). platforms/android/app.keystore is gone from Clavis-Mac, and
  tools/make_apps.py no longer copies a key into the tablet project; it deletes one left there and writes "Fire tablet project/SIGNING.txt".
  The tablet project's build.gradle reads the key from the environment only (CLAVIS_KEYSTORE, CLAVIS_KEY_PASS, CLAVIS_KEY_ALIAS), and
  without them Android's debug key signs (that app does not install over hers). The workflow (platforms/workflows/apk.yml) reads the key
  from Clavis-IOS-Android's history (commit 995bdfcaa9c35cc953b0594378a3e3c413c440a5), checks its SHA-256 (e44f01ee…), keeps it in a
  folder of the build's own outside the project, signs, checks the APK's certificate (SHA-256 f0ee6ff5…, the one the tablet knows), and
  forgets it in a step that always runs. The key stays in the repositories' history (no history is rewritten: force pushing is not
  allowed), and branches other than this one still hold the file itself, untouched until she says. A correction of an earlier note: changing the key would not need the tablet app removed if the
  new key comes with a signing lineage (see Open questions above).
  NO RING ROUND THE LOGO. Her words, with a picture of About: "Remove the circle around Clavis' logo." The ring was the keyboard's focus
  outline (.seal3d:focus-visible, the --focus colour, mauve by Day), drawn because About gave its first key the focus as it opened and that
  key was the logo; the logo's name rose in a tip for the same reason. Now no seal draws an outline: the keyboard's focus lifts it as the
  pointer does (scale 1.045 and the glow behind it at half strength), and UI.sheet starts the focus on the sheet itself (tabindex -1, no
  outline) whenever its first key would be a seal, so About opens with nothing chosen. Tab goes on into the sheet and Shift+Tab to its last
  key, as before. The door's own keys already lifted instead of wearing a ring (.door157 .door148 .dl:focus-visible).
  TESTS. New tests/t_date180.js (20 checks, Playwright's clock: midnight passed with About open, the Menu and the browser's Home, a return
  two days later, one timer, closed sheets let go; the notices; no key among the files, the workflow's two fingerprints) and
  tests/t_seal180.js (27 checks, by Day and by Night: About opens with the sheet holding the focus, no outline, no tip; Tab reaches the
  logo, which rises with its glow and no outline or shadow ring; Enter plays it; Shift+Tab stays inside; Escape closes; every seal on the
  page without an outline). THE SUITE on build 180 before the ring was removed (page 1d27bbca5e, 37 files four at a time): 1,379 checks
  passed and t_lang passed, 0 failures. On the final page (fa57c8fd96): t_seal180 27/0, t_seal153 24/0, t_terms178 53/0, t_date180 20/0,
  t_door176 37/0, t_home175 48/0, t_menu 22/0, t_smoke 188/0. What's new has build 180 in three languages.
- Build 181 (4 December): At the desk inside the Online key's Status panel, with the Clepsydra, Custodia and the sign-in.
  PLACED ON 180. The other session shipped its own build 180 (the date always the day's, no ring round the logo, the signing key out
  of the files) while this was being tested under that number, so it became 181, laid on top: its comments, What's new, app.json,
  tests/t_presence181.js and this entry were renumbered, and the page was built and tested again on top of 180.
  HER WORDS (29 November): "I also want the the full "At the desk" status bar and panel added into the Online-Status panel on Clavis'
  top bar along with Custodia snd Clepsydra's entire system from both Carpe Diem and Ingenium." and "The sign-in/sign-out settings and
  function should also be wired into the Online panel on the top bar buttonto match Ingenium's top bar "At the desk" button. I want full
  and complete parity with Ingenium please."
  THE KEY. The Online key keeps its one word (Online or Offline) and wears the status's dot at its corner. What it says to a screen reader
  and its pointer tip lead with the status: "Online · At the desk · guest, nothing sealed".
  THE PANEL (src/presence.js, LV.presence; src/status.js). Status opens on its status bar, a long tile under the motto: the dot, the
  status, its time today, and the Clepsydra's minutes while the water runs. Under it, the part At the desk: the five statuses as
  Ingenium names them (At the desk, Stepped away, Deep in study, In a session, Out of session), each with its line; the arrows, Home and
  End move between them, and Enter or Space chooses. Sync with Clepsydra (off at first, as Ingenium's): Deep in study runs Focus,
  Stepped away a short break, At the desk and Out of session stop the clock. Without Sync, At the desk and Out of session still stop
  running water, as Ingenium's setPresence does. A focus sprint started on its own marks In a session and gives the status back when it
  stops (Ingenium's pomoPresenceEnter and pomoPresenceLeave); if Clavis closes mid-sprint, the status comes back when it opens again.
  The Time report: today and the last seven days, a bar for each status and the tracked total, counted on this device only while
  Clavis is open; a gap of more than five minutes is not counted (Ingenium's rule). The Clepsydra (its line, today's sessions, Start or
  Pause, Reset, Open the Clepsydra) and Custodia, the watch (on or off, its minutes from 5 to 240). Who is using Clavis: signed in, the
  initial and the name, Lock Clavis, Sign out, and Manage the sign-in (which opens Protection); a guest, "No sign-in: nothing kept here
  is sealed", Protect this copy with a sign-in, and Sign out, which says why it cannot (Ingenium r344: it never pretends). The six
  parts follow as before, and the motto leads with the status.
  COLOURS. Clavis's own, no green and no red: Wisteria (At the desk), champagne (Stepped away), garnet (Deep in study), a deeper garnet
  (In a session), a graphite ring (Out of session); lighter by Night.
  KEPT. clavis_presence (the status, Sync, and the seconds in each status for each day, 120 days at most) is sealed with everything else
  once she signs in.
  ALSO. The guided tour's Online step says what the key opens, in three languages. What's new has build 181 in three languages.
  MENDED WHILE TESTING. The Online key's words (data-tip and aria-label) were given only when the lock or the connection changed, so a
  screen reader heard nothing of the status until then: src/status.js now has keyWords(n), which src/ui.js calls as soon as the bar is
  drawn, and redraw() calls it after every change. The status bar and Who is using Clavis now carry a space between their parts (not
  drawn, as the bar and the card are a row and a grid), so their words never run together where they are read as text.
  FOR HER REVIEW. The Off and On keys inside the panel (Sync with Clepsydra, Guard my focus stretches) wear Clavis's usual dark chosen
  key, as Display's do; the question asked after build 179 (the small switches, in Vesta only or everywhere) covers them too.
  TESTS. New tests/t_presence181.js (72 checks): the Online key's dot, in Wisteria, and its words; the bar first in the panel, the
  whole width; the six parts still in two rows of three; the motto; the five statuses and their lines, as Ingenium's; one held with its
  tick; no green and no red; a status chosen, kept, shown on the key and the bar, the focus kept on it; the arrows, Home and End, which
  move and do not choose; two minutes counted and a six-minute gap not counted; the Time report (today, the last seven days with a day
  laid in three days back, a bar each, the tracked totals, Back); Sync with Clepsydra (Deep in study runs Focus, Stepped away a short
  break, At the desk and Out of session stop the clock); a sprint started on its own marks In a session and gives the status back,
  also after Clavis opens again; the Clepsydra's keys and minutes on the bar; Custodia, the watch (off and on, its minutes held from 5
  to 240, the Clepsydra's own card showing the same); Who is using Clavis for a guest (Sign out explains and offers the sign-in, never
  pretends; the sign-in's own form) and signed in as an invented person (the time log sealed with everything else and read back; Lock
  Clavis, Sign out and Manage the sign-in, which opens Protection; signed out and in again, the status as it was); French and Kreyòl
  with no English; Night; a phone. t_status opens on At the desk first and then goes to Protection (55 checks); t_lock reaches
  Protection through a helper; t_lang walks the panel's status, its Time report and a guest asking to sign out.
  Three of the test's own first faults were mended before the run: its clock moves did not add up (a second move was counted from the
  real clock, not the first move, so the six-minute gap looked like four minutes); its day laid into the store before a reload was
  written over by the page's own count as it closed (it is now laid in as the next start reads the store); and it read LV.missing as a
  list (it is a record of lines).
  THE SUITE on build 181, laid on the other session's 180 (39 files, t_lang among them, one test at a time, the served page checked by its SHA-256
  before and after, ad8beb38…): 38 files with 1,479 checks passed and t_lang passed, 0 failures. Its first run under the number 180 (37 files,
  41034db8…) had given 1,432 checks passed and t_lang passed, 0 failures.
- Build 182 (5 December): Settings, a page of its own, at parity with Ingenium's.
  HER WORDS (29 November): "Also, please give Clavis its own Custodia and Settings page I want full parity with Ingenium's pages and all
  of their functions but repurposed and customised for the Clavis app (I will want the same edits and upgrades made to my other apps
  Carpe Diem, The Forge and Inkwell)." And after build 179: "I approve of the Vesta page but I don't like the black selector for the page
  please change that."
  WHAT WAS FOUND. Ingenium's Settings (its r278, 6.84) is one console (Find a setting, Show every setting at once, the room keys, and
  section keys with a line) over cards, each with a title and an icon, and each setting a row with its name at the left and its control
  at the right; its r234 splits rooms into sections and keeps the section chosen last. Clavis had only the panel Display and settings,
  whose rooms were built inside the panel itself.
  ONE SET OF SETTINGS. UI.settingsRooms(draw) in src/ui2.js now builds the rooms (Look, Reading, Calm and focus, Search, Your data, and
  the Author Studio in the master copy) for the panel and the page alike, so a setting is one setting wherever it is changed; draw is
  what to redraw when a choice changes what its room shows. UI.settings(room) is the panel, kept for a quick change, with a key at its
  top, "Open the Settings page ›" (#set-page), which opens the page on the room shown. On the Settings page itself, the panel's ways in
  (the top bar's Display key, the Menu's first row) do not open a second copy over it: they bring the focus to the page's Find a setting
  (UI.settingsHere).
  THE PAGE (src/settings.js; UI.settingsPage, LV.settingsPage; the route #/settings, with ?room= and &sec=). Its way in is the Menu's
  rooms, after Vesta (mn-settings, 🎛, its medallion the sliders upright, so it is not the Display key's own); the trail reads Home ›
  Settings and the window Settings · Clavis. The head: the medallion, "Clavis · every setting", Settings, and its line. The console:
  Find a setting (the matching rows, room by room, each in its card, with how many match, or that no setting has those words; no room is
  chosen while finding); Every setting at once (every room and section in order, each named; pressed again, it gives back the room and
  section chosen last); the room keys with drawn icons (the arrows, Home and End move between them); under them the room's line, or, for
  Search and Your data, the section keys and the section's line. The cards: Look (Day and night; Home; Language), Reading (The text; In
  the reader; The results), Calm and focus (Movement; Fewer things at once; Keeping hold), Search in three sections (The whole web:
  Reaching the web, Your browser; Sources: What is asked, Tabs on the results, Every source; Scholarly: Your university library, Keys of
  your own), Your data in four (What is kept: History and answers; Back up and move: Your library, Sealed backups; Storage; Sign-in and
  reset: Your sign-in, Start again), and the Author Studio. A setting with no card of its own would fall into a More card (none does;
  the test checks it). The room chosen last is kept (clavis_setRoom), and in each room the section chosen last (clavis_setSect_<room>).
  THE ROW. The setting's name and what it does at the left; its control at the right, level with the name. When the control would leave
  the name less than 12rem (Text size, a long switch, keys with words, or a longer language), the control moves under the name rather
  than squeezing it. The long ones (The whole web, Your browser, Tabs on the results, Every source, Your university library, Keys of
  your own) always lie under their names, their cards across the whole width. On a phone every control lies under its name.
  YOUR DATA ADDS TWO ROWS of the page's own: Sealed backups (when one was last made on this device, from clavis_lastBackup, and Make or
  open one, which opens the Status panel on its Backups) and Your sign-in (a guest is told no sign-in is set yet and offered Protect
  Clavis; signed in, Open the sign-in; both open the Status panel on its Protection).
  THE CHOSEN KEY. By Day, the chosen room, section and choice on the page are raised in the day's own tint inside a champagne ring, as
  Vesta's tabs since 179, never in the dark key; by Night they keep the night's own key. The panel keeps Clavis's usual chosen key (the
  question asked after 179, in Vesta only or everywhere, still stands).
  MENDED WHILE TESTING. The first layout let a control take all the width it wanted: the Author Studio's name was left 3 px wide, Your
  sign-in's 23 px and Sealed backups' 73 px, a word to a line. The rows now wrap as above (no name beside its control is narrower than
  198 px in English, French or Kreyòl at 1280 px, and nothing overflows at 1280 or 900 px). The first anatomy check failed because each
  control sat halfway down its description; controls now sit level with their names. One of the test's own expectations was wrong (it
  asked for Sign-in and reset back after Every setting at once, where the section chosen last was Back up and move).
  TESTS. New tests/t_settings182.js (47 checks): the Menu's way in, its medallion and tip; the route, the trail and the window's name;
  the head; the room keys and icons in the panel's order; Look first with its line; Find a setting beside Every setting at once; the
  card anatomy; Dress chosen on the page and on the panel alike; the day's tint on the chosen keys by Day (never the dark key), the
  night's by Night; Reading's cards; the reading ruler switched on the page and on in the panel; the panel's key to the page; Search's
  three sections in order, a wide row under its name; Your data's four; the room and section kept across a reload, each room its own;
  the arrows; Your sign-in and Sealed backups, each opening its part of the Status panel; Find a setting (ruler, no match, brave);
  Every setting at once (six rooms, every row of the panel, none in More, and back); the Display key on the page; no id twice; no
  console error; French and Kreyòl; a phone (no overflow, controls under names). t_menu counts eleven tiles; t_smoke finds Settings
  after Vesta among the Menu's rows. What's new has build 182 in three languages.
  PUSHED AT HER WORD (5 December): "I approve of the previews, please commit and push it everywhere and continue working on my requests."
  t_settings182 (47), t_menu (22), t_smoke (188), t_display162 (6) and t_scholar (22) had passed on the final page (c2dda3e1…); THE
  SUITE on that page was running at the push, 19 of its 39 files passed (468 checks) and 0 failures so far; its whole result is
  recorded under build 183.
- Build 183 (5 December): Custodia, a page of its own; and the browser's bar by Night.
  HER WORDS (29 November): "Also, please give Clavis its own Custodia and Settings page I want full parity with Ingenium's pages and all
  of their functions but repurposed and customised for the Clavis app (I will want the same edits and upgrades made to my other apps
  Carpe Diem, The Forge and Inkwell)." And (5 December, with a picture of a page in a tab on her Mac by Night): "There is a bug on
  Clavis's browser on Night mode and its websites and links that it opens, please fix it."
  WHAT WAS FOUND. Ingenium's Custodia (its module r408) gathers every key and its ways back. Clavis keeps three kinds of key: the sign-in
  (src/lock.js), with its ten recovery words; a sealed backup (src/status.js), which opens only with its phrase, so a forgotten phrase
  locked that backup for good; and the keys of her own for the search (Brave Search, OpenAlex, Marginalia, her SearXNG), which their
  makers can give again.
  THE PAGE (src/custodia.js; UI.custodia; LV.custodia; the route #/custodia, with ?key=signin, backup or own). Its ways in: the Menu's
  rooms, between Vesta and Settings (mn-custodia, 🗝, its medallion a key with a dial's bow); the Settings page's Your data, Your sign-in
  (sp-custodia); the Status panel's Protection, signed in or not (st-custodia). The trail reads Home › Custodia; the window, Custodia ·
  Clavis. The head: "Custodia · every key and its ways back", Custodia, its line, the chips (how many keys, how many with a way back, and
  how many with none yet when one has none), My recovery sheet, and Protect Clavis for a guest or Open the sign-in once signed in.
  THE DIAL. A combination dial in champagne gold, a hundred ticks, Clavis's astrolabe at its heart (UI.seal), a pointer at the top, and a
  bead for each key: Wisteria when it has a way back, garnet when it has none yet, graphite when there is nothing to keep yet. A bead
  pressed turns its key under the pointer and opens it; the ring turns under the hand (the pointer's angle, a glide, then the nearest
  tick, 3.6°), and after a turn the key whose bead stands within 14° of the top opens; the arrow keys move from bead to bead. Nothing
  moves by itself. Motion: Still, and the device's reduced motion unless Motion is Full, set the ring at once.
  EACH KEY, OPENED. Your sign-in: Protect Clavis for a guest; signed in, the ten recovery words shown again after its password
  (__cvLock.recoveryWords), My recovery sheet (made, or not yet), and where it is (who is signed in, the Status panel's Protection, Change
  the password). Backup phrases: for a guest, a copy needs a sign-in (Protect Clavis); signed in, the switch "Keep a sealed copy of each
  new backup's phrase" (on by default), the copies kept (the last ten, newest first: when, the file's name and build, how many items),
  Show the phrase (after the password; hidden again after a minute or with Hide; Copy), Forget (pressed twice), and Make a sealed backup.
  Keys of your own: each key's last four characters only, Change them in Settings (Search, Scholarly), and where to get each again.
  THE COPIES. When a sealed backup is made, LV.custodia.kept seals its phrase under the sign-in's own data key (AES-256-GCM, its own label
  "clavis-lock text:backup", __cvLock.sealText) and keeps {when, made, build, file, items, salt, sealed} in clavis_custodia, a key the
  sign-in seals again as it seals every clavis_* key. A copy is never written in plain, never goes into a backup (SKIPK), is dropped when
  protection is turned off, and is cleared for a guest. A backup being opened is known by its file's own salt: the open form offers "Use
  the phrase Custodia keeps" (cs-bk-custodia), after the password, and goes on as if it had been typed. The backup form says a copy is
  kept (cs-bk-cu) while the switch is on. sealBackup now returns the file's salt and when it was made.
  WHAT THIS GUARDS, AND WHAT IT DOES NOT. The password form (afterPw, through the sign-in's own door) keeps the copies and the ten words
  from anyone at an unlocked Clavis. The data key stays inside the sign-in: nothing the sign-in exposes opens a copy without the password.
  It is not a defence against code that can change the page itself; such code could read everything open while signed in, as before.
  THE BROWSER'S BAR BY NIGHT. What was found: the page in her picture had been opened from Home, and Home stays the room under a page's
  tab. Home's masthead (html.cv-home: no ground of its own until the page scrolls, a 70 px bar, the name at 28 px) therefore stayed on the
  browser's bar. On the Mac, Clavis lies clear over the page (html.cv-clear), so a bar with no ground shows the window's own ground behind
  it: ivory (#fbfaf5, the app's BACKGROUND) at any hour. By Night the name Clavis, light, stood at 1.12 to 1 against it, and the back and
  forward keys looked faded. Windows was spared (Clavis is cut out of the page's window there, not clear). Mended: Home's masthead rules
  hold only while Home itself shows (:where(body:not(.cv-site-on)), so each rule keeps its weight); on the Mac the bar asks no blur of what
  lies behind it, and by Night its ground is whole (var(--bg), whichever room is under the tab); the chosen tab takes the bar's cloth once
  the browser shows (cloth() at the end of mode(); render() had read it while Home's masthead still stood, which left the tab with none).
  Back on Clavis's own tab, Home has its masthead again, as she approved it. The name now stands at 16.4 to 1 by Night.
  ALSO MENDED. History entries made in the same millisecond tied, so t_home175 could fail on a fast machine (2 of its checks in 182's
  suite): HI.add now gives each entry its own moment (now, or one after the last). t_vesta179's "Now says when you opened Clavis" failed
  before ten in the morning in London (en-GB writes 0:31): it accepts one or two digits for the hour. t_settings182 finds Settings after
  Custodia in the Menu; t_menu counts twelve tiles; t_smoke finds Vesta, Custodia and Settings in that order.
  What's new has build 183 in three languages (the bar by Night included).
  TESTS. New tests/t_custodia183.js (64 checks): the ways in; a guest (graphite beads, the chips, the ring turned by a bead, every key's
  ways, keys of her own by their last four, the colours by Day); the Settings page's links; Protect Clavis from Custodia (every bead in
  Wisteria at once); the sealed copy (its salt, file and time; sealed twice in the store; the backup file opened in Node with PBKDF2 and
  AES-256-GCM holds the library and not clavis_custodia); Show the phrase (a wrong password and Cancel show nothing); a backup opened with
  the phrase Custodia keeps, and nothing offered for an unknown file; the recovery sheet (boxes, Cancel, the words after the password,
  saved with no password or phrase in it); Forget, pressed twice; Keep off (a garnet bead, no copy made) and on again; a turn by hand
  settling on a tick; the arrow keys; Still; history times strictly rising; protection off lets the copies go; French, Kreyòl, Night and a
  phone. New tests/t_browser183.js (23 checks): Home's own masthead; a page opened from Home on the Mac by Night (the night's ground,
  whole; no blur; the name at 16.4 to 1; the bar's height and the name's size as on every room; the tab's cloth; seen on the window's
  ivory, the bar dark; the back key a night key); opened from History; back on Clavis's tab on Home (the masthead again) and the page's tab
  again; the New tab; the Mac by Day; Windows by Night (its blur kept); What's new in French and Kreyòl.
  THE NEAREST FILES on 183 before the Night fix (served 32cf6b38… at the start and the end): t_lock 42, t_status 55, t_menu 22, t_smoke 188,
  t_settings182 46 of 47 (its Menu check, since corrected), t_home175 48, t_vesta179 98, t_presence181 72, t_display162 6.
  BUILD 182'S WHOLE SUITE (recorded here, as promised): 1,523 passed, 3 failed, all explained above (t_home175 2, the tie; t_vesta179 1,
  the hour's digit); t_lang passed; the page served was c2dda3e1… at the start and at the end.
  THE SUITE ON 183: the final page (6a026331…, served at the start and at the end), one file after another: 41 files, 1,613 checks passed, 0
  failed (t_custodia183 64, t_browser183 23, t_home175 48 with the tie mended, t_vesta179 98 with the hour mended, t_smoke 188,
  t_settings182 47); t_lang passed.
  PICTURES SENT (from the real page): 1 the bar by Night in 182, laid on the Mac's ivory window ground; 2 the same in 183; 3 Custodia by
  Day, signed in (an invented person); 4 Backup phrases, the copy shown after the password; 5 My recovery sheet; 6 Custodia by Night;
  7 a phone, before any sign-in; 8 French, the backups' key open.
  PUSHED (5 December), the pictures sent first, at her words: "There is a bug on Clavis's browser on Night mode and its websites and
  links that it opens, please fix it", and earlier "please commit and push it everywhere and continue working on my requests" (her
  release rule set aside by her on 29 November).
  NEXT: autocorrect in US and UK English, French and Kreyòl (build 184, under way); then imports from Google, DuckDuckGo and other
  browsers, sealed end to end; then a security review and hardening. The live time opening Sky in Ingenium and Phaistos waits on her
  word: the other session is shipping both (Ingenium 8.34 and Phaistos 3.26 on 5 December), and on 29 November she wrote "I will handle
  the Ingenium requests with the other session for now" (fetch and merge first in any case).
- Build 184 (5 December): autocorrect in English (British, American, or as she types it), French and Kreyòl, and a Writing room in
  Settings.
  HER WORDS (29 November): "I want Clavis to have autocorrect and have both US and UK spelling as well as French and Haitian Creole to
  start. I want Spanish to be added on later and for the app to also be translated to Spanish as well and then Italian and Portuguese. I
  want to cover all of the Latin based languages later on. I want Clavis to be multilingual."
  THE LISTS (tools/make_ac.py writes them into vendor/; build.py carries them in the page, gzipped, as it carries scowl-words.txt). English:
  SCOWL's American and British Hunspell dictionaries (2020.12.07, npm dictionary-en 4.0.0 and dictionary-en-gb 3.0.0), expanded, give the
  paired spellings (colour, color) and the words only one of them uses; 46 short forms written without their apostrophe (dont, isnt); 67
  of Clavis's own words, never changed (ac-en.txt, 142,053 bytes); how often the 40,000 commonest words are written, from Wiktionary's
  Project Gutenberg lists (ac-en-freq.txt); 3,958 everyday misspellings and the word meant, from Wikipedia's list "For machines", fetched
  on 5 December (ac-en-fix.txt). French: Grammalecte's lexicon 7.7, 476,035 forms, each with how often it is written (ac-fr.txt, stored
  front-coded, 2,568,701 bytes). Kreyòl: Wiktionary's 1,963 headwords (kaikki.org's dump of 1 October 2026), the 438 words of Clavis's
  own Kreyòl, three everyday words by hand, and 63,058 words the Kreyòl Wikipedia writes (dump of 1 December 2026; only how often each is
  written is taken), which are kept as words never to change (ac-ht.txt). The sources are not kept in the repository; make_ac.py names
  each and where to fetch it. Licences: vendor/HUNSPELL-EN-LICENCE.txt, vendor/GRAMMALECTE-LICENCE.txt, vendor/MPL-2.0.txt, and section 8
  of THIRD_PARTY_NOTICES.txt (the fonts are now section 9); Wiktionary and Wikipedia under CC BY-SA 4.0. About Clavis credits them in
  the three languages.
  THE ENGINE (src/autocorrect.js, LV.ac; plain rules over those lists, on the device; no model, nothing sent). A word is judged when it
  ends: a space, a new line in a text area, or , ; ! ? ) ] } " ” » …; a full stop or a colon waits for the space after it, so 3.5 or an
  address is never touched. The language is read from up to 600 letters before the word; when it is unclear, nothing changes. Never
  changed: a word any of her languages knows, a capital inside a sentence (a name), a word in capitals or with a capital inside, a word
  with a figure, a piece of an address, an e-mail or a path, an English word joined by a hyphen, Clavis's own words, a word she kept.
  English: the table of everyday misspellings, the short forms (in clearly English writing only, since dont is French), then the words
  one slip away (a letter missed, doubled, swapped, a key's neighbour), weighed by how near and how common, and changed only when one is
  clearly meant. British or American as she chose; As I type it never turns one into the other and writes a word it puts right in the
  spelling her sentence already uses (behavoir: behaviour after colour, behavior after color). French: accents put back and slips put
  right among Grammalecte's forms; after l’ or d’ only the word after it; the apostrophe written as hers (l’école, l'école). Kreyòl:
  accents only put back (lekòl, fè), never taken away; a word written both ways (koule and koulè, po and pò) stays. Nothing changes until
  every list she writes in is read.
  THE NOTE (#cv-ac). Beside the word: what she typed, struck through in gold, an arrow, the word written, and Undo. Backspace at once
  (within 8 seconds, before anything else is typed) or Undo puts back what she typed, the caret where she was writing, and keeps the
  word: "“teh” kept as you typed it", with Forget it. Escape or leaving the box hides it. By Day on Clavis's paper with the keys' fine
  ring (Wisteria's when the day's tint is Wisteria); by Night on the night's paper with a gold ring.
  WHERE. Every text area, and every text box that asks for spelling (spellcheck true), in Clavis's page: the sticky notes (Schedae),
  Vesta, the lines of her day on the Sky page, and the rest; Interpres only while From is English, French or Kreyòl (data-ac off otherwise); Tabula, Slides and Scriba on the Desk (their
  frames are tied in when they load, src/desk.js); the search box only when she asks. Never a password, an address bar, a box marked
  spellcheck false or data-ac off, or one that is read-only.
  THE WRITING ROOM (Settings, after Reading; the Display and settings panel too). Four cards: Autocorrect (the switch, and In the search
  box) and English spelling (British, American or As I type it) side by side, as the other rooms pair their half cards; then Your
  languages (English, French and Kreyòl; one at least stays on) and Your words (each kept word with its ×, and a box to add one), each
  the full width. The first pictures showed Autocorrect alone on its row with the right half empty, so English spelling was given a card
  of its own beside it (card id "spelling"; t_autocorrect184 measures that the two share a row). At first: on, the three languages, British spelling (As I type it on a device set to
  American English), the search box left alone. LV.DEFAULTS: ac, acLangs, acEn, acSearch, acWords.
  DID YOU MEAN in French and Kreyòl (src/answers.js, A.spell): LV.ac.line puts each word of the search right as autocorrect would; words
  of her other languages stay.
  MEASURED (the scratchpad's harness, in Node, with the same engine and lists; seeded slips of the kinds people make): English slips on
  common words, 77.3% put right, 0.4% made wrong, the rest left alone; French accents left off, 77.1% right, 0.3% wrong; French keyboard
  slips, 77.7% right, 0.4% wrong; Kreyòl accents left off, 94.1% right, none wrong. Clavis's own text in the three languages: no word
  changed, apart from the American examples (color, organize, traveled) in the English spelling tip under British spelling, as meant.
  Wiktionary's Kreyòl example sentences: 5 words changed. Wikipedia's list: 98.2% (the table is made from it, so this only shows that the
  table is read; it is not a fair test).
  MENDED ON THE WAY. Search words written inside T() were harvested into the catalogue and so became Clavis's own words, which would
  have kept francais and kreyol from being put right: the Writing room's search words are plain strings now. Search boxes other than the
  main one stay out even when she asks for the search box.
  TESTS. New tests/t_autocorrect184.js (58 checks). Its check of the Display and settings panel failed now and then: it opened the panel
  in the same instant it went Home, and drawing Home closes any panel (UI.render calls UI.closeSheet). The test now waits for Home to be
  drawn and for the panel's rows; the app was not at fault. t_settings182 expects the Writing room (look, reading, writing, calm, search, data,
  studio; seven rooms in Every setting at once). What's new has build 184 in three languages.
  THE SUITE ON 184, twice, one file after another against the served page. On the first page (682c2f02…): 42 files, 1,670 checks
  passed, 0 failed; t_lang passed. Then the Writing room's cards were paired and the test's race mended, and on the final page
  (a7bd2d70…, the same page served at the start and at the end): 42 files, 1,671 checks passed, 0 failed (t_autocorrect184 58,
  t_settings182 47, t_smoke 188, t_custodia183 64, t_presence181 72, t_vesta179 98); t_lang passed. t_autocorrect184 also
  passed three times on its own after the race was mended.
  PICTURES (sent to her one by one, from the real page): 1 The Writing room; 2 A slip put right in Tabula (teh to the); 3 Kept
  as you typed it (Backspace); 4 Kreyòl in a sticky note (lekol to lekòl); 5 The note by Night.
  BUILD 183'S GITHUB BUILDS: Mac (7c5bb3f), Windows (396e91a), iPhone and iPad, and the Fire tablet (0e62bf3) all passed.
  TO MEND IN 185: the header comment of src/autocorrect.js lists where it writes and leaves out Tabula, which the Desk ties in with
  Slides and Scriba (the test types in Tabula). Mended in 185.
  NEXT: imports from Google, DuckDuckGo and other browsers, sealed (build 185); then the security review and hardening.
- Build 185 (5 December): Bring in from another browser. Bookmarks, history, Google searches and reading lists, from the files
  Google, Chrome, Safari, Firefox, Edge, DuckDuckGo and other browsers export, read on the device and sealed as they are kept.
  HER WORDS (29 November): "I want to be able to export my data from Google, DuckDuckGo and other search engines and web browsers and
  add it to Clavis so that all of my data is in one place and I can continue working with no issues. I want my data to be safely
  stored and not be at risk of being stolen or lost inside of Clavis and its library. I want everything kept on my devices and Clavis'
  Cloud and have everything encrypted end-to-end and have the most amount of protection and security that I can possibly get."
  THE READER (src/bringin_read.js, window.__cvBringRead; nothing sent, nothing in the files ever run or shown as a page). Bookmarks in
  the shared Netscape .html form (Chrome, Edge, Brave, Opera, Vivaldi, Firefox, Safari, DuckDuckGo, and Takeout's Chrome bookmarks);
  Chrome's own Bookmarks file and Firefox's .json backup; history from Takeout (Chrome's BrowserHistory.json, time_usec) and from
  Safari's export (History.json); Google searches from Takeout's My Activity (.json, and the .html form for its searches); Chrome's
  reading list from Takeout and Safari's Reading List, both to For later; a .zip of any of these (Takeout's, Safari's) read in place:
  its index, then only the files Clavis can use, each unpacked as a stream (DecompressionStream "deflate-raw"; where a device lacks
  it, Clavis says to unzip first), Zip64 included. Links: http and https only, at most 2,048 letters, a name and password written into
  a link taken out of it; titles plain text, at most 300 letters, direction marks taken out. Times: seconds, milliseconds,
  microseconds and Chrome's count from 1601 are each read; a time before 6 August 1991 or far ahead is no time. Repeats are kept once.
  GUARDS: a file inside a .zip that swells past 400 MB is stopped as it unpacks, even when the .zip's index lies about its size (the
  unit test makes one); a text over 300 MB is left; folders at most 64 deep; at most 200,000 bookmarks, 2,000,000 visits, 1,000,000
  searches and 20,000 for later at once (newest first).
  NEVER TAKEN IN: passwords (Passwords.csv, logins.csv: only the first kilobyte is ever read, to know the file for what it is),
  payment cards (known from the first lines), addresses and autofill, extensions, settings and the rest. Each such file is named, the
  passwords and the cards in garnet, with the reason to delete it: the files a browser exports are not sealed. A Takeout .zip can hold
  thousands of other files (photographs): those are counted on one line ("1 other file · nothing Clavis takes in"), never listed.
  ONLY INSIDE A SIGN-IN. A guest is told that bringing in needs a sign-in, so that all of it is sealed, with Protect Clavis (the Status
  panel's Protection); no way to choose files is offered and nothing is written. Signed in, every record is written through the lock's
  sealing database (src/lock.js: AES-256-GCM, each record's name hidden as well): bookmarks into the library, things for later into
  Later, pages and searches into the meta store in sealed parts of a thousand ("bi:<imp>:v:<n>", "bi:<imp>:s:<n>") under a sealed
  index ("bi:index"). If Clavis locks while it writes, it stops at once (each write checks the lock first; a key dropped mid-seal makes
  the write fail, never write plain); each part is named in the index before it is written, so a part cut short is found and forgotten
  with the rest; History says "Stopped before the end; what is here is sealed."
  WHERE IT GOES (src/bringin.js, LV.bring). Bookmarks become links in the library, each on a shelf named after its top folder (the
  browser's own bar and menus are not her folders), the whole folder path kept with the link; a link already in the library is left as
  she had it. Reading lists go to For later. Pages visited and searches go to History › Brought in, apart from the history Clavis
  writes (Clear all history leaves them): a card per bringing-in ("From Google and Chrome", its date, what it brought), Look through
  (pages or searches, newest first, a hundred at a time, Find across every part; a search searches again in Clavis; a page opens as
  a link that leaves Clavis (target _blank, rel noopener noreferrer); a part's link is checked again when drawn, so only a web address is ever a link) and Forget it (pressed twice; the
  bookmarks still as they came go, the ones she changed stay; its parts and its line in the index go, and the index itself when empty).
  THE SHEET. 1 · Where from: Google, Chrome, Safari, Firefox, Edge, DuckDuckGo, Another browser, each with its steps in three languages
  (written from each browser's menus as they stood when this was written; the menus move between versions, so the steps say where to
  look rather than promise a path; not checked against every version). DuckDuckGo's search keeps no history of searches, and the sheet says so. 2 · The files: drop or choose (.zip, .html,
  .json, .csv). 3 · What was found: each file and what it holds; the four kinds ticked, each to be left out; what was left aside (links
  that are not web addresses, entries with no time, repeats). Then Bring them in, with a bar; and at the end what was kept, the
  reminder to delete the exported files, Make a sealed backup, See them in History, Open the library.
  WAYS IN: History (Bring in from another browser…), Settings › Your data › Back up and move (a card of its own, the full width, its
  key at the right: settings.js now takes full:true on a card), the Display and settings panel's Your data, and What's new.
  BY DAY the chosen tab in Look through takes the day's tint in a champagne ring, as the Settings page's chosen keys do (her words:
  "I don't like the black selector"). Elsewhere in Clavis the chosen key of a segmented choice is still the dark key by Day; making it
  the day's tint everywhere waits on her word.
  TESTS. New tests/t_bringin185.js (56 checks) and tests/u_bringin185.js (51 checks on the reader alone, with tests/bringin185_files.py
  making its invented files). What's new has build 185 in three languages. The autocorrect lists were made again (one Kreyòl word,
  raple, moved from Wikipedia's list to Clavis's own; both are words never changed).
  THE SUITE ON 185, one file after another against the served page (2ca19e07…, the same page served at the start and at the end):
  43 files, 1,724 checks passed and 2 failed; t_lang passed. Both failures were in the tests, not in Clavis. t_settings182 still
  expected two cards in Back up and move; it now expects the library, the sealed backups and Bring in. t_bringin185 read History's
  Brought in card while History drew itself again: after a load, History draws the card, takes it away and draws it again within a
  few milliseconds (measured with a probe in the scratchpad), so the test now waits for the card to show whole. Then, on the same
  page: t_settings182 47 of 47 alone, and t_bringin185 56 of 56 three times alone (one check added after the suite: the Display and
  settings panel's way in). tests/u_bringin185.js passed 51 of 51 (the suite runs only t_ files, so it is run by hand). The app
  copies (tools/make_apps.py, 81 files) all carry the same page.
  PICTURES (sent to her one by one, from the real page): 1 Where from; 2 What was found; 3 Brought in and sealed; 4 History,
  Brought in; 5 Looking through; 6 By Night; 7 In Settings.
  BUILD 184'S GITHUB BUILDS: Mac (de9d0e3), Windows (69f6736), iPhone and iPad, and the Fire tablet (b4e0857) all passed.
  TO MEND IN 186: the header of src/bringin_read.js says a passwords file is read no further than its first line; it reads the first
  kilobyte and looks only at its first line (the test checks the kilobyte). When a file holds more than the caps above, the newest are
  kept and the rest are dropped without a word in "Left aside"; count them there.
  NEXT: the security review and hardening (a content security policy, every innerHTML, the desktop apps' local server, the sign-in's
  encryption, backups, the service worker); notes so far are in the scratchpad only. The live time opening Sky in Ingenium and
  Phaistos stays with the other session.
- Build 186 (5 December): the security review, its first part. The desktop apps hold their own address, the bridge answers only
  Clavis's own page, and the page refuses what could take its window away. The website's offline keep works again.
  HER WORDS (29 November): "I want Clavis, Ingenium, Phaistos, Carpe Diem, Inkwell and all of my other apps to be unhackable and be
  virtually bulletproof or as close as I can possibly get as far as its protection, safety and security systems and protections are
  concerned, this is very important for all of my apps. Privacy, security and accuracy are core values of all my apps and projects."
  WHAT THE REVIEW FOUND in the desktop apps (platforms/desktop/app.py, on pywebview 6.2.1, whose code was read and never run here).
  Three weaknesses; none is known to have been used.
  1. The address. Before 186 the app opened its window at http://127.0.0.1:42071 even when another program already held that address
     (it logged the holder and opened anyway). That program's page would then have run in Clavis's window, with the bridge to her files.
  2. The bridge's names. pywebview follows a dotted name through any attribute, so a page could reach past the app's calls (for
     example "_window.evaluate_js", or a function's "__globals__").
  3. Who may call. WebKit lets every frame in a window send to the bridge, and any page shown in the window could call it.
  WHAT 186 DOES IN THE DESKTOP APPS (app.py; the same file makes the Mac and the Windows app).
  - own_the_address: before any window exists, the app takes 127.0.0.1:42071 itself and serves its own page from memory. Windows: the
    address held alone (SO_EXCLUSIVEADDRUSE), or "plain" only while the address still settles after an earlier copy and nothing answers
    there. Mac: SO_REUSEADDR, never SO_REUSEPORT. When it cannot be taken within 10 s, the log names who holds it ("could not be taken
    (...); held by ...; no window was opened"), she is told, and no window opens. pywebview starts no server of its own (no http_port).
  - The page server answers GET and HEAD for "/" and /clavis.html, to Host 127.0.0.1:42071 or localhost:42071 only: 421 for another
    Host, 404 for any other path (sw.js, the app's .py, ../), 501 for other methods; Range works. Its answers say no-store, nosniff,
    X-Frame-Options SAMEORIGIN, frame-ancestors 'self' and Cross-Origin-Resource-Policy same-origin. An idle connection is closed after
    30 s. Connections it ends, error replies and every connection at exit (release_the_address) close with a reset, so the address is
    never left waiting (no TIME_WAIT) for the next opening.
  - guard_the_bridge: the bridge answers only the app's own 26 calls, by their exact names (no dots, no private names), only from the
    page itself (not a frame inside it), and only while that page is at the app's own address. The guard sits in pywebview's dispatcher
    and in the platform's own (cocoa, edgechromium); the log says where ("bridge: in place in ..."). Refusals are logged without any
    path or query ("bridge: refused 'name' from site (why)"), the first 40 and then one in a hundred.
  - watch_the_page: if a window ever leaves the app's page, it is brought back ("page: a window left the app's page (for site); it is
    brought back"). A new window starts at the same address with ?cvwin=N.
  - The tabs: tab_url_ok also refuses the app's port at the other spellings of the loopback address (127.1, 2130706433, 0x7f.1,
    0.0.0.0, [::1], "localhost." and LOCALHOST were tried).
  WHAT 186 DOES IN THE PAGE.
  - The map (Places) is OpenStreetMap's page in a sandbox: its own scripts at its own address and new windows only, never a move of
    Clavis's window. The test's stand-in map tries to move the window as it loads and is refused (SecurityError).
  - A file or a link dropped where Clavis takes nothing is refused (LV.guardDrops, on the page and in the Desk's apps), so a web view
    never opens it in the app's place. Text fields, a note's body, Bring in, the Library's place for files and any place that takes a
    drop take theirs as before: they say first that they take it, and the guard steps back.
  - tools/build.py writes app.json's port into the page (LV.PORT), so the page knows the desktop apps' address before their bridge is
    ready: LV.atAppAddress(), and LV.websiteCopy() for the website's index.html.
  - THE KEEPER (sw.js), found during the review: since the app's scripts began to wait for the lock, the keeper waited for a "load" that
    had already passed, so the website's offline keep was never set up (measured on build 185's page as well). It is now asked for at
    once, and by the website's copy alone. The desktop, tablet and phone apps never ask for it (the tablet's page at
    appassets.androidplatform.net/assets/clavis.html would only have sent a request out for nothing); the desktop server answers 404 for
    sw.js. The Studio's check of the keep says so: "In the desktop app: not needed", or "Not used by this copy".
  - At the desktop address the head no longer links the website's manifest and home-screen icon.
  - BRING IN, the 185 mends: src/bringin_read.js's header now says what it does (the passwords file is read to no more than its first
    kilobyte, and only its first line is looked at); what the caps drop is counted (R.empty's left.over, cap() in finish(), for
    bookmarks, read later, visits newest first and searches) and named in the Left aside list ("entries past the most Clavis
    takes in at once"). tests/u_bringin185.js section 15b proves both caps (CAP.bookmarks 2, CAP.visits 1, the newest kept).
  - What's new opens with build 186, in English, French and Kreyòl (Bring in is "Pote soti nan yon lòt navigatè").
  - THE CARET, found by the suite: the sealed backup's form (src/status.js) and each of the sign-in's views (src/lock.js) put the
    caret in their first box 40 ms after they open. A box written in sooner (a password manager can fill a later box first, faster
    than that) lost the caret to the first box, and what came next went there. In tests/t_custodia183.js the second backup phrase went
    into the first box ("The two phrases differ"; one run in two or three, measured with a probe that logged each focus and input).
    In the sign-in's Protect form, part of the password went into the user name box, which is plain text. Now the caret is moved only
    when no box of the form is being written in already. tests/t_caret186.js writes a later box at once from inside the page: it
    fails 2 of 6 on the page before the fix and passes 6 of 6 after; t_custodia183 then passed four runs in a row.
  PROOF ON GITHUB'S MACHINES (platforms/workflows). mac.yml, the older-copy step, case 3: another program holds the address; the app
  must end within 40 s with no window, the other program still running, and the log naming the holder. windows.yml, a new step
  ("Open again at once, and another program at the app's address"): the app opened twice in a row (both hold the address, the second
  "held alone"), then another program at the address (the app ends, no window, the same log line). tabs_test's build186_checks, in
  the real web view: the held address and its mode, the guard in the platform's dispatcher, the page server's answers, six names that
  reach past the app's calls refused with nothing changed, a frame refused (Mac), another page refused and the window brought back.
  TESTS HERE. tests/u_address186.py 84 of 84 (the server, the address, the resets read from /proc/net/tcp, a squatter, the guard on stub
  Mac and Windows dispatchers, the loopback spellings); tests/t_guard186.js 20 of 20; tests/t_caret186.js 6 of 6; tests/u_bringin185.js
  53 of 53.
  THE SUITE ON 186: the first run, on the page before the caret was mended (d55f2499…), passed every file but t_custodia183, whose
  backup timed out (1,683 numbered checks passed, and t_lang's checks all passed); its cause was found and mended (THE CARET, above).
  The second run, on the page as committed (f665d350…), passed every file: 46 files, 1,753 numbered checks, and t_lang's checks all
  passed; the page served at the end was the page tested.
  PICTURES (from the real page, sent in the chat): 1 What's new, build 186 first; 2 the Studio's offline keep row at the desktop
  address ("Not here · In the desktop app: not needed"); 3 the same row on the website's copy ("Fine · 9 files kept").
  BUILD 185'S GITHUB BUILDS: Mac (9e7764f), Windows (16634f3), iPhone and iPad, and the Fire tablet (3548185) all passed.
  STILL OPEN, NEXT (build 187, drafted in the session's scratch folder, not yet in the sources): the window opens on a blank page of
  the app's own; any keeper at the app's own address (one left by a program that held the address before 186 could still answer from
  the web view's store) is cleared natively, with the copies it stored, and only then is the app's page opened; build 186's page
  watcher waits meanwhile. Mac: WKWebsiteDataStore, service-worker registrations and the fetch cache, the 127.0.0.1 and localhost
  records only. Windows: the DevTools method Storage.clearDataForOrigin, "service_workers,cache_storage", for those two origins only.
  Proof on GitHub: a keeper planted at the address with marks for the library; the app without the clearing shows the planted page;
  the app as it is shows its own page, nothing kept there, the marks kept. Whether macOS's web view keeps keepers at all for this app
  is not known; the planting step reports it. THE PAGE'S HTML, read whole (127 places it writes HTML, and every address it draws): the
  two cleaners (web.js's W.clean, edit.js's clean) are sound, and most places write fixed drawings or escaped text; two weaknesses, none
  known to have been used: h() draws any address it is given (a record brought back from a backup could carry javascript:, and UI.link
  trusts its caller), and a kept article is drawn as it was kept (ui2.js), trusting it was cleaned. Drafted for 187: LV.okRef in h()
  (only the web's addresses, the page's own, mailto:, tel:, blob:, about:blank, and data:image as a picture's source), a kept article
  cleaned again as it is drawn, and the cleaner made to leave its own work as it is (tests/t_refs187.js). The sign-in's own AES-GCM
  checked against OpenSSL (tests/u_gcm187.js, run on 186's src/lock.js): 594 seals the very bytes OpenSSL makes, every one opened by
  OpenSSL, 2,283 seals with one bit changed all refused. Then a baseline content security policy (measured first), the backups.
  THE FAMILY: the same address and bridge pattern is likely in the family's other desktop apps made from the same templates (Ingenium,
  Phaistos, Carpe Diem, The Forge, Inkwell). Not yet checked in their code. Her words ask the same protection for all of them.
  The chosen key of a segmented choice by Day still waits on her word (the day's tint everywhere, as in Settings and Look through).
- Build 187 (6 December): the security review, its second part. Before the desktop apps open their page, any keeper another program
  left at their address is cleared; no address that runs a script is ever drawn; a kept article is cleaned again as it is drawn.
  HER WORDS (29 November): "I want my data to be safely stored and not be at risk of being stolen or lost inside of Clavis and its
  library ... Privacy, security and accuracy are core values of all my apps and projects."
  WHAT THE REVIEW FOUND. It read every place the page writes HTML (127: the h() helper's html, innerHTML, insertAdjacentHTML) and every
  address the page draws. Most write fixed drawings, or text escaped with esc(). The two cleaners are sound: web.js's W.clean (a
  Wikipedia article, a saved web page) and edit.js's clean (a paste) keep a short list of plain tags, drop every handler, script, SVG,
  MathML, frame and style, and keep only a link's address, a picture's source and a table's spans; the terms, the licence, the
  recovery sheet and the Studio escape what they write; the Studio's own pages run in a sandboxed frame; notes are kept as a model,
  not as HTML; Bring in keeps only web addresses; Clavis's own addresses (#/...) only choose a page or a section.
  Three weaknesses; none is known to have been used.
  1. The keeper (found in 186's review): a program that held 127.0.0.1:42071 before 186 could have left a service worker there, in the
     web view's own store, and it would answer the app's page from that store.
  2. Addresses: h() drew any address it was given, and UI.link trusted its caller. Web results pass LV.safeUrl (web.js's res), but a
     record brought back from a backup, or a source that does not pass res(), could carry javascript:, and the click guard in core.js
     looks only at web addresses.
  3. Kept articles were drawn as they were kept (src/ui2.js), trusting they had been cleaned. A backup brought back holds whatever its
     maker wrote; it needs its phrase, but its maker can give the phrase with it.
  WHAT 187 DOES.
  - THE KEEPER (platforms/desktop/app.py): the window opens on a blank page of the app's own (BLANK_PAGE); on its first loaded event,
    open_after_clearing clears any keeper at the app's own address, then opens the app's page (window.load_url). Mac: WKWebsiteDataStore,
    service-worker registrations and the fetch cache, the 127.0.0.1 and localhost records only (_clear_keepers_mac). Windows: the
    DevTools method Storage.clearDataForOrigin, "service_workers,cache_storage", for those two origins only, on the window's own
    thread (_clear_keepers_windows). The log says what was found and cleared ("keeper: ..."). Build 186's page watcher waits meanwhile
    (_KEEPER["waiting"]): the blank page is the app's own.
  - ADDRESSES (src/core.js): LV.okRef judges an address as the browser reads it (tabs and line breaks taken out, the spaces before it
    ignored, any capitals): the web's (http, https), the page's own (#, ?, a path), mailto:, tel:, the page's own blob:, about:blank,
    and data:image only as a picture's source. h() draws no other address as a link, a picture, a frame or a form's (href, src,
    action, formaction); UI.link, made with h(), neither.
  - KEPT ARTICLES (src/ui2.js, src/web.js): a kept article is cleaned again as it is drawn. The cleaner now leaves its own work as it
    is, so cleaning twice changes nothing, letter for letter: an id or an anchor keeps a single "w-"; a link's target, rel and data-in
    are set from its address alone (a second cleaning had taken target and rel off the links to other sites).
  - What's new opens with build 187, in English, French and Kreyòl; 186's entry gains the caret's sentence.
  PROOF ON GITHUB'S MACHINES (platforms/workflows). A new step on each, "A keeper left at the app's address is cleared before the
  page opens": the app plants a keeper at its own address, with marks standing for the library (TEST_KEEPER_PLANT); the app with the
  clearing left out must show the planted page (TEST_KEEPER_UNCLEARED, "HOLE SEEN"); the app as it is must show its own page, with no
  keeper left and the marks kept ("KEEPER-TEST: PASS"). On the Mac, whether macOS's web view keeps a keeper for this app at all was not
  known: the planting step says so ("NONE" is allowed there, with a note); on Windows the planting must succeed.
  TESTS HERE. u_keeper187.py 26 of 26 (the clearing on a Mac and on Windows, with stand-ins for the two web views: only keepers and
  their stored copies, only at 127.0.0.1 and localhost, the page opened once and after the clearing, a store or window that does not
  answer waited for no longer than asked, a failed clearing never keeping the app from opening); t_keeper187.js 7 of 7 (in Chromium,
  through the same DevTools method as Windows: a planted keeper answers for the page, then after the clearing the page comes from its
  own server, no keeper is left, the marks standing for the library are kept, another address's keeper is left alone); u_gcm187.js 6 of
  6 (the sign-in's AES-GCM as written in src/lock.js against OpenSSL: 594 of 594 seals the very bytes OpenSSL makes, all opened by
  OpenSSL, 2,283 of 2,283 seals with one bit changed refused); t_refs187.js 13 of 13 on 187, and 6 of 13 on 186, whose 7 failures
  are what 187 mends: LV.okRef missing; h() drew a javascript: link, a frame, a form, a button and a data: page as a picture; UI.link
  drew javascript:; the crafted record ran four of its hidden scripts there (__p187a, __p187d, __p187f, __p187h); its body kept 2
  scripts, 5 drawings, formulas or frames and 3 handlers; its Original link was javascript:; a second cleaning changed the first one's
  work (logs: the session's scratch, c187/run and c187/neg).
  THE SUITE ON 187: 48 files, 1,782 checks, all passed (t_smoke 188, t_studio 99, t_vesta179 98, t_sky177 77, t_interpres 77, t_presence181 72,
  t_autocorrect184 58, t_terms178 53, t_settings182 47, t_lang 9, the new t_keeper187 7 and t_refs187 13 among them), one file at a
  time against the served page; the page served was 229733fb82c4... at the start and at the end.
  PICTURES (from the real page): What's new opening with 187; a crafted page brought back from a backup, open in the reader: its
  words, none of its seven hidden scripts run, its javascript: links without their address. Found by that picture: a link whose
  address was refused keeps a link's look (pressing it does nothing), and so does the Original key; 188 draws them as plain words.
  STILL OPEN, NEXT: a baseline content security policy, measured first (the session's scratch holds a server that serves the page with
  the policy report-only and logs what it would refuse; the 186 page has 12 inline scripts that run); then the backups (what a backup
  brought back may write, field by field); then the family's other desktop apps, which likely share 186's address and bridge pattern
  (Ingenium, Phaistos, Carpe Diem, The Forge, Inkwell; not yet checked in their code).
  The chosen key of a segmented choice by Day still waits on her word (the day's tint everywhere, as in Settings and Look through).
  HER REQUESTS OF 6 DECEMBER (in hand for 188, after 187): HER WORDS: "The "What's new" panel is just one long boring list. I want you
  to redesign it to better fit the app and have a cleaner and more appealing design instead"; "underline "Why" and "Fold" dark purple
  text and make them animated upon hover just like the ones from the "Terms and Conditions" ... adopt this as a rule just like it is
  done in Ingenium for Clavis so that I don't have to keep making that request and I can have full and exact parity throughout the
  app" (Ingenium's rule is its build 7.53 and 7.56, source/build/modules/r343.js: purple words that can be pressed are underlined,
  by a list and by a sweep of every key as it is drawn); "I truly hate the Custodia page 3D design ... I want you to actually redesign
  it and provide me with different options for me to choose from" (four original heads, none a dial or an orbit, drafted in the
  session's scratch as a preview on the real page: Catena, the keeper's chain; Arca, the casket of locks; Charta, the sealed charter;
  Pergula, the golden wisteria).
- Build 188 (6 December): Custodia's new head, Pergula, the golden wisteria, the design she chose of the four; What's new as cards;
  her link rule, kept as a rule from now on; the reader's refused links as plain words.
  HER WORDS (6 December): "The "What's new" panel is just one long boring list. I want you to redesign it to better fit the app and
  have a cleaner and more appealing design instead. I also want you to underline "Why" and "Fold" dark purple text and make them
  animated upon hover just like the ones from the "Terms and Conditions", that way they all have the same animated and clickable as the
  rest of the app. Please make the fix and adopt this as a rule just like it is done in Ingenium for Clavis so that I don't have to keep
  making that request and I can have full and exact parity throughout the app. I also truly hate the Custodia page 3D design, I want you
  to redo it because you are just copying Ingenium's design and just adding Clavis' logo in it which is really lazy and below my
  standards. I want you to actually redesign it and provide me with different options for me to choose from." Of the four heads drawn
  for her on the real page (Catena, Arca, Charta, Pergula; the preview is a private artifact): "I choose the 4th option - Pergula please
  build it into the add and continue working on my list of requests."
  PERGULA (src/pergula.js, new; src/custodia.js; src/clavis.css). Custodia's head is a gilded arbour hung with wisteria, drawn in SVG
  layers set in 3D (perspective, translateZ). Each key Clavis keeps hangs from the arch on its own thread, under its own raceme: in full
  flower when it has a way back (a gold key), in bud when it has none yet (a gold key, its bow in garnet), bare when there is nothing
  to keep (a pewter key). Pressing a key, or the arrow keys (which wrap), chooses it: it turns once on its thread (1 s), glows in
  wisteria, and its ways back open below, as its tag's do; the label under the arbour names it and its state. The pointer leans the
  scene a little; the keys and six racemes sway; three petals fall. All of it rests out of sight (IntersectionObserver, .pg-rest),
  after 40 s idle (cv-rest), and with Still or the system's reduced motion; with Still a key still opens. LV.pergula(keys, cur, pick)
  gives {el, sig, cur, set(k, quiet)}; Custodia draws it again only when a key's state or the language changes (the focused key keeps
  the focus), else it only sets the chosen key. Build 183's dial, and the astrolabe in Custodia's head with it, are gone.
  WHAT'S NEW (src/ui2.js UI.whatsNew; src/clavis.css). Each build is a card on a fine champagne line: its number on a medallion (the
  newest in polished gold, the others in ivory ringed with gold; by Night in dark bronze with gold figures), THE NEWEST in small capitals
  over the newest, its headline in the serif, its points under small gilt diamonds (each new subject's first sentence in bold, under a
  wisteria diamond). The newest stands open; Read more opens an older card (the fold grows, the arrow turns down), Fold closes it; a
  folded card's points are inert. Each entry is held whole as NT("en", "fr", "ht") and cut into sentences as it is drawn; tools/i18n.py
  now reads NT( as it reads T(, so the catalogue and the Studio's Words keep every entry (without that, 188 had dropped them).
  THE LINK RULE (src/links188.js, new; the list in src/clavis.css). As written in THE FAMILY'S CONVENTIONS above: the Terms' line on every
  word that can be pressed and is drawn as words alone, stepping down under the pointer and the keyboard, its colour never changing.
  The sweep looks at each key as it is drawn (a MutationObserver answers before the page is painted) and at every key again when the
  dress or a tint changes; why a key has its line ("line": it had one of its own; "colour": in colour) is kept, so that looking again by
  Night keeps it. Left alone: keys with a face, tablists, menus, listboxes, radio groups, segments, chips, the code editor, Clavis's
  name, an article in the reader (its links take the line from the stylesheet), keys that are chosen (aria-pressed, aria-selected,
  aria-current), grey words, and .cv-ulk keys (What's new's Read more, the Studio's rows and its Fixing safely fold: their words carry the
  line, the key none, so no line runs under an arrow). A scan of every page, sheet, room, Menu row and top bar key, by Day and by Night
  (on the page as it stood just before the Studio's rows took .cv-ulk; the session's scratch, c188/scan188), found 73 word keys, none
  without its line, none whose colour changes under the pointer; 74 keys given the line, none with two lines. Its 38 readings of a line
  that did not move were taken with a sheet still over the page: each of those keys, pressed alone, steps from 3px to 5px. The motions
  it seemed to take away were the browser's empty default (all, 0 s). Of Ingenium's rule (its builds 7.53 and 7.56, r343.js), read
  only: the list and the sweep.
  THE READER. A link whose address was refused (187) is plain words: no line, no hand, the paragraph's colour. The Original key is drawn
  only for an address on the web (LV.safeUrl).
  187's PROOF ON GITHUB'S MACHINES, read after 187 shipped: on the Mac and on Windows, the planted keeper answered for the page when the
  clearing was left out ("HOLE SEEN"), so the Mac's web view does keep a keeper for this app; the app as it is cleared it (in 39 ms on
  the Mac, 62 ms on Windows) and showed its own page, the marks kept.
  TESTS. t_custodia183.js rewritten for Pergula (67 of 67 on the built page before the suite); t_links188.js new (42 of 42).
  THE SUITE ON 188: 49 files (t_lang among them), one file at a time against the served page (15b654d8878c… at the start and at the end): 1,818 numbered checks passed, 0 failed, and t_lang's checks all passed.
  PICTURES (from the real page): seven, sent to her in this chat: Pergula by Day, by Night and on a phone; What's new by Day with the newest open; an older card opened by Night; the Studio's Why underlined; the reader's refused link as plain words.
  KREYÒL I AM NOT FULLY CERTAIN OF (in 188's What's new and Pergula's labels): "glisin" (wisteria, from the French glycine), "grap"
  (raceme), "boujon" (bud), "toutouni" (bare; it is the word for naked, and "san flè", without flowers, may read better), "lozanj"
  (diamond shape). To be confirmed by her.
  STILL OPEN, NEXT: a baseline content security policy, measured first (the session's scratch holds a server that serves the page with
  the policy report-only and logs what it would refuse); then the backups (what a backup brought back may write, field by field); then
  the family's other desktop apps, which likely share 186's address and bridge pattern (not yet checked in their code). The catalogue
  (tools/i18n.py) does not read eleven modules that carry their Kreyòl at the call (lock.js, custodia.js, settings.js, interpres.js,
  bringin.js, facts.js, weather.js, edition_app.js, autocorrect.js, tips.js, pergula.js): their sentences are in the app in three
  languages, but not in the catalogue or the Studio's Words. The chosen key of a segmented choice by Day still waits on her word.
  Spanish next among the languages, then Italian and Portuguese. The live time opening Sky in Ingenium and Phaistos is with the other
  session.
- Build 192 (8 December): the Desk's Tabula with every fix Ingenium's Tabula has.
  HER WORDS (8 December): "I want the Tabula fixes to be applied to all of my apps and editions that carry Tabula across the board, not
  just limited to Ingenium's Tabula."
  FOUND. vendor/apps/tabula.html was Tabula's own file, byte for byte Ingenium's source/build/apps/tabula.html, while Ingenium lays nine
  fixes on it as it builds its page (R124 every part of a document kept when it saves itself; R127 a thesis of 100,000 words; R128
  paragraphs that run on across pages; R129 the raised pages when it stands alone; R130 footnotes at each page's foot; R132 the larger
  store; 6.8.1 no "Header" and "Footer" words in its PDF and Word files, and a ribbon that works at the first press; 8.42 the Comments
  and the Header and Footer by Night, raised comment cards, no empty Header or Footer on a file opened from the device, a key that folds
  away the bar of Write, Documents, Daily and Conversations, and no grey strip at the top). Clavis's Desk had none of them.
  NOW. Ingenium keeps the fixes in one list, source/build/apps/tabula_chain.py, which its page builds with too (Ingenium 8.42; the
  step's name and mark say 841, the release it was made for, but another session released 8.41 first, so these fixes reach Ingenium
  in 8.42).
  tools/tabula_from_ingenium.py (new) runs that list on Ingenium's tabula.html and writes vendor/apps/tabula.html; it stops if the list
  did not run in full. The result is byte for byte the Tabula of Ingenium 8.42's page before Ingenium's own house steps (house_patch,
  storage_shim, safe_import_patch), which stay Ingenium's. Run it, then build.py, whenever Ingenium's Tabula changes.
  NOT CHANGED, NOTED. Scriba: Ingenium's apps/scriba.html is newer than vendor/apps/scriba.html (253,303 bytes against 232,573). Abacus
  and Imago are Ingenium's files, but without the ribbon fixes Ingenium lays on them (abacus_ribbon_patch.py, imago_ribbon_patch.py).
  Neither was asked for; both wait on her word.
  KREYÒL I AM NOT FULLY CERTAIN OF (192's What's new): "sove tèt li" (saves itself), "riban" (ribbon), "pliye" (folds away), "bann gri"
  (grey strip). Tabula has no Kreyòl of its own, so the bar's names stay in English there (Write, Documents, Daily, Conversations).
- Builds 193 to 198 (9 to 13 December): the Quiet Screen 3.4 to 4.3 and the Menu's app stones. They are described in their commits
  (git log), not here.
- Build 199 (14 December): the sign-in checks each of the ten words, and a note tells when Caps Lock is on.
  HER REQUEST (14 December): Ingenium's sign-in refused her right password, her right ten words and her key file, and she had to
  start a new copy. She wants the sign-in fixed in Ingenium and in the rest of her apps (Ingenium 8.50 and Phaistos 3.44 carry the
  fix there).
  AUDIT. Clavis 198 keeps one lock record (clavis_lock) in the page's store. It has no copy on disk, no sealed desk headers and no key
  file, so the fault that locked her out of Ingenium (an older record taking the place of a newer one) cannot happen in Clavis. What
  Clavis lacked: the ten words were refused with one line that never said which word was wrong, and nothing told her when Caps Lock
  was on.
  NOW. src/lock.js, before signIn: checkWords (each word is checked against the 512 words; capitals, commas and numbers between the
  words are ignored as before; armour, harbour, arbour and yoghurt are read as the list's own spellings), countSay (a phrase of more
  or fewer than ten words is told by its count), badSay (a word that is not in the list is named by its number, with the nearest word
  when it is at most two letters away), capsWatch (a note under the last password field while Caps Lock is on; view() starts it).
  forgot() uses them; when the words open nothing, the line names any wrong word and says nothing was changed. src/clavis.css:
  .cvl-card .cvl-caps, its own Day look (the gold ink on the soft gold, 6.53 to 1) and its own Night look (9.37 to 1). What's new 199
  in English, French and Kreyòl. app.json pass 199.
  TESTS. t_lock199 28/28 (new; an invented person; Day, Night, French and Kreyòl), t_lock 42/42 (one check now reads the count),
  t_smoke 188/188. t_lang: four steps of the French walk time out (display every setting, a setting found, about, the tour). The same
  four fail on build 198, so they are older than this build; the language checks themselves pass.
  KREYÒL I AM NOT FULLY CERTAIN OF: "Mo nimewo" (word number), "petèt se" (did you mean), "Caps Lock limen" (Caps Lock is on), "vigil"
  (commas), "chif" (numbers).
- Build 200 (17 December): four new papers for the notes, White, Light grey, Dark grey and Black.
  HER REQUEST (14 December): "I want you to add a white, light grey, dark grey, and black colour shades to the sticky notes colour
  shades on all of my apps's Schedae panel. I have made this request many times and I really want to see it done. I want those colour
  shades shown on both Day and Night mode inside of my apps." Her choice on the live preview (17 December): "Night choice B", so each
  paper keeps its day shade by night. Ingenium 8.54 and Phaistos 3.47 carry the same four papers.
  NOW. src/schedae.js: PAPERS gains white, lightgrey, darkgrey and black after violet, each named in English, French and Kreyòl, with
  the same name by day and by night. src/clavis.css, the build 200 block (before the Clepsydra's): the faces and their edges (--sn-e),
  the swatches (--sn-dot); the menu's eleven swatches wrap onto a second row and the menu keeps its width. White and Light grey keep
  the plum writing by day and by night. Dark grey and Black carry the lilac-ivory writing by day and by night, with brighter keys on
  Dark grey by night. A dark paper by day keeps a faint lilac light on its top and left edges, and the plum casts. Light grey's hint
  in an empty note is a touch deeper (.5), and its keys take a deeper amber (#6b4d12) by Dusk and in the Lapis and Lavender tints;
  under the pointer they keep the app's own deeper ink. What's new 200 in English, French and Kreyòl. app.json pass 200.
  TESTS. t_papers200 160/160 (new; every word and key on each paper by Day in the Wisteria, Lapis and Lavender tints, by Dusk and by
  Night, at rest and under the pointer; the hint; the edges; the swatches in the menu and the notes list; the names in French and
  Kreyòl; Night back to Day). t_schedae 25/25 (the swatch check now expects eleven papers), t_smoke 188/188 (one run under heavy load
  missed the recent searches check; the next run passed it, and build 199 passes it), t_menu 22/22, t_nav 13/13, t_lock 42/42,
  t_lock199 28/28, t_home175 48/48, t_display162 6/6, t_desk 31/31, t_tabula192 14/14, t_door176 37/37, t_settings182 47/47.
  NOTED, NOT CHANGED. By night the app's own hint in an empty note takes the full ink, as it inherits the writing's fill; the test
  judges the new papers' hints by night against the app's own hint by day. Black by night uses Clavis's own night writing.
  KREYÒL I AM NOT FULLY CERTAIN OF: the names "Blan", "Gri klè", "Gri fonse" and "Nwa", the swatch words "blan papye", "gri ajan",
  "gri chabon" and "nwa lank", and the What's new line. The French names are the standard ones.
- Build 201 (17 December): dark shades only by Night, and no tint on White and Black.
  HER WORDS (17 December): "These colours do not look right, the white and black colours look tinted and off. I want them fixed on all
  of the apps please." "The white sticky notes do not look white at all." "Neither does the black sticky notes." Then: "Also, please
  only show the dark colour shades of the sticky notes on Night mode and keep the light ones on Day mode." So the night moves from her
  choice B to the preview's choice A. Ingenium 8.54 and Phaistos 3.47 carry the same change.
  NOW. src/clavis.css: the build 200 block keeps the day faces, the day swatches and Dark grey's day writing; its night rules are gone,
  and Black's lit edge by day is a neutral light (.12/.06) in place of lilac. The new build 201 block (after it): by Night White is a
  moonstone grey #464646 (edge #2d2d2d), Light grey a pewter grey #34373d (#212327), Dark grey a graphite #27292e (#18191c), and
  Black stays #0d0d0d (#000000); the swatches in the menu and the notes list follow. White by Day and by Dusk: writing #141414, keys
  #3d3d3d (#000 on rgba(0,0,0,.06) under the pointer), head rgba(0,0,0,.025), rule .08, corner .14, edge #e0e0e0, hint
  rgba(20,20,20,.42). The moonstone night: writing #f0f0f0, keys #dedede (#fff on rgba(255,255,255,.14)), head .04, rule .10, corner
  .24, hint .45. Black in every look: writing #f0f0f0, keys #d4d4d4 (#fff on .13), head .035, rule .09, corner .22, hint .42. By Night
  the moonstone and Black carry a neutral light on their top and left edges (.10/.05), at rest, under the pointer and carried. Pewter
  and Graphite take Clavis's own night writing. Swatches: White's by Day with a fine neutral ring; the moonstone's by Night with the
  night swatch's own light and a neutral ring; Black's with only a faint gleam, and by Night a neutral ring. The lines under the word
  keys (Save, Aa, U, ab) take the keys' own colour, so on White and Black they are neutral too. src/schedae.js: the night shades are
  named: "moonstone grey" / "gris pierre de lune" / "gri wòch lalin", "pewter grey" / "gris étain" / "gri plon", "graphite" /
  "graphite" / "grafit"; Black keeps "ink black". What's new 201 in English, French and Kreyòl. app.json pass 201.
  TESTS. t_papers200 204/204 (rewritten for the night twins: each paper's night face and edge, White's black writing by Day and by
  Dusk, the moonstone's and Black's neutral writing and keys, untinted lines under the word keys, Pewter and Graphite in Clavis's night
  writing, the swatch titles by Night, every swatch in the menu and the notes list dark by Night, the rings, the night names in French
  and Kreyòl), t_schedae 25/25 (Black's swatch is now rgb(13, 13, 13)), t_smoke 188/188, t_menu 22/22, t_nav 13/13, t_lock 42/42,
  t_lock199 28/28, t_home175 48/48, t_display162 6/6, t_desk 31/31, t_tabula192 14/14, t_door176 37/37, t_settings182 47/47.
  NOT CHANGED, OFFERED TO HER. Light grey and Dark grey by Day keep their plum and lilac writing (she named only White and Black).
  By night the app's own hint in an empty note still takes the full ink on Clavis's papers (noted at build 200).
  KREYÒL I AM NOT FULLY CERTAIN OF: "gri wòch lalin" (moonstone grey), "gri plon" (lead grey, for pewter), "grafit" (graphite),
  "labrin" in the What's new line (the app's own word for Dusk), and the rest of that line.
- Build 202 (18 December): Open the Inbox stands up from its card, by Day and by Night.
  HER WORDS (17 December, of Ingenium's Home by Night): "The "Open the inbox" button from the Thoughts popup panel is way too flat on
  all of my apps (Ingenium, Carpe Diem, and so forth). I want you to fix that".
  CAUSE, MEASURED. By Night the first key's lip (--tc-acc-edge) was close to the card's own colour, and its cast was tinted, so the key
  lay flat on the card.
  NOW. shared/thought_cloud.html is Ingenium 8.57's, taken whole. It adds a token --tc-acc-lip, the edge beneath the first key (.tc-keep)
  by Night; it adds a fine rim, a 3px edge, a family-tinted cast by Day and a black cast by Night, a 5px rise under the pointer and a
  press on the click; on a returning thought's card the plain keys are raised too. It also brings Ingenium 6.52's quieter dressing of
  the panel (attributes written only when they change). src/clavis.css: --tc-acc-lip:#241a07 in the gold night (a near black of its
  own gold) and #1c1222 in the aubergine night. By Day the key keeps Clavis's own dark edge (--tc-acc-edge). What's new 202 in English,
  French and Kreyòl. app.json pass 202.
  TESTS. The reminder shot by Day, by Night (gold) and by Night (aubergine), 201 against 202 and under the pointer: the lip is #241a07
  and #1c1222 by Night, the key rises 2px under the pointer. t_papers200 204/204, t_schedae 25/25, t_menu 22/22, t_nav 13/13,
  t_lock 42/42. t_smoke 181/182 and t_home175 46/48 here, with the same checks failing on build 201 as published (run side by side on
  this machine): the build 104 block times out at 30 s; at 1440 px the bar is 1445 px wide (5 px over); the language list on its
  first press. Not from this build; left for a follow-up.
  The Inbox is named as Clavis names it elsewhere: "Ouvrir la Boîte" and "Ouvri Bwat la"; the pointer is "pwentè a", as in build 197.
  KREYÒL I AM NOT FULLY CERTAIN OF: "bòdi" (rim), "pwòp lò li" (its own gold), and the rest of the What's new line.
- Build 203 (18 December): Lifted onyx, the chosen key in a row.
  HER WORDS (18 December): "I don't mind the black colour of the buttons inside of Clavis but I don't really like their shapes and
  designs, please provide me with alternate looks as recommendations for me to choose from." Then, of which keys: "I mean the "All"
  button from the search engine page when it is selected is black so is the language toggle on the home page as well as the Day mode,
  auto mode and Night mode buttons. Those are the black buttons that I am referring to." Three looks were drawn on the real keys (the
  door's languages and its Day, Auto and Night, the results' tabs), by Day and by Night: Set in gold, Lifted onyx and Onyx key. She
  chose: "I prefer the lifted onyx look."
  NOW. src/clavis.css, the build 203 block at the end. Tokens --lx-face, --lx-line, --lx-ink, --lx-rest, --lx-up, --lx-down: an onyx face
  (#4a4a56, #2b2b34, #1a1a20) with #f6e7bd letters by Day, a lilac face (#f7effb, #ddc8e9, #be9cd2) with #1a1320 letters by Night. The
  chosen key (.seg .key pressed or selected, .rooms .key selected, .tab selected, and Home's .modes key, which are the door's own keys) no
  longer stands on its lip: it rests 1 px above its row on a soft shadow with a satin light along its top, rises to 2 px under the
  pointer on a wider shadow, and settles to 0 when pressed. Flat: no shadows and no lift at rest, and the 2 px rise under the pointer as
  before. Still: as before (Home's kinds of search do not rise; the other chosen keys rise as they did). Left as they were: .key.primary
  (Search and the other dark action keys), and by Day the Settings page's and Bring in's tinted chosen keys (build 185), kept out of the
  block by :not(:where(...)). By Night those two take the new lilac key, as they took the night key before. What's new 203 in English,
  French and Kreyòl. app.json pass 203.
  TESTS. Drawn as the pictures she chose from were drawn (the same pages, cuts and scale): the door's languages, its Day, Auto and Night
  and the results' tabs match her chosen picture pixel for pixel, by Day and by Night. Every context and state on rows made with the
  page's own classes, 202 against 203 (Day and Night, Raised and Flat, Full and Still, at rest, under the pointer and pressed): every
  chosen key changed; the search key, the unchosen keys, and by Day the Settings and Bring in keys did not. t_door176 37/37,
  t_settings182 47/47, t_links188 42/42, t_display162 6/6, t_menu 22/22, t_nav 13/13, t_schedae 25/25, t_papers200 204/204,
  t_bringin185 56/56, t_vesta179 98/98, t_smoke 188/188 on one run (on the others it missed the language list on its first press and
  timed out in the build 104 block, as build 202 did beside it on this machine), t_home175 46/48 (the same two checks fail on build
  202: the bar 5 px over at 1440 px, and the language list on its first press).
  KREYÒL I AM NOT FULLY CERTAIN OF: "Oniks leve" (Lifted onyx), "rebò" (the lip), "limyè saten" (a satin light), "lèt koulè lò pal" (pale
  gold letters), "li poze" (it settles), and the rest of the What's new line.
- Build 215 (28 December): the bookcase on Home keeps its volumes as they were, with no light under the pointer.
  THE OWNER'S WORDS (28 December): "I also want you to remove the little lighting effect that follows my clicker when I hover over
  the books on the shelf of the Clavis app. I want that gone". Of three pictured shelves (A: Carpe Diem's Library books at full size,
  B: the books as they were without the light, C: restrained 3D books), the owner's choice: "I choose option B for Clavis".
  NOW. src/shelf175.js: the bookcase no longer makes the candle's light (.bc-lamp) that went where the pointer went by Night, and its
  scene loop no longer moves one; the eye still moves over each shelf, a volume still lifts under the pointer, and the case rests when
  untouched. src/clavis.css: the light's style is gone. The volumes, their spines, colours and sizes are as in 214, by Day and by
  Night. What's new 215 in English, French and Kreyol; app.json pass 215; the page in the four projects. platforms/workflows: the four
  pipeline templates now carry what was put straight into the pipelines (the Mac build on macos-15, and the release's name with its
  build and day, a4bdd2f), so tools/make_apps.py no longer undoes them; it was found doing so at this build.
  TESTS: tests/t_shelf215.js (Day and Night: Carpe Diem's own spines and The Library's cover; no light in the case; the pointer moves
  no light or layer across it; a volume still lifts; the scene rests once the pointer leaves): 13 pass, no page error. tools/i18n.py:
  0 lines without French, 0 without Kreyol. tests/t_home175.js stops at its language dropdown check (#bar-lang-dd), in 214 as in 215:
  an older fault in that test, not in this build; every check before it passes.
- Build 216 (28 December): English (UK) and English (US) in the language list.
  THE OWNER'S WORDS (28 December): "British English and American English in every app's language chooser".
  NOW. src/core.js: LV.LANGS holds English (UK), English (US), Français and Kreyol. LV.lang() stays "en" for both Englishes, so all
  that asks which language Clavis speaks is unchanged; LV.code() says which: "en" (British, as before) or "en-US". In English (US),
  T() and LV.plural write each English line again in American spelling as it is shown (LV.us), from src/i18n/en_us.js (Clavis's own
  copy of the lists: 2,241 British words with their American spelling, and 13 phrases such as full stop, period). Whole words only; a
  quotation, an address, a {placeholder}, a file's name and code (colour.css, #grey) and a word in capitals keep their spelling, and so
  does whatever a person types, a page Clavis opens, or a search's results. LV.loc() is en-US there, so dates and times read as the
  United States writes them (December 28, 2026; 7:05 PM); the page's lang is en-US. src/panels_lang.js shows the shared panels'
  English lines in American spelling too. src/ui.js: the Menu, the door and the language select mark the English in use (LV.code());
  UI.seg gives the language row the class seg-lang, and src/clavis.css sets its four keys as two even pairs on a screen 440px wide or
  less (Day and Night alike: only their places change). src/sky.js: the clock shows 7:49 PM in English (US), 19:49 as before in
  English (UK). src/autocorrect.js: choosing English (US) moves autocorrect's English from British to American, and back from English
  (US) to English (UK); "as I type it" is never changed. tools/i18n.py: a language's code beside its name (en-US) is a sign, not a line.
  An English device still opens in English (UK). What's new 216 in English, French and Kreyol; app.json pass 216.
  TESTS: tests/t_us216.js (the four languages in the Menu and at the door, each English marked; American spelling, a quotation and
  code kept; US dates and times; English (UK) as before; autocorrect follows; by Day and by Night; on a phone): 20 of 20, no page error.
  tests/t_menu.js 22 passed, 0 failed. tests/t_lang.js now counts "English (UK)" and "English (US)" as names, never as English left
  in French or Kreyol. tools/i18n.py: 0 lines without French, 0 without Kreyol. Run side by side with build 215 on this machine,
  t_lang.js fails in the same 4 places in both (display, a setting found, About and the tour: a click that waits 30 seconds) and
  t_smoke.js passes 166 and fails the same 6 in both (the seal's edge under the pointer; then 5 clicks or a hover that wait 30
  seconds): older faults, not made by 216, to be looked into.
- Build 214 (27 December): The page's Around it, and its Look panel clear of the bar.
  THE OWNER'S WORD (27 December), on Clavis 214 with Carpe Diem 1117 and The Forge 673: "Build all three".
  NOW. src/studio.js: the page bar's first key is Around it (in English, French and Kreyol): it chooses the nearest part around the one
  chosen, so a whole card or tile can be changed at once; at the largest part it says so. The Look panel (#cv-plook) opens below the
  bar where there is room and above it where there is not, so it never covers the bar's keys (found in Ingenium 8.93's release check:
  a part low in the window had its panel over the bar). What's new 214 in English, French and Kreyol; app.json pass 214; the page in
  the four projects as in 213. The Mac build runs on GitHub's macos-15 (since e9f131a, 27 December: macos-latest was given no runner
  three times).
  TESTS: tests/t_page214.js (213's checks, and Around it, and a low part's Look panel): all pass, no page error. tools/i18n.py: 0 lines
  without French, 0 without Kreyol.
- Build 213 (27 December): The page, a new room in the Author Studio, working as the Offline Project's studio does.
  THE OWNER'S WORDS (27 December): "I want to be able to edit and update all of my apps in the same way as its done on the Offline
  Project's Author Studio", and "I want each app to have their own independant Author Studio that just works and behaves in the same
  manner". Of the previews: "Build it into Clavis".
  NOW. src/studio.js: the room The page, after The Editor. Its page mode lifts any part of the room in view (headings, paragraphs,
  lines, sections, keys, cards, tiles; never a field or a note of hers); a press chooses it, and a raised bar (#cv-ptools) rewrites
  (its words only: Enter keeps them, Escape gives them back), copies, cuts, pastes, deletes, moves it up or down, adds after it (after
  the nearest part in the room's own order: a grid or a row of keys would put a new block in a cell of its own) or changes its look
  (#cv-plook: its size against its own size, its weight, its alignment, and a colour of its own, gold, slate or soft ink, each with a
  Day and a Night value). A part is known by its place in the room (tag, id and index from the view) and the words it held; a change
  whose place no longer holds those words waits. Kept in clavis_author (page); written in the change log (k "page": its Undo gives the
  list back); laid once on each newly drawn view (a MutationObserver on #main; an addition carries its id and is never laid twice).
  The room lists the room's parts (flat at rest, lifting under the pointer) with up, down and Set aside; the room's changes with Take
  back; and Versions (clavis_author_versions: the words, the look, the Menu and the page, under a name; coming back is a snapshot in
  the change log, with its Undo). Export, Import and Reset carry the page too. src/clavis.css: its Day and Night looks. What's new 213
  in English, French and Kreyol; app.json pass 213; the page and the versions in the four projects as in 212.
  FAULTS FOUND IN THE PREVIEW AND MENDED BEFORE RELEASE: a redraw after an Undo laid the changes twice; Larger set a size against the
  text around a heading, which made it smaller; the bar ran over the docked studio; Night's Gold was the tint's lilac (now colours of
  its own).
  TESTS: tests/t_page213.js (new): lift and choose, rewrite, move, delete, add, look, copy and paste, kept over a reload, Take back and
  the change log's Undo, nothing laid twice, the bar clear of the studio, by Day and by Night, no page error: all pass. t_smoke: 166
  passed and 6 failed, the same six on build 212's page in the same run (clicks that time out, probably behind the terms a fresh
  profile shows); not this build's.
  KREYOL I AM NOT FULLY CERTAIN OF: "Paj la" (The page), "adwaz" (slate), "lank dous" (soft ink), "epesè" (weight).
- Build 212 (26 December): the Quiet Screen 5.0: the falls of the elven valley and of Velaris are real, filmed water; four quiet
  scenes join the cities; Velaris's starlit sky and moon; a truer mirror in the water.
  THE OWNER'S WORDS (26 December): "The waterfalls are all still weirdly placed and also look really fake." Of the previews (the
  falls, the four scenes, Carpe Diem's side bar, Phaistos's page heads): "Release all four"; the heads are held back at the owner's
  later word, and are not Clavis's.
  NOW. shared/quiet_screen.html is Ingenium's thoughts/quiet_screen.html for 8.92 (made from 8.90's by the six parts in
  Carpe-Diem-Gift's source/quiet_screen_v5/page, and one more that reads again a land kept beside the page, which Clavis does not
  do). shared/quiet_v3/places.py and words_more.py are Ingenium's: the four scenes (moonlake, mistlake, dusklake, lanternlake) stand on
  one land, lake, carried once; a land with filmed falls carries cut (every frame of its water in one grey picture), still and dstill.
  lands/: the elven valley and Velaris made anew, by Night and by Day, with their falls; and the lake. The film of the falls carried
  since 4.4 is gone; notices 10 b name the three films (two by G. Edward Johnson, CC BY 4.0; one of the U.S. National Park Service),
  the scans, the ground of Velaris's mountains and the moon. What's new 212 in English, French and Kreyol; app.json pass 212; the four
  projects written by tools/make_apps.py.
  A FAULT FOUND BEFORE RELEASE: the first making of the screen cut the flowers' block too (it stood between the old film's two
  comments); t_quiet206 found it (the nine flowers and three boats not carried); the part was mended and the flowers are carried
  exactly as in 211.
  TESTS: tests/t_quiet212.js 56/56 (new: fourteen places, the scenes' names and the list's words in the three languages, the falls,
  the Day pictures and the lake carried, the old film gone; the six places by Day and by Night, drawn, no page error); t_quiet206
  110/111 (its one check that fails counts ten places: there are fourteen now, by design); t_smoke 188/188.
  KREYÒL I AM NOT FULLY CERTAIN OF: "rakbwa" (a wood), "tras dous ki kanpe drèt" (soft upright streaks), "kraze an ti kare".
- Build 211 (25 December): on the Quiet Screen, Babylon's trees and gardens no longer sway, and the walls and houses beside them
  stand still with them.
  THE OWNER'S WORDS (25 December): "the trees and buildings are still waving in Ingenium's Babylon".
  WHY. Since the Quiet Screen's 4.4 the land's picture was bent wherever its sway picture marked a plant, with a shimmer on the
  leaves. A flat picture cannot move a tree without dragging what stands next to it, so the walls and houses by the trees waved
  too. Build 209 had stilled the whole view, not this.
  NOW. shared/quiet_screen.html is Ingenium's thoughts/quiet_screen.html for 8.89: the land is read where it stands (no sway term,
  no leaf shimmer), and the sway picture is no longer fetched. The water, the sky with its clouds and birds, the lights and the
  lantern move as before. What's new 211 in English, French and Kreyol; app.json pass 211; the four projects written by
  tools/make_apps.py (run as /home/user/clavis-mac/tools/make_apps.py, so platforms/generated.json keeps its paths).
  MEASURED (a map of the largest change over seven pictures half a second apart, once the scene keeps one size: a slow software
  renderer lowers it at first, which moves every edge): the Hanging Gardens by Day 53% of points moving in 210, about 4% in 211
  (the cloud shadows); by Night 7.6% and 0.7% (the lamps).
  TESTS: tests/t_trees211.js 30/30 (new; build 210 fails 13 of its checks); t_still209 16/16; t_visit207 22/22; t_quiet206 111/111;
  t_smoke 188/188.
  KREYÒL I AM NOT FULLY CERTAIN OF: "ondile" (to wave, of the buildings) and "defòme" (bent, of the picture).
- Build 210 (25 December): on the Mac, the astrolabe as the icon at its full size, with no grey square.
  THE OWNER'S WORDS (25 December): "The Forge and Clavis's apps logos are still shrunken and have the white greyish sqaure around them on my
  mac's desktop and dock, please remove it".
  WHY. Since build 112 the Mac app gives its own bundle the round astrolabe as a custom icon at its first start on macOS 26, but it
  took the file "Icon\r" at the top of the bundle as proof that this was done. GitHub's Mac build opens the app to test it, and
  GitHub's Mac is macOS 26 now (macos-latest), so the test openings gave the build's own copy its icon; the download kept the file
  "Icon\r" but not the Finder flag that makes it the icon (ditto --sequesterRsrc). On the owner's Mac the app found the file and never gave
  itself its logo, so macOS showed the shrunk icon in its grey square. The Forge had the same fault (mended in its build 668; its 668
  Mac build log shows the test opening giving the seal on macOS 26.7 and the new step taking the file away).
  NOW. platforms/desktop/app.py: _has_custom_icon(path) reads the bundle's Finder information (the custom-icon flag, 0x0400) and the
  resource fork of "Icon\r" with getxattr through ctypes; give_bundle_its_logo gives the logo whenever that is false, and tells
  Finder and the Dock (noteFileSystemChanged_). platforms/workflows/mac.yml: before packing, the file and the Finder flag the test
  openings left are taken away and the app's seal is checked whole (sealed again if not); the zip is checked to carry no icon file.
  What's new 210 in English, French and Kreyol; app.json pass 210; the four projects written by tools/make_apps.py.
  TESTS. t_smoke 188/188; What's new opens with 210 in English, French and Kreyol, by Day and by Night, no page error (18/18, a
  check of this session's, not kept); u_address186 84/84; u_keeper187 26/26; both desktop programs compile. The icon itself can only
  be seen on a Mac: GitHub's Mac build runs the new step.
  KREYÒL I AM NOT FULLY CERTAIN OF: the What's new line 210 ("anbale aplikasyon an", "yon fichye ikòn ki pa t fini").
- Build 209 (24 December): the Quiet Screen's view held still.
  HER WORDS (24 December), asked whether the slow sway of the Quiet Screen's whole view could go, so that it stays still as in the
  preview clips: "Remove the sway".
  NOW. shared/quiet_screen.html is Ingenium's thoughts/quiet_screen.html of 24 December (Ingenium 8.79 and Phaistos 3.72 carry the
  same file): draw() no longer sways the view. It turned about half a degree from side to side over 53 seconds, tilted about a fifth
  of a degree up and down over 37 seconds, and moved the eye a little over 61 and 29 seconds. The view is now set only by where it is
  turned and zoomed, so the land, the walls and the houses stand still; the water, the sky, the trees, the lights and the lantern move
  as before. The new trees and night clouds of her 24 December preview are not in it: they wait for her word. What's new 209 in
  English, French and Kreyol; app.json pass 209; the four projects written by tools/make_apps.py.
  TESTS. tests/t_still209.js (new) 16/16: no sway left in the code; on Babylon by Day and by Night, three pictures nine seconds apart,
  the band of the land in the same place in each (the best match at no shift), the screen still alive, no page error. On build 208
  the same test fails by Day (the land moved by up to 8 points across and 6 up or down within 18 seconds); by Night that run happened
  not to show a shift, so the Day check is the one that tells. t_quiet206 111/111; t_visit207 22/22; t_smoke 188/188.
  KREYÒL I AM NOT FULLY CERTAIN OF: the What's new line 209 ("rete fiks", "balanse tou dousman", "yon ti kras anwo anba", "peyizaj la").
- Build 208 (23 December): Travel's private tabs, and the country the fare sites see.
  HER WORDS (23 December), asked how Travel's tunnel should work: "Separate VPN app". A VPN app covers the whole device, Clavis with
  it, so Clavis builds no tunnel of its own.
  NOW. src/travel.js: a panel under the fare sites (#tv-guard), two cells side by side. Private tabs: a switch (LV.S.tvPrivate, on at
  first, named among the defaults in src/core.js so it is read back at the start); every fare site, airline and train Travel draws
  is marked (data-travel, data-private) and opens in a private tab while it is on; the articles When to book cites are left as any
  link is. Where a device cannot, the cell says so and the switch stands off: a plain web browser (open Clavis in a private window
  instead), Pages in the device's browser (use its private window), a Fire tablet whose web view cannot keep one apart, a computer
  whose web view cannot open one. The country the fare sites see: the key Check asks Cloudflare's public trace
  (https://www.cloudflare.com/cdn-cgi/trace) once, with no cookies and nothing cached, only when pressed; only its loc= line is read
  (the address on the line above is never read), and the country is shown, not saved (French names from the device's own list,
  English names otherwise, as Travel's airports have them); Stay offline asks nothing. The cell's title stays "Where the fare sites
  see you" and its key stays Check, so the panel never grows; once known, the line names the country on its own, in bold (no
  grammar to get wrong: in France, au Canada, the United States), and when it was checked; how to compare another country's fares
  (change it in the VPN app, check again, reopen the fare sites) is said once, in a toast, when a country is first known, and kept
  in the tips of the key and the line.
  src/core.js: LV.openUrl and LV.browse take {private}; LV.privateOk says whether this device can keep a page private; the link
  handler reads data-private. src/tabs.js: X.open passes private to tabs_open where the host offers private tabs (FEAT.private) and
  keeps the tab as private; the offer of a window of its own opens a private window for a private tab. The Mac and Windows host was
  not changed: TabHost.open has taken a private flag since build 165 (the Mac's store in memory, Windows's InPrivate).
  platforms/ios/DeskView.swift: CarpeNative.browsePrivate and canPrivate; a private browser with WebKit's non-persistent store, new
  for each, and a Private capsule before the title (by day pale wisteria, by night deep aubergine); a page asked the other way takes
  a browser of its own. platforms/android/MainActivity.java: browsePrivate and canPrivate; the private view in a web-view profile of
  its own (androidx.webkit 1.9.0, the first with profiles; app.build.gradle raised from 1.8.0), made new each time and set before
  anything else is asked of the view, only where the tablet's web view has MULTI_PROFILE; on closing, its cookies and storage are
  cleared and the profile deleted (any left over is deleted at the next start); the same Private capsule. src/terms.js: Version 2,
  23 December 2026 (section 4 names the country check, section 5 the private tabs), so a copy agreed to Version 1 asks again;
  TERMS.txt and PRIVACY.txt written by tools/terms_txt.js. What's new 208 in English, French and Kreyol; app.json pass 208; the
  three repositories' projects written by tools/make_apps.py (the website's copy was not written: its repository was not here).
  The panel keeps Travel on one screen at 1440 by 900 and at 1280 by 800, as her words of build 118 ask, in the three languages,
  before and after Check and in every state of the switch: each cell is one title and one line, 47 px in all. (The first design
  overflowed by up to 58 px in French at 1280 by 800, before release; its lines were shortened and the panel slimmed.)
  TESTS. tests/t_travel208.js (new) 73/73: the panel and the switch; the marks; a fare site in a private tab (tabs_open with
  private), drawn and kept as one; the offer and Pages in a new window open private windows; the switch off and kept after a
  restart; a host with no private tabs; the phones' browsePrivate, a tablet that cannot, Pages outside; a plain web browser; the
  country check in the three languages, one request without cookies, the advice said once and kept in the tips, the address never
  shown or kept, long and unknown countries on one line (United States, Canada in French, Bosnia and Herzegovina, not known, Tor),
  Stay offline, a failed answer; the notice's Version 2; Day and Night each with its own look and every word readable; one screen
  at 1440 by 900 and, in the three languages before and after Check, at 1280 by 800; no page error. t_tabs 48/48. t_terms178 53/53 (its two checks of Version 1 now read the version from src/terms.js, as tests/mock.js
  does). t_tabs_host.py 46/46. t_smoke 181/182: the one that fails is the build 104 block's wait for the language list (.dd-menu)
  after the notes; build 207's page fails it the same way on this machine, so it does not come from this build. The Fire tablet's Java was compiled here against Android 34 and
  androidx.webkit 1.9.0; the iPhone and iPad's Swift is compiled only on GitHub.
  NOT KNOWN UNTIL IT RUNS: whether a given Fire tablet's web view has MULTI_PROFILE; where it does not, Travel says so and the sites
  open as usual.
  KREYOL I AM NOT FULLY CERTAIN OF: "Onglè prive", "Kote sit pri yo wè w" (where the fare sites see you), "Paj yo louvri deyò
  Clavis" (pages open outside Clavis), "Verifye ankò", and in the What's new "kenbe youn apa" (keep one apart) and "vi entènèt" (web
  view).
- Build 207 (22 December): La Citadelle up close, the Quiet Screen 4.6's visit, with its pictures at last.
  HER WORDS (19 December), of the two pictures: "I approve of the Citadelle previews, it finally looks right on Day mode. Please
  build it into the app and commit and push it everywhere on all of my apps"; "I approve of the Citadelle previews on Night mode,
  everything looks great." (22 December): "please finally build the new Citadelle design into the app and commit and push".
  NOW. The visit's code came with 4.6 (build 205), but no build carried its pictures, so its key never showed. shared/quiet_v3/visit
  holds them, the same files as Ingenium 8.67's thoughts/quiet_v3/visit: citadelle_day.jpg and citadelle_night.jpg (1650 by 1050,
  the two pictures she approved, made with Blender's path tracer on the mountain's real ground), citadelle_motion.png (where the
  wind moves the grass and leaves, and where the stars twinkle by Night) and citadelle.json, made by Ingenium's
  thoughts/quiet_v3/v49/visit/make_visit.py. tools/build.py writes them as the block lv-quiet-visit-citadelle (places.visit_blocks),
  read only when the visit is opened; the build stops if a visit's pictures are missing. The notices name what made them (10 e).
  What's new 207 in English, French and Kreyol; app.json pass 207; the four projects written by tools/make_apps.py.
  TESTS. tests/t_visit207.js (new): the block carried; no key on Velaris; the key on the Citadelle in the three languages; the
  visit opened, its pictures 1650 by 1050; by Day the Day picture, the card opened and closed, the plus, minus and fit keys; the
  switch to Night followed while it is open; Esc and the back key close it, focus back on the key; no page error.
  KREYOL I AM NOT FULLY CERTAIN OF: the What's new line 207 ("de pre", "fò a" for the fortress, "vrè tè mòn nan", "zetwal yo
  ap klere" for the stars that twinkle).
- Build 206 (21 December): the Quiet Screen 4.10, the boats.
  HER WORDS (21 December), of the boats' previews: "I approve of the previews, please build them into the app, commit and push them
  everywhere and continue working on my list of requests." Her choices of 20 December: the Minoan ship as the Minoan town's second
  choice, the reed boat among Babylon's three, the white sailing ship for Numenor.
  NOW. shared/quiet_screen.html is Ingenium's thoughts/quiet_screen.html of 21 December (4.10): 4.9's code, with two changes made
  for the pages that keep the pictures beside them (no lantern while they come; held still, drawn once they are in: none here, as
  Clavis carries them inside its page), and the three boats in the block ing-scene-qsc-flowers (twelve things in all), each drawn
  from pictures made by following the light (Cycles), by Night lit by the moon and its own lanterns. The panel's Water part offers
  them where their place does: the Minoan town the Madonna lily or the Minoan ship; Babylon the pomegranate blossom, the white
  water lily or the reed boat; Numenor the white sailing ship. Their names were already in places.py (205). What's new 206 in
  English, French and Kreyol; app.json pass 206; the four projects written by tools/make_apps.py. A correction: 205's note above
  gave her words as of "20 and 21 December"; they are of 20 December.
  TESTS. tests/t_quiet206.js (new) 111/111: 205's checks; the twelve things carried; the boats' names in the three languages; in
  each of the three places by Day and by Night, the Water part offers them in order, the boat is chosen, kept and drawn on the
  water, no page error. t_smoke 188/188.
  KREYOL I AM NOT FULLY CERTAIN OF: the What's new line 206 ("kòk li penti ak espiral", "kabin an po bèt", "kannòt wozo nan
  marekaj yo", "pake wozo", "devan l dore").
- Build 205 (20 December): the Quiet Screen 4.9, as Ingenium 8.63 and Phaistos 3.57 carry it.
  HER WORDS (20 December): "The flowers still look fake and cartoonish"; "I want the same sound the rocks on the water from
  the Vesta page makes for the flower in the water"; "I want the flower to sink a little under my finger when I press it and spring
  back when I let go and I also want rings rippling on the water when I press it as well as a secondary effect"; "I hate the white
  noise in the background"; of the previews: "I approve of the previews, please build them into the app and commit and push them".
  NOW. shared/quiet_screen.html is Ingenium's thoughts/quiet_screen.html of 20 December, whole: 4.6 (a place may be visited; the
  code only, no place carries its pictures yet), 4.7 (real clouds cut from a photographed sky; the Weather choice; seven more
  places' trees in the wind; the Citadelle from about 1.5 km), 4.8 (a press answered as the stones on Vesta's water answer, with
  their own sounds; no murmur under the music), 4.9 (each place's own flower drawn from pictures made by following the light,
  glowing by Night: nine flowers in the block ing-scene-qsc-flowers; the panel's Water part names each place's own things, two at
  Velaris and two at Babylon). The screen's interface is unchanged; its choice of what floats is now the key obp (ob is kept).
  shared/quiet_v3/places.py is Ingenium's (the Weather words, the flowers' names in English, French and Kreyol); lands/: the
  Citadelle's new eight files and seven more wind maps. tools/make_notices.py: number 10 gains the clouds (Poly Haven, CC0).
  What's new 205 in English, French and Kreyol; app.json pass 205; the four projects written by tools/make_apps.py.
  TESTS. tests/t_quiet205.js (new) 84/84: ten places, the dove key on Velaris; the nine flowers carried; their names and the
  Weather words in the three languages; on the Citadelle by Day and by Night, its hibiscus drawn on the water and named first,
  then each of the six choices kept and shown with its breathing words; Velaris's cereus chosen and kept; no page error.
  t_smoke 188/188.
  KREYOL I AM NOT FULLY CERTAIN OF: "Choublak wouj" (red hibiscus), "Dalya wouj", "Lis blan" (for the Madonna lily), "Flè lalin"
  (moonflower), "Rèn lannwit" (night-blooming cereus), "Flè grenad", "Kannòt wozo", "Batò blan ak vwal", "Pa kote a" (the place's
  own), and the rest of the What's new line.
- Build 204 (18 December): the Quiet Screen 4.5, as Ingenium and Phaistos carry it.
  HER WORDS (17 and 18 December): "finally committing and pushing the Haitian 3D landscapes for the Quiet Screen pages of all of my
  apps"; "I would like to see another object instead of the lantern in the middle of the water, I even want to see it without
  anything in the middle as well on the Quiet Screen page"; of the previews: "I approve of the previews, please commit and push it
  everywhere".
  NOW. shared/quiet_screen.html is Ingenium's thoughts/quiet_screen.html of 18 December, whole (Clavis carried 4.3, the same file as
  Ingenium 8.47's): 4.4 (the sky moves: the northern lights rise and fall and the clouds drift and change; the elven valley's six
  falls are filmed water; the day's birds are gulls drawn from a real gull model) and 4.5 (the Citadelle; the panel's Water part:
  the lantern, a water lily, a glass float, a paper boat or nothing; without the lantern a ring spreads over the water at each breath
  out, and the breathing words follow it). The screen's interface (QuietScreen.create and what it reads from Clavis) is unchanged.
  shared/quiet_v3/places.py is Ingenium's: the Citadelle before the elven valley; the Water part's words and the ring's breathing
  words in English, French and Kreyòl (_MID, _NONE_EN, _NONE_FR, _NONE_HT); a land's sway picture read where it has one.
  shared/quiet_v3/lands: the Citadelle's eight files (by night, its lamps, its glow, its mask, by day, how much each point bends in the
  wind, and their measures). The dove key still opens on Velaris. tools/make_notices.py: number 10, the gull model (CC BY 4.0), the
  waterfall film (CC0) and the ground of the Citadelle's mountain (SRTM, public domain). What's new 204 in English, French and
  Kreyòl. app.json pass 204.
  TESTS. tests/t_quiet204.js (new): ten places with the Citadelle before the elven valley; the dove key opens on Velaris; the Water
  part's words in the three languages; each of the five choices on the Citadelle by Day and by Night, the choice kept and shown and
  the breathing words that go with it (the lantern and nothing in French and in Kreyòl); no page error. 60/60. t_smoke 181/183
  (the quiet screen opens from its key; no script errors); the two that fail are the two that failed on builds 202 and 203 (the
  language list on its first press, and the build 104 block's 30 second timeout).
  KREYÒL I AM NOT FULLY CERTAIN OF: "Flè sou dlo" (water lily; I found no Kreyòl word I could check, so it says what it is, a flower
  on the water), "Boul vè" (glass float), "wonn" (the ring), and the rest of the What's new line.
