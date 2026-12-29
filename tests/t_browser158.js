/* Clavis build 158: the search engine and the browser kept apart. Her words (29 November 2026): "I want clicking on the “Browse” tab on Clavis’
   homepage search text box to actually change and open the new page tab on Clavis’ web browser page ... keep both the search engine look and
   the web browser look separate, I don’t want to see tabs on top of the page near the header when I click to open the search engine and I
   shouldn’t see the search engine page when I click on to go to the web browser page from the introduction door".   node tests/t_browser158.js URL */
const { chromium } = require('playwright'); const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = () => { let next = 1; const r = (v) => () => Promise.resolve(v);
  window.pywebview = { api: { browse: r(true), open_url: r(true), write_clipboard: r(true), read_clipboard: r(''), system_dark: r(null), app_info: r({ app: 'Clavis', build: '158', shell: 'desktop' }),
    tabs_hello: r({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0, features: { icons: true, dark: true, float: true } }), tabs_open: () => Promise.resolve(next++), tabs_close: r(true), tabs_show: r(true),
    tabs_go: r(true), tabs_load: r(true), tabs_layout: r(true), tabs_lower: r(true), tabs_window: r(true), tabs_theme: r(true), tabs_clear: r({ ok: true }), tabs_find: r({ count: 0 }), tabs_print: r(true),
    tabs_zoom: r(null), tabs_solid: r(true), tabs_downloads_folder: r(true) } }; };
const look = (p) => p.evaluate(() => ({ engine: document.documentElement.classList.contains('cv-engine'), strip: getComputedStyle(document.getElementById('tabstrip') || document.body).display,
  isNew: !!(LV.tabs.isNew && LV.tabs.isNew()), searchBox: !!document.querySelector('.home #q') && document.querySelector('.home #q').offsetParent !== null }));
(async () => {
  const b = await chromium.launch();
  for (const door of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 1400, height: 860 } }); await mock.install(ctx);
    await ctx.addInitScript((d) => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: d, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} }, door);
    await ctx.addInitScript(BRIDGE); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + '?nosw', { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 }); await p.waitForTimeout(800);
    if (!door) {
      console.log('1. the search engine: no strip; Browse opens the browser');
      let s = await look(p); ok(s.engine && s.strip === 'none' && s.searchBox, 'Clavis\'s own search page: no tabs over it, the search box there');
      await p.click('#dtab-browse'); await p.waitForTimeout(600); s = await look(p);
      ok(s.isNew && !s.engine && s.strip !== 'none', 'Browse opens the browser\'s New tab, its strip and address at the top');
      ok(!s.searchBox, 'and the search engine\'s page is gone from view');
      await p.click('#tabstrip .tab-clavis .tab-main'); await p.waitForTimeout(500); s = await look(p);
      ok(s.engine && s.strip === 'none', 'Clavis\'s own tab: the search engine again, without tabs');
      ok(await p.evaluate(() => (document.getElementById('cv-webkey') || {}).textContent || '') === 'Web · 1', 'the bar\'s Web key counts the open tab');
      await p.click('#cv-webkey'); await p.waitForTimeout(500); s = await look(p); ok(s.isNew && !s.engine, 'the Web key brings the browser back');
    } else {
      console.log('2. the door\'s browser key');
      await p.waitForSelector('#door-browse'); await p.click('#door-browse'); await p.waitForTimeout(900); const s = await look(p);
      ok(s.isNew && !s.engine && s.strip !== 'none' && !s.searchBox, 'the door opens the browser\'s New tab, never the search engine\'s page');
    }
    ok(errs.length === 0, 'no page error (' + errs.join(' | ') + ')'); await ctx.close();
  }
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
