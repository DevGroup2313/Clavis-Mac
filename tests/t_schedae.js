/* Clavis build 137: Schedae. Her words (28 November 2026): "You need to revert whatever you did to my sticky notes RIGHT NOW! ... You regressed
   the look of my sticky notes and gave it this messed up light and flat effect when my mouse hovers over it"; "my previous 3D design was
   perfect the way I designed and made them, I just wanted new colours for the Clavis app"; "the new colour swatches for the sticky notes are
   freaking ugly and do not fit the app"; "The Schedae panel is way too big and looks nothing like what I requested"; "replace the tan ugly
   colour check look with the wisteria colour". Her note as she designed it (build 134's), its papers as they were, the menu she approved
   (28 November: "the new menu panel look with the raised 3D popped out look"), and the notes list as Ingenium's small card.
   node tests/t_schedae.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
/* build 138, her choice (28 November 2026): "I choose Option B - Wisteria garden but I want the blue colour from option A to also be
   added and I want the champagne night mode look to be adjusted so it doesn't look like this ugly mustard colour" */
const DAY = { ivory: 'rgb(250, 246, 242)', gold: 'rgb(244, 231, 200)', sky: 'rgb(217, 227, 245)', hydrangea: 'rgb(223, 224, 246)', rose: 'rgb(241, 220, 239)', sage: 'rgb(232, 227, 238)', violet: 'rgb(228, 214, 243)' };
const NIGHT = { ivory: 'rgb(43, 39, 48)', gold: 'rgb(66, 56, 51)', sky: 'rgb(29, 42, 69)', hydrangea: 'rgb(36, 38, 63)', rose: 'rgb(56, 33, 58)', sage: 'rgb(44, 40, 51)', violet: 'rgb(49, 35, 74)' };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1');
    const cols = ['ivory', 'gold', 'sky', 'hydrangea', 'rose', 'sage', 'violet'];
    localStorage.setItem('clavis_schedae', JSON.stringify(cols.map((c, i) => ({ id: 'sn-' + i, doc: ['Note ' + c + ': read Shannon (1948)'], ts: Date.now() - i * 1000, pinned: i !== 5, color: c, x: 30 + i * 200, y: 330 + (i % 2) * 40 })))); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p.waitForSelector('.sticky-note'); await p.waitForTimeout(400);
  const faces = () => p.$$eval('.sticky-note', l => Object.fromEntries(l.map(e => [e.getAttribute('data-sn-col'), getComputedStyle(e).backgroundColor])));
  let f = await faces();
  ok(Object.keys(f).every(k => f[k] === DAY[k]), 'her papers as they were, by day: ' + Object.keys(f).map(k => k + ' ' + f[k]).join(', '));
  const deep = await p.$eval('.sticky-note[data-sn-col="sky"]', e => getComputedStyle(e).boxShadow);
  ok((deep.match(/inset/g) || []).length >= 4 && (deep.match(/rgba?\(/g) || []).length >= 7, 'her 3D note: the lit top and left edges, its own darker edge at the right and the foot, and its casts');
  const nb = await (await p.$('.sticky-note[data-sn-col="sky"]')).boundingBox(); await p.mouse.move(nb.x + 100, nb.y + 90); await p.waitForTimeout(300);
  const hov = await p.$eval('.sticky-note[data-sn-col="sky"]', e => ({ t: getComputedStyle(e).transform, sh: getComputedStyle(e).boxShadow }));
  ok(/matrix\(1, 0, 0, 1, 0, -2\)/.test(hov.t) && (hov.sh.match(/inset/g) || []).length >= 4, 'under the hand it lifts 2 px and keeps its depth: no flat, light face (' + hov.t + ')');
  await p.mouse.move(5, 200);
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(400);
  f = await faces();
  ok(Object.keys(f).every(k => f[k] === NIGHT[k]), 'and its own night papers: ' + Object.keys(f).map(k => k + ' ' + f[k]).join(', '));
  ok(await p.$eval('.sticky-note .sn-body', e => getComputedStyle(e).color) === 'rgb(239, 230, 239)', 'the night ink in Clavis’s lilac-ivory (build 139), not Carpe Diem’s cream');
  ok(await p.$eval('.sticky-note .sn-iconbtn', e => getComputedStyle(e).color) === 'rgb(205, 184, 218)', 'the note’s little keys in lilac by night (build 139), not tan');
  await p.screenshot({ path: out + '/schedae-night.png' });
  await p.evaluate(() => LV.set('dress', 'day')); await p.waitForTimeout(300);
  // the note's menu: the look she approved
  await p.click('.sticky-note[data-sn-col="rose"] .sn-iconbtn >> nth=3'); await p.waitForSelector('.sn-menu');
  const card = await p.$eval('.sn-menu', e => ({ r: getComputedStyle(e).borderRadius, sh: getComputedStyle(e).boxShadow }));
  ok(card.r === '16px' && /inset/.test(card.sh), 'the menu she approved: one raised card of solid paper');
  const rest = await p.$$eval('.sn-menu .sn-mbtn', l => l.map(e => getComputedStyle(e).boxShadow + '|' + getComputedStyle(e).transform + '|' + getComputedStyle(e).backgroundColor));
  ok(rest.every(x => x === 'none|none|rgba(0, 0, 0, 0)'), 'its rows lie flat at rest (' + rest.length + ' rows)');
  const rows = await p.$$eval('.sn-menu .sn-mbtn', l => l.map(e => e.textContent));
  ok(rows.join('|') === 'Minimise note|Unpin note|Notes list|Send to Tabula|To your library|Copy the note|Delete note', 'its rows: ' + rows.join(', '));
  const rb = await (await p.$('.sn-menu .sn-mbtn >> nth=2')).boundingBox(); await p.mouse.move(rb.x + 30, rb.y + rb.height / 2); await p.waitForTimeout(350);
  ok(await p.$eval('.sn-menu .sn-mbtn >> nth=2', e => getComputedStyle(e).transform + '|' + (getComputedStyle(e).boxShadow !== 'none')) === 'matrix(1, 0, 0, 1, 0, -1)|true', 'under the pointer a row rises, with its shadow');
  const dots = await p.$$eval('.sn-menu .sn-dot', l => l.map(e => getComputedStyle(e).backgroundColor));
  /* build 200: her four plain papers follow her seven (White, Light grey, Dark grey and Black; tests/t_papers200.js measures them) */
  // build 201: Black is a true black (#0d0d0d), her words (17 December 2026): "Neither does the black sticky notes."
  ok(dots.join('|') === Object.values(DAY).concat(['rgb(255, 255, 255)', 'rgb(227, 229, 232)', 'rgb(75, 79, 86)', 'rgb(13, 13, 13)']).join('|'), 'its eleven swatches are her papers: Pearl, Champagne, Bluebell, Hydrangea, Orchid, Lilac grey, Wisteria, then White, Light grey, Dark grey and Black');
  ok(!/58, 49, 34/.test(NIGHT.gold) && NIGHT.gold === 'rgb(66, 56, 51)', 'Champagne by night is a champagne taupe, not the mustard of the preview');
  const ring = await p.$eval('.sn-menu .sn-dot[aria-pressed="true"]', e => e.getAttribute('data-sn-col') + '|' + getComputedStyle(e).boxShadow);
  ok(/^rose\|/.test(ring) && /rgb\(97, 56, 106\)/.test(ring) && !/190, 156, 92/.test(ring), 'the note’s own paper is ringed in Wisteria, not the faded gold');
  await p.screenshot({ path: out + '/schedae-menu.png' });
  await p.keyboard.press('Escape');
  // Send to Tabula
  await p.click('.sticky-note[data-sn-col="sky"] .sn-iconbtn >> nth=3'); await p.waitForSelector('.sn-menu');
  await p.click('.sn-menu .sn-mbtn:has-text("Send to Tabula")');
  const tf = await (await p.waitForSelector('#cv-desk iframe[data-app="tabula"]', { timeout: 20000 })).contentFrame(); await tf.waitForLoadState('load'); await p.waitForTimeout(1500);
  ok(/Note sky: read Shannon/.test(await tf.evaluate(() => (document.getElementById('editor') || {}).textContent || '')), 'Send to Tabula: the note’s words arrive in Tabula, on the Desk');
  await p.evaluate(() => { LV.desk.close('tabula'); LV.go('home'); }); await p.waitForTimeout(500);
  // the notes list: Ingenium's small card at the foot of the side keys
  await p.click('#fab-notes'); await p.waitForSelector('#sn-panel'); await p.waitForTimeout(400);
  const box = await (await p.$('#sn-panel')).boundingBox();
  ok(box.width <= 302 && box.y + box.height >= 860 && box.x + box.width >= 1300 && !(await p.$('.sheet')), 'the notes list is a small card at the foot of the side keys, 300 px, not a sheet (' + Math.round(box.width) + ' × ' + Math.round(box.height) + ')');
  ok(/Schedae/.test(await p.textContent('#sn-panel .sn-panel-title')) && !!(await p.$('#sn-panel #sn-new')) && !!(await p.$('#sn-panel #sn-search')), 'its title, New note and the search, as Ingenium’s');
  ok(await p.$$eval('#sn-panel .sn-row', l => l.length) === 7 && await p.$$eval('#sn-panel .sn-row:first-child .sn-row-keys .key', l => l.map(e => e.textContent).join('|')) === 'Unpin|Send to Tabula|Delete', 'each note a row with Pin, Send to Tabula and Delete');
  /* her words (28 November): "make the "Pin" and "Send to" buttons as well as the "Delete" buttons wisteria and to match the lively look of
     the Schedae panel from Carpe Diem and Ingenium"; and, of the stones added to the card that day, "I did not ask you to change the way they
     look on the Schedae panel, change them back" */
  const kk = await p.$$eval('#sn-panel .sn-row:first-child .sn-row-keys .key', l => l.map(e => { const cs = getComputedStyle(e); return { c: cs.color, bg: cs.backgroundImage, sh: cs.boxShadow }; }));
  ok(kk.every(k => k.c === 'rgb(97, 56, 106)' && /linear-gradient/.test(k.bg) && (k.sh.match(/inset/g) || []).length >= 2 && (k.sh.match(/rgba?\(/g) || []).length >= 6), 'Pin, Send to Tabula and Delete in Wisteria, raised as Ingenium’s keys are');
  ok(!(await p.$('#sn-panel .cv-gem')) && !(await p.$('#sn-panel .sn-go')), 'the card as it was: no app stones added to it');
  const sk = await (await p.$('#sn-panel .sn-row:first-child [data-act="tabula"]')).boundingBox(); await p.mouse.move(sk.x + sk.width / 2, sk.y + sk.height / 2); await p.waitForTimeout(350);
  const lift = await p.evaluate(() => ({ key: getComputedStyle(document.querySelector('#sn-panel .sn-row:first-child [data-act="tabula"]')).transform, row: getComputedStyle(document.querySelector('#sn-panel .sn-row:first-child')).transform }));
  ok(/matrix\(1, 0, 0, 1, 0, -3\)/.test(lift.key) && lift.row === 'none', 'under the pointer the key rises 3 px, lively, and its row stays (' + lift.key + ')');
  await p.mouse.move(5, 200);
  await p.fill('#sn-search', 'violet'); await p.waitForTimeout(200);
  ok(await p.$$eval('#sn-panel .sn-row', l => l.filter(e => !e.hidden).length) === 1, 'the search finds a note by its words');
  await p.fill('#sn-search', ''); await p.waitForTimeout(150);
  await p.screenshot({ path: out + '/schedae-list.png' });
  await p.click('#sn-panel .sn-row[data-sn-row="sn-5"] .sn-row-main'); await p.waitForTimeout(500);
  ok(!(await p.$('#sn-panel')) && !!(await p.$('.sticky-note[data-sn-id="sn-5"]')), 'pressed, a tucked-away note comes back onto the page, and the card closes');
  await p.click('#fab-notes'); await p.waitForSelector('#sn-panel');
  await p.click('#sn-panel .sn-row[data-sn-row="sn-0"] [data-act="pin"]'); await p.waitForTimeout(400);
  ok(!(await p.$('.sticky-note[data-sn-id="sn-0"]')) && /tucked away/.test(await p.textContent('#sn-panel .sn-row[data-sn-row="sn-0"]')), 'Unpin: off the page, and its row says so');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(!(await p.$('#sn-panel')), 'Escape lets it go');
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
