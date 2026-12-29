/* Clavis build 150: the sites' logos by night, and the browser following Clavis's Day and Night. Her words (29 November 2026): "I also want
   forClavis' browser and all of the other apps' browsers to show the dark mode look of the apps logos on Night mode and I want for the
   browser's system to follow the app's main system and match the Day and Night mode look of the device unless changed in the display or
   settings of the app."
   The page's side, the app's bridge stood in for (the app's side: tests/t_icons150.py; GitHub's Mac and PC drive the real app).
   node tests/t_browser150.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = () => {
  window.__T = []; let next = 1;
  const rec = (name, ...a) => { window.__T.push([name, ...a]); };
  window.pywebview = { api: {
    browse: () => Promise.resolve(true), open_url: () => Promise.resolve(true), write_clipboard: () => Promise.resolve(true), read_clipboard: () => Promise.resolve(''),
    system_dark: () => Promise.resolve(null), app_info: () => Promise.resolve({ app: 'Clavis', build: '150', shell: 'desktop' }),
    tabs_hello: () => Promise.resolve({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0,
      features: { icons: true, dark: true, find: true, print: true, zoom: true, clear: true, float: true, downloads: true } }),
    tabs_open: (u, act) => { rec('tabs_open', u, act); return Promise.resolve(next++); },
    tabs_close: () => Promise.resolve(true), tabs_show: () => Promise.resolve(true), tabs_go: () => Promise.resolve(true), tabs_load: () => Promise.resolve(true),
    tabs_layout: () => Promise.resolve(true), tabs_lower: () => Promise.resolve(true), tabs_window: () => Promise.resolve(true),
    tabs_theme: (o) => { rec('tabs_theme', o); return Promise.resolve(true); }, tabs_clear: () => Promise.resolve({ ok: true }),
    tabs_find: () => Promise.resolve({ count: 0 }), tabs_print: () => Promise.resolve(true), tabs_zoom: () => Promise.resolve(null),
    tabs_solid: () => Promise.resolve(true), tabs_downloads_folder: () => Promise.resolve(true) } };
};
/* the logos, drawn in the page: what each looks like at its middle (or at a point given) */
const DRAW = () => {
  window.__logo = (kind) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    const circle = (col) => { g.fillStyle = col; g.beginPath(); g.arc(16, 16, 10, 0, Math.PI * 2); g.fill(); };
    if (kind === 'black') circle('#000');
    if (kind === 'navy') circle('#1a3d7c');
    if (kind === 'white') circle('#fff');
    if (kind === 'colour') { g.fillStyle = '#e00'; g.fillRect(6, 6, 10, 10); g.fillStyle = '#0b0'; g.fillRect(16, 6, 10, 10); g.fillStyle = '#00e'; g.fillRect(6, 16, 10, 10); g.fillStyle = '#ee0'; g.fillRect(16, 16, 10, 10); }
    if (kind === 'plate') { g.fillStyle = '#fff'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#222'; g.fillRect(10, 10, 12, 12); }
    if (kind === 'orange') { g.fillStyle = '#ff8c00'; g.fillRect(0, 0, 32, 32); }
    if (kind === 'teal') { g.fillStyle = '#00a078'; g.fillRect(0, 0, 32, 32); }
    return c.toDataURL('image/png'); };
  window.__px = async (img, x, y) => { if (!img) return null; try { await img.decode(); } catch (e) {} const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 32, 32); const d = g.getImageData(x == null ? 16 : x, y == null ? 16 : y, 1, 1).data; return [d[0], d[1], d[2], d[3]]; };
};
const L = (p) => p ? (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255 : -1;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  await ctx.addInitScript(BRIDGE); await ctx.addInitScript(DRAW);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const go = async () => { await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
    await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 }); await p.waitForTimeout(600); };
  await go();
  const dress = async (d) => { await p.evaluate((d) => LV.set('dress', d), d); await p.waitForTimeout(350); };
  const open = async (u, kind, dark) => { const id = await p.evaluate((u) => LV.tabs.open(u, {}), u); await p.waitForTimeout(150);
    await p.evaluate(([id, u, kind, dark]) => LV.tabs.native({ t: 'icon', id: id, src: window.__logo(kind), dark: dark ? window.__logo(dark) : '', url: u }), [id, u, kind, dark]);
    await p.evaluate(([id, u]) => LV.tabs.native({ t: 'tab', id: id, url: u, title: 'Site ' + id, loading: false }), [id, u]); await p.waitForTimeout(500); return id; };
  const stripPx = (id, x, y) => p.evaluate(([id, x, y]) => window.__px(document.querySelector('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav'), x, y), [id, x, y]);
  /* build 155: the plate a logo stands on (a class on its picture), never a change to the picture itself */
  const plateOf = (sel) => p.evaluate((sel) => { const i = document.querySelector(sel); return !i ? 'none' : i.classList.contains('fav-on-light') ? 'light' : i.classList.contains('fav-on-dark') ? 'dark' : ''; }, sel);
  const stripPlate = (id) => plateOf('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav');

  console.log('1. a site that gives its own logo for the night');
  const own = await open('https://own.example/', 'orange', 'teal');
  let px = await stripPx(own);
  ok(px && px[0] > 200 && px[1] > 100 && px[2] < 60, 'by day: the site\'s day logo (' + px + ')');
  await p.evaluate((id) => { document.querySelector('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav').__kept = 1; }, own);
  await dress('night');
  px = await stripPx(own);
  ok(px && px[0] < 40 && px[1] > 120 && px[2] > 90, 'by night: the site\'s own night logo (' + px + ')');
  ok(await p.evaluate((id) => (document.querySelector('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav') || {}).__kept === 1, own), 'changed where it stands, nothing drawn again');
  await dress('day');

  /* build 155, her words: "It also distorts other apps logos and does not show their Day and Night mode looks". Build 150 turned a dark
     logo's lightness over by night (her apps' seals became their own negatives): now a logo is always the site's own, and one that would
     vanish on the strip stands on a small plate of the other look. */
  console.log('2. a dark logo on a clear ground stays as the site made it; by night it stands on a small light plate');
  const blk = await open('https://black.example/', 'black');
  ok(L(await stripPx(blk)) < 0.1 && await stripPlate(blk) === '', 'by day: black, as the site made it, with no plate');
  await dress('night');
  ok(L(await stripPx(blk)) < 0.1, 'by night: still black, never turned');
  ok(await stripPlate(blk) === 'light', 'on a small light plate, so it never vanishes on the dark strip');
  const navy = await open('https://navy.example/', 'navy');
  px = await stripPx(navy);
  ok(px && Math.abs(px[0] - 26) < 12 && Math.abs(px[1] - 61) < 12 && Math.abs(px[2] - 124) < 12 && await stripPlate(navy) === 'light', 'navy stays the site\'s navy by night, on the light plate (' + px + ')');
  await dress('day');
  px = await stripPx(navy);
  ok(px && Math.abs(px[0] - 26) < 12 && Math.abs(px[1] - 61) < 12 && Math.abs(px[2] - 124) < 12 && await stripPlate(navy) === '', 'and by day the same navy, with no plate (' + px + ')');

  console.log('3. a colourful logo stays the site\'s own by night');
  const col = await open('https://colour.example/', 'colour');
  const dayCol = await stripPx(col, 10, 10);
  await dress('night');
  const nightCol = await stripPx(col, 10, 10);
  ok(dayCol && nightCol && dayCol.join() === nightCol.join() && dayCol[0] > 200 && dayCol[1] < 40, 'its red is still its red (' + dayCol + ' / ' + nightCol + ')');
  await dress('day');

  console.log('4. a grey logo on its own white plate keeps it by night');
  const pl = await open('https://plate.example/', 'plate');
  ok(L(await stripPx(pl, 2, 2)) > 0.9 && L(await stripPx(pl)) < 0.2, 'by day: the white plate and its dark mark');
  await dress('night');
  ok(L(await stripPx(pl, 2, 2)) > 0.9 && L(await stripPx(pl)) < 0.2, 'by night: the same white plate and dark mark, as the site made them');
  await dress('day');

  console.log('5. a white logo on a clear ground never vanishes on the Ivory either');
  const wh = await open('https://white.example/', 'white');
  ok(L(await stripPx(wh)) > 0.9 && await stripPlate(wh) === 'dark', 'by day: white, as the site made it, on a small dark plate');
  await dress('night');
  ok(L(await stripPx(wh)) > 0.9 && await stripPlate(wh) === '', 'by night: white, with no plate');

  console.log('6. every logo shown follows: the address, the favourites bar, the start page');
  await p.evaluate((id) => LV.tabs.show(id), blk); await p.waitForTimeout(400);
  const addrPx = () => p.evaluate(() => window.__px(document.querySelector('.cv-site .cv-addr-fav img')));
  ok(L(await addrPx()) < 0.1 && await plateOf('.cv-site .cv-addr-fav img') === 'light', 'by night the address shows the site\'s own black logo, on its light plate');
  await dress('day');
  ok(L(await addrPx()) < 0.1 && await plateOf('.cv-site .cv-addr-fav img') === '', 'by day the black one, with no plate');
  await p.evaluate(() => LV.tabs.favs.add('https://black.example/', 'Black')); await p.waitForTimeout(500);
  await dress('night');
  ok(L(await p.evaluate(() => window.__px(document.querySelector('#cv-favbar img.tab-fav')))) < 0.1 && await plateOf('#cv-favbar img.tab-fav') === 'light', 'the favourites bar too');
  await p.evaluate(() => LV.tabs.newTab()); await p.waitForTimeout(700);
  const tileL = L(await p.evaluate(() => window.__px([...document.querySelectorAll('#cv-newtab img.tab-fav')].find(i => i.getAttribute('data-host') === 'black.example'))));
  ok(tileL < 0.1, 'and the start page, the site\'s own logo (' + tileL.toFixed(2) + ')');

  console.log('7. the browser follows Clavis\'s Day and Night: on Auto, the device\'s');
  await p.evaluate(() => { window.__T.length = 0; }); await p.evaluate(() => LV.set('dress', 'auto')); await p.waitForTimeout(400);
  let th = await p.evaluate(() => window.__T.filter(c => c[0] === 'tabs_theme').map(c => c[1].night));
  ok(th.length && th[th.length - 1] === false, 'Auto on a light device: the pages are told Day (' + th + ')');
  await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(500);
  th = await p.evaluate(() => window.__T.filter(c => c[0] === 'tabs_theme').map(c => c[1].night));
  ok(th[th.length - 1] === true && await p.evaluate(() => LV.night()), 'the device turns dark: Clavis and its pages are told Night (' + th + ')');
  ok(L(await stripPx(blk)) < 0.1 && await stripPlate(blk) === 'light', 'and the logos take the Night with it: the light plate, the logo untouched');
  await p.evaluate(() => LV.set('dress', 'day')); await p.waitForTimeout(400);
  th = await p.evaluate(() => window.__T.filter(c => c[0] === 'tabs_theme').map(c => c[1].night));
  ok(th[th.length - 1] === false && L(await stripPx(blk)) < 0.1, 'Day chosen in Display holds, though the device is dark');
  await p.emulateMedia({ colorScheme: 'light' });

  console.log('8. safety: the night logo is only ever a picture written out');
  const bad = await p.evaluate(() => LV.tabs.open('https://bad.example/', {})); await p.waitForTimeout(150);
  await p.evaluate(([id]) => LV.tabs.native({ t: 'icon', id: id, src: window.__logo('black'), dark: 'https://tracker.example/pixel.png', url: 'https://bad.example/' }), [bad]);
  await p.evaluate(([id]) => LV.tabs.native({ t: 'icon', id: id + 0, src: 'data:text/html;base64,PHNjcmlwdD4=', url: 'https://bad.example/' }), [bad]); await p.waitForTimeout(500);
  ok(await p.evaluate(() => [...document.querySelectorAll('img[data-host]')].every(i => /^data:image\/png;base64,/.test(i.getAttribute('src')))), 'no logo shown is an address to fetch, or anything but a picture');

  console.log('9. logos kept before build 155: the site\'s own kept, a night look made by turning let go');
  await p.evaluate(() => LV.db.put('meta', { id: 'favicons', at: Date.now(), map: { 'old.example': { src: window.__logo('black'), dark: window.__logo('white'), at: Date.now(), v: 2 },
    'older.example': { src: window.__logo('navy'), at: Date.now() } } }));
  await p.evaluate(() => LV.set('dress', 'night'));
  await go(); await p.waitForTimeout(2600);
  const kept = await p.evaluate(() => LV.db.get('meta', 'favicons').then(r => r && r.map));
  ok(kept && kept['old.example'] && kept['old.example'].v === 3 && !kept['old.example'].dark && kept['old.example'].src, 'a logo kept by build 150 to 154: its turned night look let go, its own kept, sealed with the rest');
  ok(kept && kept['older.example'] && kept['older.example'].v === 3 && kept['older.example'].src, 'one kept before build 150: kept as the site made it');
  const shown = L(await p.evaluate(() => { const i = new Image(); i.src = LV.tabs.iconOf('old.example'); return window.__px(i); }));
  ok(shown < 0.1, 'and by night it is shown as the site made it (' + shown.toFixed(2) + ')');

  console.log('10. Display says how the tabs follow Day and Night');
  const tipOf = async (want) => { await p.evaluate(() => LV.tabs.show(0)); await p.evaluate(() => LV.ui.settings()); await p.waitForTimeout(400);
    await p.click('#set-all').catch(() => {}); await p.waitForTimeout(300);
    const found = await p.evaluate((want) => [...document.querySelectorAll('.sheet *')].some(e => (e.getAttribute('title') || '').includes(want) ||
      (e.childElementCount === 0 && (e.textContent || '').includes(want)) || (e.getAttribute('aria-label') || '').includes(want)), want);
    await p.click('.sheet .sh-x').catch(() => {}); await p.waitForTimeout(250); return found; };
  ok(await tipOf('Follow Clavis: the pages take Clavis’s Dress, on Auto your device’s Day and Night'), 'in English: the pages follow Clavis’s Dress, the device’s on Auto');
  await p.evaluate(() => LV.set('lang', 'ht')); await p.waitForTimeout(300);
  ok(await tipOf('Swiv Clavis: paj yo pran Limyè Clavis'), 'in Kreyòl, with the name Display gives the Dress (Limyè)');
  await p.evaluate(() => LV.set('lang', 'en')); await p.waitForTimeout(200);
  ok(errs.length === 0, 'no page error (' + errs.join(' | ') + ')');
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
