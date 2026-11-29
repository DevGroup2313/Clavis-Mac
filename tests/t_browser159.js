/* Clavis build 159: nothing flat or still on the door and the New tab; a white ground. Her words (29 November 2026): "animate the flat cards on Clavis'
   new introduction door and make them clickable and animated upon hover ... Every surface of Clavis' web browser should match Clavis' search engine";
   "add white display option ... make the background display white instead of light pink everywhere".   node tests/t_browser159.js URL [shots] */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', SH = process.argv[3];
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = () => { let next = 1; const r = (v) => () => Promise.resolve(v);
  window.pywebview = { api: { browse: r(true), open_url: r(true), write_clipboard: r(true), read_clipboard: r(''), system_dark: r(null), app_info: r({ app: 'Clavis', build: '159', shell: 'desktop' }),
    tabs_hello: r({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0, features: { icons: true, dark: true, float: true } }), tabs_open: () => Promise.resolve(next++), tabs_close: r(true), tabs_show: r(true),
    tabs_go: r(true), tabs_load: r(true), tabs_layout: r(true), tabs_lower: r(true), tabs_window: r(true), tabs_theme: r(true), tabs_clear: r({ ok: true }), tabs_find: r({ count: 0 }), tabs_print: r(true),
    tabs_zoom: r(null), tabs_solid: r(true), tabs_downloads_folder: r(true) } }; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: SH ? 2 : 1 }); await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: true, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  await ctx.addInitScript(BRIDGE); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + '?nosw', { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 }); await p.waitForSelector('.door157 .dl'); await p.waitForTimeout(1500);
  console.log('1. the door\'s three cards');
  const cards = await p.$$('.door157 .dl'); const t0 = await cards[1].evaluate(e => e.getBoundingClientRect().top);
  await cards[1].hover(); await p.waitForTimeout(400); const t1 = await cards[1].evaluate(e => e.getBoundingClientRect().top);
  ok(t1 < t0 - 2, 'under the pointer a card rises (' + (t0 - t1).toFixed(1) + ' px)');
  ok(await cards[1].evaluate(e => e.getAttribute('role') === 'button' && e.tabIndex === 0 && getComputedStyle(e).cursor === 'pointer'), 'each card is a key, by mouse and keyboard');
  if (SH) { fs.mkdirSync(SH, { recursive: true }); await p.screenshot({ path: SH + '/1_door_card_raised.png' }); }
  await cards[1].click(); await p.waitForTimeout(900);
  ok(await p.evaluate(() => !document.getElementById('door') && LV.tabs.isNew && LV.tabs.isNew()), 'It browses: the browser\'s New tab');
  console.log('2. the New tab: every surface raised and moving');
  await p.evaluate(() => { LV.tabs.favs.add('https://en.wikipedia.org/', 'Wikipedia'); }); await p.evaluate(() => LV.tabs.newTab()); await p.waitForTimeout(800);
  const sec = await p.$('#cv-newtab .nt-sec'); const shadow = await sec.evaluate(e => getComputedStyle(e).boxShadow);
  ok(shadow && shadow !== 'none', 'each section stands as a raised card');
  const s0 = await sec.evaluate(e => e.getBoundingClientRect().top); await sec.hover(); await p.waitForTimeout(400); const s1 = await sec.evaluate(e => e.getBoundingClientRect().top);
  ok(s1 < s0, 'and lifts under the pointer');
  const pc = await p.$('#cv-newtab .nt-pc');
  ok(!pc || await pc.evaluate(e => e.getAttribute('role') === 'button'), 'the Privacy cards press');
  if (SH) await p.screenshot({ path: SH + '/2_new_tab.png' });
  console.log('3. the white ground');
  await p.evaluate(() => { LV.tabs.show(0); LV.set('ground', 'white'); }); await p.waitForTimeout(500);
  const bg = await p.evaluate(() => ({ attr: document.documentElement.getAttribute('data-ground'), body: getComputedStyle(document.body).backgroundImage + ' ' + getComputedStyle(document.body).backgroundColor }));
  ok(bg.attr === 'white' && !/gradient/.test(bg.body) && /rgb\(255, 255, 255\)$/.test(bg.body), 'the day\'s film is gone: the ground is white (' + bg.body + ')');
  if (SH) await p.screenshot({ path: SH + '/3_white_ground.png' });
  await p.evaluate(() => LV.set('ground', 'tint')); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-ground')) === 'tint', 'and back to Wisteria when the switch is off');
  ok(errs.length === 0, 'no page error (' + errs.join(' | ') + ')');
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
