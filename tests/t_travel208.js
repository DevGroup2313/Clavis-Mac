/* Clavis build 208. Asked how Travel's tunnel should work, her answer (23 December 2026): "Separate VPN app". A VPN app covers the
   whole device, so Clavis builds no tunnel of its own: it shows which country the fare sites see, and every fare site, airline and
   train opens in a private tab, which keeps no cookies or history.
   What this checks, with the apps' bridges stood in for (their own halves: platforms/ios/DeskView.swift, platforms/android/
   MainActivity.java and the Mac and Windows tab host, built on GitHub):
   1. the Mac and Windows: the panel under the fare sites, the switch on at first; each link marked; a fare site opens in a private tab
      (tabs_open with private), drawn as a private tab; the offer of a window of its own opens a private window; Pages in a new window
      opens a private window; the switch off opens ordinary tabs and is kept after a restart; a host with no private tabs says so;
   2. the iPhone, the iPad and the Fire tablet: a fare site goes to browsePrivate; a tablet whose web view cannot keep one apart says
      so and opens it as usual; Pages in the device's browser go there and the panel says so;
   3. a plain web browser: the panel says what to do, the links open new tabs as before;
   4. the country the fare sites see: nothing asked before the press; one request to Cloudflare's trace, without cookies; the country
      on its own in the three languages, long names and unknown ones on one line; how to compare another country said once, and kept
      in the tips; the address in the answer never shown or kept; Stay offline asks nothing; a failed answer is said;
   5. the privacy notice, Version 2, names both, and a copy agreed to Version 1 is asked again;
   6. Day and Night: the panel has its own look in each, every word readable; the page still fits one screen (1440 by 900, and 1280 by
      800 in the three languages, before and after Check);
   7. no page error.
   node tests/t_travel208.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const fs = require('fs'), path = require('path');
const URL0 = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', OUT = process.argv[3] || '';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const TRIP = '#/travel?from=LHR&to=PAP&dep=2027-02-06&ret=2027-02-20';
const TRACE = 'fl=999f99\nh=www.cloudflare.com\nip=203.0.113.9\nts=1766500000.000\nvisit_scheme=https\nuag=test\ncolo=CDG\nsliver=none\nhttp=http/2\nloc=FR\ntls=TLSv1.3\nsni=plaintext\nwarp=off\ngateway=off\nrbi=off\nkex=X25519\n';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const wait = ms => new Promise(z => setTimeout(z, ms));
const errs = [];

/* the Mac and Windows app's bridge, its private tabs as the host gives them (features.private) */
const DESK = (feat) => {
  window.__T = []; let next = 1;
  const rec = (name, ...a) => { window.__T.push([name, ...a]); };
  window.pywebview = { api: {
    browse: (u) => { rec('browse', u); return Promise.resolve(true); },
    open_url: (u) => { rec('open_url', u); return Promise.resolve(true); },
    write_clipboard: (t) => Promise.resolve(true), read_clipboard: () => Promise.resolve(''), system_dark: () => Promise.resolve(null),
    app_info: () => Promise.resolve({ app: 'Clavis', build: '208', shell: 'desktop' }),
    tabs_hello: () => { rec('tabs_hello'); return Promise.resolve({ ok: true, platform: 'darwin', win: 1, tabs: [], active: 0, features: feat }); },
    tabs_open: (u, act, priv) => { rec('tabs_open', u, act, priv); return Promise.resolve(next++); },
    tabs_close: (id, n) => { rec('tabs_close', id, n); return Promise.resolve(true); },
    tabs_show: (id) => { rec('tabs_show', id); return Promise.resolve(true); },
    tabs_go: (id, w) => Promise.resolve(true), tabs_load: (id, u) => Promise.resolve(true),
    tabs_layout: (r) => Promise.resolve(true), tabs_lower: (on) => Promise.resolve(true),
    tabs_window: (u, priv) => { rec('tabs_window', u, priv); return Promise.resolve(true); } } };
};
/* the iPhone's, the iPad's and the Fire tablet's bridge (canPrivate: whether the device can keep a private view apart) */
const PHONE = (can) => {
  window.__T = [];
  const rec = (name, ...a) => { window.__T.push([name, ...a]); };
  window.CarpeNative = { saveFile: () => true, pages: (m) => rec('pages', m),
    browse: (u, l) => { rec('browse', u, l); return true; },
    browsePrivate: (u, l) => { rec('browsePrivate', u, l); return true; },
    canPrivate: () => can, openUrl: (u) => { rec('openUrl', u); return true; } };
};
async function room(b, opts) {
  const ctx = await b.newContext({ viewport: opts.vp || { width: 1440, height: 900 }, colorScheme: opts.dark ? 'dark' : 'light' });
  await mock.install(ctx, opts.mock || {});
  const seen = [];
  await ctx.route(/cloudflare\.com\/cdn-cgi\/trace/, async route => {
    const r = route.request(); seen.push({ url: r.url(), headers: await r.allHeaders() });
    if (opts.traceFail) return route.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, body: 'busy' });
    return route.fulfill({ status: 200, contentType: 'text/plain', headers: { 'access-control-allow-origin': '*' }, body: opts.loc ? TRACE.replace('loc=FR', 'loc=' + opts.loc) : TRACE });
  });
  await ctx.addInitScript((S) => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(S)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
    Object.assign({ door: false, lang: 'en' }, opts.settings || {}));
  if (opts.desk) await ctx.addInitScript(DESK, opts.desk);
  if (opts.phone !== undefined) await ctx.addInitScript(PHONE, opts.phone);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push((opts.name || '') + ': ' + e.message));
  await p.goto(URL0 + TRIP, { waitUntil: 'load' });
  if (opts.desk) await p.waitForFunction(() => window.LV && LV.tabs && LV.tabs.able(), null, { timeout: 20000 });
  await p.waitForSelector('#tv-out .tv-link', { timeout: 20000 });
  await p.waitForSelector('#tv-guard', { timeout: 5000 });
  return { ctx, p, seen, calls: (n) => p.evaluate((n) => (window.__T || []).filter(c => c[0] === n), n), clear: () => p.evaluate(() => { if (window.__T) window.__T.length = 0; }) };
}
const guardText = (p) => p.$eval('#tv-guard', e => e.innerText.replace(/\s+/g, ' ').trim());
const sw = (p) => p.$eval('#tv-private', e => ({ on: e.checked, off: e.disabled }));
/* an address as Clavis's link cleaner writes it (spaces as +) and as the page drew it (%20): the same address */
const same = (a, b) => { const n = u => decodeURIComponent(String(u || '').replace(/\+/g, ' ')); return n(a) === n(b); };
/* a colour as the page gives it: rgb(r, g, b), or color(srgb r g b) for a mixed colour, or [r, g, b] */
function rgb(c) { if (Array.isArray(c)) return c; const t = String(c), m = t.match(/[\d.]+/g).map(Number); return /^color\(srgb/.test(t) ? m.slice(0, 3).map(v => v * 255) : m.slice(0, 3); }
function lum(c) { const m = rgb(c); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); }
function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

(async () => {
  const b = await chromium.launch();

  console.log('1. the Mac and Windows');
  let R = await room(b, { name: 'desk', desk: { private: true, downloads: true, trackers: 'strict' } });
  let p = R.p;
  ok(await p.$eval('#tv-p-fares', e => !!e.querySelector('#tv-guard') && !e.hidden), 'the panel stands in the Fares pane, under the fare sites');
  let s = await sw(p);
  ok(s.on && !s.off, 'Private tabs: on at first, and free to turn off');
  ok(/Nothing is kept, so no site can recognise a search you repeat/.test(await guardText(p)), 'it says what a private tab does: ' + (await guardText(p)).slice(0, 90));
  const marks = await p.$$eval('#tv-p-fares a[href^="http"], #tv-p-airlines a[href^="http"], #tv-p-trains a[href^="http"]', l => l.map(a => [a.getAttribute('data-travel'), a.getAttribute('data-private'), a.closest('.tv-pane').id]));
  ok(marks.length >= 8 && marks.every(m => m[0] === '1' && m[1] === '1'), 'every fare site, airline and train Travel draws is marked as Travel\'s and as private (' + marks.length + ' links)');
  ok(await p.$$eval('#tv-p-when a[href^="http"]', l => l.length > 0 && l.every(a => !a.hasAttribute('data-private'))), 'the articles that When to book cites are left as any link is');
  ok(['tv-p-fares', 'tv-p-airlines', 'tv-p-trains'].every(id => marks.some(m => m[2] === id)), 'fare sites, airlines and trains alike');
  await R.clear();
  const gf = await p.$eval('#tv-p-fares a.tv-link', e => e.href);
  await p.click('#tv-p-fares a.tv-link'); await wait(400);
  let c = await R.calls('tabs_open');
  ok(c.length === 1 && same(c[0][1], gf) && c[0][2] === true && c[0][3] === true, 'a fare site opens in a private tab of this window: tabs_open(url, true, true)');
  ok(await p.evaluate(() => { const t = LV.tabs.list().filter(x => x.id > 0); return t.length === 1 && t[0].private === true; }), 'the tab is kept as a private tab');
  ok(await p.evaluate(() => !!document.querySelector('#tabstrip .ctab.private')), 'and drawn as one in the strip (the violet line, the name in italics)');
  ok(await p.evaluate(() => /Private tab: nothing of it is kept/.test(document.querySelector('#tabstrip .ctab.private .tab-main').title)), 'its tip says so');
  if (OUT) await p.screenshot({ path: path.join(OUT, 'travel208-desk-private-tab.png') });
  ok(!!(await p.$('#tab-offer')), 'the offer of a window of its own is made');
  await R.clear(); await p.click('#tab-offer-win'); await wait(300);
  c = await R.calls('tabs_window');
  ok(c.length === 1 && same(c[0][1], gf) && c[0][2] === true, 'and a private tab goes to a private window: tabs_window(url, true)');
  await p.evaluate(() => LV.go('travel', { from: 'LHR', to: 'PAP', dep: '2027-02-06', ret: '2027-02-20' })); await p.waitForSelector('#tv-guard');
  await p.evaluate(() => { LV.S.pages = 'window'; }); await R.clear();
  await p.click('#tv-tab-airlines'); await p.click('#tv-p-airlines a'); await wait(300);
  c = await R.calls('tabs_window');
  ok(c.length === 1 && c[0][2] === true && !(await R.calls('tabs_open')).length, 'with Pages in a new window, an airline opens in a private window');
  await p.evaluate(() => { LV.S.pages = 'clavis'; });
  await p.click('#tv-tab-fares');
  await p.click('#tv-guard .tv-sw'); await wait(200);
  s = await sw(p);
  ok(!s.on && await p.evaluate(() => LV.S.tvPrivate === false), 'the switch turns private tabs off, and the choice is set');
  ok(/Off: sites open in ordinary tabs, which keep their cookies/.test(await guardText(p)), 'the panel says what that means');
  ok(await p.$$eval('#tv-out a[data-travel]', l => l.every(a => a.getAttribute('data-private') === '0')), 'every link loses its private mark');
  await R.clear(); await p.click('#tv-p-fares a.tv-link'); await wait(300);
  c = await R.calls('tabs_open');
  ok(c.length === 1 && c[0][3] === false, 'and a fare site opens in an ordinary tab: tabs_open(url, true, false)');
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#tv-guard', { timeout: 20000 });
  ok(!(await sw(p)).on && await p.evaluate(() => LV.S.tvPrivate === false), 'the choice is kept after a restart (it is among the settings read at the start)');
  await p.click('#tv-guard .tv-sw'); await wait(200);
  ok((await sw(p)).on && await p.evaluate(() => JSON.parse(localStorage.getItem('clavis_settings')).tvPrivate === true), 'and turned on again');
  ok(R.seen.length === 0, 'nothing was asked of Cloudflare without a press');
  await R.ctx.close();

  R = await room(b, { name: 'desk-noprivate', desk: { downloads: true, trackers: 'strict' } }); p = R.p;
  s = await sw(p);
  ok(!s.on && s.off && /This computer cannot open one; sites open as usual/.test(await guardText(p)), 'a host with no private tabs: the switch is off and still, and the panel says so');
  await R.clear(); await p.click('#tv-p-fares a.tv-link'); await wait(300);
  c = await R.calls('tabs_open');
  ok(c.length === 1 && c[0][3] === false, 'and the site opens in an ordinary tab, never one called private');
  await R.ctx.close();

  console.log('2. the iPhone, the iPad and the Fire tablet');
  R = await room(b, { name: 'phone', phone: true, vp: { width: 834, height: 1112 } }); p = R.p;
  s = await sw(p);
  ok(s.on && !s.off, 'a device that keeps a private view apart: the switch is on');
  await R.clear(); await p.click('#tv-p-fares a.tv-link'); await wait(300);
  let pc = await R.calls('browsePrivate'), bc = await R.calls('browse');
  ok(pc.length === 1 && /^https:\/\/www\.google\.com\/travel\/flights/.test(pc[0][1]) && pc[0][2] === 'en' && !bc.length, 'a fare site goes to the private view (browsePrivate), in the language of the page');
  await p.click('#tv-guard .tv-sw'); await wait(150); await R.clear();
  await p.click('#tv-p-fares a.tv-link'); await wait(300);
  pc = await R.calls('browsePrivate'); bc = await R.calls('browse');
  ok(!pc.length && bc.length === 1, 'turned off, it goes to the ordinary view (browse)');
  await p.click('#tv-guard .tv-sw'); await wait(150);
  await p.evaluate(() => { LV.S.pages = 'outside'; LV.go('travel', { from: 'LHR', to: 'PAP', dep: '2027-02-06' }); }); await p.waitForSelector('#tv-guard'); await wait(200);
  ok(/Pages open in your browser \(Display\): use its private window/.test(await guardText(p)) && (await sw(p)).off, 'Pages in the device\'s browser: the panel says to use its private window');
  await R.clear(); await p.click('#tv-p-fares a.tv-link'); await wait(300);
  ok((await R.calls('openUrl')).length === 1 && !(await R.calls('browsePrivate')).length, 'and the site goes to the device\'s browser');
  await R.ctx.close();
  R = await room(b, { name: 'fire-old', phone: false, vp: { width: 1280, height: 800 } }); p = R.p;
  s = await sw(p);
  ok(!s.on && s.off && /This tablet cannot open one; sites open as usual/.test(await guardText(p)), 'a tablet whose web view cannot keep one apart: the panel says so');
  await R.clear(); await p.click('#tv-p-fares a.tv-link'); await wait(300);
  ok(!(await R.calls('browsePrivate')).length && (await R.calls('browse')).length === 1, 'and the site opens as usual');
  await R.ctx.close();

  console.log('3. a plain web browser');
  R = await room(b, { name: 'web' }); p = R.p;
  s = await sw(p);
  ok(s.off && /In a web browser, open Clavis in a private window instead/.test(await guardText(p)), 'the panel says what to do');
  ok(await p.$eval('#tv-p-fares a.tv-link', a => a.target === '_blank' && /noopener/.test(a.rel)), 'the links open new tabs, as before');
  await R.ctx.close();

  console.log('4. the country the fare sites see');
  const HOW = 'To compare another country’s fares, change it in your VPN app, check again and reopen the fare sites.';
  for (const [l, title, key, line] of [['en', 'Where the fare sites see you', 'Check', /^France · checked at \d\d:\d\d$/], ['fr', 'Où les sites de tarifs vous voient', 'Vérifier', /^France · vérifié à \d\d:\d\d$/], ['ht', 'Kote sit pri yo wè w', 'Verifye', /^France · verifye a \d\d:\d\d$/]]) {
    R = await room(b, { name: 'seen-' + l, desk: { private: true }, settings: { lang: l } }); p = R.p;
    ok((await p.$eval('#tv-seen-go', e => e.textContent.trim())) === key && R.seen.length === 0, l + ': the key says ' + key + ', and nothing is asked before it is pressed');
    ok((await p.$eval('#tv-guard .tv-gs .tv-gt>b', e => e.textContent)) === title, l + ': ' + title);
    await p.click('#tv-seen-go'); await p.waitForFunction(() => /France/.test(document.getElementById('tv-guard').innerText), null, { timeout: 8000 }).catch(() => {});
    const t = await guardText(p), ln = await p.$eval('#tv-guard .tv-gs .tv-gw', e => e.textContent.trim());
    ok(line.test(ln) && (await p.$eval('#tv-guard .tv-gs .tv-gw b', e => e.textContent)) === 'France', l + ': the country on its own, in bold, and when it was checked (' + ln + ')');
    ok((await p.$eval('#tv-seen-go', e => e.textContent.trim())) === key && (await p.$eval('#tv-guard .tv-gs .tv-gt>b', e => e.textContent)) === title, l + ': the key and the title stay as they were, so the panel does not grow');
    if (l === 'en') {
      ok(R.seen.length === 1 && R.seen[0].url === 'https://www.cloudflare.com/cdn-cgi/trace', 'one request, to Cloudflare\'s trace');
      ok(!R.seen[0].headers.cookie, 'sent without cookies');
      ok((await p.evaluate(() => document.getElementById('lv-toast').textContent)) === HOW, 'once a country is first known, how to compare another country\'s fares is said');
      ok((await p.$eval('#tv-seen-go', e => e.getAttribute('data-tip'))) === HOW && (await p.$eval('#tv-guard .tv-gs .tv-gw', e => e.getAttribute('data-tip'))) === HOW, 'and kept in the tips of the key and the line');
      await p.evaluate(() => { document.getElementById('lv-toast').textContent = ''; });
      await p.click('#tv-seen-go'); await wait(700);
      ok(R.seen.length === 2 && (await p.evaluate(() => document.getElementById('lv-toast').textContent)) === '', 'a second check asks again, without saying it a second time');
      const leak = await p.evaluate(() => { const all = document.documentElement.innerText + JSON.stringify(localStorage); return /203\.0\.113\.9/.test(all); });
      ok(!leak, 'the address in the answer is never shown or kept');
      ok(await p.evaluate(() => !/"(?:loc|seen|cc)"\s*:\s*"FR"/.test(JSON.stringify(localStorage))), 'the country is not saved');
      if (OUT) await p.screenshot({ path: path.join(OUT, 'travel208-day-seen.png') });
    }
    await R.ctx.close();
  }
  /* a country's name stands alone (no "in United States", no "en Canada"), and a long one keeps the panel on one line */
  for (const [l, cc, want] of [['en', 'US', 'United States'], ['fr', 'CA', 'Canada'], ['en', 'BA', 'Bosnia and Herzegovina'], ['en', 'XX', 'Not known'], ['en', 'T1', 'Tor']]) {
    R = await room(b, { name: 'cc-' + cc, desk: { private: true }, settings: { lang: l }, loc: cc, vp: { width: 1280, height: 800 } }); p = R.p;
    await p.click('#tv-seen-go'); await p.waitForFunction(() => !!document.querySelector('#tv-guard .tv-gs .tv-gw b'), null, { timeout: 8000 }).catch(() => {});
    const got = await p.evaluate(() => { const b = document.querySelector('#tv-guard .tv-gs .tv-gw b'); return { b: b && b.textContent, h: Math.round(document.getElementById('tv-guard').getBoundingClientRect().height), over: document.documentElement.scrollHeight - innerHeight }; });
    ok(got.b === want && got.h <= 50 && got.over <= 0, l + ' ' + cc + ': ' + got.b + ', the panel ' + got.h + ' px, the page ' + got.over + ' px over');
    await R.ctx.close();
  }
  R = await room(b, { name: 'offline', desk: { private: true }, settings: { offlineOnly: true } }); p = R.p;
  await p.click('#tv-seen-go'); await wait(500);
  ok(R.seen.length === 0 && /Not asked: Clavis stays offline/.test(await p.evaluate(() => document.body.innerText)), 'Stay offline: nothing is asked, and it says so');
  await R.ctx.close();
  R = await room(b, { name: 'fail', desk: { private: true }, traceFail: true }); p = R.p;
  await p.click('#tv-seen-go'); await wait(900);
  ok(/Cloudflare did not answer/.test(await p.evaluate(() => document.body.innerText)) && (await p.$eval('#tv-seen-go', e => !e.disabled && e.textContent.trim() === 'Check')), 'a failed answer is said, and the key can be pressed again');
  await R.ctx.close();

  console.log('5. the privacy notice, Version 2');
  R = await room(b, { name: 'terms', desk: { private: true } }); p = R.p;
  const tt = await p.evaluate(() => { const x = LV.termsText(); return { v: x.version, all: JSON.stringify(x) }; });
  ok(tt.v === 'Version 2, 23 December 2026', 'the notice is Version 2, 23 December 2026');
  ok(/Check, in Travel \(the country the fare sites see\): one request to Cloudflare, only when you press it/.test(tt.all), 'section 4 names the country check, only when pressed');
  ok(/Travel opens fare sites, airlines and trains in private tabs/.test(tt.all), 'section 5 names the private tabs');
  ok(await p.evaluate(() => { localStorage.setItem('clavis_terms', JSON.stringify({ v: 1, at: '2026-12-04T12:00:00.000Z', build: '207', ed: 'full' })); return LV.terms.agreed() === false; }), 'a copy agreed to Version 1 is asked again');
  const priv = fs.readFileSync(path.join(__dirname, '..', 'PRIVACY.txt'), 'utf8');
  ok(/Version 2, 23 December 2026/.test(priv) && /Cloudflare/.test(priv) && /private tabs/.test(priv), 'PRIVACY.txt carries Version 2 with both');
  await R.ctx.close();

  console.log('6. Day and Night');
  const look = {};
  for (const dk of [false, true]) {
    R = await room(b, { name: dk ? 'night' : 'day', desk: { private: true }, dark: dk }); p = R.p;
    await p.click('#tv-seen-go'); await p.waitForFunction(() => /France/.test(document.getElementById('tv-guard').innerText), null, { timeout: 8000 }).catch(() => {});
    const L = await p.evaluate(() => { const g = document.getElementById('tv-guard'), cs = getComputedStyle(g), dress = document.documentElement.getAttribute('data-dress');
      return { dress, bg: cs.backgroundColor, img: cs.backgroundImage, b: [...g.querySelectorAll('.tv-gt b')].map(x => getComputedStyle(x).color), w: [...g.querySelectorAll('.tv-gw')].map(x => getComputedStyle(x).color),
        ic: [...g.querySelectorAll('.tv-ic')].map(x => getComputedStyle(x).color) }; });
    look[dk ? 'night' : 'day'] = L;
    ok(L.dress === (dk ? 'night' : 'day'), (dk ? 'Night' : 'Day') + ': Clavis is dressed for ' + (dk ? 'Night' : 'Day'));
    /* the panel's own colour as it is drawn (its wash over the pane), read from its picture in its padding, beside the words */
    const shot = await p.locator('#tv-guard').screenshot();
    if (OUT) fs.writeFileSync(path.join(OUT, 'travel208-guard-' + (dk ? 'night' : 'day') + '.png'), shot);
    const bgc = await p.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
      const at = (u, v) => [...x.getImageData(u, v, 1, 1).data].slice(0, 3), a = at(18, 5), c = at(im.width - 18, im.height - 5);
      return [0, 1, 2].map(k => (a[k] + c[k]) / 2); }, shot.toString('base64'));
    const cr = L.b.concat(L.w).map(c => contrast(c, bgc));
    ok(cr.every(v => v >= 4.5), (dk ? 'Night' : 'Day') + ': every word readable on the panel (contrast ' + cr.map(v => v.toFixed(1)).join(', ') + ' against ' + bgc.map(Math.round).join(',') + ')');
    if (OUT) await p.screenshot({ path: path.join(OUT, 'travel208-' + (dk ? 'night' : 'day') + '.png') });
    const fit = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    ok(fit <= 0, (dk ? 'Night' : 'Day') + ': the whole Travel page still fits one screen at 1440 by 900 (' + fit + ' px over)');
    await R.ctx.close();
  }
  ok(look.day.bg + look.day.img !== look.night.bg + look.night.img && look.day.b.join() !== look.night.b.join() && look.day.ic.join() !== look.night.ic.join(), 'the panel has its own look by Day and by Night (its wash, its words, its icons)');
  for (const l of ['en', 'fr', 'ht']) {
    R = await room(b, { name: 'fit1280-' + l, desk: { private: true }, settings: { lang: l }, vp: { width: 1280, height: 800 } }); p = R.p;
    const f0 = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    await p.click('#tv-seen-go'); await p.waitForFunction(() => /France/.test(document.getElementById('tv-guard').innerText), null, { timeout: 8000 }).catch(() => {});
    const f1 = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    ok(f0 <= 0 && f1 <= 0, l + ': at 1280 by 800 too, before and after Check (' + f0 + ', ' + f1 + ' px over)');
    await R.ctx.close();
  }

  console.log('7. errors');
  ok(errs.length === 0, 'no page error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
