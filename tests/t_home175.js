/* Clavis build 175: the new Home (src/home175.js) and its bookcase (src/shelf175.js). Her words (4 December 2026): "I choose this design,
   please build it into the app"; "I want you to build the plate option of the search engine page as an alternate option for the app's
   display ... and also make sure that the new 3D designs do not overheat my devices"; "I want the option to clear the home page and only
   have the text box and astrolabe in view without the three cards at the bottom"; "I want clicking on the "Browse" button on the search
   engine page to open up the web browser home page instead of just changing the text of the search box".
   node tests/t_home175.js URL OUT_DIR */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs'); const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8150/clavis.html'; const out = process.argv[3] || 'out_home175';
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
/* the Mac and Windows app's bridge, so that Clavis has its tabs (as tests/t_browser158.js) */
const BRIDGE = () => { let next = 1; const r = (v) => () => Promise.resolve(v);
  window.pywebview = { api: { browse: r(true), open_url: r(true), write_clipboard: r(true), read_clipboard: r(''), system_dark: r(null), app_info: r({ app: 'Clavis', build: '175', shell: 'desktop' }),
    tabs_hello: r({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0, features: { icons: true, dark: true, float: true } }), tabs_open: () => Promise.resolve(next++), tabs_close: r(true), tabs_show: r(true),
    tabs_go: r(true), tabs_load: r(true), tabs_layout: r(true), tabs_lower: r(true), tabs_window: r(true), tabs_theme: r(true), tabs_clear: r({ ok: true }), tabs_find: r({ count: 0 }), tabs_print: r(true),
    tabs_zoom: r(null), tabs_solid: r(true), tabs_downloads_folder: r(true) } }; };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const errs = [];
  const open = async (opts, extra) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opts || {})); await mock.install(ctx);
    await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
    if (extra) await ctx.addInitScript(extra);
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('page: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    await p.waitForSelector('.h175 #q'); await p.waitForTimeout(400); return { ctx, p };
  };
  const scene = p => p.evaluate(() => LV.homeScene());
  const nudge = async (p, x) => { await p.mouse.move(x || 260, 330); await p.waitForTimeout(80); await p.mouse.move((x || 260) + 6, 334); await p.waitForTimeout(120); };

  console.log('1. the astrolabe Home, and light on the device');
  let { ctx, p } = await open({ deviceScaleFactor: 2 });
  ok(await p.evaluate(() => LV.S.homeLook === 'astro' && document.querySelector('.h175').getAttribute('data-look') === 'astro' && !!document.querySelector('.h175 .inst canvas')),
    'Home opens on the astrolabe beside the search, painted');
  ok(await p.evaluate(() => document.querySelector('.h175 .hq').textContent === 'What are you looking for?' && !!document.querySelector('.h175 .qform #q') && document.querySelectorAll('.h175 .modes [data-mode]').length === 3),
    'the question, the three kinds of search and the search box');
  await nudge(p);
  let s = await scene(p);
  ok(s.running && s.scene === 'astro' && s.after === 30000, 'touched, its scene moves, and rests after 30 seconds untouched on a computer (' + JSON.stringify(s) + ')');
  const f0 = s.frames, t0 = Date.now();
  for (let i = 0; i < 12; i++) { await p.mouse.move(420 + i * 9, 300 + (i % 2) * 8); await p.waitForTimeout(170); }
  const f1 = (await scene(p)).frames, fps = (f1 - f0) / ((Date.now() - t0) / 1000);
  ok(fps <= 31 && fps >= 8, 'at most 30 frames a second (' + fps.toFixed(1) + ')');
  const ratio = await p.evaluate(() => [...document.querySelectorAll('.h175 .inst canvas')].filter(c => c.offsetWidth).map(c => c.width / c.offsetWidth));
  ok(ratio.length > 0 && ratio.every(r => r <= 1.26), 'painted at a pixel ratio of 1.25 at most, on a screen of 2 (' + ratio.map(r => r.toFixed(2)).join(', ') + ')');
  const one = await p.evaluate(() => { const seal = document.getElementById('bar-seal'); return { live: document.documentElement.classList.contains('cv-hero-live'),
    running: seal ? seal.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length : -1 }; });
  ok(one.live && one.running === 0, 'one scene at a time: while Home\'s moves, the seal in the bar rests (' + JSON.stringify(one) + ')');
  await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(150);
  ok(!(await scene(p)).running && !(await p.evaluate(() => document.documentElement.classList.contains('cv-hero-live'))), 'left for another window, it stops at once, and the bar\'s seal may move again');
  await p.evaluate(() => window.dispatchEvent(new Event('focus'))); await p.waitForTimeout(150);
  ok((await scene(p)).running, 'back in Clavis, it moves again');
  await p.click('#bar-seal'); await p.waitForSelector('#door', { timeout: 5000 }).catch(() => {});
  await nudge(p); s = await scene(p);
  /* build 176: under the welcome door Home's own scene waits; the door's own astrolabe, beside its words, is the one scene that moves */
  ok(s.covered && s.scene === 'door' && s.running, 'under the welcome door Home\'s scene waits, and the door\'s own astrolabe is the one that moves (' + JSON.stringify(s) + ')');
  await p.keyboard.press('Escape'); await p.waitForSelector('#door', { state: 'detached', timeout: 3000 }).catch(() => {});
  await nudge(p); ok((await scene(p)).running, 'the door gone, it moves again');
  await p.evaluate(() => LV.set('motion', 'still')); await p.waitForTimeout(120); await nudge(p);
  ok(!(await scene(p)).running, 'with Motion set to Still, nothing runs, even under the pointer');
  await p.evaluate(() => LV.set('motion', 'auto')); await nudge(p);
  ok((await scene(p)).running, 'and with Motion back, it moves when touched');
  await p.evaluate(() => LV.go('history')); await p.waitForTimeout(400);
  ok(!(await scene(p)).running && !(await p.evaluate(() => document.documentElement.classList.contains('cv-home'))), 'on another page, Home\'s scene is stopped');
  await p.evaluate(() => LV.go('home')); await p.waitForSelector('.h175 #q'); await nudge(p);

  console.log('2. the plate, a choice in Display, changed in place');
  const marker = await p.evaluate(() => { const v = document.querySelector('.h175'); v.__mark = 175; return true; });
  await p.evaluate(() => LV.ui.settings()); await p.waitForSelector('.sheet .opt');
  const look = await p.evaluate(() => { const t = document.querySelector('.sheet').innerText; return { home: /The astrolabe/.test(t) && /The plate/.test(t), shelf: /The bookcase/.test(t) && /Shown/.test(t) && /Cleared/.test(t) }; });
  if (!look.home) { await p.fill('.findset', 'plate'); await p.waitForTimeout(200); }
  ok(await p.evaluate(() => /The astrolabe/.test(document.querySelector('.sheet').innerText) && /The plate/.test(document.querySelector('.sheet').innerText)), 'Display offers Home: The astrolabe or The plate');
  await p.click('.sheet .seg .key:has-text("The plate")'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => LV.S.homeLook === 'plate' && document.querySelector('.h175').getAttribute('data-look') === 'plate' && document.querySelector('.h175').__mark === 175 && !!document.querySelector('.sheet')),
    'The plate takes the astrolabe\'s place at once, on the same page, with Display still open');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await nudge(p);
  s = await scene(p); ok(s.running && s.scene === 'plate', 'the plate is the scene that moves now (' + s.scene + ')');
  ok(await p.evaluate(() => { const g = document.querySelector('.h175 .plate3d'); return !!g && getComputedStyle(g).display !== 'none' && g.querySelectorAll('svg').length >= 1; }), 'the door\'s engraved plate stands behind the search');
  await p.screenshot({ path: path.join(out, 'home175_plate_day.png') });
  await p.evaluate(() => LV.set('homeLook', 'astro')); await p.waitForTimeout(300);

  console.log('3. Clear the page');
  ok(await p.evaluate(() => document.querySelectorAll('.bcase .bc-bay').length === 3 && !document.getElementById('cards-wrap').hidden), 'the bookcase stands under the search, its three bays');
  await p.click('#home-clear'); await p.waitForTimeout(700);
  let cl = await p.evaluate(() => ({ s: LV.S.homeClear, attr: document.querySelector('.h175').getAttribute('data-cards'), hidden: document.getElementById('cards-wrap').hidden, k: document.getElementById('home-clear').textContent.trim(), inst: !!document.querySelector('.h175 .inst').offsetParent }));
  ok(cl.s === true && cl.attr === 'clear' && cl.hidden && cl.inst && /Show the bookcase/.test(cl.k), 'the fold\'s key lays the bookcase away: only the search and the astrolabe stay (' + JSON.stringify(cl) + ')');
  await p.screenshot({ path: path.join(out, 'home175_cleared_day.png') });
  await p.reload(); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); await p.waitForSelector('.h175 #q');
  ok(await p.evaluate(() => LV.S.homeClear === true && document.getElementById('cards-wrap').hidden), 'remembered at the next start');
  await p.click('#home-clear'); await p.waitForTimeout(700);
  cl = await p.evaluate(() => ({ s: LV.S.homeClear, attr: document.querySelector('.h175').getAttribute('data-cards'), hidden: document.getElementById('cards-wrap').hidden, k: document.getElementById('home-clear').textContent.trim() }));
  ok(cl.s === false && !cl.attr && !cl.hidden && /Clear the page/.test(cl.k), 'the same key brings it back');
  await p.evaluate(() => LV.ui.settings()); await p.waitForSelector('.sheet .opt'); await p.fill('.findset', 'bookcase'); await p.waitForTimeout(200);
  await p.click('.sheet .seg .key:has-text("Cleared")'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => LV.S.homeClear === true && document.getElementById('cards-wrap').hidden && !!document.querySelector('.sheet')), 'Display, The bookcase: Cleared does the same, Display staying open');
  await p.click('.sheet .seg .key:has-text("Shown")'); await p.waitForTimeout(600); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => LV.S.homeClear === false && !document.getElementById('cards-wrap').hidden), 'and Shown brings it back');

  console.log('4. the bookcase: the ways in, and the searches as volumes');
  const ids = await p.evaluate(() => ['home-last', 'home-history', 'home-fontes', 'home-travel', 'home-interpres', 'home-library', 'home-offline'].filter(i => !document.getElementById(i)));
  ok(ids.length === 0, 'every key of the three folders is kept: ' + (ids.join(', ') || 'none missing'));
  await p.evaluate(async () => { for (const q of ['lanterns', 'harbour tides', 'ink recipes']) await LV.hist.add({ kind: 'q', q, mode: 'everyday', tab: 'all' }); LV.emit('history'); });
  await p.waitForFunction(() => document.querySelectorAll('#home-last .bk').length >= 3, null, { timeout: 5000 }).catch(() => {});
  const vols = await p.evaluate(() => [...document.querySelectorAll('#home-last .bk .bk-face')].map(f => f.getAttribute('aria-label') || ''));
  ok(vols.length >= 3 && /^ink recipes, today/.test(vols[0]), 'the past searches stand as volumes, the latest first, each named aloud (' + vols.slice(0, 3).join(' | ') + ')');
  await p.fill('#q', 'typed words'); await p.evaluate(() => LV.emit('history')); await p.waitForTimeout(500);
  ok(await p.inputValue('#q') === 'typed words', 'the bookcase drawn again keeps the words being typed');
  await p.fill('#q', '');
  await p.click('#home-choose'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelector('[data-card="recent"]').classList.contains('choosing') && document.getElementById('home-remove').disabled), 'Choose: the volumes can be picked, Remove waits for one');
  const firstFace = await p.$('#home-last .bk .bk-face'); await firstFace.click(); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.getElementById('home-remove').disabled && /Remove 1/.test(document.getElementById('home-remove').textContent)), 'a volume picked: Remove 1');
  await p.click('#home-remove'); await p.waitForTimeout(900);
  const after = await p.evaluate(() => LV.hist.all().then(a => a.filter(e => e.kind === 'q').map(e => e.q)));
  ok(after.indexOf('ink recipes') < 0 && after.indexOf('lanterns') >= 0, 'Remove takes that search out of History, and only it');
  await p.screenshot({ path: path.join(out, 'home175_bookcase_day.png'), fullPage: true });

  console.log('5. Browse, with no tabs (iPhone, iPad, the Fire tablet, the web): the browser\'s Home over the page');
  await p.evaluate(() => LV.go('home')); await p.waitForSelector('.h175 #q'); await nudge(p);
  await p.click('#dtab-browse'); await p.waitForSelector('#cv-webhome', { timeout: 3000 }).catch(() => {});
  const wh = await p.evaluate(() => { const o = document.getElementById('cv-webhome'); return o ? { strip: [...o.querySelectorAll('.wh-strip [role="tab"]')].map(t => t.textContent.trim()),
    addr: !!o.querySelector('#wh-addr'), hall: !!o.querySelector('.nt-wrap') && o.querySelector('.nt-wrap').children.length > 0, mode: LV.S.mode, scene: LV.homeScene() } : null; });
  ok(!!wh && wh.addr && wh.hall && wh.strip.join('|') === 'Clavis|Home', 'Browse opens the browser\'s Home: the search\'s tab to go back, Home, the address and the hall (' + JSON.stringify(wh && wh.strip) + ')');
  ok(!!wh && wh.mode === 'everyday', 'the kind of search is left as it was');
  ok(!!wh && wh.scene.covered && !wh.scene.running, 'under it, Home\'s scene is still');
  await p.screenshot({ path: path.join(out, 'home175_browse_day.png') });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.getElementById('cv-webhome') && document.activeElement && document.activeElement.id === 'q'), 'Escape goes back to the search, ready to type');
  await p.click('#dtab-browse'); await p.waitForSelector('#cv-webhome');
  await p.click('#cv-webhome .wh-clv'); await p.waitForTimeout(200);
  ok(!(await p.$('#cv-webhome')), 'and so does the search\'s own tab');
  await p.click('#dtab-browse'); await p.waitForSelector('#cv-webhome');
  await p.evaluate(() => { window.__opened = []; LV.openUrl = u => window.__opened.push(u); });
  await p.fill('#wh-addr', 'two words'); await p.press('#wh-addr', 'Enter'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => LV.S.mode === 'browse' && LV.route().path === 'search' && LV.route().p.q === 'two words' && !document.getElementById('cv-webhome')), 'words in its address search the whole web');
  await ctx.close();

  console.log('6. Browse in the Mac and Windows app: the browser\'s Home in its tab, and the scene still under it');
  ({ ctx, p } = await open({}, BRIDGE));
  await p.waitForFunction(() => LV.tabs && LV.tabs.able(), null, { timeout: 15000 });
  await p.click('#dtab-browse'); await p.waitForTimeout(700);
  s = await scene(p);
  ok(await p.evaluate(() => LV.tabs.isHome && LV.tabs.isHome()) && !(await p.$('#cv-webhome')), 'Browse opens the browser\'s Home in its own tab');
  await nudge(p); s = await scene(p);
  ok(s.covered && !s.running, 'with the browser in front, Home\'s scene is still');
  await p.evaluate(() => { LV.tabs.show(0); LV.go('home'); }); await p.waitForTimeout(500); await nudge(p);
  ok((await scene(p)).running, 'back on the search, it moves when touched');
  await ctx.close();

  console.log('7. a phone: rest after 12 seconds untouched, as Ingenium\'s rule on a touch screen');
  ({ ctx, p } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }));
  await nudge(p, 120); s = await scene(p);
  ok(s.after === 12000 && s.running, 'on a touch screen it rests after 12 seconds (' + JSON.stringify(s) + ')');
  await p.waitForTimeout(12600);
  ok(!(await scene(p)).running && !(await p.evaluate(() => document.documentElement.classList.contains('cv-hero-live'))), 'untouched for 12 seconds, it is still');
  await nudge(p, 120); ok((await scene(p)).running, 'touched again, it moves');
  const pw = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, v: innerWidth }));
  ok(pw.w <= pw.v, 'no sideways scrolling on a phone (' + pw.w + ' in ' + pw.v + ')');
  await p.screenshot({ path: path.join(out, 'home175_phone_day.png') });
  await ctx.close();

  console.log('8. the bar with every key on Home: never wider than the window');
  ({ ctx, p } = await open({}));
  await p.evaluate(() => LV.set('bar', 'full')); await p.waitForTimeout(300);
  for (const w of [1180, 1280, 1366, 1440]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(350);
    const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, W: innerWidth, tight: document.documentElement.classList.contains('cv-bar-tight'), menu: !!document.getElementById('bar-menu').offsetParent }));
    ok(r.sw <= r.W && (!r.tight || r.menu), 'at ' + w + ' px every key fits, or the wide ones fold into the Menu (' + JSON.stringify(r) + ')');
  }
  /* build 224: the bar's flag key opens the family's language list (src/langlist.js), in the place of Clavis's drop-down */
  await p.click('#bar-lang'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const l = document.getElementById('cvLangPop'); return !!l && !l.hidden && scrollX === 0; }), 'the language list opens on the first press, and the page does not slide sideways');
  await p.keyboard.press('Escape'); await ctx.close();

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
