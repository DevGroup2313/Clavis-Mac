# Clavis's editions

Every build of Clavis is made into every edition below, in the same session (the working rule "Every edition follows every build", CLAUDE.md). The release that makes a build writes each row's new build here. A row marked behind or waiting is not done.

| Edition | Where it lives | Devices | Build | Made by | Checked by |
| --- | --- | --- | --- | --- | --- |
| Full | `clavis.html` in Clavis-Mac, Clavis-Window and Clavis-IOS-Android, and each one's Releases | Mac, Windows, iPhone and iPad, Android and Fire | 224 (1 January 2027) | `tools/build.py`, then `tools/make_apps.py` | `tests/` (`t_rooms222.py`, `t_smoke.js`) |
| Public sample | made by `tools/editions.py sample OUT_DIR`; not published yet (the owner's rule: the committee demo is the one The Offline Project features) | — | can be made at any build | `tools/editions.py` | — |
| Committee demo (copy CV-JSZVXD) | carried by The Offline Project (`apps/clavis.html`, both halls, from its build 9) | (inside The Offline Project) | 223 (1 January 2027; The Offline Project 13); 224 follows in The Offline Project 14 | `tools/editions.py committee OUT_DIR` (written at build 222; build.py's edition support since build 128) | its terms at the first opening, its mark, its own storage prefix, no page error (checked by Day and by Night) |
| The copies carried by The Offline Project | `apps/clavis.html` in both halls: the committee demo (from its build 9); `clavis/`: Clavis's own website, the full Clavis, written by `tools/make_apps.py` | (inside The Offline Project) | 223 (build 13, 1 January 2027); 224 follows in build 14 | copied in as their own step, each room page with the hall's shim | The Offline Project's tests |
| Clavis Othello | Clavis-Othello (an app of its own since 25 December 2026, and the browser Othello carries) | its own | its own | its own | its own |
