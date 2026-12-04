/* Clavis build 180: no ring round Clavis's logo. Her words (4 December 2026): "Remove the circle around Clavis' logo", with a picture of About,
   where the astrolabe wore a mauve ring and its name in a tip. Both came from the keyboard's focus: About opened with its first key chosen, and
   that key was the logo, which drew the focus outline round itself. Now no logo ever draws a ring: the keyboard's focus lifts it as the
   pointer does (a slight rise and the glow behind it), and About opens with the sheet itself holding the focus, so nothing is chosen.
     node tests/t_seal180.js URL OUT_DIR */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs'); const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8150/clavis.html'; const out = process.argv[3] || 'out_seal180';
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const errs = [];
  for (const dress of ['day', 'night']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await mock.install(ctx, { terms: true });
    await ctx.addInitScript(d => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: d, motion: 'full' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} }, dress);
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(dress + ' page: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push(dress + ' console: ' + m.text().slice(0, 160)); });
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    console.log('\n' + dress.toUpperCase());

    console.log('1. About opens with nothing chosen: no ring, no tip, the logo at rest');
    await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab');   /* the keyboard was the last hand on the page, the case that drew the ring */
    await p.evaluate(() => LV.ui.about()); await p.waitForSelector('.about109 .seal3d'); await p.waitForTimeout(700);
    let s = await p.evaluate(() => { const a = document.activeElement, seal = document.querySelector('.about109 .seal3d'), sh = document.querySelector('.sheet');
      const cs = getComputedStyle(seal), tip = document.getElementById('cv-tip'), sc = getComputedStyle(sh);
      return { onSheet: a === sh, onSeal: a === seal, outline: cs.outlineStyle + ' ' + cs.outlineWidth, sheetOutline: sc.outlineStyle,
        tip: !!(tip && tip.classList.contains('cv-tip-on')), scale: cs.scale }; });
    ok(s.onSheet && !s.onSeal, 'the sheet itself holds the focus, not the logo');
    ok(/^none/.test(s.outline), 'the logo draws no outline (' + s.outline + ')');
    ok(s.sheetOutline === 'none', 'nor does the sheet round itself');
    ok(!s.tip, 'no tip rises over the logo as About opens');
    await p.screenshot({ path: path.join(out, dress + '_1_about_open.png'), clip: { x: 900, y: 0, width: 540, height: 330 } });

    console.log('2. reached with the keyboard, the logo rises (as under the pointer), with no ring');
    let reached = false;
    for (let i = 0; i < 6 && !reached; i++) { await p.keyboard.press('Tab'); reached = await p.evaluate(() => document.activeElement && document.activeElement.matches('.about109 .seal3d')); }
    ok(reached, 'Tab reaches the logo within the sheet');
    await p.waitForTimeout(600);
    s = await p.evaluate(() => { const seal = document.querySelector('.about109 .seal3d'), cs = getComputedStyle(seal), g = getComputedStyle(seal.querySelector('.s3-glow'));
      return { fv: seal.matches(':focus-visible'), outline: cs.outlineStyle + ' ' + cs.outlineWidth, shadow: cs.boxShadow, scale: cs.scale, glow: +g.opacity }; });
    ok(s.fv, 'the logo has the keyboard\'s focus');
    ok(/^none/.test(s.outline) && (s.shadow === 'none' || !s.shadow), 'and still no ring: no outline (' + s.outline + '), no shadow ring (' + s.shadow + ')');
    ok(Math.abs(parseFloat(s.scale) - 1.045) < 0.002, 'it rises a little instead (scale ' + s.scale + ')');
    ok(s.glow > 0.45, 'with the glow behind it (' + s.glow.toFixed(2) + ')');
    await p.screenshot({ path: path.join(out, dress + '_2_logo_by_keyboard.png'), clip: { x: 900, y: 0, width: 540, height: 330 } });
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !!document.querySelector('.sheet .about109')), 'pressing it plays the logo and keeps About open');

    console.log('3. the sheet keeps the keyboard inside it, and gives the focus back when it closes');
    await p.evaluate(() => document.querySelector('.sheet').focus());
    await p.keyboard.press('Shift+Tab');
    ok(await p.evaluate(() => { const a = document.activeElement; return !!a && !!a.closest('.sheet') && a !== document.querySelector('.sheet'); }), 'Shift+Tab from the sheet goes to its last key, inside it');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !document.querySelector('.sheet')), 'Escape closes About');

    console.log('4. every logo: no ring under the keyboard (the top bar\'s, the browser Home\'s)');
    const rings = await p.evaluate(() => { const r = [];
      document.querySelectorAll('.seal3d').forEach(s => { if (!s.offsetParent) return; s.focus({ focusVisible: true }); const cs = getComputedStyle(s);
        r.push((s.id || s.className.split(' ').slice(0, 2).join('.')) + ':' + cs.outlineStyle); s.blur(); });
      return r; });
    ok(rings.length > 0 && rings.every(x => /:none$/.test(x)), 'each logo on the page draws no outline when focused (' + rings.join(', ') + ')');
    await ctx.close();
  }
  ok(errs.length === 0, 'no errors in the page' + (errs.length ? ': ' + errs.slice(0, 3).join(' / ') : ''));
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
