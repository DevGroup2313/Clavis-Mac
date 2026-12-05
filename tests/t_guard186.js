/* Clavis build 186: the security review, the page's side. Her words (29 November 2026): "I want my data to be safely stored and not be at
   risk of being stolen or lost inside of Clavis and its library ... Privacy, security and accuracy are core values of all my apps and
   projects." What this test proves, in the page itself:
   1. the map is OpenStreetMap's page held in a sandbox: it shows, and it cannot move Clavis's window to another page;
   2. a file dropped where Clavis takes nothing is refused (the web view would otherwise open it in the app's place), while text fields,
      a sticky note's body, Bring in and any other place that takes a drop still take it, and the Desk's apps refuse it as the page does;
   3. at the desktop apps' own address (127.0.0.1 and the port in app.json) the page never asks for a keeper (sw.js) or the website's
      manifest, and the Studio says the keeper is not needed there. The website's copy (index.html) asks for its keeper at once and it
      is set up: before this build it waited for a load that had already passed, and it never was. Any other copy never asks for it.
   node tests/t_guard186.js URL */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
const ROOT = path.resolve(__dirname, '..');
const APP = JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8'));
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const EMBED = '<!doctype html><html><head><meta charset="utf-8"><title>map</title></head><body style="background:#cde">map<script>' +
  '(function(){var r="tried";try{top.location.href="https://example.com/?b186top";}catch(e){r="refused: "+e.name;}document.title=r;})();</script></body></html>';

async function newCtx(b) {
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) localStorage.setItem('clavis_settings', JSON.stringify({ door: false })); } catch (e) {} });
  return ctx;
}
async function open(ctx, address, errs) {
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::|top-level window is sandboxed|Unsafe attempt to initiate navigation/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(address);
  await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  return p;
}

(async () => {
  const b = await chromium.launch();
  const errs = [];
  // ---------- 1 and 2, at the test address ----------
  const ctx = await newCtx(b);
  // the map's stand-in tries to move the whole window to another page as soon as it loads
  const tops = [];
  ctx.on('request', r => { if (/b186top/.test(r.url())) tops.push(r.url()); });
  await ctx.route(/openstreetmap\.org\/export\/embed/, route => route.fulfill({ status: 200, contentType: 'text/html', body: EMBED }));
  const p = await open(ctx, url + (url.includes('?') ? '&' : '?') + 'nosw', errs);
  const page = u => u.split('#')[0];
  const where = page(p.url());
  const K = await p.evaluate(() => ({ port: LV.PORT, at: LV.atAppAddress() }));
  ok(K.port === String(APP.port) && K.at === false, 'the page carries the desktop apps\' port from app.json (' + K.port + ') and knows it is not at their address here');

  await p.evaluate(() => { LV.set('mode', 'everyday'); LV.go('search', { q: 'Paris', m: 'everyday', t: 'places', p: 1 }); });
  await p.waitForSelector('#rlist iframe', { timeout: 20000 });
  const sb = await p.$eval('#rlist iframe', f => ({ sandbox: f.getAttribute('sandbox'), src: f.getAttribute('src') || '' }));
  const tokens = (sb.sandbox || '').split(/\s+/).filter(Boolean).sort().join(' ');
  ok(tokens === 'allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts', 'the map is held in a sandbox: its own scripts and new windows only (' + sb.sandbox + ')');
  ok(!/allow-top-navigation/.test(sb.sandbox || ''), 'the map is given no way to move Clavis\'s window');
  let mapTitle = '';
  for (let i = 0; i < 40 && !mapTitle; i++) {
    await p.waitForTimeout(250);
    const fr = p.frames().find(f => /openstreetmap\.org\/export\/embed/.test(f.url()));
    if (fr) mapTitle = await fr.title().catch(() => '');
  }
  await p.waitForTimeout(1500);
  ok(/openstreetmap\.org\/export\/embed/.test(sb.src) && mapTitle !== '', 'the map still shows OpenStreetMap\'s page (it said: ' + (mapTitle || 'nothing') + ')');
  ok(page(p.url()) === where && tops.length === 0 && await p.evaluate(() => typeof LV === 'object' && !!document.getElementById('rlist')),
    'the map tried to move the window to another page, and Clavis stayed (' + (tops.length ? 'it went to ' + tops[0] : 'nothing left') + ')');

  // a file dropped on the page
  const D = await p.evaluate(() => {
    /* Chromium keeps a made-up drag's dropEffect at "none" whatever a handler sets, so what each handler sets is watched instead */
    function fire(el, type) {
      const dt = new DataTransfer(), sets = [];
      dt.items.add(new File(['<p>dropped</p>'], 'dropped.html', { type: 'text/html' }));
      Object.defineProperty(dt, 'dropEffect', { configurable: true, get() { return sets.length ? sets[sets.length - 1] : 'none'; }, set(v) { sets.push(String(v)); } });
      const e = new DragEvent(type, { dataTransfer: dt, bubbles: true, cancelable: true });
      el.dispatchEvent(e);
      return { prevented: e.defaultPrevented, sets: sets.join(',') };
    }
    const box = document.createElement('div'); box.id = 'b186-box'; box.style.cssText = 'position:fixed;left:0;top:0;width:40px;height:40px';
    const plain = document.createElement('p'); plain.textContent = 'plain words';
    const input = document.createElement('input'); input.type = 'text';
    const area = document.createElement('textarea');
    const note = document.createElement('div'); note.contentEditable = 'true'; const inner = document.createElement('span'); inner.textContent = 'a note'; note.appendChild(inner);
    const zone = document.createElement('div'); let took = 0;
    zone.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    zone.addEventListener('drop', e => { e.preventDefault(); took++; });
    [plain, input, area, note, zone].forEach(x => box.appendChild(x)); document.body.appendChild(box);
    const r = {
      plainOver: fire(plain, 'dragover'), plainDrop: fire(plain, 'drop'), bodyOver: fire(document.body, 'dragover'),
      inputOver: fire(input, 'dragover'), inputDrop: fire(input, 'drop'), areaOver: fire(area, 'dragover'),
      noteOver: fire(inner, 'dragover'), noteDrop: fire(inner, 'drop'),
      zoneOver: fire(zone, 'dragover'), zoneDrop: fire(zone, 'drop')
    };
    r.took = took; box.remove(); return r;
  });
  ok(D.plainOver.prevented && D.plainOver.sets === 'none' && D.plainDrop.prevented && D.bodyOver.prevented && D.bodyOver.sets === 'none',
    'a file dropped where Clavis takes nothing is refused (the window is never given it to open)');
  ok(!D.inputOver.prevented && !D.inputDrop.prevented && !D.areaOver.prevented && !D.noteOver.prevented && !D.noteDrop.prevented && !D.inputOver.sets && !D.noteOver.sets,
    'text fields and a note\'s body still take what is dropped on them, as before');
  ok(D.zoneOver.prevented && D.zoneOver.sets === 'copy' && D.zoneDrop.prevented && D.took === 1,
    'a place that takes a drop says so first, and the refusal leaves it alone (it set ' + D.zoneOver.sets + ', took ' + D.took + ')');
  // the Library's own place for files (Bring in's is offered only inside a sign-in, and is proved by tests/t_bringin185.js)
  await p.evaluate(() => LV.go('library')); await p.waitForSelector('.view .drop', { timeout: 20000 });
  const LZ = await p.evaluate(() => {
    const z = document.querySelector('.view .drop'); const dt = new DataTransfer(), sets = [];
    dt.items.add(new File(['x'], 'notes.txt', { type: 'text/plain' }));
    Object.defineProperty(dt, 'dropEffect', { configurable: true, get() { return 'none'; }, set(v) { sets.push(String(v)); } });
    const e = new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true }); z.dispatchEvent(e);
    const over = z.classList.contains('over'); z.dispatchEvent(new DragEvent('dragleave', { bubbles: true }));
    return { over, prevented: e.defaultPrevented, sets: sets.join(',') };
  });
  ok(LZ.over && LZ.prevented && LZ.sets === '', 'the Library still takes files dropped on its place for them, untouched by the refusal');

  // the Desk's apps refuse it in their own pages too
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(400);
  await p.click('#bar-menu'); await p.waitForSelector('.sheet .mn');
  await p.click('#mn-tabula');
  const th = await p.waitForSelector('#cv-desk iframe[data-app="tabula"]', { timeout: 30000 });
  const tf = await th.contentFrame(); await tf.waitForLoadState('load'); await p.waitForTimeout(1500);
  const TD = await tf.evaluate(() => {
    const dt = new DataTransfer(); dt.items.add(new File(['x'], 'x.html', { type: 'text/html' }));
    const e = new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true }); document.documentElement.dispatchEvent(e);
    return { guarded: document.__cvDrops === 1, prevented: e.defaultPrevented };
  });
  ok(TD.guarded && TD.prevented, 'Tabula, on the Desk, refuses a file dropped where it takes nothing, as Clavis\'s page does');
  await ctx.close();

  // ---------- 3, the keeper: at the desktop apps' own address, on the website, and on a page that is not the website's ----------
  /* a copy of the website, as the Offline Project serves it: the page as index.html (and its folder), with its keeper, manifest and icons */
  function site(port) {
    const seen = [];
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png' };
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://127.0.0.1'); seen.push(u.pathname);
      if (u.pathname === '/manifest.webmanifest') { res.writeHead(200, { 'Content-Type': 'application/manifest+json' }); res.end('{"name":"Clavis","start_url":"./"}'); return; }
      const rel = u.pathname === '/' || u.pathname === '/index.html' ? 'clavis.html' : decodeURIComponent(u.pathname).replace(/^\/+/, '');
      const fp = path.resolve(ROOT, rel);
      if (!fp.startsWith(ROOT + path.sep) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end('not here'); return; }
      res.writeHead(200, { 'Content-Type': types[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(fp).pipe(res);
    });
    return new Promise(res => { srv.once('error', e => { console.log('  (port ' + port + ' is taken here: ' + e.code + ')'); res(null); }); srv.listen(port, '127.0.0.1', () => res({ srv, seen, port: srv.address().port })); });
  }
  const keepOf = p => p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r ? (r.active ? 'active' : 'setting up') : 'none'));
  const keepRow = async p => {
    await p.evaluate(() => LV.studio.check());
    await p.waitForFunction(() => { const r = LV.studio.state().results.keep; return r && r.s !== 'wait'; }, null, { timeout: 15000 }).catch(() => {});
    return p.evaluate(() => LV.studio.state().results.keep || {});
  };
  const asks = seen => seen.filter(x => /sw\.js|manifest\.webmanifest|apple-touch-icon/.test(x));
  const desk = await site(APP.port);
  ok(!!desk, 'a copy of the website stands at the desktop apps\' own address for this test (127.0.0.1:' + APP.port + ')');
  if (desk) {
    const c2 = await newCtx(b);
    const p2 = await open(c2, 'http://127.0.0.1:' + APP.port + '/clavis.html', errs);
    await p2.waitForLoadState('load'); await p2.waitForTimeout(3000);
    const A = await p2.evaluate(() => ({ at: LV.atAppAddress(), web: LV.websiteCopy(), manifest: !!document.querySelector('link[rel="manifest"]'), touch: !!document.querySelector('link[rel="apple-touch-icon"]') }));
    const asked = asks(desk.seen), reg = await keepOf(p2);
    ok(A.at && !A.web, 'the page knows it is at the desktop apps\' own address, and that it is not the website\'s copy');
    ok(reg === 'none' && asked.length === 0, 'there it never asks for a keeper (no sw.js asked for, none set up)' + (asked.length ? ': asked for ' + asked.join(', ') : ''));
    ok(!A.manifest && !A.touch, 'and names none of the website\'s files (no manifest, no home-screen icon)');
    const KR = await keepRow(p2);
    ok(KR.s === 'off' && /In the desktop app/.test(KR.v || '') && /serves Clavis’s page itself/.test(KR.why || ''), 'the Studio says the keeper is not needed in the desktop app (' + KR.s + ': ' + KR.v + ')');
    await c2.close();
    await new Promise(res => desk.srv.close(res));
  }
  const web = await site(0);
  if (web) {
    // the website's copy: the keeper is asked for, set up, and holds the page for opening with no connection
    const c3 = await newCtx(b);
    const p3 = await open(c3, 'http://127.0.0.1:' + web.port + '/', errs);
    await p3.waitForLoadState('load');
    let reg = 'none';
    for (let i = 0; i < 40 && reg !== 'active'; i++) { await p3.waitForTimeout(500); reg = await keepOf(p3); }
    const W = await p3.evaluate(() => ({ web: LV.websiteCopy(), manifest: !!document.querySelector('link[rel="manifest"]') }));
    const kept = await p3.evaluate(() => caches.keys().then(ks => Promise.all(ks.filter(k => /^clavis-[0-9a-f]{10}$/.test(k)).map(k => caches.open(k).then(c => c.keys())))).then(l => [].concat.apply([], l).map(r => new URL(r.url).pathname)));
    ok(W.web && W.manifest && web.seen.includes('/sw.js') && reg === 'active', 'the website\'s copy asks for its keeper at once, and the keeper is set up (it was never set up before this build): ' + reg);
    ok(kept.includes('/index.html') && kept.includes('/icons/seal-192.png'), 'the keeper holds the page and its icons for opening with no connection (' + kept.length + ' files)');
    const KW = await keepRow(p3);
    ok(KW.s === 'ok' || KW.s === 'look', 'the Studio sees the keeper on the website (' + KW.s + ': ' + KW.v + ')');
    await c3.close();
    // a page that is not the website's (the tablet's /assets/clavis.html, a test's clavis.html) never asks for it
    const before = web.seen.length;
    const c4 = await newCtx(b);
    const p4 = await open(c4, 'http://127.0.0.1:' + web.port + '/clavis.html', errs);
    await p4.waitForLoadState('load'); await p4.waitForTimeout(2500);
    const other = asks(web.seen.slice(before)).filter(x => /sw\.js/.test(x));
    const KO = await keepRow(p4);
    ok(other.length === 0 && await keepOf(p4) === 'none' && KO.s === 'off' && /Not used by this copy/.test(KO.v || ''),
      'a page that is not the website\'s never asks for the keeper, and the Studio says this copy does not use it (' + KO.v + ')');
    await c4.close();
    await new Promise(res => web.srv.close(res));
  }
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
