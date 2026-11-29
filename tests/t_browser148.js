/* Clavis build 148: the browser made whole, her review of build 147 (29 November 2026): "I don't want to see any scroll bars inside of
   Clavis' browser ... show the apps logos on the tabs next to the website's name ... the browser's night mode to be applied to the website
   ... my sticky notes float and open over the website page ... adding the side emoji buttons to the websites pages ... see my browser history
   and clear my cookies and caches ... the browser should have its own new tab page and all of the missing features and functions".
   The page's side, the app's bridge stood in for (GitHub's Mac and PC drive the real app: platforms/desktop/app.py, tabs_test):
   each tab's logo; the New tab and what it does with an address or words; pinning, the tab's menu, dragging; Find, zoom and print; night
   told to the app and chosen in Display; on the Mac, Clavis clear over the page (the side buttons and the notes on it, the app told
   where Clavis has something to press); on Windows, the column as before; Clear browsing data; the History of pages; the tabs kept and
   the pinned ones brought back; French and Kreyòl.  node tests/t_browser148.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAIklEQVR42mNkYPhfz0AEYBxVSF8FjKMKRxWOKhxVOKpwVCEAeVgP8bQdcR4AAAAASUVORK5CYII=';
const BRIDGE = (float) => {
  window.__T = []; let next = 1;
  const rec = (name, ...a) => { window.__T.push([name, ...a]); };
  window.pywebview = { api: {
    browse: (u) => { rec('browse', u); return Promise.resolve(true); },
    open_url: (u) => { rec('open_url', u); return Promise.resolve(true); },
    write_clipboard: (t) => { rec('write_clipboard', t); return Promise.resolve(true); },
    read_clipboard: () => Promise.resolve(''),
    system_dark: () => Promise.resolve(null),
    app_info: () => Promise.resolve({ app: 'Clavis', build: '148', shell: 'desktop' }),
    tabs_hello: () => { rec('tabs_hello'); return Promise.resolve({ ok: true, platform: float ? 'darwin' : 'win32', win: 1, tabs: [], active: 0,
      features: { icons: true, dark: true, find: true, print: true, zoom: true, clear: true, float: float, downloads: true } }); },
    tabs_open: (u, act) => { rec('tabs_open', u, act); return Promise.resolve(next++); },
    tabs_close: (id, n) => { rec('tabs_close', id, n); return Promise.resolve(true); },
    tabs_show: (id) => { rec('tabs_show', id); return Promise.resolve(true); },
    tabs_go: (id, w) => { rec('tabs_go', id, w); return Promise.resolve(true); },
    tabs_load: (id, u) => { rec('tabs_load', id, u); return Promise.resolve(true); },
    tabs_layout: (r) => { rec('tabs_layout', r); return Promise.resolve(true); },
    tabs_lower: (on) => { rec('tabs_lower', on); return Promise.resolve(true); },
    tabs_window: (u) => { rec('tabs_window', u); return Promise.resolve(true); },
    tabs_theme: (o) => { rec('tabs_theme', o); return Promise.resolve(true); },
    tabs_clear: (o) => { rec('tabs_clear', o); return Promise.resolve({ ok: true }); },
    tabs_find: (id, q, back) => { rec('tabs_find', id, q, back); return Promise.resolve(q ? { count: 3, found: true } : { count: 0 }); },
    tabs_print: (id) => { rec('tabs_print', id); return Promise.resolve(true); },
    tabs_zoom: (id, how) => { rec('tabs_zoom', id, how); return Promise.resolve(null); },
    tabs_solid: (o) => { rec('tabs_solid', o); return Promise.resolve(true); },
    tabs_downloads_folder: () => { rec('tabs_downloads_folder'); return Promise.resolve(true); } } };
};
(async () => {
  const b = await chromium.launch();
  async function open(float) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await mock.install(ctx);
    await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
    await ctx.addInitScript(BRIDGE, float);
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
    await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 });
    await p.waitForTimeout(600);
    return { p, ctx, errs };
  }
  const { p, ctx, errs } = await open(true);
  const calls = (name) => p.evaluate((n) => window.__T.filter(c => c[0] === n), name);
  const last = async (name) => { const c = await calls(name); return c[c.length - 1]; };
  const clear = () => p.evaluate(() => { window.__T.length = 0; });

  console.log('1. each tab wears its site\'s own logo');
  const a = await p.evaluate(() => LV.tabs.open('https://example.com/a', {})); await p.waitForTimeout(200);
  ok(await p.evaluate((id) => !!document.querySelector('#tabstrip .ctab[data-id="' + id + '"] .tab-ic, #tabstrip .ctab[data-id="' + id + '"] .tab-spin'), a), 'until the logo comes: a letter, or the turning mark');
  await p.evaluate(([id, src]) => LV.tabs.native({ t: 'icon', id: id, src: src, url: 'https://example.com/a' }), [a, PNG]); await p.waitForTimeout(200);
  ok(await p.evaluate((id) => { const i = document.querySelector('#tabstrip .ctab[data-id="' + id + '"] img.tab-fav'); return !!i && /^data:image\/png/.test(i.src); }, a), 'the site\'s logo stands in its tab, next to its name');
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://example.com/a', title: 'Example A', loading: false }), a); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !!document.querySelector('.cv-site .cv-addr-fav img')), 'and in the address, beside the page\'s address');
  await p.evaluate(() => LV.tabs.native({ t: 'icon', id: 1, src: 'javascript:alert(1)' })); await p.waitForTimeout(150);
  ok(await p.evaluate(() => [...document.querySelectorAll('#tabstrip img')].every(i => /^data:image\//.test(i.getAttribute('src')))), 'a logo is only ever a picture');

  console.log('2. the History keeps the page');
  await p.waitForTimeout(400);
  const hist = await p.evaluate(() => LV.hist.all().then(a => a.filter(e => e.kind === 'page').map(e => e.url + '|' + e.title)));
  ok(hist.includes('https://example.com/a|Example A'), 'a page a tab finishes showing goes into the History (' + hist.join(', ') + ')');

  console.log('3. the New tab: its own start page; the address stays in the bar, as in every browser');
  await clear(); await p.keyboard.press('Control+t'); await p.waitForTimeout(600);
  const nt = await p.evaluate(() => ({ newt: LV.tabs.isNew(), view: !!document.querySelector('body.cv-newtab #cv-newtab'), box: !!document.querySelector('#cv-newtab .nt-box, #cv-newtab input'), home: getComputedStyle(document.getElementById('main')).display,
    row: getComputedStyle(document.querySelector('#bar .cv-site')).display, focus: document.activeElement === document.querySelector('#bar .cv-addr'), ph: document.querySelector('#bar .cv-addr').placeholder,
    heads: [...document.querySelectorAll('#cv-newtab .nt-h2')].map(x => x.textContent), tab: (document.querySelector('#tabstrip .ctab.on .tab-t') || {}).textContent,
    freq: [...document.querySelectorAll('#cv-newtab .nt-s-freq .nt-name')].map(x => x.textContent) }));
  ok(nt.newt && nt.view && !nt.box && nt.home === 'none', 'Ctrl T: the New tab of its own, with no box in its middle; the search\'s Home is not shown');
  ok(nt.row === 'flex' && nt.focus && nt.ph === 'Search with Clavis or enter a website name', 'the address is in Clavis\'s bar, ready for a website\'s name or words');
  ok(nt.tab === 'New tab' && ['Favourites', 'Frequently visited', 'Reading list', 'Closed tabs', 'Privacy'].every(x => nt.heads.includes(x)), 'the start page: favourites, frequently visited, reading list, closed tabs, privacy (' + nt.heads + ')');
  ok(nt.freq.includes('Example'), 'the sites visited, each with its logo (' + nt.freq + ')');
  ok((await calls('tabs_show')).some(c => c[1] === 0), 'the page\'s web view stands aside while the New tab shows');
  await p.keyboard.type('exam'); await p.waitForTimeout(500);
  const sg = await p.evaluate(() => [...document.querySelectorAll('#cv-suggest .sg-i')].map(b => b.dataset.kind + ':' + b.querySelector('.sg-t').textContent));
  ok(sg.some(x => /^search:Search with Clavis: exam/.test(x)) && sg.some(x => /^(page|tab):.*Example A/.test(x)), 'as she types, suggestions: a search with Clavis, and the pages she visited (' + sg.join(' | ') + ')');
  await p.screenshot({ path: path.join(out, 'b148-newtab.png') });
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  const before = await p.evaluate(() => LV.tabs.list().map(t => t.id));
  const at = before.indexOf(await p.evaluate(() => LV.tabs.active()));
  await p.fill('#bar .cv-addr', 'wikipedia.org'); await p.press('#bar .cv-addr', 'Enter'); await p.waitForTimeout(400);
  const after = await p.evaluate(() => ({ ids: LV.tabs.list().map(t => t.id), act: LV.tabs.active(), newt: LV.tabs.isNew() }));
  ok(/^\["tabs_open","https:\/\/wikipedia\.org\/?",true\]$/.test(JSON.stringify(await last('tabs_open'))) && after.ids[at] === after.act && after.act > 0 && !after.newt,
    'a website\'s name opens the page in that same tab, in its place');
  await p.keyboard.press('Control+t'); await p.waitForTimeout(300);
  await p.fill('#bar .cv-addr', 'lantern history'); await p.press('#bar .cv-addr', 'Enter'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => LV.tabs.active() === 0 && !LV.tabs.list().some(t => t.internal) && LV.route().path === 'search' && LV.route().p.q === 'lantern history'),
    'words are searched in Clavis\'s own tab, and the New tab goes');

  console.log('3b. favourites, the favourites bar, Share and the downloads');
  await p.evaluate((id) => LV.tabs.show(id), a); await p.waitForTimeout(300);
  await p.click('#bar .cv-star'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelector('#bar .cv-star').getAttribute('aria-pressed') === 'true' && LV.tabs.favs.has('https://example.com/a')), 'the star keeps the page among her favourites');
  ok(await p.evaluate(() => [...document.querySelectorAll('#cv-favbar .fb-i .fb-t')].map(x => x.textContent).includes('Example A')), 'it stands in the favourites bar, under the address, with its logo');
  const hb = await p.evaluate(() => { const f = document.getElementById('cv-favbar').getBoundingClientRect(), h = document.getElementById('tab-hole').getBoundingClientRect(); return [Math.round(f.bottom), Math.round(h.top)]; });
  ok(hb[1] >= hb[0], 'and the page starts under the favourites bar (' + hb + ')');
  await p.keyboard.press('Control+t'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => [...document.querySelectorAll('#cv-newtab .nt-s-fav .nt-name')].map(x => x.textContent).includes('Example A')), 'the start page shows it among the favourites, as a large tile');
  await p.evaluate(() => LV.tabs.close(LV.tabs.active())); await p.evaluate((id) => LV.tabs.show(id), a); await p.waitForTimeout(250);
  await clear(); await p.click('#bar .cv-sharekey'); await p.waitForTimeout(200);
  const sh = await p.evaluate(() => [...document.querySelectorAll('.cv-share-menu .cv-tm-i')].map(x => x.textContent));
  ok(['Copy link', 'Email the link', 'Add to the reading list', 'Open in your browser'].every(x => sh.includes(x)), 'Share: copy the link, email it, the reading list, the device\'s browser (' + sh + ')');
  await p.click('.cv-share-menu .cv-tm-i:has-text("Add to the reading list")'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => (LV.later.list || []).some(l => l.url === 'https://example.com/a')), 'the reading list keeps it');
  ok(!(await p.evaluate(() => !document.querySelector('#bar .cv-dlkey').hidden)), 'no downloads key until a file comes');
  await p.evaluate(() => LV.tabs.native({ t: 'download', state: 'start', name: 'paper.pdf' })); await p.waitForTimeout(200);
  ok(await p.evaluate(() => { const k = document.querySelector('#bar .cv-dlkey'); return !k.hidden && k.classList.contains('busy') && k.querySelector('.cv-dl-n').textContent === '1'; }), 'a file on its way: the downloads key, with how many');
  await p.evaluate(() => LV.tabs.native({ t: 'download', state: 'done', name: 'paper.pdf', where: 'Downloads' })); await p.waitForTimeout(200);
  await p.click('#bar .cv-dlkey'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => /paper\.pdf/.test(document.querySelector('.cv-dl-menu').textContent) && /Saved in Downloads/.test(document.querySelector('.cv-dl-menu').textContent)), 'its list says it is saved in Downloads');
  await clear(); await p.click('.cv-dl-menu .cv-tm-i'); await p.waitForTimeout(150);
  ok((await calls('tabs_downloads_folder')).length === 1, 'and Show the Downloads folder asks the app to open it');

  console.log('4. a tab\'s own menu: pin, duplicate, close the others; and dragging');
  await p.evaluate((id) => LV.tabs.show(id), a); await p.waitForTimeout(200);
  await p.click('#tabstrip .ctab[data-id="' + a + '"] .tab-main', { button: 'right' }); await p.waitForTimeout(200);
  const items = await p.evaluate(() => [...document.querySelectorAll('.cv-tabmenu .cv-tm-i')].map(x => x.textContent));
  ok(items.includes('Pin this tab') && items.includes('Duplicate') && items.includes('Close the other tabs') && items.includes('Close the tabs to the right'), 'a right press opens the tab\'s menu (' + items.join(' | ') + ')');
  await p.click('.cv-tabmenu .cv-tm-i:has-text("Pin this tab")'); await p.waitForTimeout(200);
  ok(await p.evaluate((id) => { const w = [...document.querySelectorAll('#tabstrip .ctab:not(.tab-clavis)')]; return w[0] && +w[0].dataset.id === id && w[0].classList.contains('pinned') && !w[0].querySelector('.tab-x'); }, a),
    'pinned: it stands first, its logo alone, with no ×');
  await clear(); await p.click('#tabstrip .ctab[data-id="' + a + '"] .tab-main', { button: 'right' }); await p.waitForTimeout(150);
  await p.click('.cv-tabmenu .cv-tm-i:has-text("Duplicate")'); await p.waitForTimeout(250);
  ok((await calls('tabs_open')).some(c => c[1] === 'https://example.com/a'), 'Duplicate opens the same page again');
  await p.evaluate(() => LV.tabs.open('https://example.org/c', {})); await p.waitForTimeout(250);
  const order0 = await p.evaluate(() => [...document.querySelectorAll('#tabstrip .ctab:not(.tab-clavis):not(.pinned)')].map(w => +w.dataset.id));
  const r0 = await p.evaluate((id) => document.querySelector('#tabstrip .ctab[data-id="' + id + '"] .tab-main').getBoundingClientRect().toJSON(), order0[order0.length - 1]);
  const rf = await p.evaluate((id) => document.querySelector('#tabstrip .ctab[data-id="' + id + '"] .tab-main').getBoundingClientRect().toJSON(), order0[0]);
  await p.mouse.move(r0.x + 20, r0.y + 10); await p.mouse.down(); await p.mouse.move(r0.x - 30, r0.y + 10, { steps: 4 }); await p.mouse.move(rf.x + 8, rf.y + 10, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
  const order1 = await p.evaluate(() => [...document.querySelectorAll('#tabstrip .ctab:not(.tab-clavis):not(.pinned)')].map(w => +w.dataset.id));
  ok(order1[0] === order0[order0.length - 1] && order1.length === order0.length, 'a tab dragged along the strip takes its new place (' + order0 + ' → ' + order1 + ')');
  await clear(); await p.click('#tabstrip .ctab[data-id="' + a + '"] .tab-main', { button: 'right' }); await p.waitForTimeout(150);
  await p.click('.cv-tabmenu .cv-tm-i:has-text("Close the other tabs")'); await p.waitForTimeout(300);
  ok(await p.evaluate((id) => LV.tabs.list().filter(t => t.id > 0).map(t => t.id).join() === String(id), a) && (await calls('tabs_close')).length >= 2, 'Close the other tabs leaves this one (and the pinned)');

  console.log('5. Find on the page, the zoom, print');
  await p.evaluate((id) => LV.tabs.show(id), a); await p.waitForTimeout(200); await clear();
  await p.keyboard.press('Control+f'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !!document.querySelector('#tab-find .cv-find-in') && document.activeElement === document.querySelector('#tab-find .cv-find-in')), 'Ctrl F: the search on this page, under the bar');
  await p.keyboard.type('lan'); await p.waitForTimeout(500);
  ok(JSON.stringify(await last('tabs_find')) === '["tabs_find",' + a + ',"lan",false]' && await p.evaluate(() => document.querySelector('#tab-find .cv-find-n').textContent) === '3 on the page', 'the app finds the words in the page, and says how many');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(!(await p.evaluate(() => !!document.getElementById('tab-find'))) && JSON.stringify(await last('tabs_find')) === '["tabs_find",' + a + ',"",false]', 'Escape closes it, and the page\'s marks go');
  await p.evaluate((id) => LV.tabs.native({ t: 'zoom', id: id, z: 1.1 }), a); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const z = document.querySelector('.cv-site .cv-zoom'); return z && !z.hidden && z.textContent === '110 %'; }), 'a page zoomed shows its zoom in the address');
  await p.click('.cv-site .cv-zoom'); await p.waitForTimeout(150);
  ok(JSON.stringify(await last('tabs_zoom')) === '["tabs_zoom",' + a + ',"zoom0"]', 'pressed, it goes back to actual size');
  await p.keyboard.press('Control+p'); await p.waitForTimeout(150);
  ok(JSON.stringify(await last('tabs_print')) === '["tabs_print",' + a + ']', 'Ctrl P prints the page');
  await p.click('.cv-site .cv-more'); await p.waitForTimeout(200);
  const more = await p.evaluate(() => [...document.querySelectorAll('.cv-more-menu .cv-tm-i span')].map(x => x.textContent));
  ok(['Find on this page', 'Print…', 'Zoom in', 'Zoom out', 'Actual size', 'History', 'Clear browsing data…'].every(x => more.includes(x)), 'the ⋯ key: find, print, zoom, History, clearing (' + more.join(' | ') + ')');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);

  console.log('6. night is the page\'s too');
  await clear(); await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(500);
  ok((await calls('tabs_theme')).some(c => c[1].night === true && c[1].pages === 'auto'), 'Night: the app is told, so the page is dark too');
  await p.evaluate(() => LV.tabs.show(0)); await p.evaluate(() => LV.ui.settings()); await p.waitForTimeout(400); await p.click('#set-all').catch(() => {}); await p.waitForTimeout(300);
  const seg = await p.evaluate(() => { const g = [...document.querySelectorAll('.sheet .seg')].find(x => /As each site offers/.test(x.textContent)); return g ? [...g.querySelectorAll('button')].map(b => b.textContent.trim()) : null; });
  ok(seg && seg.join('|') === 'Follow Clavis|As each site offers|As they are', 'Display: Pages by Day and Night (' + seg + ')');
  await clear(); await p.evaluate(() => { const g = [...document.querySelectorAll('.sheet .seg')].find(x => /As each site offers/.test(x.textContent)); g.querySelectorAll('button')[1].click(); }); await p.waitForTimeout(300);
  ok((await calls('tabs_theme')).some(c => c[1].night === true && c[1].pages === 'site'), 'As each site offers: the app is told');
  await p.click('.sheet .sh-x'); await p.waitForTimeout(250);
  await p.evaluate(() => { LV.set('pageDark', 'auto'); LV.set('dress', 'day'); }); await p.waitForTimeout(300);

  console.log('7. on the Mac, Clavis clear over the page: the side buttons and the notes on it');
  await p.evaluate((id) => LV.tabs.show(id), a); await p.waitForTimeout(400); await clear();
  const fl = await p.evaluate(() => { const hh = document.getElementById('tab-hole').getBoundingClientRect(), f = document.getElementById('fabs').getBoundingClientRect();
    return { float: document.body.classList.contains('cv-float'), clear: document.documentElement.classList.contains('cv-clear'), bg: getComputedStyle(document.body).backgroundColor,
      holeR: Math.round(innerWidth - hh.right), fabsIn: f.right <= hh.right + 1 && f.left > hh.left, hole: getComputedStyle(document.getElementById('tab-hole')).backgroundColor }; });
  ok(fl.float && fl.clear && fl.holeR === 0 && /rgba\(0, 0, 0, 0\)|transparent/.test(fl.bg) && /rgba\(0, 0, 0, 0\)|transparent/.test(fl.hole), 'the page runs to the window\'s edge, and Clavis is clear over it (' + JSON.stringify(fl) + ')');
  ok(fl.fabsIn, 'the side buttons stand on the page itself');
  await p.evaluate(() => LV.schedae.create()); await p.waitForTimeout(900);
  const note = await p.evaluate(() => { const c = document.querySelector('#sticky-pins .sticky-note'), hh = document.getElementById('tab-hole').getBoundingClientRect(); if (!c) return null; const r = c.getBoundingClientRect();
    return { shown: getComputedStyle(document.getElementById('sticky-pins')).display !== 'none', over: r.left >= hh.left && r.right <= hh.right && r.bottom > hh.top + 20, docked: document.body.classList.contains('cv-dock'), r: [Math.floor(r.left), Math.floor(r.top), Math.ceil(r.width), Math.ceil(r.height)] }; });
  ok(note && note.shown && note.over && !note.docked, 'a pinned note floats over the page, where she puts it, not in a column (' + JSON.stringify(note) + ')');
  await p.waitForTimeout(600);
  const sol = await last('tabs_solid');
  ok(sol && sol[1].rects.some(r => note && Math.abs(r[0] - note.r[0]) <= 2 && Math.abs(r[1] - note.r[1]) <= 2) && sol[1].modal === false, 'the app is told where the note is, so a press there is the note\'s and elsewhere the page\'s');
  await p.screenshot({ path: path.join(out, 'b148-float-note.png') });
  await clear(); await p.evaluate(() => LV.ui.settings()); await p.waitForTimeout(700);
  ok((await calls('tabs_solid')).some(c => c[1].modal === true) && !(await calls('tabs_lower')).length, 'Display opens over the live page (no still picture); the sheet takes every press while open');
  await p.click('.sheet .sh-x'); await p.waitForTimeout(700);
  ok((await last('tabs_solid'))[1].modal === false, 'closed, the presses go to the page again');
  await p.click('.cv-site .cv-dockkey'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('sticky-pins')).display === 'none'), 'the Notes key puts the notes away from over the page, and brings them back');
  await p.click('.cv-site .cv-dockkey'); await p.waitForTimeout(200);
  await p.evaluate(() => LV.schedae.list().slice().forEach(n => LV.schedae.remove(n.id, true))); await p.waitForTimeout(500);

  console.log('8. Clear browsing data');
  await clear(); await p.click('.cv-site .cv-more'); await p.waitForTimeout(150); await p.click('.cv-more-menu .cv-tm-i:has-text("Clear browsing data")'); await p.waitForTimeout(400);
  const cs = await p.evaluate(() => ({ title: (document.querySelector('.sheet h2') || {}).textContent, rows: [...document.querySelectorAll('.cv-clear-sheet .cb-row b')].map(b => b.textContent), segs: [...document.querySelectorAll('.cv-clear-sheet .cb-range button')].map(b => b.textContent) }));
  ok(cs.title === 'Clear browsing data' && cs.rows.join('|') === 'The History: searches and pages|Cookies and site data|Cached pictures and files' && cs.segs.join('|') === 'The last hour|Today|The last 7 days|Everything', 'what can be cleared, and from when (' + JSON.stringify(cs) + ')');
  await p.check('#cb-cookies'); await p.click('.cv-clear-sheet .cb-range button:has-text("Everything")'); await p.click('#cb-go'); await p.waitForTimeout(700);
  ok(JSON.stringify(await last('tabs_clear')) === '["tabs_clear",{"cookies":true,"cache":true}]', 'the app clears the sites\' cookies, data and cache');
  ok((await p.evaluate(() => LV.hist.all().then(a => a.length))) === 0 && await p.evaluate(() => /Cleared/.test(document.getElementById('lv-toast').textContent)), 'and the History is cleared, from the time chosen');
  ok(await p.evaluate(() => LV.lib && typeof LV.lib.load === 'function'), 'Clavis\'s own library is not part of it');

  console.log('9. the History room: each page with its logo, and the clearing');
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://example.com/z', title: 'Zed', loading: false }), a); await p.waitForTimeout(400);
  await p.evaluate(() => { LV.tabs.show(0); LV.go('history'); }); await p.waitForTimeout(600);
  ok(await p.evaluate(() => !!document.querySelector('.trail .hist-page img.tab-fav, .trail .hist-page .tab-ic') && !!document.getElementById('hist-clear-data')), 'a page in the History wears its logo; Clear browsing data is there');

  console.log('10. the tabs kept, and the pinned ones back at the next start');
  await p.waitForTimeout(1200);
  const kept = await p.evaluate(() => LV.db.get('meta', 'tabs-session-w1').then(s => s && s.tabs));
  ok(Array.isArray(kept) && kept.some(t => t.pinned && t.url === 'https://example.com/z'), 'the open tabs are kept, with which are pinned (' + JSON.stringify(kept) + ')');
  await p.evaluate(() => { window.__T.length = 0; }); await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 }); await p.waitForTimeout(1200);
  ok((await calls('tabs_open')).some(c => c[1] === 'https://example.com/z' && c[2] === false), 'at the next start the pinned tab comes back, quietly');
  await p.keyboard.press('Control+t'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.querySelector('#cv-newtab .nt-last') || /From last time/.test(document.querySelector('#cv-newtab .nt-last').textContent)), 'the New tab offers the others from last time, when there were any');
  await p.click('#cv-newtab .nt-custom'); await p.waitForTimeout(200);
  const cu = await p.evaluate(() => [...document.querySelectorAll('.nt-cust .nt-ck span')].map(x => x.textContent));
  ok(cu.includes('Privacy') && cu.includes('The favourites bar under the address'), 'Customise: what the start page shows, and the favourites bar (' + cu + ')');
  await p.evaluate(() => { const l = [...document.querySelectorAll('.nt-cust .nt-ck')].find(x => /Privacy/.test(x.textContent)); l.querySelector('input').click(); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.querySelector('#cv-newtab .nt-pgrid') && LV.S.ntShow.priv === false), 'a part put away stays away');
  await p.evaluate(() => { LV.S.ntShow = {}; LV.save(); });
  await p.evaluate(() => LV.tabs.close(LV.tabs.active()));

  console.log('11. French and Kreyòl');
  const W = {};
  for (const l of ['fr', 'ht']) { await p.evaluate((l) => { LV.set('lang', l); LV.ui.bar(); }, l); await p.keyboard.press('Control+t'); await p.waitForTimeout(400);
    W[l] = await p.evaluate(() => [document.querySelector('#cv-newtab .nt-h2').textContent, document.querySelector('#tabstrip .ctab.on .tab-t').textContent, document.querySelector('#bar .cv-addr').placeholder]); await p.evaluate(() => LV.tabs.close(LV.tabs.active())); }
  ok(W.fr.join('|') === 'Favoris|Nouvel onglet|Chercher avec Clavis ou saisir un nom de site' && W.ht.join('|') === 'Favori|Nouvo onglè|Chèche ak Clavis oswa tape non yon sit', 'the New tab in French and Kreyòl (' + W.fr + ' / ' + W.ht + ')');
  await p.evaluate(() => LV.set('lang', 'en'));
  ok(!errs.length, 'no page error (' + errs.join(' | ') + ')');
  await ctx.close();

  console.log('12. on Windows: the column, and the still picture, as in build 147');
  const w = await open(false);
  const wa = await w.p.evaluate(() => LV.tabs.open('https://example.com/w', {})); await w.p.waitForTimeout(400);
  const wf = await w.p.evaluate(() => ({ float: document.body.classList.contains('cv-float'), holeR: Math.round(innerWidth - document.getElementById('tab-hole').getBoundingClientRect().right) }));
  ok(!wf.float && wf.holeR >= 64, 'no clear page: the page leaves the side buttons their column (' + JSON.stringify(wf) + ')');
  await w.p.evaluate(() => LV.ui.settings()); await w.p.waitForTimeout(900);
  ok(await w.p.evaluate(() => window.__T.some(c => c[0] === 'tabs_lower' && c[1] === true)), 'a sheet over the page: the still picture, as before');
  ok(!w.errs.length, 'no page error there either');
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
