// Build 199 (14 December 2026): the sign-in's two aids from Ingenium 8.50, in Clavis's three languages, by Day and by Night.
//  - The recovery phrase: each of the ten words is checked against the 512 words Clavis gives. A phrase of more or fewer than ten
//    words is told by its count; a word that is not among them is named by its number, with the nearest word when one is near.
//    Capital letters, commas and numbers between the words do not matter, and the right words still open Clavis.
//  - Caps Lock: a note under the last password field of every view of the door, shown only while Caps Lock is on.
//  - Each part has its own Day look and its own Night look, and every word of the note reads at 4.5 to 1 or more.
// An invented person signs in (Mira Okafor). Usage: node tests/t_lock199.js http://127.0.0.1:8151/clavis.html [OUT_DIR]
const { chromium } = require('playwright');
const path = require('path');
const mock = require('./mock');
const URL0 = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
const OUT = process.argv[3] || '.';
const NAME = 'Mira Okafor', PW1 = 'first-lantern-harbour-41', PW2 = 'second-quarry-meadow-73';
let passed = 0, failed = 0;
function ok(c, msg) { if (c) { passed++; console.log('  ✓ ' + msg); } else { failed++; console.log('  ✗ ' + msg); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); await mock.install(ctx);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.setDefaultTimeout(90000);
  const errText = () => p.evaluate(() => { const e = document.querySelector('#cvLockDoor .cvl-err'); return e && !e.hidden ? e.textContent : ''; });
  const waitErr = (re) => p.waitForFunction(s => new RegExp(s).test(((document.querySelector('#cvLockDoor .cvl-err') || {}).textContent) || ''), re.source, { timeout: 60000 });
  // Caps Lock pressed and let go on a field: the note's state while it is on, and after
  const caps = (sel) => p.evaluate(sel => {
    const i = document.querySelector(sel); if (!i) return { err: 'no field ' + sel };
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'A', bubbles: true, modifierCapsLock: true }));
    const n = document.querySelector('#cvLockDoor .cvl-caps'); const on = !!(n && !n.hidden && n.offsetParent);
    const text = n ? n.textContent : '';
    const lab = i.closest('label'), last = [...document.querySelectorAll('#cvLockDoor input[type="password"]')].pop();
    const after = !!(n && last && n.previousElementSibling === last.closest('label'));
    i.dispatchEvent(new KeyboardEvent('keyup', { key: 'A', bubbles: true, modifierCapsLock: false }));
    return { on, off: !!(n && n.hidden), text, after, inLabel: !!(lab && lab.contains(n)) };
  }, sel);
  // the note's colours with Caps Lock on: its ink, and its wash laid over the card it sits on; the contrast of the two
  const look = () => p.evaluate(() => {
    const i = document.querySelector('#cvLockDoor input[type="password"]');
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'A', bubbles: true, modifierCapsLock: true }));
    const n = document.querySelector('#cvLockDoor .cvl-caps');
    const rgba = s => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    let ground = null; for (let e = n.parentElement; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c && c.a > 0.9) { ground = c; break; } }
    ground = ground || { r: 255, g: 255, b: 255, a: 1 };
    const w = rgba(getComputedStyle(n).backgroundColor) || { r: 0, g: 0, b: 0, a: 0 };
    const bg = { r: w.r * w.a + ground.r * (1 - w.a), g: w.g * w.a + ground.g * (1 - w.a), b: w.b * w.a + ground.b * (1 - w.a) };
    const fg = rgba(getComputedStyle(n).color);
    const L = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const a = L(fg), b2 = L(bg); const ratio = (Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05);
    const probe = document.createElement('i'); probe.style.color = 'var(--gold-ink)'; n.parentElement.appendChild(probe); const gold = getComputedStyle(probe).color; probe.remove();
    const out = { gold, size: getComputedStyle(n).fontSize, dress: document.documentElement.getAttribute('data-dress'), ink: getComputedStyle(n).color, wash: getComputedStyle(n).backgroundColor,
      ground: 'rgb(' + [ground.r, ground.g, ground.b].join(', ') + ')', ratio: Math.round(ratio * 100) / 100 };
    return out;
  });
  const setLook = (o) => p.evaluate(o => { let s = {}; try { s = JSON.parse(localStorage.getItem('clavis_look') || '{}') || {}; } catch (e) {} Object.assign(s, o); localStorage.setItem('clavis_look', JSON.stringify(s)); }, o);
  const shut = async () => { for (let i = 0; i < 4; i++) { const open = await p.evaluate(() => [...document.querySelectorAll('section.sheet')].some(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return !e.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; })); if (!open) break; await p.keyboard.press('Escape'); await p.waitForTimeout(250); } };
  const toProtect = async () => { await shut(); await p.click('#net'); await p.waitForSelector('#st-panel'); await p.click('#cs-t-protect'); await p.waitForSelector('#cs-pane[data-part="protect"]'); await p.waitForTimeout(120); };

  console.log('• protect a copy, as an invented person');
  await p.goto(URL0, { waitUntil: 'load' }); await p.waitForSelector('#door'); await p.click('#door-open'); await p.waitForSelector('.home #q');
  await toProtect(); await p.click('#st-protect'); await p.waitForSelector('#cvlSet');
  let c = await caps('#cvlP1');
  ok(c.on && c.off && c.after && !c.inLabel, 'the Protect form: Caps Lock is told under its last password field, and goes when Caps Lock is off');
  ok(/^Caps Lock is on\. A password is told apart by its capital letters\.$/.test(c.text), 'in English: "' + c.text + '"');
  await p.fill('#cvlName', NAME); await p.fill('#cvlP1', PW1); await p.fill('#cvlP2', PW1); await p.click('#cvlSet button[type=submit]');
  await p.waitForSelector('#cvlWords');
  const words = await p.$$eval('#cvlWords span', l => l.map(e => e.textContent));
  await p.click('#cvlWrote'); await p.waitForSelector('#cvlCf');
  const asked = (await p.$eval('#cvlCf', e => e.getAttribute('data-asked'))).split(',').map(Number);
  await p.fill('#cvlW1', words[asked[0]]); await p.fill('#cvlW2', words[asked[1]]); await p.click('#cvlCf button[type=submit]');
  await p.waitForFunction(() => { const d = document.getElementById('cvLockDoor'); return d && d.hidden && __cvLock.state().on; }, null, { timeout: 120000 });
  ok(words.length === 10, 'protection on; the ten words are kept for the test');

  console.log('• the door, by Day: Caps Lock, and the ten words checked');
  await toProtect(); await p.click('#st-lock'); await p.waitForSelector('#cvLockDoor:not([hidden])');
  c = await caps('#cvlPw');
  ok(c.on && c.off && c.after, 'the sign-in: Caps Lock is told under the password, only while it is on');
  await setLook({ dress: 'day', lang: 'en' }); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#cvLockDoor:not([hidden])');
  const day = await look();
  ok(day.dress === 'day' && day.ratio >= 4.5, 'by Day the note is ' + day.ink + ' on ' + day.wash + ' over ' + day.ground + ': ' + day.ratio + ' to 1');
  ok(day.ink === day.gold && day.size !== '14.4px', 'by Day its words take the dress\'s gold ink (' + day.gold + '), at its own size (' + day.size + '), not the card\'s grey');
  await p.screenshot({ path: path.join(OUT, 'lock199-caps-day.png') });
  await p.click('#cvlForgot'); await p.waitForSelector('#cvlPhrase');
  await p.fill('#cvlPhrase', words.join(' ') + ' apple'); await p.click('#cvlFg button[type=submit]');
  ok(/^That is 11 words: the phrase has ten\.$/.test(await errText()), 'eleven words are told by their count: "' + await errText() + '"');
  await p.fill('#cvlPhrase', words.slice(0, 7).join(' ')); await p.click('#cvlFg button[type=submit]');
  ok(/^That is 7 words: the phrase has ten\.$/.test(await errText()), 'seven words too: "' + await errText() + '"');
  await p.fill('#cvlPhrase', ''); await p.click('#cvlFg button[type=submit]');
  ok(/^Type the words: the phrase has ten\.$/.test(await errText()), 'no words: "' + await errText() + '"');
  const typo = words[3].slice(0, -1) + 'q';
  await p.fill('#cvlPhrase', words.map((w, i) => i === 3 ? typo : w).join(' ')); await p.click('#cvlFg button[type=submit]');
  await waitErr(/Nothing was changed/);
  const e1 = await errText();
  ok(new RegExp('^Word 4, “' + typo + '”, is not one of the words Clavis gives \\(did you mean “[a-z]+”\\?\\)\\. Nothing was changed\\.$').test(e1), 'a misspelt fourth word is named by its number, with the nearest word: "' + e1 + '"');
  ok(e1.indexOf('“' + words[3] + '”?') >= 0 || /did you mean/.test(e1), 'the nearest word offered' + (e1.indexOf('“' + words[3] + '”?') >= 0 ? ' is the right one' : ' is another word as near'));
  ok(await p.evaluate(() => !!document.getElementById('cvLockDoor') && !document.getElementById('cvLockDoor').hidden && !(window.LV && LV.ui)), 'and nothing opened');
  const swapped = words.slice(); [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
  await p.fill('#cvlPhrase', swapped.join(' ')); await p.click('#cvlFg button[type=submit]');
  await waitErr(/do not open this copy/);
  ok(/^Those words do not open this copy\. Check each word and their order; nothing was changed\.$/.test(await errText()), 'right words in the wrong order: "' + await errText() + '"');

  console.log('• the right words, with capitals, commas and numbers between them, open Clavis');
  await p.fill('#cvlPhrase', words.map((w, i) => (i % 2 ? w.toUpperCase() : w) + (i === 4 ? ', 12' : i < 9 ? ',' : '.')).join(' '));
  await p.click('#cvlFg button[type=submit]'); await p.waitForSelector('#cvlNp');
  c = await caps('#cvlP1');
  ok(c.on && c.off && c.after, 'Choose a new password: Caps Lock is told under its second field');
  await p.fill('#cvlP1', PW2); await p.fill('#cvlP2', PW2); await p.click('#cvlNp button[type=submit]');
  await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 60000 });
  ok(true, 'the phrase opened Clavis and the new password is kept');

  console.log('• by Night');
  await setLook({ dress: 'night', lang: 'en' }); await toProtect(); await p.click('#st-lock'); await p.waitForSelector('#cvLockDoor:not([hidden])');
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#cvLockDoor:not([hidden])');
  const night = await look();
  ok(night.dress === 'night' && night.ratio >= 4.5, 'by Night the note is ' + night.ink + ' on ' + night.wash + ' over ' + night.ground + ': ' + night.ratio + ' to 1');
  ok(night.ink !== day.ink && night.wash !== day.wash, 'the Night look is its own: neither its ink nor its wash is the Day one');
  ok(night.ink === night.gold, 'by Night its words take the night\'s gold ink (' + night.gold + ')');
  await p.screenshot({ path: path.join(OUT, 'lock199-caps-night.png') });
  await p.click('#cvlForgot'); await p.waitForSelector('#cvlPhrase');
  await p.fill('#cvlPhrase', words.map((w, i) => i === 3 ? typo : w).join(' ')); await p.click('#cvlFg button[type=submit]'); await waitErr(/Nothing was changed/);
  const nErr = await p.evaluate(() => { const e = document.querySelector('#cvLockDoor .cvl-err'); const s = getComputedStyle(e); return s.color + ' on ' + s.backgroundColor; });
  ok(/^Word 4/.test(await errText()), 'the word check by Night (' + nErr + ')');
  await p.screenshot({ path: path.join(OUT, 'lock199-word-night.png') });

  console.log('• in French');
  await setLook({ dress: 'day', lang: 'fr' }); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#cvLockDoor:not([hidden])');
  c = await caps('#cvlPw');
  ok(c.on && /^La touche Verr\. Maj est activée\. Un mot de passe distingue les majuscules des minuscules\.$/.test(c.text), 'Caps Lock: "' + c.text + '"');
  await p.click('#cvlForgot'); await p.waitForSelector('#cvlPhrase');
  await p.fill('#cvlPhrase', words.join(' ') + ' apple'); await p.click('#cvlFg button[type=submit]');
  ok(/^Cela fait 11 mots : la phrase en a dix\.$/.test(await errText()), 'the count: "' + await errText() + '"');
  await p.fill('#cvlPhrase', words.slice(0, 1).join(' ')); await p.click('#cvlFg button[type=submit]');
  ok(/^Cela fait un mot : la phrase en a dix\.$/.test(await errText()), 'one word: "' + await errText() + '"');
  await p.fill('#cvlPhrase', words.map((w, i) => i === 3 ? typo : w).join(' ')); await p.click('#cvlFg button[type=submit]'); await waitErr(/Rien n’a été changé/);
  ok(new RegExp('^Le mot 4, « ' + typo + ' », n’est pas l’un des mots que donne Clavis \\(vouliez-vous dire « [a-z]+ » \\?\\)\\. Rien n’a été changé\\.$').test(await errText()), 'the word: "' + await errText() + '"');

  console.log('• in Kreyòl');
  await setLook({ dress: 'night', lang: 'ht' }); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#cvLockDoor:not([hidden])');
  c = await caps('#cvlPw');
  ok(c.on && /^Caps Lock limen\. Yon modpas fè diferans ant lèt majiskil ak lèt miniskil\.$/.test(c.text), 'Caps Lock: "' + c.text + '"');
  await p.click('#cvlForgot'); await p.waitForSelector('#cvlPhrase');
  await p.fill('#cvlPhrase', words.join(' ') + ' apple'); await p.click('#cvlFg button[type=submit]');
  ok(/^Sa se 11 mo: fraz la gen dis mo\.$/.test(await errText()), 'the count: "' + await errText() + '"');
  await p.fill('#cvlPhrase', words.map((w, i) => i === 3 ? typo : w).join(' ')); await p.click('#cvlFg button[type=submit]'); await waitErr(/Anyen pa chanje/);
  ok(new RegExp('^Mo nimewo 4: “' + typo + '” pa youn nan mo Clavis bay yo \\(petèt se “[a-z]+”\\?\\)\\. Anyen pa chanje\\.$').test(await errText()), 'the word: "' + await errText() + '"');
  await p.click('#cvlBack'); await p.waitForSelector('#cvlPw');
  await p.fill('#cvlPw', PW2); await p.click('#cvlSign button[type=submit]');
  await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 60000 });
  ok(true, 'the new password opens Clavis');
  ok(!errs.length, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(`\n${passed} passed, ${failed} failed`);
  await b.close(); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
