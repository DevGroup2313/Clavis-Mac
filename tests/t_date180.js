/* Clavis build 180: the date is always the day's. Her words (4 December 2026): "Please make the date live so that it always shows the
   day's date." About showed a fixed day (XIX · NOVEMBRIS · MMXXVI); now About, the top bar, the Menu and the browser's Home show the day
   in the family's Latin form (LV.latinDate), set again a moment after midnight and whenever the app comes back into view, by one timer
   for them all. The clock is the test's own (Playwright's clock), so midnight comes when the test says. Also checked here: the list of
   the work of others names citeproc-js as Clavis carries it, and the tablet project keeps no signing key among its files.
     node tests/t_date180.js URL OUT_DIR */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs'); const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8150/clavis.html'; const out = process.argv[3] || 'out_date180';
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'UTC' }); await mock.install(ctx, { terms: true });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  await ctx.clock.install({ time: new Date('2026-12-04T23:59:20Z') });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('page: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });

  const D4 = 'IV · DECEMBRIS · MMXXVI', D5 = 'V · DECEMBRIS · MMXXVI', D6 = 'VI · DECEMBRIS · MMXXVI';
  const read = () => p.evaluate(() => ({
    about: (document.querySelector('.about109 .dl') || {}).textContent || null,
    bar: (document.querySelector('.brand small') || {}).textContent || null,
    menu: (document.querySelector('.mn-motto') || {}).textContent || null,
    home: [...document.querySelectorAll('#cv-webhome .nt-day')].map(e => e.textContent),
    size: LV.liveDate.size() }));

  console.log('1. before midnight: the day in Latin, wherever the date is shown');
  ok(await p.evaluate(() => LV.latinDate() === 'IV · DECEMBRIS · MMXXVI'), 'the page\'s clock says 4 December 2026, before midnight');
  await p.evaluate(() => LV.ui.about()); await p.waitForSelector('.about109 .dl');
  let r = await read();
  ok(r.about === D4, 'About shows the day (' + r.about + '), not a fixed one');
  ok(!(await p.evaluate(() => document.querySelector('.about109').textContent.includes('NOVEMBRIS'))), 'no November date is left in About');
  ok(r.bar === D4 + ' · v' + (await p.evaluate(() => LV.VERSION)), 'the top bar shows the day (' + r.bar + ')');
  await p.screenshot({ path: path.join(out, '1_about_before_midnight.png') });

  console.log('2. midnight passes with About open: every date turns over by itself');
  await p.clock.fastForward('01:00');
  await p.waitForTimeout(200);
  r = await read();
  ok(r.about === D5, 'About now shows the new day (' + r.about + ')');
  ok(r.bar && r.bar.indexOf(D5 + ' · v') === 0, 'and so does the top bar (' + r.bar + ')');
  await p.screenshot({ path: path.join(out, '2_about_after_midnight.png') });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  console.log('3. the Menu and the browser\'s Home carry the day too');
  await p.click('#bar-menu'); await p.waitForSelector('.mn-motto');
  r = await read();
  ok(r.menu === 'Clavis · ' + D5, 'the Menu\'s line under its title is the day (' + r.menu + ')');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(() => LV.go('home')); await p.waitForSelector('#dtab-browse');
  await p.click('#dtab-browse'); await p.waitForSelector('#cv-webhome .nt-day', { timeout: 5000 }).catch(() => {});
  r = await read();
  ok(r.home.length > 0 && r.home.every(t => t === D5), 'the browser\'s Home shows the day (' + r.home.join(' | ') + ')');

  console.log('4. back after a long while away (a closed lid, a hidden window): the date is set again as it comes into view');
  await p.clock.setSystemTime(new Date('2026-12-06T09:00:00Z'));
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(150);
  r = await read();
  ok(r.home.length > 0 && r.home.every(t => t === D6), 'the browser\'s Home shows the new day at once (' + r.home.join(' | ') + ')');
  ok(r.bar && r.bar.indexOf(D6 + ' · v') === 0, 'so does the top bar (' + r.bar + ')');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  console.log('5. light: one timer for them all, and what has left the page is let go');
  for (let i = 0; i < 6; i++) { await p.evaluate(() => LV.ui.about()); await p.waitForSelector('.about109 .dl'); await p.keyboard.press('Escape'); await p.waitForTimeout(250); }
  const before = await p.evaluate(() => LV.liveDate.size());
  await p.evaluate(() => LV.liveDate.refresh());
  const after = await p.evaluate(() => LV.liveDate.size());
  ok(after < before && after <= 4, 'closed sheets are let go at the next turn of the day (' + before + ' kept while open, ' + after + ' after)');
  ok(await p.evaluate(() => { let n = 0; const st = window.setTimeout; return new Promise(res => { window.setTimeout = function (f, ms) { if (ms > 3600000) n++; return st.apply(this, arguments); };
    LV.liveDate.refresh(); window.setTimeout = st; res(n === 1); }); }), 'one timer waits for the next midnight, and nothing wakes in between');

  console.log('6. the papers: citeproc-js named as it is carried, and no signing key among the tablet project\'s files');
  const notices = await p.evaluate(u => fetch(u).then(r => r.text()), new URL('THIRD_PARTY_NOTICES.txt', url).href);
  ok(/citeproc_commonjs\.js of the package citeproc, version 2\.4\.63/.test(notices) && /version as 1\.4\.61/.test(notices.replace(/\s+/g, ' ')),
    'THIRD_PARTY_NOTICES.txt names the package (citeproc 2.4.63) and the version its processor gives (1.4.61)');
  const vend = await p.evaluate(u => fetch(u).then(r => r.text()), new URL('vendor/citeproc.js', url).href);
  ok(/PROCESSOR_VERSION: "1\.4\.61"/.test(vend), 'and the carried file\'s processor is indeed 1.4.61');
  const mobile = path.join(__dirname, '..', '..', 'clavis-ios-android', 'Fire tablet project');
  if (fs.existsSync(mobile)) {
    ok(!fs.existsSync(path.join(mobile, 'app', 'app.keystore')), 'the tablet project keeps no signing key among its files');
    const g = fs.readFileSync(path.join(mobile, 'app', 'build.gradle'), 'utf8');
    ok(!/clavisapp/.test(g) && /CLAVIS_KEYSTORE/.test(g), 'its build file names no password and takes the key from the build alone');
    ok(fs.existsSync(path.join(mobile, 'SIGNING.txt')), 'SIGNING.txt says how it is signed');
    const wf = fs.readFileSync(path.join(mobile, '..', '.github', 'workflows', 'clavis-apk.yml'), 'utf8');
    ok(/e44f01eecc05257b18f15321e4278e1332813a84e250cd33dc6a59e584afb8e6/.test(wf) && /f0ee6ff5db417862b6b588bcb6e8f32e4413012c5eb529ee5e8cf63d11fe4957/.test(wf),
      'the build checks the key it reads and the certificate the app is signed with');
  } else console.log('  (the tablet project is not beside this repository: its checks are skipped)');
  if (!fs.existsSync(path.join(__dirname, '..', 'platforms', 'android', 'app.keystore'))) ok(true, 'and this repository keeps no copy either');
  else ok(false, 'platforms/android/app.keystore is still here');

  ok(errs.length === 0, 'no errors in the page' + (errs.length ? ': ' + errs.slice(0, 3).join(' / ') : ''));
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
