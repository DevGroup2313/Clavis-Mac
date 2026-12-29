/* Clavis build 146. Her words (29 November 2026): "I want the search bar to complete searches on a similar scale to duckduckgo and google, loading
   search results 10 at a time"; "The current layout's only change should be an added button next to everyday and scholarly buttons for browsing";
   "the refinement of discerning between ad like links and reliable results"; "Add autoscroll to the sticky notes"; "The authors page should have
   more directories than OpenAlex that can comprehensively confirm search results"; "Refine the places page to improve the accuracy of the
   locations found. while keeping the size of the places page small."
   The Browse button; an address opens the page; Brave Search (her key) and her SearXNG asked ten at a time, through the app's bridge when there
   is one; ad-like links labelled with their reason and moved down, or left out and counted; the notes follow the pen; five directories
   for an author; Places from Nominatim and Photon, the best match first, the page small; French and Kreyòl.
   node tests/t_browse.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET' };
const json = (route, body) => route.request().method() === 'OPTIONS' ? route.fulfill({ status: 204, headers: H }) : route.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(body) });
// Brave Search: ten results a page; the first page holds an affiliate shop link, a coupon site, a "Sponsored" result and a government page
const brave = (off) => ({ query: { original: 'lantern', more_results_available: off < 3 }, web: { results: Array.from({ length: 10 }, (_, i) => {
  const n = off * 10 + i;
  if (off === 0 && i === 1) return { title: 'Storm lantern, brass', url: 'https://www.amazon.com/dp/B000LANTERN?tag=lanternblog-20&linkCode=ll1', description: 'A brass storm lantern.' };
  if (off === 0 && i === 2) return { title: 'Lanterns.com coupons', url: 'https://www.retailmenot.com/view/lanterns.com', description: 'Promo codes for lanterns.' };
  if (off === 0 && i === 3) return { title: 'Sponsored: the best lanterns', url: 'https://best-lanterns.example/', description: 'Our picks.' };
  if (off === 0 && i === 4) return { title: 'Lighting and energy', url: 'https://www.energy.gov/lighting', description: 'Lighting choices that save energy.' };
  return { title: 'Lantern page ' + (n + 1), url: 'https://lanterns' + (n + 1) + '.example/history', description: 'About lanterns, page ' + (n + 1) + '.' }; }) } });
const searx = (pageno) => ({ query: 'lantern', number_of_results: 0, suggestions: [], results: Array.from({ length: 10 }, (_, i) => {
  const n = (pageno - 1) * 10 + i;
  if (pageno === 1 && i === 0) return { title: 'Lantern page 1', url: 'https://lanterns1.example/history', content: 'The same page Brave gave.', engines: ['google', 'bing'] };
  return { title: 'Lantern from the engines ' + (n + 1), url: 'https://engines' + (n + 1) + '.example/lantern', content: 'Found by Google and Bing.', engines: ['google', 'bing'] }; }) });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await mock.install(ctx);
  const B = [], SX = [];
  await ctx.route(/api\.search\.brave\.com/, route => { const r = route.request(); if (r.method() !== 'OPTIONS') B.push({ url: r.url(), key: r.headers()['x-subscription-token'] }); return json(route, brave(+new URL(r.url()).searchParams.get('offset') || 0)); });
  await ctx.route(/searx\.test\/search/, route => { const r = route.request(); if (r.method() !== 'OPTIONS') SX.push(r.url()); return json(route, searx(+new URL(r.url()).searchParams.get('pageno') || 1)); });
  // the authors' directories, about Wolfram Schultz (OpenAlex's own mock gives him) and Peter Dayan
  await ctx.route(/api\.openalex\.org\/authors\?/, route => json(route, { meta: { count: 2 }, results: [
    { id: 'https://openalex.org/A5023888391', display_name: 'Wolfram Schultz', orcid: 'https://orcid.org/0000-0002-8530-4518', works_count: 412, cited_by_count: 98765, summary_stats: { h_index: 120 }, last_known_institutions: [{ display_name: 'University of Cambridge' }], topics: [{ display_name: 'Neural dynamics' }] },
    { id: 'https://openalex.org/A5000000002', display_name: 'Peter Dayan', works_count: 300, cited_by_count: 60000, summary_stats: { h_index: 90 }, last_known_institutions: [], topics: [] }] }));
  await ctx.route(/pub\.orcid\.org\/v3\.0\/expanded-search/, route => json(route, { 'num-found': 1, 'expanded-result': [{ 'orcid-id': '0000-0002-8530-4518', 'given-names': 'Wolfram', 'family-names': 'Schultz', 'institution-name': ['University of Cambridge'] }] }));
  await ctx.route(/api\.semanticscholar\.org\/graph\/v1\/author\/search/, route => json(route, { total: 3, data: [
    { authorId: '2059112', name: 'Wolfram Schultz', affiliations: ['University of Cambridge'], paperCount: 400, citationCount: 90000, hIndex: 110, externalIds: { ORCID: '0000-0002-8530-4518', DBLP: ['Wolfram Schultz'] }, url: 'https://www.semanticscholar.org/author/2059112' },
    { authorId: '1802', name: 'Peter Dayan', affiliations: [], paperCount: 290, citationCount: 58000, hIndex: 88, externalIds: {}, url: 'https://www.semanticscholar.org/author/1802' },
    { authorId: '777', name: 'Wolfram Schultz', affiliations: ['Another University'], paperCount: 3, citationCount: 4, hIndex: 1, externalIds: {}, url: 'https://www.semanticscholar.org/author/777' }] }));
  await ctx.route(/dblp\.org\/search\/author\/api/, route => json(route, { result: { hits: { '@total': '1', hit: [{ info: { author: 'Wolfram Schultz', url: 'https://dblp.org/pid/12/3456' } }] } } }));
  await ctx.route(/wikidata\.org\/w\/api\.php\?action=query&list=search/, route => json(route, { query: { search: [{ title: 'Q2581017' }] } }));
  await ctx.route(/wikidata\.org\/w\/api\.php\?action=wbgetentities&ids=Q2581017/, route => json(route, { entities: { Q2581017: { labels: { en: { value: 'Wolfram Schultz' } }, descriptions: { en: { value: 'German neuroscientist' } },
    claims: { P496: [{ mainsnak: { datavalue: { value: '0000-0002-8530-4518' } } }], P2456: [{ mainsnak: { datavalue: { value: '12/3456' } } }] } } } }));
  // Places: Nominatim with the address in parts, and Photon beside it (the same Paris, and a Paris in Texas)
  const PLQ = [];
  await ctx.route(/nominatim\.openstreetmap\.org\/search/, route => { PLQ.push(route.request().url()); return json(route, [
    { osm_type: 'relation', osm_id: 7444, lat: '48.8589', lon: '2.3200', category: 'boundary', type: 'administrative', name: 'Paris', display_name: 'Paris, Île-de-France, France métropolitaine, France', boundingbox: ['48.8155', '48.9021', '2.2241', '2.4697'], place_rank: 12, importance: .88, address: { city: 'Paris', state: 'Île-de-France', country: 'France', country_code: 'fr' } },
    { osm_type: 'relation', osm_id: 116058, lat: '33.6617', lon: '-95.5555', category: 'boundary', type: 'administrative', name: 'Paris', display_name: 'Paris, Lamar County, Texas, United States', boundingbox: ['33.6', '33.7', '-95.6', '-95.5'], place_rank: 16, importance: .5, address: { city: 'Paris', county: 'Lamar County', state: 'Texas', country: 'United States', country_code: 'us' } }]); });
  await ctx.route(/photon\.komoot\.io\/api/, route => { PLQ.push(route.request().url()); return json(route, { features: [
    { geometry: { coordinates: [2.32, 48.8589] }, properties: { osm_type: 'R', osm_id: 7444, name: 'Paris', state: 'Île-de-France', country: 'France', countrycode: 'FR', osm_key: 'place', osm_value: 'city', extent: [2.2241, 48.9021, 2.4697, 48.8155] } },
    { geometry: { coordinates: [-95.5555, 33.6617] }, properties: { osm_type: 'R', osm_id: 116058, name: 'Paris', state: 'Texas', country: 'United States', countrycode: 'US', osm_key: 'place', osm_value: 'city' } }] }); });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const txt = sel => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, sel);
  const search = async (q, m, t, extra) => { await p.evaluate(([q, m, t, extra]) => { LV.set('mode', m); LV.go('search', Object.assign({ q, m, t, p: 1 }, extra || {})); }, [q, m, t, extra]);
    await p.waitForFunction(() => document.getElementById('results') && document.getElementById('results').getAttribute('aria-busy') === 'false', null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(400); };

  // ---- the only change to the layout: a third button, Browse ----
  await p.evaluate(() => LV.go('home')); await p.waitForSelector('#dtab-browse');
  // build 175: the kinds of search are raised keys in their tray on the new Home (.h175 .modes); Browse opens the browser's Home
  const tabs = await p.$$eval('.h175 .modes [data-mode]', l => l.map(b => b.id + ':' + b.textContent.replace(/\s+/g, ' ').trim()));
  ok(tabs.join('|') === 'dtab-everyday:IEveryday|dtab-scholarly:IIScholarly|dtab-browse:IIIBrowse', 'beside Everyday and Scholarly, one more button: ' + tabs.join(', '));
  await p.click('#dtab-browse'); await p.waitForSelector('#cv-webhome', { timeout: 3000 }).catch(() => {});
  ok(await p.isVisible('#cv-webhome') && await p.isVisible('#wh-addr') && /Type an address, or words to search the whole web/.test(await p.getAttribute('#wh-addr', 'placeholder')),
    'Browse opens the browser’s Home (here, with no tabs, drawn over the page), its address saying it opens an address or searches the whole web');
  // an address opens the page itself
  await p.evaluate(() => { window.__opened = []; LV.openUrl = u => window.__opened.push(u); });
  await p.fill('#wh-addr', 'example.org/lanterns'); await p.press('#wh-addr', 'Enter'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => window.__opened)).join() === 'https://example.org/lanterns', 'an address typed there opens the page, not a search');
  ok(await p.evaluate(() => LV.S.mode === 'everyday' && !document.getElementById('cv-webhome')), 'the browser’s Home steps aside, Home’s own kind of search left as it was');
  ok(await p.evaluate(() => LV.hist.all().then(a => a.some(e => e.kind === 'open' && e.url === 'https://example.org/lanterns'))), 'and History keeps it');
  ok(await p.evaluate(() => document.getElementById('dtab-everyday').getAttribute('aria-pressed') === 'true' && document.querySelector('.h175 .hq').textContent === 'What are you looking for?'), 'and Home still asks its question, Everyday in use');
  ok(await p.evaluate(() => [LV.ui.asAddress('two words'), LV.ui.asAddress('3.14'), LV.ui.asAddress('https://a.example/x?y=1')].join('|')) === '||https://a.example/x?y=1', 'words, and a number, are searched; only an address is opened');

  // ---- not yet connected: Browse says how to reach the whole web ----
  await search('lantern', 'browse', 'all');
  ok(await p.isVisible('#ww-hint') && /Brave Search/.test(await txt('#ww-hint')) && /SearXNG/.test(await txt('#ww-hint')), 'not yet connected, Browse says how to reach the whole web: ' + (await txt('#ww-hint')).slice(0, 80));
  await p.click('#ww-connect'); await p.waitForSelector('#set-brave', { timeout: 5000 }).catch(() => {});
  ok(await p.isVisible('#set-brave') && await p.isVisible('#set-searx') && /Get a Brave Search key/.test(await txt('.sheet')), 'Connect opens Display, Search: her key, her SearXNG, and where to get a key');
  await p.fill('#set-brave', 'TEST-KEY'); await p.dispatchEvent('#set-brave', 'change');
  await p.fill('#set-searx', 'http://searx.test/'); await p.dispatchEvent('#set-searx', 'change');
  await p.click('#set-ww-test'); await p.waitForFunction(() => /Brave Search: 10 results/.test((document.getElementById('set-ww-state') || {}).textContent || ''), null, { timeout: 10000 }).catch(() => {});
  ok(/Brave Search: 10 results/.test(await txt('#set-ww-state')) && /SearXNG: 10 results/.test(await txt('#set-ww-state')), 'Test asks both: ' + await txt('#set-ww-state'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => LV.search.wholeWeb().join()) === 'brave,searxng', 'both kept: the whole web is connected');

  // ---- the whole web, ten at a time ----
  await search('lantern', 'browse', 'all');
  const b1 = B.find(x => /q=lantern/.test(x.url)), s1 = SX.find(u => /q=lantern/.test(u));
  ok(b1 && b1.key === 'TEST-KEY' && /count=10&offset=0/.test(b1.url), 'Brave Search is asked with her key, ten at a time, from the first: ' + (b1 || {}).url);
  ok(s1 && /format=json&pageno=1/.test(s1), 'her SearXNG too, in its JSON form, page one');
  const P1 = await p.evaluate(() => ({ n: document.querySelectorAll('#rlist > .res, #rlist > article.res').length, chips: [...document.querySelectorAll('.srcchip')].map(c => c.textContent) }));
  ok(P1.n === 10, 'ten results on the page (' + P1.n + ')');
  ok(P1.chips.some(c => /^Brave Search \d+/.test(c)) && P1.chips.some(c => /^SearXNG \d+/.test(c)), 'each source says how many it gave: ' + P1.chips.join(', '));
  const st = await p.evaluate(() => { const s = LV.search.stream('browse', 'all', 'lantern', {}); return s.items.map(x => ({ url: x.url, ad: !!x.ad, trust: x.vet && x.vet.trust, label: x.vet && x.vet.label, by: x.score })); });
  const firstAd = st.findIndex(x => x.ad), lastPlain = st.map(x => !x.ad).lastIndexOf(true);
  ok(st.filter(x => x.ad).length === 3 && firstAd > lastPlain, 'the three ad-like links come after every other result of their batch (' + firstAd + ' > ' + lastPlain + ')');
  const amz = st.find(x => /amazon\.com/.test(x.url));
  ok(amz && /^Ad-like: a shop link that pays the page that sent you$/.test(amz.label) && !/tag=|linkCode/.test(amz.url), 'the shop link says why it is ad-like, and its affiliate mark is taken off: ' + (amz && amz.url));
  ok(/coupon, cashback or price-comparison/.test((st.find(x => /retailmenot/.test(x.url)) || {}).label || '') && /says it is sponsored/.test((st.find(x => /best-lanterns/.test(x.url)) || {}).label || ''), 'a coupon site and a "Sponsored" result are told apart from the rest');
  ok((st.find(x => /energy\.gov/.test(x.url)) || {}).trust === 'high' && /Government/.test((st.find(x => /energy\.gov/.test(x.url)) || {}).label || ''), 'a government page is called reliable, and says what it is');
  ok(st.filter(x => /lanterns1\.example/.test(x.url)).length === 1, 'a page both found is shown once');
  // the ad-like links, where they fall
  const adPage = Math.floor(st.findIndex(x => /amazon\.com/.test(x.url)) / 10) + 1;
  await search('lantern', 'browse', 'all', { p: adPage }); await p.evaluate(pg => LV.go('search', { q: 'lantern', m: 'browse', t: 'all', p: pg }), adPage); await p.waitForTimeout(900);
  const badge = await p.evaluate(() => { const a = [...document.querySelectorAll('#rlist .res')].find(r => /amazon\.com/.test(r.innerHTML)); return a ? { b: (a.querySelector('.badge.ad') || {}).textContent, href: a.querySelector('a').getAttribute('href') } : null; });
  ok(badge && /Ad-like: a shop link/.test(badge.b) && !/tag=/.test(badge.href), 'on its page, its garnet label says so (page ' + adPage + ')');
  // further pages ask the next ten
  await p.evaluate(() => { const s = LV.search.stream('browse', 'all', 'lantern', {}); return LV.search.page(s, Math.ceil(s.items.length / 10) + 1); }); await p.waitForTimeout(400);
  ok(B.some(x => /offset=1/.test(x.url)) && SX.some(u => /pageno=2/.test(u)), 'further on, the next ten of each are asked (Brave offset 1, SearXNG page 2)');
  // left out
  await p.evaluate(() => { LV.set('adLinks', 'hide'); LV.search.forget(); }); await search('lantern', 'browse', 'all');
  ok(/3 ad-like links left out/.test(await txt('#ad-hidden')) && !(await p.evaluate(() => LV.search.stream('browse', 'all', 'lantern', {}).items.some(x => x.ad))), 'left out, they are counted, never hidden silently: ' + await txt('#ad-hidden'));
  await p.evaluate(() => { LV.set('adLinks', 'down'); LV.search.forget(); });
  // through the app's bridge (the Mac and Windows apps): the page itself asks nothing of Brave, and the ledger still counts it
  await p.evaluate(() => { window.__bridge = []; window.pywebview = { api: { web_get: (u, h) => { window.__bridge.push([u, h['X-Subscription-Token'] || '']); return Promise.resolve({ status: 200, text: JSON.stringify({ query: { more_results_available: false }, web: { results: [{ title: 'Through the app', url: 'https://app.example/', description: 'Asked by the app' }] } }) }); } } }; LV.search.forget(); });
  const b0 = B.length;
  await search('bridge test', 'browse', 'web');
  const br = await p.evaluate(() => window.__bridge);
  ok(br.some(x => /api\.search\.brave\.com/.test(x[0]) && x[1] === 'TEST-KEY') && B.length === b0, 'in the Mac and Windows apps the app asks Brave (with her key), not the page');
  ok(await p.evaluate(() => LV.status.ledger().asks.some(a => a.host === 'api.search.brave.com' && a.name === 'Brave Search')), 'and what leaves the device still shows it, by name');
  await p.evaluate(() => { delete window.pywebview; LV.search.forget(); });
  // the Status panel's Sources know them
  await p.click('#net'); await p.waitForSelector('#st-panel.cs'); await p.click('#cs-t-sources'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => ['brave', 'searxng', 'orcid', 'dblp', 'photon'].every(id => document.querySelector('.cs-src[data-id="' + id + '"]'))), 'Status, Sources: Brave Search, SearXNG, ORCID, DBLP and Photon among them');
  await p.evaluate(() => LV.ui.closeSheet());

  // ---- the notes write as Ingenium's do (build 148, her words: "the sticky notes is still missing the autoscroll function from Ingenium
  //      that I asked for. I want full and complete parity with Ingenium for this"): near the foot, the line being written rises to a little
  //      above the middle, with blank room below it; the note keeps its size; no fade ----
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(300);
  await p.evaluate(() => { LV.schedae.list().slice().forEach(n => LV.schedae.remove(n.id, true)); }); await p.waitForTimeout(700);
  const motion0 = await p.evaluate(() => { const m = LV.S.motion; LV.S.motion = 'still'; return m; });   // the scroll at once: where the line lands, not how long it glides
  await p.evaluate(() => LV.schedae.create()); await p.waitForSelector('.sticky-note .sn-body'); await p.waitForTimeout(300);
  await p.evaluate(() => { const el = document.querySelector('.sticky-note'); el.style.height = '210px'; });
  const h0 = await p.evaluate(() => document.querySelector('.sticky-note').getBoundingClientRect().height);
  await p.click('.sticky-note .sn-body');
  for (let i = 1; i <= 26; i++) { await p.keyboard.type('Line ' + i + ' of a long note'); await p.keyboard.press('Enter'); }
  await p.keyboard.type('the last line'); await p.waitForTimeout(1200);
  const N = await p.evaluate(() => { const b = document.querySelector('.sticky-note .sn-body'), r = b.getBoundingClientRect(), s = getSelection().getRangeAt(0).getClientRects(); const c = s[s.length - 1] || { top: 0, bottom: 0 };
    return { top: b.scrollTop, can: b.scrollHeight - b.clientHeight, at: (c.top - r.top) / b.clientHeight, n: document.querySelectorAll('.sticky-note').length, pad: parseFloat(getComputedStyle(b).paddingBottom), h: document.querySelector('.sticky-note').getBoundingClientRect().height,
      mask: getComputedStyle(b).webkitMaskImage || getComputedStyle(b).maskImage || 'none' }; });
  ok(N.top > 50 && N.at > 0.2 && N.at < 0.62, 'writing near its foot, the line rises to a little above the middle, as in Ingenium (at ' + Math.round(N.at * 100) + '% of the note)');
  ok(N.pad > 30, 'blank room is kept below the last line, so it can rise that far (' + Math.round(N.pad) + ' px)');
  ok(Math.abs(N.h - h0) < 2 && (N.mask === 'none' || !/gradient/.test(N.mask)), 'the note keeps its size, with no fade at its foot');
  await p.evaluate((m) => { LV.S.motion = m; }, motion0);
  // a note left to grow stops at the foot of the window, and its words then scroll inside it
  await p.evaluate(() => { LV.schedae.list().slice().forEach(n => LV.schedae.remove(n.id, true)); }); await p.waitForTimeout(700); await p.evaluate(() => LV.schedae.create()); await p.waitForTimeout(300);
  await p.click('.sticky-note .sn-body');
  for (let i = 1; i <= 52; i++) { await p.keyboard.type('Row ' + i); await p.keyboard.press('Enter'); }
  await p.keyboard.type('the very last row'); await p.waitForTimeout(300);
  const G = await p.evaluate(() => { const n = document.querySelector('.sticky-note'), b = n.querySelector('.sn-body'), r = n.getBoundingClientRect(), s = getSelection().getRangeAt(0).getClientRects(), c = s[s.length - 1] || { bottom: 9e9 };
    return { bottom: Math.round(r.bottom), vh: innerHeight, top: Math.round(b.scrollTop), cb: Math.round(c.bottom), bb: Math.round(b.getBoundingClientRect().bottom) }; });
  ok(G.bottom <= G.vh && G.top > 0 && G.cb <= G.bb + 1, 'a note left to grow stops at the window\'s foot (' + G.bottom + ' of ' + G.vh + ' px), and the last row is in sight');
  await p.evaluate(() => { LV.schedae.list().slice().forEach(n => LV.schedae.remove(n.id, true)); }); await p.waitForTimeout(700);

  // ---- five directories for an author ----
  await search('Wolfram Schultz', 'scholarly', 'authors');
  await p.waitForSelector('.dirs', { timeout: 10000 }).catch(() => {});
  const A = await p.evaluate(() => [...document.querySelectorAll('article.res[data-author]')].map(a => ({ name: a.querySelector('h3').textContent, line: (a.querySelector('.dirs-l') || {}).textContent, chips: [...a.querySelectorAll('.dir')].map(d => d.getAttribute('data-dir') + '=' + d.getAttribute('data-s')) })));
  ok(A[0] && A[0].line === 'Confirmed in 5 of 5 directories' && A[0].chips.join() === 'oa=yes,orcid=yes,s2=yes,dblp=yes,wd=yes', 'Wolfram Schultz: confirmed in OpenAlex, ORCID, Semantic Scholar, DBLP and Wikidata, each tied by an identifier (' + (A[0] && A[0].chips.join(' ')) + ')');
  ok(A[1] && A[1].line === 'Confirmed in 1 of 5 directories · 1 likely' && A[1].chips.includes('s2=likely') && A[1].chips.includes('orcid=no'), 'Peter Dayan: Semantic Scholar only likely (the name and the works agree), nothing claimed beyond');
  ok(/Each author is checked in five directories/.test(await txt('.dirs-intro')) && /Another University/.test(await txt('#dirs-more')), 'the page says so, and shows an author the other directories know that OpenAlex did not give');
  ok(await p.evaluate(() => [...document.querySelectorAll('a.dir')].every(a => /^https:\/\/(openalex|orcid\.org|www\.semanticscholar\.org|dblp\.org|www\.wikidata\.org)/.test(a.href) || !a.href)), 'each mark leads to the record itself');

  // ---- Places: the right Paris first, the page small ----
  await search('Paris', 'everyday', 'places');
  const PL = await p.evaluate(() => { const cards = [...document.querySelectorAll('#rlist .place-res')]; const map = document.querySelector('#rlist iframe');
    return { n: cards.length, cardH: Math.max.apply(null, cards.map(c => Math.round(c.getBoundingClientRect().height))), first: cards[0] && cards[0].querySelector('h3').textContent, best: cards[0] && cards[0].getAttribute('data-best'), line: cards[0] && (cards[0].querySelector('.snip, p') || {}).textContent, meta: cards[0] && cards[0].querySelector('.meta').textContent, map: map && Math.round(map.getBoundingClientRect().height), h: document.getElementById('results').getBoundingClientRect().height }; });
  ok(PLQ.some(u => /photon\.komoot\.io/.test(u)) && PLQ.some(u => /nominatim.*addressdetails=1&namedetails=1&dedupe=1/.test(u)), 'Nominatim asked for the address in parts and one result per place, and Photon beside it');
  ok(PL.n === 2 && PL.first === 'Paris' && PL.best === '1' && /Best match/.test(PL.meta) && /FR/.test(PL.meta), 'the two places named Paris once each, the French capital first, said to be the best match: ' + PL.meta);
  ok(/^Paris, Île-de-France, France$/.test((PL.line || '').trim()), 'each place one short line: ' + PL.line);
  ok(PL.map === 260 && PL.cardH < 175, 'the map is shorter (' + PL.map + ' px, 340 before) and each place short (' + PL.cardH + ' px); for one place the page is 779 px, 871 before');

  // ---- French and Kreyòl ----
  for (const [l, want] of [['fr', 'IIINaviguer'], ['ht', 'IIINavige']]) {
    await p.evaluate(l => LV.ui.setLang(l), l); await p.evaluate(() => LV.go('home')); await p.waitForSelector('#dtab-browse'); await p.waitForTimeout(200);
    ok((await txt('#dtab-browse')) === want, (l === 'fr' ? 'French: ' : 'Kreyòl: ') + await txt('#dtab-browse'));
  }
  await p.evaluate(() => { LV.ui.setLang('en'); LV.set('mode', 'everyday'); });
  await p.screenshot({ path: path.join(out, 'browse-home.png') });
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
