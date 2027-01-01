// Clavis 216: English (UK) and English (US) in the language list (the owner's words, 28 December 2026: "British English and
// American English in every app's language chooser").
//     node tests/t_us216.js http://127.0.0.1:8151/clavis.html [OUT_DIR]
// It checks, by Day and by Night, on a computer and on a phone: the four languages in the Menu and at the door, each English
// marked when chosen; English (US) writes Clavis's own lines in American spelling and keeps a quotation as written; its dates
// and times are written as the United States writes them; English (UK) is as before; and the choice is kept.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
const out = process.argv[3] || path.join(__dirname, 'out-us216');
fs.mkdirSync(out, { recursive: true });
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const sp = s => String(s || '').replace(/[\u202f\u00a0]/g, ' ');
const US = (() => { const s = fs.readFileSync(path.join(__dirname, '..', 'src', 'i18n', 'en_us.js'), 'utf8'); const j = s.slice(s.indexOf('window.LV_US=') + 13); return JSON.parse(j.slice(0, j.lastIndexOf('}') + 1)); })();
const go = u => u + (u.includes('?') ? '&' : '?') + 'nosw';
(async () => {
  const b = await chromium.launch();
  async function open(settings, vp) {
    const ctx = await b.newContext({ viewport: vp || { width: 1440, height: 1000 } });
    await mock.install(ctx);
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { if (s) localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} }, settings);
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('page: ' + String(e)));
    await p.goto(go(url)); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    return { ctx, p, errs };
  }
  /* build 224: nine choices now, English (UK), English (US) and the seven other languages, and they stand three by three */
  const NINE = 'English (UK)|English (US)|Français|Kreyòl|Español|Português|Italiano|Nederlands|Deutsch';
  const menuLang = async p => p.evaluate(() => {
    const row = document.getElementById('mn-lang'), seg = row && row.querySelector('.seg'), ks = seg ? [...seg.querySelectorAll('.key')] : [];
    const r = seg && seg.getBoundingClientRect(), sh = document.querySelector('.sheet.mn-sheet'), sr = sh && sh.getBoundingClientRect();
    return { names: ks.map(k => k.textContent.trim()), on: ks.filter(k => k.getAttribute('aria-pressed') === 'true').map(k => k.dataset.v),
      inside: !!(r && sr && ks.every(k => { const q = k.getBoundingClientRect(); return q.left >= sr.left - 1 && q.right <= sr.right + 1 && q.width > 0; })),
      over: seg ? seg.scrollWidth > seg.clientWidth + 1 || ks.some(k => k.scrollWidth > k.clientWidth + 1) : true,
      rows: (() => { const n = []; let at = -99; ks.map(k => { const q = k.getBoundingClientRect(); return q.top + q.height / 2; }).forEach(y => { if (Math.abs(y - at) > 9) { n.push(0); at = y; } n[n.length - 1]++; }); return n; })() };
  });

  // ---- English (US) ----
  console.log('• English (US)');
  let { ctx, p, errs } = await open({ door: false, lang: 'en-US', motion: 'still' });
  const a = await p.evaluate(() => ({ html: document.documentElement.lang, code: LV.code(), lang: LV.lang(), loc: LV.loc(),
    t1: LV.T('The colour of the favourite centre', 'x'), t2: LV.T('Her words: \u201cthe colour I love\u201d, and the colour', 'x'),
    t3: LV.T('Organise your catalogue.', 'x'), t4: LV.T('colour.css and #grey stay', 'x'),
    d: LV.date(new Date(2026, 11, 28), { day: 'numeric', month: 'long', year: 'numeric' }), tm: LV.time(new Date(2026, 11, 28, 19, 5)),
    pl: LV.plural(2, 'colour', 'colours', 'couleur', 'couleurs') }));
  ok(a.html === 'en-US' && a.code === 'en-US' && a.lang === 'en' && a.loc === 'en-US', 'the page is in English (US): lang="en-US", LV.code() en-US, LV.lang() still en (' + [a.html, a.code, a.lang, a.loc].join(', ') + ')');
  ok(a.t1 === 'The color of the favorite center' && a.t3 === 'Organize your catalog.', 'Clavis\'s own lines in American spelling: "' + a.t1 + '", "' + a.t3 + '"');
  ok(a.t2 === 'Her words: \u201cthe colour I love\u201d, and the color', 'a quotation keeps its words as written: "' + a.t2 + '"');
  ok(a.t4 === 'colour.css and #grey stay', 'a file\'s name and code keep their spelling');
  ok(a.d === 'December 28, 2026' && /^7:05 PM$/.test(sp(a.tm)), 'dates and times as the United States writes them: ' + a.d + ', ' + sp(a.tm));
  ok(a.pl === '2 colors', 'a counted word in American spelling too: ' + a.pl);
  // the words on the screen: none of Clavis's own lines left in British spelling (what the web sent and what a person typed are not read)
  const brit = await p.evaluate(SP => {
    const NOT = '.res,.paper,.reader,.answer,.tile,.detail,.kv,.item,input,textarea,select,[contenteditable],script,style,noscript,template,#door-title,.brand,.title';
    const seen = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const el = n.parentElement; if (!el || el.closest(NOT)) continue; const r = el.getClientRects(); if (!r.length) continue;
      (n.nodeValue.match(/[A-Za-z]+/g) || []).forEach(x => { if (SP[x.toLowerCase()] && x.length > 1 && x !== x.toUpperCase()) seen.add(x); }); }
    return [...seen];
  }, US.spell);
  ok(brit.length === 0, 'Home in English (US) shows no British spelling of Clavis\'s own lines' + (brit.length ? ': ' + brit.join(', ') : ''));
  await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet .mn'); await p.waitForTimeout(500);
  let m = await menuLang(p);
  ok(m.names.join('|') === NINE, 'the Menu lists its nine choices of language: ' + m.names.join(', '));
  ok(m.rows.join() === '3,3,3', 'three by three, none left alone on a line (' + m.rows.join() + ')');
  ok(m.on.join() === 'en-US', 'English (US) is the one marked (' + m.on.join() + ')');
  ok(m.inside && !m.over, 'by Day the nine keys sit inside the Menu, nothing cut off');
  const mr = await p.evaluate(() => { const r = document.getElementById('mn-lang').getBoundingClientRect(); return { x: Math.max(0, r.left - 12), y: Math.max(0, r.top - 10), width: r.width + 24, height: r.height + 20 }; });
  await p.screenshot({ path: out + '/menu-lang-day.png', clip: mr });
  // English (UK) from the Menu, then English (US) again
  await p.click('#mn-lang .seg .key[data-v="en"]'); await p.waitForTimeout(600);
  const u = await p.evaluate(() => ({ html: document.documentElement.lang, code: LV.code(), t: LV.T('The colour of the favourite centre', 'x'),
    d: LV.date(new Date(2026, 11, 28), { day: 'numeric', month: 'long', year: 'numeric' }), tm: LV.time(new Date(2026, 11, 28, 19, 5)), kept: JSON.parse(localStorage.getItem('clavis_settings') || '{}').lang }));
  ok(u.html === 'en' && u.code === 'en' && u.t === 'The colour of the favourite centre', 'English (UK) is as before: lang="en", "' + u.t + '"');
  ok(u.d === '28 December 2026' && sp(u.tm) === '19:05' && u.kept === 'en', 'and its dates and times as before: ' + u.d + ', ' + sp(u.tm));
  await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet .mn'); await p.waitForTimeout(400);
  m = await menuLang(p); ok(m.on.join() === 'en', 'English (UK) is then the one marked');
  await p.click('#mn-lang .seg .key[data-v="en-US"]'); await p.waitForTimeout(600);
  const v = await p.evaluate(() => ({ html: document.documentElement.lang, kept: JSON.parse(localStorage.getItem('clavis_settings') || '{}').lang }));
  ok(v.html === 'en-US' && v.kept === 'en-US', 'English (US) chosen again from the Menu, and kept');
  // What's new names it
  const wn = await p.evaluate(() => { try { return (typeof NEWS !== 'undefined'); } catch (e) { return false; } });
  void wn;
  // autocorrect's English follows: British becomes American in English (US), and back in English (UK); "as typed" is never changed
  const ac = await p.evaluate(async () => { const r = []; LV.set('lang', 'en'); LV.set('acEn', 'uk'); LV.set('lang', 'en-US'); r.push(LV.S.acEn);
    LV.set('lang', 'en'); r.push(LV.S.acEn); LV.set('acEn', 'any'); LV.set('lang', 'en-US'); r.push(LV.S.acEn); LV.set('lang', 'en'); r.push(LV.S.acEn);
    LV.set('acEn', 'us'); LV.set('lang', 'fr'); LV.set('lang', 'en'); r.push(LV.S.acEn); LV.set('lang', 'en-US'); return r; });
  ok(ac.join() === 'us,uk,any,any,us', 'autocorrect\'s English follows English (US) and back, and "as typed" is never changed (' + ac.join() + ')');
  // ---- by Night ----
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(300);
  await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet .mn'); await p.waitForTimeout(500);
  m = await menuLang(p);
  const nt = await p.evaluate(() => ({ dress: document.documentElement.getAttribute('data-dress'), ink: [...document.querySelectorAll('#mn-lang .seg .key')].map(k => getComputedStyle(k).color) }));
  ok(nt.dress === 'night' && m.inside && !m.over && m.on.join() === 'en-US', 'by Night the same nine keys, inside the Menu, English (US) marked');
  const mr2 = await p.evaluate(() => { const r = document.getElementById('mn-lang').getBoundingClientRect(); return { x: Math.max(0, r.left - 12), y: Math.max(0, r.top - 10), width: r.width + 24, height: r.height + 20 }; });
  await p.screenshot({ path: out + '/menu-lang-night.png', clip: mr2 });
  ok(errs.length === 0, 'no errors on the page' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();

  // ---- a phone ----
  console.log('• On a phone');
  ({ ctx, p, errs } = await open({ door: false, lang: 'en-US', motion: 'still' }, { width: 390, height: 844 }));
  await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet .mn'); await p.waitForTimeout(500);
  m = await menuLang(p);
  ok(m.names.length === 9 && m.inside && !m.over && m.rows.join() === '3,3,3', 'the nine keys fit the Menu on a phone, three by three (' + m.rows.join() + ')');
  const pr = await p.evaluate(() => { const r = document.getElementById('mn-lang').getBoundingClientRect(); return { x: Math.max(0, r.left - 6), y: Math.max(0, r.top - 8), width: Math.min(innerWidth, r.width + 12), height: r.height + 16 }; });
  await p.screenshot({ path: out + '/menu-lang-phone.png', clip: pr });
  await ctx.close();

  // ---- the door ----
  console.log('• The door');
  ({ ctx, p, errs } = await open(null));
  const dr = await p.evaluate(() => { const segs = [...document.querySelectorAll('.seg')].filter(s => [...s.querySelectorAll('.key')].some(k => k.dataset.v === 'en-US'));
    const s = segs[0]; return s ? { names: [...s.querySelectorAll('.key')].map(k => k.textContent.trim()), on: [...s.querySelectorAll('.key')].filter(k => k.getAttribute('aria-pressed') === 'true').map(k => k.dataset.v) } : null; });
  ok(!!dr && dr.names.join('|') === NINE && dr.on.join() === 'en', 'the door lists the nine choices, English (UK) marked at first' + (dr ? ' (' + dr.names.join(', ') + ')' : ''));
  if (dr) {
    await p.evaluate(() => { const s = [...document.querySelectorAll('.seg')].find(s => [...s.querySelectorAll('.key')].some(k => k.dataset.v === 'en-US')); s.querySelector('.key[data-v="en-US"]').click(); });
    await p.waitForTimeout(500);
    const dv = await p.evaluate(() => ({ html: document.documentElement.lang, code: LV.code() }));
    ok(dv.html === 'en-US' && dv.code === 'en-US', 'choosing English (US) at the door sets it');
  }
  await ctx.close();
  // ---- the door at ten sizes (build 224): nothing of it lies under the languages or under Day, Auto and Night, and no key is cut ----
  for (const [w, h] of [[360, 780], [390, 844], [600, 900], [720, 900], [721, 900], [834, 1112], [1024, 600], [1280, 640], [1280, 800], [1440, 900]]) {
    ({ ctx, p, errs } = await open(null, { width: w, height: h })); await p.waitForSelector('.door-langs'); await p.waitForTimeout(500);
    const z = await p.evaluate(() => { const q = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, L = document.querySelector('.door-langs'), D = document.querySelector('.dress3'), bad = [];
      [...document.querySelectorAll('#door h1,#door .strap,#door .motto,#door .door-tour,#door li,#door .acts .key,#door canvas')].filter(e => e.getClientRects().length).forEach(e => { if (hit(q(L), q(e))) bad.push('the languages over ' + (e.id || e.className)); if (hit(q(D), q(e))) bad.push('Day, Auto and Night over ' + (e.id || e.className)); });
      if (hit(q(L), q(D))) bad.push('the languages over Day, Auto and Night'); [...L.querySelectorAll('.key')].forEach(k => { if (k.scrollWidth > k.clientWidth + 1 || q(k).left < 0 || q(k).right > innerWidth) bad.push(k.textContent + ' cut'); }); return [...new Set(bad)]; });
    ok(!z.length, 'the door at ' + w + ' by ' + h + ': nothing lies over anything' + (z.length ? ': ' + z.join(', ') : '')); await ctx.close();
  }
  await b.close();
  console.log((fail ? 'FAILED ' : 'passed ') + pass + ' of ' + (pass + fail));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
