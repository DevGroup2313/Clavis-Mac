/* Clavis build 133: Google Scholar's parity, part one. Her words (26 November 2026): "I want full parity with Google and Google Scholar and
   beyond". Scholar's operators (author:, intitle:, allintitle:, source:) asked of every scholarly source in its own syntax and checked on
   every work; your university library's own key on every paper ("Find it @ Oxford", into SOLO), as Scholar's library links.
   node tests/t_scholar.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const search = async q => { mock.seen.length = 0; await p.evaluate(q => { LV.search.forget(); LV.go('search', { q: q, m: 'scholarly', t: 'articles' }); }, q);
    await p.waitForFunction(() => !document.querySelector('.res.skel, .skel') && (document.querySelector('article.res.paper') || document.querySelector('.empty')), null, { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(900); };
  const cards = () => p.$$eval('article.res.paper', l => l.map(c => ({ authors: (c.querySelector('.authors') || {}).textContent || '', title: (c.querySelector('h3') || {}).textContent || '', venue: (c.querySelector('.venue') || {}).textContent || '' })));
  const asked = re => mock.seen.some(u => re.test(u));

  // author:, asked of each source in its own way, and every work shown has that author
  await search('author:Dayan reward');
  ok(asked(/api\.openalex\.org\/works\?.*raw_author_name\.search%3ADayan/), 'OpenAlex is asked for the author by its own filter (raw_author_name.search)');
  ok(asked(/api\.crossref\.org\/works\?.*query\.author=Dayan/), 'Crossref by its own field (query.author)');
  ok(asked(/europepmc.*AUTH%3A%22Dayan%22/), 'Europe PMC by AUTH:"Dayan"');
  ok(asked(/esearch\.fcgi.*Dayan%5Bau%5D/), 'PubMed by Dayan[au]');
  ok(asked(/doaj\.org\/api\/search\/articles\/.*bibjson\.author\.name%3A%22Dayan%22/), 'DOAJ by bibjson.author.name');
  ok(asked(/semanticscholar\.org\/graph\/v1\/paper\/search\?query=reward%20Dayan/), 'Semantic Scholar, which has no such field, by the words (and the check below)');
  let c = await cards();
  ok(c.length > 0 && c.every(x => /Dayan/.test(x.authors)), 'every work shown has Dayan among its authors (' + c.length + ')');
  ok(await p.evaluate(() => { const i = document.querySelector('#q'); return !!i && i.value === 'author:Dayan reward'; }), 'the search box keeps the words as typed (author:Dayan reward)');
  ok(await p.isVisible('#ops-tip') && /author:Shannon/.test(await p.textContent('#ops-tip')), 'the operators are said under the filters, as Scholar has them');
  await p.screenshot({ path: out + '/scholar-author.png' });
  // a name no work has: nothing, rather than loose matches
  await search('author:Nobodyxyzzy reward');
  ok((await cards()).length === 0, 'an author no work has: nothing shown, not loose matches');
  // intitle:
  await search('intitle:reward dopamine');
  c = await cards();
  ok(asked(/api\.openalex\.org\/works\?.*title\.search%3Areward/), 'intitle: OpenAlex is asked by title.search');
  ok(c.length > 0 && c.every(x => /reward/i.test(x.title)), 'intitle: every title holds the word (' + c.length + ')');
  // source:
  await search('source:Science reward');
  c = await cards();
  ok(asked(/api\.openalex\.org\/sources\?search=Science/) && asked(/api\.crossref\.org\/works\?.*query\.container-title=Science/), 'source: OpenAlex finds the journal’s own number; Crossref asks query.container-title');
  ok(c.length > 0 && c.every(x => /Science/.test(x.venue)), 'source: every work is from that journal (' + c.length + ')');

  // your university library: Find it @ Oxford, into SOLO
  await p.evaluate(() => LV.set('libLink', 'oxford'));
  await search('reward prediction');
  const key = await p.$('article.res.paper a.libkey');
  ok(!!key && (await key.textContent()).trim() === 'Find it @ Oxford', 'University of Oxford: each paper has Find it @ Oxford');
  const href = key ? await key.getAttribute('href') : '';
  ok(href.indexOf('https://solo.bodleian.ox.ac.uk/discovery/openurl?institution=44OXF_INST&vid=44OXF_INST:SOLO&url_ver=Z39.88-2004') === 0, 'into SOLO, as an OpenURL 1.0');
  const all = await p.$$eval('article.res.paper a.libkey', l => l.map(a => a.getAttribute('href')));
  ok(all.some(h => /rft_id=info%3Adoi%2F10\.1126%2Fscience\.275\.5306\.1593/.test(h) && /rft\.atitle=/.test(h) && /rft\.jtitle=/.test(h) && /rft\.aulast=/.test(h) && /rft\.date=1997/.test(h)),
    'carrying the work: its DOI, title, journal, author and year');
  await p.screenshot({ path: out + '/scholar-oxford.png' });
  // on the paper's own page too
  const pid = await p.$eval('article.res.paper', e => e.getAttribute('data-id'));
  await p.evaluate(() => { const a = document.querySelector('article.res.paper h3 a'); if (a) a.click(); });
  await p.waitForSelector('a.libkey', { timeout: 15000 }).catch(() => {});
  ok(/^#\/paper/.test(await p.evaluate(() => location.hash)) && !!(await p.$('a.libkey')), 'and on the paper’s own page (' + pid + ')');
  // another library, by its own OpenURL address
  await p.evaluate(() => { LV.set('libLink', 'custom'); LV.set('libLinkUrl', 'https://resolver.example.edu/openurl'); LV.set('libLinkName', 'Example University'); LV.ui.render(); });
  await p.waitForTimeout(500);
  const k2 = await p.$('a.libkey');
  ok(!!k2 && (await k2.textContent()).trim() === 'Find it at Example University' && (await k2.getAttribute('href')).indexOf('https://resolver.example.edu/openurl?url_ver=Z39.88-2004') === 0, 'another library: its own name and its own OpenURL address');
  await p.evaluate(() => { LV.set('libLinkUrl', 'http://insecure.example.edu/openurl'); LV.ui.render(); }); await p.waitForTimeout(400);
  ok(!(await p.$('a.libkey')), 'an address that is not https is never used');
  // Display and settings
  await p.evaluate(() => { LV.set('libLink', ''); LV.ui.settings(); }); await p.waitForSelector('.sheet .findset');
  await p.fill('.sheet .findset', 'university library'); await p.waitForTimeout(300);
  await p.click('.sheet .seg .key[data-v="oxford"]');
  ok(await p.evaluate(() => LV.S.libLink) === 'oxford', 'Display and settings, Search: Your university library, University of Oxford');
  await p.keyboard.press('Escape');
  await p.evaluate(() => LV.set('libLink', ''));
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
