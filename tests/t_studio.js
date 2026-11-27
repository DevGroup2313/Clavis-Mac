/* Clavis build 131: the Author Studio, with Troubleshoot first. Her words (26 November 2026): "I want an Author Studio with a troubleshooting
   page built into the Clavis app. I want full agency and Authorship over the Clavis app ... in the Clavis app itself through the Author Studio".
   node tests/t_studio.js URL OUT_DIR */
const { chromium } = require('playwright');
const fs = require('fs');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const HEAD = 'What are you looking for?', MINE = 'What shall we find today?';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => { if (!/studio probe error/.test(String(e))) errs.push('page: ' + String(e)); });
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::|studio probe error/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  const U = url + (url.includes('?') ? '&' : '?') + 'nosw';
  await p.goto(U); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const heading = () => p.evaluate(() => { const n = [...document.querySelectorAll('main h1, main .title')].find(e => e.offsetParent); return n ? n.textContent.trim() : ''; });
  const checked = () => p.waitForFunction(() => LV.studio.state().checked && !document.querySelector('#st-check[disabled]') && !document.querySelector('.st-sg.wait'), null, { timeout: 40000 });

  // the door: the Menu, before About, as in Ingenium
  await p.click('#bar-menu'); await p.waitForSelector('#mn-studio');
  const rows = await p.$$eval('.sheet .mn .mn-row', l => l.map(e => e.id));
  ok(rows.indexOf('mn-studio') >= 0 && rows.indexOf('mn-studio') === rows.indexOf('mn-about') - 1, 'the Menu holds the Author Studio, just before About (' + rows.slice(-3).join(', ') + ')');
  await p.click('#mn-studio'); await p.waitForSelector('#cv-studio');
  const rail = await p.$$eval('#cv-studio .st-room', l => l.map(e => e.id.slice(5) + (e.getAttribute('aria-selected') === 'true' ? '*' : '')));
  ok(rail.join(',') === 'trouble*,editor,words,names,look,log', 'its rail: Troubleshoot first and open, then the Editor, Words, Names, Look and the Change log (' + rail.join(',') + ')');

  // Troubleshoot: every check answers, the gauge moves, a line unfolds
  await checked();
  const st = await p.evaluate(() => LV.studio.state());
  const n = Object.keys(st.results).length, s = Object.values(st.results).map(r => r.s);
  ok(n >= 20 && s.every(x => /^(ok|look|bad|off)$/.test(x)), 'Check everything: ' + n + ' checks, each fine, to look at, wrong or not here (' + ['ok', 'look', 'bad', 'off'].map(k => k + ' ' + s.filter(x => x === k).length).join(', ') + ')');
  ok(st.results.copy.s === 'ok' && /131|13\d/.test(st.results.copy.v), 'this copy names its build (' + st.results.copy.v + ')');
  ok(st.results.desk.s === 'ok' && st.results.page.s === 'ok', 'the page is whole and carries the Desk’s apps');
  ok(['wiki', 'crossref', 'openalex', 'ddg'].every(k => st.results[k] && st.results[k].s !== 'wait'), 'each source is asked once and answers or says it did not');
  const needle = await p.$eval('#st-needle', e => e.style.transform);
  ok(/rotate\(/.test(needle) && !/rotate\(-90/.test(needle), 'the gauge’s needle points at the whole (' + needle + ')');
  const tally = await p.textContent('#st-tally');
  ok(/Fine/.test(tally) && /Look at this/.test(tally) && /Wrong/.test(tally), 'the tally in words, not colour alone: ' + tally.replace(/\s+/g, ' '));
  await p.click('#st-c-seal'); await p.waitForSelector('[data-row="seal"] .st-why');
  ok(/Why:/.test(await p.textContent('[data-row="seal"] .st-why')), 'a line unfolds to say why and what to do');
  await p.screenshot({ path: out + '/studio-trouble.png' });
  // what went wrong: an error thrown in the page is kept and listed
  await p.evaluate(() => setTimeout(() => { throw new Error('studio probe error'); }, 0)); await p.waitForTimeout(300);
  await p.click('#st-check'); await checked();
  ok(/script error/.test((await p.evaluate(() => LV.studio.state().results.errs.v))) && /studio probe error/.test(await p.textContent('#st-errs')), 'a script error is kept, counted and listed under What went wrong');
  // her words, saved as a file
  await p.fill('#st-note', 'The Scholarly tab stayed empty for a book title.');
  const dl = p.waitForEvent('download'); await p.click('#st-save-report'); const d = await dl;
  const txt = fs.readFileSync(await d.path(), 'utf8');
  ok(/clavis-troubleshoot-\d{4}-\d\d-\d\d\.txt/.test(d.suggestedFilename()) && /Troubleshoot report/.test(txt) && /stayed empty for a book title/.test(txt) && /studio probe error/.test(txt) && /\[Fine\] /.test(txt),
    'Save as a file: the report with her words, the checks, the errors and the device (' + d.suggestedFilename() + ')');

  // the Editor's four doors
  await p.click('#st-r-editor'); ok((await p.$$('.st-kind')).length === 4, 'the Editor asks what is being changed: four doors');
  await p.click('#st-k-words'); ok(await p.evaluate(() => LV.studio.state().room === 'words'), 'its door opens Words');

  // words pressed on the page
  await p.click('#st-pick');
  ok(await p.evaluate(() => document.documentElement.classList.contains('cv-st-pick') && document.documentElement.classList.contains('cv-st-docked')), 'Edit words on the page docks the studio, with Clavis live beside it');
  const hb = await p.locator('main >> text=' + HEAD).first().boundingBox();
  await p.mouse.click(hb.x + 40, hb.y + hb.height / 2); await p.waitForSelector('#cv-st-pop');
  ok(await p.evaluate(() => location.hash.replace(/^#\/?/, '') === '' || /^home/.test(location.hash.replace(/^#\//, ''))), 'the press opens the small editor and does nothing else (still on Home)');
  await p.fill('#st-pop-ta', MINE); await p.click('#st-pop-save'); await p.waitForTimeout(250);
  ok(await heading() === MINE, 'saved: Clavis says it her way (' + await heading() + ')');
  await p.click('#st-pick'); await p.waitForTimeout(150);
  await p.screenshot({ path: out + '/studio-words.png' });
  // drawn again: on Home it stays rewritten; the words typed in the search box are hers and stay as typed
  await p.evaluate(() => LV.go('library')); await p.waitForTimeout(300); await p.evaluate(() => LV.go('home')); await p.waitForTimeout(400);
  ok(await heading() === MINE, 'drawn again, Home keeps her words');
  await p.fill('#q', HEAD).catch(async () => { await p.fill('input[type="search"]', HEAD); });
  ok(await p.evaluate(h => [...document.querySelectorAll('main input')].some(i => i.value === h), HEAD), 'what is typed in the search box is never rewritten');
  await p.evaluate(() => { const i = document.querySelector('main input'); if (i) i.value = ''; });
  // after a reload, at start
  await p.reload(); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); await p.waitForTimeout(400);
  ok(await heading() === MINE, 'kept on this device: after a reload Clavis starts with her words');
  // in French, the rewrite made in English leaves the French as built
  await p.evaluate(() => { LV.set('lang', 'fr'); LV.ui.bar(); LV.ui.render(); }); await p.waitForTimeout(400);
  ok(await heading() !== MINE, 'a rewrite is kept for the language it was made in (French as built: ' + await heading() + ')');
  await p.evaluate(() => { LV.set('lang', 'en'); LV.ui.bar(); LV.ui.render(); }); await p.waitForTimeout(400);
  // Find words, and Restore
  await p.evaluate(() => LV.studio.open('words')); await p.waitForSelector('#st-find');
  await p.fill('#st-find', 'recent searches appear'); await p.waitForSelector('#st-found .st-item', { timeout: 8000 });
  const hits = await p.$$eval('#st-found .st-item .st-now', l => l.map(e => e.textContent));
  ok(hits.some(x => /recent searches appear here/.test(x)), 'Find words searches every sentence Clavis says (' + hits.length + ' found)');
  ok(await p.$$eval('#st-mine .st-item', l => l.length) === 1, 'Your words lists the rewrite, with Rewrite and Restore');
  await p.click('#st-mine .st-item .key.ghost'); await p.waitForTimeout(250);
  ok(await heading() === HEAD, 'Restore: Clavis says it as built again');

  // Names
  await p.click('#st-r-names'); await p.fill('#st-n-travel', 'Journeys'); await p.click('#st-nk-travel'); await p.waitForTimeout(200);
  await p.fill('#st-n-app', 'Clavis Studium'); await p.click('#st-nk-app'); await p.waitForTimeout(300);
  await p.click('#st-close'); await p.click('#bar-menu'); await p.waitForSelector('#mn-travel');
  ok(/Journeys/.test(await p.textContent('#mn-travel')), 'a room renamed: the Menu says Journeys');
  ok(await p.$eval('.brand b', e => e.textContent) === 'Clavis Studium' && /Clavis Studium/.test(await p.title()), 'the app renamed: in the bar and the window’s title (' + await p.title() + ')');
  await p.keyboard.press('Escape');

  // Look: the gold thread, and the letters
  await p.evaluate(() => LV.studio.open('look')); await p.waitForSelector('#st-l-goldDay');
  await p.$eval('#st-l-goldDay', e => { e.value = '#a07a3c'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(200);
  ok((await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--gw').trim().replace(/\s/g, ''))) === '160,122,60', 'the gold thread by day takes her shade at once (--gw 160,122,60)');
  await p.selectOption('#st-l-head', 'georgia'); await p.waitForTimeout(150);
  ok(/^\s*Georgia/.test(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--serif'))), 'the headings’ letters change at once (Georgia first)');
  await p.screenshot({ path: out + '/studio-look.png' });

  // the Change log, and Undo
  await p.click('#st-r-log');
  const logN = await p.$$eval('#st-log .st-item', l => l.length);
  ok(logN >= 6, 'the Change log holds every change, newest first (' + logN + ')');
  await p.click('#st-undo-last'); await p.waitForTimeout(150);
  ok(/^\s*'?Clavis Cormorant/.test(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--serif'))), 'Undo the last change: the headings’ letters as built again (Cormorant)');
  // Export all, Reset all, Import all, and the reset undone
  const dl2 = p.waitForEvent('download'); await p.click('#st-export'); const d2 = await dl2; const file = await d2.path();
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok(data.kind === 'clavis-author-studio' && data.words.length === 2 && data.look.goldDay === '#a07a3c', 'Export all: one file with the names and the look (' + d2.suggestedFilename() + ')');
  await p.click('#st-reset'); ok(/Press again/.test(await p.textContent('#st-reset')), 'Reset all asks twice');
  await p.click('#st-reset'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.studio.state().changes === 0 && document.querySelector('.brand b').textContent === 'Clavis' && getComputedStyle(document.documentElement).getPropertyValue('--gw').trim().replace(/\s/g, '') === '190,156,92'),
    'Reset all: Clavis as it was built (its name, its Champagne gold)');
  const fc = p.waitForEvent('filechooser'); await p.click('#st-import'); await (await fc).setFiles(file); await p.waitForTimeout(500);
  ok(await p.evaluate(() => LV.studio.state().changes === 3 && document.querySelector('.brand b').textContent === 'Clavis Studium'), 'Import all brings the file’s changes back');
  await p.click('#st-r-log'); await p.click('#st-log .st-item .key'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.studio.state().changes === 0), 'Undo in the log: the import undone, back to the reset');
  // whatever the log's order, an Undo of the reset brings everything back
  await p.evaluate(() => { const r = [...document.querySelectorAll('#st-log .st-item')].find(e => /^Reset all/.test(e.querySelector('.st-now').textContent) && e.querySelector('.key')); if (r) r.querySelector('.key').click(); });
  await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.studio.state().changes >= 3), 'and the reset undone brings everything back (' + await p.evaluate(() => LV.studio.state().changes) + ' changes)');

  // docked beside Clavis, then Esc
  await p.click('#st-dock'); await p.waitForTimeout(250);
  const dock = await p.evaluate(() => ({ w: document.getElementById('cv-studio').getBoundingClientRect().width, on: document.documentElement.classList.contains('cv-st-docked'), m: getComputedStyle(document.body).marginRight }));
  ok(dock.on && dock.w <= 461 && parseInt(dock.m) >= 400, 'Show Clavis beside: the studio docks at the right, Clavis live beside it (' + Math.round(dock.w) + ' px)');
  await p.screenshot({ path: out + '/studio-docked.png' });
  await p.click('#st-r-trouble'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(!(await p.$('#cv-studio')) && !(await p.evaluate(() => document.documentElement.classList.contains('cv-st-docked'))), 'Esc closes the studio, and Clavis takes the whole window again');
  // Display and settings opens it at Troubleshoot
  await p.evaluate(() => LV.ui.settings()); await p.waitForSelector('.sheet .findset'); await p.fill('.sheet .findset', 'troubleshoot'); await p.waitForSelector('#set-trouble');
  await p.click('#set-trouble'); await p.waitForSelector('#cv-studio');
  ok(await p.evaluate(() => LV.studio.state().room === 'trouble'), 'Display and settings, Author Studio: Troubleshoot opens it');
  await p.keyboard.press('Escape');
  // tidy: as built for the other tests
  await p.evaluate(() => { localStorage.removeItem('clavis_author'); localStorage.removeItem('clavis_errors'); });
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
