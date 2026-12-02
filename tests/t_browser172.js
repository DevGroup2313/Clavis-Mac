/* Clavis build 172. Her words (2 December 2026): "the sticky notes do float on top of the website pages but they still everything going on
   on the website and disrupts the website from running, please fix this issue on on all of my apps web browsers so that this does not
   happen again"; and of the side buttons: "I want the side buttons to actually float on top of the webpages."
   On Windows a site's web view is a window laid over Clavis's page, so until now a note, a menu or a panel over the site set it aside
   under a still picture (the site stopped), and the side buttons kept a column of their own. A host that can cut Clavis's parts out of
   the site's window (features.cut, platforms/desktop/app.py: _WinTabs.cut) now gets them as it is: the site runs to the window's edge,
   the side buttons and the notes stand over it, the app is told where each one is (with its corners' radius), and the site is set aside
   only under a sheet over all of it. A host without it keeps the column and the still picture (t_browser148.js, part 12).
   The app's bridge is stood in for here; GitHub's PC checks the real one (CLAVIS_TEST_TABS, build172_checks).
   node tests/t_browser172.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const BRIDGE = (feat) => {
  window.__T = []; let next = 1;
  const rec = (name, ...a) => { window.__T.push([name, ...a]); };
  window.pywebview = { api: {
    browse: (u) => { rec('browse', u); return Promise.resolve(true); },
    open_url: (u) => { rec('open_url', u); return Promise.resolve(true); },
    write_clipboard: (t) => { rec('write_clipboard', t); return Promise.resolve(true); },
    read_clipboard: () => Promise.resolve(''),
    system_dark: () => Promise.resolve(null),
    app_info: () => Promise.resolve({ app: 'Clavis', build: '172', shell: 'desktop' }),
    tabs_hello: () => { rec('tabs_hello'); return Promise.resolve({ ok: true, platform: 'win32', win: 1, tabs: [], active: 0,
      features: Object.assign({ icons: true, dark: true, find: true, print: true, zoom: true, clear: true, float: false, downloads: true }, feat) }); },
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
  async function open(feat) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await mock.install(ctx);
    await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
    await ctx.addInitScript(BRIDGE, feat);
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw', { waitUntil: 'load' });
    await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 });
    await p.waitForTimeout(600);
    return { p, ctx, errs };
  }
  const { p, ctx, errs } = await open({ cut: true });
  const calls = (name) => p.evaluate((n) => window.__T.filter(c => c[0] === n), name);
  const last = async (name) => { const c = await calls(name); return c[c.length - 1]; };
  const clear = () => p.evaluate(() => { window.__T.length = 0; });

  console.log('1. Windows, cutting: the site runs to the window\'s edge; the side buttons stand over it');
  const a = await p.evaluate(() => LV.tabs.open('https://example.com/a', {})); await p.waitForTimeout(300);
  await p.evaluate((id) => LV.tabs.native({ t: 'tab', id: id, url: 'https://example.com/a', title: 'Example A', loading: false }), a); await p.waitForTimeout(500);
  const fl = await p.evaluate(() => { const hh = document.getElementById('tab-hole').getBoundingClientRect(), f = document.getElementById('fabs').getBoundingClientRect();
    return { float: document.body.classList.contains('cv-float'), cut: document.body.classList.contains('cv-cut'), clear: document.documentElement.classList.contains('cv-clear'),
      holeR: Math.round(innerWidth - hh.right), fabsIn: f.right <= hh.right + 1 && f.left > hh.left && f.width > 0 }; });
  ok(fl.float && fl.cut && !fl.clear && fl.holeR === 0, 'the site runs to the window\'s edge, no column (and Clavis\'s page is not made clear: Windows cuts instead) (' + JSON.stringify(fl) + ')');
  ok(fl.fabsIn, 'the side buttons stand over the site itself');
  const lay = await last('tabs_layout');
  ok(lay && Math.abs(lay[1].x + lay[1].w - 1440) <= 2, 'the app is told the site\'s place to the window\'s right edge (' + JSON.stringify(lay && lay[1]) + ')');
  await p.waitForTimeout(800);
  const keysSent = await p.evaluate(() => { const s = window.__T.filter(c => c[0] === 'tabs_solid').pop(); if (!s) return null;
    const keys = [...document.querySelectorAll('#fabs .fab')].filter(k => k.getBoundingClientRect().width > 0).map(k => { const r = k.getBoundingClientRect(); return [Math.floor(r.left), Math.floor(r.top)]; });
    return { keys: keys.length, told: keys.filter(k => s[1].rects.some(r => Math.abs(r[0] - k[0]) <= 2 && Math.abs(r[1] - k[1]) <= 2)).length,
      round: s[1].rects.filter(r => r.length === 5 && r[4] > 0).length, modal: s[1].modal }; });
  ok(keysSent && keysSent.keys >= 5 && keysSent.told === keysSent.keys && keysSent.modal === false, 'the app is told where each side button is, to cut it out of the site\'s window (' + JSON.stringify(keysSent) + ')');
  ok(keysSent && keysSent.round >= keysSent.keys, 'with its corners\' radius, so a round button is cut round');
  ok(!(await calls('tabs_lower')).some(c => c[1] === true), 'the side buttons never set the site aside');

  console.log('2. a note over the live site: the site keeps running');
  await clear();
  await p.evaluate(() => LV.schedae.create()); await p.waitForTimeout(1200);
  const note = await p.evaluate(() => { const c = document.querySelector('#sticky-pins .sticky-note'), hh = document.getElementById('tab-hole').getBoundingClientRect(); if (!c) return null; const r = c.getBoundingClientRect();
    return { shown: getComputedStyle(document.getElementById('sticky-pins')).display !== 'none', over: r.left >= hh.left && r.right <= hh.right && r.bottom > hh.top + 20,
      docked: document.body.classList.contains('cv-dock'), r: [Math.floor(r.left), Math.floor(r.top), Math.ceil(r.width), Math.ceil(r.height)] }; });
  ok(note && note.shown && note.over && !note.docked, 'a pinned note floats over the site, where she puts it, not in a column (' + JSON.stringify(note) + ')');
  const sol = await last('tabs_solid');
  ok(sol && sol[1].rects.some(r => note && Math.abs(r[0] - note.r[0]) <= 2 && Math.abs(r[1] - note.r[1]) <= 2) && sol[1].modal === false, 'the app is told where the note is, to cut it out of the site\'s window');
  ok(!(await calls('tabs_lower')).some(c => c[1] === true) && await p.evaluate(() => LV.tabs.lowered()) === false, 'the note never sets the site aside: no still picture, the site keeps running');
  await p.evaluate(() => { const c = document.querySelector('#sticky-pins .sticky-note'); if (c) { c.style.left = '20%'; c.style.top = '50%'; } }); await p.waitForTimeout(1200);
  const moved = await p.evaluate(() => { const c = document.querySelector('#sticky-pins .sticky-note').getBoundingClientRect(), s = window.__T.filter(x => x[0] === 'tabs_solid').pop();
    return !!s && s[1].rects.some(r => Math.abs(r[0] - Math.floor(c.left)) <= 2 && Math.abs(r[1] - Math.floor(c.top)) <= 2); });
  ok(moved, 'the note moved: the app is told its new place');
  ok(!(await calls('tabs_lower')).some(c => c[1] === true), 'and still no still picture');
  await p.screenshot({ path: path.join(out, 'b172-cut-note.png') });

  console.log('3. a sheet over all of it: the still picture stands in, as before; closed, the live site is back');
  await clear(); await p.evaluate(() => LV.ui.settings()); await p.waitForTimeout(900);
  ok((await calls('tabs_lower')).some(c => c[1] === true) && (await calls('tabs_solid')).some(c => c[1].modal === true), 'Display over the site: the site rests under its still picture while the sheet is open');
  await p.evaluate((id) => LV.tabs.native({ t: 'snap', id: id, src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' }), a);
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const s = document.getElementById('tab-snap'); return !!s && getComputedStyle(s).display !== 'none'; }), 'the still picture shows under the sheet (it is not hidden as on the Mac)');
  await p.click('.sheet .sh-x'); await p.waitForTimeout(900);
  ok((await last('tabs_lower'))[1] === false && await p.evaluate(() => LV.tabs.lowered()) === false, 'closed: the live site is back');
  ok(!errs.length, 'no page error (' + errs.join(' | ') + ')');
  await ctx.close();

  console.log('4. a host that cannot cut keeps the column and the still picture (as before)');
  const w = await open({});
  await w.p.evaluate(() => LV.tabs.open('https://example.com/w', {})); await w.p.waitForTimeout(500);
  const wf = await w.p.evaluate(() => ({ float: document.body.classList.contains('cv-float'), holeR: Math.round(innerWidth - document.getElementById('tab-hole').getBoundingClientRect().right) }));
  ok(!wf.float && wf.holeR >= 64, 'no cutting: the side buttons keep their column (' + JSON.stringify(wf) + ')');
  ok(!w.errs.length, 'no page error there either');
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
