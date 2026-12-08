/* Clavis build 192: the Desk's Tabula with every fix Ingenium's Tabula has (tools/tabula_from_ingenium.py).
   Her words (8 December 2026): "I want the Tabula fixes to be applied to all of my apps and editions that carry Tabula across the board,
   not just limited to Ingenium's Tabula."
   node tests/t_tabula192.js URL OUT_DIR
   Invented documents only (tests/fixtures/tabula192_*.docx: a harbour, a reader named "A. Reader"). Checks, on the Desk:
   1. the fixes are there (each step's mark), and the grey strip at the top is gone;
   2. a Word file with an empty Header and Footer opens without them; one with words in them keeps them;
   3. the bar of Write, Documents, Daily and Conversations folds away and comes back;
   4. by Night, the Comments panel, its cards and the Header take the night's colours; a card rises under the pointer. */
const { chromium } = require('playwright');
const path = require('path');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const FIX = n => path.join(__dirname, 'fixtures', 'tabula192_' + n + '.docx');
function lum(c) { const m = String(c || '').match(/[\d.]+/g); if (!m) return 1; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]); }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) localStorage.setItem('clavis_settings', JSON.stringify({ door: false })); } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw');
  await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p.click('#bar-menu'); await p.waitForSelector('.sheet .mn');
  await p.click('#mn-tabula');
  const h = await p.waitForSelector('#cv-desk iframe[data-app="tabula"]', { timeout: 30000 });
  const tf = await h.contentFrame(); await tf.waitForLoadState('load'); await p.waitForTimeout(2500);

  // 1. every step there, and the grey strip gone
  const marks = await tf.evaluate(() => ({
    s841: !!document.getElementById('tab-841'), keep: typeof window.__tab841Keep === 'function', tabsScript: !!document.getElementById('tab-841-tabs'),
    big: /tabula-big/.test(document.documentElement.innerHTML), editor: !!document.getElementById('editor'),
    pn: (() => { const e = document.querySelector('.pn'); return e ? getComputedStyle(e).display : 'none (no strip)'; })() }));
  ok(marks.s841 && marks.keep && marks.tabsScript, 'Tabula on the Desk carries Ingenium 8.42\'s fixes (' + JSON.stringify(marks) + ')');
  ok(marks.big, 'and the earlier steps: the larger store (R127, R132) is named in its page');
  ok(/^none/.test(marks.pn), 'the grey strip at the top is gone (' + marks.pn + ')');

  // 2. an empty Header and Footer are not shown; words in them are kept
  const hf = async (f) => { const inp = await tf.$('#openFile'); await inp.setInputFiles(FIX(f)); await p.waitForTimeout(2500);
    return tf.evaluate(() => { const g = id => { const e = document.getElementById(id); return e ? { display: getComputedStyle(e).display, words: (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) } : null; };
      return { header: g('docheader'), footer: g('docfooter'), body: ((document.getElementById('editor') || {}).textContent || '').slice(0, 40) }; }); };
  const empty = await hf('hf_empty');
  ok(empty.header && empty.header.display === 'none' && empty.footer && empty.footer.display === 'none' && /harbour/i.test(empty.body),
    'a Word file with an empty Header and Footer opens with neither shown, its words in place (' + JSON.stringify(empty) + ')');
  const text = await hf('hf_text');
  ok(text.header && text.header.display !== 'none' && /Harbour notes/.test(text.header.words) && text.footer && text.footer.display !== 'none',
    'a Word file with words in its Header and Footer keeps them (' + JSON.stringify(text) + ')');

  // 3. the bar folds away and comes back
  const bar = () => tf.evaluate(() => { const t = document.querySelector('.tabs'), s = document.querySelector('.cd-tabs-show');
    return { tabs: t ? getComputedStyle(t).display : 'none', show: s ? !s.hidden && getComputedStyle(s).display !== 'none' : false, hide: !!document.querySelector('.tabs .cd-tabs-tog') }; });
  const b0 = await bar();
  ok(b0.hide && b0.tabs !== 'none' && !b0.show, 'the bar of Write, Documents, Daily and Conversations stands with its Hide key (' + JSON.stringify(b0) + ')');
  await tf.click('.tabs .cd-tabs-tog'); await p.waitForTimeout(600);
  const b1 = await bar();
  ok(b1.tabs === 'none' && b1.show, 'Hide bar folds it away and Show bar appears (' + JSON.stringify(b1) + ')');
  await tf.click('.cd-tabs-show'); await p.waitForTimeout(600);
  const b2 = await bar();
  ok(b2.tabs !== 'none' && !b2.show, 'Show bar brings it back (' + JSON.stringify(b2) + ')');

  // 4. by Night: the Comments panel, its cards and the Header
  await tf.evaluate(() => { const ps = document.querySelectorAll('#editor p');
    ps[0].innerHTML = 'The harbour opened at <span class="comment" title="A. Reader: Which harbour is this?" data-cm-date="8 Dec">dawn</span>.';
    if (window.cdComments) window.cdComments(true); });
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(800);
  await tf.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(2500);
  const night = await tf.evaluate(() => { const cs = (s, k) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[k] : null; };
    return { dark: document.documentElement.classList.contains('cd-dark'), pane: cs('#cd-cm-pane', 'backgroundColor'), card: cs('.cd-cm-card', 'backgroundColor'),
      body: cs('.cd-cm-body', 'color'), header: cs('#docheader', 'color'), headerP: cs('#docheader p', 'color') }; });
  ok(night.dark, 'by Night Tabula wears its night');
  ok(night.pane && lum(night.pane) < 0.05 && night.card && lum(night.card) < 0.05, 'by Night the Comments panel and its cards are dark (' + night.pane + ', ' + night.card + ')');
  ok(night.body && lum(night.body) > 0.4, 'and a comment\'s words are light (' + night.body + ')');
  ok(night.headerP && lum(night.headerP) > 0.3, 'the Header\'s words are light by Night (' + night.headerP + ')');
  const card = await tf.$('.cd-cm-card');
  if (card) { await card.hover(); await p.waitForTimeout(450); }
  const lift = await tf.evaluate(() => { const c = document.querySelector('.cd-cm-card'); return c ? getComputedStyle(c).transform : 'none'; });
  const m = String(lift).match(/matrix\(([^)]+)\)/); const ty = m ? +m[1].split(',')[5] : 0;
  ok(ty < -0.5, 'a comment card rises under the pointer (' + lift + ')');
  await p.screenshot({ path: out + '/tabula192-night.png' });

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  console.log(`t_tabula192: ${pass} passed, ${fail} failed`);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('stopped: ' + (e && e.stack || e)); process.exit(2); });
