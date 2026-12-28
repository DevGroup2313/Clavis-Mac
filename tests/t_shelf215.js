/* Clavis build 215: the bookcase on Home keeps its volumes as they were, and by Night no candle's light follows the pointer over
   them. The owner's words (28 December 2026): "I also want you to remove the little lighting effect that follows my clicker when I
   hover over the books on the shelf of the Clavis app. I want that gone", and of the shelf's look: "Clavis's books as they were".
   node tests/t_shelf215.js URL OUT_DIR */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs'); const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8204/clavis.html'; const out = process.argv[3] || 'out_shelf215';
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const errs = [];
  for (const dress of ['day', 'night']) {
    console.log((dress === 'day' ? '1' : '2') + '. the bookcase by ' + (dress === 'day' ? 'Day' : 'Night'));
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await mock.install(ctx);
    await ctx.addInitScript(d => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: d })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} }, dress);
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(dress + ': ' + e.message));
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    await p.evaluate(async () => { for (const q of ['lanterns', 'harbour tides', 'ink recipes']) await LV.hist.add({ kind: 'q', q, mode: 'everyday', tab: 'all' }); LV.emit('history'); });
    await p.waitForTimeout(700);
    const bc = p.locator('.bcase').first(); await bc.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    ok(await p.evaluate(d => document.documentElement.getAttribute('data-dress') === d, dress), 'Clavis is in its ' + dress + ' look');
    ok(await p.evaluate(() => document.querySelectorAll('.bcase .bk .book-spine').length >= 4 && !!document.querySelector('.bcase .bk.cover .book-cover')),
      'the volumes are Carpe Diem\'s own spines and The Library\'s cover, as before');
    ok(await p.evaluate(() => !document.querySelector('.bc-lamp') && !Array.from(document.querySelectorAll('.bcase *')).some(e => /lamp/.test(e.className && e.className.baseVal == null ? e.className : ''))),
      'the bookcase holds no light that follows the pointer');
    const before = await p.evaluate(() => Array.from(document.querySelectorAll('.bcase *')).filter(e => getComputedStyle(e).position === 'absolute').map(e => e.className + '|' + e.getAttribute('style')).join('\n'));
    const r = await bc.boundingBox();
    for (const [fx, fy] of [[0.2, 0.55], [0.5, 0.6], [0.8, 0.55]]) { await p.mouse.move(r.x + r.width * fx, r.y + r.height * fy, { steps: 5 }); await p.waitForTimeout(250); }
    const after = await p.evaluate(() => Array.from(document.querySelectorAll('.bcase *')).filter(e => getComputedStyle(e).position === 'absolute').map(e => e.className + '|' + e.getAttribute('style')).join('\n'));
    ok(before === after, 'moving the pointer over the bookcase moves no light or layer across it');
    const sp = p.locator('.bcase .bk .book-spine').nth(1); const sb = await sp.boundingBox();
    await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2, { steps: 3 }); await p.waitForTimeout(450);
    const lift = await sp.evaluate(e => getComputedStyle(e).transform);
    ok(lift && lift !== 'none', 'a volume under the pointer still lifts, as in Carpe Diem\'s Library (' + lift + ')');
    await p.screenshot({ path: path.join(out, 'shelf215-' + dress + '.png'), clip: await bc.boundingBox() });
    await p.mouse.move(5, 5); await p.waitForTimeout(1200);
    const idle = await p.evaluate(() => { try { return LV.shelf.scene.idle(); } catch (e) { return 'n/a ' + e.message; } });
    ok(idle === true, 'the bookcase\'s scene rests once the pointer has left (' + idle + ')');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
