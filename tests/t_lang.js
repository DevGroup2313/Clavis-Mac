// Clavis's harvest: no English left in French or in Kreyòl.
//     node tests/t_lang.js http://127.0.0.1:8151/clavis.html [OUT_DIR]
// In each language it walks every room (the welcome card, home, every tab of results, the reader, Scholarly with a work,
// its citation and its author, the library, history, Display with every setting, About, the guided tour, the thoughts
// panel, the quiet screen and the Clepsydra), gathers every line drawn on the screen and every field's placeholder,
// title and spoken label, and fails on:
//   - a line that is exactly one of Clavis's English lines (i18n/catalogue.json) and not also right in that language,
//   - English in the app's own parts (outside what the web sent: titles, snippets, articles, names), by its small words,
//   - any line Clavis asked for in Kreyòl and did not have (LV.missing).
// Every outside answer is given by tests/mock.js, as in the smoke test.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const mock = require('./mock');
const URL0 = (process.argv[2] || 'http://127.0.0.1:8151/clavis.html') + '?nosw';
const OUT = process.argv[3] || path.join(__dirname, 'out-lang');
fs.mkdirSync(OUT, { recursive: true });
const CAT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'i18n', 'catalogue.json'), 'utf8'));

/* what the web sent, and what the reader typed: never Clavis's own words */
const CONTENT = ['.res h3', '.res .snip', '.res .src .host', '.res .thumb', '.toc', '.paper .authors', '.paper .abs', '.panel h2', '.panel .desc', '.panel p',
  '.panel dd', '.panel .from', '.reader article', '.citebox', '.trail a', '.suggest', '.answer .big', '.answer li', '.answer .q', '.answer .syn', '.answer .pos',
  '.tile', '.detail h1', '.detail .abs', '.detail .meta', '.detail .authors', '.kv dd', '.item .t', '.item .s', '.srcchip', '.elsewhere .links', '.intent input',
  '.didyou', '.empty .big', 'option', '.tc-text', '.tc-item-text', '.tc-thought', '.stat', '.rstat .q', '.rooms', '#door-title', '.brand b', '.title'].join(',');
/* names that are the same in every language */
const SAME = /^(Clavis|Wikipedia|Wikidata|OpenAlex|Crossref|PubMed|PubMed Central|DOAJ|Marginalia|GitHub|Hacker News|Stack Exchange|Openverse|Wikimedia Commons|Open Library|OpenStreetMap|GDELT|Internet Archive|DuckDuckGo|Google|Semantic Scholar|Europe PMC|Wiktionary|Nominatim|Brave Search|SearXNG|Photon|APA|MLA|IEEE|BibTeX|RIS|CSL-JSON|PDF|DOI|Inkwell|Fontes|Hyperlegible|Atkinson Hyperlegible|English|English \((?:UK|US)\)|Français|Kreyòl|Auto|Standard|Code|Original ↗|Menu|Nature|Chicago.*|Harvard.*|MHRA|OSCOLA.*|Vancouver|v\d.*|The Offline Project.*|Yannie D\. Forest|© .*|[\d\s.,:·%/–—-]+)$/;
const SMALL = /\b(the|and|of|your|you|with|from|this|that|is|are|was|not|to|in|for|it|by|be|has|have|will|what|which|there|here|no|yet|kept|search|found|keep|later|read|results?|settings?|library|history|display|about|online|offline|none|nothing|every|each)\b/i;
const NAMES = /Brave Search|Open Library|Internet Archive|Hacker News|Stack Exchange|Wikimedia Commons|Semantic Scholar|Europe PMC|PubMed Central|The Offline Project|Citation Style Language|SIL Open Font/g;
const OURS = /[àâçéèêëîïôûùüÿœæòÀÂÇÉÈÊÎÔÛÙÒ«»]/;   // a line with French or Kreyòl letters in it is not left in English

let fails = 0;
const say = (ok, what) => { if (!ok) fails++; console.log((ok ? '  ✓ ' : '  ✗ ') + what); };

(async () => {
  const b = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
  for (const lang of ['fr', 'ht']) {
    console.log('• ' + (lang === 'fr' ? 'Français' : 'Kreyòl'));
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await mock.install(ctx);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { try { localStorage.setItem('clavis_settings', JSON.stringify({ lang: l, motion: 'still' })); } catch (e) {} }, lang);
    const en = new Map(CAT.map(e => [e.en.trim(), e]));
    const right = new Set(CAT.map(e => (lang === 'fr' ? e.fr : '').trim()).filter(Boolean));
    if (lang === 'ht') { const s = fs.readFileSync(path.join(__dirname, '..', 'src', 'i18n', 'ht.js'), 'utf8'); Object.values(JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1))).forEach(v => right.add(v.trim())); CAT.forEach(e => e.ht && right.add(e.ht.trim())); }
    const found = new Map();
    const harvest = async (room) => {
      const got = await p.evaluate((CONTENT) => {
        const out = [], vis = el => { const r = el.getClientRects(); if (!r.length) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; };
        const where = el => { const a = []; for (let e = el; e && e !== document.body && a.length < 4; e = e.parentElement) a.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '')); return a.join(' > '); };
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) {
          const t = n.nodeValue.replace(/\s+/g, ' ').trim(), el = n.parentElement;
          if (!t || !/[A-Za-z]{2}/.test(t) || !el || el.closest('script,style,noscript,template')) continue;
          if (!vis(el) && !el.closest('.vh')) continue;
          out.push({ t, content: !!el.closest(CONTENT), where: where(el) });
        }
        document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
          if (!vis(el)) return;
          ['placeholder', 'title', 'aria-label'].forEach(a => { const v = (el.getAttribute(a) || '').trim(); if (v && /[A-Za-z]{2}/.test(v)) out.push({ t: v, content: !!el.closest(CONTENT), where: where(el) + '@' + a }); });
        });
        return out;
      }, CONTENT);
      for (const g of got) {
        const k = g.t, bare = k.replace(NAMES, '');
        if (SAME.test(k)) continue;
        const exact = en.has(k) && !right.has(k) && !(g.content && k.length < 12);
        const small = !g.content && SMALL.test(bare) && !right.has(k) && !OURS.test(k) && !/^[A-Z][\w-]*$/.test(k);
        if ((exact || small) && !found.has(k)) found.set(k, room + ' · ' + g.where);
      }
    };
    const go = async (hash) => { await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(400); };
    const search = async (q) => { await p.waitForSelector('#q'); await p.fill('#q', q); await p.press('#q', 'Enter'); await p.waitForFunction(q => window.LV && LV.route().p.q === q, q); await p.waitForSelector('#results[aria-busy="false"]', { timeout: 20000 }); await p.waitForTimeout(300); };
    const step = async (room, fn) => { try { await fn(); await harvest(room); } catch (e) { say(false, room + ' could not be walked: ' + String(e.message || e).split('\n')[0]); } };

    await p.goto(URL0, { waitUntil: 'load' });
    await step('the welcome card', async () => { await p.waitForSelector('#door'); });
    await step('home', async () => { await p.click('#door-open'); await p.waitForSelector('.home #q'); });
    await step('results: All', async () => { await search('lantern'); await p.waitForSelector('#rlist .res', { timeout: 15000 }); });
    await step('why these results', async () => { await p.click('.rstat .why'); await p.waitForSelector('.sheet'); });
    await p.keyboard.press('Escape');
    for (const t of ['images', 'books', 'places', 'news', 'qa', 'code', 'archive', 'dictionary', 'wikipedia', 'web']) {
      await step('results: ' + t, async () => { const has = await p.$('#tab-' + t); if (has) await p.click('#tab-' + t); else await p.selectOption('.tabs select', t); await p.waitForSelector('#results[aria-busy="false"]', { timeout: 15000 }); await p.waitForTimeout(500); });
    }
    await step('the reader', async () => { await p.click('#tab-all').catch(() => {}); await p.waitForSelector('#rlist .res'); await p.locator('#rlist .res').first().locator('.acts .key').first().click(); await p.waitForTimeout(1500); });
    await step('scholarly results', async () => { await go('#/home'); await p.waitForSelector('.home #q'); await p.click('#dtab-scholarly'); await p.waitForFunction(() => LV.S.mode === 'scholarly'); await p.waitForTimeout(600); await search('dopamine reward'); await p.waitForSelector('#rlist .res.paper', { timeout: 15000 }); });
    await step('a work and its citation', async () => { await p.click('#rlist .res.paper h3 a >> nth=0'); await p.waitForSelector('.detail h1'); await p.waitForTimeout(1500); });
    await step('an author', async () => { await p.click('.detail .authors button >> nth=0'); await p.waitForSelector('.detail .stat', { timeout: 10000 }); });
    await step('the library', async () => { await go('#/library'); await p.waitForSelector('.drop'); });
    for (const r of ['papers', 'files', 'pages', 'later', 'answers']) await step('the library: ' + r, async () => { const k = await p.$('.rooms [role=tab] >> nth=' + ['papers', 'files', 'pages', 'later', 'answers'].indexOf(r)); if (k) await k.click(); await p.waitForTimeout(300); });
    await step('take a topic offline', async () => { await p.click('.tools-take, .card .key.gold').catch(() => {}); await p.waitForSelector('.sheet', { timeout: 4000 }); });
    await p.keyboard.press('Escape');
    await step('history', async () => { await go('#/history'); await p.waitForSelector('.trail li, .empty', { timeout: 5000 }); });
    /* build 179: Vesta, each of its four parts, and the plain reader with a message set out */
    await step('Vesta, today', async () => { await go('#/vesta'); await p.waitForSelector('#vesta .vs-tab'); await p.waitForTimeout(500); });
    for (const k of ['work', 'calm', 'supports']) await step('Vesta, ' + k, async () => { await p.click('#vs-tab-' + k); await p.waitForTimeout(300); });
    await step('Vesta, a message read plainly', async () => { await p.click('#vs-tab-calm'); await p.click('#vs-plain'); await p.waitForSelector('#vs-plain-text');
      await p.fill('#vs-plain-text', 'Could you send the chapter by Friday 12 December? Please add the page numbers. The fee is 45 €.'); await p.click('#vs-plain-go'); await p.click('#vs-reply-go'); await p.waitForTimeout(300); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await step('Vesta, your routines', async () => { await p.click('#vs-tab-today'); await p.click('#vs-routines'); await p.waitForSelector('.sc-sheet'); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    /* build 181: the Status panel opens on At the desk; its Time report; a guest who asks to sign out is told why not */
    await step('Status, at the desk', async () => { await p.click('#net'); await p.waitForSelector('#pd-available'); await p.waitForTimeout(250); });
    await step('Status, the Time report', async () => { await p.click('#pd-report'); await p.waitForSelector('#pd-r-today'); await p.waitForTimeout(200); });
    await step('Status, a guest asks to sign out', async () => { await p.click('#pd-back'); await p.waitForSelector('#pd-out'); await p.click('#pd-out'); await p.waitForSelector('#pd-out-note'); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await step('display, every setting', async () => { await p.evaluate(() => LV.set('bar', 'full')); await p.click('#bar-display'); await p.waitForSelector('.sheet .opt'); await p.click('#set-all'); await p.waitForTimeout(300); });
    await step('display, a setting found', async () => { await p.fill('.findset', 'zzzz'); await p.waitForTimeout(200); });
    await p.keyboard.press('Escape');
    await step('about', async () => { await p.click('#bar-about'); await p.waitForSelector('.sheet'); });
    await p.keyboard.press('Escape');
    await step('the tour', async () => { await p.click('#bar-guide'); await p.waitForSelector('.tour-card'); });
    for (let i = 0; i < 18; i++) { const nx = await p.$('#tour-next'); if (!nx) break; await nx.click().catch(() => {}); await p.waitForTimeout(250); await harvest('the tour, card ' + (i + 2)); }
    await p.keyboard.press('Escape');
    await step('the Clepsydra', async () => { await p.click('#fab-clock'); await p.waitForSelector('.sheet'); });
    await p.keyboard.press('Escape');
    await step('the thoughts panel', async () => { await p.click('#fab-thought'); await p.waitForSelector('.tc-el textarea, .tc-el [contenteditable]', { timeout: 5000 }); await p.waitForTimeout(300); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await step('the quiet screen', async () => { await p.click('#fab-quiet'); await p.waitForSelector('.qsc-screen:not([hidden])'); await p.waitForTimeout(300); });
    await p.keyboard.press('Escape');
    /* build 104: the reminders, Schedae and a note, the right-press menu, Clavis's own lists */
    await step('notifications and reminders', async () => { await p.click('#fab-bell'); await p.waitForSelector('.sheet .bell'); });
    await p.keyboard.press('Escape');
    await step('Schedae, the notes list (empty)', async () => { await p.evaluate(() => { try { localStorage.removeItem('clavis_schedae'); } catch (e) {} }); await p.click('#fab-notes'); await p.waitForSelector('.sn-panel'); });
    await step('a sticky note', async () => { await p.click('#sn-new'); await p.waitForSelector('.sticky-note .sn-body'); await p.keyboard.type('Une note'); await p.waitForTimeout(200); });
    await step('a note’s menu', async () => { await p.click('.sticky-note .sn-iconbtn >> nth=3'); await p.waitForSelector('.sn-menu'); });
    await p.keyboard.press('Escape');
    await step('Schedae, the notes list', async () => { await p.click('#fab-notes'); await p.waitForSelector('.sn-row'); });
    await p.keyboard.press('Escape');
    await step('the right-press menu on a field', async () => { const b = await (await p.$('.sticky-note .sn-body')).boundingBox(); await p.mouse.click(b.x + 20, b.y + 10, { button: 'right' }); await p.waitForSelector('#cd-em-menu'); });
    await p.keyboard.press('Escape');
    await p.evaluate(() => { document.querySelectorAll('.sticky-note').forEach(n => n.remove()); try { localStorage.removeItem('clavis_schedae'); } catch (e) {} });
    /* build 175: where every key does not fit (French and Kreyòl at 1440 px), the bar folds its wide keys, the language list among them,
       into the Menu (src/ui.js UI.fitBar); for this one step the window is widened so the bar's own list can be opened, then put back */
    const folded = !(await p.isVisible('#bar-lang-dd')); if (folded) { await p.setViewportSize({ width: 1920, height: 900 }); await p.waitForTimeout(300); }
    await step('a list of Clavis’s own', async () => { await p.click('#bar-lang-dd'); await p.waitForSelector('.dd-menu'); });
    await p.keyboard.press('Escape'); if (folded) { await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(300); }
    await p.screenshot({ path: path.join(OUT, lang + '-last.png') });

    /* back to English: every line the layer changed in the shared panels comes back exactly */
    await p.evaluate(() => { LV.set('lang', 'en'); LV.ui.bar(); });
    await p.click('#fab-quiet'); await p.waitForSelector('.qsc-screen:not([hidden])');
    say(await p.$eval('#lvQuiet-big', e => e.textContent === 'Nothing needs doing right now.'), 'back in English, the quiet screen speaks English again');
    await p.keyboard.press('Escape');
    say(await p.$eval('#fab-thought', e => !e.title || e.title === 'Catch a thought'), 'back in English, the 💭 button is titled in English again');
    await p.evaluate(l => { LV.set('lang', l); LV.ui.bar(); }, lang);
    const missing = await p.evaluate(() => Object.keys(LV.missing || {}));
    if (lang === 'ht') say(!missing.length, 'every line Clavis asked for has its Kreyòl' + (missing.length ? ': ' + missing.slice(0, 8).map(s => JSON.stringify(s)).join(', ') : ''));
    say(!found.size, (lang === 'fr' ? 'no English left in French' : 'no English left in Kreyòl') + ' (' + found.size + ')');
    for (const [k, w] of [...found].slice(0, 120)) console.log('      ' + JSON.stringify(k).slice(0, 110) + '   ← ' + w);
    say(!errs.length, 'no script errors' + (errs.length ? ': ' + errs[0] : ''));
    await ctx.close();
  }
  await b.close();
  console.log(fails ? `\n${fails} failed` : '\nall passed');
  process.exit(fails ? 1 : 0);
})();
