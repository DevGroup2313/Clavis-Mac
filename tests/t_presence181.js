/* Clavis build 181: At the desk inside the Online key's Status panel (src/presence.js, src/status.js, src/side.js).
   Her words (29 November 2026): "I also want the the full "At the desk" status bar and panel added into the Online-Status panel on Clavis'
   top bar along with Custodia snd Clepsydra's entire system from both Carpe Diem and Ingenium." and "The sign-in/sign-out settings and
   function should also be wired into the Online panel on the top bar buttonto match Ingenium's top bar "At the desk" button. I want full
   and complete parity with Ingenium please."
   This test checks the Online key's dot and words; the status bar first in the panel; the five statuses with their lines, as Ingenium's;
   a status chosen (kept, shown, the focus kept on it, the arrows between them); the time gathered (a minute counted, a gap of more than five
   minutes not counted) and the Time report (today and the last seven days, a bar each, the tracked total, Back); Sync with Clepsydra (Deep
   in study runs Focus, Stepped away a short break, At the desk and Out of session stop the clock); a sprint started on its own marks In a
   session and gives the status back, also after Clavis opens again; At the desk stops running water without Sync; the Clepsydra's keys and
   its minutes on the bar; Custodia, the watch (on or off, its minutes held between 5 and 240); Who is using Clavis for a guest (Sign out
   explains, never pretends) and with a sign-in (Lock Clavis, Sign out, Manage the sign-in); the six parts still there; no green or red;
   French and Kreyòl; Night; and a phone.
   node tests/t_presence181.js URL     (the repository served over http, as the other tests: http://127.0.0.1:8177/clavis.html) */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const fresh = async (o) => {
    o = o || {};
    const ctx = await b.newContext({ viewport: o.viewport || { width: 1280, height: 900 }, timezoneId: 'Europe/London' });
    await mock.install(ctx, {});
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
      Object.assign({ door: false, lang: 'en' }, o.settings || {}));
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('page: ' + String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    const open = async (hash) => { await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw' + (hash || '')); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); };
    await open(o.hash);
    return { ctx, p, errs, open };
  };
  const status = async (p) => { await p.evaluate(() => LV.ui.closeSheet && LV.ui.closeSheet()); await p.click('#net'); await p.waitForSelector('#st-panel.cs'); await p.waitForTimeout(250); };
  const txt = (p, s) => p.evaluate(x => { const e = document.querySelector(x); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, s);
  const pres = (p) => p.evaluate(() => ({ id: LV.presence.current(), badge: (document.querySelector('#net .net-pres') || {}).getAttribute ? document.querySelector('#net .net-pres').getAttribute('data-pres') : null,
    run: LV.support.clep.state().running, phase: LV.support.clep.state().phase, stored: JSON.parse(localStorage.getItem('clavis_presence') || '{}') }));
  /* the clock moved on by some seconds, for the count only (the page's own Date.now is put back at once). The moves add up: the count
     keeps the moved time as its last, so a second move is measured from the first, as a real clock would be */
  const later = (p, sec) => p.evaluate(s => { const real = Date.now; window.__later = (window.__later || 0) + s; const off = window.__later * 1000;
    Date.now = () => real() + off; try { LV.presence.accrue(); } finally { Date.now = real; } }, sec);

  /* ---- 1. the Online key, and the status bar first in the panel ---- */
  let { ctx, p, errs, open } = await fresh();
  const K = await p.evaluate(() => { const n = document.getElementById('net'), d = n.querySelector('.net-pres'), r = d.getBoundingClientRect(), k = n.getBoundingClientRect();
    return { pres: d.getAttribute('data-pres'), label: n.getAttribute('aria-label') || '', tip: n.getAttribute('data-tip') || '', bg: getComputedStyle(d).backgroundColor,
      corner: r.right >= k.right - 2 && r.top <= k.top + 2, text: n.textContent.trim() }; });
  ok(K.pres === 'available' && K.bg === 'rgb(125, 79, 134)' && K.corner, 'the Online key wears the status’s dot at its corner, in Wisteria (' + K.bg + ')');
  ok(/^Online · At the desk · guest, nothing sealed$/.test(K.label) && /^Status: At the desk · guest, nothing sealed$/.test(K.tip) && K.text === 'Online',
    'the key still reads Online, and says the status aloud: ' + K.label);
  await status(p);
  const S = await p.evaluate(() => { const bar = document.getElementById('cs-t-desk'), tiles = [...document.querySelectorAll('#cs-tiles .cs-tile')];
    return { first: document.querySelector('#st-panel').children[1].id, pressed: bar.getAttribute('aria-pressed'), part: document.getElementById('cs-pane').getAttribute('data-part'),
      bar: bar.textContent.replace(/\s+/g, ' ').trim(), ids: tiles.map(t => t.id).join(), rows: new Set(tiles.map(t => t.offsetTop)).size, motto: document.getElementById('cs-motto').textContent,
      w: Math.round(bar.getBoundingClientRect().width), pw: Math.round(document.getElementById('cs-tiles').getBoundingClientRect().width) }; });
  ok(S.first === 'cs-desk' && S.pressed === 'true' && S.part === 'desk', 'Status opens on its status bar, first under the motto, with At the desk shown');
  ok(/^At the desk \d+ s today ▾$/.test(S.bar) && S.w === S.pw, 'the bar: the dot, the status, its time today, laid the whole width (' + S.bar + ')');
  ok(S.ids === 'cs-t-conn,cs-t-sources,cs-t-privacy,cs-t-protect,cs-t-keep,cs-t-copy' && S.rows === 2, 'the six parts are all still there, in two rows of three');
  ok(/^At the desk · Online · Guest · Not sealed$/.test(S.motto), 'the motto leads with the status: ' + S.motto);
  const rows = await p.$$eval('#cs-pane .pd-row', l => l.map(r => [r.id, r.getAttribute('aria-pressed'), r.querySelector('b').textContent, r.querySelector('small').textContent, r.querySelector('.pd-tick').textContent]));
  ok(rows.map(r => r[2]).join('|') === 'At the desk|Stepped away|Deep in study|In a session|Out of session', 'the five statuses, as Ingenium names them');
  ok(rows.map(r => r[3]).join('|') === 'Here and open to the day|A short pause; back soon|Focused; best left undisturbed|In a class or a meeting|Done for the day', 'each with its line, as Ingenium’s');
  ok(rows[0][1] === 'true' && rows[0][4] === '✓' && rows.slice(1).every(r => r[1] === 'false' && r[4] === ''), 'At the desk is the one held, with its tick');
  ok(/Time in each status is gathered quietly for the Time report\./.test(await txt(p, '#cs-pane')), 'the panel says the time is gathered quietly, as Ingenium’s does');
  const colours = await p.$$eval('#cs-pane .pd-row .pd-dot', l => l.map(d => { const c = getComputedStyle(d); return d.getAttribute('data-pres') === 'ooo' ? 'ring ' + c.boxShadow.match(/rgb\([^)]*\)/)[0] : c.backgroundColor; }));
  ok(colours.join('|') === 'rgb(125, 79, 134)|rgb(190, 156, 92)|rgb(163, 53, 77)|rgb(109, 32, 54)|ring rgb(133, 125, 143)', 'no green, no red: Wisteria, champagne, garnet, a deeper garnet, a graphite ring (' + colours.join(', ') + ')');

  /* ---- 2. a status chosen ---- */
  await p.click('#pd-busy'); await p.waitForTimeout(200);
  let R = await pres(p);
  ok(R.id === 'busy' && R.badge === 'busy' && R.stored.id === 'busy', 'Deep in study chosen: held, kept on the device, and on the Online key');
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id) === 'pd-busy' && await p.getAttribute('#pd-busy', 'aria-pressed') === 'true', 'the focus stays on the status pressed');
  ok(/^Deep in study/.test(await txt(p, '#cs-t-desk')) && /^Deep in study · Online/.test(await txt(p, '#cs-motto')), 'the bar and the motto follow');
  ok(!R.run, 'without Sync, Deep in study does not start the clock');
  await p.keyboard.press('ArrowDown'); ok(await p.evaluate(() => document.activeElement.id) === 'pd-meeting', 'the arrow moves to the next status');
  await p.keyboard.press('End'); ok(await p.evaluate(() => document.activeElement.id) === 'pd-ooo', 'End to the last');
  await p.keyboard.press('ArrowDown'); ok(await p.evaluate(() => document.activeElement.id) === 'pd-available', 'and round to the first');
  ok((await pres(p)).id === 'busy', 'moving does not choose: a press or Enter chooses');

  /* ---- 3. the time gathered, and the Time report ---- */
  await later(p, 125);
  let t = await p.evaluate(() => LV.presence.today('busy'));
  ok(t >= 124 && t <= 128, 'a little over two minutes in Deep in study are counted (' + Math.round(t) + ' s)');
  await later(p, 6 * 60);
  const t2 = await p.evaluate(() => LV.presence.today('busy'));
  ok(Math.abs(t2 - t) < 3, 'a gap of six minutes (a window closed or asleep) is not counted, as in Ingenium');
  /* a day three days back, laid in as the next start reads the store (the page writes its own count down as it closes, so a day laid in
     before the reload would be written over, as it should be) */
  await ctx.addInitScript(() => { try { const o = JSON.parse(localStorage.getItem('clavis_presence') || '{}'); o.log = o.log || {}; const d = new Date(); d.setDate(d.getDate() - 3);
    const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); o.log[k] = { available: 3600, away: 600 }; localStorage.setItem('clavis_presence', JSON.stringify(o)); } catch (e) {} });
  await open(); await status(p);
  await p.click('#pd-report'); await p.waitForSelector('#pd-r-week');
  const RP = await p.evaluate(() => ({ h: document.querySelector('#cs-pane .cs-h').textContent, l: document.querySelector('#cs-pane .cs-l').textContent,
    today: [...document.querySelectorAll('#pd-r-today .pd-rrow')].map(r => r.querySelector('.pd-rn').textContent + '=' + r.querySelector('.pd-rv').textContent),
    week: [...document.querySelectorAll('#pd-r-week .pd-rrow')].map(r => r.querySelector('.pd-rn').textContent + '=' + r.querySelector('.pd-rv').textContent + '=' + r.querySelector('.pd-rbar i').style.width),
    tot: [...document.querySelectorAll('.pd-total')].map(x => x.textContent), focus: document.activeElement.id }));
  ok(RP.h === '⏱ Time at the desk' && RP.l === 'Counted on this device while the app is open.', 'the Time report, as Ingenium heads it');
  ok(RP.today.length === 5 && /^Deep in study=2 min 0\d s$/.test(RP.today[2]), 'today, a row for each status: ' + RP.today.join(', '));
  ok(RP.week.length === 5 && /^At the desk=1 h 0[0-9] min=\d+%$/.test(RP.week[0]) && /^Stepped away=10 min 00 s=\d+%$/.test(RP.week[1]), 'the last seven days add the days before: ' + RP.week.slice(0, 3).join(', '));
  ok(RP.tot.length === 2 && /^Tracked total: /.test(RP.tot[0]) && /^Tracked total: 1 h 1\d min$/.test(RP.tot[1]), 'and each section its tracked total: ' + RP.tot.join(' · '));
  ok(RP.focus === 'pd-back', 'the focus goes to Back');
  await p.click('#pd-back'); await p.waitForSelector('#pd-report');
  ok(await p.evaluate(() => document.activeElement.id) === 'pd-report' && await p.$$eval('#cs-pane .pd-row', l => l.length) === 5, 'Back to your status: the five statuses again, the focus on the Time report key');

  /* ---- 4. Sync with Clepsydra, and a sprint that marks In a session ---- */
  await p.click('#pd-available'); await p.waitForTimeout(150);
  ok(/Deep in study runs Focus and Stepped away a short break\. At the desk and Out of session stop the clock\./.test(await txt(p, '#pd-sync')), 'Sync with Clepsydra, with Ingenium’s line');
  await p.click('#pd-sync .key[data-v="1"]'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => LV.presence.sync()) && !(await pres(p)).run, 'Sync on: At the desk leaves the clock still');
  await p.click('#pd-busy'); await p.waitForTimeout(250);
  R = await pres(p);
  ok(R.run && R.phase === 'focus', 'Deep in study runs Focus');
  ok(R.id === 'meeting' && R.stored.prev === 'busy', 'and the running sprint marks In a session, keeping Deep in study to give back (as Ingenium)');
  ok(/In a session/.test(await txt(p, '#cs-t-desk')) && /Focus · \d+ min left/.test(await txt(p, '#cs-t-desk')), 'the bar carries the Clepsydra’s minutes: ' + await txt(p, '#cs-t-desk'));
  ok(/^Focus · \d+ min left$/.test(await txt(p, '#pd-clep-line')) && /Pause/.test(await txt(p, '#pd-clep-go')), 'the Clepsydra’s line and its Pause key');
  await p.click('#pd-away'); await p.waitForTimeout(250);
  R = await pres(p);
  ok(R.run && R.phase === 'break' && R.id === 'away', 'Stepped away runs a short break, and stays Stepped away');
  await p.click('#pd-ooo'); await p.waitForTimeout(250);
  R = await pres(p);
  ok(!R.run && R.id === 'ooo', 'Out of session stops the clock');
  await p.click('#pd-sync .key[data-v="0"]'); await p.waitForTimeout(150);
  await p.click('#pd-available'); await p.waitForTimeout(150);
  await p.click('#pd-clep-reset'); await p.click('#pd-clep-go'); await p.waitForTimeout(250);
  R = await pres(p);
  ok(R.run && R.id === 'meeting', 'Sync off: a sprint started here still marks In a session');
  ok(await p.evaluate(() => document.activeElement.id) === 'pd-clep-go', 'the focus stays on Start, now Pause');
  await p.click('#pd-clep-go'); await p.waitForTimeout(250);
  R = await pres(p);
  ok(!R.run && R.id === 'available', 'paused, the status is given back: At the desk');
  await p.click('#pd-busy'); await p.click('#pd-clep-go'); await p.waitForTimeout(200);
  await p.click('#pd-available'); await p.waitForTimeout(250);
  R = await pres(p);
  ok(!R.run && R.id === 'available', 'without Sync, At the desk still stops running water, as in Ingenium');
  /* a sprint running when Clavis closes */
  await p.click('#pd-busy'); await p.click('#pd-clep-go'); await p.waitForTimeout(200);
  ok((await pres(p)).id === 'meeting', 'a sprint runs: In a session');
  await open(); await p.waitForTimeout(300);
  R = await pres(p);
  ok(!R.run && R.id === 'busy' && R.badge === 'busy', 'Clavis opened again: the water is still, and Deep in study is given back');

  /* ---- 5. Custodia, the watch ---- */
  await status(p);
  ok(/Custodia · the watch/.test(await txt(p, '#cs-pane')) && /Custodia watches the clock so you can forget it\./.test(await txt(p, '#cs-pane')), 'Custodia, the watch, with its line');
  await p.click('#pd-guard .key[data-v="0"]'); ok(await p.evaluate(() => LV.S.clepGuard === false), 'Guard my focus stretches: off');
  await p.click('#pd-guard .key[data-v="1"]'); ok(await p.evaluate(() => LV.S.clepGuard === true), 'and on again');
  await p.fill('#pd-guard-min', '2'); await p.press('#pd-guard-min', 'Tab'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => LV.S.clepGuardMin) === 5 && await p.inputValue('#pd-guard-min') === '5', 'Speak after: held to five minutes at least');
  await p.fill('#pd-guard-min', '35'); await p.press('#pd-guard-min', 'Tab'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => LV.S.clepGuardMin) === 35, 'and thirty-five kept');
  await p.click('#pd-clep-open'); await p.waitForSelector('.clep-card');
  ok(await p.evaluate(() => document.querySelectorAll('.clep-card .clep-num')[4].value) === '35', 'the Clepsydra’s own card shows the same minutes');
  await p.keyboard.press('Escape');

  /* ---- 6. Who is using Clavis: a guest ---- */
  await status(p);
  ok(/Who is using Clavis/.test(await txt(p, '#cs-pane')) && /^· Guest No sign-in: nothing kept here is sealed$/.test(await txt(p, '#pd-who')), 'Who is using Clavis: a guest, and nothing sealed');
  await p.click('#pd-out'); await p.waitForSelector('#pd-out-note');
  ok(/nothing to seal, so Clavis cannot sign you out\. Protect this copy with a sign-in first/.test(await txt(p, '#pd-out-note')) && await p.evaluate(() => !document.getElementById('cvLockDoor') || document.getElementById('cvLockDoor').hidden),
    'Sign out, for a guest, says why it cannot, and offers the sign-in first: it never pretends');
  ok(await p.evaluate(() => document.activeElement.id) === 'pd-out' && await p.getAttribute('#pd-out', 'aria-expanded') === 'true', 'the focus stays on Sign out, which says it opened the note');
  await p.click('#pd-protect'); await p.waitForSelector('#cvlSet');
  ok(true, 'Protect this copy with a sign-in opens the sign-in’s own form');
  /* ---- 7. with a sign-in ---- */
  await p.fill('#cvlName', 'Mireille'); await p.fill('#cvlP1', 'lantern-river-58'); await p.fill('#cvlP2', 'lantern-river-58'); await p.click('#cvlSet button[type=submit]');
  await p.waitForSelector('#cvlWords'); const words = await p.$$eval('#cvlWords span', l => l.map(e => e.textContent)); await p.click('#cvlWrote'); await p.waitForSelector('#cvlCf');
  const asked = (await p.$eval('#cvlCf', e => e.getAttribute('data-asked'))).split(',').map(Number); await p.fill('#cvlW1', words[asked[0]]); await p.fill('#cvlW2', words[asked[1]]); await p.click('#cvlCf button[type=submit]');
  await p.waitForFunction(() => { const d = document.getElementById('cvLockDoor'); return d && d.hidden && __cvLock.state().on; }, null, { timeout: 120000 });
  ok(/^CV1\./.test(await p.evaluate(() => localStorage['clavis_presence'] || '')) && await p.evaluate(() => JSON.parse(localStorage.getItem('clavis_presence')).id) === 'busy',
    'with a sign-in, the time log is sealed on the device with everything else, and reads as it was inside the app');   // named access: the stored text itself, past the seal
  await status(p);
  ok(/^M Mireille In use$/.test(await txt(p, '#pd-who')), 'Who is using Clavis: Mireille, in use');
  ok(await p.isVisible('#pd-lock') && await p.isVisible('#pd-out') && await p.isVisible('#pd-manage'), 'Lock Clavis, Sign out and Manage the sign-in, as Ingenium’s Status key has them');
  K.after = await p.evaluate(() => document.getElementById('net').getAttribute('aria-label'));
  ok(/^Online · Deep in study · signed in as Mireille$/.test(K.after), 'the Online key says who is signed in: ' + K.after);
  await p.click('#pd-manage'); await p.waitForSelector('#cs-pane[data-part="protect"]');
  ok(await p.isVisible('#st-idle') && await p.getAttribute('#cs-t-desk', 'aria-pressed') === 'false' && await p.getAttribute('#cs-t-protect', 'aria-pressed') === 'true', 'Manage the sign-in opens Protection, its settings at hand');
  await p.click('#cs-t-desk'); await p.waitForSelector('#pd-lock'); await p.click('#pd-out');
  await p.waitForSelector('#cvLockDoor:not([hidden])');
  ok(await p.$eval('.cvl-why', e => /^Signed out\./.test(e.textContent)), 'Sign out signs out: the door says Signed out.');
  await p.fill('#cvlPw', 'lantern-river-58'); await p.click('#cvlSign button[type=submit]'); await p.waitForFunction(() => window.LV && LV.ui && window.__cvReady === true, null, { timeout: 60000 });
  ok(await p.evaluate(() => LV.presence.current()) === 'busy', 'signed in again: the status is as it was');
  await status(p); await p.click('#pd-lock'); await p.waitForSelector('#cvLockDoor:not([hidden])');
  ok(await p.$eval('.cvl-why', e => /^Locked\./.test(e.textContent)), 'Lock Clavis locks: the door says Locked.');
  ok(!errs.length, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();

  /* ---- 8. French and Kreyòl ---- */
  for (const [lang, names, head, out] of [['fr', 'À mon bureau|Absent un moment|En pleine étude|En séance|Hors séance', 'Votre statut', 'Qui utilise Clavis'],
                                          ['ht', 'Sou biwo a|Soti yon ti moman|Plonje nan etid|Nan yon seyans|Andeyò seyans', 'Estati ou', 'Kiyès k ap sèvi ak Clavis']]) {
    ({ ctx, p, errs, open } = await fresh({ settings: { lang } }));
    await status(p);
    const L = await p.evaluate(() => ({ names: [...document.querySelectorAll('#cs-pane .pd-row b')].map(b => b.textContent).join('|'), h: document.querySelector('#cs-pane .cs-h').textContent,
      all: document.getElementById('cs-pane').textContent + ' ' + document.getElementById('cs-t-desk').textContent, missing: Object.keys(LV.missing || {}) }));
    ok(L.names === names && L.h === head && L.all.includes(out), lang + ': the statuses, the head and Who is using Clavis in its own words');
    ok(!/\b(At the desk|Stepped away|Deep in study|Time report|Sync with|Who is using|Guard my|today)\b/.test(L.all) && !L.missing.length, lang + ': no English left' + (L.missing.length ? ': ' + L.missing.slice(0, 3).join(' | ') : ''));
    await p.click('#pd-report'); await p.waitForSelector('#pd-r-week');
    ok(!/\b(Time at the desk|Counted on|Today|Last 7 days|Tracked total)\b/.test(await txt(p, '#cs-pane')), lang + ': the Time report in its own words too');
    ok(!errs.length, lang + ': no script errors');
    await ctx.close();
  }

  /* ---- 9. Night, and a phone ---- */
  ({ ctx, p, errs, open } = await fresh({ settings: { dress: 'night', dressHold: 1 } }));
  await status(p);
  const N = await p.evaluate(() => ({ dot: getComputedStyle(document.querySelector('#cs-pane .pd-row[data-pres="available"] .pd-dot')).backgroundColor,
    badge: getComputedStyle(document.querySelector('#net .net-pres')).backgroundColor, ink: getComputedStyle(document.querySelector('#cs-t-desk .pd-bt b')).color }));
  ok(N.dot === 'rgb(195, 166, 214)' && N.badge === 'rgb(195, 166, 214)', 'Night: the dots in Night’s Wisteria (' + N.dot + ')');
  ok(/^rgb\((2[0-5]\d), (2[0-5]\d|1[6-9]\d), (2[0-5]\d)\)$/.test(N.ink), 'Night: the bar’s status reads light on dark (' + N.ink + ')');
  await ctx.close();
  ({ ctx, p, errs, open } = await fresh({ viewport: { width: 390, height: 844 } }));
  await status(p);
  const PH = await p.evaluate(() => { const sh = document.querySelector('.sheet.cs-sheet'), bar = document.getElementById('cs-t-desk');
    const over = [...sh.querySelectorAll('#cs-pane *, #cs-desk *')].filter(e => e.getBoundingClientRect().right > sh.getBoundingClientRect().right + 1).map(e => e.className || e.tagName);
    return { over: over.slice(0, 4), sw: sh.scrollWidth <= sh.clientWidth + 1, bar: bar.getBoundingClientRect().height }; });
  ok(!PH.over.length && PH.sw && PH.bar < 80, 'a phone: the bar and the part fit, nothing runs off the side' + (PH.over.length ? ': ' + PH.over.join(', ') : ''));
  ok(!errs.length, 'no script errors on a phone or at night');
  await ctx.close();

  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
