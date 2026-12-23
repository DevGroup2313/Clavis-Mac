/* Clavis build 178: its own terms of use and privacy notice, beside its own licence, asked once in the family's form. Her words (4 December
   2026), on the preview she approved: "there is no way to go back after clicking on the "Read it in full" text ... I also want you to
   underline the "Read it in full" text and also make it animated upon hover instead of just flat and motionless"; "I also don't see my name
   on the terms page, it was built by me and should be reflected there"; "I don't want the line to change colours when I hover over it".
   The sheet waits for the welcome door (and the guided tour), and nothing behind it answers until the terms are agreed; Decline keeps
   Clavis closed; the answer is kept on this device; About Clavis shows it, and the terms, the notice and the licence to read again.
   Her name is compared with the app's own (LV.AUTHOR), never written here.
     node tests/t_terms178.js URL OUT_DIR */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs');
const url = process.argv[2] || 'http://127.0.0.1:8150/clavis.html'; const out = process.argv[3] || 'out_terms178';
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const errs = [];
  const open = async (opts, settings, agreed) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opts || {})); await mock.install(ctx, { terms: !!agreed });
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
      Object.assign({ door: true, lang: 'en', dress: 'day' }, settings || {}));
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('page: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    return { ctx, p };
  };
  const sheet = p => p.evaluate(() => !!document.getElementById('cvt-veil'));
  const waitSheet = p => p.waitForSelector('#cvt-veil .cvt-sheet', { timeout: 6000 }).then(() => true, () => false);
  const st = p => p.evaluate(() => LV.terms.state());

  console.log('1. asked after the welcome door, never over it');
  let { ctx, p } = await open();
  await p.waitForSelector('#door .door-card'); await p.waitForTimeout(1200);
  ok(!(await sheet(p)), 'while the welcome door stands, the terms wait behind it');
  await p.click('#door-open'); ok(await waitSheet(p), 'once the door is shut, the terms are asked');
  ok(await p.evaluate(() => document.querySelector('.cvt-kick').textContent === 'BEFORE YOU BEGIN' && document.getElementById('cvt-h').textContent === 'Clavis’s terms'), 'Before you begin: Clavis’s terms');
  ok(await p.evaluate(() => { const n = document.querySelector('.cvt-by .cvt-name'); return !!n && !!LV.AUTHOR && n.textContent === LV.AUTHOR && /^Designed and built by /.test(document.querySelector('.cvt-by').textContent); }),
    'the sheet says who designed and built Clavis, in her own name (the app’s own)');
  ok(await p.evaluate(() => { const v = document.getElementById('cvt-veil'), r = document.querySelector('.cvt-sheet').getBoundingClientRect(); const e = document.elementFromPoint(20, 20);
    return getComputedStyle(v).position === 'fixed' && v.contains(e) && r.top >= 0 && r.bottom <= innerHeight; }), 'the sheet stands over everything, wholly in view');
  ok(await p.evaluate(() => [...document.body.children].filter(e => e.id !== 'cvt-veil' && e.id !== 'cvLockDoor' && !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LINK)$/.test(e.tagName) && !e.classList.contains('toast') && !e.classList.contains('cv-tip')).every(e => e.inert)),
    'everything behind the sheet is set aside (inert)');
  ok(await p.evaluate(() => { const t = [...document.querySelectorAll('.cvt-tabs [role=tab]')]; return t.length === 3 && t[0].getAttribute('aria-selected') === 'true' && t.map(x => x.textContent).join('|') === 'In short|Terms of use|Privacy notice'; }),
    'three tabs, In short first: In short, Terms of use, Privacy notice');
  ok(await p.evaluate(() => document.querySelectorAll('.cvt-sc').length === 6 && [...document.querySelectorAll('.cvt-sc .cvt-rf u')].every(u => /underline/.test(getComputedStyle(u).textDecorationLine) && u.textContent === 'Read it in full')),
    'six cards, each with Read it in full, underlined');
  ok(await p.evaluate(() => { const k = document.getElementById('cvt-yes'); return k.disabled && /cvt-agree/.test(k.className); }), 'I agree waits for the tick');
  await p.screenshot({ path: out + '/1_sheet_day.png' });

  console.log('2. Read it in full: it moves under the pointer, keeps its colour, and opens its section with a way back');
  const rf0 = await p.evaluate(() => { const r = document.querySelector('.cvt-sc[data-sc="2"] .cvt-rf'), u = r.querySelector('u'), a = r.querySelector('.cvt-ar');
    return { c: getComputedStyle(r).color, uc: getComputedStyle(u).textDecorationColor, off: getComputedStyle(u).textUnderlineOffset, a: getComputedStyle(a).transform, y: document.querySelector('.cvt-sc[data-sc="2"]').getBoundingClientRect().top }; });
  await p.hover('.cvt-sc[data-sc="2"]'); await p.waitForTimeout(450);
  const rf1 = await p.evaluate(() => { const r = document.querySelector('.cvt-sc[data-sc="2"] .cvt-rf'), u = r.querySelector('u'), a = r.querySelector('.cvt-ar');
    return { c: getComputedStyle(r).color, uc: getComputedStyle(u).textDecorationColor, off: getComputedStyle(u).textUnderlineOffset, a: getComputedStyle(a).transform, y: document.querySelector('.cvt-sc[data-sc="2"]').getBoundingClientRect().top }; });
  ok(rf0.c === rf1.c && rf0.uc === rf1.uc, 'the line keeps its colour under the pointer (' + rf0.c + ')');
  ok(rf0.off !== rf1.off && rf0.a !== rf1.a, 'and it moves: the line drops (' + rf0.off + ' to ' + rf1.off + ') and the arrow steps on');
  ok(rf1.y < rf0.y - 1, 'the card rises under the pointer, on its edge');
  await p.evaluate(() => { document.getElementById('cvt-read').scrollTop = 60; });
  const top0 = await p.evaluate(() => document.getElementById('cvt-read').scrollTop);
  await p.click('.cvt-sc[data-sc="2"]'); await p.waitForTimeout(250);
  let s = await st(p);
  ok(s.view === 'privacy' && s.back, 'Online only when you ask opens the Privacy notice');
  ok(await p.evaluate(() => { const b = document.getElementById('cvt-back'), r = document.getElementById('cvt-read'); const br = b.getBoundingClientRect(), rr = r.getBoundingClientRect();
    return b.textContent.includes('Back to In short') && br.top >= rr.top - 1 && br.bottom <= rr.bottom && document.querySelector('.cvt-sec[data-i="3"]').classList.contains('lit'); }),
    'Back to In short stands at the top of the text, and section 4 (when Clavis goes online) is lit');
  await p.evaluate(() => { document.getElementById('cvt-read').scrollTop = 400; }); await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const b = document.getElementById('cvt-back'), r = document.getElementById('cvt-read'); return b.getBoundingClientRect().top >= r.getBoundingClientRect().top - 1 && b.getBoundingClientRect().bottom < r.getBoundingClientRect().top + 60; }),
    'the way back stays in view while the text is read');
  await p.screenshot({ path: out + '/2_full_back.png' });
  await p.click('#cvt-back'); await p.waitForTimeout(200); s = await st(p);
  ok(s.view === 'short' && !s.back && await p.evaluate(t => document.activeElement && document.activeElement.getAttribute('data-sc') === '2' && Math.abs(document.getElementById('cvt-read').scrollTop - t) < 4, top0),
    'Back to In short returns to the card pressed, where In short stood');
  await p.click('.cvt-sc[data-sc="4"]'); await p.waitForTimeout(150); ok((await st(p)).view === 'terms', 'Every result names its source opens the Terms of use');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); s = await st(p);
  ok(s.view === 'short' && await sheet(p), 'Escape goes back to In short, and the sheet stays');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok(await sheet(p), 'Escape on In short leaves the sheet where it is (it cannot be put aside)');
  await p.click('[data-tab="privacy"]'); await p.waitForTimeout(120);
  ok(await p.evaluate(() => !document.getElementById('cvt-back') && document.querySelectorAll('.cvt-sec').length === 8), 'the Privacy notice tab: eight sections, no way back to a card not pressed');
  ok(await p.evaluate(() => [...document.querySelectorAll('.cvt-sec li')].some(li => /^Scriba, on the Desk/.test(li.textContent) && /jsDelivr/.test(li.textContent) && /Hugging Face/.test(li.textContent))),
    'the notice names Scriba’s one-time fetches (jsDelivr and Hugging Face)');
  await p.click('[data-tab="terms"]'); await p.waitForTimeout(120);
  ok(await p.evaluate(() => document.querySelectorAll('.cvt-sec').length === 10 && /10\. Contact/.test(document.querySelector('.cvt-sec[data-i="9"] h3').textContent) && !!document.querySelector('.cvt-sec[data-i="9"] .cvt-blank')),
    'the Terms of use tab: ten sections, the contact a dotted blank until it is given');

  console.log('3. nothing behind it answers; Tab stays within');
  await p.keyboard.press('/'); await p.waitForTimeout(80);
  ok(await p.evaluate(() => document.activeElement && document.getElementById('cvt-veil').contains(document.activeElement)), 'the search’s / does not reach behind the sheet');
  let inside = true; for (let i = 0; i < 18; i++) { await p.keyboard.press('Tab'); inside = inside && await p.evaluate(() => !!document.activeElement && document.getElementById('cvt-veil').contains(document.activeElement)); }
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Shift+Tab'); inside = inside && await p.evaluate(() => !!document.activeElement && document.getElementById('cvt-veil').contains(document.activeElement)); }
  ok(inside, 'Tab and Shift+Tab stay within the sheet');

  console.log('4. Decline keeps Clavis closed; Read the terms again');
  await p.click('label.cvt-tick .track'); ok(await p.evaluate(() => !document.getElementById('cvt-yes').disabled), 'the tick wakes I agree');
  await p.click('#cvt-no'); await p.waitForTimeout(150); s = await st(p);
  ok(s.st === 'declined' && await p.evaluate(() => document.getElementById('cvt-h').textContent === 'Clavis stays closed' && !!document.querySelector('.cvt-said')), 'Decline: Clavis stays closed, and says why');
  ok(await p.evaluate(() => [...document.body.children].filter(e => e.id === 'bar' || e.tagName === 'MAIN' || e.id === 'app').every(e => e.inert)), 'behind it, Clavis stays set aside');
  await p.screenshot({ path: out + '/4_declined.png' });
  await p.click('#cvt-again'); await p.waitForTimeout(150); s = await st(p);
  ok(s.st === 'sheet' && s.view === 'terms' && !s.tick && await p.evaluate(() => document.getElementById('cvt-yes').disabled && !document.getElementById('cvt-tick').checked),
    'Read the terms again opens the Terms of use, the tick cleared');

  console.log('5. I agree: kept on this device, and asked no more');
  await p.click('label.cvt-tick .track'); await p.click('#cvt-yes'); await p.waitForTimeout(500);
  ok(!(await sheet(p)), 'I agree closes the sheet');
  ok(await p.evaluate(() => [...document.body.children].every(e => !e.inert)), 'and Clavis wakes behind it');
  const rec = await p.evaluate(() => JSON.parse(localStorage.getItem('clavis_terms') || 'null'));
  /* build 208: the version as src/terms.js gives it (Version 2 from build 208), as tests/mock.js reads it */
  ok(!!rec && rec.v === mock.TERMS_V && !isNaN(Date.parse(rec.at)) && rec.build === await p.evaluate(() => String(LV.BUILD)), 'the answer is kept: the version (' + (rec && rec.v) + '), the moment, the build');
  await p.reload(); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); await p.waitForTimeout(1400);
  ok(!(await sheet(p)), 'a new start asks no more');

  console.log('6. About Clavis: the answer, and the three to read again');
  await p.evaluate(() => LV.ui.about()); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const a = document.querySelector('.sheet .cvt-about'); return !!a && a.textContent.includes('You agreed to these terms (' + LV.termsText().version + ') on ') && document.querySelectorAll('.sheet .cvt-row').length === 3; }),
    'About shows when the terms were agreed, and three raised cards: the terms, the notice, the licence');
  const ab = await p.evaluate(() => { const s = document.querySelector('.sheet .cvt-about'); s.scrollIntoView(); const r = s.getBoundingClientRect(); return r.height; });
  await p.screenshot({ path: out + '/6_about.png' });
  await p.click('.cvt-row[data-open="terms"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.getElementById('sheet-title').textContent === 'Terms of use' && document.querySelectorAll('.sheet .cvt-sec').length === 10 && !!document.querySelector('.sheet .cvt-back-about')),
    'the Terms of use open whole, with Back to About');
  await p.click('.cvt-back-about'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.getElementById('sheet-title').textContent === 'About Clavis'), 'Back to About goes back to About');
  await p.click('.cvt-row[data-open="privacy"]'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.getElementById('sheet-title').textContent === 'Privacy notice' && document.querySelectorAll('.sheet .cvt-sec').length === 8), 'the Privacy notice opens whole');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.getElementById('sheet-title') && document.getElementById('sheet-title').textContent === 'About Clavis'), 'Escape in a reader goes back to About');
  await p.click('.cvt-row[data-open="licence"]');
  ok(await p.waitForFunction(() => document.querySelectorAll('.sheet .cvt-lic h4').length > 10, null, { timeout: 8000 }).then(() => true, () => false), 'the licence opens, read from the copy Clavis carries');
  ok(await p.evaluate(() => { const l = document.querySelector('.sheet .cvt-lic'); const t = l.textContent;
    return /IN PLAIN WORDS/.test(t) && /13\. THE WORK OF OTHERS/.test(t) && /THIRD_PARTY_NOTICES\.txt/.test(t) && l.querySelectorAll('.cvt-lic-plain li').length === 10 && l.querySelectorAll('.cvt-cl').length > 30 && t.includes(LV.AUTHOR); }),
    'the whole licence, laid out: its ten plain words, its parts, sections and clauses, its owner named');
  await p.screenshot({ path: out + '/6_licence.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await ctx.close();

  console.log('7. the guided tour first, then the terms');
  ({ ctx, p } = await open());
  await p.waitForSelector('#door .door-card'); await p.click('#door-tour');
  await p.waitForSelector('.tour-card', { timeout: 5000 }); await p.waitForTimeout(900);
  ok(!(await sheet(p)), 'while the guided tour runs, the terms wait');
  await p.evaluate(() => LV.tour.end());
  ok(await waitSheet(p), 'when the tour ends, the terms are asked');
  await ctx.close();

  console.log('8. with the welcome door off, at the start');
  ({ ctx, p } = await open(null, { door: false }));
  ok(await waitSheet(p), 'with no welcome door, the terms are asked at the start');
  await ctx.close();
  /* the sign-in's door is hidden when it opens, not taken away (src/lock.js closeDoor): the terms wait while it stands, and come when it goes */
  ({ ctx, p } = await open(null, { door: false }, true));
  await p.waitForTimeout(900);
  await p.evaluate(() => { localStorage.removeItem('clavis_terms'); const d = document.createElement('div'); d.id = 'cvLockDoor'; d.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(d); LV.terms.ask(); });
  await p.waitForTimeout(1200);
  ok(!(await sheet(p)), 'while the sign-in\'s door stands, the terms wait');
  await p.evaluate(() => { document.getElementById('cvLockDoor').hidden = true; });
  ok(await waitSheet(p), 'when the sign-in\'s door is hidden, the terms are asked');
  await ctx.close();

  console.log('9. a phone, Night, French and Kreyòl');
  ({ ctx, p } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { door: false }));
  await waitSheet(p); await p.waitForTimeout(500);
  ok(await p.evaluate(() => { const r = document.querySelector('.cvt-sheet').getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight + 1; }),
    'on a phone (390 wide) the sheet fits, nothing wider than the screen');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.cvt-shorts')).gridTemplateColumns.split(' ').length === 1), 'In short in one column on a phone');
  ok(await p.evaluate(() => { const a = document.getElementById('cvt-no').getBoundingClientRect(), y = document.getElementById('cvt-yes').getBoundingClientRect(); return Math.abs(a.height - y.height) < 1 && a.right <= innerWidth && y.right <= innerWidth; }),
    'the two keys at one height, both in view');
  await p.screenshot({ path: out + '/9_phone.png' });
  await ctx.close();
  ({ ctx, p } = await open({ colorScheme: 'dark' }, { door: false, dress: 'night' }));
  await waitSheet(p); await p.waitForTimeout(500);
  ok(await p.evaluate(() => { const bg = getComputedStyle(document.querySelector('.cvt-sheet')).backgroundImage; const m = bg.match(/rgb\((\d+), (\d+), (\d+)\)/); return !!m && (+m[1] + +m[2] + +m[3]) < 160; }), 'by Night the sheet is of the night’s paper');
  await p.click('label.cvt-tick .track');
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('cvt-yes')).color === 'rgb(212, 189, 226)'), 'by Night I agree wears the door’s Wisteria pearl for the night');
  await p.screenshot({ path: out + '/9_night.png' });
  await ctx.close();
  ({ ctx, p } = await open(null, { door: false, lang: 'fr' }));
  await waitSheet(p);
  ok(await p.evaluate(() => document.getElementById('cvt-h').textContent === 'Les conditions de Clavis' && /^Conçu et réalisé par /.test(document.querySelector('.cvt-by').textContent) && document.querySelector('.cvt-sc .cvt-rf u').textContent === 'Lire en entier'),
    'in French: Les conditions de Clavis, Conçu et réalisé par, Lire en entier');
  await p.click('[data-tab="terms"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => /c’est l’anglais qui s’applique/.test(document.querySelector('.cvt-tr').textContent)), 'in French, a line says the English applies');
  await p.evaluate(() => LV.set('lang', 'ht')); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.getElementById('cvt-h').textContent === 'Kondisyon Clavis yo' && document.getElementById('cvt-no').textContent === 'Refize'), 'in Kreyòl: Kondisyon Clavis yo, Refize');
  await ctx.close();

  console.log('10. no errors');
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 4)));
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
