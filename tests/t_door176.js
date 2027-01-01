/* Clavis build 176: the welcome door beside the astrolabe. Her words (4 December 2026): "I choose this design for the introduction door,
   please commit and push it everywhere" (I, Beside, of three live designs), and then "remove the superfluous ... logo that is on top of
   the Clavis title on the introduction door, it makes no sense there". The astrolabe itself is the logo: Home's own astrolabe stands
   beside the words (above them on a phone), with no second, smaller seal over the name, under Home's rule for light on the device; the
   door opens onto Home, whose astrolabe turns once round. The people and searches here are invented.
   node tests/t_door176.js URL OUT_DIR */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs'); const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8150/clavis.html'; const out = process.argv[3] || 'out_door176';
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const errs = [];
  const open = async (opts, settings) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opts || {})); await mock.install(ctx);
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
      Object.assign({ door: true, lang: 'en', dress: 'day' }, settings || {}));
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('page: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    await p.waitForSelector('#door .door-card'); await p.waitForTimeout(700); return { ctx, p };
  };
  const scene = p => p.evaluate(() => LV.homeScene());
  const nudge = async (p, x, y) => { await p.mouse.move(x || 400, y || 420); await p.waitForTimeout(80); await p.mouse.move((x || 400) + 6, (y || 420) + 4); await p.waitForTimeout(140); };
  const rect = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, s);

  console.log('1. the astrolabe, the logo, beside the words, and no second logo over the name');
  let { ctx, p } = await open({ deviceScaleFactor: 2 });
  const name = await rect(p, '#door-title'), inst = await rect(p, '#door .door-art .inst'), words = await rect(p, '#door .door-words');
  ok(await p.evaluate(() => !document.querySelector('#door .seal-big') && !document.querySelector('#door .seal3d') && document.querySelectorAll('#door .door-art .inst').length === 1),
    'one logo on the door: the astrolabe, with no smaller seal over the name');
  ok(!!name && !!words && Math.abs(name.y - words.y) < 4, 'the name is the first thing in the words (' + (name && Math.round(name.y)) + ', ' + (words && Math.round(words.y)) + ')');
  ok(!!inst && !!words && inst.r < words.x && inst.w > 300, 'Clavis\'s astrolabe stands at the left, beside the words (' + (inst && Math.round(inst.w)) + 'px)');
  ok(await p.evaluate(() => { const i = document.querySelector('#door .door-art .inst'); return i.getAttribute('role') === 'button' && i.tabIndex === 0 && /astrolabe/.test(i.getAttribute('aria-label') || ''); }),
    'the astrolabe is a key of its own, named for a screen reader and reached by Tab');
  ok(await p.evaluate(() => [...document.querySelectorAll('#door .door-art canvas')].filter(c => c.width > 8).length >= 5), 'the astrolabe is painted, its parts in layers');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#door .door-plate')).display === 'none'), 'the engraved plate behind the door gives way to the astrolabe\'s own engraving');
  ok(await p.evaluate(() => { const t = document.getElementById('door-tour'); return !!t && t.classList.contains('key') && !document.querySelector('#door .door-tour a'); }), 'the guided tour is a raised key, not a flat link');
  ok(await p.evaluate(() => document.querySelectorAll('#door .door-lines .dl').length === 3 && [...document.querySelectorAll('#door .door-lines .dl')].every(d => getComputedStyle(d).flexDirection === 'row')),
    'the three cards stand as three rows');
  const keys = await p.evaluate(() => ['#door-open', '#door-browse'].map(s => Math.round(document.querySelector(s).getBoundingClientRect().height)));
  ok(Math.abs(keys[0] - keys[1]) <= 1, 'the two keys stand at one height (' + keys.join(', ') + ')');
  ok(await p.evaluate(() => { const d = document.getElementById('door'); return d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth + 1; }), 'the whole door stands in view at 1440 by 900');
  await p.screenshot({ path: path.join(out, 'door176_day.png') });

  console.log('2. light on the device');
  await nudge(p);
  let s = await scene(p);
  ok(s.running && s.scene === 'door' && s.covered, 'touched, the door\'s astrolabe is the one scene that moves; Home waits behind the door (' + JSON.stringify(s) + ')');
  const f0 = s.frames, t0 = Date.now();
  for (let i = 0; i < 12; i++) { await p.mouse.move(380 + i * 9, 400 + (i % 2) * 8); await p.waitForTimeout(170); }
  const fps = ((await scene(p)).frames - f0) / ((Date.now() - t0) / 1000);
  ok(fps <= 31 && fps >= 8, 'at most 30 frames a second (' + fps.toFixed(1) + ')');
  const ratio = await p.evaluate(() => [...document.querySelectorAll('#door .door-art canvas')].filter(c => c.offsetWidth).map(c => c.width / c.offsetWidth));
  ok(ratio.length > 0 && ratio.every(r => r <= 1.26), 'painted at a pixel ratio of 1.25 at most, on a screen of 2');
  const one = await p.evaluate(() => ({ live: document.documentElement.classList.contains('cv-hero-live'),
    running: document.getAnimations().filter(a => a.playState === 'running' && /cvSway/.test(a.animationName || '')).length }));
  ok(one.live && one.running === 0, 'one scene at a time: while the astrolabe moves, nothing else sways (' + JSON.stringify(one) + ')');
  await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(150);
  ok(!(await scene(p)).running, 'left for another window, it stops at once');
  await p.evaluate(() => window.dispatchEvent(new Event('focus'))); await nudge(p);
  ok((await scene(p)).running, 'back in Clavis, it moves again');
  await p.evaluate(() => LV.set('motion', 'still')); await p.waitForTimeout(120); await nudge(p);
  ok(!(await scene(p)).running, 'with Motion set to Still, nothing runs, even under the pointer');
  await p.evaluate(() => LV.set('motion', 'auto')); await nudge(p);
  ok((await scene(p)).running, 'and with Motion back, it moves when touched');

  console.log('3. pressed, by night, in another language');
  await p.click('#door .door-art .inst'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => { const r = document.querySelector('#door .ax-rete'); return !!r && r.style.transform && r.style.transform !== 'none'; }), 'pressed, the astrolabe turns its rete');
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-dress') === 'night' && !!document.querySelector('#door .door-art .inst')), 'by night the door keeps its astrolabe, painted again');
  await p.screenshot({ path: path.join(out, 'door176_night.png') });
  await p.evaluate(() => LV.set('dress', 'day')); await p.waitForTimeout(300);
  // build 224: the door's language is one flag key that opens the language list (src/langlist.js)
  await p.click('#door-lang'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(200);
  await p.click('#cvLangPop .cv-lp-row[data-lang="fr"]'); await p.waitForTimeout(1100);
  ok(await p.evaluate(() => /Ouvrir le moteur de recherche/.test(document.getElementById('door').innerText) && !document.querySelector('#door .seal-big') && !!document.querySelector('#door .door-art .inst canvas')
    && /astrolabe de Clavis/.test(document.querySelector('#door .door-art .inst').getAttribute('aria-label') || '')),
    'in French the door is drawn again, with its astrolabe named in French and no second logo');
  await nudge(p); s = await scene(p);
  ok(s.running && s.scene === 'door', 'and the new door\'s astrolabe is the one that moves (' + s.scene + ')');
  await p.click('#door-lang'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(200);
  await p.click('#cvLangPop .cv-lp-row[data-lang="en"]'); await p.waitForTimeout(1100);

  console.log('4. the door opens onto Home, whose astrolabe turns once round');
  await p.click('#door-open'); await p.waitForSelector('#door', { state: 'detached', timeout: 3000 }).catch(() => {});
  ok(!(await p.$('#door')) && !!(await p.$('.h175 #q')), 'Open the search engine closes the door onto Home');
  await p.waitForTimeout(250); s = await scene(p);
  ok(s.running && s.scene === 'astro' && !s.covered, 'Home\'s own astrolabe is the scene now, and it moves (' + JSON.stringify(s) + ')');
  ok(await p.evaluate(() => { const r = document.querySelector('.h175 .ax-rete'); return !!r && r.style.transform && r.style.transform !== 'none'; }), 'it turns once round as the door opens');
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id === 'q'), 'the search box is ready for words');
  await ctx.close();

  console.log('5. shorter windows: the whole door in view');
  for (const [w, h] of [[1366, 768], [1280, 720], [1024, 768], [1180, 820]]) {
    ({ ctx, p } = await open({ viewport: { width: w, height: h } }));
    const fit = await p.evaluate(() => { const d = document.getElementById('door'), a = document.querySelector('#door .door-art .inst').getBoundingClientRect(), n = document.getElementById('door-title').getBoundingClientRect();
      return { fits: d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth + 1, beside: a.right < n.left, astro: Math.round(a.width), seal: !!document.querySelector('#door .seal-big') }; });
    ok(fit.fits && fit.beside && fit.astro >= 200 && !fit.seal, w + ' by ' + h + ': all in view, the astrolabe beside the name (' + JSON.stringify(fit) + ')');
    await ctx.close();
  }

  console.log('6. a phone: the astrolabe above the words');
  ({ ctx, p } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }));
  const ph = await p.evaluate(() => { const d = document.getElementById('door'), a = document.querySelector('#door .door-art .inst').getBoundingClientRect(), n = document.getElementById('door-title').getBoundingClientRect();
    return { art: getComputedStyle(document.querySelector('#door .door-art')).display, above: a.bottom <= n.top + 2, centred: Math.abs((a.left + a.right) / 2 - 195) < 3, astro: Math.round(a.width),
      wide: d.scrollWidth <= d.clientWidth + 1, page: document.documentElement.scrollWidth <= 391, seal: !!document.querySelector('#door .seal-big'),
      plate: getComputedStyle(document.querySelector('#door .door-plate')).display, keys: ['#door-open', '#door-browse'].map(k => Math.round(document.querySelector(k).getBoundingClientRect().height)) }; });
  ok(ph.art !== 'none' && ph.above && ph.centred && ph.astro >= 180 && !ph.seal, 'the astrolabe stands above the name, centred, and no second logo (' + JSON.stringify(ph) + ')');
  ok(ph.wide && ph.page, 'nothing wider than the screen: the astrolabe\'s rings stop at its edges');
  ok(ph.plate === 'none', 'the astrolabe\'s own engraving stands behind the words, in place of the plate');
  ok(Math.abs(ph.keys[0] - ph.keys[1]) <= 1, 'the two keys stand at one height (' + ph.keys.join(', ') + ')');
  await p.screenshot({ path: path.join(out, 'door176_phone.png') });
  await p.tap('#door .door-art .inst'); await p.waitForTimeout(400); s = await scene(p);
  ok(s.running && s.scene === 'door', 'touched, the astrolabe moves (' + JSON.stringify(s) + ')');
  ok(s.after === 12000, 'on a touch screen, it rests 12 seconds after the last touch');
  await ctx.close();

  ok(errs.length === 0, 'no errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
