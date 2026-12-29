/* Clavis build 145: the Status panel, redesigned and deepened. Her words (28 November 2026): "I want you to redesign the Online Status panel
   and truly expand and deepen its features and capabilities to better support the app and improve Clavis as an app and ecosystem overall ...
   Most of all, I want it to be completely secure on the web and offer top notch state of the art end-to-end sealed encryption".
   The sheet in the Menu's manner, its six parts; the sources checked only on request; what leaves the device, counted; a private session;
   Stay offline; the sealed backup (made, refused with a wrong phrase or an altered file, opened and put back); This copy; three languages;
   night; a phone.
   node tests/t_status.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const fs = require('fs'), path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await mock.install(ctx, { fail: /sepiasearch\.org/ });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const txt = sel => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, sel);
  const openStatus = async () => { await p.evaluate(() => LV.ui.closeSheet && LV.ui.closeSheet()); await p.click('#net'); await p.waitForSelector('#st-panel.cs'); await p.waitForTimeout(250); };
  const part = async id => { await p.click('#cs-t-' + id); await p.waitForSelector('#cs-pane[data-part="' + id + '"]'); await p.waitForTimeout(120); };

  // ---- the sheet, in the Menu's manner ----
  await openStatus();
  const S = await p.evaluate(() => { const sh = document.querySelector('.sheet.cs-sheet'), r = sh.getBoundingClientRect(), rim = getComputedStyle(sh, '::before');
    const tiles = [...document.querySelectorAll('#cs-tiles .cs-tile')]; const tops = [...new Set(tiles.map(t => t.offsetTop))];
    return { w: Math.round(r.width), rim: rim.borderTopStyle + ' ' + rim.borderTopColor, ids: tiles.map(t => t.id), rows: tops.length, medals: document.querySelectorAll('#cs-tiles .cs-medal svg').length,
      motto: document.getElementById('cs-motto').textContent, pressed: tiles.filter(t => t.getAttribute('aria-pressed') === 'true').map(t => t.id), title: sh.querySelector('h2').textContent }; });
  ok(S.title === 'Status' && S.w <= 440 && /solid/.test(S.rim), 'a narrow sheet (' + S.w + ' px) with a fine champagne rim, titled Status');
  ok(S.ids.join() === 'cs-t-conn,cs-t-sources,cs-t-privacy,cs-t-protect,cs-t-keep,cs-t-copy' && S.rows === 2 && S.medals === 6, 'six tiles in two rows of three, each with its medallion');
  ok(/Online · Guest · Not sealed/.test(S.motto), 'the state of things in one line: ' + S.motto);
  /* build 181: the panel opens on At the desk (src/presence.js), as Ingenium's At the desk key does; the six parts follow, Protection one press away */
  ok(S.pressed.join() === '' && await p.getAttribute('#cs-t-desk', 'aria-pressed') === 'true' && await p.isVisible('#pd-available'), 'At the desk is shown first (build 181), the six parts under it');
  await part('protect');
  ok(await p.isVisible('#st-protect'), 'Protection one press away, its key at hand');
  ok(/Guest: no sign-in/.test(await txt('#cs-pane')) && /Protection: off/.test(await txt('#cs-pane')) && /What is sealed, and what is not/.test(await txt('#st-more')), 'Protection: guest, off, and what is sealed and what is not');
  await p.screenshot({ path: path.join(out, 'status-day.png') });

  // ---- the sources: never asked on their own; checked on request, each once ----
  const seen0 = mock.seen.length;
  await part('sources');
  ok(mock.seen.length === seen0, 'opening Sources asks no source');
  const groups = await p.$$eval('#cs-pane .cs-group', g => g.map(x => x.getAttribute('data-group')));
  ok(groups.join() === 'web,know,sch,news,media,place,money,tr', 'the sources by what they answer: ' + groups.join(', '));
  const n = await p.$$eval('#cs-pane .cs-src:not([data-s="off"])', s => s.length);  /* build 146: Brave Search and SearXNG wait, not connected */
  await p.click('#cs-check');
  await p.waitForFunction(() => LV.status.checked().at > 0, null, { timeout: 30000 });
  await p.waitForTimeout(300);
  const asked = mock.seen.slice(seen0);
  ok(asked.length === n && new Set(asked.map(u => new URL(u).hostname)).size >= 28, 'each of the ' + n + ' connected sources asked once (' + asked.length + ' requests); Brave Search and SearXNG wait until connected');
  ok(asked.every(u => /astrolabe|Paris|key|rows=0|select=id|siteinfo|USD|PublicHolidays|driving|temperature_2m/.test(u)), 'each with a word or a place of its own, nothing about her');
  const R = await p.evaluate(() => [...document.querySelectorAll('#cs-pane .cs-src')].map(s => [s.getAttribute('data-id'), s.getAttribute('data-s'), s.querySelector('.cs-sv').textContent]));
  const okN = R.filter(r => r[1] === 'ok').length, bad = R.filter(r => r[1] === 'bad');
  ok(okN >= 20 && bad.some(r => r[0] === 'peertube' && /Refused \(503\)/.test(r[2])), okN + ' answer; a source that refuses says so (' + bad.map(r => r[0] + ': ' + r[2]).join(', ') + ')');
  ok(/\d+ \/ \d+ answer/.test(await txt('#cs-sum')) && /answer/.test(await txt('#cs-t-sources')), 'the count of those that answer, on the part and on its tile');
  const dots = await p.evaluate(() => ({ ok: getComputedStyle(document.querySelector('.cs-src[data-s="ok"] .cs-dot')).backgroundColor, bad: getComputedStyle(document.querySelector('.cs-src[data-s="bad"] .cs-dot')).backgroundColor }));
  ok(dots.ok === 'rgb(125, 79, 134)' && dots.bad === 'rgb(163, 53, 77)', 'no green: Wisteria for an answer, garnet for a refusal (' + dots.ok + ', ' + dots.bad + ')');

  // ---- privacy: what has left the device, source by source ----
  await part('privacy');
  const P0 = await p.evaluate(() => document.querySelectorAll('#cs-ledger .cs-led').length);
  ok(P0 <= 16 && /And \d+ others?/.test(await txt('#cs-pane')), 'a short list first (' + P0 + ' lines), and how many more');
  await p.click('#cs-led-all'); await p.waitForTimeout(150);
  const P1 = await p.evaluate(() => ({ text: document.getElementById('cs-pane').textContent, rows: [...document.querySelectorAll('#cs-ledger .cs-led b')].map(b => b.textContent) }));
  ok(/Since Clavis opened at/.test(P1.text) && /questions? to \d+ sources?/.test(P1.text), 'what has left the device since Clavis opened, counted');
  ok(P1.rows.length >= 29 && P1.rows.includes('OpenAlex') && P1.rows.includes('Wikipedia') && P1.rows.includes('Frankfurter (ECB)'), 'Show every one: each source by its name (' + P1.rows.length + '): ' + P1.rows.slice(0, 6).join(', '));
  ok(/No cookies go out/.test(P1.text) && /No account, no advertising, no tracking/.test(P1.text) && /https/.test(P1.text), 'the promises it keeps, plainly');
  // a private session
  const hist0 = await p.evaluate(() => LV.hist.all().then(a => a.length));
  await p.click('#cs-private .key[data-v="1"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => LV.privateSession === true && document.documentElement.getAttribute('data-private') === '1'), 'a private session begins');
  ok(/Online · Private/.test(await txt('#net')) && /Private session/.test(await txt('#cs-motto')), 'the Online key and the state line say so: ' + await txt('#net'));
  await p.evaluate(() => LV.ui.closeSheet());
  await p.evaluate(() => LV.go('search', { q: 'roman roads' })); await p.waitForSelector('.res, .result, .card', { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(800);
  ok(await p.evaluate(() => LV.hist.all().then(a => a.length)) === hist0, 'in a private session, nothing searched is kept in History');
  ok(await p.evaluate(() => LV.db.all('cache').then(a => !a.some(c => /roman roads/i.test(c.id)))), 'nor in the answers kept to reopen offline');
  await openStatus(); await part('privacy');
  await p.click('#cs-private .key[data-v="0"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => LV.privateSession === false) && !/Private/.test(await txt('#net')), 'and ends');
  // suggestions as she types
  await p.click('#cs-suggest .key[data-v="wiki"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => LV.S.suggestWeb === 'wiki') && /each letter you type is sent to Wikipedia/.test(await txt('#cs-suggest')), 'suggestions from Wikipedia: chosen here, and what it sends said');
  await p.click('#cs-suggest .key[data-v="off"]');
  ok(await p.evaluate(() => LV.S.suggestWeb === 'off'), 'and back to this device only');

  // ---- Stay offline ----
  await part('conn');
  ok(/Online/.test(await txt('#cs-pane')) && /The network/.test(await txt('#cs-pane')), 'Connection: online, and what the network says of itself');
  await p.click('#cs-offline .key[data-v="1"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => LV.S.offlineOnly === true && LV.online() === false) && /Offline/.test(await txt('#net')), 'Stay offline: Clavis counts as offline, and its key says so');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('clavis_settings')).offlineOnly === true), 'and it is kept for the next opening');
  const seen1 = mock.seen.length;
  ok(await p.evaluate(() => LV.fetch('https://api.openalex.org/works?per-page=1').then(() => 'asked', e => String(e.message))) === 'offline' && mock.seen.length === seen1, 'staying offline, no source is asked');
  await p.click('#cs-offline .key[data-v="0"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => LV.online() === true), 'and Clavis may ask again');

  // ---- the sealed backup ----
  await p.evaluate(() => LV.lib.put({ id: 'u:https://example.org/quodlibet', kind: 'link', url: 'https://example.org/quodlibet', title: 'Quodlibet of the sealed backup', snippet: 'a page kept' }));
  await part('keep');
  ok(/Your library/.test(await txt('#cs-pane')) && /Room it takes|Safe from clean-ups/.test(await txt('#cs-pane')), 'Backups: what is kept, and how safe');
  await p.click('#cs-bk-save'); await p.waitForSelector('#cs-bk-form[data-kind="save"]');
  await p.fill('#cs-bk-p1', 'short'); await p.fill('#cs-bk-p2', 'short'); await p.click('#cs-bk-go');
  ok(/12 characters or more/.test(await txt('#cs-bk-err')), 'a phrase too short is refused');
  await p.click('#cs-bk-ten');
  const words = await p.inputValue('#cs-bk-p1');
  ok(words.split(' ').length === 10 && /Write these ten words down/.test(await txt('#cs-bk-words')), 'ten words, given here: ' + words);
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#cs-bk-go')]);
  const file = path.join(out, 'status-backup.clavis'); await dl.saveAs(file); const text = fs.readFileSync(file, 'utf8'); const hd = JSON.parse(text);
  ok(/^clavis-sealed-\d{4}-\d{2}-\d{2}\.clavis$/.test(dl.suggestedFilename()) && hd.kind === 'clavis-sealed-backup' && hd.v === 1, 'a sealed backup is saved: ' + dl.suggestedFilename());
  ok(hd.kdf.name === 'PBKDF2' && hd.kdf.hash === 'SHA-256' && hd.kdf.iterations === 600000 && hd.cipher.name === 'AES-GCM' && hd.cipher.length === 256 && Buffer.from(hd.kdf.salt, 'base64').length === 16 && Buffer.from(hd.cipher.iv, 'base64').length === 12, 'AES-256-GCM under PBKDF2-SHA-256, 600,000 rounds, a 16-byte salt and a 12-byte nonce');
  ok(!/Quodlibet|example\.org|roman roads/i.test(text) && hd.count.lib >= 1, 'nothing of what it holds can be read in it (' + hd.count.lib + ' kept, ' + text.length + ' characters)');
  ok(await p.evaluate(() => +localStorage.getItem('clavis_lastBackup') > 0) && /Sealed/.test(await txt('#cs-t-keep')), 'the last sealed backup is remembered');
  // the backup's description cannot be altered unseen
  const tampered = path.join(out, 'status-backup-altered.clavis'); const hd2 = JSON.parse(text); hd2.count.lib = 999; fs.writeFileSync(tampered, JSON.stringify(hd2));
  const opened = async (f, phrase) => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#cs-bk-open')]); await fc.setFiles(f);
    await p.waitForSelector('#cs-bk-form[data-kind="open"]'); await p.fill('#cs-bk-ph', phrase); await p.click('#cs-bk-unseal');
    await p.waitForFunction(() => document.querySelector('#cs-bk-form[data-kind="put"]') || (document.getElementById('cs-bk-err') || {}).textContent, null, { timeout: 60000 }); };
  await p.evaluate(() => LV.lib.remove('u:https://example.org/quodlibet'));
  await opened(tampered, words);
  ok(/does not open this file, or the file was changed/.test(await txt('#cs-bk-err')), 'a file whose description was altered does not open');
  await p.click('#cs-bk-cancel');
  await opened(file, 'not the right phrase at all');
  ok(/does not open this file/.test(await txt('#cs-bk-err')), 'a wrong phrase does not open it');
  await p.click('#cs-bk-cancel');
  await opened(file, words);
  ok(/Opened: what it holds/.test(await txt('#cs-bk-form')) && /Your library/.test(await txt('#cs-bk-form')), 'the right phrase opens it, and says what it holds');
  await Promise.all([p.waitForEvent('load', { timeout: 30000 }), p.click('#cs-bk-merge')]);
  await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); await p.waitForTimeout(600);
  ok(await p.evaluate(() => LV.lib.has('u:https://example.org/quodlibet')), 'Add what is missing puts the kept page back, and Clavis opens again');

  // ---- This copy ----
  await openStatus(); await part('copy');
  ok(new RegExp('build ' + await p.evaluate(() => LV.BUILD)).test(await txt('#cs-pane')) && /Web cryptography/.test(await txt('#cs-pane')), 'This copy: its build, where it runs, its cryptography');
  await p.click('#cs-trouble'); await p.waitForSelector('#cv-studio', { timeout: 10000 }).catch(() => {});
  ok(await p.isVisible('#cv-studio'), 'and every part of Clavis checked in the Author Studio, one press away');
  await p.evaluate(() => LV.studio && LV.studio.close && LV.studio.close()); await p.waitForTimeout(300);

  // ---- French and Kreyòl; night; a phone ----
  for (const [l, want] of [['fr', ['Connexion', 'Sources', 'Confidentialité', 'Protection', 'Sauvegardes', 'Cette copie', 'Statut']], ['ht', ['Koneksyon', 'Sous yo', 'Vi prive', 'Pwoteksyon', 'Sovgad', 'Kopi sa a', 'Estati']]]) {
    await p.evaluate(l => LV.ui.setLang(l), l); await p.waitForTimeout(300); await openStatus();
    const names = await p.$$eval('#cs-tiles .cs-tt b', b => b.map(x => x.textContent)); const title = await txt('.sheet.cs-sheet h2');
    ok(names.join('|') === want.slice(0, 6).join('|') && title === want[6], (l === 'fr' ? 'French' : 'Kreyòl') + ': ' + title + ': ' + names.join(', '));
    ok(!/[A-Za-z]+ (only|answer|Guest|Sealed|Online)\b/.test(await txt('#cs-motto')), '  its state line too: ' + await txt('#cs-motto'));
  }
  await p.evaluate(() => LV.ui.setLang('en')); await p.waitForTimeout(200);
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(300); await openStatus();
  const nightMedal = await p.evaluate(() => getComputedStyle(document.querySelector('.cs-medal')).color);
  ok(nightMedal === 'rgb(212, 189, 226)', 'by night, lilac drawings in champagne rims (' + nightMedal + ')');
  await p.screenshot({ path: path.join(out, 'status-night.png') });
  await p.evaluate(() => LV.set('dress', 'day')); await p.evaluate(() => LV.ui.closeSheet());
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); await openStatus(); await part('sources');
  const fit = await p.evaluate(() => { const sh = document.querySelector('.sheet.cs-sheet').getBoundingClientRect(); return { l: sh.left, r: sh.right, w: innerWidth, over: document.querySelector('.sheet.cs-sheet .sb').scrollWidth - document.querySelector('.sheet.cs-sheet .sb').clientWidth }; });
  ok(fit.l >= 0 && fit.r <= fit.w && fit.over <= 1, 'on a phone it fits the screen, nothing wider than the sheet');
  await p.screenshot({ path: path.join(out, 'status-phone.png') });

  // ---- her words (28 November 2026): "make sure that the flat surfaces get the signature animated popped out raised look upon hover" ----
  await p.evaluate(() => LV.ui.closeSheet()); await p.setViewportSize({ width: 1280, height: 900 });
  /* build 175: Home's folders are the bays of its bookcase; each volume rises from its shelf under the pointer */
  await p.evaluate(() => LV.go('home')); await p.waitForSelector('#home-history', { timeout: 8000 }); await p.waitForTimeout(300);
  { const vol = await p.$('#home-history'); await vol.scrollIntoViewIfNeeded(); const vb = await vol.boundingBox(); await p.mouse.move(vb.x + vb.width / 2, vb.y + vb.height / 2); await p.waitForTimeout(500);
    const vt = await p.$eval('#home-history', e => new DOMMatrix(getComputedStyle(e).transform).m42); await p.mouse.move(2, 2); await p.waitForTimeout(250);
    ok(vt <= -10, 'every volume on Home rises from its shelf under the pointer (' + vt.toFixed(1) + ' px)'); }
  const lift = async (sel) => { const el = await p.$(sel); if (!el) return 'missing'; await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); const bb = await el.boundingBox(); await p.mouse.move(bb.x + Math.min(40, bb.width / 2), bb.y + Math.min(20, bb.height / 2));
    let t = '', was = null; for (let i = 0; i < 16; i++) { t = await p.$eval(sel, e => getComputedStyle(e).transform + ' | ' + (getComputedStyle(e).boxShadow.match(/rgba?\(/g) || []).length); if (t === was) break; was = t; await p.waitForTimeout(120); }
    await p.mouse.move(2, 2); await p.waitForTimeout(250); return t; };
  await p.evaluate(() => LV.go('search', { q: '100 dollars in euros' })); await p.waitForSelector('#fx-money', { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(500);
  const rest = await p.$eval('#fx-money', e => getComputedStyle(e).transform);
  const up = await lift('#fx-money');
  ok(rest === 'none' && /^matrix\(1, 0, 0, 1, 0, -2\) \| [4-9]/.test(up), 'a quick answer lies flat and rises 2 px over the deep shadow under the pointer (' + up + ')');
  await p.evaluate(() => LV.go('search', { q: 'lantern' })); await p.waitForSelector('section.panel', { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(500);
  ok(/^matrix\(1, 0, 0, 1, 0, -2\)/.test(await lift('section.panel')), 'so does the knowledge panel');
  ok(/^matrix\(1, 0, 0, 1, 0, -2\)/.test(await lift('section.elsewhere.card')), 'and the card of other engines');
  await p.evaluate(() => LV.set('motion', 'still')); await p.waitForTimeout(200);
  ok(/^none/.test(await lift('section.panel')), 'Motion Still keeps it in place');
  await p.evaluate(() => LV.set('motion', 'full')); await p.evaluate(() => LV.set('depth', 'flat')); await p.waitForTimeout(200);
  ok(/^none/.test(await lift('section.panel')), 'and so does Flat depth');
  await p.evaluate(() => LV.set('depth', 'raised'));

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
