/* Clavis build 143: the gap with Google, first part. Her words (28 November 2026): "close the gap between Clavis and Google to achieve full
   and absolute parity in features and functions but make Clavis better and more refined". Money, the time anywhere, the sun, the moon,
   holidays, chance, colours, a timer and a stopwatch, graphs, and the Videos tab; every answer worked out here or read from a named source.
   node tests/t_facts.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'America/Port-au-Prince' });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const txt = sel => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, sel);
  const ask = async (q, sel, until) => { await p.evaluate(q => { document.querySelectorAll('.fx-card').forEach(e => e.remove()); LV.go('search', { q }); }, q); await p.waitForSelector(sel, { timeout: 10000 }).catch(() => {});
    if (until) await p.waitForFunction(([s, u]) => { const e = document.querySelector(s); return e && new RegExp(u).test(e.textContent); }, [sel, until], { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(150); return txt(sel); };

  // ---- the search box reads them, in her three languages ----
  const A = await p.evaluate(() => ['100 dollars in euros', '50 euros en gourdes', '100 dola an goud', '$20 to HTG', 'exchange rate dollar gourde', 'taux de change euro dollar', 'usd to eur', '1 000,50 € en dollars',
    'time in Tokyo', 'quelle heure est-il à Montréal', 'ki lè li ye Pòtoprens', 'time difference between Paris and Port-au-Prince', 'décalage horaire entre Paris et Tokyo',
    'sunrise in Oxford', 'coucher du soleil à Paris', 'solèy leve nan Pòtoprens', 'moon phase', 'pleine lune', 'faz lalin', 'holidays in Haiti', 'jours fériés en Haïti', 'jou ferye an Ayiti',
    'flip a coin', 'pile ou face', 'roll 2 dice', 'roll d20', 'lancer un dé', 'random number between 1 and 10', 'nimewo o aza ant 5 ak 9', '#7d4f86', 'rgb(255, 0, 0)', 'color picker',
    'timer 5 minutes', 'minuteur 10 min', 'stopwatch', 'chronomètre', 'graph sin(x)', 'y = x^2 - 3', 'tracer x^3',
    'spanish for beginners', 'pound to kg', 'holiday inn', 'sunset boulevard', 'draw a cat', 'lantern', 'kounye a'].map(q => { const a = LV.facts.ask(q); return a ? a.type + (a.from ? ':' + a.from + '>' + a.to + ':' + a.amount : '') + (a.place ? ':' + a.place : '') + (a.cc ? ':' + a.cc : '') : null; }));
  const W = ['money:USD>EUR:100', 'money:EUR>HTG:50', 'money:USD>HTG:100', 'money:USD>HTG:20', 'money:USD>HTG:1', 'money:EUR>USD:1', 'money:USD>EUR:1', 'money:EUR>USD:1000.5',
    'clock:Tokyo', 'clock:Montréal', 'clock:Pòtoprens', 'diff', 'diff', 'sun:Oxford', 'sun:Paris', 'sun:Pòtoprens', 'moon', 'moon', 'moon', 'holidays:HT', 'holidays:HT', 'holidays:HT',
    'coin', 'coin', 'dice', 'dice', 'dice', 'random', 'random', 'colour', 'colour', 'colour', 'timer', 'timer', 'stopwatch', 'stopwatch', 'graph', 'graph', 'graph',
    null, null, null, null, null, null, null];
  const bad = W.map((w, i) => A[i] === w ? null : i + ': ' + JSON.stringify(A[i]) + ' (wanted ' + JSON.stringify(w) + ')').filter(Boolean);
  ok(!bad.length, 'the search box reads 46 ways of asking, and leaves ordinary searches alone' + (bad.length ? ': ' + bad.join(' | ') : ''));

  // ---- money ----
  let t = await ask('100 dollars in euros', '#fx-money', 'European Central Bank');
  ok(/100 USD =/.test(t) && /91\.27 euros/.test(t), '100 dollars in euros: 91.27 euros: ' + t.slice(0, 90));
  ok(/European Central Bank's reference rate of 27 November 2026/.test(t) && /add their own margin/.test(t), 'the source and its date, and the banks\' margin said plainly');
  await p.fill('#fx-amt', '250'); await p.waitForFunction(() => /228\.16/.test(document.querySelector('#fx-money .fx-big').textContent), null, { timeout: 5000 }).catch(() => {});
  ok(/228\.16/.test(await txt('#fx-money .fx-big')), 'a new amount, converted at once: 250 USD = ' + await txt('#fx-money .fx-big'));
  await p.click('#fx-swap'); await p.waitForTimeout(300);
  ok(/EUR =/.test(await txt('#fx-money .fx-l')) && /US dollars/.test(await txt('#fx-money .fx-big')), 'the swap key turns it round: ' + await txt('#fx-money .fx-big'));
  await p.selectOption('#fx-to', 'HTG'); await p.waitForTimeout(400);
  t = await txt('#fx-money');
  ok(/Haitian gourdes/.test(t) && /Rates By Exchange Rate API/.test(t) && await p.$eval('#fx-money .fx-from a', a => a.href === 'https://www.exchangerate-api.com/'), 'the gourde, which the Bank does not publish: from ExchangeRate-API, credited as it asks: ' + (await txt('#fx-money .fx-big')));
  t = await ask('100 dola an goud', '#fx-money', 'goud|gourdes');
  ok(/13,118\.09|13 118,09|13118\.09/.test(t), '100 dola an goud: 13,118.09 gourdes (100 × 131.180875)');
  // the rates kept a day: with no connection they are still given, and said to be kept
  await p.evaluate(() => LV.db.all('cache').then(list => Promise.all(list.filter(v => /^facts\|(ecb|era)\|/.test(v.id)).map(v => { v.at = Date.now() - 864e5; return LV.db.put('cache', v); }))));
  await p.evaluate(() => { LV.S.offlineOnly = true; });
  t = await ask('100 dollars in euros', '#fx-money', 'Kept on this device');
  ok(/91\.27/.test(t) && /Kept on this device/.test(t), 'with no connection, the rate kept on this device, said so: ' + t.slice(0, 80));
  await p.evaluate(() => { LV.S.offlineOnly = false; });
  await p.screenshot({ path: out + '/facts-money.png' });

  // ---- the time anywhere ----
  await ask('time in Tokyo', '#fx-clock .fx-big', '\\d'); t = await txt('#fx-clock');
  ok(/UTC\+9/.test(t) && /14 h ahead of you/.test(t), 'time in Tokyo: UTC+9, 14 h ahead of Port-au-Prince: ' + t.slice(0, 100));
  await ask('ki lè li ye Pòtoprens', '#fx-clock .fx-big', '\\d'); t = await txt('#fx-clock');
  ok(/UTC−5/.test(t) && /same time as yours/i.test(t), 'ki lè li ye Pòtoprens: UTC−5, the same as hers here');
  await ask('time in Oxford', '#fx-clock .fx-big', '\\d'); t = await txt('#fx-clock');
  ok(/UTC\+0/.test(t) && /5 h ahead/.test(t), 'a city the device lists under another name, found by name: Oxford, UTC+0');
  await ask('time in Washington', '#fx-clock .fx-big', '\\d'); t = await txt('#fx-clock');
  ok(/Washington/.test(t) && /UTC−5/.test(t), 'a city the device does not list: Washington, from Clavis\'s own list of places');
  await ask('time in the United States', '#fx-clock .fx-zone:nth-child(6)', 'Honolulu'); t = await txt('#fx-clock');
  ok((await p.$$('#fx-clock .fx-zone')).length === 6 && /New York/.test(t) && /Honolulu/.test(t), 'a country with several clocks shows each: ' + (await p.$$('#fx-clock .fx-zone')).length);
  t = await ask('time difference between Paris and Port-au-Prince', '#fx-diff .fx-big', 'behind|ahead');
  ok(/Port-au-Prince is 6 h behind Paris/.test(t), 'the time difference: ' + t.slice(0, 80));
  await p.evaluate(() => LV.go('search', { q: 'time in a bottle' })); await p.waitForTimeout(1500);
  ok(!(await p.$('#fx-clock')), '"time in a bottle" is no place: no clock is shown');
  const ticks = await p.evaluate(() => new Promise(r => { LV.go('search', { q: 'time in Tokyo' }); setTimeout(() => { const a = document.querySelector('#fx-clock .fx-big').textContent; r(a); }, 900); }));
  ok(/^\d{2}:\d{2}$/.test(ticks), 'the clock shows hours and minutes: ' + ticks);

  // ---- the sun ----
  await ask('sunrise in Oxford', '#fx-sun .fx-sun2', 'Sunrise'); t = await txt('#fx-sun');
  const sun = await p.evaluate(() => { const r = [...document.querySelectorAll('#fx-sun .fx-sunt b')].map(b => b.textContent); return { r, on: document.querySelector('#fx-sun .fx-sunt.on .fx-sunl').textContent }; });
  ok(sun.r.length === 2 && sun.r.every(x => /^\d{2}:\d{2}$/.test(x)) && sun.on === 'Sunrise' && /Day length/.test(t), 'sunrise in Oxford: ' + sun.r.join(' and ') + ', with the day\'s length');
  const sunCheck = await p.evaluate(() => { const s = LV.facts._.sunDay(2024, 6, 21, 48.85341, 2.3488), f = d => d.toLocaleTimeString('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }); return f(s.rise) + ' ' + f(s.set); });
  ok(/^05:4[6-8] 21:5[6-9]$/.test(sunCheck), 'the sunrise equation, checked: Paris on 21 June 2024, ' + sunCheck + ' (published: 05:47 and 21:58)');
  await ask('sunset in Paris', '#fx-sun .fx-place', 'Paris'); await p.waitForSelector('#fx-sun .fx-sun2', { timeout: 8000 }).catch(() => {});
  ok(await p.$eval('#fx-sun .fx-sun2 .fx-sunt', e => e.classList.contains('on') && /Sunset/.test(e.textContent)), 'sunset asked: sunset first, marked');
  t = await ask('sunrise', '#fx-sun', 'Name a place');
  ok(/Name a place/.test(t), 'sunrise with no place and no weather place kept: it asks for one');

  // ---- the moon ----
  const meeus = await p.evaluate(() => [['2024-01-20', 0.5, '2024-01-25T17:54'], ['2024-01-05', 0, '2024-01-11T11:57'], ['2025-01-05', 0.5, '2025-01-13T22:27'], ['2025-01-20', 0, '2025-01-29T12:36']]
    .map(c => Math.abs(LV.facts._.nextPhase(new Date(c[0] + 'T00:00Z'), c[1]) - new Date(c[2] + ':00Z')) / 6e4));
  ok(meeus.every(m => m <= 2), 'Meeus\'s equations, checked against four published phases: within ' + Math.max(...meeus).toFixed(1) + ' minutes');
  t = await ask('moon phase', '#fx-moon svg.fx-moon');
  t = await txt('#fx-moon');
  ok(/(New moon|Waxing crescent|First quarter|Waxing gibbous|Full moon|Waning gibbous|Last quarter|Waning crescent)/.test(t) && /% lit/.test(t) && (await p.$$('#fx-moon .fx-list li')).length === 4, 'the moon tonight, drawn, with how much is lit and the next four phases');

  // ---- holidays ----
  await ask('holidays in Haiti', '#fx-hol .fx-hols', 'Noël'); t = await txt('#fx-hol');
  ok(/Haiti/.test(t) && /Jour des Aïeux/.test(t) && /Nager\.Date/.test(t), 'holidays in Haiti, from Nager.Date: ' + t.slice(0, 90));
  ok(await p.evaluate(() => { const n = document.querySelectorAll('#fx-hol li.next'), d = new Date(); return n.length === (d.getMonth() === 11 && d.getDate() > 28 ? 0 : 1); }), 'the next one marked (none is left in the last three days of the year)');
  t = await ask('jou ferye an Ayiti', '#fx-hol .fx-hols', 'Noël');
  ok(/Noël/.test(t), 'in Kreyòl: jou ferye an Ayiti');

  // ---- chance ----
  t = await ask('flip a coin', '#fx-luck .fx-big');
  ok(/^(Heads|Tails)$/.test(await txt('#fx-luck .fx-big')), 'a coin: ' + await txt('#fx-luck .fx-big'));
  t = await ask('roll 2 dice', '#fx-luck .fx-dice');
  const dice = await p.evaluate(() => { const d = [...document.querySelectorAll('#fx-luck .fx-die')].map(s => +s.getAttribute('aria-label')); return { d, total: document.querySelector('#fx-luck .fx-big').textContent }; });
  ok(dice.d.length === 2 && dice.d.every(v => v >= 1 && v <= 6) && dice.total === 'Total ' + (dice.d[0] + dice.d[1]), 'two dice, their faces drawn, and their total: ' + dice.d.join(' + ') + ' = ' + dice.total);
  const rolls = new Set(); for (let i = 0; i < 12; i++) { await p.click('#fx-again'); rolls.add(await txt('#fx-luck .fx-big')); }
  ok(rolls.size > 2, 'Roll again rolls again (' + rolls.size + ' different totals in 12)');
  t = await ask('random number between 1 and 10', '#fx-luck .fx-big');
  const rn = +(await txt('#fx-luck .fx-big'));
  ok(rn >= 1 && rn <= 10, 'a random number between 1 and 10: ' + rn);

  // ---- a colour ----
  t = await ask('#7d4f86', '#fx-colour .fx-codes');
  ok(/#7D4F86/.test(t) && /rgb\(125, 79, 134\)/.test(t) && /hsl\(290, 26%, 42%\)/.test(t), 'Wisteria\'s codes: ' + t.slice(0, 80));
  t = await ask('rgb(255, 0, 0)', '#fx-colour .fx-codes');
  ok(/#FF0000/.test(t), 'rgb(255, 0, 0) is #FF0000');

  // ---- a timer and a stopwatch ----
  t = await ask('timer 2 seconds', '#fx-timer #fx-time');
  await p.waitForFunction(() => document.querySelector('#fx-time.fx-ring'), null, { timeout: 6000 }).catch(() => {});
  ok(await p.$('#fx-time.fx-ring') && /Time is up/.test(await txt('#lv-toast')), 'a 2-second timer counts down, then says the time is up');
  t = await ask('stopwatch', '#fx-stopwatch #fx-time');
  await p.click('#fx-go'); await p.waitForTimeout(1300); const sw = await txt('#fx-time'); await p.click('#fx-go');
  ok(/^00:0[1-2]$/.test(sw), 'the stopwatch runs: ' + sw);
  await p.click('#fx-reset'); ok(await txt('#fx-time') === '00:00', 'and goes back to 00:00');

  // ---- a graph ----
  t = await ask('graph x^2 - 3', '#fx-graph canvas');
  await p.waitForTimeout(200);
  const g = await p.evaluate(() => { const f = LV.answers.fn('x^2 - 3'), c = document.getElementById('fx-canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) ink++; return { y3: f(3), ink }; });
  ok(g.y3 === 6 && g.ink > 2000, 'y = x² − 3 drawn (at x = 3, y = ' + g.y3 + ')');
  const box = await (await p.$('#fx-canvas')).boundingBox(); await p.mouse.move(box.x + box.width * 0.65, box.y + box.height / 2); await p.waitForTimeout(100);
  ok(/x = 3/.test(await txt('#fx-graph .fx-read')), 'the pointer reads the curve: ' + await txt('#fx-graph .fx-read'));
  await p.screenshot({ path: out + '/facts-graph.png' });

  // ---- the Videos tab ----
  await p.evaluate(() => LV.go('search', { q: 'lantern', t: 'videos' })); await p.waitForSelector('.vids .vtile', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  const v = await p.evaluate(() => [...document.querySelectorAll('.vids .vtile')].map(a => ({ t: a.querySelector('.vtitle').textContent, d: (a.querySelector('.vdur') || {}).textContent || '', s: a.querySelector('.vsrc').textContent })));
  ok(v.length >= 4 && v.some(x => /PeerTube · video\.example\.org/.test(x.s) && x.d === '12:34') && v.some(x => x.d === '1:02:05') && v.some(x => /Internet Archive/.test(x.s)), 'the Videos tab: ' + v.length + ' videos, from PeerTube, the Internet Archive and Commons, with their lengths');
  ok(!v.some(x => /^Live:/.test(x.t)), 'a live stream is left out');
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.tabs .tab')].map(e => e.id).join(' '));
  ok(/tab-images tab-videos tab-books/.test(tabs), 'the Videos tab stands among the first, after Images: ' + tabs);
  await p.screenshot({ path: out + '/facts-videos.png' });

  // ---- in French and in Kreyòl ----
  await p.evaluate(() => LV.set('lang', 'fr'));
  t = await ask('50 euros en gourdes', '#fx-money', 'gourdes');
  ok(/Devises/.test(t) && /gourdes haïtiennes/.test(t) && /50 EUR =/.test(t), 'in French: Devises, gourdes haïtiennes: ' + (await txt('#fx-money .fx-big')));
  t = await ask('pleine lune', '#fx-moon .fx-list');
  ok(/Pleine lune/.test(t) && /Nouvelle lune/.test(t), 'the moon in French');
  await p.evaluate(() => LV.set('lang', 'ht'));
  await ask('ki lè li ye Tokyo', '#fx-clock .fx-big', '\\d'); t = await txt('#fx-clock');
  ok(/^Lè a/.test(t) && /devan ou/.test(t), 'the time in Kreyòl: Lè a, devan ou');
  t = await ask('faz lalin', '#fx-moon .fx-list');
  ok(/Lalin plen/.test(t), 'the moon in Kreyòl: Lalin plen');
  await p.evaluate(() => LV.set('lang', 'en'));

  // ---- night, and a phone ----
  await p.evaluate(() => LV.set('dress', 'night')); await ask('moon phase', '#fx-moon svg'); await p.screenshot({ path: out + '/facts-night.png' });
  await p.evaluate(() => LV.set('dress', 'auto'));
  const ph = await ctx.newPage(); await ph.setViewportSize({ width: 390, height: 844 }); await ph.goto(url + (url.includes('?') ? '&' : '?') + 'nosw#/search?q=100+dollars+in+euros');
  await ph.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); await ph.waitForSelector('#fx-money .fx-from a, #fx-money .fx-from', { timeout: 10000 }); await ph.waitForTimeout(600);
  const nw = await ph.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: innerWidth }));
  ok(nw.sw <= nw.w + 1, 'on a phone the converter fits: ' + JSON.stringify(nw));
  await ph.screenshot({ path: out + '/facts-phone.png', fullPage: false }); await ph.close();

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
