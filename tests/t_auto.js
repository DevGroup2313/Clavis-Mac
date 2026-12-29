/* Clavis build 126: Auto follows the device. Her words (27 November 2026): "Clavis' auto theme mode is broken, it does not turn the app to
   night mode on auto when my laptop is on night mode, instead it gives it that tan day mode look again".
   node tests/t_auto.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
async function open(b, scheme, init) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: scheme });
  await mock.install(ctx);
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw');
  await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p.waitForTimeout(400);
  return { ctx, p, errs };
}
const dress = p => p.evaluate(() => document.documentElement.getAttribute('data-dress'));
(async () => {
  const b = await chromium.launch();
  // 1. a dark device, Auto: night, from the first paint (the loading page and the door too)
  let { ctx, p, errs } = await open(b, 'dark');
  ok(await dress(p) === 'night', 'Auto with the device dark: night');
  ok(await p.evaluate(() => document.getElementById('cv-boot') ? document.getElementById('cv-boot').classList.contains('cb-night') : true), 'the loading page wore night');
  await p.screenshot({ path: out + '/auto_dark.png' });
  // build 134, her words: "Why are there TWO auto buttons on the Introduction door ... I also want the black "auto" button removed as well. I
  // want the original button to stay and for you to actually fix it": three keys, Day, the original ◖ (Auto, chosen) and Night
  const keys = await p.evaluate(() => [...document.querySelectorAll('#door .dress3 .key')].map(k => (k.getAttribute('aria-pressed') === 'true' ? '*' : '') + k.textContent));
  ok(keys.join(' ') === '☀ *◖ ☾', 'the door has its three keys: Day, the original ◖ as Auto (chosen) and Night, and no Auto word key (' + keys.join(' ') + ')');
  await ctx.close();
  // build 134: Dusk (the tan dress) is gone: a copy that kept it opens on Auto, by the device (here dark: night), and never wears dusk
  ({ ctx, p, errs } = await open(b, 'dark', () => { try { localStorage.setItem('clavis_settings', JSON.stringify({ dress: 'dusk', door: false })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} }));
  ok(await dress(p) === 'night' && await p.evaluate(() => LV.S.dress) === 'auto' && !(await p.evaluate(() => /dusk/.test(document.documentElement.getAttribute('data-dress')))), 'a kept Dusk opens on Auto (night on a dark device), never tan');
  ok(await p.evaluate(() => !document.querySelector('[data-v="dusk"]')), 'no key anywhere offers Dusk');
  await ctx.close();
  // 2. a light device: day
  ({ ctx, p, errs } = await open(b, 'light'));
  ok(await dress(p) === 'day', 'Auto with the device light: day');
  await ctx.close();
  // 3. inside the app, the app says light but the web view says dark (a Mac whose stored setting stayed behind): night wins
  ({ ctx, p, errs } = await open(b, 'dark', () => { localStorage.setItem('clavis_sysdark', '0');
    window.pywebview = { api: { system_dark: () => Promise.resolve(false) } }; }));
  ok(await dress(p) === 'night', 'the app saying light does not overrule a dark web view');
  await ctx.close();
  // 4. the Mac app now gives no answer: an answer kept from an older build is let go
  ({ ctx, p, errs } = await open(b, 'light', () => { localStorage.setItem('clavis_sysdark', '1');
    window.pywebview = { api: { system_dark: () => Promise.resolve(null) } }; }));
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => localStorage.getItem('clavis_sysdark')) === null, 'a kept answer is let go when the app gives none');
  ok(await dress(p) === 'day', 'and the page then follows the web view (light): day');
  await ctx.close();
  // 5. Windows dark (the app says dark) while the web view says light: night
  ({ ctx, p, errs } = await open(b, 'light', () => { window.pywebview = { api: { system_dark: () => Promise.resolve(true) } }; }));
  await p.waitForTimeout(300);
  ok(await dress(p) === 'night', 'the app saying dark (Windows) turns Auto to night');
  await ctx.close();
  // 6. the side key keeps Auto: it holds for now, and lets go when the device turns
  ({ ctx, p, errs } = await open(b, 'light', () => { localStorage.setItem('clavis_settings', JSON.stringify({ door: false })); }));
  await p.click('#fab-dress');
  await p.waitForTimeout(200);
  let st = await p.evaluate(() => ({ d: document.documentElement.getAttribute('data-dress'), s: LV.S.dress, h: LV.S.dressHold }));
  ok(st.d === 'night' && st.h === 1, 'the side key turns it to night for now (held: ' + JSON.stringify(st) + ')');
  await p.emulateMedia({ colorScheme: 'dark' });
  await p.waitForTimeout(300);
  await p.emulateMedia({ colorScheme: 'light' });
  await p.waitForTimeout(300);
  st = await p.evaluate(() => ({ d: document.documentElement.getAttribute('data-dress'), s: LV.S.dress, h: LV.S.dressHold }));
  ok(st.s === 'auto' && st.h === 0 && st.d === 'day', 'when the device turns, Auto follows it again (' + JSON.stringify(st) + ')');
  // a dress chosen in Display is kept as chosen
  await p.evaluate(() => LV.set('dress', 'night'));
  ok(await p.evaluate(() => LV.S.dress === 'night' && LV.S.dressHold === 0), 'a dress chosen by name is kept, with no hold');
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();
  /* 7. build 173 (her words, 3 December 2026: Clavis "does not remember" her display choices): the side key's day or night holds from one
     visit to the next, until the device itself turns; it gave way at every opening before */
  ({ ctx, p, errs } = await open(b, 'light', () => { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, dress: 'night', dressHold: 1, dressHoldDark: 0 })); }));
  ok(await dress(p) === 'night' && await p.evaluate(() => LV.S.dress === 'night' && LV.S.dressHold === 1), 'a hold from the last visit stays when the device has not turned since');
  await ctx.close();
  ({ ctx, p, errs } = await open(b, 'dark', () => { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, dress: 'day', dressHold: 1, dressHoldDark: 0 })); }));
  ok(await dress(p) === 'night' && await p.evaluate(() => LV.S.dress) === 'auto', 'a hold set while the device was light gives way to Auto once the device has turned dark');
  await ctx.close();
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
