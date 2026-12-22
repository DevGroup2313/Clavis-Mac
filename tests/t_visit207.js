// node tests/t_visit207.js URL [OUT_DIR]
// Build 207: La Citadelle up close, the Quiet Screen 4.6's visit, with its pictures at last (shared/quiet_v3/visit: the two pictures
// the owner approved on 19 December 2026, by Day and by Night, and their motion map; the page's block lv-quiet-visit-citadelle).
// With the Citadelle chosen, the screen shows the visit's key, named in English, French and Kreyol; Velaris shows none; the key opens
// the visit over the whole screen, its pictures read from their block, 1650 by 1050; by Day the Day picture and by Night the Night
// picture, and the switch followed while it is open; the About key opens the card and closes it; the plus, minus and fit keys move
// the view; Esc and the back key close it, the Quiet Screen stays open and focus goes back to the key; no page error.
// WebGL through SwiftShader.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL0 = process.argv[2]; const OUT = process.argv[3] || '';
if (!URL0) { console.log('usage: node tests/t_visit207.js URL [OUT_DIR]'); process.exit(2); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-color-profile=srgb'];
const wait = ms => new Promise(z => setTimeout(z, ms));
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const KEY = { en: 'Visit La Citadelle', fr: 'Visiter la Citadelle', ht: 'Vizite Sitadèl la' };
(async () => {
  const b = await chromium.launch({ args: GL });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'light' }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
  const vs = () => p.evaluate(() => LV.qs_.visit.state());
  const keyOf = () => p.evaluate(() => { const n = document.getElementById('lvQuiet-visit'); return n ? { t: n.textContent.trim(), hidden: n.hidden } : null; });
  ok(await p.evaluate(() => !!document.getElementById('lv-quiet-visit-citadelle')), 'the page carries the visit\'s block (lv-quiet-visit-citadelle)');
  await p.evaluate(() => { document.getElementById('fab-quiet').click(); }); await wait(1500);
  await p.evaluate(() => LV.qs_.choose('city')); await wait(900);
  let k = await keyOf();
  ok(!k || k.hidden, 'Velaris: no key for a visit');
  await p.evaluate(() => LV.qs_.choose('citadelle')); await wait(1500);
  ok(await p.evaluate(() => LV.qs_.place()) === 'citadelle', 'the Citadelle is the place shown');
  for (const l of ['fr', 'ht', 'en']) {
    await p.evaluate(() => LV.qs_.close()); await p.evaluate(l => { LV.S.lang = l; }, l); await wait(300);
    await p.evaluate(() => { document.getElementById('fab-quiet').click(); }); await wait(1300);
    if (await p.evaluate(() => LV.qs_.place()) !== 'citadelle') { await p.evaluate(() => LV.qs_.choose('citadelle')); await wait(1200); }
    k = await keyOf();
    ok(k && !k.hidden && k.t === KEY[l], l + ': the key says ' + (k && k.t));
  }
  // by Day
  await p.click('#lvQuiet-visit');
  await p.waitForFunction(() => { const s = LV.qs_.visit.state(); return s && (s.ready || s.failed); }, null, { timeout: 60000 });
  let s = await vs();
  ok(s.open && s.ready && !s.failed && s.place === 'citadelle', 'the key opens the visit, its pictures read from their block');
  ok(s.iw === 1650 && s.ih === 1050, 'the pictures are the ones approved, 1650 by 1050 (' + s.iw + ' by ' + s.ih + ')');
  ok(s.look === 'day', 'by Day: the Day picture (' + s.look + ')');
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-dress')) === 'day', 'Clavis is dressed for Day');
  await wait(1200);
  if (OUT) await p.screenshot({ path: path.join(OUT, 'clavis-visit-day.png') });
  await p.click('#lvQuiet-vis-about'); await wait(700);
  const card = await p.evaluate(() => { const c = document.getElementById('lvQuiet-vis-card'); return c ? { open: !c.hidden, text: c.textContent } : null; });
  ok(card && card.open && card.text.includes('La Citadelle') && card.text.includes('Milot'), 'the About key opens the card');
  if (OUT) await p.screenshot({ path: path.join(OUT, 'clavis-visit-day-card.png') });
  await p.click('#lvQuiet-vis-about'); await wait(600);
  ok(await p.evaluate(() => document.getElementById('lvQuiet-vis-card').hidden), 'and closes it');
  const z0 = (await vs()).tz;
  await p.click('#lvQuiet-vis-plus'); await wait(500); const z1 = (await vs()).tz;
  ok(z1 > z0, 'the plus key comes closer');
  await p.click('#lvQuiet-vis-minus'); await wait(500);
  ok((await vs()).tz < z1, 'the minus key goes further');
  await p.click('#lvQuiet-vis-plus'); await p.click('#lvQuiet-vis-plus'); await wait(300);
  await p.click('#lvQuiet-vis-fit'); await wait(800);
  ok(Math.abs((await vs()).tz - z0) < 1e-3, 'the fit key brings back the whole picture');
  // by Night, the switch followed while it is open (the system's own, as Auto follows it)
  await p.emulateMedia({ colorScheme: 'dark' }); await wait(1800);
  s = await vs();
  const dress = await p.evaluate(() => document.documentElement.getAttribute('data-dress'));
  ok(dress === 'night' && s.open && s.look === 'night', 'the switch to Night is followed while the visit is open (' + dress + ', ' + s.look + ')');
  if (OUT) await p.screenshot({ path: path.join(OUT, 'clavis-visit-night.png') });
  await p.click('#lvQuiet-vis-about'); await wait(700);
  if (OUT) await p.screenshot({ path: path.join(OUT, 'clavis-visit-night-card.png') });
  await p.click('#lvQuiet-vis-about'); await wait(400);
  await p.keyboard.press('Escape'); await wait(800);
  ok(!(await vs()).open, 'Esc closes the visit');
  ok(await p.evaluate(() => LV.qs_.isOpen()), 'and the Quiet Screen stays open');
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id === 'lvQuiet-visit'), 'focus goes back to the visit\'s key');
  await p.click('#lvQuiet-visit');
  await p.waitForFunction(() => { const s = LV.qs_.visit.state(); return s && s.open && s.ready; }, null, { timeout: 30000 });
  ok((await vs()).look === 'night', 'opened by Night: the Night picture');
  await p.click('#lvQuiet-vis-back'); await wait(800);
  ok(!(await vs()).open, 'the back key closes the visit');
  ok(errs.length === 0, 'no page error' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + e.message); process.exit(1); });
