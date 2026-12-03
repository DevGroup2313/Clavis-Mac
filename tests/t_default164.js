/* Clavis build 164: Clavis as the computer's browser (build 169: asked in a popup of its own). Her words (30 November 2026): "I want Clavis to eventually replace Safari, DuckDuckGo
   and Chrome as my default browser ... I want my devices to recognise it and ask me if I want to make Clavis my main web browser".
   node tests/t_default164.js URL   (invented pages only; the app's bridge is played by the test) */
const { chromium } = require('playwright'); const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
let pass = 0, fail = 0; function ok(c, m, x) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); } }
const BRIDGE = () => { let next = 1; window.__asked = []; window.__isDefault = false; const r = (v) => () => Promise.resolve(v);
  window.pywebview = { api: { browse: r(true), open_url: r(true), write_clipboard: r(true), read_clipboard: r(''), system_dark: r(null), app_info: r({ app: 'Clavis', build: '164', shell: 'desktop' }),
    tabs_hello: r({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0, features: { icons: true, dark: true, float: true } }), tabs_open: (u) => { window.__opened = (window.__opened || []).concat([u]); return Promise.resolve(next++); },
    tabs_close: r(true), tabs_show: r(true), tabs_go: r(true), tabs_load: r(true), tabs_layout: r(true), tabs_lower: r(true), tabs_window: r(true), tabs_theme: r(true), tabs_clear: r({ ok: true }),
    tabs_find: r({ count: 0 }), tabs_print: r(true), tabs_zoom: r(null), tabs_solid: r(true), tabs_downloads_folder: r(true),
    default_browser: (make) => { window.__asked.push(!!make); return Promise.resolve({ ok: true, platform: 'mac', is: window.__isDefault, asked: !!make }); } } }; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }); await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: true, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  await ctx.addInitScript(BRIDGE); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + '?nosw', { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 }); await p.waitForSelector('#door-browse'); await p.waitForTimeout(1000);
  console.log('1. a link the computer hands Clavis opens in a new tab');
  await p.evaluate(() => LV.tabs.handed('https://example.org/an-invented-page'));
  await p.waitForTimeout(600);
  ok(await p.evaluate(() => (window.__opened || []).some(u => /an-invented-page/.test(u))), 'the link opened in a tab of its own');
  ok(await p.evaluate(() => LV.tabs.handed('javascript:alert(1)') === false), 'a link that is not a web address is refused');
  /* build 173 (her words, 3 December 2026): opened to open something, Clavis goes straight to its browser, with no door first */
  ok(await p.evaluate(() => !document.getElementById('door') && LV.straightIn === true), 'build 173: a link handed to Clavis shuts the door at once');
  console.log('2. build 169: the question is a popup of its own, never a card on Home');
  await p.evaluate(() => LV.tabs.home()); await p.waitForTimeout(900);
  ok(await p.evaluate(() => !document.querySelector('#cv-newtab .nh-def') && !!document.querySelector('#cv-newtab .nh-hall')), 'build 169: the browser\'s Home carries no card for it, only its calm hall');
  await p.evaluate(() => { if (!document.getElementById('cv-ask')) LV.tabs.firstAsk(); }); await p.waitForTimeout(1200);
  const pop = await p.evaluate(() => { const x = document.getElementById('cv-ask'); return x ? { keys: [...x.querySelectorAll('button')].map(b => (b.getAttribute('aria-label') || b.textContent).trim()), veil: !!document.querySelector('.veil'), shown: x.classList.contains('in') } : null; });
  ok(pop && pop.shown && pop.keys.some(k => /Make Clavis my default browser/.test(k)) && pop.keys.some(k => /Remind me later/.test(k)) && pop.keys.some(k => /ask again/.test(k)) && pop.keys.some(k => /^Close$/.test(k)) && !pop.veil,
    'build 169: a popup: Make Clavis my default browser (build 170), Remind me later, Don’t ask again and its ×, with no veil over the page', pop);
  await p.click('#cv-ask-yes'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.__asked.indexOf(true) >= 0), 'pressed, the computer is asked to make Clavis its browser');
  ok(await p.evaluate(() => /confirm/.test((document.querySelector('#cv-ask .cv-ask-said') || {}).textContent || '')), 'and she is told the Mac asks her to confirm');
  await p.waitForTimeout(3000);
  ok(await p.evaluate(() => !document.getElementById('cv-ask') && LV.S.defBrowserAsk === 'no'), 'the popup goes once the device has been asked');
  await p.evaluate(() => { LV.S.defBrowserAsk = ''; LV.tabs.askPop({ platform: 'mac' }); }); await p.waitForTimeout(500);
  await p.click('#cv-ask-later'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !document.getElementById('cv-ask') && typeof LV.S.defBrowserAsk === 'number' && LV.S.defBrowserAsk > Date.now() + 2.9 * 864e5), 'Remind me later: the popup goes, and the question rests for three days');
  ok(await p.evaluate(() => LV.tabs.askWait()), 'and while it rests nothing asks');
  await p.evaluate(() => { LV.S.defBrowserAsk = ''; LV.tabs.askPop({ platform: 'mac' }); }); await p.waitForTimeout(500);
  await p.click('#cv-ask .cv-ask-x'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !document.getElementById('cv-ask') && LV.S.defBrowserAsk === ''), 'its × closes it for now: it asks again when the app next opens');
  await p.evaluate(() => { LV.tabs.askPop({ platform: 'mac' }); }); await p.waitForTimeout(400);
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !document.getElementById('cv-ask')), 'Esc closes it too');
  await p.evaluate(() => { LV.tabs.askPop({ platform: 'mac' }); }); await p.waitForTimeout(400);
  await p.click('#cv-ask-never'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !document.getElementById('cv-ask') && LV.S.defBrowserAsk === 'no'), 'Don’t ask again: the popup goes, and is not asked again');
  ok(await p.evaluate(async () => { LV.tabs.firstAsk(); await new Promise(r => setTimeout(r, 700)); return !document.getElementById('cv-ask'); }), 'asked once a run at most, and never after Don’t ask again');
  await p.evaluate(() => { window.__isDefault = true; });
  console.log('3. Settings says which browser opens the links');
  await p.evaluate(() => { LV.ui.settings(); const a = document.getElementById('set-all'); if (a) a.click(); }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => /Your browser/.test(document.body.innerText) && /Clavis is this computer’s browser/.test(document.body.innerText)), 'Settings: Your browser, and that Clavis is it');
  ok(!errs.length, 'no page error', errs);
  await ctx.close();
  console.log('4. the tablet: it knows Clavis as a browser, and asks her');
  const TABLET = () => { window.__asked = []; window.__isDefault = false;
    window.CarpeNative = { saveFile: () => true, browse: () => true, pages: () => {}, openUrl: () => true, isNight: () => false, appInfo: () => '{"app":"Clavis","build":"164","shell":"android"}',
      defaultBrowser: (make) => { window.__asked.push(!!make); return JSON.stringify({ ok: true, is: window.__isDefault, platform: 'android', via: make ? 'role' : '' }); } }; };
  const ctx2 = await b.newContext({ viewport: { width: 1280, height: 800 } }); await mock.install(ctx2);
  await ctx2.addInitScript(() => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: true, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} });
  await ctx2.addInitScript(TABLET); const p2 = await ctx2.newPage(); const errs2 = []; p2.on('pageerror', e => errs2.push(e.message));
  await p2.goto(url + '?nosw', { waitUntil: 'load' }); await p2.waitForFunction(() => window.LV && LV.tabs && LV.tabs.askPop, null, { timeout: 20000 });
  await p2.evaluate(() => { try { LV.go('home'); } catch (e) {} }); await p2.waitForTimeout(1200);
  ok(await p2.evaluate(() => LV.tabs.browserHome()) === 'tablet', 'the page knows it is in the tablet\'s app');
  ok(await p2.evaluate(() => !document.querySelector('.home-def,.nh-defslot')), 'build 169: the search\'s Home carries no card for it');
  await p2.waitForTimeout(6000);
  ok(await p2.evaluate(() => /this tablet’s browser/.test((document.getElementById('cv-ask') || {}).textContent || '')), 'build 169: the tablet asks in the popup: make Clavis this tablet\'s browser');
  await p2.click('#cv-ask-yes'); await p2.waitForTimeout(400);
  ok(await p2.evaluate(() => window.__asked.indexOf(true) >= 0 && /tablet is asking you to confirm/.test(document.querySelector('#cv-ask .cv-ask-said').textContent)), 'pressed, the tablet asks her itself, and she is told so');
  await p2.waitForTimeout(3000);
  ok(await p2.evaluate(() => !document.getElementById('cv-ask')), 'and the popup goes');
  await p2.evaluate(() => { window.__isDefault = true; LV.emit('defaultbrowser'); }); await p2.waitForTimeout(300);
  await p2.evaluate(() => { LV.ui.settings(); const a = document.getElementById('set-all'); if (a) a.click(); }); await p2.waitForTimeout(700);
  ok(await p2.evaluate(() => /Clavis is this tablet’s browser/.test(document.body.innerText)), 'Settings: Clavis is this tablet\'s browser');
  ok(!errs2.length, 'no page error on the tablet', errs2);
  await ctx2.close();
  console.log('5. the iPhone and iPad: said plainly why not yet');
  const PHONE = () => { const post = { postMessage: () => Promise.resolve(true) }; window.webkit = { messageHandlers: { shellBrowse: post, pySaveFile: post, shellClipboard: post } };
    window.CarpeNative = { saveFile: () => true, browse: () => true, pages: () => {} }; window.pywebview = { api: { save_file: () => true } }; };
  const ctx3 = await b.newContext({ viewport: { width: 820, height: 1180 } }); await mock.install(ctx3);
  await ctx3.addInitScript(() => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: true, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} });
  await ctx3.addInitScript(PHONE); const p3 = await ctx3.newPage(); const errs3 = []; p3.on('pageerror', e => errs3.push(e.message));
  await p3.goto(url + '?nosw', { waitUntil: 'load' }); await p3.waitForFunction(() => window.LV && LV.tabs && LV.tabs.browserHome, null, { timeout: 20000 }); await p3.waitForTimeout(800);
  await p3.waitForTimeout(6500);
  ok(await p3.evaluate(() => LV.tabs.browserHome()) === 'apple' && await p3.evaluate(() => !document.querySelector('.nh-defslot') && !document.getElementById('cv-ask')), 'on the iPhone and iPad no offer is made that Apple would refuse');
  await p3.evaluate(() => { LV.ui.settings(); const a = document.getElementById('set-all'); if (a) a.click(); }); await p3.waitForTimeout(700);
  ok(await p3.evaluate(() => /Apple lets an app become the browser only once Apple itself has allowed it/.test(document.body.innerText)), 'Settings says why: Apple must allow it first');
  ok(!errs3.length, 'no page error on the iPhone', errs3);
  console.log(pass + ' passed, ' + fail + ' failed'); await b.close(); process.exit(fail ? 1 : 0);
})();
