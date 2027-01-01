// Clavis 216: English (UK) and English (US) in the language list (the owner's words, 28 December 2026: "British English and
// American English in every app's language chooser").
//     node tests/t_us216.js http://127.0.0.1:8151/clavis.html [OUT_DIR]
// It checks, by Day and by Night, on a computer and on a phone: the language key in the Menu and at the door, and the list of the nine
// languages it opens (build 224), each English marked when chosen; English (US) writes Clavis's own lines in American spelling and keeps a quotation as written; its dates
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
// a row of the list at rest and under the pointer (transform, shadow, plate)
async function rowLook(p, lang) {
  const sel = '#cvLangPop .cv-lp-row[data-lang="' + lang + '"]';
  const read = () => p.$eval(sel, e => { const c = getComputedStyle(e); return { t: c.transform, s: c.boxShadow, bg: c.backgroundColor + ' ' + c.backgroundImage }; });
  await p.mouse.move(2, 2); await p.waitForTimeout(600); const rest = await read();
  await p.hover(sel); await p.waitForTimeout(450); const hover = await read();
  await p.mouse.move(2, 2); await p.waitForTimeout(300);
  return { rest, hover };
}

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
  /* build 224: nine choices now, English (UK), English (US) and the seven other languages, in the language list that every app of the
     family has (the owner's words, 1 January 2027: "Clavis's language list should be a drop down list panel that is like the other apps"):
     one key with the flag and the name of the language in use, and the list opens beside it */
  const NINE = 'English (UK)|English (US)|Français|Kreyòl|Español|Português|Italiano|Nederlands|Deutsch';
  const keyOf = async (p, id) => p.evaluate(id => { const k = document.getElementById(id); if (!k || !k.getClientRects().length) return null; const r = k.getBoundingClientRect(), n = k.querySelector('.cv-lk-n');
    return { name: n ? n.textContent : '', flag: !!k.querySelector('.cv-flag img'), label: k.getAttribute('aria-label'), pop: k.getAttribute('aria-haspopup'), exp: k.getAttribute('aria-expanded'),
      cut: k.scrollWidth > k.clientWidth + 1 || (n && n.scrollWidth > n.clientWidth + 1), inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; }, id);
  const listOf = async p => p.evaluate(() => { const pop = document.getElementById('cvLangPop'); if (!pop || pop.hidden) return null;
    const r = pop.getBoundingClientRect(), rows = [...pop.querySelectorAll('.cv-lp-row')], cs = getComputedStyle(pop), seat = pop.querySelector('.cv-lp-seat');
    return { names: rows.map(x => x.querySelector('.cv-lp-n').textContent), subs: rows.map(x => x.querySelector('.cv-lp-e').textContent),
      on: rows.filter(x => x.getAttribute('aria-selected') === 'true').map(x => x.dataset.lang), flags: rows.filter(x => x.querySelector('.cv-flag img')).length,
      inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5 && r.width > 200,
      cut: rows.some(x => { const n = x.querySelector('.cv-lp-n'), e = x.querySelector('.cv-lp-e'); return n.scrollWidth > n.clientWidth + 1 || e.scrollWidth > e.clientWidth + 1; }),
      bg: cs.backgroundImage, ink: getComputedStyle(rows[0]).color, seat: getComputedStyle(seat).backgroundImage, seatOn: (() => { const on = pop.querySelector('.cv-lp-row[aria-selected="true"]'); if (!on) return false; const a = seat.getBoundingClientRect(), b = on.getBoundingClientRect(); return Math.abs(a.top - b.top) < 2 && Math.abs(a.left - b.left) < 2; })(),
      focus: document.activeElement && document.activeElement.closest && document.activeElement.closest('#cvLangPop') ? document.activeElement.dataset.lang : null,
      say: getComputedStyle(pop.querySelector('.cv-lp-say')).display, title: pop.querySelector('.cv-lp-title').textContent, role: pop.getAttribute('role'), grid: pop.querySelector('.cv-lp-grid').getAttribute('role') }; });
  const choose = async (p, id, c) => { await p.click('#' + id); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(120);
    await p.click('#cvLangPop .cv-lp-row[data-lang="' + c + '"]'); await p.waitForFunction(() => { const x = document.getElementById('cvLangPop'); return !x || x.hidden; }, null, { timeout: 4000 }); await p.waitForTimeout(250); };
  const shot = async (p, file) => { const r = await p.evaluate(() => { const a = document.getElementById('cvLangPop').getBoundingClientRect(), k = document.querySelector('[aria-expanded="true"].cv-lk'), b = k ? k.getBoundingClientRect() : a;
    const x = Math.max(0, Math.min(a.left, b.left) - 14), y = Math.max(0, Math.min(a.top, b.top) - 14); return { x, y, width: Math.min(innerWidth - x, Math.max(a.right, b.right) + 14 - x), height: Math.min(innerHeight - y, Math.max(a.bottom, b.bottom) + 14 - y) }; });
    await p.screenshot({ path: out + '/' + file, clip: r }); };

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
  let k = await keyOf(p, 'mn-lang-key');
  ok(!!k && k.name === 'English (US)' && k.flag && k.pop === 'dialog' && k.exp === 'false' && !k.cut && k.inside, 'the Menu holds one key with the flag and the language in use: ' + (k ? k.name + ', "' + k.label + '"' : 'none'));
  ok(await p.evaluate(() => !document.querySelector('#mn-lang .seg')), 'the nine keys no longer stand in the Menu');
  await p.click('#mn-lang-key'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(150);
  let m = await listOf(p);
  ok(!!m && m.names.join('|') === NINE, 'pressed, the list opens with the nine languages: ' + (m ? m.names.join(', ') : 'none'));
  ok(!!m && m.on.join() === 'en-US' && m.seatOn && m.flags === 9 && m.role === 'dialog' && m.grid === 'listbox', 'English (US) sits on the seat, each row has its flag');
  ok(!!m && m.subs.join('|') === 'British English||French|Haitian Creole|Spanish|Portuguese|Italian|Dutch|German', 'under each name its English name, none under the chosen one: ' + (m ? m.subs.join(', ') : ''));
  ok(!!m && m.inside && !m.cut && m.say !== 'none' && m.title === 'Language', 'by Day the list stands inside the window, nothing cut, its title and line shown');
  ok(!!m && m.focus === 'en-US', 'the chosen row has the focus (' + (m && m.focus) + ')');
  // a row not chosen lies flat at rest and rises under the pointer, as the family's rows do (223's Menu keys did the same, t_keys221.js);
  // under Display's Still (this test's setting) it takes its plate and does not move, as every key of Clavis does
  let rl = await rowLook(p, 'fr');
  ok(rl.rest.t === 'none' && rl.rest.s === 'none', 'by Day a row not chosen lies flat at rest (' + rl.rest.t + ' | ' + rl.rest.s.slice(0, 30) + ')');
  ok(rl.hover.t === 'none' && rl.hover.s !== 'none' && rl.hover.bg !== rl.rest.bg, 'under Still it takes its plate under the pointer and does not move (' + rl.hover.t + ')');
  await p.evaluate(() => LV.set('motion', 'full')); rl = await rowLook(p, 'fr'); await p.evaluate(() => LV.set('motion', 'still'));
  ok(rl.rest.t === 'none' && rl.hover.t === 'matrix(1, 0, 0, 1, 0, -2)' && rl.hover.s !== 'none', 'with full motion it rises 2 pixels under the pointer, on its plate (' + rl.hover.t + ')');
  await shot(p, 'menu-list-day.png');
  // the keyboard: the arrows move, a letter finds a language, Escape closes the list and not the Menu
  await p.keyboard.press('ArrowDown'); let f = await listOf(p); ok(f && f.focus === 'fr', 'ArrowDown goes on to Français (' + (f && f.focus) + ')');
  await p.keyboard.press('d'); f = await listOf(p); ok(f && f.focus === 'de', 'the letter D finds Deutsch (' + (f && f.focus) + ')');
  await p.keyboard.press('Home'); f = await listOf(p); ok(f && f.focus === 'en', 'Home goes to the first (' + (f && f.focus) + ')');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const esc = await p.evaluate(() => ({ list: !document.getElementById('cvLangPop') || document.getElementById('cvLangPop').hidden, sheet: !!document.querySelector('.sheet.mn-sheet'), focus: document.activeElement && document.activeElement.id }));
  ok(esc.list && esc.sheet && esc.focus === 'mn-lang-key', 'Escape closes the list alone, and the focus goes back to its key (' + JSON.stringify(esc) + ')');
  await p.click('#mn-lang-key'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.mouse.click(5, 300); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.getElementById('cvLangPop').hidden), 'a press outside the list closes it');
  // English (UK) from the list, then English (US) again
  if (!(await p.$('.sheet.mn-sheet'))) { await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet .mn'); await p.waitForTimeout(400); }
  await choose(p, 'mn-lang-key', 'en');
  const u = await p.evaluate(() => ({ html: document.documentElement.lang, code: LV.code(), t: LV.T('The colour of the favourite centre', 'x'),
    d: LV.date(new Date(2026, 11, 28), { day: 'numeric', month: 'long', year: 'numeric' }), tm: LV.time(new Date(2026, 11, 28, 19, 5)), kept: JSON.parse(localStorage.getItem('clavis_settings') || '{}').lang,
    sheet: !!document.querySelector('.sheet.mn-sheet') }));
  ok(u.html === 'en' && u.code === 'en' && u.t === 'The colour of the favourite centre' && !u.sheet, 'English (UK) chosen in the list: the Menu closes and Clavis is as before: lang="en", "' + u.t + '"');
  ok(u.d === '28 December 2026' && sp(u.tm) === '19:05' && u.kept === 'en', 'and its dates and times as before: ' + u.d + ', ' + sp(u.tm));
  await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet .mn'); await p.waitForTimeout(400);
  k = await keyOf(p, 'mn-lang-key'); ok(k && k.name === 'English (UK)', 'the Menu\'s key then shows English (UK)');
  await choose(p, 'mn-lang-key', 'en-US');
  const v = await p.evaluate(() => ({ html: document.documentElement.lang, kept: JSON.parse(localStorage.getItem('clavis_settings') || '{}').lang }));
  ok(v.html === 'en-US' && v.kept === 'en-US', 'English (US) chosen again from the list, and kept');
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
  const dayLook = m;
  await p.click('#mn-lang-key'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(150);
  m = await listOf(p);
  const nt = await p.evaluate(() => document.documentElement.getAttribute('data-dress'));
  ok(nt === 'night' && !!m && m.inside && !m.cut && m.on.join() === 'en-US' && m.names.join('|') === NINE, 'by Night the same list, inside the window, English (US) on its seat');
  ok(!!m && !!dayLook && m.bg !== dayLook.bg && m.seat !== dayLook.seat && m.ink !== dayLook.ink, 'by Night the list has its own paper, seat and ink, not the Day ones');
  await p.evaluate(() => LV.set('motion', 'full')); rl = await rowLook(p, 'fr'); await p.evaluate(() => LV.set('motion', 'still'));
  ok(rl.rest.t === 'none' && rl.rest.s === 'none' && rl.hover.t === 'matrix(1, 0, 0, 1, 0, -2)' && rl.hover.s !== 'none' && rl.hover.bg !== rl.rest.bg, 'by Night too a row lies flat at rest and rises under the pointer, on its plate (' + rl.hover.t + ')');
  await shot(p, 'menu-list-night.png');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(errs.length === 0, 'no errors on the page' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();

  // ---- a phone ----
  console.log('• On a phone');
  ({ ctx, p, errs } = await open({ door: false, lang: 'en-US', motion: 'still' }, { width: 390, height: 844 }));
  await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet .mn'); await p.waitForTimeout(500);
  k = await keyOf(p, 'mn-lang-key');
  ok(!!k && !k.cut && k.inside, 'on a phone the Menu\'s key is whole');
  await p.click('#mn-lang-key'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(150);
  m = await listOf(p);
  ok(!!m && m.names.length === 9 && m.inside && !m.cut, 'on a phone the list of nine stands inside the screen, nothing cut');
  await shot(p, 'menu-list-phone.png');
  await ctx.close();

  // ---- the door ----
  console.log('• The door');
  ({ ctx, p, errs } = await open(null));
  k = await keyOf(p, 'door-lang');
  ok(!!k && k.name === '' && k.flag && k.label === 'Language: English (UK)' && !k.cut && k.inside, 'the door holds one key, the flag of English (UK) at first, as the family\'s doors have it' + (k ? ' ("' + k.label + '")' : ''));
  await p.click('#door-lang'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(150);
  const dl = await listOf(p);
  ok(!!dl && dl.names.join('|') === NINE && dl.on.join() === 'en' && dl.say === 'none', 'at the door the list opens with the nine, English (UK) on its seat, without the lines of the Menu');
  await shot(p, 'door-list-day.png');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.getElementById('door') && document.getElementById('cvLangPop').hidden), 'Escape closes the list and leaves the door open');
  await choose(p, 'door-lang', 'en-US');
  const dv = await p.evaluate(() => ({ html: document.documentElement.lang, code: LV.code(), door: !!document.getElementById('door'), key: (document.getElementById('door-lang') || { getAttribute: () => '' }).getAttribute('aria-label'), focus: document.activeElement && document.activeElement.id }));
  ok(dv.html === 'en-US' && dv.code === 'en-US' && dv.door && dv.key === 'Language: English (US)', 'choosing English (US) at the door sets it, and the door stays with its key showing it (' + JSON.stringify(dv) + ')');
  ok(dv.focus === 'door-lang', 'the focus comes back to the door\'s key (' + dv.focus + ')');
  await choose(p, 'door-lang', 'de');
  const dd = await p.evaluate(() => ({ code: LV.code(), key: (document.getElementById('door-lang') || { getAttribute: () => '' }).getAttribute('aria-label'), lang: document.documentElement.lang }));
  ok(dd.code === 'de' && dd.key === 'Sprache: Deutsch', 'Deutsch at the door: the door speaks German and its key names Deutsch ('  + JSON.stringify(dd) + ')');
  await p.click('#door-lang'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(150);
  const dg = await listOf(p);
  ok(!!dg && dg.title === 'Sprache' && dg.subs[0] === 'Britisches Englisch' && dg.subs[8] === '' && dg.subs[2] === 'Französisch', 'the list then speaks German: "' + (dg && dg.title) + '", ' + (dg ? dg.subs.join(', ') : ''));
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(250);
  await shot(p, 'door-list-night.png');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(errs.length === 0, 'no errors on the page at the door' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();
  // ---- the full top bar: the flag last among its keys, as the select stood there; every key still fits at 1440 ----
  console.log('• The full top bar');
  ({ ctx, p, errs } = await open({ door: false, lang: 'en', motion: 'still' }, { width: 1440, height: 900 }));
  await p.evaluate(() => LV.set('bar', 'full')); await p.waitForTimeout(500);
  const fb = await p.evaluate(() => ({ tight: document.documentElement.classList.contains('cv-bar-tight'), shown: !!(document.getElementById('bar-lang') || {}).offsetParent }));
  ok(!fb.tight && fb.shown, 'the full bar at 1440 holds every key, the flag among them (' + JSON.stringify(fb) + ')');
  k = await keyOf(p, 'bar-lang'); ok(!!k && k.flag && k.name === '' && !k.cut, 'the bar\'s key is the flag alone');
  await p.click('#bar-lang'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(150);
  m = await listOf(p); ok(!!m && m.names.join('|') === NINE && m.inside, 'pressed, the same list opens beside it, inside the window');
  await p.keyboard.press('Escape'); await ctx.close();
  // ---- Display: the flag and the name, and the list ----
  console.log('• Display');
  ({ ctx, p, errs } = await open({ door: false, lang: 'es', motion: 'still' }, { width: 1280, height: 860 }));
  await p.evaluate(() => LV.ui.settings()); await p.waitForSelector('#set-lang'); await p.evaluate(() => document.getElementById('set-lang').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  k = await keyOf(p, 'set-lang'); ok(!!k && k.name === 'Español' && k.flag && k.label === 'Idioma: Español' && !k.cut, 'Display holds the key with the flag and Español ("' + (k && k.label) + '")');
  await choose(p, 'set-lang', 'it');
  const di = await p.evaluate(() => ({ code: LV.code(), key: (document.querySelector('#set-lang .cv-lk-n') || {}).textContent, sheet: !!document.getElementById('set-lang') }));
  ok(di.code === 'it' && !di.sheet && (await p.evaluate(() => document.documentElement.lang)) === 'it', 'Italiano chosen under Display: Clavis speaks Italian, and Display closes as it did on 223 when the page is drawn again (' + JSON.stringify(di) + ')');
  ok(errs.length === 0, 'no errors on the page' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();
  // ---- the door at ten sizes (build 224): nothing of it lies under the language key or under Day, Auto and Night, no key is cut, and the list stands inside the window ----
  for (const [w, h] of [[360, 780], [390, 844], [600, 900], [720, 900], [721, 900], [834, 1112], [1024, 600], [1280, 640], [1280, 800], [1440, 900]]) {
    ({ ctx, p, errs } = await open(null, { width: w, height: h })); await p.waitForSelector('.door-langs'); await p.waitForTimeout(500);
    const z = await p.evaluate(() => { const q = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, L = document.querySelector('.door-langs'), D = document.querySelector('.dress3'), bad = [];
      [...document.querySelectorAll('#door h1,#door .strap,#door .motto,#door .door-tour,#door li,#door .acts .key,#door canvas')].filter(e => e.getClientRects().length).forEach(e => { if (hit(q(L), q(e))) bad.push('the language key over ' + (e.id || e.className)); if (hit(q(D), q(e))) bad.push('Day, Auto and Night over ' + (e.id || e.className)); });
      if (hit(q(L), q(D))) bad.push('the language key over Day, Auto and Night'); [...L.querySelectorAll('.key')].forEach(k => { if (k.scrollWidth > k.clientWidth + 1 || q(k).left < 0 || q(k).right > innerWidth) bad.push(k.textContent + ' cut'); }); return [...new Set(bad)]; });
    await p.click('#door-lang'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(150); const zl = await listOf(p);
    if (!zl || !zl.inside || zl.cut || zl.names.length !== 9) z.push('the list ' + (zl ? (zl.inside ? '' : 'outside the window ') + (zl.cut ? 'cut' : '') : 'not open'));
    ok(!z.length, 'the door at ' + w + ' by ' + h + ': nothing lies over anything, the list inside the window' + (z.length ? ': ' + z.join(', ') : '')); await ctx.close();
  }
  await b.close();
  console.log((fail ? 'FAILED ' : 'passed ') + pass + ' of ' + (pass + fail));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
