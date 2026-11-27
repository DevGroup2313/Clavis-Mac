/* Clavis build 132: Fontes in full parity with the family's other Fontes. Her words (26 November 2026): "I want Clavis' Fontes to have full
   parity with all of the other apps' Fontes and be just as efficient and capable and behave the same everywhere with no issues and no errors".
   Inkwell's engine lent as Inkwell's desk and Carpe Diem lend it (citeproc-js, the official styles, import and export), and Carpe Diem's
   pass 1047 (a saved source corrected in place; the look-up asks the "stay offline" switch).
   node tests/t_fontes.js URL OUT_DIR */
const { chromium } = require('playwright');
const fs = require('fs');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p.evaluate(() => { localStorage.removeItem('fontes_sources'); localStorage.removeItem('clavis_style'); });
  ok(await p.evaluate(() => !!(window.FONTES && window.INK_FONTES && window.FONTES.STYLES.length >= 10)), 'Clavis lends Fontes Inkwell’s engine (window.INK_FONTES, with the family’s Fontes core)');
  await p.evaluate(() => LV.fontes.open());
  const f = await (await p.waitForSelector('.fontes-frame')).contentFrame();
  await f.waitForSelector('#addBtn'); await p.waitForTimeout(600);
  const styles = await f.$$eval('#citeStyle option', l => l.map(o => o.value));
  ok(['apa', 'harvard-cite-them-right', 'chicago-author-date', 'chicago-notes-bibliography', 'oscola', 'oscola-no-ibid', 'modern-language-association', 'ieee', 'nature', 'mhra-notes'].every(x => styles.includes(x)),
    'the official styles, as Zotero has them: ' + styles.length + ' (APA, Harvard, Chicago both ways, OSCOLA with and without ibid, MLA, IEEE, Nature, MHRA)');
  ok(await f.$eval('#citeStyle', s => s.value) === 'apa', 'APA, 7th edition, first, as Clavis’s Cite has it');
  ok(await f.$eval('#impCard', e => getComputedStyle(e).display !== 'none'), 'the import card: a DOI, an ISBN, or BibTeX, RIS or CSL-JSON (Zotero exports all three)');
  // a source, written by hand, formatted by citeproc-js
  await f.selectOption('#f_type', 'article').catch(() => {});
  await f.fill('#f_author', 'Shannon, Claude E.'); await f.fill('#f_title', 'A Mathematical Theory of Communication');
  await f.fill('#f_container', 'Bell System Technical Journal'); await f.fill('#f_vol', '27'); await f.fill('#f_iss', '3'); await f.fill('#f_year', '1948'); await f.fill('#f_pages', '379-423');
  await f.click('#addBtn'); await f.waitForSelector('#list .src .ref'); await p.waitForTimeout(700);
  const ref = () => f.$eval('#list .src .ref', e => e.textContent.trim());
  const r1 = await ref();
  ok(/Shannon, C\. E\. \(1948\)\. A Mathematical Theory of Communication\. Bell System Technical Journal, 27\(3\), 379–423/.test(r1), 'formatted by citeproc-js in APA 7: ' + r1);
  // the style, shared with Clavis's Cite
  await f.selectOption('#citeStyle', 'oscola'); await p.waitForTimeout(800);
  const r2 = await ref();
  ok(r2 !== r1 && /Shannon/.test(r2) && /\(1948\) 27/.test(r2), 'OSCOLA, Oxford’s own style: ' + r2);
  ok(await p.evaluate(() => LV.ui.citeStyle()) === 'oscola', 'one style for Fontes and Clavis’s Cite: Cite follows (oscola)');
  await f.selectOption('#citeStyle', 'apa'); await p.waitForTimeout(600);
  // pass 1047: a saved source corrected in place
  const edit = await f.$('#list .src button:has-text("Edit")');
  ok(!!edit, 'each source has its Edit key (Carpe Diem’s pass 1047)');
  await edit.click(); await p.waitForTimeout(200);
  ok(/Save changes/.test(await f.textContent('#addBtn')) && await f.$eval('#f_title', e => e.value) === 'A Mathematical Theory of Communication', 'Edit fills the form, and the key reads Save changes');
  await f.fill('#f_year', '1949'); await f.click('#addBtn'); await p.waitForTimeout(800);
  ok(await f.$$eval('#list .src', l => l.length) === 1 && /\(1949\)/.test(await ref()) && /Add to the well/.test(await f.textContent('#addBtn')), 'Save changes: corrected in its place, no copy made (' + await ref() + ')');
  await (await f.$('#list .src button:has-text("Edit")')).click(); await p.waitForTimeout(150);
  await f.press('#f_title', 'Escape'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.fontes.isOpen()) && /Add to the well/.test(await f.textContent('#addBtn')), 'Escape while correcting puts the form back and Fontes stays open');
  // import: BibTeX, as Zotero exports it
  await f.fill('#impText', '@book{turing1950,\n  author = {Turing, Alan M.},\n  title = {Computing Machinery and Intelligence},\n  publisher = {Oxford University Press},\n  year = {1950}\n}');
  await f.click('#impBtn'); await p.waitForTimeout(900);
  ok(/1 source added/.test(await f.textContent('#impStatus')) && await f.$$eval('#list .src', l => l.length) === 2, 'BibTeX brought in: ' + (await f.textContent('#impStatus')));
  ok(await p.evaluate(() => /2 sources/.test(document.getElementById('fontes-n').textContent)), 'the room’s count follows (' + await p.textContent('#fontes-n') + ')');
  // export: RIS for Zotero, EndNote and Mendeley
  const dl = p.waitForEvent('download'); await f.click('#bibBar button:has-text("Export RIS")'); const d = await dl;
  const ris = fs.readFileSync(await d.path(), 'utf8');
  ok(d.suggestedFilename() === 'fontes.ris' && /TY  - JOUR/.test(ris) && /TY  - BOOK/.test(ris) && /Turing/.test(ris), 'Export RIS: both sources, for Zotero, EndNote and Mendeley (' + d.suggestedFilename() + ')');
  // the look-up asks the "stay offline" switch first
  await p.evaluate(() => LV.set('offlineOnly', true));
  await f.fill('#impText', '10.1002/j.1538-7305.1948.tb01338.x'); await f.click('#impBtn'); await p.waitForTimeout(500);
  ok(/offline/i.test(await f.textContent('#impStatus')), 'set to stay offline, a DOI is not looked up: ' + (await f.textContent('#impStatus')));
  await f.fill('#doiInput', '10.1002/j.1538-7305.1948.tb01338.x'); await f.click('#doiBtn'); await p.waitForTimeout(300);
  ok(/switched off in Display/.test(await f.textContent('#status')), 'the DOI key asks too: ' + (await f.textContent('#status')));
  await p.evaluate(() => LV.set('offlineOnly', false));
  await p.screenshot({ path: out + '/fontes-parity.png' });
  await p.evaluate(() => { LV.fontes.close(); localStorage.removeItem('fontes_sources'); localStorage.removeItem('clavis_style'); });
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
