// Clavis's sign-in, seal and recovery (build 124), end to end, as Ingenium's r197 is tested:
// a guest protects the copy; what is kept on the device is sealed (the values, and the keep record by record with hashed names);
// the page opens to a sign-in, and the app does not run before it; a wrong password is refused; the right one opens everything as it was;
// Lock now locks; the recovery phrase opens it and sets a new password; protection can be turned off, and everything is plain again.
// Usage: node tests/t_lock.js http://127.0.0.1:8151/clavis.html OUT_DIR
const { chromium } = require('playwright');
const path = require('path');
const mock = require('./mock');
const URL0 = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
const OUT = process.argv[3] || '.';
let passed = 0, failed = 0;
function ok(c, msg) { if (c) { passed++; console.log('  ✓ ' + msg); } else { failed++; console.log('  ✗ ' + msg); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); await mock.install(ctx);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.setDefaultTimeout(90000);
  const raw = (k) => p.evaluate(k => localStorage[k] === undefined ? null : localStorage[k], k);   // named access: the stored text itself, past the seal
  const idb = (store) => p.evaluate(st => new Promise(res => { const r = indexedDB.open('clavis'); r.onsuccess = () => { try { const t = r.result.transaction(st, 'readonly').objectStore(st).getAll(); t.onsuccess = () => res(t.result); t.onerror = () => res([]); } catch (e) { res([]); } }; r.onerror = () => res([]); }), store);
  const door = () => p.evaluate(() => { const d = document.getElementById('cvLockDoor'); return !!d && !d.hidden; });
  const appRuns = () => p.evaluate(() => typeof window.LV !== 'undefined' && !!(window.LV && LV.ui));

  console.log('• a guest: no profile, no sign-in, nothing sealed');
  await p.goto(URL0, { waitUntil: 'load' }); await p.waitForSelector('#door'); await p.click('#door-open'); await p.waitForSelector('.home #q');
  ok(!(await door()) && await appRuns(), 'with no profile on the device Clavis opens at once, unlocked');
  await p.evaluate(() => { LV.set('text', 'l'); localStorage.setItem('clavis_fares', JSON.stringify({ 'LHR-PAP': [{ price: 512, cur: 'GBP', at: 1 }] })); });
  await p.fill('#q', 'roman roads'); await p.press('#q', 'Enter'); await p.waitForSelector('#rlist .res', { timeout: 20000 }); await p.waitForTimeout(600);
  ok((await idb('history')).some(r => r && !r.__cv), 'as a guest, the history is kept plain, as it always was');
  await p.click('#net'); await p.waitForSelector('#st-panel');
  ok(await p.$eval('#st-panel', e => /Guest/.test(e.textContent) && /Protection: off/.test(e.textContent)), 'Online opens Status: a guest, protection off');

  console.log('• protect this copy with a sign-in');
  await p.click('#st-protect'); await p.waitForSelector('#cvlSet');
  await p.fill('#cvlName', 'Yannie'); await p.fill('#cvlPw1', 'short'); await p.fill('#cvlPw2', 'short'); await p.click('#cvlSet button[type=submit]');
  ok(await p.$eval('.cvl-say', e => /eight characters/.test(e.textContent)), 'a password under eight characters is refused');
  await p.fill('#cvlPw1', 'wisteria-night-42'); await p.fill('#cvlPw2', 'wisteria-night-42'); await p.click('#cvlSet button[type=submit]');
  await p.waitForSelector('#cvlWords');
  const words = await p.$$eval('#cvlWords li', l => l.map(e => e.textContent));
  ok(words.length === 10 && new Set(words).size === 10, 'the recovery phrase is ten different words: ' + words.join(' '));
  ok(await p.evaluate(w => { const all = __cvLock.words(); return w.every(x => all.indexOf(x) >= 0 && all.indexOf(x) < 512); }, words), 'every word is from Ingenium\'s list of 512');
  await p.click('#cvlWrote'); await p.waitForSelector('#cvlCf');
  const asked = await p.$$eval('#cvlCf input', l => l.map(e => +e.id.replace('cvlW', '')));
  for (const i of asked) await p.fill('#cvlW' + i, i === asked[0] ? 'wrong' : words[i]);
  await p.click('#cvlCf button[type=submit]');
  ok(await p.$eval('.cvl-say', e => /not right/.test(e.textContent)), 'a wrong word in the check is caught');
  await p.fill('#cvlW' + asked[0], words[asked[0]].toUpperCase()); await p.click('#cvlCf button[type=submit]');
  await p.waitForSelector('#cvlDone', { timeout: 120000 }); await p.click('#cvlDone');
  const rec = JSON.parse(await raw('clavis_lock'));
  ok(rec && rec.v === 1 && rec.user === 'Yannie' && rec.kdf.name === 'PBKDF2' && rec.kdf.hash === 'SHA-256' && rec.kdf.iter >= 600000 && rec.idle === 15 && rec.dek && rec.rec && rec.check && rec.phr,
    'the lock record is Ingenium\'s: PBKDF2-SHA-256 (' + (rec && rec.kdf.iter) + ' rounds), the key wrapped by the password and by the phrase, a check, the phrase sealed, 15 minutes');
  ok(/^CV1\./.test(await raw('clavis_settings')) && /^CV1\./.test(await raw('clavis_fares')), 'the settings and the fare diary are sealed on the device');
  ok(!/wisteria-night|roman roads|LHR-PAP/.test(JSON.stringify(await p.evaluate(() => Object.assign({}, localStorage)))), 'no password, search or route can be read in the device\'s store');
  const hist = await idb('history');
  ok(hist.length > 0 && hist.every(r => r.__cv && /^h:/.test(r.id)) && !/roman roads/.test(JSON.stringify(hist)), 'the history is sealed record by record, its names hashed (' + hist.length + ')');
  ok(JSON.parse(await raw('clavis_look')).text === 'l', 'only the look of the door is kept plain');
  ok(await p.evaluate(() => LV.S.text === 'l' && JSON.parse(localStorage.getItem('clavis_fares'))['LHR-PAP'][0].price === 512), 'inside the app, everything still reads as it was');

  console.log('• the page opens to a sign-in');
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#cvLockDoor:not([hidden])');
  ok(await door() && !(await appRuns()), 'after a reload the sign-in stands over everything, and the app has not run');
  ok(await p.$eval('#cvlName', e => e.value) === 'Yannie', 'the door greets the user by name');
  await p.fill('#cvlPw', 'not-the-password'); await p.click('#cvlSign button[type=submit]');
  await p.waitForFunction(() => /does not open/.test((document.querySelector('.cvl-say') || {}).textContent || ''), null, { timeout: 60000 });
  ok(!(await appRuns()), 'a wrong password is refused, and the app stays shut');
  await p.fill('#cvlPw', 'wisteria-night-42'); await p.click('#cvlSign button[type=submit]');
  await p.waitForFunction(() => window.LV && LV.ui && document.querySelector('#main *'), null, { timeout: 60000 });
  ok(!(await door()) && await p.evaluate(() => LV.S.text === 'l'), 'the right password opens Clavis, its settings as they were');
  ok(await p.evaluate(() => LV.db.all('history').then(l => l.some(r => /roman roads/.test(JSON.stringify(r))))), 'the history opens, record by record');
  await p.click('#net'); await p.waitForSelector('#st-panel');
  ok(await p.$eval('#st-panel', e => /Signed in as Yannie/.test(e.textContent) && /Protection: on/.test(e.textContent) && /AES-256-GCM/.test(e.textContent)), 'Status: signed in as Yannie, protection on, and how');
  ok(await p.$eval('#net', e => e.getAttribute('data-lock')) === '1', 'the Online key shows the lock');
  await p.evaluate(() => { localStorage.setItem('fontes_sources', JSON.stringify([{ title: 'A sealed source' }])); });
  ok(/^CV1\./.test(await raw('fontes_sources')), 'a source written now is sealed as it is written');
  await p.keyboard.press('Escape');

  console.log('• lock, and the recovery phrase');
  await p.click('#net'); await p.waitForSelector('#st-lock'); await p.click('#st-lock');
  await p.waitForSelector('#cvLockDoor:not([hidden])'); ok(await door(), 'Lock now locks: the sign-in stands again');
  await p.click('#cvlForgot'); await p.waitForSelector('#cvlPhrase');
  await p.fill('#cvlPhrase', 'actor actor actor actor actor actor actor actor actor actor'); await p.click('#cvlFg button[type=submit]');
  await p.waitForFunction(() => /do not open/.test((document.querySelector('.cvl-say') || {}).textContent || ''), null, { timeout: 60000 });
  ok(true, 'a wrong phrase does not open it');
  await p.fill('#cvlPhrase', words.join('  ').toUpperCase()); await p.click('#cvlFg button[type=submit]');
  await p.waitForSelector('#cvlNp');
  await p.fill('#cvlPw1', 'aubergine-day-77'); await p.fill('#cvlPw2', 'aubergine-day-77'); await p.click('#cvlNp button[type=submit]');
  await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 60000 });
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('fontes_sources'))[0].title === 'A sealed source'), 'the phrase opens Clavis and sets a new password; what was kept is there');
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#cvLockDoor:not([hidden])');
  await p.fill('#cvlPw', 'aubergine-day-77'); await p.click('#cvlSign button[type=submit]');
  await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 60000 }); ok(true, 'the new password opens it');

  console.log('• turn protection off');
  await p.click('#net'); await p.waitForSelector('#st-off'); await p.click('#st-off'); await p.waitForSelector('#cvlAsk');
  await p.fill('#cvlPw', 'aubergine-day-77'); await p.click('#cvlAsk button[type=submit]');
  await p.waitForSelector('#cvlDone', { timeout: 120000 }); await p.click('#cvlDone');
  ok((await raw('clavis_lock')) == null && /^\{/.test(await raw('clavis_settings')) && /^\[/.test(await raw('fontes_sources')), 'off: the lock record is gone and the values are plain again');
  ok((await idb('history')).every(r => !r.__cv), 'off: the history is plain again');
  await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 30000 });
  ok(!(await door()), 'and Clavis opens without a sign-in again');
  await p.screenshot({ path: path.join(OUT, 'lock-after.png') });
  ok(!errs.length, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(`\n${passed} passed, ${failed} failed`);
  await b.close(); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
