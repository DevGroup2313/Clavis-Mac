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
  const toProtect = async () => { await p.click('#net'); await p.waitForSelector('#st-panel'); await p.click('#cs-t-protect'); await p.waitForSelector('#cs-pane[data-part="protect"]'); await p.waitForTimeout(120); };   /* build 181: Status opens on At the desk */
  await toProtect();
  ok(await p.$eval('#st-panel', e => /Guest/.test(e.textContent) && /Protection: off/.test(e.textContent)), 'Online opens Status, and its Protection: a guest, protection off');

  console.log('• protect this copy with a sign-in');
  await p.click('#st-protect'); await p.waitForSelector('#cvlSet');
  await p.fill('#cvlName', 'Yannie'); await p.fill('#cvlP1', 'short'); await p.fill('#cvlP2', 'short'); await p.click('#cvlSet button[type=submit]');
  ok(await p.$eval('.cvl-err', e => /at least eight characters/.test(e.textContent) && e.getAttribute('role') === 'alert'), 'a password under eight characters is refused, above the fields (Ingenium\'s words)');
  await p.fill('#cvlP1', 'wisteria-night-42'); await p.click('.cvl-eye[data-for=cvlP1]');
  ok(await p.$eval('#cvlP1', e => e.type) === 'text' && await p.$eval('.cvl-eye[data-for=cvlP1]', e => e.getAttribute('aria-pressed')) === 'true', 'the eye shows the password as it is typed');
  await p.click('.cvl-eye[data-for=cvlP1]'); ok(await p.$eval('#cvlP1', e => e.type) === 'password', 'and hides it again');
  await p.fill('#cvlP2', 'wisteria-night-42'); await p.click('#cvlSet button[type=submit]');
  await p.waitForSelector('#cvlWords');
  const words = await p.$$eval('#cvlWords span', l => l.map(e => e.textContent));
  ok(words.length === 10 && new Set(words).size === 10, 'the recovery phrase is ten different words: ' + words.join(' '));
  ok(await p.evaluate(w => { const all = __cvLock.words(); return w.every(x => all.indexOf(x) >= 0 && all.indexOf(x) < 512); }, words), 'every word is from Ingenium\'s list of 512');
  await p.click('#cvlWrote'); await p.waitForSelector('#cvlCf');
  const asked = (await p.$eval('#cvlCf', e => e.getAttribute('data-asked'))).split(',').map(Number);
  ok(asked.length === 2 && asked[0] < asked[1], 'two of the words are asked back, as Ingenium asks (words ' + (asked[0] + 1) + ' and ' + (asked[1] + 1) + ')');
  await p.fill('#cvlW1', 'wrong'); await p.fill('#cvlW2', words[asked[1]]); await p.click('#cvlCf button[type=submit]');
  ok(await p.$eval('.cvl-err', e => /not the one in the phrase/.test(e.textContent)), 'a wrong word in the check is caught');
  await p.fill('#cvlW1', words[asked[0]].toUpperCase()); await p.click('#cvlCf button[type=submit]');
  await p.waitForFunction(() => { const d = document.getElementById('cvLockDoor'); return d && d.hidden && __cvLock.state().on; }, null, { timeout: 120000 });
  ok(true, 'protection is turned on, and the door closes on its own');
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
  await p.fill('#cvlName', 'Someone else'); await p.fill('#cvlPw', 'wisteria-night-42'); await p.click('#cvlSign button[type=submit]');
  ok(await p.$eval('.cvl-err', e => /That user name and password do not open this copy\. Nothing was changed\./.test(e.textContent)), 'a wrong user name is refused without saying which of the two was wrong');
  await p.fill('#cvlName', 'yannie'); await p.fill('#cvlPw', 'not-the-password'); await p.click('.cvl-eye[data-for=cvlPw]');
  ok(await p.$eval('#cvlPw', e => e.type) === 'text', 'the eye shows the password at the sign-in too');
  await p.click('#cvlSign button[type=submit]');
  await p.waitForFunction(() => /does not open this copy\. Nothing was changed/.test((document.querySelector('.cvl-err') || {}).textContent || ''), null, { timeout: 60000 });
  ok(!(await appRuns()), 'a wrong password is refused, and the app stays shut');
  await p.fill('#cvlPw', 'wisteria-night-42'); await p.click('#cvlSign button[type=submit]');
  await p.waitForFunction(() => window.LV && LV.ui && document.querySelector('#main *'), null, { timeout: 60000 });
  ok(!(await door()) && await p.evaluate(() => LV.S.text === 'l'), 'the right password opens Clavis, its settings as they were');
  ok(await p.evaluate(() => LV.db.all('history').then(l => l.some(r => /roman roads/.test(JSON.stringify(r))))), 'the history opens, record by record');
  await toProtect();
  ok(await p.$eval('#st-panel', e => /Signed in as Yannie/.test(e.textContent) && /Protection: on/.test(e.textContent) && /AES-256-GCM/.test(e.textContent)), 'Status: signed in as Yannie, protection on, and how');
  ok(await p.$eval('#net', e => e.getAttribute('data-lock')) === '1', 'the Online key shows the lock');
  await p.evaluate(() => { localStorage.setItem('fontes_sources', JSON.stringify([{ title: 'A sealed source' }])); });
  ok(/^CV1\./.test(await raw('fontes_sources')), 'a source written now is sealed as it is written');
  await p.keyboard.press('Escape');

  console.log('• lock, and the recovery phrase');
  await toProtect(); await p.click('#st-lock');
  await p.waitForSelector('#cvLockDoor:not([hidden])'); ok(await door(), 'Lock now locks: the sign-in stands again');
  ok(await p.$eval('.cvl-why', e => /^Locked\. Sign in to open Clavis again\./.test(e.textContent)), 'the door says why: Locked. Sign in to open Clavis again.');
  await p.click('#cvlForgot'); await p.waitForSelector('#cvlPhrase');
  await p.fill('#cvlPhrase', 'actor actor actor'); await p.click('#cvlFg button[type=submit]');
  ok(await p.$eval('.cvl-err', e => /That is 3 words: the phrase has ten\./.test(e.textContent)), 'a short phrase is refused: it has ten words (build 199: told by its count)');
  await p.fill('#cvlPhrase', 'actor actor actor actor actor actor actor actor actor actor'); await p.click('#cvlFg button[type=submit]');
  await p.waitForFunction(() => /do not open this copy/.test((document.querySelector('.cvl-err') || {}).textContent || ''), null, { timeout: 60000 });
  ok(true, 'a wrong phrase does not open it');
  await p.fill('#cvlPhrase', words.join('  ').toUpperCase()); await p.click('#cvlFg button[type=submit]');
  await p.waitForSelector('#cvlNp');
  await p.fill('#cvlP1', 'aubergine-day-77'); await p.fill('#cvlP2', 'aubergine-day-77'); await p.click('#cvlNp button[type=submit]');
  await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 60000 });
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('fontes_sources'))[0].title === 'A sealed source'), 'the phrase opens Clavis and sets a new password; what was kept is there');
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#cvLockDoor:not([hidden])');
  await p.fill('#cvlPw', 'aubergine-day-77'); await p.click('#cvlSign button[type=submit]');
  await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 60000 }); ok(true, 'the new password opens it');
  await toProtect(); await p.click('#st-signout'); await p.waitForSelector('#cvLockDoor:not([hidden])');
  ok(await p.$eval('.cvl-why', e => /^Signed out\./.test(e.textContent)), 'Sign out signs out: the door says Signed out.');
  await p.fill('#cvlPw', 'aubergine-day-77'); await p.click('#cvlSign button[type=submit]'); await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 60000 });
  await toProtect(); await p.waitForSelector('#st-idle');
  ok(await p.$$eval('#st-idle option', l => l.map(o => o.value).join(',')) === '5,15,60,0', 'Lock on its own after: 5 minutes, 15 minutes, an hour, never (Ingenium\'s four)');
  ok(await p.$eval('#st-more', e => /What is sealed, and what is not/.test(e.textContent)), 'Status says what is sealed, and what is not');
  await p.keyboard.press('Escape');

  console.log('• turn protection off');
  await toProtect(); await p.click('#st-off'); await p.waitForSelector('#cvlAsk');
  await p.fill('#cvlPw', 'aubergine-day-77'); await p.click('#cvlAsk button[type=submit]');
  await p.waitForFunction(() => { const d = document.getElementById('cvLockDoor'); return d && d.hidden && __cvLock.state().guest; }, null, { timeout: 120000 });
  ok((await raw('clavis_lock')) == null && /^\{/.test(await raw('clavis_settings')) && /^\[/.test(await raw('fontes_sources')), 'off: the lock record is gone and the values are plain again');
  ok((await idb('history')).every(r => !r.__cv), 'off: the history is plain again');
  await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 30000 });
  ok(!(await door()), 'and Clavis opens without a sign-in again');
  console.log('• the lock is missing: the door says so, and can start again');
  await toProtect(); await p.click('#st-protect'); await p.waitForSelector('#cvlSet');
  await p.fill('#cvlName', 'Yannie'); await p.fill('#cvlP1', 'wisteria-night-42'); await p.fill('#cvlP2', 'wisteria-night-42'); await p.click('#cvlSet button[type=submit]');
  await p.waitForSelector('#cvlWords'); const w2 = await p.$$eval('#cvlWords span', l => l.map(e => e.textContent)); await p.click('#cvlWrote'); await p.waitForSelector('#cvlCf');
  const a2 = (await p.$eval('#cvlCf', e => e.getAttribute('data-asked'))).split(',').map(Number); await p.fill('#cvlW1', w2[a2[0]]); await p.fill('#cvlW2', w2[a2[1]]); await p.click('#cvlCf button[type=submit]');
  await p.waitForFunction(() => __cvLock.state().on, null, { timeout: 120000 });
  await p.evaluate(() => { delete localStorage['clavis_lock']; }); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#cvLockDoor:not([hidden])');
  ok(await p.$eval('.cvl-card', e => /the lock that opens it is missing/.test(e.textContent)) && !(await appRuns()), 'a sealed keep with its lock gone: the door says so, and opens nothing');
  await p.click('#cvlFresh'); await p.waitForFunction(() => window.LV && LV.ui, null, { timeout: 30000 });
  ok(await p.evaluate(() => Object.keys(localStorage).some(k => /\.sealed-\d+$/.test(k))) && !(await door()), 'Start with nothing kept: the sealed values are kept aside, and Clavis opens as a guest');
  await p.screenshot({ path: path.join(OUT, 'lock-after.png') });
  ok(!errs.length, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(`\n${passed} passed, ${failed} failed`);
  await b.close(); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
