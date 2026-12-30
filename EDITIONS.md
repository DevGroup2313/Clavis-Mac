# Clavis's editions

Every build of Clavis is made into every edition below, in the same session (the working rule "Every edition follows every build", CLAUDE.md). The release that makes a build writes each row's new build here. A row marked behind or waiting is not done.

| Edition | Where it lives | Devices | Build | Made by | Checked by |
| --- | --- | --- | --- | --- | --- |
| Full | `clavis.html` in Clavis-Mac, Clavis-Window and Clavis-IOS-Android, and each one's Releases | Mac, Windows, iPhone and iPad, Android and Fire | 221 (30 December 2026) | `tools/build.py` | `tests/` |
| Public sample | made by `tools/build.py` with an edition (src/edition.js); its driver `tools/editions.py` is not in this repository, and where it is published is still to be found | — | unknown | — | — |
| Committee demo | as above | — | unknown | — | — |
| The copy carried by The Offline Project | Offline-project-forest `apps/clavis.html` | (inside The Offline Project) | 179, behind | copied in as its own step | The Offline Project's tests |
| Clavis Othello | Clavis-Othello (an app of its own since 25 December 2026, and the browser Othello carries) | its own | its own | its own | its own |
