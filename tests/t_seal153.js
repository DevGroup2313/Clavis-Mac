/* Clavis build 153: the astrolabe in polished gold. Her words (29 November 2026): "I just want the astrolabe to shine and look like real
   shinning gold and look sleek and shinny a little bit like real jewerly instead of looking matte and flat ... please apply my changes and push
   it everywhere"; torn between the polished gold and the satin gilt, then "I approve of the previews". The logo is painted by src/astro3d.js
   (its parts as pictures, src/seal_options.js); the satin gilt is a second choice in Display.   node tests/t_seal153.js URL */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
/* the colour of a painted part: its opaque pixels' mean hue, saturation and value, and a short fingerprint of the picture */
const LOOK = (sel) => { const c = document.querySelector(sel); if (!c || !c.width) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let n = 0, H = 0, Sa = 0, V = 0, h = 0;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let hu = 0; if (mx > mn) { if (mx === r) hu = ((g - b) / (mx - mn)) / 6; else if (mx === g) hu = (2 + (b - r) / (mx - mn)) / 6; else hu = (4 + (r - g) / (mx - mn)) / 6; if (hu < 0) hu += 1; }
    if (mx - mn > .12) { H += hu; Sa += (mx - mn) / mx; n++; } V += mx; h = (h * 31 + d[i] + d[i + 1] * 7 + d[i + 2] * 13) >>> 0; }
  return { hue: n ? H / n : 0, sat: n ? Sa / n : 0, coloured: n, val: V, print: h }; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 820 }, deviceScaleFactor: 2, colorScheme: 'light' });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
  await p.waitForSelector('#bar-seal.sopt-painted', { timeout: 20000 }); await p.waitForTimeout(3200);
  console.log('1. the logo is painted in polished gold');
  const v = await p.evaluate(() => { const w = document.getElementById('bar-seal'); return { canv: w.querySelectorAll('canvas.ax-l').length, svg: w.querySelectorAll('svg').length, gold: w.getAttribute('data-gold'), def: LV.S.gold }; });
  ok(v.canv === 8 && v.svg === 0, 'eight painted layers (the base, each moving part with its shadow, the glint), no drawing left (' + v.canv + ', ' + v.svg + ')');
  ok(v.gold === 'jewel' && v.def === 'polished', 'the polished gold is the logo (' + v.gold + ', ' + v.def + ')');
  const day = await p.evaluate(LOOK, '#bar-seal canvas.ax-base');
  ok(day && day.hue > .06 && day.hue < .16 && day.sat > .35, 'its metal is gold: hue ' + (day && day.hue.toFixed(3)) + ', saturation ' + (day && day.sat.toFixed(2)));
  const rete = await p.evaluate(LOOK, '#bar-seal canvas.ax-rete');
  ok(rete && rete.coloured > 200 && rete.hue > .06 && rete.hue < .16, 'the rete is gold too (' + (rete && rete.coloured) + ' gold pixels)');
  console.log('2. by Night it is painted again for the night');
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(500);
  const nk = await p.evaluate(() => document.getElementById('bar-seal').__axKey);
  const night = await p.evaluate(LOOK, '#bar-seal canvas.ax-base');
  ok(/^\d+:1:/.test(nk) && night && night.print !== day.print, 'Night: its own picture (' + nk + ')');
  ok(night && night.hue > .06 && night.hue < .16, 'still gold by night (hue ' + (night && night.hue.toFixed(3)) + ')');
  await p.evaluate(() => LV.set('dress', 'day')); await p.waitForTimeout(500);
  ok(/^\d+:0:/.test(await p.evaluate(() => document.getElementById('bar-seal').__axKey)), 'and Day again');
  console.log('3. Display: the polished gold alone (build 162: the satin gilt gone at her word)');
  await p.evaluate(() => LV.ui.settings()); await p.waitForTimeout(500); await p.fill('.findset', 'gold'); await p.waitForTimeout(400);
  const seg = await p.evaluate(() => [...document.querySelectorAll('.seg')].map(s => s.textContent).filter(t => /Polished/.test(t) && /Satin gilt/.test(t)).length);
  ok(seg === 0 && await p.evaluate(() => LV.S.gold === 'polished'), 'build 162: Display offers no Gold choice; the gold is the polished one');
  await p.fill('.findset', 'logo'); await p.waitForTimeout(400);
  const logoText = await p.evaluate(() => document.querySelector('.sheet').textContent);
  ok(!/Catalogue cabinet|Meuble à fiches|Kabinè katalòg/.test(logoText) && !/Satin gilt/.test(logoText), 'build 154: no second logo is offered, the astrolabe alone (build 162: and no second gold)');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(() => LV.set('gold', 'satin')); await p.waitForTimeout(500);
  const sat = await p.evaluate(LOOK, '#bar-seal canvas.ax-base');
  ok(await p.evaluate(() => document.getElementById('bar-seal').getAttribute('data-gold')) === 'satin' && sat && sat.print !== day.print, 'Satin gilt: painted again in the softer gilding');
  await p.evaluate(() => LV.set('gold', 'polished')); await p.waitForTimeout(500);
  ok((await p.evaluate(LOOK, '#bar-seal canvas.ax-base')).print === day.print, 'Polished: the very same picture as before');
  console.log('4. under the pointer the light passes across the gold; at rest nothing glints');
  await p.waitForTimeout(2600);   /* the glint's frames are painted while the page is quiet, after each new pose, dress or gold */
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#bar-seal .ax-glint')).opacity) === '0', 'at rest, no glint');
  const box = await (await p.$('#bar-seal')).boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(120);
  ok(await p.evaluate(() => document.querySelector('#bar-seal .ax-glint').classList.contains('on')), 'the pointer over it: the glint passes');
  await p.waitForTimeout(900);
  ok(await p.evaluate(() => !document.querySelector('#bar-seal .ax-glint').classList.contains('on')), 'and goes');
  console.log('5. pressed, the instrument plays its own flourishes and its key rests on the hour');
  await p.evaluate(() => { document.getElementById('bar-seal').__noDoor = 1; });
  const seen = [], before = await p.evaluate(LOOK, '#bar-seal canvas.ax-rete');
  for (let i = 0; i < 6; i++) {
    await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(40);
    seen.push(await p.evaluate(() => document.getElementById('bar-seal').getAttribute('data-flourish')));
    await p.waitForTimeout(2500); if (await p.$('#door')) { await p.keyboard.press('Escape'); await p.waitForSelector('#door', { state: 'detached', timeout: 3000 }).catch(() => {}); }
  }
  ok(seen.every(n => ['swing', 'spin', 'quarter', 'lift', 'pulse', 'wobble', 'grand'].includes(n)), 'only the instrument\'s own: ' + seen.join(', '));
  ok(!seen.some(n => ['twirl', 'hop', 'beat'].includes(n)), 'never turned upside down, squashed or beating');
  const st = await p.evaluate(() => { const w = document.getElementById('bar-seal'), n = new Date(), a = (((n.getHours() % 12) + n.getMinutes() / 60) * 30) % 360;
    return { d: Math.abs((((w.__rule - a) % 360) + 540) % 360 - 180), rete: w.__rete, ghosts: w.querySelectorAll('.ax-ghost').length, moving: w.getAnimations({ subtree: true }).filter(x => x.playState === 'running' && x.effect && x.effect.target && x.effect.target.tagName === 'CANVAS' && !x.effect.target.classList.contains('ax-glint')).length /* build 156: the glint may pass while the pointer rests on the logo; only the moving parts count */ }; });
  ok(st.d < 1, 'the key rests on the present hour (' + st.d.toFixed(2) + '° off)');
  ok(st.ghosts === 0 && st.moving === 0, 'every turned part painted again where it rests, nothing left turning (' + st.ghosts + ', ' + st.moving + ')');
  if (seen.includes('quarter') || seen.includes('spin') || seen.includes('grand')) {
    const after = await p.evaluate(LOOK, '#bar-seal canvas.ax-rete'), r = await p.evaluate(() => document.getElementById('bar-seal').__rete);
    ok(r % 90 === 0 && (r === 0 ? after.print === before.print : after.print !== before.print), 'the rete painted at its new quarter (' + r + '°)');
  } else ok(true, 'no turn of the rete in these presses');
  console.log('6. Motion Still: nothing moves');
  await p.evaluate(() => LV.set('motion', 'still')); await p.waitForTimeout(300);
  const k0 = await p.evaluate(() => document.getElementById('bar-seal').__axKey);
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await p.waitForSelector('#door', { timeout: 2500 }).catch(() => {}); if (await p.$('#door')) { await p.keyboard.press('Escape'); await p.waitForSelector('#door', { state: 'detached', timeout: 3000 }).catch(() => {}); }
  ok(await p.evaluate((k0) => { const w = document.getElementById('bar-seal'); return w.__axKey === k0 && !w.getAttribute('data-flourish') && getComputedStyle(w.querySelector('.s3-idle')).animationName === 'none'; }, k0), 'pressed in Still, no flourish and no sway');
  await p.evaluate(() => LV.set('motion', 'full'));
  console.log('7. the icons are the polished gold astrolabe');
  const ic = await p.evaluate(async () => { const out = {}; for (const f of ['icons/seal-512.png', 'icons/seal-32.png', 'icons/apple-touch-icon.png']) {
      const im = new Image(); im.src = f + '?t=' + Date.now(); try { await im.decode(); } catch (e) { out[f] = null; continue; }
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.className = 'icprobe'; c.id = 'icp'; c.getContext('2d').drawImage(im, 0, 0); document.body.appendChild(c);
      out[f] = { w: c.width, corner: c.getContext('2d').getImageData(0, 0, 1, 1).data[3] }; c.remove(); } return out; });
  ok(ic['icons/seal-512.png'] && ic['icons/seal-512.png'].w === 512 && ic['icons/seal-512.png'].corner === 0, 'the 512 icon stands on nothing');
  ok(ic['icons/apple-touch-icon.png'] && ic['icons/apple-touch-icon.png'].corner === 255, 'the home screen icon fills its square, on the limb\'s gold');
  const icol = await p.evaluate(async () => { const im = new Image(); im.src = 'icons/seal-512.png?t=' + Date.now(); await im.decode(); const c = document.createElement('canvas'); c.id = 'icp2'; c.width = 512; c.height = 512; c.getContext('2d').drawImage(im, 0, 0); document.body.appendChild(c); return 1; });
  const g = await p.evaluate(LOOK, '#icp2'); await p.evaluate(() => document.getElementById('icp2').remove());
  ok(g && g.hue > .06 && g.hue < .16 && g.sat > .35, 'its metal is the same gold (hue ' + (g && g.hue.toFixed(3)) + ')');
  ok(errs.length === 0, 'no page error (' + errs.join(' | ') + ')');
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
