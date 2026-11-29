/* Clavis build 152: a tab's logo follows the look its page shows. Her words (29 November 2026): "I want for Clavis to show Carpe Diem's night
   mode seal logo on when the website is on dark mode in addition to showing the logo on top near the url area".
   The page's side, the app's bridge stood in for (the app reads each page's look with LOOK_JS and says "look"; GitHub's Mac and PC drive
   the real app). node tests/t_browser152.js URL */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = () => {
  let next = 1;
  window.pywebview = { api: {
    browse: () => Promise.resolve(true), open_url: () => Promise.resolve(true), write_clipboard: () => Promise.resolve(true), read_clipboard: () => Promise.resolve(''),
    system_dark: () => Promise.resolve(null), app_info: () => Promise.resolve({ app: 'Clavis', build: '152', shell: 'desktop' }),
    tabs_hello: () => Promise.resolve({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0, features: { icons: true, dark: true, float: true } }),
    tabs_open: () => Promise.resolve(next++), tabs_close: () => Promise.resolve(true), tabs_show: () => Promise.resolve(true), tabs_go: () => Promise.resolve(true),
    tabs_load: () => Promise.resolve(true), tabs_layout: () => Promise.resolve(true), tabs_lower: () => Promise.resolve(true), tabs_window: () => Promise.resolve(true),
    tabs_theme: () => Promise.resolve(true), tabs_clear: () => Promise.resolve({ ok: true }), tabs_find: () => Promise.resolve({ count: 0 }), tabs_print: () => Promise.resolve(true),
    tabs_zoom: () => Promise.resolve(null), tabs_solid: () => Promise.resolve(true), tabs_downloads_folder: () => Promise.resolve(true) } };
  window.__sq = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = rgb; g.fillRect(0, 0, 32, 32); return c.toDataURL('image/png'); };
  window.__at = async (img) => { if (!img) return null; try { await img.decode(); } catch (e) {} const c = document.createElement('canvas'); c.width = c.height = 8;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 8, 8); const d = g.getImageData(4, 4, 1, 1).data; return [d[0], d[1], d[2]]; };
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 860 }, colorScheme: 'light' });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  await ctx.addInitScript(BRIDGE);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
  await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 }); await p.waitForTimeout(600);
  /* a site with a day logo (red) and its own night logo (blue), as Carpe Diem's demo gives its night seal */
  const id = await p.evaluate(() => LV.tabs.open('https://demo.example/', {})); await p.waitForTimeout(150);
  await p.evaluate((id) => { LV.tabs.native({ t: 'icon', id: id, src: window.__sq('#d01010'), dark: window.__sq('#1030d0'), url: 'https://demo.example/' });
    LV.tabs.native({ t: 'tab', id: id, url: 'https://demo.example/', title: 'Demo', loading: false }); }, id); await p.waitForTimeout(600);
  const strip = () => p.evaluate((id) => window.__at(document.querySelector('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav')), id);
  const addr = () => p.evaluate(() => window.__at(document.querySelector('.cv-site .cv-addr-fav img')));
  const cls = (sel) => p.evaluate((sel) => { const i = document.querySelector(sel); return i ? i.className : 'none'; }, sel);
  const red = (c) => c && c[0] > 150 && c[2] < 80, blue = (c) => c && c[2] > 150 && c[0] < 80;
  console.log('1. until the page has been read, Clavis\'s Day');
  ok(red(await strip()) && red(await addr()), 'the day logo, in the tab and in the address');
  console.log('2. the website shows its dark look: its own night logo');
  await p.evaluate((id) => LV.tabs.native({ t: 'look', id: id, look: 'dark' }), id); await p.waitForTimeout(300);
  ok(blue(await strip()), 'the tab wears the site\'s night logo, though Clavis is in Day');
  ok(blue(await addr()), 'and so does the address, beside the page\'s address');
  /* build 155: a plate only where a logo would vanish on the strip; this blue square shows on both */
  ok(!/fav-on/.test(await cls('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav')) && !/fav-on/.test(await cls('.cv-site .cv-addr-fav img')),
    'on Clavis\'s light strip it shows as it is, so it stands on no plate');
  console.log('3. the website turns light again');
  await p.evaluate((id) => LV.tabs.native({ t: 'look', id: id, look: 'light' }), id); await p.waitForTimeout(300);
  ok(red(await strip()) && red(await addr()) && !/fav-on/.test(await cls('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav')), 'its day logo, with no plate');
  console.log('4. Clavis by Night, the website still light');
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(400);
  ok(red(await strip()), 'the tab follows its page, not Clavis: the day logo');
  ok(!/fav-on/.test(await cls('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav')), 'on the dark strip the red shows too: no plate (build 155: a plate only where a logo would vanish)');
  console.log('5. a tab whose page has not been read follows Clavis');
  const id2 = await p.evaluate(() => LV.tabs.open('https://other.example/', {})); await p.waitForTimeout(150);
  await p.evaluate((id) => { LV.tabs.native({ t: 'icon', id: id, src: window.__sq('#d01010'), dark: window.__sq('#1030d0'), url: 'https://other.example/' });
    LV.tabs.native({ t: 'tab', id: id, url: 'https://other.example/', title: 'Other', loading: false }); }, id2); await p.waitForTimeout(600);
  ok(blue(await p.evaluate((id) => window.__at(document.querySelector('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav')), id2)), 'by Night, the night logo');
  console.log('6. only a look the app can name is taken');
  await p.evaluate((id) => LV.tabs.native({ t: 'look', id: id, look: 'purple<script>' }), id); await p.waitForTimeout(200);
  ok(await p.evaluate((id) => LV.tabs.list().filter(t => t.id === id)[0].look, id) === 'light', 'anything but dark or light is set aside');
  ok(errs.length === 0, 'no page error (' + errs.join(' | ') + ')');
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
