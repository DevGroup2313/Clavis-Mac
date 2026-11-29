/* Clavis build 151: pages follow Clavis's Day and Night both ways. Her words (29 November 2026): "the app still ignores the Day/Night
   settings", with Carpe Diem's demo showing its own Night inside Clavis by Day. The script the app gives every page in a tab
   (platforms/desktop/app.py, DARK_JS) is read from the app itself and run here on pages of each kind, with the computer light and dark:
   by Night ("dark") a light page is darkened with care; by Day ("light") a page that stays dark is lightened with care; a page with its
   own look for the hour is left as its site made it; pictures keep their true colours; "" takes Clavis's sheet off.
   node tests/t_pages151.js */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'platforms', 'desktop', 'app.py'), 'utf8');
const m = /DARK_JS = r"""([\s\S]*?)"""/.exec(src);
if (!m) { console.log('FAIL the script was not found in app.py'); process.exit(1); }
const DARK = m[1].trim();
const run = (mode) => DARK.replace('__MODE__', JSON.stringify(mode));
let pass = 0, fail = 0;
function ok(c, msg) { if (c) { pass++; console.log('  ok  ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }
const PAGES = {
  ownBoth: '<html><head><style>html{color-scheme:light dark;background:light-dark(#eee,#222)}</style></head><body><p>A site with a look for each hour</p></body></html>',
  white: '<html><head><style>body{background:#fff;color:#111}</style></head><body><p>A light page</p><img id="pic" width="20" height="20" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=="></body></html>',
  darkChoice: '<html><head><style>body{background:#0f1520;color:#e8eef6}</style></head><body><p>A site set to its own Night</p></body></html>',
  middle: '<html><head><style>body{background:#7a7a7a;color:#000}</style></head><body><p>A grey page</p></body></html>' };
(async () => {
  const b = await chromium.launch();
  const look = async (scheme, page, mode, wait) => { const p = await b.newPage({ colorScheme: scheme }); await p.setContent(PAGES[page]);
    await p.evaluate(run(mode)); await p.waitForTimeout(wait || 400);
    const r = await p.evaluate(() => { const s = document.getElementById('__clavis_dark'), pic = document.getElementById('pic');
      return { on: s ? s.getAttribute('data-on') : '', filter: getComputedStyle(document.documentElement).filter, pic: pic ? getComputedStyle(pic).filter : '' }; });
    await p.close(); return r; };
  console.log('1. by Night (Clavis tells the page "dark")');
  let r = await look('dark', 'ownBoth', 'dark'); ok(r.on === '0' && r.filter === 'none', 'a site with its own dark look shows it, untouched (' + r.on + ')');
  r = await look('dark', 'white', 'dark'); ok(r.on === '1' && /invert/.test(r.filter) && /invert/.test(r.pic), 'a light page is darkened, its pictures turned back to their true colours');
  r = await look('dark', 'darkChoice', 'dark'); ok(r.on === '0', 'a page already dark is left as it is');
  console.log('2. by Day (Clavis tells the page "light")');
  r = await look('light', 'darkChoice', 'light'); ok(r.on === 'L' && /invert/.test(r.filter), 'a page that stays dark (its site\'s own Night) is lightened with care (' + r.on + ')');
  r = await look('light', 'white', 'light'); ok(r.on === '0' && r.filter === 'none', 'a light page is left as its site made it');
  r = await look('light', 'ownBoth', 'light'); ok(r.on === '0' && r.filter === 'none', 'a site with a look for each hour shows its Day look, untouched');
  r = await look('light', 'middle', 'light'); ok(r.on === '0', 'a grey page, neither light nor dark, is never turned over');
  console.log('3. changes of hour and of setting');
  const p = await b.newPage({ colorScheme: 'light' }); await p.setContent(PAGES.darkChoice);
  await p.evaluate(run('light')); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.getElementById('__clavis_dark').getAttribute('data-on')) === 'L', 'lightened by Day');
  await p.evaluate(run('dark')); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.getElementById('__clavis_dark').getAttribute('data-on')) === '0', 'Night falls: the page is measured as its site made it, dark already, and left');
  await p.evaluate(run('')); await p.waitForTimeout(100);
  ok(await p.evaluate(() => !document.getElementById('__clavis_dark') && getComputedStyle(document.documentElement).filter === 'none'), '"As they are": Clavis\'s sheet is taken off');
  await p.close(); await b.close();
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
