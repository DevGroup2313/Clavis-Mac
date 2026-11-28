/* Clavis build 142: Interpres, the translator. Her words (28 November 2026): "I also want a translator added into Clavis"; and Clavis's first,
   "I basically want my own alternative to Google without AI". Every answer is one people wrote, and says where it comes from; a machine's
   translation never shows. The sources answer from tests/mock.js (Wiktionary's pages as captured, Wikidata, Tatoeba, MyMemory, Apertium).
   node tests/t_interpres.js URL OUT_DIR */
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
  const path = () => p.evaluate(() => LV.route().path);
  const txt = sel => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, sel);
  const idle = async () => { await p.waitForFunction(() => !document.querySelector('#ip-wait'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(120); };
  const tr = async (q, from, to) => {
    await p.evaluate(([q, from, to]) => { const f = document.getElementById('ip-from'), t = document.getElementById('ip-to'); f.value = from; t.value = to; document.getElementById('ip-text').value = q; }, [q, from, to]);
    await p.click('#ip-go'); await idle();
  };

  // ---- the search box's phrasings, in her three languages ----
  const asks = await p.evaluate(() => [
    'translate house into French', 'translate maison from french to english', 'How do you say thank you in Haitian Creole?', 'what is cat in spanish',
    'the German word for house', 'traduire maison en anglais', 'traduction de bonjour en espagnol', 'comment dit-on merci en créole', 'tradui kay an angle',
    'kijan yo di mèsi an franse', 'maison en anglais', "translate 'carpe diem' into English", 'spanish for beginners', 'flights to spain', 'lantern',
    'the long list of all the things we did in french'].map(q => LV.interpres.ask(q)));
  const want = [['house', null, 'fr'], ['maison', 'fr', 'en'], ['thank you', null, 'ht'], ['cat', null, 'es'], ['house', null, 'de'], ['maison', null, 'en'], ['bonjour', null, 'es'],
    ['merci', null, 'ht'], ['kay', null, 'en'], ['mèsi', null, 'fr'], ['maison', null, 'en'], ['carpe diem', null, 'en'], null, null, null, null];
  want.forEach((w, i) => ok(w === null ? asks[i] === null : !!asks[i] && asks[i].text === w[0] && asks[i].from === w[1] && asks[i].to === w[2],
    'the search box reads ' + JSON.stringify(['translate house into French', 'translate maison from french to english', 'How do you say thank you in Haitian Creole?', 'what is cat in spanish',
      'the German word for house', 'traduire maison en anglais', 'traduction de bonjour en espagnol', 'comment dit-on merci en créole', 'tradui kay an angle', 'kijan yo di mèsi an franse',
      'maison en anglais', "translate 'carpe diem' into English", 'spanish for beginners', 'flights to spain', 'lantern', 'the long list of all the things we did in french'][i]) + ' as ' + JSON.stringify(asks[i])));

  // ---- the ways in: the Menu, Home, and the bar when it shows every key ----
  await p.click('#bar-menu'); await p.waitForSelector('#mn-interpres');
  const rooms = await p.$$eval('.mn-group[data-group="rooms"] .mn-row, [data-group="rooms"] .key[id^="mn-"]', els => els.map(e => e.id));
  ok(rooms.indexOf('mn-interpres') === rooms.indexOf('mn-travel') + 1, 'the Menu holds Interpres among the rooms, after Travel: ' + rooms.join(' '));
  ok(/Translate words and sentences/.test(await txt('#mn-interpres')), 'its line says what it does: ' + await txt('#mn-interpres'));
  await p.click('#mn-interpres'); await p.waitForSelector('#ip-text');
  ok(await path() === 'interpres' && /Interpres/.test(await txt('#crumbs')), 'it opens Interpres, with its way back: ' + await txt('#crumbs'));
  ok(await p.evaluate(() => document.getElementById('ip-from').value === 'auto' && document.getElementById('ip-to').value === 'fr'), 'it begins at Find the language, into French (Clavis in English)');
  ok(/Translate, with the words people wrote/.test(await txt('.ip-top h1')) && /No model and no guesswork/.test(await txt('.ip-lede')), 'its title, and its promise: no model, no guesswork');
  await p.waitForFunction(() => document.activeElement && document.activeElement.id === 'ip-text', null, { timeout: 3000 }).catch(() => {});
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id === 'ip-text'), 'the box is ready to type in');
  await p.evaluate(() => LV.go('home')); await p.waitForSelector('#home-interpres');
  await p.click('#home-interpres'); await p.waitForSelector('#ip-text');
  ok(await path() === 'interpres', 'Home has its key, on the desk folder beside Travel');
  await p.evaluate(() => { LV.set('bar', 'full'); }); await p.waitForTimeout(300);
  const bar = await p.evaluate(() => { const k = document.getElementById('bar-interpres'), bar = document.querySelector('.bar'), r = k && k.getBoundingClientRect(), br = bar.getBoundingClientRect();
    const keys = [...document.querySelectorAll('.bar .cluster .key')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect());
    return { shown: !!(k && k.offsetParent), inside: keys.every(x => x.right <= br.right + 1 && x.left >= br.left - 1), after: k && k.previousElementSibling && k.previousElementSibling.id };});
  ok(bar.shown && bar.inside && bar.after === 'bar-travel', 'with every key on the bar, Interpres stands after Travel, and the bar still holds every key: ' + JSON.stringify(bar));
  await p.evaluate(() => { LV.set('bar', 'simple'); }); await p.waitForTimeout(200);

  // ---- a word: every sense, with its gender, from the English Wiktionary (and its translations page) ----
  await tr('house', 'en', 'fr');
  ok(/maison/.test(await txt('#ip-best .ip-best-t')) && /f\./.test(await txt('#ip-best')) && /dictionary · Wiktionary/.test(await txt('#ip-best')), 'house into French: maison, f., from the dictionary: ' + await txt('#ip-best'));
  const dict = await txt('#ip-dict');
  ok(/human abode/.test(dict) && /dynastie/.test(dict) && /chambre/.test(dict), 'its senses, each with its own words (human abode, debating chamber, dynasty)');
  ok(/héberger/.test(dict) && /Verb/.test(dict), 'and the verb\'s senses, from the page itself: héberger');
  ok(mock.seen.some(u => /en\.wiktionary\.org\/w\/api\.php/.test(u) && /house%2Ftranslations|house\/translations/.test(u)), 'the translations subpage was read with the page, in one request');
  ok(/Written by Wiktionary's editors/.test(dict) && await p.$eval('#ip-dict .ip-from a', a => /en\.wiktionary\.org\/wiki\/house/.test(a.href)), 'it says who wrote it, and links the entry');
  await p.click('#ip-dict .ip-term'); await p.waitForTimeout(200);
  ok(/Copied/.test(await txt('#lv-toast')), 'a word pressed is copied');
  ok(/q=house/.test(await p.evaluate(() => location.hash)) && /to=fr/.test(await p.evaluate(() => location.hash)), 'the address keeps what is shown: ' + await p.evaluate(() => location.hash));
  await p.screenshot({ path: out + '/interpres-house.png', fullPage: true });

  // the same word into Kreyòl and into Latin
  await tr('house', 'en', 'ht');
  ok(/kay/.test(await txt('#ip-best .ip-best-t')), 'house into Kreyòl: kay');
  await tr('house', 'en', 'la');
  ok(/domus/.test(await txt('#ip-dict')) && /casa/.test(await txt('#ip-dict')), 'house into Latin: domus, casa');

  // a form of a word: its own word is looked up
  await tr('houses', 'en', 'fr');
  ok(/is a form of “house”/.test(await txt('#ip-dict')) && /maison/.test(await txt('#ip-dict')), 'houses: a form of house, and its words: ' + (await txt('#ip-dict .ip-note')));
  // no entry joins the two languages: through French, and said so
  await tr('library', 'en', 'es');
  ok(/biblioteca/.test(await txt('#ip-dict')) && /through French/.test(await txt('#ip-dict')), 'library into Spanish, through French, and said so');

  // ---- a French word, its language found ----
  await tr('maison', 'auto', 'en');
  ok(/Found: French/.test(await txt('#ip-found')), 'maison: its language found, French');
  ok(/house/.test(await txt('#ip-best .ip-best-t')) && /household/.test(await txt('#ip-dict')) && /Its meanings, in English/.test(await txt('#ip-dict')), 'into English: house, household, and its meanings in English');
  ok(/fr\.wiktionary\.org\/wiki\/maison/.test(await p.$eval('#ip-dict .ip-from a', a => a.href)), 'from the French Wiktionary, linked');
  await tr('maisons', 'fr', 'en');
  ok(/is a form of “maison”/.test(await txt('#ip-dict')), 'maisons: a form of maison (the French Wiktionary\'s plural, followed)');
  // the way back
  await tr('house', 'en', 'fr');
  await p.click('#ip-swap'); await idle();
  ok(await p.evaluate(() => document.getElementById('ip-from').value === 'fr' && document.getElementById('ip-to').value === 'en' && document.getElementById('ip-text').value === 'maison'), '⇄ swaps the languages and takes the translation back');
  ok(/house/.test(await txt('#ip-best .ip-best-t')), 'and translates it back: house');

  // ---- Kreyòl: a word that is also English, and the other language offered ----
  await tr('kay', 'auto', 'en');
  ok(/Found: Haitian Creole/.test(await txt('#ip-found')) && /house/.test(await txt('#ip-best .ip-best-t')), 'kay into English: found as Kreyòl, house');
  await tr('kay', 'auto', 'fr');
  ok(/Found: English/.test(await txt('#ip-found')) && await p.$('#ip-found .ip-alt[data-lang="ht"]'), 'kay into French: English first, with Haitian Creole offered: ' + await txt('#ip-found'));
  await p.click('#ip-found .ip-alt[data-lang="ht"]'); await idle();
  ok(await p.evaluate(() => document.getElementById('ip-from').value) === 'ht' && /Maison/.test(await txt('#ip-dict')) && /Its meanings, in French/.test(await txt('#ip-dict')), 'one press: from Kreyòl, Maison, from the French Wiktionary');

  // ---- a phrase: a person's translation first; the machine's never ----
  await tr('good morning', 'en', 'fr');
  ok(/Bonjour !/.test(await txt('#ip-best .ip-best-t')) && /Translated by a person · Tatoeba/.test(await txt('#ip-best')), 'good morning: a person\'s translation leads: ' + await txt('#ip-best'));
  const said = await txt('#ip-said');
  ok(/Good morning\./.test(said) && /Aiji/.test(said) && !/Bonne nuit/.test(said), 'the sentence, its translator named, and the translation not joined to it by hand left out');
  ok(await p.$eval('#ip-said .ip-a a', a => /tatoeba\.org\/sentences\/show\/\d+/.test(a.href)), 'each sentence linked to Tatoeba');
  const mem = await txt('#ip-mem');
  ok(/Bonjour/.test(mem) && /100% alike/.test(mem) && /MateCat/.test(mem), 'the translation memory: Bonjour, 100% alike, by MateCat');
  ok(!(await p.evaluate(() => document.body.textContent.includes('Bon matin'))), 'the machine\'s translation ("Bon matin") is nowhere on the page');
  ok(/bonjour/.test(await txt('#ip-dict')) && /formal/.test(await txt('#ip-dict')) && /bonne matinée/.test(await txt('#ip-dict')), 'the dictionary too: bonjour, and bonne matinée (formal)');
  ok(mock.seen.some(u => /mymemory\.translated\.net\/get\?.*mt=0/.test(u)), 'MyMemory is asked for people\'s translations only (mt=0)');
  const order = await p.$$eval('.ip-secs > section', s => s.map(x => x.id));
  ok(order[0] === 'ip-said', 'a person\'s exact translation stands first: ' + order.join(' '));
  ok(/Through Spanish/.test(await txt('#ip-rules')) && /a rough draft, to check/.test(await txt('#ip-rules')), 'the draft by rules comes last among the sources, through Spanish, called a draft');
  await p.screenshot({ path: out + '/interpres-phrase.png', fullPage: true });

  // ---- a sentence: no person has translated it, so the draft by rules, and each word one press away ----
  await tr('The library opens at nine.', 'en', 'fr');
  ok(/La bibliothèque ouvre à neuf heures\./.test(await txt('#ip-best .ip-best-t')) && /A draft by rules · Apertium/.test(await txt('#ip-best')), 'a sentence: the draft by rules, called so: ' + await txt('#ip-best'));
  ok(!(await p.$('#ip-mem')) && !(await p.evaluate(() => document.body.textContent.includes('machinale'))), 'MyMemory held only a machine\'s translation of it, and nothing of it shows');
  ok(!(await p.$('#ip-dict')), 'a sentence is not looked up whole in the dictionary');
  const wk = await p.$$eval('#ip-words .ip-wk', k => k.map(x => x.textContent));
  ok(wk.join(' ') === 'The library opens at nine', 'word by word: ' + wk.join(' · '));
  await p.click('#ip-words .ip-wk:nth-child(2)'); await p.waitForFunction(() => /biblioth/.test((document.getElementById('ip-spot') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  ok(/bibliothèque/.test(await txt('#ip-spot')), 'library, pressed: bibliothèque');
  await p.click('#ip-words .ip-wk:nth-child(5)'); await p.waitForFunction(() => /neuf/.test((document.getElementById('ip-spot') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  ok(/neuf/.test(await txt('#ip-spot')) && (await p.$$('#ip-words .ip-wk.on')).length === 1, 'nine, pressed: neuf (one word marked at a time)');

  // ---- a name: Wikidata ----
  await tr('Eiffel Tower', 'en', 'fr');
  ok(/tour Eiffel/.test(await txt('#ip-names')) && /tour de fer à Paris/.test(await txt('#ip-names')) && !/disambiguation/.test(await txt('#ip-names')), 'a name: tour Eiffel, with what it is (a disambiguation page left out)');
  ok(/tour Eiffel/.test(await txt('#ip-best .ip-best-t')), 'the name leads, above the draft by rules');

  // ---- MyMemory's share for the day spent, said plainly ----
  await tr('quota test', 'en', 'fr');
  ok(/free share for today is used up/.test(await txt('#ip-err-mymemory')), 'MyMemory\'s day spent: said plainly');

  // ---- the search box: the answer at the head of the results, then the room ----
  await p.evaluate(() => LV.go('search', { q: 'translate house into French' })); await p.waitForSelector('#ip-card', { timeout: 15000 });
  await p.waitForFunction(() => /maison/.test(document.getElementById('ip-card').textContent), null, { timeout: 10000 }).catch(() => {});
  ok(/Interpres · English → French/.test(await txt('#ip-card .q')) && /maison/.test(await txt('#ip-card')), 'a search for a translation answers at the head: ' + (await txt('#ip-card')).slice(0, 120));
  await p.screenshot({ path: out + '/interpres-card.png' });
  await p.click('#ip-open'); await p.waitForSelector('#ip-dict', { timeout: 15000 });
  ok(await path() === 'interpres' && await p.evaluate(() => document.getElementById('ip-text').value) === 'house', 'Open in Interpres takes the words with it');
  await p.evaluate(() => LV.go('search', { q: 'the weather in english' })); await p.waitForTimeout(1500);
  ok(!(await p.$('#ip-card')), 'words already in the language asked for bring no translation (the weather in English)');
  await p.evaluate(() => LV.go('search', { q: 'lantern' })); await p.waitForTimeout(1200);
  ok(!(await p.$('#ip-card')), 'an ordinary search brings none');

  // ---- in French and in Kreyòl ----
  await p.evaluate(() => LV.set('lang', 'fr')); await p.evaluate(() => LV.go('search', { q: 'maison en anglais' })); await p.waitForSelector('#ip-card', { timeout: 15000 });
  await p.waitForFunction(() => /house/.test(document.getElementById('ip-card').textContent), null, { timeout: 10000 }).catch(() => {});
  ok(/Français → Anglais/.test(await txt('#ip-card .q')) && /house/.test(await txt('#ip-card')) && /Ouvrir dans Interpres/.test(await txt('#ip-open')), 'in French: « maison en anglais » → house: ' + (await txt('#ip-card')).slice(0, 110));
  await p.evaluate(() => LV.go('interpres')); await p.waitForSelector('#ip-text');
  ok(/Traduire, avec les mots que des gens ont écrits/.test(await txt('.ip-top h1')) && /Traduire/.test(await txt('#ip-go')) && await p.$eval('#ip-to option[value="en"]', o => o.textContent) === 'Anglais', 'the room in French: its title, Traduire, Anglais');
  await p.evaluate(() => LV.set('lang', 'ht')); await p.evaluate(() => LV.go('search', { q: 'kijan yo di bonjou an angle' })); await p.waitForSelector('#ip-card', { timeout: 15000 });
  await p.waitForFunction(() => /good morning/.test(document.getElementById('ip-card').textContent), null, { timeout: 10000 }).catch(() => {});
  ok(/Kreyòl ayisyen → Angle/.test(await txt('#ip-card .q')) && /good morning/.test(await txt('#ip-card')), 'in Kreyòl: « kijan yo di bonjou an angle » → good morning: ' + (await txt('#ip-card')).slice(0, 110));
  await p.evaluate(() => LV.go('interpres')); await p.waitForSelector('#ip-text');
  ok(/Tradui, ak mo moun te ekri/.test(await txt('.ip-top h1')) && /Tradui/.test(await txt('#ip-go')) && await p.$eval('#ip-to option[value="en"]', o => o.textContent) === 'Angle', 'the room in Kreyòl: its title, Tradui, Angle');
  await p.evaluate(() => LV.set('lang', 'en'));

  // ---- what she has translated, kept: recent, and with no connection ----
  await p.evaluate(() => LV.go('interpres')); await p.waitForSelector('#ip-text'); await p.waitForTimeout(150);
  ok(/house · EN→FR/.test(await txt('#ip-recent')), 'her recent translations, one press each: ' + (await txt('#ip-recent')).slice(0, 120));
  await p.evaluate(() => { LV.S.offlineOnly = true; });
  const before = mock.seen.length;
  await tr('house', 'en', 'fr');
  ok(/maison/.test(await txt('#ip-best .ip-best-t')) && mock.seen.length === before, 'with no connection, a translation seen before comes back from this device');
  await tr('water', 'en', 'fr');
  ok(/needs a connection/.test(await txt('#ip-nothing')), 'one never seen says it needs a connection, and why');
  await p.evaluate(() => { LV.S.offlineOnly = false; });

  // ---- the address opens it again ----
  const p2 = await ctx.newPage(); await p2.goto(url + (url.includes('?') ? '&' : '?') + 'nosw#/interpres?q=house&from=en&to=fr'); await p2.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p2.waitForSelector('#ip-dict', { timeout: 15000 });
  ok(/maison/.test(await p2.textContent('#ip-best')), 'its address opens it again, translated');
  await p2.close();

  // ---- at night, and on a phone ----
  await p.evaluate(() => LV.set('dress', 'night')); await tr('good morning', 'en', 'fr'); await p.screenshot({ path: out + '/interpres-night.png', fullPage: true });
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.ip-best-t')).color !== getComputedStyle(document.querySelector('.ip-best')).backgroundColor), 'at night its words stand out on its card');
  await p.evaluate(() => LV.set('dress', 'auto'));
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(250);
  const narrow = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: innerWidth }));
  ok(narrow.sw <= narrow.w + 1, 'on a phone it fits, with nothing wider than the screen: ' + JSON.stringify(narrow));
  await p.screenshot({ path: out + '/interpres-phone.png', fullPage: true });
  await p.setViewportSize({ width: 1440, height: 900 });

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
