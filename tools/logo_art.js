/* CLAVIS · THE LOGO'S PICTURES (build 110). Draws Clavis's logo, the astrolabe (src/seal_options.js, the layers the app itself stands in
   depth), laid flat and on nothing, by day and by night, at 1024 and 128 pixels, for the app icons, the browser tab and the home screen:
   art/logo/1024/astrolabe-day.png, art/logo/1024/astrolabe-night.png, art/logo/128/astrolabe-day.png, art/logo/128/astrolabe-night.png, and each layer alone in art/logo/layers/.
   tools/build.py makes icons/ from them, and tools/make_apps.py the Mac, Windows, Fire tablet and iPhone icons (app.json names them).

       node tools/logo_art.js            (after python3 -I tools/build.py, from the Clavis repository; uses Playwright's Chromium) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const HERE = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch();
  for (const px of [1024, 128]) for (const dress of ['day', 'night']) {
    const p = await b.newPage({ viewport: { width: px + 40, height: px + 40 }, deviceScaleFactor: 1 });
    await p.goto('file://' + path.join(HERE, 'clavis.html'), { waitUntil: 'load' });
    await p.waitForFunction(() => window.LV && LV.sealOpts && LV.sealOpts.instrument);
    await p.evaluate(([px, dress]) => {
      document.documentElement.setAttribute('data-dress', dress); document.documentElement.setAttribute('data-motion', 'still');
      document.body.innerHTML = ''; document.body.style.background = 'transparent'; document.documentElement.style.background = 'transparent';
      const box = document.createElement('div'); box.id = 'logo'; box.className = 'seal3d sopt sopt-free';
      box.style.cssText = 'position:absolute;left:20px;top:20px;width:' + px + 'px;height:' + px + 'px;--dz:0';
      LV.sealOpts.instrument.layers('lg_').forEach(L => { const s = document.createElement('span'); s.className = 'so-l ' + L.cls; s.style.setProperty('--z', 0);
        s.style.cssText += ';position:absolute;inset:0;transform:none'; s.innerHTML = '<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' + L.svg + '</svg>'; box.appendChild(s); });
      document.body.appendChild(box);
    }, [px, dress]);
    await p.waitForTimeout(400);
    const dir = path.join(HERE, 'art', 'logo', String(px)); fs.mkdirSync(dir, { recursive: true });
    const out = path.join(dir, 'astrolabe-' + dress + '.png');
    await (await p.$('#logo')).screenshot({ path: out, omitBackground: true });
    console.log(out.replace(HERE + '/', ''));
    await p.close();
  }
  /* each layer alone at 512 pixels (the throne and the dial, the rete, the key laid across as the rule, the pin), by day and by night,
     for the places that stand the logo in depth from pictures, as Ingenium's app library does (art/logo/layers/<part>-<dress>.png) */
  for (const dress of ['day', 'night']) {
    const p = await b.newPage({ viewport: { width: 560, height: 560 }, deviceScaleFactor: 1 });
    await p.goto('file://' + path.join(HERE, 'clavis.html'), { waitUntil: 'load' });
    await p.waitForFunction(() => window.LV && LV.sealOpts && LV.sealOpts.instrument);
    const parts = await p.evaluate(dress => { document.documentElement.setAttribute('data-dress', dress); document.body.innerHTML = '';
      document.body.style.background = 'transparent'; document.documentElement.style.background = 'transparent';
      return LV.sealOpts.instrument.layers('lg_').map(L => L.cls.replace('so-', '')); }, dress);
    const dir = path.join(HERE, 'art', 'logo', 'layers'); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < parts.length; i++) {
      await p.evaluate(([i, dress]) => { document.body.innerHTML = ''; const L = LV.sealOpts.instrument.layers('lg_')[i];
        const box = document.createElement('div'); box.id = 'logo'; box.className = 'seal3d sopt sopt-free'; box.style.cssText = 'position:absolute;left:20px;top:20px;width:512px;height:512px';
        const s = document.createElement('span'); s.className = 'so-l ' + L.cls; s.style.cssText = 'position:absolute;inset:0;transform:none';
        s.innerHTML = '<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' + L.svg + '</svg>'; box.appendChild(s); document.body.appendChild(box); }, [i, dress]);
      await p.waitForTimeout(150);
      const out = path.join(dir, parts[i] + '-' + dress + '.png');
      await (await p.$('#logo')).screenshot({ path: out, omitBackground: true }); console.log(out.replace(HERE + '/', ''));
    }
    await p.close();
  }
  await b.close();
})();
