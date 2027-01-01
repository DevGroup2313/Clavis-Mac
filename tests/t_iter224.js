/* Clavis build 224: Travel's key that opens Iter, the owner's own VPN app, where it is on the device (the owner's choice, 25 December 2026:
   Travel gains a key that opens the VPN app, and after a change Check shows the new country).
   What this checks, with the apps' bridges stood in for (their own halves: platforms/desktop/app.py, tried in tests/t_tabs_host.py;
   platforms/android/MainActivity.java and platforms/ios/DeskView.swift, built on GitHub):
   1. with Iter on the computer: the key stands in the card, names its country in its tip, hands over two letters and nothing else, asks
      nobody anything, and marks the country seen before as older until Check is pressed; the country offered is never the one seen
      already where the trip has another;
   2. Iter removed a moment ago: the key goes, and the card says so;
   3. on the tablet and the phone, through their own bridge;
   4. no Iter, a web browser, or Clavis inside another app: no key, and the words stay "your VPN app";
   5. in the eight languages (and English as the United States writes it), by Day and by Night: the key and its words in that language,
      inside the card, every word readable, and the page still on one screen;
   6. no page error.
   node tests/t_iter224.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const fs = require('fs'), path = require('path');
const URL0 = (process.argv[2] || 'http://127.0.0.1:8151/clavis.html') + '?nosw', OUT = process.argv[3] || '';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const TRIP = '#/travel?from=LHR&to=PAP&dep=2027-02-06&ret=2027-02-20';
let pass = 0, fail = 0; const errs = [];
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
/* kind: 'iter' a computer with Iter, 'none' one without, 'host' another app's bridge, which knows nothing of Iter, 'phone' and 'phone0' the tablet's
   and the phone's, 'web' a browser */
const BRIDGE = kind => { window.__I = []; window.__gone = false;
  const api = { browse: () => Promise.resolve(true), open_url: () => Promise.resolve(true), system_dark: () => Promise.resolve(null), app_info: () => Promise.resolve({ app: 'Clavis', build: '224', shell: 'desktop' }) };
  if (kind === 'iter' || kind === 'none') { api.iter_here = () => Promise.resolve(kind === 'iter' && !window.__gone); api.iter_open = cc => { window.__I.push(cc); return Promise.resolve(!window.__gone); }; }
  if (kind === 'iter' || kind === 'none' || kind === 'host') window.pywebview = { api };
  if (kind === 'phone' || kind === 'phone0') window.CarpeNative = { saveFile: () => true, pages: () => {}, browse: () => true, browsePrivate: () => true, canPrivate: () => true, openUrl: () => true,
    iterHere: () => kind === 'phone', iterOpen: cc => { window.__I.push(cc); return true; } }; };
(async () => {
  const b = await chromium.launch();
  async function room(kind, o) { o = o || {}; const st = { loc: o.loc || 'FR', asked: 0 };
    const ctx = await b.newContext({ viewport: o.vp || { width: 1440, height: 900 }, colorScheme: o.night ? 'dark' : 'light', deviceScaleFactor: o.shot ? 2 : 1 }); await mock.install(ctx);
    await ctx.route(/cloudflare\.com\/cdn-cgi\/trace/, r => { st.asked++; return r.fulfill({ status: 200, contentType: 'text/plain', headers: { 'access-control-allow-origin': '*' }, body: 'ip=203.0.113.9\nloc=' + st.loc + '\n' }); });
    await ctx.addInitScript(S => { try { localStorage.setItem('clavis_settings', JSON.stringify(S)); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} }, { door: false, lang: o.lang || 'en', motion: 'still', dress: o.night ? 'night' : 'day', theme: o.night ? 'night' : 'day' });
    if (kind !== 'web') await ctx.addInitScript(BRIDGE, kind);
    const p = await ctx.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => errs.push(kind + ' ' + (o.lang || '') + ': ' + e.message));
    await p.goto(URL0 + TRIP); await p.waitForSelector('#tv-guard'); await p.waitForTimeout(500);
    return { p, ctx, st, text: () => p.$eval('#tv-guard .tv-gs', e => e.innerText.replace(/\s+/g, ' ').trim()), key: () => p.$eval('#tv-iter', e => ({ t: e.textContent.trim(), tip: e.getAttribute('data-tip'), cc: e.getAttribute('data-country') })).catch(() => null),
      check: async cc => { st.loc = cc; const n = st.asked; await p.click('#tv-seen-go'); await p.waitForFunction(() => !document.getElementById('tv-seen-go').disabled); return st.asked - n; },
      toast: () => p.evaluate(() => [...document.querySelectorAll('.toast')].map(x => x.textContent).join(' | ')), sent: () => p.evaluate(() => window.__I) }; }
  const one = async () => { const R = await room('iter'), log = []; const t = (c, m) => log.push([c, m]);
    let k = await R.key(); t(k && k.t === 'Open Iter' && k.cc === 'HT' && /Haiti/.test(k.tip) && /only when you press its globe/.test(k.tip), 'with Iter on the computer its key stands in the card, at the country the trip goes to (' + JSON.stringify(k) + ')');
    await R.p.click('#tv-iter'); await R.p.waitForTimeout(250);
    t((await R.sent()).join() === 'HT' && R.st.asked === 0, 'pressed, it hands over two letters and nothing else, and nobody is asked where you are (' + (await R.sent()).join() + ', ' + R.st.asked + ' asked)');
    t(/Iter opens at Haiti\. Connect there, come back and press Check\./.test(await R.toast()), 'and says what to do next (' + (await R.toast()).slice(0, 90) + ')');
    const n = await R.check('HT'); t(n === 1 && /Haiti · checked at/.test(await R.text()) && !/before Iter/.test(await R.text()), 'Check, pressed after the change, shows the new country (' + (await R.text()) + ')');
    k = await R.key(); t(k && k.cc === 'GB', 'seen in the country it goes to, the key offers the one it leaves from (' + (k && k.cc) + ')');
    await R.p.click('#tv-iter'); await R.p.waitForTimeout(250);
    t(/Haiti · before Iter opened/.test(await R.text()), 'the country shown is then marked as seen before Iter opened (' + (await R.text()) + ')');
    await R.check('GB'); t(/United Kingdom · checked at/.test(await R.text()) && !/before Iter/.test(await R.text()), 'until Check is pressed again (' + (await R.text()) + ')');
    t(/change it in Iter/.test(await R.p.getAttribute('#tv-seen-go', 'data-tip')), 'the tip of Check names Iter');
    await R.p.evaluate(() => { window.__gone = true; }); await R.p.click('#tv-iter'); await R.p.waitForTimeout(250);
    t(!(await R.key()) && /Iter did not open/.test(await R.toast()) && /your VPN app/.test(await R.p.getAttribute('#tv-seen-go', 'data-tip')), 'Iter removed a moment ago: the key goes, and the card says so');
    await R.ctx.close(); return log; };
  const other = async (kind, has, m) => { const R = await room(kind), k = await R.key(), tip = await R.p.getAttribute('#tv-seen-go', 'data-tip'); let good = has ? !!k && /in Iter/.test(tip) : !k && /your VPN app/.test(tip);
    if (has) { await R.p.click('#tv-iter'); await R.p.waitForTimeout(200); good = good && (await R.sent()).join() === 'HT'; } await R.ctx.close(); return [[good, m + ' (' + (k ? k.t : 'no key') + ')']]; };
  const LANGS = ['en', 'en-US', 'fr', 'ht', 'es', 'pt', 'it', 'nl', 'de'];
  const look = async (lang, night, w, hgt) => { const R = await room('iter', { lang, night, vp: { width: w, height: hgt }, shot: OUT && w === 1440 && /^(en|de)$/.test(lang) }); const over = () => R.p.evaluate(() => document.documentElement.scrollHeight - innerHeight), most = [await over()]; await R.check('FR'); most.push(await over()); await R.p.click('#tv-iter'); await R.p.waitForTimeout(150); most.push(await over()); const log = [];
    const r = await R.p.evaluate(() => { const box = document.getElementById('tv-guard').getBoundingClientRect(), g = document.querySelector('#tv-guard .tv-gs'), ks = [...g.querySelectorAll('button')].map(k => { const q = k.getBoundingClientRect(); return { t: k.textContent.trim(), in: q.left >= box.left && q.right <= box.right + .5 && q.top >= box.top && q.bottom <= box.bottom + .5, h: q.height, cut: k.scrollWidth > k.clientWidth + 1 }; });
      const words = g.querySelector('.tv-gt').getBoundingClientRect(), k0 = g.querySelector('button').getBoundingClientRect();
      return { ks, apart: words.right <= k0.left + .5 || words.bottom <= k0.top + .5, over: document.documentElement.scrollHeight - innerHeight, wide: document.documentElement.scrollWidth - innerWidth, missing: Object.keys(LV.missing || {}), dress: document.documentElement.getAttribute('data-dress'), tip: g.querySelector('#tv-iter').getAttribute('data-tip'), line: g.innerText.replace(/\s+/g, ' ') }; });
    const eng = /^en/.test(lang) ? false : /\b(Open Iter|Opens Iter|before Iter|checked at|press)\b/.test(r.tip + r.line);
    log.push([r.ks.length === 2 && r.ks.every(k => k.in && !k.cut) && r.apart && most.every(x => x <= 0) && r.wide <= 0 && !eng && !r.missing.length, lang + ', ' + (night ? 'Night' : 'Day') + ', ' + w + ' by ' + hgt + ': ' + r.line + (most.some(x => x > 0) ? ' · over one screen before Check, after it and after the key: ' + most.join(', ') + ' px' : '') + (r.missing.length ? ' · without words: ' + r.missing.join(' | ') : '') + (r.ks.every(k => k.in && !k.cut) && r.apart ? '' : ' · ' + JSON.stringify(r.ks))]);
    if (OUT && w === 1440 && /^(en|de)$/.test(lang)) await R.p.screenshot({ path: path.join(OUT, 'iter224-' + lang + '-' + (night ? 'night' : 'day') + '.png') });
    await R.ctx.close(); return log; };
  const jobs = [[1, one], [2, () => other('phone', true, 'the tablet and the phone, with Iter: the key opens it through their own bridge')], [2, () => other('phone0', false, 'the tablet without Iter: no key, and the words stay "your VPN app"')], [3, () => other('none', false, 'a computer without Iter: no key')],
    [3, () => other('host', false, 'Clavis inside another app: no key')], [3, () => other('web', false, 'a web browser: no key')]];
  for (const l of LANGS) { jobs.push([4, () => look(l, false, 1440, 900)], [4, () => look(l, true, 1280, 800)]); } jobs.push([4, () => look('en', true, 1440, 900)], [4, () => look('de', true, 1440, 900)]);
  const done = jobs.map(() => null); let next = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (next < jobs.length) { const i = next++; try { done[i] = await jobs[i][1](); } catch (e) { done[i] = [[false, 'step ' + i + ' stopped: ' + String(e.message || e).split('\n')[0]]]; } } }));
  done.forEach(l => l.forEach(([c, m]) => ok(c, m))); ok(!errs.length, 'no page error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
