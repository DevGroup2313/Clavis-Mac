/* Clavis build 134: a way back from every page. Her words (27 November 2026): "There is no way to go back from the Clavis Travel page, once I am
   on that page I can't go back to the Home page or anywhere else on the Clavis app ... there is no path back for any of the pages".
   node tests/t_nav.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const path = () => p.evaluate(() => LV.route().path);
  ok(!(await p.$('#crumbs')), 'Home needs no way back, and has none');
  // Travel, as she found it: Back and Home are there
  await p.click('#bar-menu'); await p.waitForSelector('#mn-travel'); await p.click('#mn-travel'); await p.waitForSelector('#crumbs');
  ok(await path() === 'travel' && await p.isVisible('#crumb-back') && await p.isVisible('#crumb-home') && /Travel/.test(await p.textContent('#crumbs')), 'Travel begins with ‹ Back, Home › Travel');
  await p.screenshot({ path: out + '/nav-travel.png' });
  await p.click('#crumb-home'); await p.waitForTimeout(300);
  ok(await path() === 'home', 'Home takes her Home');
  // every page has its way back
  for (const [r, words] of [['library', /Your library/], ['history', /History/], ['travel', /Travel/], ['search', /Results/]]) {
    await p.evaluate(r => LV.go(r, r === 'search' ? { q: 'lantern' } : null), r); await p.waitForSelector('#crumbs', { timeout: 15000 }); await p.waitForTimeout(200);
    ok(await p.isVisible('#crumb-back') && words.test(await p.textContent('#crumbs')), 'the way back on ' + r + ': ' + (await p.textContent('#crumbs')).replace(/\s+/g, ' ').trim());
  }
  // Back goes where she was, inside Clavis
  await p.evaluate(() => LV.go('travel')); await p.waitForTimeout(250); await p.evaluate(() => LV.go('library')); await p.waitForTimeout(250);
  await p.click('#crumb-back'); await p.waitForTimeout(400);
  ok(await path() === 'travel', '‹ Back goes to where she was (from her library back to Travel)');
  // with nowhere before, Back goes Home, never out of Clavis
  const p2 = await ctx.newPage(); await p2.goto(url + (url.includes('?') ? '&' : '?') + 'nosw#/travel'); await p2.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p2.waitForSelector('#crumb-back'); await p2.click('#crumb-back'); await p2.waitForTimeout(400);
  ok(await p2.evaluate(() => LV.route().path) === 'home' && /clavis\.html/.test(p2.url()), 'opened straight on Travel, ‹ Back goes Home and stays in Clavis');
  await p2.close();
  // the Menu holds Home too
  await p.click('#bar-menu'); await p.waitForSelector('#mn-home');
  const rows = await p.$$eval('.sheet .mn .mn-row', l => l.map(e => e.id));
  ok(rows[0] === 'mn-display' && rows[1] === 'mn-home', 'the Menu: Display and settings first, then Home first of the rooms');
  await p.click('#mn-home'); await p.waitForTimeout(300);
  ok(await path() === 'home', 'the Menu’s Home takes her Home');
  // by night, in French
  await p.evaluate(() => { LV.set('dress', 'night'); LV.set('lang', 'fr'); LV.ui.bar(); LV.go('travel'); }); await p.waitForSelector('#crumbs'); await p.waitForTimeout(300);
  ok(/Retour/.test(await p.textContent('#crumb-back')) && /Accueil/.test(await p.textContent('#crumb-home')) && /Voyages/.test(await p.textContent('#crumbs')), 'in French: ‹ Retour, Accueil › Voyages');
  await p.screenshot({ path: out + '/nav-travel-night.png' });
  await p.evaluate(() => { LV.set('dress', 'auto'); LV.set('lang', 'en'); });
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
