/* CLAVIS · THE LOGO'S PICTURES (build 110; build 153 in polished gold). Paints Clavis's logo, the astrolabe, as the app itself paints it
   (src/astro3d.js, the same renderer and the same polished gold), laid flat and on nothing, by day and by night, at 1024 and 128 pixels,
   for the app icons, the browser tab and the home screen: art/logo/1024/astrolabe-day.png, art/logo/1024/astrolabe-night.png,
   art/logo/128/astrolabe-day.png, art/logo/128/astrolabe-night.png, and each part alone with its own shadow in art/logo/layers/ (the plate,
   the rete, the rule and the pin, at 512 pixels). tools/build.py makes icons/ from them, and tools/make_apps.py the Mac, Windows, Fire
   tablet and iPhone icons (app.json names them).
   Her words (29 November 2026): "please apply my changes and push it everywhere"; then, of the polished gold, "I approve of the previews".

       node tools/logo_art.js            (after python3 -I tools/build.py, from the Clavis repository; uses Playwright's Chromium) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const HERE = path.resolve(__dirname, '..');
function save(out, url) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out.replace(HERE + '/', '')); }
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 400, height: 400 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(HERE, 'clavis.html'), { waitUntil: 'load' });
  await p.waitForFunction(() => window.LV && LV.astro && LV.astro.whole, null, { timeout: 30000 });
  /* the hours are painted in the family's capitals: the renderer starts afresh once they are ready, in the polished gold */
  await p.evaluate(async () => { try { await document.fonts.load('700 12px "Clavis Cinzel"'); } catch (e) {} LV.astro.finish('jewel'); LV.astro.clear(); });
  for (const px of [1024, 128]) for (const dress of ['day', 'night']) {
    const url = await p.evaluate(([px, nt]) => LV.astro.whole(px, nt, 0, -32).toDataURL('image/png'), [px, dress === 'night']);
    save(path.join(HERE, 'art', 'logo', String(px), 'astrolabe-' + dress + '.png'), url);
  }
  /* each part alone at 512 pixels with its own shadow, by day and by night, for the places that stand the logo in depth from pictures,
     as Ingenium's app library does (art/logo/layers/<part>-<dress>.png) */
  for (const dress of ['day', 'night']) {
    const parts = await p.evaluate(nt => {
      function one(lit, cast) { const c = document.createElement('canvas'); c.width = lit.width; c.height = lit.height; const g = c.getContext('2d'); if (cast) g.drawImage(cast, 0, 0); g.drawImage(lit, 0, 0); return c.toDataURL('image/png'); }
      const r = LV.astro.rete(512, nt, 0), k = LV.astro.rule(512, nt, -32), q = LV.astro.pin(512, nt);
      return { plate: one(LV.astro.base(512, nt)), rete: one(r.lit, r.cast), rule: one(k.lit, k.cast), pin: one(q.lit, q.cast) }; }, dress === 'night');
    for (const k of Object.keys(parts)) save(path.join(HERE, 'art', 'logo', 'layers', k + '-' + dress + '.png'), parts[k]);
  }
  if (errs.length) { console.error('page errors: ' + errs.join(' | ')); process.exitCode = 1; }
  await b.close();
})();
