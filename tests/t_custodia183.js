/* Clavis build 183: Custodia, every key Clavis keeps and its ways back (src/custodia.js; the sign-in's sealText, revealText and recoveryWords in
   src/lock.js; the sealed backup's copy of its phrase in src/status.js).
   Her words (29 November 2026): "Also, please give Clavis its own Custodia and Settings page I want full parity with Ingenium's pages and all
   of their functions but repurposed and customised for the Clavis app".
   This test checks the way in (the Menu's rooms, the route, the trail, the window's name); the head (the chips; since build 188 Pergula, the
   golden wisteria of src/pergula.js, her choice in place of the dial: a key hung for each key, in flower, in bud or bare); the board and each key's ways back, for a guest and once signed in; a key of one's own shown only by its last letters; a sealed
   backup leaving a sealed copy of its phrase inside the sign-in, never in plain and never in the file (the file is opened here with its phrase
   alone, as any tool could); the copy shown again only after the password (a wrong password and Cancel show nothing); the backup opened with
   the phrase Custodia keeps, and nothing offered for a file it does not know; Forget, and the copies turned off; the recovery sheet (boxes,
   then the ten words after the password; saved as a page with no password on it); the arbour's keys pressed, the arrow keys, the mouse
   leaning the arbour, its rest out of sight, and Motion: Still; the Settings page's and the Status panel's ways in; the copies let go when protection is turned off; History's
   steps that no longer tie; French, Kreyòl, Night and a phone. The person in it is invented (Mireille), and so are the password and the phrase.
   node tests/t_custodia183.js URL     (the repository served over http, as the other tests: http://127.0.0.1:8177/clavis.html) */
const { chromium } = require('playwright');
const mock = require('./mock');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), zlib = require('zlib');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'cv183-'));
const PW = 'lantern-river-58', PHRASE = 'quiet harbour lanterns at dusk';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const fresh = async (o) => {
    o = o || {};
    const ctx = await b.newContext({ viewport: o.viewport || { width: 1280, height: 900 }, timezoneId: 'Europe/London', acceptDownloads: true });
    await mock.install(ctx, {});
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
      Object.assign({ door: false, lang: 'en' }, o.settings || {}));
    const p = await ctx.newPage(); const errs = [];
    p.setDefaultTimeout(90000);
    p.on('pageerror', e => errs.push('page: ' + String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw' + (o.hash || '')); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    return { ctx, p, errs };
  };
  let { ctx, p, errs } = await fresh();
  const txt = (sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, sel);
  const raw = (k) => p.evaluate(k => localStorage[k] === undefined ? null : localStorage[k], k);   // named access: the stored text itself, past the seal
  const doorUp = () => p.evaluate(() => { const d = document.getElementById('cvLockDoor'); return !!d && !d.hidden; });
  const beads = () => p.$$eval('#cu-arbor .pg-key', l => l.map(e => e.getAttribute('data-k') + ':' + e.getAttribute('data-ok')).join(' '));
  /* a key's raceme: how many florets hang over it (none: bare; a few: in bud; many: in flower), and the metal it is drawn in */
  const florets = (k) => p.evaluate(k => document.querySelectorAll('#cu-pk-' + k + ' svg ellipse[fill^="url(#pg-fl"]').length, k);
  const metal = (k) => p.evaluate(k => { const e = document.querySelector('#cu-pk-' + k + ' svg [fill="url(#pg-kg)"],#cu-pk-' + k + ' svg [fill="url(#pg-kp)"]'); return e ? (e.getAttribute('fill') === 'url(#pg-kg)' ? 'gold' : 'pewter') : null; }, k);
  const spins = (k) => p.evaluate(k => document.getElementById('cu-pk-' + k).classList.contains('spin'), k);
  const press = async (k) => { await p.click('#cu-pk-' + k, { force: true }); };   /* the keys sway, so the click does not wait for them to stand still */
  const chips = () => p.$$eval('#cu-chips .cu-chip', l => l.map(e => e.textContent).join('|'));
  const ways = () => p.$$eval('#cu-ways > li.cu-way', l => l.map(e => e.id + ':' + (e.getAttribute('data-on') || '')).join(' '));
  const pressed = (k) => p.getAttribute('#cu-tag-' + k, 'aria-pressed');
  const password = async (pw) => { await p.waitForSelector('#cvlAsk'); await p.fill('#cvlPw', pw); await p.click('#cvlAsk button[type=submit]'); };
  const go = async (k) => { await p.evaluate(k => { LV.ui.closeSheet(); LV.go('custodia', { key: k || null, t: String(Date.now()) }); }, k); await p.waitForSelector('#custodia .cu-tag'); await p.waitForTimeout(150); };

  /* ---- 1. the way in ---- */
  console.log('• the way in');
  await p.click('#bar-menu'); await p.waitForSelector('.sheet .mn');
  const tile = await p.evaluate(() => { const k = document.getElementById('mn-custodia'), prev = k && k.previousElementSibling, next = k && k.nextElementSibling;
    return k && { group: k.closest('.mn-group').getAttribute('data-group'), after: prev && prev.id, before: next && next.id, svg: !!k.querySelector('.mn-medal svg'), tip: k.getAttribute('data-tip') || '', name: k.querySelector('b').textContent }; });
  ok(tile && tile.group === 'rooms' && tile.after === 'mn-vesta' && tile.before === 'mn-settings' && tile.svg && tile.name === 'Custodia' && tile.tip.length > 8,
    'the Menu holds Custodia among the rooms, between Vesta and Settings, with its drawn medallion and its tip: ' + JSON.stringify(tile));
  await p.click('#mn-custodia'); await p.waitForSelector('#custodia .cu-tag');
  ok(await p.evaluate(() => LV.route().path) === 'custodia' && /Custodia/.test(await txt('#crumbs')), 'it opens the Custodia page, with its way back: ' + await txt('#crumbs'));
  ok(await p.evaluate(() => document.title) === 'Custodia · Clavis', 'the window is named Custodia · Clavis');
  ok((await txt('#cu-title')) === 'Custodia' && /Nothing here leaves this device/.test(await txt('#custodia .cu-lede')), 'the head: Custodia, and what the page holds');

  /* ---- 2. a guest ---- */
  console.log('• a guest: three keys, nothing to keep yet');
  ok(await beads() === 'signin:- backup:- own:-' && await florets('signin') + await florets('backup') + await florets('own') === 0 && await metal('signin') === 'pewter' && await metal('own') === 'pewter',
    'the arbour hangs a key for each key, bare and in pewter while there is nothing to keep: ' + await beads());
  ok(await chips() === '3 keys|0 with a way back', 'the chips count the keys, with no warning while nothing is missing: ' + await chips());
  ok((await txt('#cu-signin')) === 'Protect Clavis' && /Press a key/.test(await txt('#cu-lab')) && /for its ways back/.test(await txt('#cu-lab')), 'a guest is offered Protect Clavis, and the arbour says how it is used');
  ok(/Choose a key/.test(await txt('#cu-open')) && (await p.$$eval('.cu-tag[aria-pressed="true"]', l => l.length)) === 0, 'no key is open until one is chosen');
  const tags = await p.$$eval('#cu-board .cu-tag', l => l.map(e => e.getAttribute('data-k') + ':' + e.querySelector('b').textContent));
  ok(tags.join('|') === 'signin:Your sign-in|backup:Backup phrases|own:Keys of your own', 'the board: a tag for each key: ' + tags.join(' | '));
  const arb = await p.evaluate(() => ({ arch: !!document.querySelector('#cu-arbor .pg-layer svg path[stroke="url(#pg-goldv)"]'), behind: document.querySelectorAll('#cu-arbor .pg-deco').length,
    petals: document.querySelectorAll('#cu-arbor .pg-petal').length, defs: document.querySelectorAll('#pg-defs').length, seal: !!document.querySelector('#cu-head .seal3d'),
    dial: !!document.querySelector('#cu-dial,.cu-bead,.cu-turn'), label: document.getElementById('cu-arbor').getAttribute('aria-label') }));
  ok(arb.arch && arb.behind === 6 && arb.petals === 3 && arb.defs === 1 && !arb.seal && !arb.dial && /golden wisteria/.test(arb.label),
    'Pergula: the gilded arch, six racemes behind, three petals, its gold and wisteria defined once; no dial and no logo in the head: ' + JSON.stringify(arb));
  await press('own'); await p.waitForTimeout(60);
  const turned = await spins('own');
  ok(turned && await pressed('own') === 'true' && await p.getAttribute('#cu-pk-own', 'aria-pressed') === 'true' && /Keys of your own/.test(await txt('#cu-lab')),
    'a key pressed turns once on its thread and opens its key: ' + await txt('#cu-lab'));
  await p.waitForTimeout(1100);
  ok(!(await spins('own')), 'it turns once, then hangs still again');
  ok(await ways() === 'cu-w-own: cu-w-again:1 cu-w-sealed:0' && await p.getAttribute('#cu-w-again a.key', 'href') === 'https://brave.com/search/api/',
    'Keys of your own: where they are, a new one from its maker (with Brave\'s page), and sealed only with a sign-in: ' + await ways());
  await p.click('#cu-tag-backup'); await p.waitForTimeout(300);
  ok(await ways() === 'cu-w-guest:' && await p.isVisible('#cu-protect2'), 'Backup phrases, for a guest: a copy of each phrase needs a sign-in, with Protect Clavis');
  await p.evaluate(() => { LV.S.braveKey = 'BSAtestkey0000wxyz'; LV.save(); });
  await go('own'); await p.waitForSelector('#cu-own');
  const ownList = await p.$$eval('#cu-own li', l => l.map(e => e.getAttribute('data-set') + ':' + e.textContent));
  ok(/^1:Brave Search key•••• wxyz$/.test(ownList[0]) && !/BSAtestkey/.test(await txt('#custodia')), 'a key of your own is shown only by its last letters: ' + ownList[0]);
  ok(await beads() === 'signin:- backup:- own:1' && await pressed('own') === 'true' && await florets('own') > 30 && await metal('own') === 'gold' && await florets('signin') === 0,
    'with a key set, its key hangs in gold under wisteria in full flower (' + await florets('own') + ' florets); the key the address names is open: ' + await beads());
  const look = await p.evaluate(() => { const g = s => getComputedStyle(document.querySelector(s)); return { glow: g('#cu-pk-own .pg-turn>svg').filter, ring: g('#cu-tag-own').boxShadow, main: g('#cu-sheet').backgroundImage, mainc: g('#cu-sheet').color }; });
  ok(/drop-shadow/.test(look.glow) && /rgba\(190, 140, 206/.test(look.glow) && /rgb\(190, 156, 92\)/.test(look.ring) && /gradient/.test(look.main) && look.mainc !== 'rgb(255, 255, 255)',
    'by Day: the chosen key glows in wisteria, its tag in a champagne ring, the main key in the day\'s tint, never the dark key (' + look.mainc + ')');
  await p.click('#cu-own-set'); await p.waitForSelector('#settings-page');
  ok(await p.evaluate(() => { const r = LV.route(); return r.path === 'settings' && r.p.room === 'search' && r.p.sec === 'scholarly'; }), 'Change them in Settings opens the Settings page at Search, Scholarly');
  await p.evaluate(() => LV.go('settings', { room: 'data', sec: 'signin' })); await p.waitForSelector('#sp-custodia');
  await p.click('#sp-custodia'); await p.waitForSelector('#cu-ways');
  ok(await p.evaluate(() => LV.route().path) === 'custodia' && await pressed('signin') === 'true', 'the Settings page\'s Your sign-in opens Custodia at the sign-in\'s key');

  /* ---- 3. protect Clavis, from Custodia ---- */
  console.log('• protect Clavis from Custodia');
  await p.click('#cu-signin'); await p.waitForSelector('#st-protect');
  ok(await p.evaluate(() => LV.status.part()) === 'protect' && await p.isVisible('#st-custodia'), 'Protect Clavis opens the Status panel on its Protection part, which has its own key back to Custodia');
  await p.click('#st-protect'); await p.waitForSelector('#cvlSet');
  await p.fill('#cvlName', 'Mireille'); await p.fill('#cvlP1', PW); await p.fill('#cvlP2', PW); await p.click('#cvlSet button[type=submit]');
  await p.waitForSelector('#cvlWords', { timeout: 120000 });
  const words = await p.$$eval('#cvlWords span', l => l.map(e => e.textContent));
  await p.click('#cvlWrote'); await p.waitForSelector('#cvlCf');
  const asked = (await p.$eval('#cvlCf', e => e.getAttribute('data-asked'))).split(',').map(Number);
  await p.fill('#cvlW1', words[asked[0]]); await p.fill('#cvlW2', words[asked[1]]); await p.click('#cvlCf button[type=submit]');
  await p.waitForFunction(() => { const d = document.getElementById('cvLockDoor'); return d && d.hidden && __cvLock.state().on; }, null, { timeout: 120000 });
  await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(400);
  ok(await beads() === 'signin:1 backup:1 own:1' && (await txt('#cu-signin')) === 'Open the sign-in', 'once signed in, Custodia follows at once: every bead in Wisteria, and the head opens the sign-in: ' + await beads());
  ok(await chips() === '3 keys|3 with a way back', 'the chips: ' + await chips());
  await p.click('#cu-tag-signin'); await p.waitForSelector('#cu-w-words');
  ok(await ways() === 'cu-w-words:1 cu-w-sheet:0 cu-w-where:', 'Your sign-in: its ten words (ready), the recovery sheet (not yet), and where it lives: ' + await ways());
  ok(/Signed in as Mireille/.test(await txt('#cu-w-where')) && await p.isVisible('#cu-change'), 'it names who is signed in, with Change the password');
  await p.click('#cu-words'); await p.waitForSelector('#cvlAsk');
  ok(/recovery phrase/i.test(await txt('#cvLockDoor')), 'Show my ten words asks for the password first');
  await p.click('#cvlCancel'); await p.waitForTimeout(200);
  ok(!(await doorUp()), 'Cancel closes it, and shows nothing');

  /* ---- 4. a sealed backup leaves a sealed copy of its phrase ---- */
  console.log('• a sealed backup leaves a sealed copy of its phrase');
  await p.evaluate(() => LV.lib.put({ id: 'u:https://example.org/custodia', kind: 'link', url: 'https://example.org/custodia', title: 'A page kept for Custodia', snippet: 'kept' }));
  await p.evaluate(() => LV.status.open('keep')); await p.waitForSelector('#cs-bk-save');
  await p.click('#cs-bk-save'); await p.waitForSelector('#cs-bk-form[data-kind="save"]');
  ok(/Custodia keeps a sealed copy of this phrase/.test((await txt('#cs-bk-cu')) || ''), 'the backup form says Custodia keeps a sealed copy of the phrase, and where to turn it off');
  await p.fill('#cs-bk-p1', PHRASE); await p.fill('#cs-bk-p2', PHRASE);
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#cs-bk-go')]);
  const file = path.join(out, dl.suggestedFilename()); await dl.saveAs(file); const text = fs.readFileSync(file, 'utf8'); const hd = JSON.parse(text);
  await p.waitForFunction(() => LV.custodia.count() === 1, null, { timeout: 30000 });
  const c0 = (await p.evaluate(() => JSON.parse(localStorage.getItem('clavis_custodia')))).backups[0];
  ok(c0 && c0.salt === hd.kdf.salt && c0.file === dl.suggestedFilename() && c0.made === hd.made && c0.lib >= 1 && /^CV1g?\./.test(c0.c) && c0.c.indexOf('harbour') < 0,
    'the copy names its file, its date and its salt, and its phrase is sealed (' + (c0 && c0.c.slice(0, 10)) + '…)');
  ok(/^CV1/.test(await raw('clavis_custodia')) && !JSON.stringify(await p.evaluate(() => Object.assign({}, localStorage))).includes('harbour lanterns'),
    'Custodia\'s store is sealed by the sign-in as a whole, and the phrase cannot be read anywhere in the device\'s store');
  const plain = (() => { try { const key = crypto.pbkdf2Sync(Buffer.from(PHRASE.normalize('NFKC')), Buffer.from(hd.kdf.salt, 'base64'), hd.kdf.iterations, 32, 'sha256');
    const data = Buffer.from(hd.data, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(hd.cipher.iv, 'base64'));
    d.setAAD(Buffer.from(JSON.stringify([hd.kind, hd.v, hd.app, hd.build, hd.made, hd.kdf, hd.cipher, hd.zip, hd.count]))); d.setAuthTag(data.subarray(data.length - 16));
    let b2 = Buffer.concat([d.update(data.subarray(0, data.length - 16)), d.final()]); if (hd.zip === 'gzip') b2 = zlib.gunzipSync(b2); return b2.toString('utf8'); } catch (e) { return 'ERR ' + e.message; } })();
  ok(!/^ERR/.test(plain) && /A page kept for Custodia/.test(plain) && plain.indexOf('clavis_custodia') < 0 && !text.includes('harbour'),
    'the file opens with its phrase alone (AES-256-GCM, PBKDF2), holds the library, and never holds Custodia\'s store: ' + (/^ERR/.test(plain) ? plain : plain.length + ' characters'));
  await go('backup'); await p.waitForSelector('#cu-copies');
  ok(await ways() === 'cu-w-seal:1 cu-w-kept:1' && (await p.$$eval('#cu-copies li.cu-copy', l => l.length)) === 1, 'Backup phrases: the sealed copy (on) and the copies kept (one): ' + await ways());
  ok(/clavis-sealed-\d{4}-\d{2}-\d{2}\.clavis/.test(await txt('#cu-copies')) && !(await txt('#custodia')).includes(PHRASE), 'the copy is listed by its file and its date, its phrase not shown');
  await p.click('#cu-show-0'); await p.waitForSelector('#cvlAsk');
  await p.fill('#cvlPw', 'not-the-password'); await p.click('#cvlAsk button[type=submit]');
  await p.waitForFunction(() => /not the password/.test((document.querySelector('#cvLockDoor .cvl-err') || {}).textContent || ''), null, { timeout: 60000 });
  ok(await doorUp() && !(await p.$('#cu-reveal')), 'a wrong password shows nothing');
  await p.click('#cvlCancel'); await p.waitForTimeout(250);
  ok(!(await doorUp()) && !(await p.$('#cu-reveal')), 'Cancel shows nothing either');
  await p.click('#cu-show-0'); await password(PW);
  await p.waitForSelector('#cu-reveal code', { timeout: 60000 });
  ok((await txt('#cu-reveal code')) === PHRASE && !(await doorUp()), 'after the password, the phrase is shown: ' + await txt('#cu-reveal code'));
  await p.click('#cu-hide-0'); await p.waitForTimeout(200);
  ok(!(await p.$('#cu-reveal')), 'Hide puts it away again');

  /* ---- 5. the backup opened with the phrase Custodia keeps ---- */
  console.log('• the backup opened with the phrase Custodia keeps');
  await p.evaluate(() => LV.status.open('keep')); await p.waitForSelector('#cs-bk-open');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#cs-bk-open')]); await fc.setFiles(file);
  await p.waitForSelector('#cs-bk-form[data-kind="open"]');
  ok(await p.isVisible('#cs-bk-custodia'), 'Custodia knows the file by its salt and offers its phrase');
  await p.click('#cs-bk-custodia'); await password(PW);
  await p.waitForSelector('#cs-bk-form[data-kind="put"]', { timeout: 60000 });
  ok(true, 'after the password, the phrase Custodia keeps opens the backup');
  await p.click('#cs-bk-cancel'); await p.waitForSelector('#cs-bk-open');
  const other = path.join(out, 'other.clavis'); const hd3 = JSON.parse(text); hd3.kdf.salt = Buffer.alloc(16, 7).toString('base64'); fs.writeFileSync(other, JSON.stringify(hd3));
  const [fc2] = await Promise.all([p.waitForEvent('filechooser'), p.click('#cs-bk-open')]); await fc2.setFiles(other);
  await p.waitForSelector('#cs-bk-form[data-kind="open"]');
  ok(!(await p.$('#cs-bk-custodia')), 'a file whose phrase Custodia does not keep is offered nothing');
  await p.click('#cs-bk-cancel');

  /* ---- 6. my recovery sheet ---- */
  console.log('• my recovery sheet');
  await go('signin'); await p.click('#cu-sheet'); await p.waitForSelector('.cu-sheet-panel #cu-sheetprev');
  const cells = () => p.$$eval('#cu-sheetprev ol.w li b', l => l.map(e => e.textContent));
  ok((await cells()).length === 10 && (await cells()).every(w => w === '') && await p.getAttribute('#cu-sheet-what .key[data-v="boxes"]', 'aria-pressed') === 'true', 'the sheet starts with ten boxes to write the words in');
  ok(/No password is written on this sheet/.test(await txt('#cu-sheetprev')) && /Backup phrases/.test(await txt('#cu-sheetprev')), 'it says where each key\'s ways back are, and that no password is on it');
  await p.click('#cu-sheet-what .key[data-v="words"]'); await p.waitForSelector('#cvlAsk');
  await p.click('#cvlCancel'); await p.waitForTimeout(300);
  ok(await p.getAttribute('#cu-sheet-what .key[data-v="boxes"]', 'aria-pressed') === 'true' && (await cells()).every(w => w === ''), 'Cancel leaves the boxes');
  await p.click('#cu-sheet-what .key[data-v="words"]'); await password(PW);
  await p.waitForFunction(() => [...document.querySelectorAll('#cu-sheetprev ol.w li b')].every(x => x.textContent), null, { timeout: 60000 });
  ok((await cells()).join(' ') === words.join(' '), 'after the password, the ten words are written on the sheet, the very words of the sign-in');
  const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('#cu-save')]);
  const sheetFile = path.join(out, dl2.suggestedFilename()); await dl2.saveAs(sheetFile); const sheetText = fs.readFileSync(sheetFile, 'utf8');
  ok(dl2.suggestedFilename() === 'clavis-recovery-sheet.html' && words.every(w => sheetText.includes(w)) && !sheetText.includes(PW) && !sheetText.includes(PHRASE) && /<!doctype html>/i.test(sheetText),
    'Save as a page: a page of its own with the ten words, and no password or phrase on it');
  await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(250);
  ok(/cu-w-sheet:1/.test(await ways()) && /Made on/.test(await txt('#cu-w-sheet')), 'the recovery sheet is now marked as made: ' + await ways());

  /* ---- 7. Forget, and the copies turned off ---- */
  console.log('• Forget, and the copies turned off');
  await go('backup'); await p.waitForSelector('#cu-forget-0');
  await p.click('#cu-forget-0'); await p.waitForTimeout(150);
  ok(/Press again to forget/.test(await txt('#cu-forget-0')) && await p.evaluate(() => LV.custodia.count()) === 1, 'Forget asks for a second press');
  await p.click('#cu-forget-0'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => LV.custodia.count()) === 0 && /No copy kept yet/.test(await txt('#cu-copies')), 'a second press forgets the copy');
  await p.evaluate(() => document.getElementById('cu-keep').click()); await p.waitForTimeout(250);
  const bud = await florets('backup');
  ok(await beads() === 'signin:1 backup:0 own:1' && /1 without one yet/.test(await chips()) && await p.evaluate(() => LV.custodia.keeps()) === false
    && bud > 0 && bud < 20 && await metal('backup') === 'gold' && await p.evaluate(() => getComputedStyle(document.querySelector('#cu-pk-backup .pg-no .pg-hs')).stroke) === 'rgb(147, 52, 79)',
    'with the copies turned off, the backups\' key hangs under wisteria in bud (' + bud + ' florets), its piercing in garnet, and the chips say one key has no way back yet: ' + await chips());
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id) === 'cu-keep', 'the arbour drawn again keeps the focus where it was (the switch)');
  await p.evaluate(() => LV.status.open('keep')); await p.click('#cs-bk-save'); await p.waitForSelector('#cs-bk-form[data-kind="save"]');
  ok(!(await p.$('#cs-bk-cu')), 'the backup form no longer says a copy is kept');
  await p.fill('#cs-bk-p1', PHRASE + ' again'); await p.fill('#cs-bk-p2', PHRASE + ' again');
  await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#cs-bk-go')]); await p.waitForTimeout(500);
  ok(await p.evaluate(() => LV.custodia.count()) === 0, 'and a new backup leaves no copy');
  await go('backup'); await p.evaluate(() => document.getElementById('cu-keep').click()); await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.custodia.keeps()) === true, 'turned on again');

  /* ---- 8. the arbour: the arrow keys, the mouse leaning it, its rest out of sight, Motion: Still ---- */
  console.log('• the arbour');
  const centre = async () => { await p.evaluate(() => document.getElementById('cu-arbor').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); };
  await centre(); await press('signin'); await p.waitForTimeout(150);
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok(await pressed('backup') === 'true' && await p.evaluate(() => document.activeElement.id) === 'cu-pk-backup' && /Backup phrases/.test(await txt('#cu-lab')),
    'the arrow keys move from key to key, and the label under the arbour follows: ' + await txt('#cu-lab'));
  await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150);
  ok(await pressed('own') === 'true' && await p.evaluate(() => document.activeElement.id) === 'cu-pk-own', 'and go round, from the first key to the last');
  await centre();
  const ab = await p.evaluate(() => { const r = document.getElementById('cu-arbor').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const leanOf = () => p.evaluate(() => document.querySelector('#cu-arbor .pg-scene').style.transform);
  await p.mouse.move(ab.x + ab.w * 0.9, ab.y + ab.h * 0.2); await p.waitForTimeout(120); const lean = await leanOf();
  await p.mouse.move(ab.x + ab.w + 60, ab.y + ab.h + 60); await p.waitForTimeout(120); const lean2 = await leanOf();
  ok(/^rotateX\(\d[\d.]*deg\) rotateY\(\d[\d.]*deg\)$/.test(lean) && lean2 === '', 'a mouse over the arbour leans it toward the mouse, and it stands straight again when the mouse leaves (' + lean + ')');
  /* the keys swing (pg-swing), the wisteria behind sways (pg-sway), the petals fall (pg-fall) */
  const sway = () => p.evaluate(() => { const g = s => getComputedStyle(document.querySelector(s));
    return { rest: document.getElementById('cu-arbor').classList.contains('pg-rest'), sway: getComputedStyle(document.getElementById('cu-pk-own').parentNode).animationName + '/' + g('#cu-arbor .pg-deco .pg-swing').animationName,
      play: getComputedStyle(document.getElementById('cu-pk-own').parentNode).animationPlayState, petal: g('#cu-arbor .pg-petal').animationName }; });
  await p.evaluate(() => LV.wake && LV.wake()); const seen = await sway();
  await p.evaluate(() => { document.body.style.paddingBottom = '4000px'; window.scrollTo(0, document.scrollingElement.scrollHeight); }); await p.waitForTimeout(500);
  const away = await sway();
  await p.evaluate(() => { document.body.style.paddingBottom = ''; }); await centre(); await p.waitForTimeout(300);
  const again = await sway();
  ok(!seen.rest && seen.sway === 'pg-swing/pg-sway' && seen.petal === 'pg-fall' && away.rest && away.play === 'paused' && !again.rest,
    'in sight the racemes sway and a petal falls; out of sight all of it rests, and sways again when it comes back: ' + JSON.stringify([seen, away.play, again.rest]));
  const m0 = await p.evaluate(() => LV.S.motion);
  await p.evaluate(() => { LV.S.motion = 'still'; LV.dress(); }); await centre();
  await press('signin'); await p.waitForTimeout(60);
  const quiet = await p.evaluate(() => ({ spin: document.getElementById('cu-pk-signin').classList.contains('spin'), sway: [...document.querySelectorAll('#cu-arbor .pg-swing')].map(e => getComputedStyle(e).animationName).filter(n => n !== 'none').length ? 'moving' : 'none',
    petal: getComputedStyle(document.querySelector('#cu-arbor .pg-petal')).animationName }));
  await p.mouse.move(ab.x + ab.w * 0.9, ab.y + ab.h * 0.2); await p.waitForTimeout(120); const lean3 = await leanOf();
  ok(!quiet.spin && quiet.sway === 'none' && quiet.petal === 'none' && lean3 === '' && await pressed('signin') === 'true',
    'with Motion: Still nothing moves (no sway, no petal, no turn, no lean), and a key pressed still opens: ' + JSON.stringify(quiet));
  await p.evaluate(m => { LV.S.motion = m; LV.dress(); }, m0); await p.mouse.move(5, 5);

  /* ---- 9. History's steps no longer tie ---- */
  const ats = await p.evaluate(async () => { const l = []; for (const q of ['one', 'two', 'three', 'four']) { const e = { kind: 'q', q: 'tie ' + q, mode: 'everyday', tab: 'all' }; await LV.hist.add(e); l.push(e.at); } return l; });
  ok(ats.every((a, i) => i === 0 || a > ats[i - 1]), 'History: steps added in the same moment each take a later time, so the latest is always the latest (' + ats.map(a => a % 100000).join(', ') + ')');

  /* ---- 10. protection turned off lets the copies go ---- */
  console.log('• protection turned off');
  await p.evaluate(() => LV.status.open('keep')); await p.click('#cs-bk-save'); await p.waitForSelector('#cs-bk-form[data-kind="save"]');
  await p.fill('#cs-bk-p1', PHRASE); await p.fill('#cs-bk-p2', PHRASE);
  await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#cs-bk-go')]);
  await p.waitForFunction(() => LV.custodia.count() === 1, null, { timeout: 30000 });
  await p.evaluate(() => LV.status.open('protect')); await p.waitForSelector('#st-off');
  await p.click('#st-off'); await password(PW);
  await p.waitForFunction(() => __cvLock.state().guest, null, { timeout: 120000 });
  await p.waitForTimeout(500);
  const left = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('clavis_custodia') || '{}').backups || []; } catch (e) { return ['?']; } });
  ok(left.length === 0 && await p.evaluate(() => LV.custodia.count()) === 0, 'with protection turned off, the copies are let go (their key went with the sign-in)');
  ok(errs.length === 0, 'no error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();

  /* ---- 11. French, Kreyòl, Night, a phone ---- */
  console.log('• French, Kreyòl, Night, a phone');
  ({ ctx, p, errs } = await fresh({ settings: { lang: 'fr' }, hash: '#/custodia?key=backup' }));
  await p.waitForSelector('#custodia .cu-tag');
  ok((await txt('#cu-title')) === 'Custodia' && (await txt('#cu-sheet')) === 'Ma feuille de secours' && /Vos clés/.test(await txt('#cu-board-h')) && /Rien ici ne quitte cet appareil/.test(await txt('#custodia .cu-lede')),
    'in French: Ma feuille de secours, Vos clés, and the lede');
  ok(/Une copie de chaque phrase demande votre connexion/.test(await txt('#cu-open')) && /Phrases des sauvegardes/.test(await txt('#cu-lab')) && /Demande votre connexion/.test(await txt('#cu-lab')), 'the opened key, and its name and state under the arbour, in French: ' + await txt('#cu-lab'));
  await ctx.close();
  ({ ctx, p, errs } = await fresh({ settings: { lang: 'ht' }, hash: '#/custodia?key=signin' }));
  await p.waitForSelector('#custodia .cu-tag');
  ok((await txt('#cu-sheet')) === 'Fèy rekiperasyon mwen' && /Kle ou yo/.test(await txt('#cu-board-h')) && /Poko gen koneksyon sou aparèy sa a/.test(await txt('#cu-open')), 'in Kreyòl: Fèy rekiperasyon mwen, Kle ou yo, and the opened key');
  await ctx.close();
  ({ ctx, p, errs } = await fresh({ settings: { dress: 'night', dressHold: 1 }, hash: '#/custodia?key=own' }));
  await p.waitForSelector('#custodia .cu-tag');
  const night = await p.evaluate(() => { const g = s => getComputedStyle(document.querySelector(s)); return { dress: document.documentElement.getAttribute('data-dress'), ring: g('#cu-tag-own').boxShadow, glow: g('#cu-pk-own .pg-turn>svg').filter }; });
  ok(night.dress === 'night' && /rgb\(226, 205, 160\)/.test(night.ring) && /rgba\(205, 176, 220/.test(night.glow), 'by Night: the chosen tag in night champagne, the chosen key glowing in night wisteria');
  ok(errs.length === 0, 'no error by Night' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();
  ({ ctx, p, errs } = await fresh({ viewport: { width: 390, height: 844 }, hash: '#/custodia?key=own' }));
  await p.waitForSelector('#custodia .cu-tag');
  const phone = await p.evaluate(() => { const d = document.getElementById('cu-arbor').getBoundingClientRect(), w = document.querySelector('#custodia .cu-words').getBoundingClientRect();
    return { fits: document.scrollingElement.scrollWidth <= innerWidth + 1, first: d.bottom <= w.top + 1, size: Math.round(d.width) }; });
  ok(phone.fits && phone.first && phone.size === 224, 'on a phone nothing runs off the side, and the arbour (14rem, ' + phone.size + ' px) stands above the words');
  ok(errs.length === 0, 'no error on a phone' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();
  await b.close();
  try { fs.rmSync(out, { recursive: true, force: true }); } catch (e) {}
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
