/* Clavis build 160: the browser's own Home, apart from the New tab; the ground and the cards, four ways. Her words (29 November 2026): "give Clavis'
   web browser its own Home page instead of using the "New tab" page. I want both the web browser Home page and the "New tab" page. When I click to
   open the web browser, it should open to its own Home page"; "I want the wisteria pink background as an option, as well as the plain white background
   and then perhaps two combination options of white background with wisteria pink cards and buttons and such and vice versa".
   node tests/t_browser160.js URL [shots]   (invented pages only) */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', SH = process.argv[3];
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = () => { let next = 1; const r = (v) => () => Promise.resolve(v);
  window.pywebview = { api: { browse: r(true), open_url: r(true), write_clipboard: r(true), read_clipboard: r(''), system_dark: r(null), app_info: r({ app: 'Clavis', build: '160', shell: 'desktop' }),
    tabs_hello: r({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0, features: { icons: true, dark: true, float: true } }), tabs_open: () => Promise.resolve(next++), tabs_close: r(true), tabs_show: r(true),
    tabs_go: r(true), tabs_load: r(true), tabs_layout: r(true), tabs_lower: r(true), tabs_window: r(true), tabs_theme: r(true), tabs_clear: r({ ok: true }), tabs_find: r({ count: 0 }), tabs_print: r(true),
    tabs_zoom: r(null), tabs_solid: r(true), tabs_downloads_folder: r(true) } }; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: SH ? 2 : 1 }); await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: true, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  await ctx.addInitScript(BRIDGE); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const shot = async (n) => { if (SH) { fs.mkdirSync(SH, { recursive: true }); await p.screenshot({ path: SH + '/' + n + '.png' }); } };
  await p.goto(url + '?nosw', { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 }); await p.waitForSelector('#door-browse'); await p.waitForTimeout(1200);
  console.log('1. the door opens the browser to its own Home');
  ok(await p.evaluate(() => /Open the web browser/.test(document.getElementById('door-browse').textContent)), 'the door\'s key says: Open the web browser (build 173)');
  await p.click('#door-browse'); await p.waitForTimeout(900);
  const home = await p.evaluate(() => ({ home: LV.tabs.isHome(), view: !!document.querySelector('#cv-newtab.is-home .nh-ways'), doors: document.querySelectorAll('#cv-newtab .nh-way').length,
    tab: (document.querySelector('#tabstrip .ctab.on') || {}).textContent || '', key: (document.querySelector('.cv-site .cv-homekey') || {}).getAttribute ? document.querySelector('.cv-site .cv-homekey').getAttribute('aria-pressed') : '' }));
  ok(home.home && home.view && home.doors === 4, 'the browser\'s Home: its own page, with four ways to begin (' + home.doors + ')');
  ok(/Home/.test(home.tab), 'its tab is called Home (' + home.tab.trim() + ')');
  ok(home.key === 'true', 'the bar\'s ⌂ key stands pressed on Home');
  await shot('1_browser_home');
  console.log('2. the New tab stays the start page, apart');
  await p.click('#nh-new'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => LV.tabs.isNew() && !LV.tabs.isHome() && !document.querySelector('#cv-newtab .nh-ways') && !!document.querySelector('#cv-newtab .nt-sec')), 'A new tab opens the start page, not Home');
  await shot('2_new_tab');
  await p.click('.cv-site .cv-homekey'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => LV.tabs.isHome() && LV.tabs.list().filter(t => t.internal === 'home').length === 1), 'the ⌂ key brings Home back, one Home only');
  console.log('3. the cards on Home are keys that rise');
  const d = await p.$('#nh-hist'), md = await p.$('#nh-hist .nh-way-medal'); const t0 = await md.evaluate(e => e.getBoundingClientRect().top); await d.hover(); await p.waitForTimeout(400);
  ok(await md.evaluate(e => e.getBoundingClientRect().top) < t0 - 2, 'build 169: under the pointer a way\'s round key rises');
  ok(await d.evaluate(e => e.getAttribute('role') === 'button' && e.tabIndex === 0), 'each card is a key, by mouse and keyboard');
  console.log('4. Home\'s Browse, from the search engine');
  await p.evaluate(() => { LV.tabs.show(0); LV.go('home'); }); await p.waitForTimeout(600);
  await p.click('#dtab-browse'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => LV.tabs.isHome()), 'the search engine\'s Browse opens the browser\'s Home');
  console.log('5. the ground and the cards, three ways (build 161: "White, Wisteria cards" gone at her word)');
  await p.evaluate(() => { LV.tabs.show(0); LV.go('home'); }); await p.mouse.move(700, 880); await p.waitForTimeout(500);
  const look = async (g) => { await p.evaluate((v) => LV.set('ground', v), g); await p.waitForTimeout(400);
    return p.evaluate(() => { const cs = getComputedStyle(document.documentElement), bd = getComputedStyle(document.body);
      return { attr: document.documentElement.getAttribute('data-ground'), paper: cs.getPropertyValue('--paper').trim(), trim: cs.getPropertyValue('--t2').trim(), body: bd.backgroundImage + ' ' + bd.backgroundColor }; }); };
  /* build 173 (her words, 3 December 2026): Wisteria "looks really pink"; the white ground with Wisteria's cards is Wisteria now */
  const tint = await look('tint'); ok(tint.attr === 'tint' && !/gradient/.test(tint.body) && /rgb\(255, 255, 255\)$/.test(tint.body) && /^#ffffff$/i.test(tint.paper) && /^#e8d6ea$/i.test(tint.trim), 'build 173: Wisteria is a white ground with no rose in it, white cards in Wisteria\'s trim (' + tint.body + ', trim ' + tint.trim + ')');
  await shot('3_ground_wisteria');
  const wh = await look('white'); ok(!/gradient/.test(wh.body) && /rgb\(255, 255, 255\)$/.test(wh.body) && /#ffffff/i.test(wh.paper), 'White: a white ground and white cards');
  await shot('4_ground_white');
  const wt = await look('white-tint'); ok(wt.attr === 'white' && !/gradient/.test(wt.body) && /#ffffff/i.test(wt.paper), 'build 161: a ground once set to White, Wisteria cards opens as plain White (' + wt.attr + ')');
  await p.evaluate(() => { LV.ui.settings(); const a = document.getElementById('set-all'); if (a) a.click(); }); await p.waitForTimeout(500);
  const offer = await p.evaluate(() => { const t = document.body.innerText; return { shown: /Ground and cards/.test(t), gone: !/Wisteria cards/.test(t), white: /White/.test(t) }; });
  ok(offer.shown && offer.gone && offer.white, 'build 161: Display\'s Ground and cards no longer offers White, Wisteria cards', offer);
  await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(300);
  const tw = await look('tint-white'); ok(tw.attr === 'tint' && !/gradient/.test(tw.body), 'build 173: Wisteria, white cards (no longer offered with Wisteria) opens as Wisteria, the white ground with its trim');
  await p.evaluate(() => LV.set('tintDay', 'lapis')); const lw = await look('tint-white'); ok(lw.attr === 'tint-white' && /^#ffffff$/i.test(lw.paper), 'Lapis keeps its own ground with white cards and keys');
  await p.evaluate(() => { LV.set('tintDay', 'wisteria'); LV.set('ground', 'tint'); });
  await shot('6_wisteria_ground_white_cards');
  await p.evaluate(() => LV.set('ground', 'tint'));
  ok(await p.evaluate(() => LV.S.ground === 'tint'), 'the choice is kept with the other settings');
  ok(errs.length === 0, 'no page error (' + errs.join(' | ') + ')');
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
