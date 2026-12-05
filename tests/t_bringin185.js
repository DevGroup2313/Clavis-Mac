/* Clavis build 185: Bring in from another browser. Her words (29 November 2026): "I want to be able to export my data from Google,
   DuckDuckGo and other search engines and web browsers and add it to Clavis so that all of my data is in one place and I can continue
   working with no issues. I want my data to be safely stored and not be at risk of being stolen or lost inside of Clavis and its library."
   Checked here: a guest is asked for a sign-in first and nothing is written; a signed-in person brings in a Takeout .zip, a passwords file
   and a cards file; bookmarks reach the library on their folders' shelves, the reading list reaches For later, pages and searches reach
   History › Brought in, every record sealed in IndexedDB; nothing of the files leaves the page; passwords and cards are named and never
   taken in; looking through, finding and forgetting (what she changed stays); Clavis locking in the middle stops it at once, with nothing
   written in plain; French, Kreyòl, Night and a phone. Everyone and everything in it is invented (Mireille, her password, her links).
   Run: node tests/t_bringin185.js http://127.0.0.1:8177/clavis.html */
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
const PW = 'lantern-river-58';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }

/* ---- the invented files, written to a folder of their own ---- */
function crc32(b) { let crc = 0xFFFFFFFF; for (let n = 0; n < b.length; n++) { let c = (crc ^ b[n]) & 0xFF; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xFFFFFFFF) >>> 0; }
function zip(entries) {
  const parts = [], cent = []; let off = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8'), raw = Buffer.from(e.data), data = e.store ? raw : zlib.deflateRawSync(raw), crc = crc32(raw), m = e.store ? 0 : 8;
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x800, 6); lh.writeUInt16LE(m, 8); lh.writeUInt32LE(0, 10);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
    parts.push(lh, name, data);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x800, 8); ch.writeUInt16LE(m, 10); ch.writeUInt32LE(0, 12);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE(off, 42);
    cent.push(ch, name); off += 30 + name.length + data.length;
  }
  const cd = Buffer.concat(cent), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cd, end]);
}
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'clavis-bringin-'));
const at = (d) => Math.round(Date.parse(d) / 1000);
const BOOKMARKS = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
    <DT><H3 ADD_DATE="${at('2024-01-02')}" PERSONAL_TOOLBAR_FOLDER="true">Bookmarks bar</H3>
    <DL><p>
        <DT><A HREF="https://harbour.example/lanterns" ADD_DATE="${at('2024-02-03')}">The harbour &amp; its lanterns</A>
        <DT><H3 ADD_DATE="${at('2024-03-04')}">Research</H3>
        <DL><p>
            <DT><A HREF="https://doi.example/10.1000/xyz123" ADD_DATE="${at('2024-04-05')}">A paper &lt;b&gt;bold&lt;/b&gt;</A>
            <DT><A HREF="javascript:alert(1)" ADD_DATE="${at('2024-04-06')}">A bookmarklet</A>
            <DT><H3>Lanterns</H3>
            <DL><p>
                <DT><A HREF="https://storm-lantern.example/guide" ADD_DATE="${at('2024-05-06')}">Storm lantern guide</A>
            </DL><p>
        </DL><p>
    </DL><p>
</DL><p>
`;
const HISTORY = { 'Browser History': [
  { title: 'Lantern shop', url: 'https://lantern-shop.example/', time_usec: Date.parse('2024-11-28T09:00:00Z') * 1000, page_transition: 'LINK' },
  { title: 'Quiet harbour', url: 'https://harbour.example/quiet', time_usec: Date.parse('2024-11-29T10:00:00Z') * 1000, page_transition: 'LINK' },
  { title: 'A data page', url: 'data:text/html,hi', time_usec: Date.parse('2024-11-29T11:00:00Z') * 1000 }] };
const ACTIVITY = [
  { header: 'Search', title: 'Searched for storm lanterns', titleUrl: 'https://www.google.com/search?q=storm+lanterns', time: '2024-11-30T10:15:00.000Z', products: ['Search'] },
  { header: 'Search', title: 'Searched for lanternes', titleUrl: 'https://www.google.fr/search?q=lanternes', time: '2024-12-01T09:00:00.000Z', products: ['Search'] },
  { header: 'Search', title: 'Visited Example Lanterns', titleUrl: 'https://www.google.com/url?q=https://lanterns-visited.example/&usg=x', time: '2024-11-30T10:16:00.000Z', products: ['Search'] }];
const READING = `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<DL><p><DT><A HREF="https://reading.example/lighthouses" ADD_DATE="${at('2024-06-07')}">Lighthouses to read</A></DL><p>`;
fs.writeFileSync(path.join(DIR, 'takeout-20261205T120000Z-001.zip'), zip([
  { name: 'Takeout/archive_browser.html', data: '<html><body>Takeout</body></html>' },
  { name: 'Takeout/Chrome/Bookmarks.html', data: BOOKMARKS },
  { name: 'Takeout/Chrome/BrowserHistory.json', data: JSON.stringify(HISTORY) },
  { name: 'Takeout/Chrome/ReadingList.html', data: READING, store: true },
  { name: 'Takeout/Chrome/Autofill.json', data: JSON.stringify({ Autofill: [{ name: 'Mireille', street: '1 Lantern Lane' }] }) },
  { name: 'Takeout/My Activity/Search/MyActivity.json', data: JSON.stringify(ACTIVITY) },
  { name: 'Takeout/Google Photos/Harbour/IMG_0001.jpg', data: 'not really a photograph', store: true }]));
fs.writeFileSync(path.join(DIR, 'Passwords.csv'), 'name,url,username,password,note\nlanterns,https://lantern-shop.example/,mireille,' + PW + ',\n');
fs.writeFileSync(path.join(DIR, 'PaymentCards.json'), JSON.stringify({ metadata: { browser_name: 'Safari', data_type: 'payment_cards', schema_version: 1 }, payment_cards: [{ card_number: '4111111111111111', card_name: 'Mireille' }] }));
const big = { 'Browser History': [] };
for (let i = 0; i < 60000; i++) big['Browser History'].push({ title: 'Page ' + i, url: 'https://many.example/p/' + i, time_usec: (Date.parse('2024-01-01T00:00:00Z') + i * 60000) * 1000 });
fs.writeFileSync(path.join(DIR, 'BrowserHistory.json'), JSON.stringify(big));
const F = (n) => path.join(DIR, n);
const SECRETS = [PW, '4111111111111111', '1 Lantern Lane'];
const LINKS = ['harbour.example', 'doi.example', 'storm-lantern.example', 'lantern-shop.example', 'reading.example', 'storm lanterns', 'storm+lanterns', 'lanternes'];

(async () => {
  const b = await chromium.launch();
  const fresh = async (o) => {
    o = o || {};
    const ctx = await b.newContext({ viewport: o.viewport || { width: 1280, height: 900 }, timezoneId: 'Europe/London', locale: 'en-GB' });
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
  const idb = (p, store) => p.evaluate(st => new Promise(res => { const r = indexedDB.open('clavis'); r.onsuccess = () => { try { const t = r.result.transaction(st, 'readonly').objectStore(st).getAll(); t.onsuccess = () => res(t.result); t.onerror = () => res([]); } catch (e) { res([]); } }; r.onerror = () => res([]); }), store);
  const txt = (p, s) => p.$eval(s, e => e.textContent.replace(/\s+/g, ' ').trim()).catch(() => '');
  /* the records of what was brought in, as the app reads them (their names are hidden in the keep itself) */
  const parts = (p) => p.evaluate(() => LV.db.all('meta').then(l => l.filter(r => r && /^bi:/.test(r.id)).length));

  /* ---- 1. a guest is asked for a sign-in first ---- */
  console.log('• a guest');
  let { ctx, p, errs, sent, open } = await fresh({ hash: '#/history' });
  ok(await p.isVisible('#hist-bring-key'), 'History has Bring in from another browser…');
  await p.click('#hist-bring-key'); await p.waitForSelector('.bi-sheet');
  ok(await txt(p, '.bi-sheet #sheet-title') === 'Bring in from another browser', 'it opens the sheet: ' + await txt(p, '.bi-sheet #sheet-title'));
  ok(await p.isVisible('#bi-signin') && /only inside a sign-in/.test(await txt(p, '.bi-gate')) && await txt(p, '#bi-signin') === 'Protect Clavis', 'a guest is told that bringing in needs a sign-in, so that all of it is sealed, with Protect Clavis');
  ok(!(await p.$('#bi-drop')), 'and is offered no way to choose files');
  await p.click('#bi-signin'); await p.waitForSelector('#st-protect');
  ok(await p.evaluate(() => LV.status.part()) === 'protect', 'Protect Clavis opens the Status panel on Protection');
  await p.evaluate(() => LV.ui.closeSheet());
  await open('#/settings?room=data&sec=move'); await p.waitForSelector('#sp-card-bring');
  ok(await p.evaluate(() => { const c = document.getElementById('sp-card-bring'); return c.classList.contains('wide') && !!c.querySelector('.sp-row[data-ico="📥"]'); }), 'Settings › Your data › Back up and move has a card for it, the full width');
  await p.click('#set-bring'); await p.waitForSelector('.bi-sheet #bi-signin');
  ok(true, 'its key opens the same sheet');
  await p.evaluate(() => LV.ui.closeSheet());
  /* the Display and settings panel, from Home (drawing a page closes any panel, so it is opened once Home is drawn) */
  await open('#/'); await p.waitForFunction(() => LV.route().path === 'home' && !document.getElementById('settings-page'));
  await p.evaluate(() => LV.ui.settings('data')); await p.waitForSelector('.sheet #set-bring');
  await p.click('.sheet #set-bring'); await p.waitForSelector('.bi-sheet #bi-signin');
  ok(true, 'the Display and settings panel has it too, in Your data, and its key opens the same sheet');
  await p.evaluate(() => LV.ui.closeSheet());
  ok((await idb(p, 'meta')).every(r => !/^bi:/.test(r.id)), 'nothing was written');
  await ctx.close();

  /* ---- 2. French and Kreyòl ---- */
  for (const [lang, title, key] of [['fr', 'Importer depuis un autre navigateur', 'Protéger Clavis'], ['ht', 'Pote soti nan yon lòt navigatè', 'Pwoteje Clavis']]) {
    ({ ctx, p, errs } = await fresh({ settings: { lang } }));
    await p.evaluate(() => LV.bring.open()); await p.waitForSelector('.bi-sheet');
    ok(await txt(p, '.bi-sheet #sheet-title') === title && await txt(p, '#bi-signin') === key, lang + ': ' + title + ', ' + key);
    ok(errs.length === 0, lang + ': no error' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
    await ctx.close();
  }

  /* ---- 3. Mireille signs in, then brings in her files ---- */
  console.log('• signed in');
  ({ ctx, p, errs, sent, open } = await fresh());
  await p.evaluate(() => LV.status.open('protect')); await p.waitForSelector('#st-protect');
  await p.click('#st-protect'); await p.waitForSelector('#cvlSet');
  await p.fill('#cvlName', 'Mireille'); await p.fill('#cvlP1', PW); await p.fill('#cvlP2', PW); await p.click('#cvlSet button[type=submit]');
  await p.waitForSelector('#cvlWords', { timeout: 120000 });
  const words = await p.$$eval('#cvlWords span', l => l.map(e => e.textContent));
  await p.click('#cvlWrote'); await p.waitForSelector('#cvlCf');
  const asked = (await p.$eval('#cvlCf', e => e.getAttribute('data-asked'))).split(',').map(Number);
  await p.fill('#cvlW1', words[asked[0]]); await p.fill('#cvlW2', words[asked[1]]); await p.click('#cvlCf button[type=submit]');
  await p.waitForFunction(() => { const d = document.getElementById('cvLockDoor'); return d && d.hidden && __cvLock.state().on; }, null, { timeout: 120000 });
  await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(300);
  const sentBefore = sent.length;
  ok(await parts(p) === 0, 'signed in, nothing brought in yet');
  await p.evaluate(() => LV.bring.open()); await p.waitForSelector('#bi-drop');
  ok(await p.$$eval('.bi-from .key', l => l.map(k => k.getAttribute('data-src')).join(',')) === 'google,chrome,safari,firefox,edge,ddg,other', 'signed in: seven ways out, Google first');
  await p.click('.bi-from .key[data-src="google"]');
  ok(await p.$$eval('.bi-steps li', l => l.length) === 4 && /takeout\.google\.com/.test(await txt(p, '.bi-steps')) && await p.$eval('.bi-from .key[data-src="google"]', k => k.getAttribute('aria-pressed')) === 'true', 'Google shows its four steps, from takeout.google.com');
  await p.click('.bi-from .key[data-src="ddg"]');
  ok(/keeps no history of your searches/.test(await txt(p, '.bi-steps')), 'DuckDuckGo says plainly that its search keeps no history to bring');
  await p.click('.bi-from .key[data-src="google"]');
  await p.setInputFiles('#bi-file', [F('takeout-20261205T120000Z-001.zip'), F('Passwords.csv'), F('PaymentCards.json')]);
  await p.waitForSelector('.bi-files', { timeout: 30000 });
  const files = await p.$$eval('.bi-files li', l => l.map(e => e.getAttribute('data-what') + (e.classList.contains('bi-warn') ? '!' : '')));
  ok(files.includes('passwords!') && files.includes('cards!'), 'the passwords and the cards are named, in garnet: ' + files.join(','));
  ok(/never taken in\. This file is not sealed: delete it/.test(await txt(p, '.bi-files li[data-what="passwords"]')), 'with the reason to delete that file');
  ok(files.includes('autofill') && files.includes('index'), 'Autofill and Takeout\'s index are named and passed over');
  ok(await txt(p, '.bi-files li[data-what="rest"]') === '1 other file · nothing Clavis takes in', 'a file with nothing to bring (a photograph) is counted on one line, not listed: ' + await txt(p, '.bi-files li[data-what="rest"]'));
  const take = await p.$$eval('.bi-take .bi-row', l => l.map(e => e.textContent.replace(/\s+/g, ' ').trim()));
  ok(take.join(' | ') === '3 bookmarks into your library | 1 page to read into For later | 3 pages visited into History | 2 searches into History', 'what it found, each ticked: ' + take.join(' | '));
  ok(await txt(p, '.bi-left') === 'Left aside: 2 links that are not web addresses.', 'and what it left aside (a bookmarklet, a data: page): ' + await txt(p, '.bi-left'));
  ok(sent.slice(sentBefore).every(s => !LINKS.some(w => s.includes(w)) && !SECRETS.some(w => s.includes(w))), 'reading the files sent nothing of them anywhere');
  await p.click('#bi-go'); await p.waitForSelector('#bi-done', { timeout: 60000 });
  ok(await txt(p, '#bi-done') === 'Brought in and sealed: 3 bookmarks, 1 page for later, 3 pages visited, 2 searches.', 'kept: ' + await txt(p, '#bi-done'));
  ok(/still on this device, and they are not sealed\. Delete them/.test(await txt(p, '#bi-delete')) && await p.isVisible('#bi-backup'), 'it says the exported files are not sealed and should be deleted, and offers a sealed backup');

  /* where each thing went */
  const lib = await p.evaluate(() => LV.lib.items.filter(i => i.from && i.from.imp).map(i => ({ id: i.id, shelf: i.shelf, title: i.title, text: i.text })));
  const byId = Object.fromEntries(lib.map(i => [i.id, i]));
  ok(lib.length === 3, 'three links in the library');
  ok(byId['u:https://doi.example/10.1000/xyz123'] && byId['u:https://doi.example/10.1000/xyz123'].shelf === 'Research' && byId['u:https://doi.example/10.1000/xyz123'].title === 'A paper <b>bold</b>', 'on the shelf of their top folder (Research), a title kept as she wrote it');
  ok(byId['u:https://storm-lantern.example/guide'] && byId['u:https://storm-lantern.example/guide'].shelf === 'Research' && byId['u:https://storm-lantern.example/guide'].text === 'Research › Lanterns', 'a deeper folder keeps its whole path with the link');
  ok(byId['u:https://harbour.example/lanterns'] && byId['u:https://harbour.example/lanterns'].shelf === '', 'a link on the bar itself has no shelf: the bar is the browser\'s, not a folder of hers');
  ok(await p.evaluate(() => LV.later.list.some(l => l.url === 'https://reading.example/lighthouses')), 'the reading list is in For later');
  await open('#/library'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.body.textContent.includes('A paper <b>bold</b>') && ![...document.querySelectorAll('b')].some(b => b.textContent === 'bold')), 'the library shows the title as letters, never as markup');

  /* sealed: every record, in the keep itself */
  const raw = { meta: await idb(p, 'meta'), items: await idb(p, 'items'), later: await idb(p, 'later') };
  ok(await parts(p) === 3 && Object.values(raw).every(l => l.every(r => r && r.__cv && !/^(bi:|u:)/.test(r.id))), 'every record brought in is sealed, its name hidden too (the index and two parts in meta; ' + raw.items.length + ' items, ' + raw.later.length + ' for later)');
  const rawText = JSON.stringify(raw) + await p.evaluate(() => JSON.stringify(localStorage));
  ok(!LINKS.some(w => rawText.includes(w)), 'no link and no search can be read in what this device keeps');
  ok(!SECRETS.some(w => rawText.includes(w)), 'and no password, card number or address is anywhere in it');

  /* History › Brought in */
  await open('#/history'); await p.waitForSelector('#hist-bring .bi-card');
  ok(await txt(p, '#hist-bring .bi-card .bi-ch b') === 'From Google and Chrome', 'History › Brought in: ' + await txt(p, '#hist-bring .bi-card .bi-ch b'));
  ok(/3 pages visited · 2 searches · 3 bookmarks · 1 page for later/.test(await txt(p, '#hist-bring .bi-card')), 'with what it brought');
  ok(/Clear all history leaves them/.test(await txt(p, '#hist-bring')), 'and says it is kept apart from the history Clavis writes');
  await p.click('#hist-bring [data-look]'); await p.waitForSelector('.bi-look .bi-list li');
  ok(await p.$$eval('.bi-look .bi-list li', l => l.length) === 3 && /1–3 of 3/.test(await txt(p, '.bi-look p.small')), 'Look through: the three pages, newest first: ' + await txt(p, '.bi-look p.small'));
  ok(await p.$$eval('.bi-look .bi-list li a', l => l[0].getAttribute('href')) === 'https://lanterns-visited.example/', 'the newest is the page reached from a Google result, kept as the page itself');
  ok(await p.$eval('.bi-look [role="tab"][aria-pressed="true"]', e => { const m = getComputedStyle(e).color.match(/\d+/g).map(Number); return (m[0] + m[1] + m[2]) / 3 < 140; }),
    'by Day the chosen tab takes the day\'s tint with dark letters, never the dark key: ' + await p.$eval('.bi-look [role="tab"][aria-pressed="true"]', e => getComputedStyle(e).color));
  await p.fill('#bi-find', 'quiet'); await p.waitForFunction(() => document.querySelectorAll('.bi-look .bi-list li').length === 1);
  ok(/Quiet harbour/.test(await txt(p, '.bi-look .bi-list')), 'Find finds a page by its words');
  await p.fill('#bi-find', '');
  await p.click('.bi-look [role="tab"][data-k="s"]'); await p.waitForFunction(() => document.querySelectorAll('.bi-look .bi-list li.q').length === 2);
  ok(await p.$$eval('.bi-look .bi-list li.q a', l => l.map(a => a.getAttribute('href')).join(' ')).then(s => /q=lanternes/.test(s) && /q=storm\+lanterns/.test(s)), 'Searches: each searches again in Clavis');
  await p.evaluate(() => LV.ui.closeSheet());

  /* ---- 4. Night and a phone ---- */
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(200);
  await p.evaluate(() => LV.bring.open()); await p.waitForSelector('#bi-drop');
  await p.setInputFiles('#bi-file', [F('Passwords.csv')]); await p.waitForSelector('.bi-files li.bi-warn');
  ok(await p.$eval('.bi-files li.bi-warn', e => getComputedStyle(e).color) === 'rgb(224, 138, 156)', 'by Night the warning keeps its garnet, lightened for the night');
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(250);
  ok(await p.evaluate(() => { const s = document.querySelector('.bi-sheet'); return s.scrollWidth <= s.clientWidth + 1 && [...s.querySelectorAll('.bi-files li')].every(li => li.getBoundingClientRect().right <= innerWidth + 1); }), 'on a phone nothing runs off the side');
  await p.evaluate(() => LV.ui.closeSheet()); await p.setViewportSize({ width: 1280, height: 900 });
  await p.evaluate(() => LV.set('dress', 'day'));

  /* ---- 5. forgetting it: what she changed stays ---- */
  await p.evaluate(() => LV.lib.update('u:https://harbour.example/lanterns', { shelf: 'Kept' }));
  await open('#/history'); await p.waitForSelector('#hist-bring [data-forget]');
  await p.click('#hist-bring [data-forget]');
  ok(/Forget all it brought\? Press again/.test(await txt(p, '#hist-bring [data-forget]')), 'Forget it asks to be pressed again');
  await p.click('#hist-bring [data-forget]'); await p.waitForFunction(() => !document.querySelector('#hist-bring .bi-card'), null, { timeout: 30000 });
  const left = await p.evaluate(() => LV.lib.items.filter(i => i.from && i.from.imp).map(i => i.id + ':' + i.shelf));
  ok(left.join(',') === 'u:https://harbour.example/lanterns:Kept', 'forgotten: the links as they came are gone; the one she moved to a shelf of hers stays: ' + left.join(','));
  ok(await p.evaluate(() => !LV.later.list.some(l => l.from && l.from.imp)), 'For later is as it was');
  ok(await parts(p) === 0, 'and its sealed parts and its line in the index are gone from the keep');

  /* ---- 5b. a link that is not a web address, written into the keep by other means, is never drawn as a link ---- */
  await p.evaluate(() => { const imp = 'bi_trap', now = Date.now();
    return LV.db.put('meta', { id: 'bi:' + imp + ':v:0', imp, list: [[now, 'javascript:alert(1)', 'A trap', 1], [now - 1000, 'https://fine.example/', 'Fine', 1]] })
      .then(() => LV.db.put('meta', { id: 'bi:index', at: now, list: [{ imp, at: now, from: 'chrome', done: true, files: [], n: { bookmarks: 0, had: 0, later: 0, visits: 2, searches: 0 }, parts: { v: 1, s: 0 } }] })); });
  await open('#/history'); await p.waitForSelector('#hist-bring [data-look]');
  await p.click('#hist-bring [data-look]'); await p.waitForSelector('.bi-look .bi-list li');
  ok(await p.evaluate(() => { const a = [...document.querySelectorAll('.bi-look .bi-list a')].map(x => x.getAttribute('href')); return a.length === 1 && a[0] === 'https://fine.example/' && /A trap/.test(document.querySelector('.bi-look .bi-list').textContent); }),
    'a javascript: address in a part is shown as words only, never as a link; a web address stays a link');
  await p.evaluate(() => LV.ui.closeSheet());
  await p.click('#hist-bring [data-forget]'); await p.click('#hist-bring [data-forget]');
  await p.waitForFunction(() => !document.querySelector('#hist-bring .bi-card'), null, { timeout: 30000 });
  ok(await parts(p) === 0, 'and it is forgotten too');

  /* ---- 6. Clavis locks in the middle ---- */
  console.log('• locked in the middle');
  await p.evaluate(() => LV.bring.open()); await p.waitForSelector('#bi-drop');
  await p.setInputFiles('#bi-file', [F('BrowserHistory.json')]); await p.waitForSelector('#bi-go', { timeout: 60000 });
  ok(/60,000 pages visited/.test(await txt(p, '.bi-take')), 'a long history: 60,000 pages');
  await p.evaluate(() => { const put = LV.db.put; let n = 0; LV.db.put = function (st, v) { if (st === 'meta' && v && /^bi:.*:v:/.test(v.id) && ++n === 3) setTimeout(() => __cvLock.lockNow(), 0); return put.apply(this, arguments); }; });
  await p.click('#bi-go');
  await p.waitForSelector('#cvLockDoor:not([hidden])', { timeout: 60000 });
  await p.fill('#cvlPw', PW); await p.click('#cvlSign button[type=submit]');
  await p.waitForFunction(() => { const d = document.getElementById('cvLockDoor'); return d && d.hidden && __cvLock.state().on && window.__cvReady === true; }, null, { timeout: 120000 });
  const meta2 = await idb(p, 'meta');
  ok(meta2.every(r => r && r.__cv && !/^bi:/.test(r.id)), 'nothing was written in plain, before or after the lock (' + meta2.length + ' records)');
  await open('#/history');
  /* History may be drawn twice as the sign-in settles (its card goes for a moment and comes back), so the card is read once it shows whole */
  await p.waitForFunction(() => { const c = document.querySelector('#hist-bring .bi-card'); return c && /pages visited/.test(c.textContent) && c.querySelector('[data-forget]'); }, null, { timeout: 30000 });
  await p.waitForTimeout(400);
  await p.waitForFunction(() => { const c = document.querySelector('#hist-bring .bi-card'); return c && /pages visited/.test(c.textContent); }, null, { timeout: 30000 });
  const stopped = await txt(p, '#hist-bring .bi-card');
  /* the count is read from its own line: the card's whole text runs the date into it (…2026 then 2,000) */
  const nKept = +((/([\d,]+) pages visited/.exec(await txt(p, '#hist-bring .bi-card > p.small:not(.bi-warn)')) || [])[1] || '0').replace(/,/g, '');
  ok(/Stopped before the end; what is here is sealed\./.test(stopped) && nKept > 0 && nKept < 60000, 'History says it stopped before the end, with what was kept: ' + nKept + ' of 60,000');
  await p.click('#hist-bring [data-forget]'); await p.click('#hist-bring [data-forget]');
  await p.waitForFunction(() => !document.querySelector('#hist-bring .bi-card'), null, { timeout: 30000 });
  ok(await parts(p) === 0, 'and it can be forgotten whole, the part cut short included');
  ok(errs.length === 0, 'no error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();

  await b.close();
  fs.rmSync(DIR, { recursive: true, force: true });
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); try { fs.rmSync(DIR, { recursive: true, force: true }); } catch (x) {} process.exit(2); });
