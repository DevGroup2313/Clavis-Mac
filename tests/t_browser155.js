/* Clavis build 155. Her words (29 November 2026): "Clavis' web browser still does not recognise the websites logos and does not apply the
   right logo day mode look to Carpe Diem's demo website. It also distorts other apps logos and does not show their Day and Night mode looks.
   Also, the side emoji buttons do not work AT ALL on the browser's websites. The buttons just appear on the page and basically do nothing
   when I click on them. Schedae's panel does not open and the sticky notes do not float over the page"; and "the logo keeps on blinking in
   and out of view after I click on it to animate it" (the door and the top bar).
   The page's side, the app's bridge stood in for, on the Mac's way (Clavis clear over the page: what Clavis has to press is told to the
   app with tabs_solid, and the app passes every other press to the page). GitHub's Mac and PC drive the real app.
   node tests/t_browser155.js URL */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = () => {
  let next = 1; window.__solid = [];
  window.pywebview = { api: {
    browse: () => Promise.resolve(true), open_url: () => Promise.resolve(true), write_clipboard: () => Promise.resolve(true), read_clipboard: () => Promise.resolve(''),
    system_dark: () => Promise.resolve(null), app_info: () => Promise.resolve({ app: 'Clavis', build: '155', shell: 'desktop' }),
    tabs_hello: () => Promise.resolve({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0, features: { icons: true, dark: true, float: true } }),
    tabs_open: () => Promise.resolve(next++), tabs_close: () => Promise.resolve(true), tabs_show: () => Promise.resolve(true), tabs_go: () => Promise.resolve(true),
    tabs_load: () => Promise.resolve(true), tabs_layout: () => Promise.resolve(true), tabs_lower: () => Promise.resolve(true), tabs_window: () => Promise.resolve(true),
    tabs_theme: () => Promise.resolve(true), tabs_clear: () => Promise.resolve({ ok: true }), tabs_find: () => Promise.resolve({ count: 0 }), tabs_print: () => Promise.resolve(true),
    tabs_zoom: () => Promise.resolve(null), tabs_solid: (o) => { window.__solid.push(o); return Promise.resolve(true); }, tabs_downloads_folder: () => Promise.resolve(true) } };
  window.__sq = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = rgb; g.fillRect(0, 0, 32, 32); return c.toDataURL('image/png'); };
  window.__at = async (img) => { if (!img) return null; try { await img.decode(); } catch (e) {} const c = document.createElement('canvas'); c.width = c.height = 8;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 8, 8); const d = g.getImageData(4, 4, 1, 1).data; return [d[0], d[1], d[2]]; };
  /* the app's own rule (TabHost.passes): a press in the hole goes to the page unless Clavis told it something there */
  window.__passes = (x, y) => { const s = window.__solid[window.__solid.length - 1] || { rects: [], modal: false }; if (s.modal) return false;
    return !(s.rects || []).some((r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]); };
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 860 }, colorScheme: 'light' });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); localStorage.setItem('clavis_tuck', '0'); } } catch (e) {} });
  await ctx.addInitScript(BRIDGE);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
  await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 }); await p.waitForTimeout(600);
  const id = await p.evaluate(() => LV.tabs.open('https://demo.example/', {})); await p.waitForTimeout(150);
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://demo.example/', title: 'Demo', loading: false }), id); await p.waitForTimeout(1200);

  console.log('1. the side buttons over a website are Clavis\'s to press');
  const fl = await p.evaluate(() => ({ clear: document.documentElement.classList.contains('cv-clear'), float: document.body.classList.contains('cv-float') }));
  ok(fl.clear && fl.float, 'a website\'s tab: Clavis lies clear over the page, as on the Mac');
  const keys = await p.evaluate(() => [...document.querySelectorAll('#fabs .fab, #fab-tuck')].filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return { id: e.id, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
  ok(keys.length >= 6, 'the side buttons stand over the page (' + keys.map(k => k.id).join(', ') + ')');
  const passed = await p.evaluate((keys) => keys.filter(k => window.__passes(k.x, k.y)).map(k => k.id), keys);
  ok(passed.length === 0, 'a press on any of them stays with Clavis, none falls through to the page (' + (passed.join(', ') || 'none') + ')');
  ok(await p.evaluate(() => window.__passes(500, 500)), 'a press on the page itself still reaches the page');
  console.log('2. Schedae over a website');
  await p.click('#fab-notes'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => !!document.querySelector('.sticky-panel-back #sn-panel')), 'the 🗒️ key opens Schedae\'s panel');
  ok(await p.evaluate(() => { const s = window.__solid[window.__solid.length - 1]; return !!(s && s.modal); }), 'while it is open, every press is Clavis\'s (its veil covers the page)');
  await p.click('#sn-new'); await p.waitForTimeout(900);
  const note = await p.evaluate(() => { const n = document.querySelector('#sticky-pins .sticky-note'); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 14, w: r.width }; });
  ok(note && note.w > 100, 'New note: a note floats over the website');
  ok(note && !(await p.evaluate((n) => window.__passes(n.x, n.y), note)), 'and the note is Clavis\'s to write in and move, over the page');
  console.log('3. a parked wrapper never hides what it holds');
  await p.evaluate(() => { const w = document.createElement('div'); w.id = 't155wrap'; w.style.cssText = 'position:fixed;left:300px;top:300px;width:200px;height:120px;pointer-events:none';
    const k = document.createElement('button'); k.textContent = 'press'; k.style.cssText = 'position:absolute;left:20px;top:20px;width:80px;height:40px;pointer-events:auto'; w.appendChild(k); document.body.appendChild(w); });
  await p.waitForTimeout(900);
  ok(!(await p.evaluate(() => window.__passes(360, 340))) && await p.evaluate(() => window.__passes(460, 400)), 'a key inside a wrapper that lets the pointer through is told; the wrapper\'s empty room is not');
  await p.evaluate(() => document.getElementById('t155wrap').remove());

  console.log('4. the logo the website shows now');
  const strip = (i) => p.evaluate((i) => window.__at(document.querySelector('#tabstrip .ctab[data-id="' + i + '"] img.tab-fav')), i);
  const addr = () => p.evaluate(() => window.__at(document.querySelector('.cv-site .cv-addr-fav img')));
  const red = (c) => c && c[0] > 150 && c[2] < 80, blue = (c) => c && c[2] > 150 && c[0] < 80;
  /* as her demo by day, with an old night logo kept from an earlier visit */
  await p.evaluate((id) => LV.tabs.native({ t: 'icon', id: id, src: window.__sq('#1030d0'), dark: '', now: window.__sq('#d01010'), nowDark: false, url: 'https://demo.example/' }), id); await p.waitForTimeout(500);
  ok(red(await strip(id)) && red(await addr()), 'the tab and the address wear the logo the page shows now (its day seal by day)');
  await p.evaluate((id) => LV.tabs.native({ t: 'look', id: id, look: 'dark' }), id); await p.waitForTimeout(300);
  ok(red(await strip(id)), 'a reading of the page\'s look alone does not change it: the page says which logo it shows');
  await p.evaluate((id) => LV.tabs.native({ t: 'icon', id: id, src: window.__sq('#1030d0'), dark: '', now: window.__sq('#1030d0'), nowDark: true, url: 'https://demo.example/' }), id); await p.waitForTimeout(500);
  ok(blue(await strip(id)) && blue(await addr()), 'the page turns to its own Night and shows its night seal: the tab follows');
  const pair = await p.evaluate(() => { const s = LV.tabs.storedPair ? LV.tabs.storedPair('demo.example') : null; return s; });
  await p.waitForTimeout(400);
  const learnt = await p.evaluate(() => LV.tabs.iconOf('demo.example'));
  ok(learnt && learnt.length > 30, 'its pair is learnt look by look, for the favourites and the start page');
  const id2 = await p.evaluate(() => LV.tabs.open('https://other.example/', {})); await p.waitForTimeout(150);
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://other.example/', title: 'Other', loading: false }), id2); await p.waitForTimeout(400);
  ok(!blue(await strip(id2)) && !red(await strip(id2)), 'another site\'s tab never wears it');
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://elsewhere.example/', title: 'Elsewhere', loading: false }), id); await p.waitForTimeout(400);
  ok(!blue(await strip(id)), 'nor does the same tab once it goes to another site');
  ok(await p.evaluate(() => [...document.querySelectorAll('img[data-host]')].every(i => /^data:image\/(png|jpeg|gif|webp|x-icon|vnd\.microsoft\.icon|svg\+xml);base64,/.test(i.getAttribute('src')))), 'every logo shown is a picture written out');
  ok(errs.length === 0, 'no page error (' + errs.join(' | ') + ')');
  await ctx.close();

  console.log('5. the astrolabe never vanishes after a press, on the door (Clavis\'s astrolabe, build 176) and in the top bar');
  const c2 = await b.newContext({ viewport: { width: 1280, height: 820 }, deviceScaleFactor: 2, colorScheme: 'light' });
  await mock.install(c2);
  await c2.addInitScript(() => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: true, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} });
  const q = await c2.newPage(); const errs2 = []; q.on('pageerror', e => errs2.push(e.message));
  await q.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
  /* build 176: the door's logo is Clavis's astrolabe beside the words (Home's own, LV.doorScene), with no seal over the name, at her word */
  await q.waitForSelector('#door .door-art .inst canvas', { timeout: 30000 }); await q.waitForTimeout(3500);
  /* the seal's own whole opacity, every frame, for 1.6 seconds after a press (the blink was its arrival played again: 0 at 0.7 s) */
  const watch = (sel) => q.evaluate((sel) => new Promise((res) => { const w = document.querySelector(sel), t0 = performance.now(); let low = 1, at = 0;
    (function tick() { const t = performance.now() - t0; let op = 1, e = w; while (e && e.nodeType === 1) { op *= parseFloat(getComputedStyle(e).opacity); e = e.parentElement; }
      if (op < low) { low = op; at = Math.round(t); } if (t < 1600) requestAnimationFrame(tick); else res({ low: +low.toFixed(3), at }); })(); }), sel);
  let worst = 1, where = '';
  for (let k = 0; k < 6; k++) { const pr = watch('#door .door-art .inst'); await q.click('#door .door-art .inst'); const r = await pr;
    if (r.low < worst) { worst = r.low; where = 'press ' + (k + 1) + ' at ' + r.at + ' ms'; } await q.waitForTimeout(500); }
  ok(worst > 0.9, 'on the door, six presses: the astrolabe stays in view, its lowest opacity ' + worst + (where ? ' (' + where + ')' : ''));
  const kept = await q.evaluate(() => { const i = document.querySelector('#door .door-art .inst'), r = i && i.getBoundingClientRect();
    return { there: !!i && r.width > 200 && r.height > 200, painted: !!i && [...i.querySelectorAll('canvas')].filter(c => c.width > 8 && c.offsetWidth > 8).length >= 5, seal: !!document.querySelector('#door .seal3d') }; });
  ok(kept.there && kept.painted && !kept.seal, 'after the presses the astrolabe stands whole and painted, the one logo on the door (' + JSON.stringify(kept) + ')');
  /* the door goes softly */
  await q.keyboard.press('Escape'); const leaving = await q.evaluate(() => { const d = document.getElementById('door'); return d ? d.classList.contains('door-leaving') : 'gone'; });
  await q.waitForTimeout(500);
  ok(leaving === true && await q.evaluate(() => !document.getElementById('door')), 'Escape: the door fades, then is taken away');
  await q.waitForSelector('#bar-seal.sopt-painted'); await q.waitForTimeout(1500);
  /* the top bar's logo: its flourish plays whole, then the door comes, softly */
  const t0 = Date.now(); await q.click('#bar-seal');
  const seen = await q.evaluate(() => new Promise((res) => { const s = document.getElementById('bar-seal'), t0 = performance.now(); let atDoor = 0, flAtDoor = null, op0 = null;
    (function tick() { const d = document.getElementById('door'), t = performance.now() - t0; if (d && !atDoor) { atDoor = Math.round(t); flAtDoor = s.getAttribute('data-flourish'); op0 = parseFloat(getComputedStyle(d).opacity); }
      if (t < 2600) requestAnimationFrame(tick); else res({ atDoor, flAtDoor, op0 }); })(); }));
  ok(seen.atDoor >= 1000 && !seen.flAtDoor, 'the door opens once the logo\'s flourish has played (at ' + seen.atDoor + ' ms, the flourish ' + (seen.flAtDoor || 'ended') + ')');
  ok(seen.op0 !== null && seen.op0 < 0.9, 'and its veil comes in softly (opacity ' + seen.op0 + ' as it appears)');
  ok(errs2.length === 0, 'no page error (' + errs2.join(' | ') + ')');
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
