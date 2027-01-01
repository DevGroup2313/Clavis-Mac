// Clavis's harvest: no English left in any of its other seven languages, and no French or Kreyòl in the five of build 224.
//     node tests/t_lang.js http://127.0.0.1:8151/clavis.html [OUT_DIR] [fr,ht,es,pt,it,nl,de] [1|2|3]
// The walk is in three parts that do not need each other (1: search, the reader, the library, Vesta, Display, the shared panels;
// 2: the Menu, About, Settings, Custodia, Status, the sky, the Author Studio, Travel, Interpres, the Desk; 3: the answers, and the
// sign-in from its form to its door), so a language is best walked by three processes side by side. TIMES=1 says what each step took.
// In each language it walks every room (the welcome card, home, every tab of results, the reader, Scholarly with a work,
// its citation and its author, the library, history, Display with every setting, About, the guided tour, the thoughts
// panel, the quiet screen and the Clepsydra; since build 224 also the Menu, the terms, the Settings page, Custodia, every part of
// Status, the Author Studio's rooms, Travel, Interpres, the sky, the browser's page, the weather and answers, Bring in, and the
// sign-in from its form to its door), gathers every line drawn on the screen and every field's placeholder, title, tip and
// spoken label, and fails on:
//   - a line that is exactly one of Clavis's English lines (i18n/catalogue.json) and not also right in that language,
//   - English in the app's own parts (outside what the web sent: titles, snippets, articles, names), by its small words,
//   - in the five, a line that is one of Clavis's French or Kreyòl lines, or reads as French or Kreyòl by its small words,
//   - any line Clavis asked for and did not have (LV.missing).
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
  '.didyou', '.empty .big', 'option', '.lk-own', '.cvt-whole', '#ip-text', '#ip-out', '.ip-from-web', '.ip-gloss', '.sn-body', '#cvlWords', '.tc-text', '.tc-item-text', '.tc-thought', '.stat', '.rstat .q', '.rooms', '#door-title', '.brand b', '.title'].join(',');
/* names that are the same in every language */
const SAME = /^(Clavis|Wikipedia|Wikidata|OpenAlex|Crossref|PubMed|PubMed Central|DOAJ|Marginalia|GitHub|Hacker News|Stack Exchange|Openverse|Wikimedia Commons|Open Library|OpenStreetMap|GDELT|Internet Archive|DuckDuckGo|Google|Semantic Scholar|Europe PMC|Wiktionary|Nominatim|Brave Search|SearXNG|Photon|APA|MLA|IEEE|BibTeX|RIS|CSL-JSON|PDF|DOI|Inkwell|Fontes|Hyperlegible|Atkinson Hyperlegible|English|English \((?:UK|US)\)|Français|Kreyòl|Auto|Standard|Code|Original ↗|Menu|Nature|Chicago.*|Harvard.*|MHRA|OSCOLA.*|Vancouver|v\d.*|The Offline Project.*|Yannie D\. Forest|© .*|[\d\s.,:·%/–—-]+)$/;
const SMALL = /\b(the|and|of|your|you|with|from|this|that|is|are|was|not|to|in|for|it|by|be|has|have|will|what|which|there|here|no|yet|kept|search|found|keep|later|read|results?|settings?|library|history|display|about|online|offline|none|nothing|every|each)\b/i;
const NAMES = /Brave Search|Open Library|Internet Archive|Hacker News|Stack Exchange|Wikimedia Commons|Semantic Scholar|Europe PMC|PubMed Central|The Offline Project|Citation Style Language|SIL Open Font/g;
const OURS = /[àâçéèêëîïôûùüÿœæòÀÂÇÉÈÊÎÔÛÙÒ«»áíóúñãõäößìÁÍÓÚÑÃÕÄÖÜ¿¡„]/;   // a line with such letters in it is not left in English
/* the five: their own lines, the small English words that are words of theirs too, and the small French and Kreyòl words that are not */
const FIVE = { es: 'Español', pt: 'Português', it: 'Italiano', nl: 'Nederlands', de: 'Deutsch' }, NAMEOF = Object.assign({ fr: 'Français', ht: 'Kreyòl' }, FIVE);
const F5 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'i18n', 'five.json'), 'utf8'));
const THEIRS = { ht: ['to'], es: ['no', 'has', 'online', 'offline'], pt: ['no', 'online', 'offline', 'for'], it: ['in', 'no', 'online', 'offline'], nl: ['is', 'of', 'was', 'in', 'online', 'offline', 'will', 'be', 'by', 'for'], de: ['in', 'was', 'online', 'offline', 'will', 'not', 'with'] };
const WORDS = SMALL.source.slice(3, SMALL.source.lastIndexOf(')')).split('|');
const smallIn = l => THEIRS[l] ? new RegExp('\\b(' + WORDS.filter(w => !THEIRS[l].includes(w)).join('|') + ')\\b', 'i') : SMALL;
const STRAY = { es: 'vous|votre|dans|avec|cette|aux|pour|sont|leur|nan|pou|ak|mwen|kote', pt: 'vous|votre|dans|avec|cette|aux|pour|sont|leur|nan|yo|pou|ak|mwen|kote', it: 'vous|votre|dans|avec|cette|aux|les|pour|sont|leur|nan|yo|pou|ak|mwen|kote',
  nl: 'vous|votre|dans|avec|cette|aux|les|pour|sont|leur|nan|yo|pou|ak|mwen|kote', de: 'vous|votre|dans|avec|cette|aux|les|pour|sont|leur|nan|yo|pou|ak|mwen|kote' };
const PART = process.argv[5] || process.env.PART || '', part = n => !PART || PART === String(n);
const LANGS = (process.argv[4] || process.env.LANGS || 'fr,ht,es,pt,it,nl,de').split(',').filter(l => NAMEOF[l]);

let fails = 0;
const say = (ok, what) => { if (!ok) fails++; console.log((ok ? '  ✓ ' : '  ✗ ') + what); };

(async () => {
  const b = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
  for (const lang of LANGS) {
    console.log('• ' + NAMEOF[lang]);
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await mock.install(ctx);
    const p = await ctx.newPage(); p.setDefaultTimeout(9000);
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { try { localStorage.setItem('clavis_settings', JSON.stringify({ lang: l, motion: 'still' })); } catch (e) {} }, lang);
    const en = new Map(CAT.map(e => [e.en.trim(), e]));
    const right = new Set(CAT.map(e => (lang === 'fr' ? e.fr : '').trim()).filter(Boolean));
    if (lang === 'ht') { const s = fs.readFileSync(path.join(__dirname, '..', 'src', 'i18n', 'ht.js'), 'utf8'); Object.values(JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1))).forEach(v => right.add(v.trim())); CAT.forEach(e => e.ht && right.add(e.ht.trim())); }
    const stray = new Set(), i5 = F5[''].indexOf(lang), SMALLS = smallIn(lang), ALIEN = STRAY[lang] ? new RegExp('(^|[^\\p{L}])(' + STRAY[lang] + ')(?![\\p{L}])', 'iu') : null;
    if (i5 >= 0) { Object.keys(F5).forEach(k => { if (k) right.add(F5[k][i5].trim()); }); CAT.forEach(e => [e.fr, e.ht].forEach(x => { x = (x || '').trim(); if (x.length > 3 && x !== e.en.trim() && !right.has(x)) stray.add(x); })); }
    const found = new Map(); let unsaid = null;
    const harvest = async (room) => {
      const got = await p.evaluate((CONTENT) => {
        const out = [], vis = el => { const r = el.getClientRects(); if (!r.length) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; };
        const where = el => { const a = []; for (let e = el; e && e !== document.body && a.length < 4; e = e.parentElement) a.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '')); return a.join(' > '); };
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) {
          const t = n.nodeValue.replace(/\s+/g, ' ').trim(), el = n.parentElement;
          if (!t || !/[A-Za-z]{2}/.test(t) || !el || el.closest('script,style,noscript,template,.cvt-lic')) continue;   // .cvt-lic: the licence itself, in the one language it applies in
          if (!vis(el) && !el.closest('.vh')) continue;
          out.push({ t, content: !!el.closest(CONTENT), where: where(el) });
        }
        document.querySelectorAll('[placeholder],[title],[aria-label],[data-tip]').forEach(el => {
          if (!vis(el)) return;
          ['placeholder', 'title', 'aria-label', 'data-tip'].forEach(a => { const v = (el.getAttribute(a) || '').trim(); if (v && /[A-Za-z]{2}/.test(v)) out.push({ t: v, content: !!el.closest(CONTENT), where: where(el) + '@' + a }); });
        });
        return out;
      }, CONTENT);
      for (const g of got) {
        /* a label of Clavis's with the source's own words after it ("Topics: Neural dynamics and brain function") is read as its label */
        const k = g.t, cut = /\.detail |\.paper |\.res /.test(g.where + ' ') && k.indexOf(': ') > 0 ? k.slice(0, k.indexOf(': ') + 1) : '', bare = (right.has(cut) ? cut : /\.badge/.test(g.where) && k.includes(';') ? k.replace(/ [^;]*;/, ';') : k).replace(NAMES, '');   // and a badge ("Journal article in …; …") without the journal's name
        if (SAME.test(k) || (cut && right.has(cut))) continue;
        const exact = en.has(k) && !right.has(k) && !(g.content && k.length < 12);
        const small = !g.content && SMALLS.test(bare) && !right.has(k) && !OURS.test(k) && !/^[A-Z][\w-]*$/.test(k);
        const alien = i5 >= 0 && !right.has(k) && ((stray.has(k) && !(g.content && k.length < 12)) || (!g.content && ALIEN.test(bare)));
        if ((exact || small || alien) && !found.has(k)) found.set(k, room + ' · ' + g.where);
      }
    };
    const go = async (hash) => { await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(400); };
    const search = async (q) => { await p.waitForSelector('#q'); await p.fill('#q', q); await p.press('#q', 'Enter'); await p.waitForFunction(q => window.LV && LV.route().p.q === q, q); await p.waitForSelector('#results[aria-busy="false"]', { timeout: 20000 }); await p.waitForTimeout(300); };
    const times = [], began = Date.now();
    const step = async (room, fn) => { const t0 = Date.now(); try { await fn(); await harvest(room); } catch (e) { say(false, room + ' could not be walked: ' + String(e.message || e).split('\n')[0]); }
      times.push([Date.now() - t0, room]); if (process.env.TIMES) console.log('    ' + ((Date.now() - began) / 1000).toFixed(1) + ' s  ' + room + '  ' + (Date.now() - t0) + ' ms'); };

    await p.goto(URL0, { waitUntil: 'load' });
    await step('the welcome card', async () => { await p.waitForSelector('#door'); });
    await step('home', async () => { await p.click('#door-open'); await p.waitForSelector('.home #q'); });
    const shut = async () => { for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(60); } await p.evaluate(() => { try { LV.ui.closeSheet(); } catch (e) {} }); await p.waitForTimeout(60); };
    if (part(1)) {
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
    /* each card's key must stand inside its card and under the pointer (build 224: nineteen dots had pushed it out of the card) */
    for (let i = 0; i < 24; i++) { if (!await p.$('#tour-next')) break; await p.waitForTimeout(90);
      const at = await p.evaluate(() => { const n = document.getElementById('tour-next'), c = n.closest('.tour-card').getBoundingClientRect(), q = n.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return q.right <= c.right && c.right <= innerWidth && c.bottom <= innerHeight && !!e && n.contains(e); });
      if (!at) say(false, 'the tour, card ' + (i + 1) + ': its key for the next card cannot be pressed');
      await p.evaluate(() => document.getElementById('tour-next').click()); await p.waitForTimeout(120); await harvest('the tour, card ' + (i + 2)); }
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
    /* build 224: the bar's flag key opens the family's language list (src/langlist.js), whose words are walked here */
    const folded = !(await p.isVisible('#bar-lang')); if (folded) { await p.setViewportSize({ width: 1920, height: 900 }); await p.waitForTimeout(300); }
    await step('the language list', async () => { await p.click('#bar-lang'); await p.waitForSelector('#cvLangPop:not([hidden])'); await p.waitForTimeout(500); });
    await p.keyboard.press('Escape'); if (folded) { await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(300); }
    await p.screenshot({ path: path.join(OUT, lang + '-last.png') });

    /* back to English: every line the layer changed in the shared panels comes back exactly */
    await p.evaluate(() => { LV.set('lang', 'en'); LV.ui.bar(); });
    await p.click('#fab-quiet'); await p.waitForSelector('.qsc-screen:not([hidden])');
    say(await p.$eval('#lvQuiet-big', e => e.textContent === 'Nothing needs doing right now.'), 'back in English, the quiet screen speaks English again');
    await p.keyboard.press('Escape');
    say(await p.$eval('#fab-thought', e => !e.title || e.title === 'Catch a thought'), 'back in English, the 💭 button is titled in English again');
    await p.evaluate(l => { LV.set('lang', l); LV.ui.bar(); }, lang);
    await shut();
    }

    /* ---------- build 224: the rooms made since the walk was first written ---------- */
    if (part(2)) {
    await shut();
    await step('the Menu', async () => { await p.click('#bar-menu'); await p.waitForSelector('.sheet .mn'); await p.waitForTimeout(200); });
    await shut();
    for (const k of ['terms', 'privacy', 'licence', 'news', 'notices']) await step('About, ' + k, async () => { await p.evaluate(() => LV.ui.about()); await p.waitForSelector('.cvt-row'); const r = await p.$('.cvt-row[data-open="' + k + '"]'); if (r) { await r.click(); await p.waitForTimeout(350); } });
    await shut();
    await step('the Settings page', async () => { await go('#/settings'); await p.waitForSelector('#settings-page .sp-room'); });
    const rooms = await p.$$eval('#sp-rooms .sp-room', l => l.map(e => e.getAttribute('data-room'))).catch(() => []);
    for (const r of rooms) await step('Settings, ' + r, async () => { await p.click('#sp-room-' + r); await p.waitForTimeout(200);
      const secs = await p.$$eval('#sp-sects .sp-sect', l => l.map(e => e.getAttribute('data-sec'))); for (const s of secs) { const k = await p.$('#sp-sect-' + s); if (k) { await k.click(); await p.waitForTimeout(120); await harvest('Settings, ' + r + ', ' + s); } } });
    await step('Settings, every setting at once', async () => { await p.click('#sp-all'); await p.waitForTimeout(300); });
    for (const k of ['signin', 'backup', 'own']) await step('Custodia, ' + k, async () => { await go('#/custodia?key=' + k + '&t=' + k); await p.waitForSelector('#custodia .cu-tag'); await p.waitForTimeout(250); });
    await step('Bring in, a guest', async () => { await go('#/history'); await p.click('#hist-bring-key'); await p.waitForSelector('.bi-sheet'); });
    await shut();
    for (const k of await p.evaluate(async () => { LV.status.open(); await new Promise(r => setTimeout(r, 300)); return [...document.querySelectorAll('[id^="cs-t-"]')].map(e => e.getAttribute('data-part')); }))
      await step('Status, ' + k, async () => { await p.evaluate(k => LV.status.open(k), k); await p.waitForSelector('#cs-pane[data-part="' + k + '"]', { timeout: 5000 }); await p.waitForTimeout(150); if (k === 'keep') { await p.click('#cs-bk-save'); await p.waitForTimeout(150); } });
    await shut();
    await step('the sky', async () => { await p.click('#bar-time').catch(() => p.evaluate(() => LV.sky && LV.sky.open && LV.sky.open())); await p.waitForSelector('.sky-sheet #sky-tiles'); await p.waitForTimeout(500); await p.evaluate(() => { document.querySelectorAll('.sky-sheet details').forEach(d => { d.open = true; }); }); });
    await shut();
    await step('the Author Studio', async () => { await p.evaluate(() => LV.studio.open()); await p.waitForSelector('#cv-studio'); await p.waitForTimeout(200); });
    for (const r of await p.$$eval('#cv-studio [id^="st-r-"]', l => l.map(e => e.getAttribute('data-room'))).catch(() => [])) await step('the Author Studio, ' + r, async () => { await p.evaluate(r => LV.studio.open(r), r); await p.waitForTimeout(r === 'editor' ? 900 : 250);
      if (r === 'adds') for (const t of await p.$$eval('#cv-studio [id^="st-lt-"]', l => l.map(e => e.id))) { await p.click('#' + t); await p.waitForTimeout(100); await harvest('the Author Studio, adds, ' + t); const a = await p.$('#cv-studio [id^="st-add-"]'); if (a) { await a.click(); await p.waitForTimeout(120); await harvest('the Author Studio, adds, ' + t + ', new'); await p.evaluate(r => LV.studio.open(r), r); } }
      if (r === 'words') { const f = await p.$('#st-findcard input'); if (f) { await f.fill({ fr: 'gard', ht: 'kenb', es: 'guard', pt: 'guard', it: 'conserv', nl: 'bewa', de: 'bewahr' }[lang]); await p.waitForTimeout(900); } } });
    await p.evaluate(() => LV.studio.close()); await shut();
    await step('Travel, before any trip', async () => { await go('#/travel'); await p.waitForFunction(() => LV.route().path === 'travel' && document.querySelector('#main input, main input, #view input')); await p.waitForTimeout(400); });
    const day = n => { const d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10); };
    await step('Travel, a trip', async () => { await go('#/travel?from=CDG&to=JFK&dep=' + day(40) + '&ret=' + day(50)); await p.waitForSelector('[id^="tv-tab-"]'); await p.waitForTimeout(500); });
    for (const t of await p.$$eval('[id^="tv-tab-"]', l => l.map(e => e.id)).catch(() => [])) await step('Travel, ' + t.slice(7), async () => { await p.click('#' + t); await p.waitForTimeout(400); });
    await step('Interpres', async () => { await go('#/interpres'); await p.waitForSelector('#ip-text'); await p.waitForTimeout(200); });
    await step('Interpres, a word', async () => { await go('#/interpres?q=house&from=en&to=fr'); await p.waitForSelector('#ip-dict', { timeout: 15000 }); await p.waitForTimeout(500); });
    await step('the Desk', async () => { await p.click('#bar-menu'); await p.waitForSelector('#mn-tabula'); await p.click('#mn-tabula'); await p.waitForSelector('#cv-deskbar'); await p.waitForTimeout(900); });
    await step('the Desk’s own list', async () => { await p.click('#cv-deskbar button[data-tab="__desk"]'); await p.waitForTimeout(300); });
    await go('#/home'); await p.waitForSelector('.home #q'); await p.evaluate(() => { const b = document.querySelector('#dtab-everyday,[id^="dtab-"]:not(#dtab-scholarly):not(#dtab-browse)'); if (b) b.click(); }); await p.waitForTimeout(300);
    await step('Home, its bookcase', async () => { const v = await p.$('.h175 .spine, .h175 [class*="spine"]'); if (v) { await v.click({ force: true }); await p.waitForTimeout(400); } });
    await shut();
    await step('Home, the browser’s page', async () => { await go('#/home'); await p.waitForSelector('#dtab-browse'); await p.click('#dtab-browse'); await p.waitForSelector('#cv-webhome'); await p.waitForTimeout(300); });
    }
    if (part(3)) {
    await p.evaluate(() => { const b = document.querySelector('#dtab-everyday,[id^="dtab-"]:not(#dtab-scholarly):not(#dtab-browse)'); if (b) b.click(); }); await p.waitForTimeout(300);
    for (const q of ['weather in London', '100 dollars in euros', 'time in Tokyo', 'sunrise in Paris', 'moon phase', 'holidays in France', 'roll 2 dice', 'timer 5 minutes', 'stopwatch', '#7d4f86', 'plot sin(x)', '12 * 7', '5 miles in km', 'days until 3 May', 'define lantern', 'flights from Paris to Rome', 'random number', 'calculator', 'breathing exercise', 'translate house into French'])
      await step('an answer: ' + q, async () => { await p.evaluate(q => LV.go('search', { q }), q); await p.waitForFunction(q => LV.route().p.q === q, q); await p.waitForTimeout(700); });
    /* the sign-in, from its form to its door, as an invented person */
    await step('protect: the form', async () => { await p.evaluate(() => LV.status.open('protect')); await p.waitForSelector('#st-protect'); await p.click('#st-protect'); await p.waitForSelector('#cvlSet'); });
    await step('protect: two passwords that differ', async () => { await p.fill('#cvlName', 'Mireille'); await p.fill('#cvlP1', 'lanterne-sous-la-pluie-7'); await p.fill('#cvlP2', 'another'); await p.click('#cvlSet button[type=submit]'); await p.waitForTimeout(250); });
    await step('protect: the ten words', async () => { await p.fill('#cvlP2', 'lanterne-sous-la-pluie-7'); await p.click('#cvlSet button[type=submit]'); await p.waitForSelector('#cvlWords', { timeout: 60000 }); });
    await step('protect: the words asked', async () => { const w = await p.$$eval('#cvlWords span', l => l.map(e => e.textContent)); await p.click('#cvlWrote'); await p.waitForSelector('#cvlCf'); await harvest('protect: the words asked');
      const n = (await p.$eval('#cvlCf', e => e.getAttribute('data-asked'))).split(',').map(Number); await p.fill('#cvlW1', w[n[0]]); await p.fill('#cvlW2', w[n[1]]); await p.click('#cvlCf button[type=submit]');
      await p.waitForFunction(() => { const d = document.getElementById('cvLockDoor'); return d && d.hidden && __cvLock.state().on; }, null, { timeout: 120000 }); await p.waitForTimeout(500); });
    await step('Status, protected', async () => { await p.evaluate(() => LV.status.open('protect')); await p.waitForSelector('#st-lock'); await p.waitForTimeout(200); });
    for (const k of ['signin', 'backup', 'own']) await step('Custodia, protected, ' + k, async () => { await shut(); await go('#/custodia?key=' + k + '&t=p' + k); await p.waitForSelector('#custodia .cu-tag'); await p.waitForTimeout(250); });
    await step('Bring in, signed in', async () => { await go('#/history'); await p.click('#hist-bring-key'); await p.waitForSelector('.bi-sheet'); await p.waitForTimeout(200); });
    unsaid = await p.evaluate(() => Object.keys(LV.missing || {}));                                // at the door the page holds nothing of Clavis but the door
    await step('the door', async () => { await shut(); await p.evaluate(() => LV.status.open('protect')); await p.click('#st-lock'); await p.waitForSelector('#cvLockDoor:not([hidden])'); await p.waitForTimeout(300); });
    await step('the door, a wrong password', async () => { await p.fill('#cvlPw', 'wrong'); await p.click('#cvlSign button[type=submit]'); await p.waitForFunction(() => { const e = document.querySelector('#cvLockDoor .cvl-err'); return e && !e.hidden && e.textContent.length > 3; }, null, { timeout: 60000 }); });
    await step('the door, the password forgotten', async () => { await p.click('#cvlForgot'); await p.waitForSelector('#cvlPhrase'); await harvest('the door, the password forgotten'); await p.fill('#cvlPhrase', 'one two three'); await p.click('#cvlFg button[type=submit]'); await p.waitForTimeout(700); });
    }
    const missing = unsaid || await p.evaluate(() => Object.keys(LV.missing || {}));
    if (lang !== 'fr') say(!missing.length, 'every line Clavis asked for has its ' + NAMEOF[lang] + (missing.length ? ': ' + missing.slice(0, 8).map(s => JSON.stringify(s)).join(', ') : ''));
    say(!found.size, (i5 < 0 ? 'no English left in ' : 'no English, French or Kreyòl left in ') + NAMEOF[lang] + ' (' + found.size + ')');
    for (const [k, w] of [...found].slice(0, 200)) console.log('      ' + JSON.stringify(k).slice(0, 110) + '   ← ' + w);
    say(!errs.length, 'no script errors' + (errs.length ? ': ' + errs[0] : ''));
    await ctx.close();
  }
  await b.close();
  console.log(fails ? `\n${fails} failed` : '\nall passed');
  process.exit(fails ? 1 : 0);
})();
