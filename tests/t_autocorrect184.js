/* Clavis build 184: autocorrect (src/autocorrect.js; its lists made by tools/make_ac.py and carried inside the page; the Writing room in
   Settings, src/ui2.js and src/settings.js).
   Her words (29 November 2026): "I want Clavis to have autocorrect and have both US and UK spelling as well as French and Haitian Creole to
   start. I want Spanish to be added on later and for the app to also be translated to Spanish as well and then Italian and Portuguese. I want
   to cover all of the Latin based languages later on. I want Clavis to be multilingual."
   This test checks: the five lists carried inside the page; the engine's judgement on fixed examples in the three languages (the same
   examples it was weighed on while it was made, beside thousands of slips of each kind); typing in a text box: a word put right when it
   ends, with the small note; Backspace at once puts back what was typed and keeps the word; Undo on the note does the same, the caret where
   it was; a full stop waits for the space after it; an address, a password, a box marked not to be checked and the search box (until she
   asks) are left alone; French and Kreyòl writing; Interpres only from English, French or Kreyòl; Tabula on the Desk; the Writing room on
   the Settings page and in the panel (the switch, the languages, the spelling, her words); Did you mean in French and Kreyòl; the note in
   the three languages and by Night; and nothing she types sent anywhere.
   node tests/t_autocorrect184.js URL     (the repository served over http, as the other tests: http://127.0.0.1:8177/clavis.html) */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }

const EN = 'We walked along the river and talked about the ', FR = 'Nous avons marché le long de la rivière et nous avons parlé de la ', HT = 'Mwen te ale nan mache a epi mwen te achte yon ';
/* [typed, the text before it, what is written (null: left as typed), English spelling, Clavis's language] */
const CASES = [
  ['teh', EN, 'the'], ['recieve', EN, 'receive'], ['seperate', EN, 'separate'], ['definately', EN, 'definitely'], ['becuase', EN, 'because'],
  ['wich', EN, 'which'], ['thier', EN, 'their'], ['adn', EN, 'and'], ['isnt', EN, "isn't"], ['theyre', EN, "they're"], ['dont', EN, "don't"],
  ['i', EN, 'I'], ['im', EN, "I'm"], ['Teh', 'It rained. ', 'The'], ['colour', EN, 'color', 'us'], ['color', EN, 'colour', 'uk'],
  ['organize', EN, 'organise', 'uk'], ['colour', EN, null, 'any'], ['the', EN, null], ['maison', EN, null], ['Mireille', EN, null],
  ['NASA', EN, null], ['clean-ups', EN, null], ['doaj', EN, null], ['Schedae', 'It rained. ', null], ['lekol', EN, null],
  ['dont', '', null], ['dont', FR, null, null, 'fr'],
  ['tres', FR, 'très', null, 'fr'], ['deja', FR, 'déjà', null, 'fr'], ['francais', FR, 'français', null, 'fr'], ['ecole', FR, 'école', null, 'fr'],
  ['aujourdhui', FR, 'aujourd’hui', null, 'fr'], ['a', FR, null, null, 'fr'], ['ou', FR, null, null, 'fr'], ['maison', FR, null, null, 'fr'],
  ['the', FR, null, null, 'fr'], ['l’ecole', FR, 'l’école', null, 'fr'], ["l'ecole", FR, "l'école", null, 'fr'],
  ['lekol', HT, 'lekòl', null, 'ht'], ['fe', HT, 'fè', null, 'ht'], ['kreyol', HT, 'kreyòl', null, 'ht'], ['koule', HT, null, null, 'ht'],
  ['po', HT, null, null, 'ht'], ['kon', HT, null, null, 'ht'], ['bouke', HT, null, null, 'ht'], ['batay', HT, null, null, 'ht'], ['pèn', HT, null, null, 'ht'],
  ['pe', HT, null, null, 'ht'], ['chémiz', HT, null, null, 'ht'], ['le', HT, null, null, 'ht'], ['me', HT, null, null, 'ht'],
  ['role', FR, 'rôle', null, 'fr'], ['cafe', FR, 'café', null, 'fr'], ['voila', FR, null, null, 'fr'], ['fete', FR, 'fête', null, 'fr'],
  ['he', FR, null, null, 'fr'], ['see', FR, null, null, 'fr'], ['mache', FR, null, null, 'fr'],
  ['aujourdhui', "Il a dit qu'il viendrait ", "aujourd'hui", null, 'fr'], ['dont', 'I said that I ', "don't"], ['dont', 'I said that I’ ', 'don’t'],
  ['wont', EN, null], ['cant', EN, null], ['Teh', '', 'The'], ['teh', 'Nous avons parlé de la ', null, null, 'fr'],
  /* "As I type it": a word put right in the spelling the sentence already uses */
  ['behavoir', 'The colour of the harbour was lovely and we ', 'behaviour', 'any'], ['behavoir', 'The color of the harbor was lovely and we ', 'behavior', 'any'],
];

(async () => {
  const b = await chromium.launch();
  const fresh = async (o) => {
    o = o || {};
    const ctx = await b.newContext({ viewport: o.viewport || { width: 1280, height: 900 }, timezoneId: 'Europe/London', locale: o.locale || 'en-GB' });
    await mock.install(ctx, {});
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
      Object.assign({ door: false, lang: 'en' }, o.settings || {}));
    const p = await ctx.newPage(); const errs = [], sent = [];
    p.on('pageerror', e => errs.push('page: ' + String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    p.on('request', r => { sent.push(r.url() + ' ' + (r.postData() || '')); });
    const open = async (hash) => { await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw' + (hash || '')); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); };
    await open(o.hash);
    return { ctx, p, errs, sent, open };
  };
  const ready = (p) => p.waitForFunction(() => LV.ac && ['en', 'fr', 'ht'].every(l => LV.ac.ready(l)), null, { timeout: 30000 });
  /* a writing box in Clavis's own page (a text area is one autocorrect writes in, as the notes', Vesta's and Interpres's are) */
  const box = async (p, attrs) => {
    await p.evaluate(a => { const o = document.getElementById('t-ac'); if (o) o.remove(); const t = document.createElement(a && a.tag || 'textarea'); t.id = 't-ac';
      Object.keys(a || {}).forEach(k => { if (k !== 'tag') t.setAttribute(k, a[k]); }); t.style.cssText = 'position:fixed;left:40px;top:160px;width:560px;height:120px;z-index:250;font:16px/1.4 sans-serif';
      document.body.appendChild(t); }, attrs || null);
    await p.click('#t-ac'); await ready(p);
  };
  const val = (p, sel) => p.evaluate(s => { const e = document.querySelector(s || '#t-ac'); return e.value != null ? e.value : e.textContent; }, sel);
  const note = (p) => p.evaluate(() => { const n = document.getElementById('cv-ac'); return n ? { shown: n.classList.contains('show'), text: n.textContent.replace(/\s+/g, ' ').trim(),
    was: (n.querySelector('.cv-ac-was') || {}).textContent || '', now: (n.querySelector('.cv-ac-now') || {}).textContent || '', key: (n.querySelector('.cv-ac-key') || {}).textContent || '' } : { shown: false }; });
  const words = (p) => p.evaluate(() => (LV.S.acWords || []).join(','));

  /* ---- 1. the lists, carried inside the page; the judgement on the fixed examples ---- */
  let { ctx, p, errs, sent, open } = await fresh();
  const carried = await p.evaluate(() => ['ac-en-txt', 'ac-en-fix-txt', 'ac-en-freq-txt', 'ac-fr-txt', 'ac-ht-txt'].map(n => { const e = document.getElementById('lvres-' + n); return e ? e.textContent.length : 0; }));
  ok(carried.every(n => n > 1000), 'the five lists are carried inside the page (' + carried.join(', ') + ' characters, gzipped)');
  const d = await p.evaluate(() => ({ ac: LV.S.ac, langs: (LV.S.acLangs || []).join(','), en: LV.S.acEn, search: LV.S.acSearch, words: (LV.S.acWords || []).length }));
  ok(d.ac === true && d.langs === 'en,fr,ht' && d.en === 'uk' && d.search === false && d.words === 0, 'at first: on, in English, French and Kreyòl, British spelling (this device writes British English), the search box left alone: ' + JSON.stringify(d));
  await p.evaluate(() => LV.ac.load(['en', 'fr', 'ht'])); await ready(p);
  const wrong = await p.evaluate(cases => { const keep = { lang: LV.S.lang, en: LV.S.acEn }, out = [];
    cases.forEach(c => { LV.S.acEn = c[3] || 'uk'; LV.S.lang = c[4] || 'en'; const got = LV.ac.judge(c[0], c[1]); if (got !== c[2]) out.push(c[0] + ' → ' + got + ' (wanted ' + c[2] + ')'); });
    LV.S.lang = keep.lang; LV.S.acEn = keep.en; return out; }, CASES);
  ok(wrong.length === 0, 'the ' + CASES.length + ' fixed examples, in English (British, American and as typed), French and Kreyòl, all judged as they should be' + (wrong.length ? ': ' + wrong.join('; ') : ''));

  /* ---- 2. typing: put right when the word ends; the note; Backspace; Undo; the full stop; what is left alone ---- */
  await box(p);
  await p.keyboard.type('We walked along the river and talked about teh');
  ok(await val(p) === 'We walked along the river and talked about teh', 'nothing changes while the word is still being typed');
  await p.keyboard.type(' ');
  let v = await val(p), n = await note(p);
  ok(v === 'We walked along the river and talked about the ', 'when the word ends, the slip is put right: ' + JSON.stringify(v.slice(-20)));
  ok(n.shown && n.was === 'teh' && n.now === 'the' && n.key === 'Undo', 'a small note says what changed, with Undo: ' + n.text);
  const nb = await p.evaluate(() => { const r = document.getElementById('cv-ac').getBoundingClientRect(), t = document.getElementById('t-ac').getBoundingClientRect(); return { inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, near: r.top >= t.top && r.top <= t.bottom + 40 }; });
  ok(nb.inside && nb.near, 'the note stands beside the word, inside the window: ' + JSON.stringify(nb));
  await p.keyboard.press('Backspace');
  v = await val(p); n = await note(p);
  ok(v === 'We walked along the river and talked about teh', 'Backspace at once puts back what was typed (the space it takes away): ' + JSON.stringify(v.slice(-20)));
  ok(/kept as you typed it/.test(n.text) && /Forget it/.test(n.text) && await words(p) === 'teh', 'and Clavis keeps the word, saying so, with Forget it: ' + n.text);
  await p.keyboard.type(' ');
  ok(await val(p) === 'We walked along the river and talked about teh ', 'a word kept is left as typed from then on');
  await p.click('#cv-ac .cv-ac-key');
  ok(await words(p) === '', 'Forget it lets the word go');
  await box(p);
  await p.keyboard.type('I recieve '); await p.keyboard.type('the letter');
  ok(await val(p) === 'I receive the letter', 'put right, and writing goes on');
  await p.click('#cv-ac .cv-ac-key');
  const after = await p.evaluate(() => { const t = document.getElementById('t-ac'); return { v: t.value, s: t.selectionStart, e: t.selectionEnd, f: document.activeElement === t }; });
  ok(after.v === 'I recieve the letter' && after.s === after.v.length && after.e === after.s && after.f, 'Undo on the note puts back what was typed, with the caret where she was writing: ' + JSON.stringify(after));
  ok(await words(p) === 'recieve', 'and keeps that word too');
  await p.evaluate(() => LV.ac.forget('recieve'));   /* let it go again, so the boxes below put it right */
  await box(p);
  await p.keyboard.type('It was teh.');
  ok(await val(p) === 'It was teh.', 'a full stop waits for the space after it (so 3.5 or an address is never touched)');
  await p.keyboard.type(' Then teh rain came, at www.teh.com and on recieve.example/teh ');
  v = await val(p);
  ok(v === 'It was the. Then the rain came, at www.teh.com and on recieve.example/teh ', 'after the space the word is put right, and the pieces of an address are left alone: ' + JSON.stringify(v));
  await box(p);
  await p.keyboard.type('NASA and Mireille and Ana met teh ');
  ok(await val(p) === 'NASA and Mireille and Ana met the ', 'a word in capitals and the names inside a sentence are left alone');
  await box(p, { 'data-ac': 'off' });
  await p.keyboard.type('teh adn ');
  ok(await val(p) === 'teh adn ', 'a box marked not to be checked is left alone');
  await box(p, { tag: 'input', type: 'password' });
  await p.keyboard.type('teh adn ');
  ok(await val(p) === 'teh adn ', 'a password is never touched');
  await box(p, { tag: 'input', type: 'text', spellcheck: 'false' });
  await p.keyboard.type('teh adn ');
  ok(await val(p) === 'teh adn ', 'nor a box that asks for no spelling (a code, an address)');
  await p.evaluate(() => document.getElementById('t-ac').remove());

  /* ---- 3. French and Kreyòl, read from the words around ---- */
  await box(p);
  await p.keyboard.type('Nous avons marché le long de la rivière et nous avons parlé de la ecole et du cafe ');
  ok(await val(p) === 'Nous avons marché le long de la rivière et nous avons parlé de la école et du café ', 'French writing has its accents put back: ' + JSON.stringify((await val(p)).slice(-24)));
  await box(p);
  await p.keyboard.type('Mwen te ale nan mache a epi mwen te achte yon liv pou lekol, li fe bon ');
  ok(await val(p) === 'Mwen te ale nan mache a epi mwen te achte yon liv pou lekòl, li fè bon ', 'Kreyòl writing has its accents put back, a comma ending a word as a space does: ' + JSON.stringify((await val(p)).slice(-26)));
  await box(p);
  await p.keyboard.type('Mwen pa konnen si koule a bèl, po a ');
  ok(await val(p) === 'Mwen pa konnen si koule a bèl, po a ', 'a Kreyòl word that is written both ways (koule, koulè; po, pò) stays as typed');
  await p.evaluate(() => document.getElementById('t-ac').remove());
  ok(!sent.some(s => /recieve|\bteh\b|lekol|ecole/.test(s)), 'nothing typed so far was sent anywhere: all of it is worked out on this device');

  /* ---- 4. the search box only when asked ---- */
  await p.click('#q'); await p.keyboard.type('teh ');
  ok(await p.$eval('#q', e => e.value) === 'teh ', 'the search box is left alone at first');
  await p.evaluate(() => LV.set('acSearch', true)); await p.fill('#q', ''); await p.click('#q'); await p.keyboard.type('recieve ');
  ok(await p.$eval('#q', e => e.value) === 'receive ', 'and put right once she asks: ' + await p.$eval('#q', e => e.value));
  await p.evaluate(() => { LV.set('acSearch', false); LV.ac.hide(); }); await p.fill('#q', '');

  /* ---- 5. Interpres: only from English, French or Kreyòl ---- */
  await open('#/interpres?from=en&to=fr'); await p.waitForSelector('#ip-text');
  await p.click('#ip-text'); await ready(p); await p.keyboard.type('I recieve ');
  ok(await p.$eval('#ip-text', e => e.value) === 'I receive ' && await p.$eval('#ip-text', e => e.getAttribute('data-ac')) === 'on', 'Interpres from English puts right what is typed');
  await p.selectOption('#ip-from', 'auto'); await p.fill('#ip-text', ''); await p.click('#ip-text'); await p.keyboard.type('Me gusta mucho la playa teh ');
  ok(await p.$eval('#ip-text', e => e.value) === 'Me gusta mucho la playa teh ' && await p.$eval('#ip-text', e => e.getAttribute('data-ac')) === 'off', 'from another language, or while the language is still to be found, the words stay as typed');
  await p.fill('#ip-text', ''); await p.selectOption('#ip-from', 'en');

  /* ---- 6. Tabula on the Desk ---- */
  await p.evaluate(() => LV.desk.open('tabula'));
  const th = await p.waitForSelector('#cv-desk iframe[data-app="tabula"]', { timeout: 30000 }); const tf = await th.contentFrame();
  await tf.waitForLoadState('load'); await p.waitForTimeout(1500);
  await tf.click('#editor'); await ready(p);
  await p.keyboard.type('We walked along teh river ');
  const tt = await tf.evaluate(() => document.getElementById('editor').textContent);
  n = await note(p);
  ok(/We walked along the river/.test(tt) && n.shown && n.now === 'the', 'Tabula on the Desk: put right in its page, the note over it: ' + JSON.stringify(tt.slice(0, 40)));
  await p.keyboard.press('Backspace');
  const tb = await tf.evaluate(() => document.getElementById('editor').textContent);
  ok(/We walked along the river$/.test(tb.trim()) && !/teh/.test(tb), 'once she has written on, Backspace only takes the last letter typed (the way back is for the word just put right): ' + JSON.stringify(tb.slice(0, 40)));
  await p.evaluate(() => LV.ac.hide());

  /* ---- 7. Did you mean, in French and Kreyòl ---- */
  const dym = await p.evaluate(async () => { const keep = LV.S.lang; LV.S.lang = 'fr'; const fr = await LV.answers.spell('ecole primaire'); LV.S.lang = 'ht'; const ht = await LV.answers.spell('lekol');
    LV.S.lang = keep; return { fr, ht }; });
  ok(dym.fr === 'école primaire' && dym.ht === 'lekòl', 'Did you mean answers in French and in Kreyòl: ' + JSON.stringify(dym));
  ok(errs.length === 0, 'no error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();

  /* ---- 8. the Writing room: on the Settings page and in the panel ---- */
  ({ ctx, p, errs, sent, open } = await fresh({ hash: '#/settings?room=writing' }));
  await p.waitForSelector('#settings-page .sp-room');
  const rooms = await p.$$eval('#sp-rooms .sp-room', l => l.map(e => e.getAttribute('data-room')).join(','));
  ok(/^look,reading,writing,calm,search,data/.test(rooms), 'Settings has a Writing room, after Reading: ' + rooms);
  ok(await p.evaluate(() => [...document.querySelectorAll('#sp-cards .sp-card')].map(c => c.getAttribute('data-card')).join(',')) === 'autocorrect,spelling,tongues,words', 'its cards: Autocorrect beside English spelling, then Your languages and Your words');
  ok(await p.evaluate(() => { const a = document.getElementById('sp-card-autocorrect').getBoundingClientRect(), b = document.getElementById('sp-card-spelling').getBoundingClientRect(), c = document.getElementById('sp-card-tongues').getBoundingClientRect(); return Math.abs(a.top - b.top) < 2 && b.left > a.right && c.top > Math.max(a.bottom, b.bottom) && c.width > a.width * 1.8; }), 'at 1280 the two half cards share a row, so no half is left empty, and Your languages runs the full width below');
  ok(await p.evaluate(() => !!document.querySelector('#sp-room-writing svg') && /Autocorrect as you write/.test(document.getElementById('sp-says').textContent)), 'its key has its drawn pen, and its line says what it holds');
  await p.evaluate(() => LV.ac.load(['en', 'fr', 'ht'])); await ready(p);
  await p.click('#sp-card-autocorrect .sp-row[data-ico="✍"] label.switch');
  ok(await p.evaluate(() => LV.S.ac === false), 'the switch turns autocorrect off');
  await box(p); await p.keyboard.type('teh ');
  ok(await val(p) === 'teh ', 'and then nothing is changed');
  await p.evaluate(() => document.getElementById('t-ac').remove());
  await p.click('#sp-card-autocorrect .sp-row[data-ico="✍"] label.switch');
  ok(await p.evaluate(() => LV.S.ac === true), 'and back on');
  await p.click('#sp-card-spelling .seg .key[data-v="us"]');
  ok(await p.evaluate(() => LV.S.acEn) === 'us', 'English spelling: American');
  await p.click('#sp-card-spelling .seg .key[data-v="any"]');
  ok(await p.evaluate(() => LV.S.acEn) === 'any', 'or as she types it');
  await p.click('#sp-card-spelling .seg .key[data-v="uk"]');
  ok(await p.evaluate(() => LV.S.acEn) === 'uk', 'and back to British');
  await p.uncheck('#set-aclangs input[value="fr"]');
  ok(await p.evaluate(() => LV.S.acLangs.join(',')) === 'en,ht', 'a language can be left out');
  await p.uncheck('#set-aclangs input[value="ht"]'); await p.click('#set-aclangs input[value="en"]');
  ok(await p.evaluate(() => LV.S.acLangs.join(',')) === 'en' && await p.isChecked('#set-aclangs input[value="en"]') && /One language at least stays on/.test(await p.$eval('#lv-toast', e => e.textContent)), 'but one stays on, and Clavis says so');
  await p.check('#set-aclangs input[value="fr"]'); await p.check('#set-aclangs input[value="ht"]');
  ok(await p.evaluate(() => LV.S.acLangs.slice().sort().join(',')) === 'en,fr,ht', 'and all three come back');
  await p.fill('#set-acword', 'Tabula2'); await p.click('#set-ackeep');
  ok(await words(p) === 'Tabula2' && await p.$eval('#set-acchips', e => /Tabula2/.test(e.textContent)), 'Your words: a word added is kept, and listed');
  await p.click('#set-acchips .ac-chip[data-word="Tabula2"] .ac-x');
  ok(await words(p) === '' && !(await p.$('#set-acchips .ac-chip')), 'and forgotten with its ×');
  await p.fill('#sp-find', 'autocorrect');
  ok(await p.evaluate(() => !!document.querySelector('#sp-cards .sp-row[data-ico="✍"]')), 'Find a setting finds it');
  await p.fill('#sp-find', '');
  /* Home is drawn on the next frame after the way changes, and drawing a page closes any panel: so the panel is opened once Home is drawn */
  await open('#/'); await p.waitForFunction(() => LV.route().path === 'home' && !document.getElementById('settings-page'));
  await p.evaluate(() => LV.ui.settings('writing'));
  await p.waitForSelector('.sheet .opt .ol');
  const pan = await p.evaluate(() => { const t = [...document.querySelectorAll('.sheet [role="tab"]')].filter(b => b.getAttribute('aria-selected') === 'true').map(b => b.textContent);
    return { on: t.join(','), rows: [...document.querySelectorAll('.sheet .opt .ol')].map(o => o.textContent.replace(/\s+/g, ' ').trim()).join(' | ') }; });
  ok(pan.on === 'Writing' && /Autocorrect/.test(pan.rows) && /English spelling/.test(pan.rows) && /Your words/.test(pan.rows), 'the Display and settings panel has the room too: ' + pan.rows);
  ok(errs.length === 0, 'no error in Settings' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();

  /* ---- 9. the note in French and Kreyòl, and by Night; a device set to American English ---- */
  for (const [lang, key, room] of [['fr', 'Annuler', 'Écriture'], ['ht', 'Anile', 'Ekriti']]) {
    ({ ctx, p, errs, sent, open } = await fresh({ settings: { lang } }));
    await box(p); await p.keyboard.type(lang === 'fr' ? 'Nous avons parlé de la ecole ' : 'Mwen te achte yon liv pou lekol ');
    n = await note(p);
    ok(n.shown && n.key === key, 'in ' + (lang === 'fr' ? 'French' : 'Kreyòl') + ' the note says ' + n.text);
    await open('#/settings?room=writing'); await p.waitForSelector('#sp-room-writing');
    ok(await p.$eval('#sp-room-writing', e => e.textContent.trim()) === room, 'and the room is called ' + room);
    ok(errs.length === 0, 'no error in ' + lang + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  ({ ctx, p, errs, sent, open } = await fresh({ settings: { dress: 'night' } }));
  await box(p); await p.keyboard.type('We walked along teh ');
  const nn = await p.evaluate(() => { const n = document.getElementById('cv-ac'), cs = getComputedStyle(n); const lum = s => { const m = s.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]); };
    return { bg: cs.backgroundColor, ink: cs.color, dark: lum(cs.backgroundColor) < 60, light: lum(cs.color) > 180 }; });
  ok(nn.dark && nn.light, 'by Night the note is dark, its words light: ' + nn.bg + ' / ' + nn.ink);
  await ctx.close();
  ({ ctx, p, errs, sent, open } = await fresh({ locale: 'en-US' }));
  ok(await p.evaluate(() => LV.S.acEn) === 'any', 'on a device set to American English, neither spelling is changed into the other until one is chosen');
  await ctx.close();

  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
