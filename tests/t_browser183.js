/* Clavis build 183. Her words (5 December 2026), with a picture of a page opened in a tab on her Mac by Night: "There is a bug on Clavis's
   browser on Night mode and its websites and links that it opens, please fix it."
   The picture showed the browser's bar in ivory under a dark strip, the name Clavis beside the astrolabe all but gone, and the back and
   forward keys faded. The page had been opened from Home: Home's masthead (no ground of its own until the page scrolls, a larger name)
   stayed on the browser's bar, and on the Mac, where Clavis lies clear over the page, what shows through a bar with no ground is the
   window's own ivory, whatever the hour. The masthead is now Home's alone (body.cv-site-on leaves it), the bar on the Mac asks no blur of
   what is behind it and by Night has a whole ground, and the chosen tab is cut from the bar's cloth once the browser shows.
   The app's bridge is stood in for here (as in t_browser148 and t_browser172); the Mac's window ground (#fbfaf5, the app's BACKGROUND)
   is laid under the page's own picture to see the bar as she does.
   node tests/t_browser183.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = (o) => {
  window.__T = []; let next = 1;
  const rec = (name, ...a) => { window.__T.push([name, ...a]); };
  window.pywebview = { api: {
    browse: () => Promise.resolve(true), open_url: () => Promise.resolve(true),
    write_clipboard: () => Promise.resolve(true), read_clipboard: () => Promise.resolve(''),
    system_dark: () => Promise.resolve(null),
    app_info: () => Promise.resolve({ app: 'Clavis', build: '183', shell: 'desktop' }),
    tabs_hello: () => Promise.resolve({ ok: true, platform: o.platform, win: 1, tabs: [], active: 0,
      features: Object.assign({ icons: true, dark: true, find: true, print: true, zoom: true, clear: true, float: false, downloads: true }, o.feat) }),
    tabs_open: (u, act) => { rec('tabs_open', u, act); return Promise.resolve(next++); },
    tabs_close: () => Promise.resolve(true), tabs_show: (id) => { rec('tabs_show', id); return Promise.resolve(true); },
    tabs_go: () => Promise.resolve(true), tabs_load: () => Promise.resolve(true),
    tabs_layout: (r) => { rec('tabs_layout', r); return Promise.resolve(true); }, tabs_lower: () => Promise.resolve(true),
    tabs_window: () => Promise.resolve(true), tabs_theme: (t) => { rec('tabs_theme', t); return Promise.resolve(true); },
    tabs_clear: () => Promise.resolve({ ok: true }), tabs_find: () => Promise.resolve({ count: 0 }), tabs_print: () => Promise.resolve(true),
    tabs_zoom: () => Promise.resolve(null), tabs_solid: () => Promise.resolve(true), tabs_downloads_folder: () => Promise.resolve(true) } };
};
const MAC = { platform: 'darwin', feat: { float: true } }, WIN = { platform: 'win32', feat: { cut: true } };
/* the relative luminance of a CSS colour laid over a ground (the Mac's window ground by default) */
function lumOver(css, ground) {
  const m = String(css).match(/rgba?\(([^)]+)\)/), c = String(css).match(/color\(srgb ([^)]+)\)/);
  let r, g, b, a = 1;
  if (m) { const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); [r, g, b] = v; a = v.length > 3 ? v[3] : 1; }
  else if (c) { const v = c[1].split(/[ /]+/).filter(Boolean).map(Number); r = v[0] * 255; g = v[1] * 255; b = v[2] * 255; a = v.length > 3 ? v[3] : 1; }
  else return null;
  const G = ground || [251, 250, 245];
  const mix = [r, g, b].map((x, i) => x * a + G[i] * (1 - a));
  const lin = mix.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
  return { lum: 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2], rgb: mix.map(Math.round) };
}
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

(async () => {
  const b = await chromium.launch();
  async function open(host, dress, extra) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await mock.install(ctx);
    await ctx.addInitScript((s) => { try { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} },
      Object.assign({ door: false, lang: 'en', dress: dress, dressHold: 1 }, extra || {}));
    await ctx.addInitScript(BRIDGE, host);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
    await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able() && window.__cvReady, null, { timeout: 20000 });
    await p.waitForTimeout(500);
    return { p, ctx, errs };
  }
  const look = (p) => p.evaluate(() => {
    const bar = document.getElementById('bar'), cs = getComputedStyle(bar), w = bar.querySelector('.brand b'), on = document.querySelector('#tabstrip .ctab.on');
    const back = bar.querySelector('.cv-back');
    return { home: document.documentElement.classList.contains('cv-home'), clear: document.documentElement.classList.contains('cv-clear'),
      site: document.body.classList.contains('cv-site-on'), frame: document.body.classList.contains('cv-frame'), route: LV.route().path,
      bg: cs.backgroundColor, blur: cs.backdropFilter || cs.webkitBackdropFilter || 'none', h: Math.round(bar.getBoundingClientRect().height),
      word: w && getComputedStyle(w).color, wordPx: w && parseFloat(getComputedStyle(w).fontSize), tab: on && getComputedStyle(on).backgroundColor,
      back: back && getComputedStyle(back).backgroundColor };
  });
  /* the bar as she sees it on the Mac: the page's own picture (clear where Clavis is clear) laid on the window's ivory ground */
  async function seen(p, name) {
    const box = await p.evaluate(() => { const r = document.getElementById('bar').getBoundingClientRect(), k = document.querySelector('#bar .cv-back'), q = k && k.getBoundingClientRect();
      return { x: 0, y: Math.round(r.top), width: innerWidth, height: Math.round(r.height), key: q ? [Math.round(q.left + q.width * 0.2), Math.round(q.top - r.top + q.height * 0.2), Math.round(q.width * 0.6), Math.round(q.height * 0.6)] : null }; });
    const png = await p.screenshot({ clip: { x: box.x, y: box.y, width: box.width, height: box.height }, omitBackground: true });
    if (name) await p.screenshot({ path: path.join(out, name), clip: { x: 0, y: 0, width: 1440, height: box.y + box.height }, omitBackground: true });
    const pg = await b.newPage();
    const r = await pg.evaluate(async ({ src, w, h, key }) => {
      const im = new Image(); im.src = src; await im.decode();
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
      x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0);
      /* a band with no key on it: between the bar's keys, at its middle height, across the right half's gaps, and its far left edge */
      const d = x.getImageData(0, 0, w, h).data; let dark = 0, n = 0, sum = 0;
      for (let yy = Math.round(h * 0.15); yy < Math.round(h * 0.85); yy += 2) for (let xx = 2; xx < 14; xx++) {
        const i = (yy * w + xx) * 4, L = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; sum += L; n++; if (L < 0.35) dark++; }
      /* the back key's face, its middle (the arrow is light by Night and dark by Day, so a share of the face is enough) */
      let kSum = 0, kn = 0; if (key) for (let yy = key[1]; yy < key[1] + key[3]; yy++) for (let xx = key[0]; xx < key[0] + key[2]; xx++) {
        const i = (yy * w + xx) * 4; kSum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; kn++; }
      return { mean: sum / n, darkShare: dark / n, key: kn ? kSum / kn : null };
    }, { src: 'data:image/png;base64,' + png.toString('base64'), w: box.width, h: box.height, key: box.key });
    await pg.close(); return r;
  }

  console.log('1. the Mac by Night: a page opened from Home');
  let { p, ctx, errs } = await open(MAC, 'night');
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(500);
  const homeBefore = await look(p);
  ok(homeBefore.home && !homeBefore.site && homeBefore.bg === 'rgba(0, 0, 0, 0)' && homeBefore.wordPx >= 27, 'on Home itself the masthead is Home\'s: no ground of its own before the page scrolls, the larger name (' + JSON.stringify(homeBefore) + ')');
  const a = await p.evaluate(() => LV.tabs.open('https://example.com/night', {})); await p.waitForTimeout(300);
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://example.com/night', title: 'A page by night', loading: false }), a); await p.waitForTimeout(500);
  const n1 = await look(p);
  ok(n1.frame && n1.site && n1.clear && n1.home && n1.route === 'home', 'the page shows in its tab, Clavis clear over it, with Home still under the tab (' + JSON.stringify({ frame: n1.frame, clear: n1.clear, home: n1.home, route: n1.route }) + ')');
  const bg1 = lumOver(n1.bg), w1 = lumOver(n1.word, bg1 && bg1.rgb);
  ok(bg1 && bg1.rgb.join() === '17,13,20', 'the browser\'s bar has the night\'s own ground, whole: no ivory shows through it (' + n1.bg + ' over the window: rgb(' + (bg1 && bg1.rgb) + '))');
  ok(n1.blur === 'none', 'on the Mac the bar asks no blur of what lies behind it (the window, never the page): ' + n1.blur);
  ok(w1 && contrast(w1.lum, bg1.lum) >= 7, 'the name Clavis reads clearly on it: contrast ' + (w1 && contrast(w1.lum, bg1.lum).toFixed(1)) + ' to 1 (it was ' + (lumOver(n1.word) && contrast(lumOver(n1.word).lum, lumOver('rgb(251,250,245)').lum).toFixed(2)) + ' to 1 on the window\'s ivory)');
  ok(n1.h === 60 && Math.abs(n1.wordPx - 25.92) < 0.5, 'the bar is the browser\'s, as on every other room: its height and its name\'s size (' + n1.h + ' px, ' + n1.wordPx + ' px)');
  ok(n1.tab && lumOver(n1.tab).rgb.join() === bg1.rgb.join(), 'the chosen tab is cut from the bar\'s own cloth (' + n1.tab + ')');
  const s1 = await seen(p, 'b183-night-bar.png');
  ok(s1.mean < 0.12 && s1.darkShare > 0.99, 'seen as on her Mac (the picture laid on the window\'s ivory): the bar is dark by Night (mean lightness ' + s1.mean.toFixed(3) + ', dark share ' + s1.darkShare.toFixed(2) + ')');
  ok(s1.key != null && s1.key < 0.35, 'the back key is a night key on the night\'s ground, not a faded grey on ivory (its face\'s mean lightness ' + (s1.key == null ? '?' : s1.key.toFixed(3)) + ')');

  console.log('2. the Mac by Night: a page opened from another room, and back to Clavis\'s own tab on Home');
  await p.evaluate(() => { LV.tabs.show(0); }); await p.waitForTimeout(400);
  await p.evaluate(() => LV.go('history')); await p.waitForTimeout(500);
  await p.evaluate((id) => LV.tabs.show(id), a); await p.waitForTimeout(500);
  const n2 = await look(p);
  ok(!n2.home && n2.clear && lumOver(n2.bg).rgb.join() === '17,13,20' && n2.h === 60, 'from History the bar is the same: the night\'s ground, whole (' + n2.bg + ', ' + n2.h + ' px)');
  await p.evaluate(() => { LV.tabs.show(0); }); await p.waitForTimeout(300);
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(700);
  const n3 = await look(p);
  ok(n3.home && !n3.site && !n3.clear && n3.bg === 'rgba(0, 0, 0, 0)' && n3.h === 70 && n3.wordPx >= 27, 'back on Clavis\'s own tab, Home has its masthead again, as she approved it (' + JSON.stringify({ bg: n3.bg, h: n3.h, word: n3.wordPx }) + ')');
  await p.evaluate((id) => LV.tabs.show(id), a); await p.waitForTimeout(500);
  const n4 = await look(p);
  ok(n4.home && n4.site && lumOver(n4.bg).rgb.join() === '17,13,20' && n4.h === 60 && lumOver(n4.tab).rgb.join() === '17,13,20', 'and the page\'s tab chosen again from Home: the browser\'s bar and its cloth at once (' + n4.bg + ', tab ' + n4.tab + ')');

  console.log('3. the New tab by Night, from Home');
  await p.evaluate(() => LV.tabs.newTab()); await p.waitForTimeout(700);
  const n5 = await look(p);
  const bg5 = lumOver(n5.bg, [17, 13, 20]);
  ok(n5.site && n5.home && bg5 && bg5.lum < 0.02 && n5.bg !== 'rgba(0, 0, 0, 0)' && n5.h === 60, 'the New tab\'s bar is the browser\'s too: a ground of its own, never Home\'s masthead (' + n5.bg + ', ' + n5.h + ' px)');
  ok(!errs.length, 'no page error (' + errs.join(' | ') + ')');
  await ctx.close();

  console.log('4. the Mac by Day: a page opened from Home');
  ({ p, ctx, errs } = await open(MAC, 'day'));
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(500);
  const d = await p.evaluate(() => LV.tabs.open('https://example.com/day', {})); await p.waitForTimeout(300);
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://example.com/day', title: 'A page by day', loading: false }), d); await p.waitForTimeout(500);
  const d1 = await look(p), dbg = lumOver(d1.bg), dw = lumOver(d1.word, dbg && dbg.rgb);
  ok(d1.bg !== 'rgba(0, 0, 0, 0)' && dbg.lum > 0.85 && dw && contrast(dw.lum, dbg.lum) >= 7 && d1.h === 60, 'by Day the bar has its day ground and the name its dark ink (' + d1.bg + ', contrast ' + (dw && contrast(dw.lum, dbg.lum).toFixed(1)) + ')');
  ok(d1.tab && lumOver(d1.tab).rgb.join() === dbg.rgb.join(), 'and the chosen tab its cloth (' + d1.tab + ')');
  const s4 = await seen(p, 'b183-day-bar.png');
  ok(s4.mean > 0.8, 'seen as on her Mac: light by Day (mean lightness ' + s4.mean.toFixed(3) + ')');
  ok(!errs.length, 'no page error (' + errs.join(' | ') + ')');
  await ctx.close();

  console.log('5. Windows by Night (Clavis cut out of the page\'s window, never clear): a page opened from Home');
  ({ p, ctx, errs } = await open(WIN, 'night'));
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(500);
  const w = await p.evaluate(() => LV.tabs.open('https://example.com/w', {})); await p.waitForTimeout(300);
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://example.com/w', title: 'A page on Windows', loading: false }), w); await p.waitForTimeout(500);
  const w1x = await look(p), wa = (String(w1x.bg).match(/\/ ([\d.]+)\)/) || [0, 1])[1];
  ok(!w1x.clear && w1x.site && w1x.bg !== 'rgba(0, 0, 0, 0)' && +wa >= 0.85 && w1x.h === 60, 'the bar is the browser\'s there too, with its ground (' + w1x.bg + ', ' + w1x.h + ' px)');
  ok(w1x.blur !== 'none', 'and keeps its blur where Clavis is not clear over the page (' + w1x.blur + ')');
  ok(!errs.length, 'no page error (' + errs.join(' | ') + ')');
  await ctx.close();

  console.log('6. French and Kreyòl: What\'s new says it');
  for (const lang of ['fr', 'ht']) {
    ({ p, ctx, errs } = await open(MAC, 'night', { lang: lang }));
    const news = await p.evaluate(() => { try { LV.ui.whatsNew(); } catch (e) {} return new Promise(r => setTimeout(() => r(document.body.innerText), 700)); });
    ok(lang === 'fr' ? /La nuit, la barre du navigateur garde son propre fond sombre/.test(news) : /Lannwit, ba navigatè a kenbe fon fonse pa l/.test(news), (lang === 'fr' ? 'French' : 'Kreyòl') + ': What\'s new tells of the bar by Night');
    await ctx.close();
  }

  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
