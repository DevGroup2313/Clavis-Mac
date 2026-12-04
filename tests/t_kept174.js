/* Clavis build 174: every setting chosen is read back at the start. Her words (3 December 2026): "Clavis does not seem to remember my display
   settings for the colour themes, they seem to reset on their own, please investigate this issue and fix it at its root."
   A setting is read back at the start only if it is named among the defaults (LV.DEFAULTS). Build 173 named the ground; two more were not
   named: the bell's notices on the desktop (bellDesk) and the browser's "Don't ask again" (defBrowserAsk). This test chooses each, with the
   ground, starts the page again, and checks that each is still chosen.
   node tests/t_kept174.js URL     (the repository served over http, as the other tests: http://127.0.0.1:8151/clavis.html) */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await mock.install(ctx, {});
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  const open = async () => { await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); };
  const now = () => p.evaluate(() => ({ ground: LV.S.ground, bellDesk: LV.S.bellDesk, ask: LV.S.defBrowserAsk }));
  await open();
  const d = await now();
  ok(d.ground === 'tint' && d.bellDesk === false && d.ask === 0, 'at first: the tinted ground, no notices on the desktop, the browser question not set aside (' + JSON.stringify(d) + ')');
  for (const g of ['white', 'tint-white', 'tint']) {
    await p.evaluate(g => { LV.set('ground', g); LV.set('bellDesk', g !== 'tint'); LV.set('defBrowserAsk', g === 'tint' ? 0 : 'no'); }, g);
    await open(); const k = await now();
    ok(k.ground === g, 'Ground and cards "' + g + '" is kept after a new start');
    ok(k.bellDesk === (g !== 'tint'), 'the bell\'s notices on the desktop are kept (' + k.bellDesk + ')');
    ok(k.ask === (g === 'tint' ? 0 : 'no'), 'the browser\'s "Don\'t ask again" is kept (' + k.ask + ')');
  }
  ok(errs.length === 0, 'no errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(pass + ' passed, ' + fail + ' failed'); await b.close(); process.exit(fail ? 1 : 0);
})();
