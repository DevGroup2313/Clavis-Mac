// Clavis 198: the Quiet Screen 4.3 (shared/quiet_screen.html, the same file as Ingenium's thoughts/quiet_screen.html), in Clavis.
// By Day a press on the sky sends a flight of birds up: the birds' own small canvas (.qsc-birds) appears and holds drawn pixels,
// and the birds are gulls or egrets (pale, never flat black strokes). By Night a press on the sky sends no birds (a falling star
// answers instead). In each look the screen opens from 🌿 and closes with Esc, and the page raises no error.
//   node tests/t_birds198.js http://127.0.0.1:<port>/clavis.html <out folder>
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const mock = require('./mock');
const [URL0, OUT] = process.argv.slice(2);
if (!URL0 || !OUT) { console.log('usage: node tests/t_birds198.js <clavis.html url> <out folder>'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0; const errors = [];
const ok = (c, m, d) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (d === undefined ? '' : '  ' + JSON.stringify(d).slice(0, 400))); c ? pass++ : fail++; };

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await mock.install(ctx);
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 200)));
  await p.goto(URL0, { waitUntil: 'load' }); await p.waitForSelector('#door', { timeout: 60000 });
  await p.click('#door-open'); await p.waitForSelector('#door', { state: 'detached', timeout: 5000 }).catch(() => {});
  ok(await p.evaluate(() => /Version 4\.3/.test(document.documentElement.innerHTML) && typeof window.QuietScreen === 'object'), 'the page carries the Quiet Screen 4.3');
  for (const look of ['day', 'night']) {
    await p.evaluate(l => { LV.S.dress = l; LV.dress(); }, look);
    await p.goto(URL0 + '#/home', { waitUntil: 'load' }); await p.waitForSelector('#fab-quiet');
    await p.evaluate(l => { LV.S.dress = l; LV.dress(); }, look);
    await p.click('#fab-quiet'); await p.waitForSelector('.qsc-screen:not([hidden])');
    const want = look === 'day' ? '[data-qsc-day="1"]' : '[data-qsc-night="1"]';
    const ready = await p.waitForSelector('.qsc-screen' + want, { timeout: 90000 }).then(() => true, () => false);
    ok(ready, look + ': the Quiet Screen opens from 🌿 in its ' + look + ' look',
      await p.evaluate(() => { const q = document.querySelector('.qsc-screen'); return { day: q.getAttribute('data-qsc-day'), night: q.getAttribute('data-qsc-night') }; }));
    await p.waitForTimeout(2500);
    /* a press on the open sky, high and to the left, away from the words and the keys */
    await p.mouse.click(300, 120);
    let seen = { canvas: false, painted: 0 };
    for (let i = 0; i < 16; i++) {
      await p.waitForTimeout(250);
      const s = await p.evaluate(() => {
        const c = document.querySelector('.qsc-screen .qsc-birds');
        if (!c || c.offsetParent === null || !c.width || !c.height) return { canvas: !!c, painted: 0 };
        let n = 0, light = 0;
        try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
          for (let k = 3; k < d.length; k += 4) if (d[k] > 24) { n++; if (d[k - 3] + d[k - 2] + d[k - 1] > 300) light++; } } catch (e) { return { canvas: true, painted: -1, err: String(e) }; }
        return { canvas: true, painted: n, light, w: c.width, h: c.height };
      });
      if (s.painted > seen.painted) seen = s;
      if (look === 'day' && s.painted > 40) break;
    }
    if (look === 'day') {
      ok(seen.canvas && seen.painted > 40, 'day: a press on the sky sends a flight of birds up, drawn in their own canvas', seen);
      ok(seen.light > seen.painted * 0.3, 'day: the birds are pale (gulls or egrets in the light), not dark strokes', seen);
    } else {
      ok(seen.painted <= 0, 'night: a press on the sky sends no birds (a falling star answers by night)', seen);
    }
    await p.screenshot({ path: path.join(OUT, look + '_quiet.png') });
    await p.keyboard.press('Escape'); await p.waitForSelector('.qsc-screen[hidden]', { state: 'attached', timeout: 8000 }).catch(() => {});
    ok(await p.evaluate(() => { const q = document.querySelector('.qsc-screen'); return !q || q.hidden; }), look + ': Esc closes the Quiet Screen');
  }
  const qe = await p.evaluate(() => window.__qscErr || null);
  ok(errors.length === 0 && !qe, 'no page errors', { errors, qe });
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(String(e && e.stack || e).slice(0, 1500)); process.exit(2); });
