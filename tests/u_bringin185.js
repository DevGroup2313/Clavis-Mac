/* Clavis build 185: the reader of other browsers' and Google's export files (src/bringin_read.js), checked in Node on invented
   files that tests/bringin185_files.py writes into a folder of their own. Not one of the page's tests (it is not named t_*).
   Run: node tests/u_bringin185.js   (or: node tests/u_bringin185.js <reader.js> <folder of files already made>) */
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
let [, , readerPath, fx] = process.argv;
readerPath = readerPath || path.join(__dirname, '..', 'src', 'bringin_read.js');
let made = null;
if (!fx) { made = fx = fs.mkdtempSync(path.join(os.tmpdir(), 'clavis-bringin-fx-')); cp.execFileSync('python3', ['-I', path.join(__dirname, 'bringin185_files.py'), fx], { stdio: 'ignore' }); }
require(path.resolve(readerPath));
const R = globalThis.__cvBringRead;
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const file = (name, as) => new File([fs.readFileSync(path.join(fx, name))], as || name);
const one = async (names) => R.read(names.map(n => Array.isArray(n) ? file(n[0], n[1]) : file(n)), '');

(async () => {
  /* 1. Chrome's bookmarks (.html) */
  let o = await one(['chrome_bookmarks.html']);
  const urls = o.bookmarks.map(b => b.url);
  ok(o.bookmarks.length === 4, 'Chrome bookmarks: four web links kept (' + urls.join(' ') + ')');
  ok(!urls.some(u => /^javascript:|^file:/.test(u)), 'a bookmarklet and a file link are left out');
  ok(o.left.notweb === 2, 'and counted as not web addresses (' + o.left.notweb + ')');
  ok(urls.includes('https://example.net/private') && !urls.some(u => /mireille|secret/.test(u)), 'a name and password written into a link are taken out of it');
  ok(o.left.dup === 1 && urls.filter(u => u === 'https://www.example.org/harbour').length === 1, 'the same link twice is kept once');
  const harbour = o.bookmarks.find(b => b.url === 'https://www.example.org/harbour');
  ok(harbour.title === 'The harbour & its lanterns' && harbour.folder === '', 'its title is plain text, and the bar itself is not a folder of hers');
  ok(harbour.at === 1700000200000, 'its date is kept (' + harbour.at + ')');
  const paper = o.bookmarks.find(b => /doi/.test(b.url));
  ok(paper.folder === 'Research' && paper.title === 'A paper <b>bold</b>', 'a folder inside the bar is kept as hers, and a title written with angle brackets keeps them as letters (it is only ever shown as text): ' + paper.title);
  const lant = o.bookmarks.find(b => /titled/.test(b.url));
  ok(lant.title === 'x()Lanterns at dusk' || lant.title === 'Lanterns at dusk' || /Lanterns at dusk/.test(lant.title), 'a script in a title is never kept as one: ' + JSON.stringify(lant.title));
  ok(!/<|>/.test(lant.title), 'markup in the file itself leaves no tag in the title');

  /* 2. Safari's bookmarks with its Reading List */
  o = await one(['safari_bookmarks.html']);
  ok(o.bookmarks.length === 1 && o.bookmarks[0].folder === 'Favourites', 'Safari: the bookmark in Favourites');
  ok(o.later.length === 1 && o.later[0].url === 'https://example.org/to-read', 'its Reading List goes to Later');

  /* 3. Chrome's own Bookmarks file */
  o = await one(['chrome_profile_Bookmarks.json']);
  ok(o.bookmarks.length === 2 && o.left.notweb === 1, 'Chrome\'s own file: two links, chrome://settings left out');
  const nested = o.bookmarks.find(b => /nested/.test(b.url));
  ok(nested.folder === 'Folder A', 'the roots are not folders of hers; Folder A is: ' + JSON.stringify(nested.folder));
  ok(new Date(o.bookmarks[0].at).toISOString().slice(0, 4) === '2024', 'its dates count from 1601 and are read right: ' + new Date(o.bookmarks[0].at).toISOString());

  /* 4. Firefox's backup */
  o = await one(['firefox-bookmarks-2026-12-05.json']);
  ok(o.bookmarks.length === 2 && o.bookmarks.every(b => b.folder === ''), 'Firefox: two links; the menu and the toolbar are not folders of hers; place: queries left out');
  ok(o.bookmarks.some(b => b.url === 'https://www.mozilla.org/' && new Date(b.at).getUTCFullYear() === 2023), 'its microsecond dates are read right');

  /* 5. Takeout's Chrome history */
  o = await one(['BrowserHistory.json']);
  ok(o.visits.length === 2, 'Takeout history: two visits kept (' + o.visits.map(v => v.url).join(' ') + ')');
  ok(o.left.notweb === 1 && o.left.notime === 1 && o.left.dup === 1, 'a data: page, a visit with no time and a repeat are left aside: ' + JSON.stringify(o.left));
  ok(o.visits[0].at > o.visits[1].at, 'newest first');
  ok(o.from === 'chrome', 'it is known as Chrome\'s');

  /* 6. Safari's history */
  o = await one(['History.json']);
  ok(o.visits.length === 2 && o.visits.some(v => v.n === 3), 'Safari history: two visits, one visited three times');
  ok(o.from === 'safari', 'known as Safari\'s');

  /* 7. payment cards: recognised, never read */
  o = await one(['PaymentCards.json']);
  ok(o.files[0].what === 'cards' && !JSON.stringify(o).includes('4111'), 'payment cards are recognised from the first lines and nothing of them is kept');

  /* 8. My Activity, JSON */
  o = await one(['MyActivity.json']);
  ok(o.searches.length === 2 && o.searches.map(s => s.q).sort().join('|') === 'lanternes|storm lanterns', 'My Activity: the two Google searches, with their words');
  ok(o.visits.length === 1 && o.visits[0].url === 'https://example.com/', 'a result visited from Google is a visit to the page itself');
  ok(!o.searches.some(s => s.q === 'bad'), 'a search on a site that is not Google is not taken for one');
  ok(o.left.other === 2, 'YouTube and the other site are left aside (' + o.left.other + ')');

  /* 9. My Activity, HTML */
  o = await one(['MyActivity.html']);
  ok(o.searches.length === 1 && o.searches[0].q === 'quiet harbour', 'My Activity in HTML: the search with a time that can be read');
  ok(o.left.notime === 1, 'the one with no time is left aside');

  /* 10. passwords: only the first line looked at */
  const big = 'name,url,username,password,note\n' + 'x,https://example.com/,u,p,\n'.repeat(40000);
  o = await R.read([new File([big], 'Passwords.csv')], '');
  ok(o.files[0].what === 'passwords' && o.bookmarks.length + o.visits.length === 0, 'a passwords file is known for what it is, and nothing is taken from it');
  o = await R.read([new File(['url,username,password,httpRealm\n'], 'logins.csv')], '');
  ok(o.files[0].what === 'passwords', 'Firefox\'s logins.csv too');
  let seen = 0; const orig = R.readOne; R.readOne = function (n, u8, out, h) { if (/\.csv$/i.test(n)) seen = Math.max(seen, u8.length); return orig.apply(this, arguments); };
  await R.read([new File([big], 'Passwords.csv')], ''); R.readOne = orig;
  ok(seen > 0 && seen <= 1024, 'only its first kilobyte is ever read (' + seen + ' bytes of ' + big.length + ')');

  /* 11. Chrome's reading list from Takeout, and Takeout's index page */
  o = await one(['ReadingList.html', 'archive_browser.html']);
  ok(o.later.length === 1 && o.bookmarks.length === 0, 'Takeout\'s reading list goes to Later');
  ok(o.files.some(f => f.what === 'index'), 'Takeout\'s index page is known and passed over');

  /* 12. Takeout's .zip, deflated */
  o = await one(['takeout-20261205T000000Z-001.zip']);
  ok(o.bookmarks.length === 4 && o.visits.length === 3 && o.searches.length === 2 && o.later.length === 1, 'Takeout .zip: bookmarks, visits (two and one from Google), searches and the reading list: ' + [o.bookmarks.length, o.visits.length, o.searches.length, o.later.length].join(','));
  ok(o.files.some(f => /Autofill/.test(f.name) && f.what === 'autofill'), 'Autofill is known by its name and never read');
  ok(o.files.some(f => /photo\.jpg/.test(f.name) && f.what === 'other'), 'a photograph in the .zip is passed over');
  ok(/chrome/.test(o.from) && /google/.test(o.from), 'known as Chrome\'s and Google\'s: ' + o.from);

  /* 13. Safari's .zip: stored, one file in Zip64 */
  o = await one(['Safari Export.zip']);
  ok(o.bookmarks.length === 1 && o.later.length === 1 && o.visits.length === 2, 'Safari .zip: bookmarks, Reading List and history, one of them in Zip64');
  ok(o.files.some(f => f.what === 'cards') && o.files.some(f => f.what === 'passwords'), 'its cards and passwords are named, and nothing taken from them');
  ok(!JSON.stringify(o).includes('lantern-river-58') && !JSON.stringify(o).includes('4111'), 'no password and no card number is anywhere in what was read');

  /* 14. a hand-made Zip64 */
  o = await one(['zip64-takeout.zip']);
  ok(o.visits.length + o.bookmarks.length > 0, 'a Zip64 .zip with its 64-bit index is read: ' + [o.bookmarks.length, o.visits.length].join(','));

  /* 15. a .zip that swells and lies about its size */
  const was = R._.limit(1024 * 1024);
  o = await one(['swell.zip']);
  R._.limit(was);
  ok(o.files.some(f => f.what === 'toolarge') && o.visits.length === 0, 'a file that swells past the limit is stopped as it unpacks, even when the index lies about its size: ' + JSON.stringify(o.files));

  /* 15b. build 186: what goes past the most Clavis takes in at once is counted ("Left aside"), never dropped without a word */
  const caps = R._.CAP, keepCaps = Object.assign({}, caps);
  caps.bookmarks = 2;
  o = await one(['chrome_bookmarks.html']);
  Object.assign(caps, keepCaps);
  ok(o.bookmarks.length === 2 && o.left.over === 2, 'bookmarks past the cap are counted, not dropped without a word: ' + o.bookmarks.length + ' kept, ' + o.left.over + ' counted');
  const every = await one(['BrowserHistory.json']);
  caps.visits = 1;
  o = await one(['BrowserHistory.json']);
  Object.assign(caps, keepCaps);
  const newest = Math.max.apply(null, every.visits.map(x => x.at));
  ok(every.visits.length > 1 && every.left.over === 0 && o.visits.length === 1 && o.visits[0].at === newest && o.left.over === every.visits.length - 1,
    'visits past the cap: the newest is kept and the rest are counted (' + o.left.over + ' of ' + every.visits.length + ')');

  /* 16. not a .zip, not a known file */
  o = await R.read([new File(['hello'], 'notes.zip'), new File(['plain words'], 'notes.txt'), new File(['{not json'], 'x.json')], '');
  ok(o.files.map(f => f.what).join(',') === 'notzip,other,broken', 'a broken .zip, a text and broken JSON are each named: ' + o.files.map(f => f.what).join(','));

  /* 17. the helpers */
  const L = R._.link;
  ok(L('JAVASCRIPT:alert(1)') === null && L('data:text/html,x') === null && L('https://a.example/' + 'x'.repeat(2100)) === null, 'links: only http and https, at most 2,048 letters');
  ok(L('https://a.example/&amp;b') === 'https://a.example/&b', 'an entity in a link is read as its letter');
  ok(R._.epoch(1700000000) === 1700000000000 && R._.epoch(1700000000000) === 1700000000000 && R._.epoch(1700000000000000) === 1700000000000, 'seconds, milliseconds and microseconds are each read right');
  ok(R._.epoch(5) === null && R._.epoch(Date.now() * 1000 + 864e8 * 1000) === null, 'a time before the web or far ahead is no time');
  ok(R._.title('‮evil‬ text') === 'evil text', 'direction marks are taken out of a title');
  ok(R._.googleQ('https://www.google.co.uk/search?q=a+b') === 'a b' && R._.googleQ('https://google.evil.example/search?q=x') === null, 'only Google\'s own sites count as Google searches');

  if (made) fs.rmSync(made, { recursive: true, force: true });
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
