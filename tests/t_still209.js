// node tests/t_still209.js URL [OUT_DIR]
// Build 209: the Quiet Screen's view stays still. Her answer (24 December 2026), asked whether the slow sway of the whole view could
// go: "Remove the sway". The page carries the still view (no sway left in its code); on Babylon, by Day and by Night, three pictures
// taken nine seconds apart are compared: the band of the land (the walls, the houses, the terraces) must sit at the same place in each
// (the best match at no shift at all, searched up to 10 points across and 6 up or down), while the screen is still alive (the water,
// the sky and the lights move, so the pictures are not the same). Clavis's sway turned the view about 13 points across a screen 800
// points high, over about a minute, so nine seconds moved it by several points. No page error. WebGL through SwiftShader.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL0 = process.argv[2]; const OUT = process.argv[3] || '';
if (!URL0) { console.log('usage: node tests/t_still209.js URL [OUT_DIR]'); process.exit(2); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-color-profile=srgb'];
const wait = ms => new Promise(z => setTimeout(z, ms));
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }

// the best shift between two pictures over the band of the land, measured in the page (grey values, every second point)
async function shift(p, a, b) {
  return p.evaluate(async ([A, B]) => {
    const load = s => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/png;base64,' + s; });
    const ia = await load(A), ib = await load(B), W = ia.width, H = ia.height;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
    const grey = im => { g.clearRect(0, 0, W, H); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H).data, o = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) o[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]; return o; };
    const ga = grey(ia), gb = grey(ib);
    const y0 = Math.round(H * 0.20), y1 = Math.round(H * 0.50), x0 = Math.round(W * 0.08), x1 = Math.round(W * 0.92);
    let best = null, whole = 0, nw = 0;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -10; dx <= 10; dx++) {
      let s = 0, n = 0;
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { s += Math.abs(ga[y * W + x] - gb[(y + dy) * W + x + dx]); n++; }
      s /= n; if (!best || s < best.s) best = { dx, dy, s: +s.toFixed(3) };
    }
    for (let i = 0; i < W * H; i += 3) { whole += Math.abs(ga[i] - gb[i]); nw++; }
    return { dx: best.dx, dy: best.dy, s: best.s, whole: +(whole / nw).toFixed(3) };
  }, [a.toString('base64'), b.toString('base64')]);
}

(async () => {
  const b = await chromium.launch({ args: GL });
  // the code the page carries
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage();
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    const src = await p.evaluate(async () => (await fetch(location.href, { cache: 'no-store' })).text());
    ok(src.indexOf('TAU/53') < 0 && src.indexOf('sw*0.0035') < 0, 'no sway of the view is left in the Quiet Screen\'s code');
    ok(src.indexOf('var B=basis(NV.yaw,pitch+NV.pt),cp=[0,CAMH,0]') >= 0, 'the view is set only by where it is turned and zoomed');
    const news = await p.evaluate(() => { const n = (window.NEWS || []); return n.length ? n[0][0] : ''; }).catch(() => '');
    if (news) ok(news === '209', 'What\'s new begins with build 209 (' + news + ')');
    await ctx.close();
  }
  // Babylon by Day and by Night: three pictures nine seconds apart
  for (const look of ['day', 'night']) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: look === 'night' ? 'dark' : 'light' });
    await ctx.addInitScript(look => { try { localStorage.setItem('clavis_settings', JSON.stringify({ dress: look, lang: 'en' })); } catch (e) {} }, look);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    const ids = await p.evaluate(() => window.CV_QUIET.places().map(x => x.id));
    const pid = ids.indexOf('babylon') >= 0 ? 'babylon' : ids[0];
    await p.evaluate(pid => { document.getElementById('fab-quiet').click(); LV.qs_.choose(pid); }, pid);
    let s = {}, t0 = Date.now();
    do { await wait(300); s = await p.evaluate(() => { const Q = LV.qs_, c = Q.scene(); return { open: Q.isOpen(), place: Q.place(), ready: !!(c.land && c.land.ready) }; }); }
    while (!(s.ready && s.place === pid) && Date.now() - t0 < 25000);
    ok(s.open && s.ready && s.place === pid, look + ': the screen is open on ' + pid + ', its land drawn');
    const dress = await p.evaluate(() => document.documentElement.getAttribute('data-dress'));
    ok(dress === look, look + ': Clavis is dressed for ' + look);
    await wait(2500);
    const shots = [];
    for (let i = 0; i < 3; i++) { if (i) await wait(9000); shots.push(await p.screenshot()); if (OUT) fs.writeFileSync(path.join(OUT, 'still_' + look + '_' + i + '.png'), shots[i]); }
    for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) {
      const r = await shift(p, shots[i], shots[j]);
      ok(r.dx === 0 && r.dy === 0, look + ': pictures ' + i + ' and ' + j + ' (' + (9 * (j - i)) + ' seconds apart): the land in the same place (best match at ' + r.dx + ', ' + r.dy + ')');
      if (i === 0 && j === 2) ok(r.whole > 0.02, look + ': the screen is alive, the water, the sky and the lights move (' + r.whole + ')');
    }
    ok(errs.length === 0, look + ': no page error' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
