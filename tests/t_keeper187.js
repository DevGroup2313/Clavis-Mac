/* Build 187: the way the Windows app clears a keeper (a service worker) at its own address, proved in Chromium, the engine of
   Windows's web view (WebView2):  node tests/t_keeper187.js
   1. a page at a local address leaves a keeper there, and marks in its stored data and database (standing for the library);
   2. the keeper answers for the address's pages before their server is asked (the danger);
   3. the DevTools method the app calls, Storage.clearDataForOrigin with "service_workers,cache_storage", for that address alone;
   4. the address's pages come from their server again, no keeper is kept there, the marks are kept, and another address's keeper
      is left as it was.
   No page of Clavis's is needed: the test serves its own. Invented content only. */
const { chromium } = require('playwright');
const http = require('http');
let pass = 0, fail = 0;
const ok = (c, w) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + w); };

const PAGE = `<!doctype html><meta charset="utf-8"><title>real</title><body>Ana's lantern page<script>
try{localStorage.setItem('cv_test_keeper','kept');}catch(e){}
window.mark=function(){return new Promise(function(ok){var r=indexedDB.open('cv_test_keeper',1);r.onupgradeneeded=function(){r.result.createObjectStore('m');};
 r.onsuccess=function(){var t=r.result.transaction('m','readwrite');t.objectStore('m').put('kept','k');t.oncomplete=function(){ok(true);};};r.onerror=function(){ok(false);};});};
window.plant=function(){return navigator.serviceWorker.register('/keeper.js',{scope:'/'}).then(function(){return navigator.serviceWorker.ready;}).then(function(){return true;});};
window.state=function(){var sw=navigator.serviceWorker;return Promise.all([sw.getRegistrations(),new Promise(function(ok){var r=indexedDB.open('cv_test_keeper');
 r.onsuccess=function(){try{var g=r.result.transaction('m','readonly').objectStore('m').get('k');g.onsuccess=function(){ok(g.result||null);};}catch(e){ok('none');}};})])
 .then(function(a){return {regs:a[0].length,controlled:!!sw.controller,ls:localStorage.getItem('cv_test_keeper'),idb:a[1],title:document.title};});};
</script>`;
const KEEPER = `self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){if(e.request.mode==='navigate')e.respondWith(new Response('<!doctype html><title>PLANTED</title><p>Not the app.</p><script>'+
 'window.state=function(){var sw=navigator.serviceWorker;return sw.getRegistrations().then(function(l){return {regs:l.length,controlled:!!sw.controller,title:document.title};});};</'+'script>',
 {headers:{'Content-Type':'text/html'}}));});`;

function serve() {
  const asked = [];
  const srv = http.createServer((req, res) => {
    const p = new URL(req.url, 'http://127.0.0.1').pathname; asked.push(p);
    if (p === '/keeper.js') { res.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); res.end(KEEPER); return; }
    if (p === '/' || p === '/clavis.html') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(PAGE); return; }
    res.writeHead(404); res.end();
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, port: srv.address().port, asked })));
}

(async () => {
  const app = await serve(), other = await serve();
  const A = 'http://127.0.0.1:' + app.port, O = 'http://127.0.0.1:' + other.port;
  const b = await chromium.launch();
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  // 1. a keeper is left at the app's address, and at another address
  await p.goto(A + '/'); await p.evaluate(() => mark()); await p.evaluate(() => plant());
  const q = await ctx.newPage(); await q.goto(O + '/'); await q.evaluate(() => plant()); await q.close();
  // 2. it answers for the app's page before the server is asked
  const before = app.asked.length;
  await p.goto(A + '/clavis.html');
  let s = await p.evaluate(() => state());
  ok(s.title === 'PLANTED' && s.controlled && app.asked.slice(before).indexOf('/clavis.html') < 0,
    'the danger: a keeper left at the address answers for its page, and the page\'s own server is never asked (' + s.title + ')');
  // 3. the method the Windows app calls, for the app's address alone
  const cdp = await ctx.newCDPSession(p);
  const r = await cdp.send('Storage.clearDataForOrigin', { origin: A, storageTypes: 'service_workers,cache_storage' });
  ok(r && typeof r === 'object', 'Storage.clearDataForOrigin is answered (' + JSON.stringify(r) + ')');
  // 4. the page comes from its server again; nothing is kept there; the marks are kept; the other address is untouched
  await p.goto('about:blank');
  const before2 = app.asked.length;
  await p.goto(A + '/clavis.html');
  s = await p.evaluate(() => state());
  ok(s.title === 'real' && app.asked.slice(before2).includes('/clavis.html'), 'the page now comes from its own server (' + s.title + ')');
  ok(s.regs === 0 && !s.controlled, 'no keeper is kept at the address, and none answers for it (' + s.regs + ' kept)');
  ok(s.ls === 'kept' && s.idb === 'kept', 'the marks standing for the library are kept (stored data: ' + s.ls + ', database: ' + s.idb + ')');
  const q2 = await ctx.newPage(); await q2.goto(O + '/clavis.html');
  const so = await q2.evaluate(() => state());
  ok(so.title === 'PLANTED' && so.regs === 1, 'another address\'s keeper is left as it was (' + so.title + ', ' + so.regs + ' kept)');
  // and "localhost" at the app's port is a name of its own: the app clears it as well
  const r2 = await cdp.send('Storage.clearDataForOrigin', { origin: 'http://localhost:' + app.port, storageTypes: 'service_workers,cache_storage' });
  ok(r2 && typeof r2 === 'object', 'the same method for localhost at the app\'s port is answered too, with nothing there');
  await b.close(); app.srv.close(); other.srv.close();
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
