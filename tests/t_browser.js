/* Clavis build 139: Clavis's own browser. Her words (28 November 2026): "I want Clavis to have its own browser, please build one for the
   app. I don't like being redirected to safari to view the results of my searches."
   1. the page: inside the apps a result's page (any link to another site) goes to Clavis's own browser (window.pywebview.api.browse on
      the Mac and Windows, window.CarpeNative.browse on the iPhone, iPad and tablet), with Clavis's language; Display's "Pages you open"
      sends it to the device's browser instead, and the apps hear the choice; a link opened on purpose elsewhere (Ctrl or Cmd) is left
      alone; in a web browser a page opens in a new tab, as before, and Display offers no choice there.
   2. the Mac's and Windows's browser bar (platforms/desktop/app.py, BAR_JS), drawn into pages as the app draws it once each has loaded:
      its keys, its place, a link that asks for a new window kept in the window, back, forward, the address (an address, or words to
      search), Copy link, the way out to the computer's browser, folding (kept while the window lives), its words in French, its night,
      and a site that refuses inline styles and markup (Content Security Policy and Trusted Types) still showing it whole.
   The tablet's and the iPhone's views are native (MainActivity.java, DeskView.swift): their code is built by GitHub's builds.
   node tests/t_browser.js URL OUT_DIR */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
const base = url.replace(/clavis\.html.*$/, '');
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BAR = (() => { const s = fs.readFileSync(path.join(__dirname, '..', 'platforms', 'desktop', 'app.py'), 'utf8'); const m = s.match(/BAR_JS = r"""([\s\S]*?)"""/); return m ? m[1] : ''; })();
const bar = (lang) => BAR.replace('__CLAVIS_LANG__', lang || 'en');

async function clavis(b, shell) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } }); await mock.install(ctx);
  await ctx.addInitScript((sh) => {
    try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {}
    window.__browsed = []; window.__outside = []; window.__pages = [];
    if (sh === 'desktop') window.pywebview = { api: { save_file: () => true, browse: (u, l) => { window.__browsed.push([u, l]); return true; }, open_url: (u) => { window.__outside.push(u); return true; } } };
    if (sh === 'mobile') window.CarpeNative = { saveFile: () => true, browse: (u, l) => { window.__browsed.push([u, l]); return true; }, openUrl: (u) => { window.__outside.push(u); return true; }, pages: (m) => { window.__pages.push(m); } };
  }, shell);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p.fill('#q', 'lantern'); await p.press('#q', 'Enter'); await p.waitForSelector('#rlist .res h3 a'); await p.waitForTimeout(500);
  return { ctx, p, errs };
}
const first = (p) => p.$eval('#rlist .res h3 a', a => a.href);
const state = (p) => p.evaluate(() => ({ browsed: window.__browsed.slice(), outside: window.__outside.slice(), pages: window.__pages.slice() }));

(async () => {
  const b = await chromium.launch();
  try {
    /* ---------- 1. the page ---------- */
    // a web browser: a new tab, as before, and no choice in Display
    let c = await clavis(b, '');
    ok(await c.p.evaluate(() => LV.browser()) === '', 'in a web browser there is no browser of Clavis’s own to ask');
    const popup = c.ctx.waitForEvent('page', { timeout: 8000 }).catch(() => null);
    await c.p.click('#rlist .res h3 a'); const tab = await popup;
    ok(!!tab, 'there, a result opens in a new tab, as before');
    await c.p.bringToFront(); await c.p.evaluate(() => LV.ui.settings('search')); await c.p.waitForSelector('.sheet'); await c.p.waitForTimeout(300);
    ok(!/Pages you open/.test(await c.p.textContent('.sheet')), 'and Display offers no choice there');
    ok(c.errs.length === 0, 'no script errors' + (c.errs.length ? ': ' + c.errs.slice(0, 3).join(' | ') : ''));
    await c.ctx.close();

    // the Mac and Windows app
    c = await clavis(b, 'desktop');
    const u1 = await first(c.p);
    ok(await c.p.evaluate(() => LV.browser()) === 'desktop', 'in the Mac and Windows app, Clavis has its own browser');
    let pages = c.ctx.pages().length;
    await c.p.click('#rlist .res h3 a'); await c.p.waitForTimeout(400);
    let st = await state(c.p);
    ok(st.browsed.length === 1 && st.browsed[0][0] === u1 && st.browsed[0][1] === 'en' && st.outside.length === 0 && c.ctx.pages().length === pages,
      'a result opens in Clavis’s own browser, not Safari or Edge: ' + (st.browsed[0] || []).join(' · '));
    await c.p.evaluate(() => LV.openUrl('https://example.org/a-source')); st = await state(c.p);
    ok(st.browsed.length === 2 && st.browsed[1][0] === 'https://example.org/a-source', 'and so does every other page Clavis opens');
    await c.p.click('#rlist .res h3 a', { modifiers: ['Control'] }).catch(() => {}); await c.p.waitForTimeout(400); st = await state(c.p);
    ok(st.browsed.length === 2, 'a link opened on purpose elsewhere (Ctrl or Cmd) is left to the computer');
    for (const x of c.ctx.pages()) if (x !== c.p) await x.close();
    await c.p.evaluate(() => LV.ui.settings('search')); await c.p.waitForSelector('.sheet'); await c.p.waitForTimeout(300);
    const row = await c.p.evaluate(() => { const s = document.querySelector('.sheet'); const t = s.textContent; const keys = [...s.querySelectorAll('.seg .key')].map(k => k.textContent + (k.getAttribute('aria-pressed') === 'true' || k.classList.contains('on') ? '*' : '')); return { t, keys }; });
    ok(/Pages you open/.test(row.t) && row.keys.some(k => /^In Clavis\*?$/.test(k)) && row.keys.some(k => /^In your browser/.test(k)), 'Display, Search: “Pages you open”, In Clavis or In your browser');
    await c.p.click('.sheet .seg .key:has-text("In your browser")'); await c.p.waitForTimeout(300);
    ok(await c.p.evaluate(() => LV.S.pages) === 'outside', 'In your browser is kept');
    await c.p.keyboard.press('Escape'); await c.p.waitForTimeout(300);
    await c.p.click('#rlist .res h3 a'); await c.p.waitForTimeout(400); st = await state(c.p);
    ok(st.outside.length === 1 && st.outside[0] === u1 && st.browsed.length === 2, 'then a result opens in the computer’s browser');
    await c.p.evaluate(() => LV.set('pages', 'clavis'));
    await c.p.screenshot({ path: out + '/browser-results.png' });
    ok(c.errs.length === 0, 'no script errors' + (c.errs.length ? ': ' + c.errs.slice(0, 3).join(' | ') : ''));
    await c.ctx.close();

    // the iPhone, iPad and tablet
    c = await clavis(b, 'mobile');
    st = await state(c.p);
    ok(await c.p.evaluate(() => LV.browser()) === 'mobile' && st.pages[0] === 'clavis', 'on the iPhone, iPad and tablet the app is told, as Clavis starts: pages in Clavis');
    await c.p.click('#rlist .res h3 a'); await c.p.waitForTimeout(400); st = await state(c.p);
    ok(st.browsed.length === 1 && st.browsed[0][0] === await first(c.p) && st.outside.length === 0, 'a result opens in the app’s own browser view');
    await c.p.evaluate(() => LV.set('lang', 'fr')); await c.p.waitForTimeout(300);
    await c.p.evaluate(() => LV.openUrl('https://example.org/une-page')); st = await state(c.p);
    ok(st.browsed[1] && st.browsed[1][1] === 'fr', 'in French, the browser’s words are French');
    await c.p.evaluate(() => LV.set('pages', 'outside')); st = await state(c.p);
    ok(st.pages[st.pages.length - 1] === 'outside', 'a change of “Pages you open” is passed to the app at once');
    ok(c.errs.length === 0, 'no script errors' + (c.errs.length ? ': ' + c.errs.slice(0, 3).join(' | ') : ''));
    await c.ctx.close();

    /* ---------- 2. the Mac's and Windows's browser bar ---------- */
    ok(BAR.length > 2000 && !/innerHTML|insertAdjacentHTML|outerHTML/.test(BAR), 'the bar is made with DOM calls alone (no markup in strings, which Trusted Types refuse)');
    const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, permissions: ['clipboard-read', 'clipboard-write'] });
    await ctx.route(/duckduckgo\.com/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>search</title><p>results</p>' }));
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    const A = base + 'tests/fixtures/browse_a.html', B = base + 'tests/fixtures/browse_b.html', Cp = base + 'tests/fixtures/browse_c.html';
    const draw = async (lang) => { await p.evaluate(bar(lang)); await p.waitForTimeout(150); };
    await p.goto(A); await draw('en');
    ok(await p.locator('#clavis-browser-bar').count() === 1 && await p.locator('#clavis-browser-bar button').count() === 6,
      'on a page, Clavis’s bar: its seal, back, forward, reload, the address, Copy link and the computer’s browser');
    const bx = await p.locator('#clavis-browser-bar [role="toolbar"]').boundingBox();
    ok(Math.abs(bx.x + bx.width / 2 - 640) < 3 && Math.abs(860 - (bx.y + bx.height) - 14) < 3, 'at the foot of the page, in the middle, out of the site’s way');
    ok(await p.locator('#clavis-browser-bar [role="button"]').textContent() === '127.0.0.1', 'the address shows the site');
    await draw('en'); ok(await p.locator('#clavis-browser-bar').count() === 1, 'drawn again, it is still one bar');
    await p.screenshot({ path: out + '/browser-bar.png' });
    let n = ctx.pages().length;
    await p.click('#to-b'); await p.waitForURL(/browse_b\.html$/); await p.waitForTimeout(200);
    ok(ctx.pages().length === n, 'a link that asks for a new window opens in this one: a page never sends you out of Clavis');
    await draw('en');
    await p.click('#clavis-browser-bar button[aria-label="Back"]'); await p.waitForURL(/browse_a\.html$/);
    ok(true, 'Back goes back');
    await draw('en');
    await p.click('#clavis-browser-bar button[aria-label="Forward"]'); await p.waitForURL(/browse_b\.html$/);
    ok(true, 'Forward goes forward');
    await draw('en');
    await p.keyboard.press('Control+BracketLeft'); await p.waitForURL(/browse_a\.html$/);
    ok(true, 'Ctrl or Cmd with [ goes back too');
    await draw('en');
    await p.click('#clavis-browser-bar [role="button"]');
    const f = p.locator('#clavis-browser-bar input'); ok(await f.inputValue() === A, 'pressed, the address opens for editing, the whole of it');
    await f.fill(B); await f.press('Enter'); await p.waitForURL(/browse_b\.html$/);
    ok(true, 'an address typed and Enter: the page');
    await draw('en');
    await p.click('#clavis-browser-bar [role="button"]'); await p.locator('#clavis-browser-bar input').fill('lantern history'); await p.locator('#clavis-browser-bar input').press('Enter');
    await p.waitForURL(/duckduckgo\.com\/\?q=lantern%20history/);
    ok(true, 'words typed and Enter: a search');
    await p.goto(B); await draw('en');
    await p.click('#clavis-browser-bar button[aria-label="Copy link"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => navigator.clipboard.readText()) === B && /Link copied/.test(await p.locator('#clavis-browser-bar [role="button"]').textContent()),
      'Copy link: the address on the clipboard, and the bar says so');
    const pop = ctx.waitForEvent('page', { timeout: 6000 }).catch(() => null);
    await p.click('#clavis-browser-bar button[aria-label="Open in your browser"]'); const o = await pop;
    ok(!!o && (o.url() === B || o.url() === 'about:blank'), 'Open in your browser hands the page to the computer’s browser (the app sends a new window there)');
    if (o) await o.close();
    await p.click('#clavis-browser-bar button[aria-label="Fold Clavis’s bar"]'); await p.waitForTimeout(150);
    ok(await p.locator('#clavis-browser-bar button').count() === 1, 'folded, only its seal stays');
    await p.reload(); await draw('en');
    ok(await p.locator('#clavis-browser-bar button').count() === 1, 'and it stays folded on the next page, while the window lives');
    await p.click('#clavis-browser-bar button[aria-label="Clavis’s bar"]'); await p.waitForTimeout(150);
    ok(await p.locator('#clavis-browser-bar button').count() === 6, 'its seal opens it again');
    await p.goto(A); await draw('fr');
    ok(await p.locator('#clavis-browser-bar button[aria-label="Retour"]').count() === 1 && await p.locator('#clavis-browser-bar button[aria-label="Ouvrir dans votre navigateur"]').count() === 1,
      'in French: Retour, Ouvrir dans votre navigateur');
    await p.emulateMedia({ colorScheme: 'dark' }); await p.goto(A); await draw('en');
    ok(await p.locator('#clavis-browser-bar [role="toolbar"]').evaluate(e => getComputedStyle(e).backgroundColor) === 'rgba(31, 24, 37, 0.96)', 'by night, Clavis’s aubergine');
    await p.screenshot({ path: out + '/browser-bar-night.png', clip: { x: 300, y: 760, width: 680, height: 100 } });
    await p.emulateMedia({ colorScheme: 'light' });
    await p.goto(Cp); await draw('en');
    ok(await p.locator('#clavis-browser-bar button').count() === 6 && await p.locator('#clavis-browser-bar [role="toolbar"]').evaluate(e => getComputedStyle(e).backgroundColor) === 'rgba(251, 250, 245, 0.97)',
      'on a site that refuses inline styles and markup (CSP and Trusted Types), the bar is whole and dressed');
    ok(errs.length === 0, 'no script errors on the pages' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  } catch (e) { ok(false, 'the test ran to its end: ' + String(e && e.stack || e).slice(0, 400)); }
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
