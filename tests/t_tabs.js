/* Clavis build 147. Her words (29 November 2026): "Clavis must look like a complete browser that can be used like any other web browser.
   When search results are opened they should open in a tab within the same window with a request pop-up offering to open in a nwe window
   instead. Also Clavis needs to have the header bar available in all windows and tabs." And: "The side buttons need to also be built into
   the browser so that they appear in every tab in every window. they must appear and work in every page."
   The page as the frame of the Mac and Windows apps' native tabs (src/tabs.js), the app's bridge stood in for (its own side is
   tests/t_tabs_host.py, and GitHub's Mac and PC open real pages in real tabs): the strip above the bar, a result opening in a tab, the
   offer of a window of its own, the bar's row for a page, the hole and where it is told, Clavis's sheets over a still picture of the page,
   the side buttons and the notes beside the page, the keys, the words in French and Kreyòl, night, and the page alone without the app.
   node tests/t_tabs.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = () => {
  window.__T = []; let next = 1;
  const rec = (name, ...a) => { window.__T.push([name, ...a]); };
  window.pywebview = { api: {
    browse: (u) => { rec('browse', u); return Promise.resolve(true); },
    open_url: (u) => { rec('open_url', u); return Promise.resolve(true); },
    write_clipboard: (t) => { rec('write_clipboard', t); return Promise.resolve(true); },
    read_clipboard: () => Promise.resolve(''),
    system_dark: () => Promise.resolve(null),
    app_info: () => Promise.resolve({ app: 'Clavis', build: '147', shell: 'desktop' }),
    tabs_hello: () => { rec('tabs_hello'); return Promise.resolve({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0 }); },
    tabs_open: (u, act) => { rec('tabs_open', u, act); return Promise.resolve(next++); },
    tabs_close: (id, n) => { rec('tabs_close', id, n); return Promise.resolve(true); },
    tabs_show: (id) => { rec('tabs_show', id); return Promise.resolve(true); },
    tabs_go: (id, w) => { rec('tabs_go', id, w); return Promise.resolve(true); },
    tabs_load: (id, u) => { rec('tabs_load', id, u); return Promise.resolve(true); },
    tabs_layout: (r) => { rec('tabs_layout', r); return Promise.resolve(true); },
    tabs_lower: (on) => { rec('tabs_lower', on); return Promise.resolve(true); },
    tabs_window: (u) => { rec('tabs_window', u); return Promise.resolve(true); } } };
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  await ctx.addInitScript(BRIDGE);
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const calls = (name) => p.evaluate((n) => window.__T.filter(c => c[0] === n), name);
  const last = async (name) => { const c = await calls(name); return c[c.length - 1]; };
  const clear = () => p.evaluate(() => { window.__T.length = 0; });
  const box = (sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, sel);
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
  await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 });

  console.log('1. the strip above the bar, Clavis first');
  const s = await p.evaluate(() => { const t = document.getElementById('tabstrip'), bar = document.getElementById('bar');
    return { strip: !!t, before: !!(t && bar && t.nextElementSibling === bar), tabs: [...t.querySelectorAll('.tab-main')].map(x => x.textContent.trim()),
      sel: t.querySelector('.ctab.on .tab-main') && t.querySelector('.ctab.on .tab-main').textContent.trim(), plus: !!t.querySelector('.tab-new'), win: !!t.querySelector('.tab-win'),
      role: t.getAttribute('role'), barTop: getComputedStyle(bar).top, html: document.documentElement.classList.contains('cv-tabs') }; });
  ok(s.strip && s.before && s.role === 'tablist', 'the strip stands right above the bar, a tab list');
  ok(s.tabs.join() === 'Clavis' && s.sel === 'Clavis' && s.plus && s.win, 'Clavis is the first tab, chosen; a new search and a new window keys');
  /* build 158: on Clavis's own pages (the search engine) no strip is shown and the bar stands at the top; a Web key brings the open pages back */
  const eng = await p.evaluate(() => ({ eng: document.documentElement.classList.contains('cv-engine'), shown: getComputedStyle(document.getElementById('tabstrip')).display, web: !!document.getElementById('cv-webkey') }));
  ok(s.html && s.barTop === '0px' && eng.eng && eng.shown === 'none' && eng.web, 'on the search engine\'s own pages the strip stands away and the bar is at the top, with a Web key', eng);
  ok((await calls('tabs_hello')).length === 1, 'the page asked the app once whether it has tabs');
  await p.screenshot({ path: path.join(out, 'tabs-clavis.png') });

  console.log('2. a result opens in a tab of this window, with the offer of a window of its own');
  await p.fill('#q', 'lantern'); await p.press('#q', 'Enter');
  await p.waitForSelector('#rlist .res h3 a', { timeout: 20000 }); await clear();
  const href = await p.$eval('#rlist .res h3 a', a => a.href);
  await p.click('#rlist .res h3 a'); await p.waitForTimeout(500);
  const op = await last('tabs_open');
  ok(op && op[1] === href.replace(/[?&]utm_[^&]+/g, '') || (op && op[1].split('?')[0] === href.split('?')[0]), 'the result asks the app for a tab (' + (op && op[1]) + ')');
  const f = await p.evaluate(() => ({ frame: document.body.classList.contains('cv-frame'), main: getComputedStyle(document.getElementById('main')).display,
    on: document.querySelector('#tabstrip .ctab.on .tab-main').textContent.trim(), n: document.querySelectorAll('#tabstrip .ctab').length,
    offer: !!document.getElementById('tab-offer'), offerText: document.getElementById('tab-offer') && document.getElementById('tab-offer').innerText }));
  ok(f.frame && f.main === 'none' && f.n === 2, 'the page\'s tab is chosen; Clavis\'s rooms step aside for it');
  ok(f.offer && /new tab/.test(f.offerText) && /new window instead/.test(f.offerText), 'the offer: this tab, or a window of its own (' + (f.offerText || '').replace(/\s+/g, ' ') + ')');
  const lay = await last('tabs_layout'), hole = await box('#tab-hole'), bar = await box('#bar'), offer = await box('#tab-offer');
  ok(lay && Math.abs(lay[1].y - offer.b) <= 1 && lay[1].x === 0 && Math.abs(lay[1].x + lay[1].w - (1440 - 64)) <= 1 && Math.abs(lay[1].y + lay[1].h - 900) <= 1,
    'the app is told the hole: under the bar and the offer, beside the side buttons (' + JSON.stringify(lay && lay[1]) + ', the offer ends at ' + (offer && offer.b) + ')');
  await p.screenshot({ path: path.join(out, 'tabs-page-offer.png') });

  console.log('3. the bar keeps Clavis\'s keys, with a row for the page');
  await p.evaluate(() => LV.tabs.native({ t: 'tab', id: 1, url: 'https://lanterns.example/history', title: 'A history of lanterns', loading: false, back: true, fwd: false }));
  await p.waitForTimeout(150);
  const r = await p.evaluate(() => { const row = document.querySelector('#bar .cv-site'); return { row: !!row && getComputedStyle(row).display, addr: row.querySelector('.cv-addr').value,
    back: !row.querySelector('.cv-back').disabled, fwd: row.querySelector('.cv-fwd').disabled, menu: !!document.querySelector('#bar #bar-menu'), net: !!document.querySelector('#bar #net'),
    brand: !!document.querySelector('#bar .brand'), tab: document.querySelector('#tabstrip .ctab.on .tab-t').textContent, ins: row.querySelector('.cv-insecure').hidden }; });
  ok(r.row === 'flex' && r.brand && r.menu && r.net, 'the bar is there in the page\'s tab: the seal, Online, Menu');
  ok(r.addr === 'https://lanterns.example/history' && r.back && r.fwd && r.ins, 'back is ready, forward waits; the address is the page\'s own');
  ok(r.tab === 'A history of lanterns', 'the tab takes the page\'s title');
  await clear(); await p.click('#bar .cv-back'); await p.click('#bar .cv-reload');
  ok(JSON.stringify(await calls('tabs_go')) === JSON.stringify([['tabs_go', 1, 'back'], ['tabs_go', 1, 'reload']]), 'back and reload go to the page\'s own view');
  await p.click('#bar .cv-addr'); await p.fill('#bar .cv-addr', 'example.org/lamps'); await p.press('#bar .cv-addr', 'Enter');
  ok(JSON.stringify(await last('tabs_load')) === JSON.stringify(['tabs_load', 1, 'https://example.org/lamps']), 'an address typed there loads in the tab');
  await p.evaluate(() => LV.tabs.native({ t: 'tab', id: 1, url: 'http://plain.example/', loading: true, progress: .4 }));
  await p.waitForTimeout(150);
  const r2 = await p.evaluate(() => ({ ins: document.querySelector('.cv-insecure').hidden, stop: document.querySelector('#bar .cv-reload').getAttribute('aria-label'),
    spin: !!document.querySelector('#tabstrip .ctab.on .tab-spin'), prog: document.querySelector('.cv-prog').style.width }));
  ok(!r2.ins && r2.stop === 'Stop loading' && r2.spin && r2.prog === '40%', 'a page without encryption says so; while it loads, Stop, a turning mark and its progress');
  await clear(); await p.fill('#bar .cv-addr', 'dopamine reward'); await p.press('#bar .cv-addr', 'Enter'); await p.waitForTimeout(500);
  const sr = await p.evaluate(() => ({ route: LV.route().p.q, frame: document.body.classList.contains('cv-frame') }));
  ok(sr.route === 'dopamine reward' && !sr.frame && JSON.stringify(await last('tabs_show')) === '["tabs_show",0]', 'words typed there are searched by Clavis, in its own tab');

  console.log('4. Clavis over the page: a still picture of it while a sheet is open');
  /* build 158: from Clavis's own pages the strip stands away; the bar's Web key brings the open page back */
  await p.click('#cv-webkey'); await p.waitForTimeout(300); await clear();
  await p.evaluate(() => LV.ui.settings()); await p.waitForTimeout(400);
  ok(JSON.stringify(await last('tabs_lower')) === '["tabs_lower",true]', 'Display opened over the page: the app is asked to set the page aside');
  await p.evaluate(() => LV.tabs.native({ t: 'snap', id: 1, src: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==' }));
  await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const i = document.getElementById('tab-snap'); return !!i.src && getComputedStyle(i).display === 'block'; }), 'its still picture stands in the hole');
  await p.click('.sheet .sh-x'); await p.waitForTimeout(500);
  ok(JSON.stringify(await last('tabs_lower')) === '["tabs_lower",false]', 'Display closed: the live page comes back');
  await p.evaluate(() => LV.tabs.native({ t: 'snap', id: 1, src: 'javascript:alert(1)' }));
  ok(await p.evaluate(() => !document.getElementById('tab-snap').src.startsWith('javascript')), 'a picture is only ever an image');

  console.log('5. the side buttons and the notes, beside the page');
  const fb = await box('#fabs'), hb = await box('#tab-hole');
  ok(fb && hb && fb.x >= hb.r - 1 && fb.w > 30 && await p.evaluate(() => getComputedStyle(document.getElementById('fabs')).display !== 'none'), 'the side buttons stand in their own column, outside the page');
  await p.evaluate(() => { const n = LV.schedae && LV.schedae.create ? LV.schedae.create() : null; if (!n && LV.schedae && LV.schedae.add) LV.schedae.add(); });
  if (!(await p.$('#sticky-pins .sticky-note'))) { await p.click('#fabs [aria-label*="Schedae"], #fabs .fab-schedae, #fabs button:last-child').catch(() => {}); await p.waitForTimeout(400);
    await p.click('.sticky-panel .sp-new, .sticky-panel button:has-text("New note"), [aria-label="New note"]').catch(() => {}); await p.keyboard.press('Escape').catch(() => {}); }
  await p.waitForTimeout(900);
  const hasNote = !!(await p.$('#sticky-pins .sticky-note'));
  if (hasNote) {
    await p.evaluate(() => LV.tabs.layout()); await p.waitForTimeout(300);
    const d = await p.evaluate(() => { const pins = document.getElementById('sticky-pins').getBoundingClientRect(), hole = document.getElementById('tab-hole').getBoundingClientRect(),
      note = document.querySelector('#sticky-pins .sticky-note').getBoundingClientRect(); return { dock: document.body.classList.contains('cv-dock'), pinsL: pins.left, pinsR: pins.right, holeR: hole.right, noteW: note.width,
      key: document.querySelector('.cv-dockkey') && !document.querySelector('.cv-dockkey').hidden && document.querySelector('.cv-dockkey').textContent }; });
    ok(d.dock && d.key === 'Notes · 1' && Math.abs(d.pinsL - d.holeR) <= 1 && Math.abs(d.pinsR - (1440 - 64)) <= 1 && d.noteW > 240, 'a pinned note stands beside the page, in its own column (' + JSON.stringify(d) + ')');
    const l2 = await last('tabs_layout'); ok(l2 && Math.abs(l2[1].x + l2[1].w - (1440 - 64 - 280)) <= 1, 'and the page\'s view makes room for it');
    await p.screenshot({ path: path.join(out, 'tabs-page-notes.png') });
    await p.click('.cv-dockkey'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !document.body.classList.contains('cv-dock') && getComputedStyle(document.getElementById('sticky-pins')).display === 'none' && LV.S.tabDock === 'shut'), 'the notes key folds the column away, and remembers');
    await p.click('.cv-dockkey'); await p.waitForTimeout(200);
  } else ok(false, 'a pinned note could not be made for the check');

  console.log('6. the offer\'s three answers');
  await clear(); await p.evaluate(() => LV.openUrl('https://example.net/a'));
  await p.waitForSelector('#tab-offer'); await p.click('#tab-offer-win'); await p.waitForTimeout(300);
  const id2 = (await last('tabs_open')) ? 2 : 0;
  ok(JSON.stringify(await last('tabs_window')) === '["tabs_window","https://example.net/a"]' && (await calls('tabs_close')).some(c => c[1] === id2) && !(await p.$('#tab-offer')),
    'a window of its own: the tab here closes and the page opens in a new window');
  await p.evaluate(() => LV.openUrl('https://example.net/b')); await p.waitForSelector('#tab-offer'); await p.click('#tab-offer-keep'); await p.waitForTimeout(300);
  ok(!(await p.$('#tab-offer')) && (await p.evaluate(() => LV.tabs.list().some(t => t.url === 'https://example.net/b'))), 'keep it here: the offer goes, the tab stays');
  await p.evaluate(() => LV.openUrl('https://example.net/c')); await p.waitForSelector('#tab-offer'); await p.click('#tab-offer-never'); await p.waitForTimeout(300);
  await p.evaluate(() => LV.openUrl('https://example.net/d')); await p.waitForTimeout(300);
  ok(!(await p.$('#tab-offer')) && await p.evaluate(() => LV.S.tabOffer === false), 'don\'t ask again: it is not offered again');
  await p.evaluate(() => { LV.S.tabOffer = true; LV.save(); });

  console.log('7. the keys, as a browser\'s');
  const n0 = await p.evaluate(() => LV.tabs.list().length); await clear();
  await p.keyboard.press('Control+Tab'); await p.waitForTimeout(150);
  const a1 = await p.evaluate(() => LV.tabs.active());
  ok((await calls('tabs_show')).length === 1, 'Ctrl Tab goes to the next tab');
  await p.keyboard.press('Control+1'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => LV.tabs.active()) === 0, 'Ctrl 1 is Clavis');
  await p.keyboard.press('Control+9'); await p.waitForTimeout(150);
  const lastId = await p.evaluate(() => LV.tabs.list()[LV.tabs.list().length - 1].id);
  ok(await p.evaluate(() => LV.tabs.active()) === lastId, 'Ctrl 9 is the last tab');
  await clear(); await p.keyboard.press('Control+w'); await p.waitForTimeout(150);
  ok((await calls('tabs_close')).length === 1 && await p.evaluate(() => LV.tabs.list().length) === n0 - 1, 'Ctrl W closes the tab shown');
  await p.keyboard.press('Control+Shift+t'); await p.waitForTimeout(200);
  ok((await last('tabs_open')) && await p.evaluate(() => LV.tabs.list().length) === n0, 'Ctrl Shift T brings the closed tab back');
  await p.keyboard.press('Control+l'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('cv-addr')), 'Ctrl L goes to the page\'s address');
  await p.keyboard.press('Escape');
  await clear(); await p.keyboard.press('Control+n'); await p.waitForTimeout(150);
  ok(JSON.stringify(await last('tabs_window')) === '["tabs_window",""]', 'Ctrl N opens a new window');
  await clear(); await p.keyboard.press('Control+t'); await p.waitForTimeout(300);
  /* build 148: her words, "the browser should have its own new tab page": Ctrl T opens the New tab, never the search's Home */
  ok(await p.evaluate(() => LV.tabs.active() < 0 && LV.tabs.isNew() && !!document.getElementById('cv-newtab') && document.activeElement === document.querySelector('#bar .cv-addr')), 'Ctrl T: a New tab of its own, the address in the bar ready (build 148)');
  await p.evaluate(() => LV.tabs.close(LV.tabs.active())); await p.waitForTimeout(150);
  await p.focus('#tabstrip .tab-main'); await p.keyboard.press('ArrowRight');
  ok(await p.evaluate(() => document.activeElement.classList.contains('tab-main') && document.activeElement.id !== 'ctab-0'), 'the arrow keys walk the tabs');
  const mid = await p.evaluate(() => LV.tabs.list()[0].id); await clear();
  await p.click('#tabstrip .ctab[data-id="' + mid + '"] .tab-main', { button: 'middle' }); await p.waitForTimeout(200);
  ok((await calls('tabs_close')).some(c => c[1] === mid), 'a middle press closes a tab, as in a browser');

  console.log('8. what the app tells');
  await p.evaluate(() => LV.tabs.native({ t: 'new', id: 50, url: 'https://opened.example/', active: true, loading: true })); await p.waitForTimeout(150);
  ok(await p.evaluate(() => LV.tabs.active() === 50 && !!document.querySelector('#tabstrip .ctab[data-id="50"]')), 'a page that opens another: a new tab, shown');
  await p.evaluate(() => LV.tabs.native({ t: 'close', id: 50, active: 0 })); await p.waitForTimeout(150);
  ok(await p.evaluate(() => LV.tabs.active() === 0 && !document.querySelector('#tabstrip .ctab[data-id="50"]')), 'a page that closes itself: its tab goes');
  await p.evaluate(() => LV.tabs.native({ t: 'key', cmd: 'newtab' })); await p.waitForTimeout(150);
  ok(await p.evaluate(() => LV.tabs.active() < 0 && LV.tabs.isNew()), 'the app\'s own keys arrive as words (Ctrl T: the New tab, build 148)');
  await p.evaluate(() => LV.tabs.close(LV.tabs.active())); await p.waitForTimeout(150);
  await p.evaluate(() => LV.tabs.native({ t: 'state', tabs: [{ id: 7, url: 'https://kept.example/', title: 'Kept' }], active: 7 })); await p.waitForTimeout(150);
  ok(await p.evaluate(() => LV.tabs.list().length === 1 && LV.tabs.active() === 7 && document.querySelector('#tabstrip .ctab.on .tab-t').textContent === 'Kept'), 'after a reload the open tabs come back');

  console.log('9. Display: where pages open');
  await p.evaluate(() => LV.tabs.show(0)); await p.waitForTimeout(200);
  await p.evaluate(() => LV.ui.settings()); await p.waitForTimeout(400);
  await p.click('#set-all').catch(() => {}); await p.waitForTimeout(300);
  const seg = await p.evaluate(() => { const g = [...document.querySelectorAll('.sheet .seg')].find(x => /In a new window/.test(x.textContent)); return g ? [...g.querySelectorAll('button')].map(b => b.textContent.trim()) : null; });
  ok(seg && seg.join('|') === 'In a tab|In a new window|In your browser', 'Pages you open: in a tab, in a new window, or in your browser (' + seg + ')');
  await p.click('.sheet .sh-x'); await p.waitForTimeout(300);
  await p.evaluate(() => { LV.S.pages = 'window'; LV.save(); }); await clear(); await p.evaluate(() => LV.openUrl('https://example.com/w')); await p.waitForTimeout(200);
  ok(JSON.stringify(await last('tabs_window')) === '["tabs_window","https://example.com/w"]' && !(await last('tabs_open')), 'set to a new window, each page opens in a window of its own');
  await p.evaluate(() => { LV.S.pages = 'clavis'; LV.save(); });

  console.log('10. French, Kreyòl and night');
  await p.evaluate(() => LV.tabs.show(7)); await p.waitForTimeout(200);
  const words = {};
  for (const l of ['fr', 'ht']) {
    await p.evaluate((l) => { LV.set ? LV.set('lang', l) : (LV.S.lang = l); LV.save(); LV.ui.bar(); LV.tabs.native({ t: 'tab', id: 7 }); }, l); await p.waitForTimeout(400);
    words[l] = await p.evaluate(() => [document.querySelector('#tabstrip .tab-x').getAttribute('aria-label').split(':')[0], document.querySelector('#bar .cv-back').getAttribute('aria-label'), document.getElementById('tabstrip').getAttribute('aria-label')]);
  }
  ok(words.fr.join('|') === 'Fermer cet onglet|Retour|Onglets', 'French: ' + words.fr.join(', '));
  ok(words.ht.join('|') === 'Fèmen onglè sa a|Retou|Onglè', 'Kreyòl: ' + words.ht.join(', '));
  await p.evaluate(() => { LV.set ? LV.set('lang', 'en') : (LV.S.lang = 'en'); LV.save(); LV.ui.bar(); });
  await p.evaluate(() => { document.documentElement.setAttribute('data-dress', 'night'); }); await p.waitForTimeout(200);
  const night = await p.evaluate(() => getComputedStyle(document.getElementById('tabstrip')).backgroundColor);
  const ch = /^color\(srgb/.test(night) ? night.replace(/^color\(srgb\s*/, '').split(/[\s)]+/).slice(0, 3).map(v => +v * 255) : (night.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  ok(ch.length === 3 && ch.every(v => v < 90), 'by night the strip is dark (' + night + ')');
  await p.screenshot({ path: path.join(out, 'tabs-night.png') });
  ok(errs.length === 0, 'no page error (' + errs.slice(0, 3).join(' | ') + ')');

  console.log('11. without the app: a web browser');
  const ctx2 = await b.newContext({ viewport: { width: 1280, height: 800 } }); await mock.install(ctx2);
  await ctx2.addInitScript(() => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); } catch (e) {} });
  const q = await ctx2.newPage(); const errs2 = []; q.on('pageerror', e => errs2.push(e.message));
  await q.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' }); await q.waitForSelector('#q', { timeout: 20000 }); await q.waitForTimeout(800);
  ok(await q.evaluate(() => !document.getElementById('tabstrip') && !LV.tabs.able() && !document.documentElement.classList.contains('cv-tabs')), 'no strip, no tabs: the page is as it was');
  ok(errs2.length === 0, 'no page error there either');
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
