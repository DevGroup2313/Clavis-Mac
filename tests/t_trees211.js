// node tests/t_trees211.js URL [OUT_DIR]
// Build 211: on the Quiet Screen, Babylon's trees and gardens no longer sway, and the walls and houses beside them stand still with
// them. The owner's words (25 December 2026): "the trees and buildings are still waving in Ingenium's Babylon". Since the Quiet
// Screen's 4.4 the land's picture was bent wherever its sway picture marked a plant; a flat picture cannot move a tree without
// dragging what stands beside it, so the walls and houses by the trees waved too. Now:
// - the page carries no bending of the land (no sway term, no shimmer on the leaves, no sway picture fetched);
// - on Babylon, by Day and by Night, once the scene keeps one size (a slow software renderer lowers it at first, which would move
//   every edge), seven pictures half a second apart: the share of points that change in the Hanging Gardens must stay small
//   (build 210: 53% by Day, 7.6% by Night; build 211: about 4% and 0.7%, the cloud shadows and the lamps), while the water still
//   moves (the screen is alive);
// - What's new opens with 211 in English, French and Kreyol, by Day and by Night, before 210's line;
// - no page error. WebGL through SwiftShader.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL0 = process.argv[2]; const OUT = process.argv[3] || '';
if (!URL0) { console.log('usage: node tests/t_trees211.js URL [OUT_DIR]'); process.exit(2); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-color-profile=srgb'];
const wait = ms => new Promise(z => setTimeout(z, ms));
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }

// the share of points that change by more than 6 grey levels between the first picture and any later one, in a box (fractions)
async function moving(p, shots, boxes) {
  return p.evaluate(async ([S, B]) => {
    const load = s => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/png;base64,' + s; });
    const ims = []; for (const x of S) ims.push(await load(x));
    const W = ims[0].width, H = ims[0].height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    const grey = im => { g.clearRect(0, 0, W, H); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H).data, o = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) o[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]; return o; };
    const gs = ims.map(grey), mx = new Float32Array(W * H);
    for (let k = 1; k < gs.length; k++) for (let i = 0; i < W * H; i++) mx[i] = Math.max(mx[i], Math.abs(gs[k][i] - gs[0][i]));
    const out = {};
    for (const [name, x0, x1, y0, y1] of B) { let n = 0, m = 0;
      for (let y = Math.round(H * y0); y < Math.round(H * y1); y++) for (let x = Math.round(W * x0); x < Math.round(W * x1); x++) { n++; if (mx[y * W + x] > 6) m++; }
      out[name] = +(m / n).toFixed(4); }
    return out;
  }, [shots.map(s => s.toString('base64')), boxes]);
}

(async () => {
  const b = await chromium.launch({ args: GL });
  // the code the page carries
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage();
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    const src = await p.evaluate(async () => (await fetch(location.href, { cache: 'no-store' })).text());
    ok(src.indexOf('float swl=') < 0 && src.indexOf('(1.0+swl)') < 0 && src.indexOf('uSw.x*sw*gu') < 0, 'the land\'s picture is no longer bent (no sway, no shimmer on the leaves)');
    ok(src.indexOf('L.sway?["sway"]') < 0, 'the sway picture is no longer fetched');
    ok(src.indexOf('vec3 ld=grade(dlift(texture2D(tL,t).rgb,uLs.w));') >= 0, 'the land is read where it stands');
    ok(src.indexOf('var B=basis(NV.yaw,pitch+NV.pt),cp=[0,CAMH,0]') >= 0, 'the view stays still as in 209');
    await ctx.close();
  }
  // Babylon by Day and by Night
  for (const look of ['day', 'night']) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: look === 'night' ? 'dark' : 'light' });
    await ctx.addInitScript(look => { try { localStorage.setItem('clavis_settings', JSON.stringify({ dress: look, lang: 'en' })); } catch (e) {} }, look);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    await p.evaluate(() => { document.getElementById('fab-quiet').click(); LV.qs_.choose('babylon'); });
    let s = {}, t0 = Date.now();
    do { await wait(300); s = await p.evaluate(() => { const Q = LV.qs_, c = Q.scene(); return { open: Q.isOpen(), place: Q.place(), ready: !!(c.land && c.land.ready) }; }); }
    while (!(s.ready && s.place === 'babylon') && Date.now() - t0 < 30000);
    ok(s.open && s.ready && s.place === 'babylon', look + ': the screen is open on Babylon, its land drawn');
    const dress = await p.evaluate(() => document.documentElement.getAttribute('data-dress'));
    ok(dress === look, look + ': Clavis is dressed for ' + look);
    // until the scene keeps one size (up to 40 s)
    let last = '', same = 0; const t1 = Date.now();
    while (same < 8 && Date.now() - t1 < 40000) { await wait(500);
      const sz = await p.evaluate(() => [...document.querySelectorAll('canvas')].filter(c => c.offsetWidth > 300).map(c => c.width + 'x' + c.height).join(' '));
      if (sz === last) same++; else { same = 0; last = sz; } }
    ok(same >= 8, look + ': the scene keeps one size (' + last + ')');
    const shots = []; for (let i = 0; i < 7; i++) { shots.push(await p.screenshot()); await wait(500); }
    if (OUT) fs.writeFileSync(path.join(OUT, 'trees_' + look + '.png'), shots[0]);
    const r = await moving(p, shots, [['gardens', 0.08, 0.33, 0.245, 0.38], ['city', 0.08, 0.92, 0.33, 0.40], ['water', 0.05, 0.95, 0.60, 0.95]]);
    const lim = look === 'day' ? 0.12 : 0.03;
    ok(r.gardens < lim, look + ': the Hanging Gardens stand still (' + (100 * r.gardens).toFixed(1) + '% of their points change; under ' + (100 * lim) + '%)');
    ok(r.city < lim, look + ': the walls and houses stand still (' + (100 * r.city).toFixed(1) + '%)');
    ok(r.water > 0.10, look + ': the water still moves (' + (100 * r.water).toFixed(1) + '%)');
    ok(errs.length === 0, look + ': no page error' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  // What's new: 211 first, in three languages, by Day and by Night
  const want = { en: 'On the Quiet Screen, Babylon’s trees and gardens no longer sway', fr: 'Sur l’écran calme, les arbres et les jardins de Babylone ne se balancent plus', ht: 'Sou ekran kalm nan, pyebwa ak jaden Babilòn yo pa balanse ankò' };
  const prev = { en: 'On the Mac, Clavis’s icon is now the round astrolabe', fr: 'Sur le Mac, l’icône de Clavis est désormais', ht: 'Sou Mac la, ikòn Clavis se kounye a' };
  for (const look of ['day', 'night']) for (const lang of ['en', 'fr', 'ht']) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: look === 'night' ? 'dark' : 'light' });
    await ctx.addInitScript(([look, lang]) => { try { localStorage.setItem('clavis_settings', JSON.stringify({ dress: look, lang })); } catch (e) {} }, [look, lang]);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.ui && LV.ui.whatsNew, null, { timeout: 30000 });
    await p.evaluate(() => LV.ui.whatsNew()); await wait(900);
    const t = await p.evaluate(() => document.body.innerText);
    const i = t.indexOf(want[lang]), j = t.indexOf(prev[lang]);
    ok(i >= 0 && (j < 0 || i < j), look + ' ' + lang + ': What\'s new opens with 211\'s line, before 210\'s');
    ok(errs.length === 0, look + ' ' + lang + ': no page error' + (errs.length ? ': ' + errs.join(' | ').slice(0, 200) : ''));
    await ctx.close();
  }
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
