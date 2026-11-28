/* Clavis build 135: Schedae. Her words (27-28 November 2026): "I want full and exact parity with Ingenium and I want you to give the sticky
   notes colour swatches their own shades that is entirely customised to complement Clavis' actual colour palette on both Day and Night mode.
   Also, the side menu for the sticky notes have the popped out look at rest that I hate. I want it to also get Ingenium's signature 3D raised
   upon hover look"; then "I approve of all of the sticky notes new colour swatches and the new menu panel look with the raised 3D popped out
   look", and of the notes list: "please redesign it and make it cohesive to the rest of the apps design and layout".
   node tests/t_schedae.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const DAY = { ivory: 'rgb(252, 248, 245)', gold: 'rgb(247, 238, 220)', sky: 'rgb(232, 236, 249)', rose: 'rgb(243, 230, 244)', sage: 'rgb(239, 237, 243)', violet: 'rgb(233, 224, 247)' };
const NIGHT = { ivory: 'rgb(42, 35, 48)', gold: 'rgb(58, 46, 41)', sky: 'rgb(36, 39, 65)', rose: 'rgb(54, 37, 60)', sage: 'rgb(45, 42, 54)', violet: 'rgb(48, 36, 74)' };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1');
    const cols = ['ivory', 'gold', 'sky', 'rose', 'sage', 'violet'];
    localStorage.setItem('clavis_schedae', JSON.stringify(cols.map((c, i) => ({ id: 'sn-' + i, doc: ['Note ' + c + ': read Shannon (1948)'], ts: Date.now() - i * 1000, pinned: i !== 5, color: c, x: 30 + i * 232, y: 330 + (i % 2) * 40 })))); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p.waitForSelector('.sticky-note'); await p.waitForTimeout(400);
  const faces = () => p.$$eval('.sticky-note', l => Object.fromEntries(l.map(e => [e.getAttribute('data-sn-col'), getComputedStyle(e).backgroundColor])));
  let f = await faces();
  ok(Object.keys(f).every(k => f[k] === DAY[k]), 'Clavis’s own papers by day, as she approved them: ' + Object.keys(f).map(k => k + ' ' + f[k]).join(', '));
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(400);
  f = await faces();
  ok(Object.keys(f).every(k => f[k] === NIGHT[k]), 'and each its own night paper on Aubergine: ' + Object.keys(f).map(k => k + ' ' + f[k]).join(', '));
  ok(await p.$eval('.sticky-note .sn-body', e => getComputedStyle(e).color) === 'rgb(239, 230, 238)', 'the night ink: pale lilac-ivory');
  await p.evaluate(() => LV.set('dress', 'day')); await p.waitForTimeout(300);
  // the note's menu: Ingenium's standard for a side menu
  await p.click('.sticky-note[data-sn-col="rose"] .sn-iconbtn >> nth=3'); await p.waitForSelector('.sn-menu');
  const card = await p.$eval('.sn-menu', e => ({ r: getComputedStyle(e).borderRadius, sh: getComputedStyle(e).boxShadow }));
  ok(card.r === '16px' && /inset/.test(card.sh), 'the menu is one raised card of solid paper (16 px corners, a light on its top edge)');
  const rest = await p.$$eval('.sn-menu .sn-mbtn', l => l.map(e => getComputedStyle(e).boxShadow + '|' + getComputedStyle(e).transform + '|' + getComputedStyle(e).backgroundColor));
  ok(rest.every(x => x === 'none|none|rgba(0, 0, 0, 0)'), 'its rows lie flat at rest: no shadow, no lift, no face (' + rest.length + ' rows)');
  const rows = await p.$$eval('.sn-menu .sn-mbtn', l => l.map(e => e.textContent));
  ok(rows.join('|') === 'Minimise note|Unpin note|Notes list|Send to Tabula|To your library|Copy the note|Delete note', 'its rows, as Ingenium’s with Send to Tabula, and Clavis’s own: ' + rows.join(', '));
  const rb = await (await p.$('.sn-menu .sn-mbtn >> nth=2')).boundingBox(); await p.mouse.move(rb.x + 30, rb.y + rb.height / 2); await p.waitForTimeout(350);
  const up = await p.$eval('.sn-menu .sn-mbtn >> nth=2', e => getComputedStyle(e).transform + '|' + (getComputedStyle(e).boxShadow !== 'none'));
  ok(up === 'matrix(1, 0, 0, 1, 0, -1)|true', 'under the pointer a row rises, with its shadow (' + up + ')');
  const dots = await p.$$eval('.sn-menu .sn-dot', l => l.map(e => getComputedStyle(e).boxShadow));
  ok(dots.length === 6 && dots.every(s => /inset/.test(s)), 'the six swatches stand as small raised stones');
  ok(await p.$eval('.sn-menu .sn-dot[aria-pressed="true"]', e => e.getAttribute('data-sn-col')) === 'rose' && /Wisteria/.test(await p.$eval('.sn-menu .sn-dot[data-sn-col="rose"]', e => e.title)), 'the note’s own paper is ringed, and named (Wisteria)');
  ok(await p.$eval('.sn-menu .sn-mbtn.sn-danger', e => !/rgb\((1\d\d|2\d\d), ([0-6]?\d), ([0-6]?\d)\)/.test(getComputedStyle(e).color)), 'Delete note in Clavis’s plum, never red');
  await p.screenshot({ path: out + '/schedae-menu.png' });
  await p.keyboard.press('Escape');
  // Send to Tabula
  await p.click('.sticky-note[data-sn-col="sky"] .sn-iconbtn >> nth=3'); await p.waitForSelector('.sn-menu');
  await p.click('.sn-menu .sn-mbtn:has-text("Send to Tabula")');
  const tf = await (await p.waitForSelector('#cv-desk iframe[data-app="tabula"]', { timeout: 20000 })).contentFrame(); await tf.waitForLoadState('load'); await p.waitForTimeout(1500);
  ok(/Note sky: read Shannon/.test(await tf.evaluate(() => (document.getElementById('editor') || {}).textContent || '')), 'Send to Tabula: the note’s words arrive in Tabula, on the Desk');
  await p.evaluate(() => { LV.desk.close('tabula'); LV.go('home'); }); await p.waitForTimeout(500);
  // the notes list: one of Clavis's sheets
  await p.click('#fab-notes'); await p.waitForSelector('.sheet.sn-panel'); await p.waitForTimeout(300);
  ok(/Schedae/.test(await p.textContent('.sheet.sn-panel #sheet-title')), 'the notes list opens as one of Clavis’s own sheets, titled Schedae');
  const groups = await p.$$eval('.sn-panel .sn-group', l => l.map(g => g.querySelector('.sn-group-h').textContent + ':' + g.querySelectorAll('.sn-row').length));
  ok(groups.join('|') === 'On the page · 5:5|Tucked away · 1:1', 'the notes in two groups: on the page and tucked away (' + groups.join(', ') + ')');
  const lr = await p.$$eval('.sn-panel .sn-row', l => l.map(e => getComputedStyle(e).boxShadow + '|' + getComputedStyle(e).transform));
  ok(lr.every(x => x === 'none|none'), 'its rows lie flat at rest, as the Menu’s');
  const r0 = await (await p.$('.sn-panel .sn-row >> nth=0')).boundingBox(); await p.mouse.move(r0.x + 60, r0.y + r0.height / 2); await p.waitForTimeout(350);
  ok(await p.$eval('.sn-panel .sn-row >> nth=0', e => getComputedStyle(e).transform) === 'matrix(1, 0, 0, 1, 0, -2)', 'and lift under the pointer, as the Menu’s');
  await p.fill('#sn-search', 'violet'); await p.waitForTimeout(200);
  ok(await p.$$eval('.sn-panel .sn-row', l => l.filter(e => !e.hidden).length) === 1, 'the search finds a note by its words');
  await p.fill('#sn-search', ''); await p.waitForTimeout(150);
  await p.screenshot({ path: out + '/schedae-list.png' });
  // a tucked-away note, put back on the page from the list
  await p.click('.sn-panel .sn-row[data-sn-row="sn-5"] .sn-row-main'); await p.waitForTimeout(500);
  ok(!(await p.$('.sheet.sn-panel')) && !!(await p.$('.sticky-note[data-sn-id="sn-5"]')), 'pressed, a tucked-away note comes back onto the page, and the list closes');
  // a row's ⋯: the note's own menu
  await p.click('#fab-notes'); await p.waitForSelector('.sheet.sn-panel');
  await p.click('.sn-panel .sn-row[data-sn-row="sn-0"] .sn-row-more'); await p.waitForSelector('.sn-menu');
  const lrows = await p.$$eval('.sn-menu .sn-mbtn', l => l.map(e => e.textContent));
  ok(lrows.join('|') === 'Show the note|Tuck it away|Send to Tabula|To your library|Copy the note|Delete note', 'a row’s ⋯ opens the note’s own menu: ' + lrows.join(', '));
  await p.click('.sn-menu .sn-mbtn:has-text("Tuck it away")'); await p.waitForTimeout(400);
  ok(!(await p.$('.sticky-note[data-sn-id="sn-0"]')) && /Tucked away · 1/.test(await p.textContent('.sn-panel')), 'Tuck it away: off the page, and the list says so');
  await p.keyboard.press('Escape');
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
