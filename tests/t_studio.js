/* Clavis build 131: the Author Studio, with Troubleshoot first. Her words (26 November 2026): "I want an Author Studio with a troubleshooting
   page built into the Clavis app. I want full agency and Authorship over the Clavis app ... in the Clavis app itself through the Author Studio".
   Build 136, her words (28 November 2026): "The Author Studio looks a little off right now, I want full parity with Ingenium, do not take any
   shortcuts please." Ingenium's studio part for part (its r236, r329, r353 and r226), in Clavis's colours. Build 137, her words: "Please
   redesign the pages of the Author Studio, they look really plain and boring ... It needs to look more interactive and inviting to use";
   then "I approve of the previews"; and "replace the tan ugly colour check look with the wisteria colour".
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
  const mine = /studio probe error|studio boom/;
  p.on('pageerror', e => { if (!mine.test(String(e))) errs.push('page: ' + String(e)); });
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text()) && !mine.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  const U = url + (url.includes('?') ? '&' : '?') + 'nosw';
  const ready = () => p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p.goto(U); await ready();
  const heading = () => p.evaluate(() => { const n = [...document.querySelectorAll('main h1, main .title')].find(e => e.offsetParent); return n ? n.textContent.trim() : ''; });
  const checked = () => p.waitForFunction(() => LV.studio.state().checked && !document.querySelector('#st-check[disabled]') && !document.querySelector('.ts-st.wait'), null, { timeout: 40000 });
  const cv = (name) => p.evaluate(n => getComputedStyle(document.documentElement).getPropertyValue(n).trim().replace(/\s/g, ''), name);
  const reload = async () => { await p.reload(); await ready(); await p.waitForTimeout(400); };

  // the door: the Menu, before About, as in Ingenium
  await p.click('#bar-menu'); await p.waitForSelector('#mn-studio');
  const rows = await p.$$eval('.sheet .mn .mn-row', l => l.map(e => e.id));
  ok(rows.indexOf('mn-studio') >= 0 && rows.indexOf('mn-studio') === rows.indexOf('mn-about') - 1, 'the Menu holds the Author Studio, just before About (' + rows.slice(-3).join(', ') + ')');
  await p.click('#mn-studio'); await p.waitForSelector('#cv-studio');
  const rail = await p.$$eval('#cv-studio .st-room', l => l.map(e => e.id.slice(5) + (e.getAttribute('aria-selected') === 'true' ? '*' : '')));
  ok(rail.join(',') === 'trouble*,editor,page,words,names,menu,look,adds,log', 'its rail, as Ingenium’s: Troubleshoot first and open, the Editor, The page (build 220), Words, Names, Menu (its Side bar), Look, Additions, the Change log (' + rail.join(',') + ')');
  ok(/New/.test(await p.textContent('#st-r-trouble .st-new')), 'Troubleshoot carries its New, as in Ingenium');
  // Ingenium's measures, read from its page (r236, r353), in Clavis's own keys
  const m = await p.evaluate(() => { const g = s => document.querySelector(s), cs = s => getComputedStyle(g(s)); return {
    pills: [...document.querySelectorAll('#cv-studio .st-top .st-pill')].map(e => e.textContent).join('|'), pillH: g('#st-export').getBoundingClientRect().height,
    rail: g('#st-rail').getBoundingClientRect().width, top: g('#cv-studio .st-top').getBoundingClientRect().height, kick: cs('#cv-studio .st-kick').textTransform + ' ' + g('#cv-studio .st-kick').textContent,
    title: cs('#st-h').fontFamily, close: cs('#st-close').backgroundImage, prim: getComputedStyle(document.documentElement).getPropertyValue('--prim-face').trim(),
    kept: g('#st-kept').textContent, slot: cs('#st-r-trouble').boxShadow, bg: cs('#st-r-trouble').backgroundColor }; });
  ok(m.pills === 'Show Clavis beside|Export all|Import all|Reset all|Close', 'its top bar: Show Clavis beside, Export all, Import all, Reset all, Close (' + m.pills + ')');
  ok(Math.abs(m.pillH - 26) <= 1 && Math.abs(m.rail - 200) <= 1 && m.top >= 43, 'Ingenium’s measures: 26 px pills, a 200 px rail, a 44 px top bar (' + [Math.round(m.pillH), Math.round(m.rail), Math.round(m.top)].join(', ') + ')');
  ok(/uppercase Author Studio/.test(m.kick) && /Cormorant/.test(m.title), 'each room under its kicker, AUTHOR STUDIO, and its title in Clavis’s serif');
  ok(/gradient/.test(m.close) && /^linear-gradient/.test(m.prim), 'Close is Clavis’s own primary key');
  ok(/All changes kept/.test(m.kept) && /on this device/.test(m.kept), 'All changes kept · on this device');
  ok(/inset/.test(m.slot) && m.bg !== 'rgb(255, 255, 255)', 'the room she is in is pressed into the rail, no white key (her word on Ingenium’s rail)');

  // Troubleshoot: every check answers, the gauge moves, a line unfolds
  await checked();
  const st = await p.evaluate(() => LV.studio.state());
  const n = Object.keys(st.results).length, s = Object.values(st.results).map(r => r.s);
  ok(n >= 21 && s.every(x => /^(ok|look|bad|off)$/.test(x)), 'Check everything: ' + n + ' checks, each fine, worth a look, wrong or not here (' + ['ok', 'look', 'bad', 'off'].map(k => k + ' ' + s.filter(x => x === k).length).join(', ') + ')');
  const PASS = String(JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'app.json'), 'utf8')).pass);
  ok(st.results.copy.s === 'ok' && st.results.copy.v.indexOf('Build ' + PASS) >= 0, 'this copy names its build, read from app.json (' + st.results.copy.v + ')');
  ok(st.results.desk.s === 'ok' && st.results.page.s === 'ok', 'the page is whole and carries the Desk’s apps');
  ok(st.results.layers && st.results.layers.s === 'ok', 'her layers have their line, as in Ingenium’s check (' + (st.results.layers && st.results.layers.v) + ')');
  ok(['wiki', 'crossref', 'openalex', 'ddg'].every(k => st.results[k] && st.results[k].s !== 'wait'), 'each source is asked once and answers or says it did not');
  ok(await p.$$eval('#st-groups .ts-grp', l => l.length) === 4, 'the checks in four groups, each a raised card with its mark');
  const needle = await p.$eval('#st-needle', e => e.style.transform);
  ok(/rotate\(/.test(needle) && !/rotate\(-80/.test(needle), 'the gauge’s needle leans toward what was found (' + needle + ')');
  const tally = await p.textContent('#st-tally');
  ok(/fine/.test(tally) && /worth a look/.test(tally) && /wrong/.test(tally), 'the tally in words, not colour alone: ' + tally.replace(/\s+/g, ' '));
  await p.click('#st-c-seal'); await p.waitForTimeout(200);
  ok(await p.$eval('#st-c-seal', e => e.getAttribute('aria-expanded') === 'true' && getComputedStyle(e.nextElementSibling).display === 'block' && /Fold/.test(e.textContent)), 'a line unfolds to say why and what to do (Why becomes Fold)');
  const chips = await p.$$eval('#st-ts .ts-chip, #st-ts .ts-st', l => l.map(e => getComputedStyle(e).color + '|' + getComputedStyle(e).backgroundColor));
  const reddish = c => { const m2 = /rgba?\((\d+), (\d+), (\d+)/.exec(c); if (!m2) return false; const [r, g, bl] = [+m2[1], +m2[2], +m2[3]]; return (r > 150 && g < 100 && bl < 100) || (g > r + 40 && g > bl + 25); };
  ok(chips.every(x => !x.split('|').some(reddish)), 'no red and no green anywhere in it: fine in slate, worth a look in gold, wrong in plum');
  await p.screenshot({ path: out + '/studio-trouble.png' });
  // what went wrong: an error thrown in the page is kept and listed
  await p.evaluate(() => setTimeout(() => { throw new Error('studio probe error'); }, 0)); await p.waitForTimeout(300);
  await p.click('#st-check'); await checked();
  ok(/script error/.test((await p.evaluate(() => LV.studio.state().results.errs.v))) && /studio probe error/.test(await p.textContent('#st-errs')), 'a script error is kept, counted and listed under What went wrong');
  // her words, with what she ticks, saved as a file
  ok((await p.$$eval('#st-ts .ts-tick[role="checkbox"]', l => l.length)) === 4, 'Sent with it: four ticks, as Ingenium’s');
  await p.fill('#st-note', 'The Scholarly tab stayed empty for a book title.');
  const dl = p.waitForEvent('download'); await p.click('#st-save-report'); const d = await dl;
  const txt = fs.readFileSync(await d.path(), 'utf8');
  ok(/clavis-troubleshoot-\d{4}-\d\d-\d\d\.txt/.test(d.suggestedFilename()) && /Troubleshoot report/.test(txt) && /stayed empty for a book title/.test(txt) && /studio probe error/.test(txt) && /\[Fine\] /.test(txt),
    'Save it as a file: the report with her words, the checks, the errors and the device (' + d.suggestedFilename() + ')');

  // the Editor: five kinds, raised tiles with their room's mark, leaning toward the pointer
  await p.click('#st-r-editor'); await p.waitForTimeout(600);
  ok((await p.$$('.st-tile')).length === 6 && (await p.$$('.st-tile .st-disc svg')).length === 6, 'the Editor: six tiles to start from, each with its mark on a disc');
  ok(!!(await p.$('#st-mine .st-stat')) && !!(await p.$('#st-lately')), 'beside them, Your Clavis and Lately');
  ok(await p.$eval('#cv-studio .st-card', e => getComputedStyle(e).animationName === 'stRaise' && /inset/.test(getComputedStyle(e).boxShadow)), 'its cards are raised slabs that rise in, one after another');
  const kb = await (await p.$('#st-k-look')).boundingBox(); await p.mouse.move(kb.x + kb.width * .85, kb.y + kb.height * .2); await p.waitForTimeout(450);
  const lean = await p.$eval('#st-k-look', e => ({ ry: e.style.getPropertyValue('--st-ry'), tr: getComputedStyle(e).transform }));
  ok(parseFloat(lean.ry) > 1 && /matrix3d/.test(lean.tr), 'a tile leans toward the pointer and lifts (' + lean.ry + ')');
  await p.screenshot({ path: out + '/studio-editor.png' });
  await p.click('#st-k-names'); ok(await p.evaluate(() => LV.studio.state().room === 'names'), 'a tile opens its room');
  await p.click('#st-r-words'); await p.waitForSelector('#st-pick');
  ok(await p.$$eval('#st-pickcard .st-steps li', l => l.length) === 3, 'Words says how, in three steps, beside its key');

  // words pressed on the page
  await p.click('#st-pick');
  ok(await p.evaluate(() => document.documentElement.classList.contains('cv-st-pick') && document.documentElement.classList.contains('cv-st-docked')), 'Edit words on the page docks the studio, with Clavis live beside it');
  ok(/Press any words in Clavis to rewrite them/.test(await p.textContent('#cv-st-pickbar')), 'the pick bar says how, and how to stop (Esc, or Done)');
  const hb = await p.locator('main >> text=' + HEAD).first().boundingBox();
  await p.mouse.click(hb.x + 40, hb.y + hb.height / 2); await p.waitForSelector('#cv-st-pop');
  ok(await p.evaluate(() => location.hash.replace(/^#\/?/, '') === '' || /^home/.test(location.hash.replace(/^#\//, ''))), 'the press opens the small editor and does nothing else (still on Home)');
  ok(await p.$eval('#st-pop-orig', e => e.textContent) === HEAD && !!(await p.$('#st-pop-all')) && /Keep it/.test(await p.textContent('#st-pop-save')), 'Ingenium’s small editor: the words as built, Everywhere these exact words appear, Keep it');
  await p.fill('#st-pop-ta', MINE); await p.click('#st-pop-save'); await p.waitForTimeout(250);
  ok(await heading() === MINE, 'kept: Clavis says it her way (' + await heading() + ')');
  await p.click('#st-pick-done'); await p.waitForTimeout(150);
  await p.screenshot({ path: out + '/studio-words.png' });
  // drawn again: on Home it stays rewritten; the words typed in the search box are hers and stay as typed
  await p.evaluate(() => LV.go('library')); await p.waitForTimeout(300); await p.evaluate(() => LV.go('home')); await p.waitForTimeout(400);
  ok(await heading() === MINE, 'drawn again, Home keeps her words');
  await p.evaluate(() => LV.studio.close());
  await p.fill('#q', HEAD).catch(async () => { await p.fill('input[type="search"]', HEAD); });
  ok(await p.evaluate(h => [...document.querySelectorAll('main input')].some(i => i.value === h), HEAD), 'what is typed in the search box is never rewritten');
  await p.evaluate(() => { const i = document.querySelector('main input'); if (i) i.value = ''; });
  await reload();
  ok(await heading() === MINE, 'kept on this device: after a reload Clavis starts with her words');
  await p.evaluate(() => { LV.set('lang', 'fr'); LV.ui.bar(); LV.ui.render(); }); await p.waitForTimeout(400);
  ok(await heading() !== MINE, 'a rewrite is kept for the language it was made in (French as built: ' + await heading() + ')');
  await p.evaluate(() => { LV.set('lang', 'en'); LV.ui.bar(); LV.ui.render(); }); await p.waitForTimeout(400);
  // Find words, and Restore
  await p.evaluate(() => LV.studio.open('words')); await p.waitForSelector('#st-find');
  await p.fill('#st-find', 'recent searches appear'); await p.waitForSelector('#st-hits .st-row', { timeout: 8000 });
  const hits = await p.$$eval('#st-hits .st-row', l => l.map(e => e.textContent));
  ok(hits.some(x => /recent searches appear here/.test(x)) && (await p.$$('#st-hits .st-row .where')).length > 0, 'Find words searches every sentence Clavis says, each with where it says it (' + hits.length + ' found)');
  ok(await p.$$eval('#st-yours .st-row', l => l.length) === 1 && /Home/.test(await p.textContent('#st-yours .st-row .where')), 'Your words lists the rewrite where it is made, old struck through, new in bold, with Rewrite and Restore');
  await p.click('#st-yours .st-row [data-act="restore"]'); await p.waitForTimeout(250);
  await p.evaluate(() => LV.studio.close());
  ok(await heading() === HEAD, 'Restore: Clavis says it as built again');

  // Names: Clavis's name, and each room's name, its line in the Menu, its title
  await p.evaluate(() => LV.studio.open('names')); await p.waitForSelector('#st-n-app');
  const commit = async (sel, v) => { await p.fill(sel, v); await p.press(sel, 'Enter'); await p.waitForTimeout(300); };
  const pickRoom = async (k) => { await p.click('#st-nr-' + k); await p.waitForSelector('#st-roomed[data-room="' + k + '"]'); };
  ok((await p.$$('#cv-studio .st-roomrow')).length >= 16, 'every room in one list, each opened beside it, one at a time');
  await commit('#st-n-app', 'Clavis Studium');
  ok(await p.$eval('#cv-studio .st-brandname', e => e.textContent) === 'Clavis Studium', 'Clavis’s name, shown as it will read');
  await pickRoom('travel'); await commit('#st-n-travel', 'Journeys');
  ok(/Journeys/.test(await p.textContent('#st-roomed .st-np-row')) && !!(await p.$('#st-nr-travel .st-dot')), 'its Menu row shows the new name, and the list marks the room renamed');
  await pickRoom('library'); await commit('#st-n-library-line', 'All I keep');
  await pickRoom('history'); await commit('#st-n-history-title', 'The trail');
  await p.click('#st-close'); await p.click('#bar-menu'); await p.waitForSelector('#mn-travel');
  ok(/Journeys/.test(await p.textContent('#mn-travel')) && /All I keep/.test(await p.textContent('#mn-library small')), 'a room renamed: the Menu says Journeys, and Your library’s line says All I keep');
  ok(await p.$eval('.brand b', e => e.textContent) === 'Clavis Studium' && /Clavis Studium/.test(await p.title()), 'the app renamed: in the bar and the window’s title (' + await p.title() + ')');
  await p.keyboard.press('Escape');
  await p.evaluate(() => LV.go('history')); await p.waitForTimeout(400);
  ok(await heading() === 'The trail', 'a room’s own title: History is headed The trail');
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(300);

  // Menu (Ingenium's Side bar): the order of the rooms in each group, and which it shows; the bar follows
  await p.evaluate(() => LV.studio.open('menu')); await p.waitForSelector('#st-mm');
  ok(await p.$$eval('#st-mm .st-mm-row', l => ['display', 'home', 'studio'].every(r => { const e = l.find(x => x.dataset.room === r); return e && !!e.querySelector('.st-lockic') && !e.querySelector('.st-switch'); })), 'the Menu in miniature: Display, Home and the Author Studio always stay (locked), so the way back is never hidden');
  /* build 173: Fontes is among the apps now; the rooms are Home, Your library, Travel, Interpres, History */
  await p.focus('#st-mm .st-mm-row[data-room="travel"] .st-grip'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  ok(await p.$$eval('#st-mm ul[data-group="rooms"] .st-mm-row', l => l.map(e => e.dataset.room).join(',')) === 'home,travel,library,interpres,history', 'its handle and ↑ move Travel before your library');
  ok(await p.evaluate(() => { const a = document.activeElement, r = a && a.closest && a.closest('.st-mm-row'); return !!r && r.dataset.room === 'travel'; }), 'and the handle keeps the focus, to move it again');
  const hg = await (await p.$('#st-mm .st-mm-row[data-room="history"] .st-grip')).boundingBox(), lg = await (await p.$('#st-mm .st-mm-row[data-room="library"]')).boundingBox();
  await p.mouse.move(hg.x + hg.width / 2, hg.y + hg.height / 2); await p.mouse.down(); await p.mouse.move(hg.x + hg.width / 2, lg.y + 3, { steps: 14 }); await p.mouse.up(); await p.waitForTimeout(400);
  ok(await p.$$eval('#st-mm ul[data-group="rooms"] .st-mm-row', l => l.map(e => e.dataset.room).join(',')) === 'home,travel,history,library,interpres', 'dragged by its handle, History goes where it is let go');
  await p.click('#st-show-history'); await p.waitForTimeout(250);
  ok(await p.$eval('#st-show-history', e => e.getAttribute('aria-checked') === 'false') && await p.$eval('#st-mm .st-mm-row[data-room="history"]', e => e.classList.contains('off')), 'its switch hides History');
  ok(/rgb\(125, 79, 134\)|rgb\(97, 56, 106\)/.test(await p.$eval('#st-show-library', e => getComputedStyle(e).backgroundImage)), 'a switch that is on is Wisteria, not the faded gold');
  await p.click('#st-close'); await p.click('#bar-menu'); await p.waitForSelector('#mn-travel');
  const mo = await p.evaluate(() => { const ids = [...document.querySelectorAll('.sheet .mn .mn-row')].map(e => e.id); return { order: ids.indexOf('mn-travel') < ids.indexOf('mn-library'), hid: document.getElementById('mn-history').classList.contains('st-hid') && !document.getElementById('mn-history').offsetParent,
    bar: (() => { const t = document.getElementById('bar-travel'), f = document.getElementById('bar-library'), hs = document.getElementById('bar-history'); return !!(t && f && hs && (t.compareDocumentPosition(f) & 4) && hs.classList.contains('st-hid')); })() }; });
  ok(mo.order && mo.hid, 'the Menu follows: Travel before your library, History hidden');
  ok(mo.bar, 'and the bar too: its Travel key before Library, its History key hidden');
  await p.keyboard.press('Escape');
  await p.evaluate(() => LV.studio.open('menu')); await p.click('#st-side-reset'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !document.querySelector('.st-hid#bar-history') && JSON.stringify(LV.studio.state().side) === '{}'), 'The order it was built with, every room shown: as built again');

  // Look: ready looks, the accent, the gold thread, the letters, the keys' depth
  await p.evaluate(() => LV.studio.open('look')); await p.waitForSelector('#st-l-goldDay');
  ok((await p.$$('#cv-studio .st-lookcard')).length === 6, 'six ready looks, each a little Clavis, made of Clavis’s own shades');
  ok(!!(await p.$('#st-preview .st-pv-h')), 'Clavis in miniature beside them, changing as she chooses');
  await p.$eval('#st-l-accent', e => { e.value = '#3b5278'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(200);
  ok(await cv('--t-ink') === '#3b5278', 'the accent colour takes her shade at once (--t-ink #3b5278)');
  await p.click('#st-pre-3'); await p.waitForTimeout(250);
  ok(await cv('--gw') === '154,150,166' && await cv('--t-ink') === '#4f4b5a', 'a ready look sets its parts at once (Pewter: the silver thread, its ink)');
  await p.click('#st-pre-0'); await p.waitForTimeout(250);
  ok(await cv('--gw') === '190,156,92' && await cv('--t-ink') === '#61386a', 'Clavis’s own brings back the look it was built with (Champagne, Wisteria)');
  await p.$eval('#st-l-goldDay', e => { e.value = '#a07a3c'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(200);
  ok(await cv('--gw') === '160,122,60', 'the gold thread by day takes her shade at once (--gw 160,122,60)');
  await p.click('#st-depth-deep'); await p.waitForTimeout(200);
  ok(await p.$eval('#bar-menu', e => getComputedStyle(e).getPropertyValue('--lip').trim()) === '4px', 'Deep: the keys stand deeper (a small key’s lip 4 px)');
  await p.click('#st-f-head-georgia'); await p.waitForTimeout(200);
  ok(/^\s*Georgia/.test(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--serif'))), 'the headings’ letters change at once (Georgia first)');
  ok(/Cinzel/.test(await p.$eval('#st-f-head-cinzel .st-aa', e => getComputedStyle(e).fontFamily)), 'the letters are shown in themselves');
  await p.screenshot({ path: out + '/studio-look.png' });

  // the Change log, and Undo
  await p.click('#st-r-log');
  const logN = await p.$$eval('#st-log .st-row', l => l.length);
  ok(logN >= 9, 'the Change log holds every change, newest first (' + logN + ')');
  await p.click('#st-undo-last'); await p.waitForTimeout(150);
  ok(/^\s*'?Clavis Cormorant/.test(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--serif'))), 'Undo the last change: the headings’ letters as built again (Cormorant)');
  // Export all, Reset all (asked first), Import all, and the reset undone
  const dl2 = p.waitForEvent('download'); await p.click('#st-export'); const d2 = await dl2; const file = await d2.path();
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok(data.kind === 'clavis-author-studio' && data.words.length === 4 && data.look.goldDay === '#a07a3c' && data.look.depth === 'deep' && data.layers && Array.isArray(data.layers.pages),
    'Export all: one file with the names, the look, the Menu and the layers (' + d2.suggestedFilename() + ')');
  await p.click('#st-reset'); await p.waitForSelector('#cv-st-ask');
  ok(/Reset all of the studio’s changes/.test(await p.textContent('#cv-st-ask')) && /Your layers stay/.test(await p.textContent('#cv-st-ask')), 'Reset all asks first, in the studio’s own card, and says the layers stay');
  await p.click('#st-ask-no'); ok(await p.evaluate(() => LV.studio.state().changes > 0 && !document.getElementById('cv-st-ask')), 'Keep them: nothing changes');
  await p.click('#st-reset'); await p.click('#st-ask-yes'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.studio.state().changes === 0 && document.querySelector('.brand b').textContent === 'Clavis' && getComputedStyle(document.documentElement).getPropertyValue('--gw').trim().replace(/\s/g, '') === '190,156,92'),
    'Reset all: Clavis as it was built (its name, its Champagne gold)');
  const fc = p.waitForEvent('filechooser'); await p.click('#st-import'); await (await fc).setFiles(file); await p.waitForTimeout(500);
  ok(await p.evaluate(() => LV.studio.state().changes === 6 && document.querySelector('.brand b').textContent === 'Clavis Studium'), 'Import all brings the file’s changes back (' + await p.evaluate(() => LV.studio.state().changes) + ')');
  await p.click('#st-r-log'); await p.click('#st-log .st-row .key'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.studio.state().changes === 0), 'Undo in the log: the import undone, back to the reset');
  await p.evaluate(() => { const r = [...document.querySelectorAll('#st-log .st-row')].find(e => /^Reset all/.test(e.querySelector('.st-what').textContent) && e.querySelector('.key')); if (r) r.querySelector('.key').click(); });
  await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.studio.state().changes >= 6), 'and the reset undone brings everything back (' + await p.evaluate(() => LV.studio.state().changes) + ' changes)');
  await p.evaluate(() => { localStorage.removeItem('clavis_author'); }); await reload();

  // Additions: her layers (Ingenium's Your layers)
  await p.evaluate(() => LV.studio.open('adds')); await p.waitForSelector('#st-layers');
  const ltiles = await p.$$eval('#cv-studio .st-ltile b', l => l.map(e => e.textContent));
  ok(ltiles.join('|') === 'Pages|Sections|Scripts|Styles|Hidden' && await p.$eval('#st-lt-pages', e => e.getAttribute('aria-selected') === 'true'), 'her layers: five tiles, Pages, Sections, Scripts, Styles, Hidden, the chosen one pressed in');
  await p.click('#st-add-pages'); await p.fill('#st-lf-name', 'Reading list'); await p.fill('#st-lf-html', '<!doctype html><h1 id="x">My reading list</h1>'); await p.click('#st-lf-keep'); await p.waitForTimeout(200);
  const pid = await p.evaluate(() => { const r = document.querySelector('#cv-studio .st-item[data-item]'); return r ? r.getAttribute('data-item') : ''; });
  ok(!!pid && /Reading list/.test(await p.textContent('#cv-studio .st-lcards')) && (await p.$$('#cv-studio .st-item [data-act]')).length >= 4, 'Add a page: a card with its switch, Open, Edit and Remove');
  await p.click('#st-close'); await p.click('#bar-menu'); await p.waitForSelector('#mn-mine-' + pid);
  ok(/Your pages/.test(await p.textContent('.sheet .mn')), 'its key is in the Menu, under Your pages');
  await p.click('#mn-mine-' + pid); await p.waitForSelector('.st-mine-frame');
  const fr = await p.$eval('.st-mine-frame', e => ({ sb: e.getAttribute('sandbox'), doc: e.srcdoc }));
  ok(fr.sb === 'allow-scripts allow-forms allow-popups allow-modals' && /My reading list/.test(fr.doc) && /<base target="_blank">/.test(fr.doc), 'her page opens in a frame of its own, apart from her data, its links opening a new window');
  ok(/Reading list/.test(await p.textContent('#crumbs')), 'and its way back names it: Home › Reading list');
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(300);
  await p.evaluate(() => LV.studio.open('adds')); await p.click('#st-lt-sections'); await p.click('#st-add-sections');
  await p.fill('#st-lf-title', 'My reminders'); await p.fill('#st-lf-body', '**Read** the abstract first\n- Keep what I cite'); await p.click('#st-lf-keep'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => { const c = document.querySelector('main .cv-lyr'); return !!c && c.querySelector('h2').textContent === 'My reminders' && c.querySelector('.cv-lyr-md b').textContent === 'Read' && !!c.querySelector('li') && !!c.previousElementSibling && c.previousElementSibling.id === 'hero'; }),
    'Add a section: on Home, at the top, under the search, in written text');
  await p.click('#st-lt-styles'); await p.click('#st-add-styles'); await p.fill('#st-lf-name', 'Wide titles'); await p.fill('#st-lf-css', '.hq { letter-spacing: 6px; }'); await p.click('#st-lf-keep'); await p.waitForTimeout(200);
  ok(await p.$eval('main h1.hq', e => getComputedStyle(e).letterSpacing) === '6px', 'Add a style: it wins over Clavis’s own at once');
  await p.click('#st-lt-scripts'); await p.click('#st-add-scripts'); await p.fill('#st-lf-name', 'Mark it'); await p.fill('#st-lf-code', 'document.documentElement.setAttribute("data-mine","1");'); await p.click('#st-lf-keep'); await p.waitForTimeout(200);
  await p.click('#cv-studio .st-item [data-act="run"]'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-mine') === '1'), 'Add a script, Run it now: it runs inside Clavis');
  await p.click('#st-add-scripts'); await p.fill('#st-lf-name', 'Broken'); await p.fill('#st-lf-code', 'throw new Error("studio boom");'); await p.click('#st-lf-keep'); await p.waitForTimeout(200);
  await p.click('#cv-studio .st-lcards .st-item:last-child [data-act="run"]'); await p.waitForTimeout(300);
  ok(/stopped with an error: studio boom/.test(await p.textContent('#cv-studio .st-lcards')), 'a script that stops says so, with its error');
  await p.click('#st-lt-hide'); await p.waitForSelector('#st-card-kept'); await p.click('#st-card-kept'); await p.waitForTimeout(250);
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => { const k = document.querySelector('.bcase .bc-bay[data-card="kept"]'); return (!k || getComputedStyle(k).display === 'none') && document.querySelectorAll('.bcase .bc-bay:not([data-card="kept"])').length === 2; }),
    'Hidden: Home’s folder Kept on this device set aside (its bay of the bookcase, build 175), the other two kept');
  await p.screenshot({ path: out + '/studio-additions.png' });
  // a layer removed, and brought back from the Change log
  await p.click('#st-lt-pages'); await p.click('#cv-studio .st-item [data-act="remove"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => LV.studio.state().layers.pages === 0), 'Remove: the page goes');
  await p.click('#st-r-log'); await p.click('#st-log .st-row .key'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => LV.studio.state().layers.pages === 1), 'Undo in the Change log brings it back');
  // after a reload her layers are there, her scripts run as Clavis starts
  await p.evaluate(() => LV.studio.close()); await reload();
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-mine') === '1' && !!document.querySelector('main .cv-lyr') && getComputedStyle(document.querySelector('main h1.hq')).letterSpacing === '6px'),
    'at the next start: her script ran, her section and her style are in place');
  // a start without her layers, asked for
  await p.evaluate(() => LV.studio.open('adds')); await Promise.all([p.waitForNavigation(), p.click('#st-safe')]); await ready(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => LV.studio.state().safe === 'asked' && !document.querySelector('main .cv-lyr') && !document.getElementById('cv-st-layers') && document.documentElement.getAttribute('data-mine') !== '1'),
    'Start without your layers: Clavis as it was built, her layers kept aside');
  await p.evaluate(() => LV.studio.open('adds'));
  ok(/as you asked/.test(await p.textContent('#st-safe-note')), 'and the studio says so, with Start with your layers again');
  await Promise.all([p.waitForNavigation(), p.click('#st-safe-off')]); await ready(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => LV.studio.state().safe === '' && !!document.querySelector('main .cv-lyr')), 'Start with your layers again: they are back');
  // a start that stopped while one of her scripts ran: the next is without them, and says which
  await p.evaluate(() => localStorage.setItem('clavis_layers_boot', JSON.stringify({ at: Date.now(), running: 'c', name: 'Loop' }))); await reload();
  ok(await p.evaluate(() => LV.studio.state().safe === 'stopped:Loop' && !document.querySelector('main .cv-lyr')), 'a start that stopped while a script ran: the next starts without her layers');
  await p.evaluate(() => LV.studio.open('trouble')); await checked();
  ok(await p.evaluate(() => { const r = LV.studio.state().results.layers; return r.s === 'look' && /Loop/.test(r.why); }), 'and Troubleshoot names the script it stopped on');
  await Promise.all([p.waitForNavigation(), p.evaluate(() => LV.studio.safeStart(false))]); await ready(); await p.waitForTimeout(300);

  // docked beside Clavis, by night, then Esc
  await p.evaluate(() => { LV.set('dress', 'night'); LV.studio.open('editor'); }); await p.waitForTimeout(300);
  await p.click('#st-dock'); await p.waitForTimeout(400);
  const dock = await p.evaluate(() => ({ w: document.getElementById('cv-studio').getBoundingClientRect().width, on: document.documentElement.classList.contains('cv-st-docked'), m: getComputedStyle(document.body).marginRight,
    rail: document.getElementById('st-rail').getBoundingClientRect().width, tip: document.getElementById('st-r-words').getAttribute('title') || document.getElementById('st-r-words').getAttribute('data-tip') }));
  ok(dock.on && Math.abs(dock.w - 480) <= 1 && parseInt(dock.m) >= 470, 'Show Clavis beside: the studio docks at the right (480 px), Clavis live beside it');
  ok(Math.abs(dock.rail - 52) <= 1 && dock.tip === 'Words', 'docked, the rail is its 52 px of marks, each named under the pointer');
  ok(await p.$eval('#cv-studio .st-card', e => getComputedStyle(e).backgroundImage !== 'none' && !/255, 255, 255/.test(getComputedStyle(e).backgroundImage)), 'by night its slabs are Clavis’s night paper');
  await p.screenshot({ path: out + '/studio-docked.png' });
  await p.click('#st-r-trouble'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(!(await p.$('#cv-studio')) && !(await p.evaluate(() => document.documentElement.classList.contains('cv-st-docked'))), 'Esc closes the studio, and Clavis takes the whole window again');
  await p.evaluate(() => LV.set('dress', 'day'));
  // the doors: Display and settings (Ingenium's door in Settings), and the pen in the full bar, before About
  await p.evaluate(() => LV.ui.settings()); await p.waitForSelector('.sheet .findset'); await p.fill('.sheet .findset', 'author studio'); await p.waitForSelector('#set-trouble');
  ok(/Open the Author Studio/.test(await p.textContent('#set-studio')) && /Edit words on the page/.test(await p.textContent('#set-pick')), 'Display’s door: Open the Author Studio, Edit words on the page (and Troubleshoot)');
  await p.click('#set-trouble'); await p.waitForSelector('#cv-studio');
  ok(await p.evaluate(() => LV.studio.state().room === 'trouble'), 'Troubleshoot opens it at Troubleshoot');
  await p.keyboard.press('Escape');
  ok(await p.evaluate(() => { const k = document.getElementById('bar-studio'); return !!k && k.nextElementSibling && k.nextElementSibling.id === 'bar-about' && /Studio/.test(k.textContent) && !!k.querySelector('svg'); }), 'the pen, Studio, stands before About in the full bar, as in Ingenium’s');
  // tidy: as built for the other tests
  await p.evaluate(() => { ['clavis_author', 'clavis_errors', 'clavis_layers', 'clavis_layers_safe', 'clavis_layers_boot'].forEach(k => localStorage.removeItem(k)); });
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
