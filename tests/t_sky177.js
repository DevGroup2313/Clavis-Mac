/* Clavis build 177: the live time on the top bar, and the sky and the day it opens (src/sky.js).
   Her words (29 November 2026): "I want the live time added as a third button to Clavis' top bar", and "I want the Sky page and all of its
   functions to be added from Carpe Diem to Clavis ... I want you to make clicking on the live time to open up the Sky page panel".
   This test checks the key and its place on the bar; the hour it reads (the device's, then a chosen zone's), its turn on the minute and the
   Clepsydra's minutes beside it; the sheet and each of Carpe Diem's parts in it (the seven skies and the look each sets, the look given back,
   your own skies with their moods, removing and restoring, the season, the country and hemisphere, the time zone, the shape of today and
   your own lines, the season's line for the sky, in Clavis's own words since build 220, tests/t_sky220.js); Clavis's two rules (Still stays still, a look chosen by hand is kept); that every choice,
   and the Clepsydra's own settings, are kept after a new start; the three languages; Night; and a phone.
   node tests/t_sky177.js URL     (the repository served over http, as the other tests: http://127.0.0.1:8177/clavis.html) */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const hhmm = (zone, d) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d || new Date());
(async () => {
  const b = await chromium.launch();
  const fresh = async (o) => {
    o = o || {};
    const ctx = await b.newContext({ viewport: o.viewport || { width: 1280, height: 900 }, timezoneId: o.tz || 'Europe/London' });
    await mock.install(ctx, {});
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
      Object.assign({ door: false, lang: 'en' }, o.settings || {}));
    if (o.clock) await ctx.clock.install({ time: o.clock });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('page: ' + String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    const open = async () => { await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); };
    await open();
    return { ctx, p, errs, open };
  };
  const S = (p) => p.evaluate(() => ({ sky: LV.S.sky, dress: LV.S.dress, motion: LV.S.motion, prev: LV.S.skyPrev, dataDress: document.documentElement.getAttribute('data-dress'),
    dataMotion: document.documentElement.getAttribute('data-motion') }));
  const sheet = async (p) => { if (!(await p.$('.sky-sheet'))) { await p.click('#bar-time'); await p.waitForSelector('.sky-sheet #sky-tiles'); await p.waitForTimeout(900); } };
  const press = async (p, sel) => { await p.evaluate(s => document.querySelector(s).click(), sel); await p.waitForTimeout(60); };

  /* ---- 1. the key on the bar ---- */
  let { ctx, p, errs, open } = await fresh();
  const bar = await p.evaluate(() => { const k = document.getElementById('bar-time');
    return { tag: k && k.tagName, cls: k && k.className, txt: k && k.querySelector('.bt-t').textContent, pop: k && k.getAttribute('aria-haspopup'), label: k && k.getAttribute('aria-label'),
      tip: k && k.getAttribute('data-tip'), order: [...document.querySelectorAll('.bar .cluster .key, .bar .cluster .net')].filter(e => e.offsetParent).map(e => e.id).join(' ') }; });
  ok(bar.tag === 'BUTTON' && /\bkey\b/.test(bar.cls) && bar.pop === 'dialog', 'the live time is a key of the bar, and says it opens a panel (' + bar.cls + ')');
  ok(bar.order === 'bar-fold net bar-time bar-menu', 'on the simple bar it is the third key, between Online and the Menu (' + bar.order + ')');
  const dev = hhmm('Europe/London');
  ok(bar.txt === dev || bar.txt === hhmm('Europe/London', new Date(Date.now() - 60000)), 'it reads the device\'s hour, HH:MM (' + bar.txt + ', the device: ' + dev + ')');
  ok(/^The time, \d\d:\d\d\. Open the sky and the day$/.test(bar.label) && /Press it for the sky and the day/.test(bar.tip), 'its name and its tip say what it is and what it opens (' + bar.label + ')');
  /* the full bar: beside Online, before the rooms */
  await p.evaluate(() => { LV.set('bar', 'full'); });
  await p.evaluate(() => { LV.S.bar = 'full'; LV.dress(); LV.ui.bar(); });
  const full = await p.evaluate(() => { const k = document.getElementById('bar-time'), n = document.getElementById('net'); return !!k && n.nextElementSibling === k; });
  ok(full, 'on the full bar it stands beside Online');
  await p.evaluate(() => { LV.S.bar = 'simple'; LV.save(); LV.dress(); LV.ui.bar(); });

  /* ---- 2. the sheet ---- */
  await p.click('#bar-time'); await p.waitForSelector('.sky-sheet #sky-tiles'); await p.waitForTimeout(900);
  const sh = await p.evaluate(() => { const s = document.querySelector('.sky-sheet');
    return { title: s.querySelector('#sheet-title').textContent, motto: s.querySelector('#sky-motto').textContent, time: s.querySelector('#sky-time').textContent,
      date: s.querySelector('#sky-date').textContent, greet: s.querySelector('#sky-greet').textContent, vibe: s.querySelector('#sky-vibe').textContent,
      tiles: [...s.querySelectorAll('.sky-tile')].map(t => t.id), pressed: [...s.querySelectorAll('.sky-tile[aria-pressed="true"]')].map(t => t.id),
      season: [...s.querySelectorAll('#sky-season .key')].map(k => k.textContent), country: s.querySelectorAll('#sky-country option').length, tz: s.querySelectorAll('#sky-tz option').length,
      shape: [...s.querySelectorAll('#sky-shape .key')].map(k => k.textContent), look: s.querySelector('#sky-look').checked, focus: document.activeElement && document.activeElement.id,
      medals: s.querySelectorAll('.sky-tile .cs-medal svg').length, xs: s.querySelectorAll('.sky-x').length }; });
  ok(sh.title === 'The sky and the day', 'the live time opens the sky and the day (' + sh.title + ')');
  ok(/^[IVXLCDM]+ · [A-Z]+ · [IVXLCDM]+ · (VER|AESTAS|AVTVMNVS|HIEMS)$/.test(sh.motto), 'the day in Latin capitals with the season\'s Latin name (' + sh.motto + ')');
  ok(/^\d\d:\d\d$/.test(sh.time) && /\d{4} · London$/.test(sh.date), 'the face carries the hour and the date in the device\'s zone (' + sh.time + ', ' + sh.date + ')');
  ok(sh.greet === 'Your desk is ready' && sh.vibe.length > 20, 'the day\'s line and the season\'s line (' + sh.greet + ' / ' + sh.vibe + ')');
  ok(sh.tiles.join(' ') === 'sky-none sky-sunny sky-windy sky-gloomy sky-rainy sky-stormy sky-hot sky-night', 'No sky and Carpe Diem\'s seven skies, in its order (' + sh.tiles.join(' ') + ')');
  ok(sh.pressed.join() === 'sky-none' && sh.focus === 'sky-none', 'with no sky worn, No sky is pressed and has the focus');
  ok(sh.medals === 8 && sh.xs === 7, 'each sky has its medallion, and each of the seven a key to remove it');
  ok(sh.season.join(',') === 'Auto,Spring,Summer,Autumn,Winter', 'the season: Auto, Spring, Summer, Autumn, Winter');
  ok(sh.country === 29 && sh.tz >= 19, 'the country (Carpe Diem\'s 27, Choose and Other) and the time zone (this device and the zones) (' + sh.country + ', ' + sh.tz + ')');
  ok(sh.shape.join(',') === 'None,Research,Reading,Recovery,Deadline' && sh.look === true, 'the shape of today, and the sky\'s hold on the look, on at first');

  /* ---- 3. the skies and the look ---- */
  const s0 = await S(p);
  await press(p, '#sky-sunny'); let s1 = await S(p);
  ok(s1.sky === 'sunny' && s1.dataDress === 'day' && s1.motion === 'full', 'Sunny: Day with full motion, as Carpe Diem\'s (' + JSON.stringify(s1) + ')');
  ok(s1.prev && s1.prev.dress === s0.dress && s1.prev.motion === s0.motion, 'the look from before is kept to be given back (' + JSON.stringify(s1.prev) + ')');
  await press(p, '#sky-night'); let s2 = await S(p);
  ok(s2.sky === 'night' && s2.dataDress === 'night' && s2.motion === 'calm', 'Night: Night with calm motion (' + s2.dataDress + ', ' + s2.motion + ')');
  ok(s2.prev && s2.prev.dress === s0.dress, 'a second sky keeps the look from before the first');
  for (const [id, want] of [['gloomy', { motion: 'calm' }], ['rainy', { motion: 'calm' }], ['stormy', { motion: 'calm' }], ['hot', { dress: 'day', motion: 'calm' }], ['windy', { dress: 'day', motion: 'full' }]]) {
    await press(p, '#sky-' + id); const s = await S(p);
    ok(s.sky === id && s.motion === want.motion && (!want.dress || s.dress === want.dress), id + ' sets ' + JSON.stringify(want) + ' (' + s.dress + ', ' + s.motion + ')');
  }
  await press(p, '#sky-windy'); let s3 = await S(p);
  ok(s3.sky === '' && s3.dress === s0.dress && s3.motion === s0.motion && !s3.prev, 'pressing the worn sky again lets it go and gives back the look (' + s3.dress + ', ' + s3.motion + ')');
  const barG = async () => p.evaluate(() => { const g = document.querySelector('#bar-time .bt-g'); return { hid: g.hasAttribute('hidden'), svg: !!g.querySelector('svg'), tip: document.getElementById('bar-time').getAttribute('data-tip') }; });
  await press(p, '#sky-rainy'); let g1 = await barG();
  ok(!g1.hid && g1.svg && /Rainy/.test(g1.tip), 'a worn sky lends the live time a small drawing of itself, and its name to the tip');
  await press(p, '#sky-none'); let g2 = await barG();
  ok(g2.hid && !/Rainy/.test(g2.tip), 'No sky leaves the live time plain');
  /* Still stays still */
  await p.evaluate(() => LV.set('motion', 'still'));
  await press(p, '#sky-sunny'); let s4 = await S(p);
  ok(s4.sky === 'sunny' && s4.motion === 'still' && s4.dataDress === 'day', 'a sky never stirs a Clavis held Still (Sunny: Day, the motion still Still)');
  await press(p, '#sky-sunny'); await p.evaluate(() => LV.set('motion', 'full'));
  /* a part of the look chosen by hand is hers; the part a sky took is given back */
  await press(p, '#sky-night'); await p.evaluate(() => LV.set('dress', 'day'));
  let s5 = await S(p);
  ok(s5.prev && !('dress' in s5.prev) && s5.prev.motion === 'full', 'choosing Day by hand while Night is worn makes the dress hers, and the motion the sky took is still kept (' + JSON.stringify(s5.prev) + ')');
  await press(p, '#sky-night'); let s6 = await S(p);
  ok(s6.sky === '' && s6.dress === 'day' && s6.motion === 'full' && !s6.prev, 'letting the sky go keeps the Day she chose and gives back the motion (' + s6.dress + ', ' + s6.motion + ')');
  await p.evaluate(() => LV.set('dress', 'auto'));
  await press(p, '#sky-night'); await p.evaluate(() => LV.set('dress', 'day'));
  await press(p, '#sky-stormy'); await press(p, '#sky-night'); await press(p, '#sky-night');
  let s6b = await S(p);
  ok(s6b.sky === '' && s6b.dress === 'day' && s6b.motion === 'full' && !s6b.prev, 'a Day she chose, then turned to Night by a later sky, is given back as she chose it (' + s6b.dress + ', ' + s6b.motion + ')');
  await p.evaluate(() => LV.set('dress', 'auto'));
  /* the hold switched off */
  await p.evaluate(() => { const c = document.getElementById('sky-look'); c.checked = false; c.dispatchEvent(new Event('change')); });
  await press(p, '#sky-night'); let s7 = await S(p);
  ok(s7.sky === 'night' && s7.dress === 'auto' && s7.motion === 'full', 'with the switch off, a sky is worn for its lines and leaves the look alone');
  await p.evaluate(() => { const c = document.getElementById('sky-look'); c.checked = true; c.dispatchEvent(new Event('change')); });
  let s8 = await S(p); ok(s8.dataDress === 'night' && s8.motion === 'calm', 'switched on again, the worn sky sets the look');
  await press(p, '#sky-night');

  /* ---- 4. your own skies; removing and restoring ---- */
  await p.fill('#sky-own-in', '  Mist   over the fens  ');
  await press(p, '#sky-own-mood [data-v="dark"]');
  await press(p, '#sky-own-add');
  const own = await p.evaluate(() => ({ list: LV.S.skyOwn, sky: LV.S.sky, dress: document.documentElement.getAttribute('data-dress'), motion: LV.S.motion,
    tile: !!document.querySelector('.sky-tile[aria-pressed="true"] b') && document.querySelector('.sky-tile[aria-pressed="true"] b').textContent,
    small: document.querySelector('.sky-tile[aria-pressed="true"] small').textContent, greet: document.getElementById('sky-greet').textContent }));
  ok(own.list.length === 1 && own.list[0].label === 'Mist over the fens' && own.list[0].mood === 'dark', 'your own sky is kept, its name tidied, with its mood (' + JSON.stringify(own.list[0]) + ')');
  ok(own.sky === own.list[0].id && own.tile === 'Mist over the fens' && own.small === 'Dark', 'it is worn at once, its tile pressed with its mood beneath');
  ok(own.dress === 'night' && own.motion === 'calm', 'Dark: Night and calm, as Carpe Diem\'s SKY_MOODS');
  ok(own.greet === 'Your desk is ready · Mist over the fens', 'the day\'s line names your own sky (' + own.greet + ')');
  const long = await p.evaluate(() => LV.sky.add('x'.repeat(60), 'nonsense'));
  ok(long && long.label.length === 24 && long.mood === 'calm', 'a name is held to 24 letters and an unknown mood is Calm');
  await p.evaluate(id => LV.sky.remove(id), long.id);
  const oid = own.list[0].id;
  await press(p, '#sky-' + oid + ' + .sky-x');
  const gone = await p.evaluate(() => ({ list: LV.S.skyOwn.length, sky: LV.S.sky, dress: LV.S.dress, motion: LV.S.motion }));
  ok(gone.list === 0 && gone.sky === '' && gone.dress === 'auto' && gone.motion === 'full', 'its × deletes it, lets it go and gives the look back (' + JSON.stringify(gone) + ')');
  await press(p, '#sky-windy + .sky-x');
  await p.evaluate(() => { const t = document.getElementById('sky-hot'); t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
  await p.waitForTimeout(60);
  const hid = await p.evaluate(() => ({ hidden: LV.S.skyHidden, tiles: [...document.querySelectorAll('.sky-tile')].map(t => t.id), restore: !!document.getElementById('sky-restore') }));
  ok(hid.hidden.join() === 'windy,hot' && hid.tiles.indexOf('sky-windy') < 0 && hid.tiles.indexOf('sky-hot') < 0, 'a sky is removed by its × or by a right click (' + hid.hidden.join() + ')');
  ok(hid.restore, 'Restore removed skies appears');
  await press(p, '#sky-restore');
  const back = await p.evaluate(() => ({ hidden: LV.S.skyHidden.length, n: document.querySelectorAll('.sky-tile').length, restore: !!document.getElementById('sky-restore') }));
  ok(back.hidden === 0 && back.n === 8 && !back.restore, 'Restore removed skies brings them back');

  /* ---- 5. the season, the country and the hemisphere, the time zone ---- */
  const se = await p.evaluate(() => { const out = {}; const was = LV.S.skySeason;
    out.dec = LV.sky.season(); LV.S.skyHemi = 'south'; out.south = LV.sky.season(); LV.S.skyHemi = 'north'; LV.S.skySeason = was; return out; });
  const month = new Date().getMonth(), north = (month === 11 || month <= 1) ? 'winter' : month <= 4 ? 'spring' : month <= 7 ? 'summer' : 'autumn';
  const flip = { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' };
  ok(se.dec === north && se.south === flip[north], 'Auto follows the month, and the southern hemisphere turns it (' + se.dec + ', ' + se.south + ')');
  await press(p, '#sky-season [data-v="spring"]');
  const sp = await p.evaluate(() => ({ s: LV.sky.season(), motto: document.getElementById('sky-motto').textContent, tip: document.getElementById('sky-season-tip').textContent }));
  ok(sp.s === 'spring' && / · VER$/.test(sp.motto) && /Chosen by you/.test(sp.tip), 'a season chosen stands, and the Latin follows it (' + sp.motto + ')');
  await press(p, '#sky-season [data-v="auto"]');
  await p.selectOption('#sky-country', 'AU'); await p.waitForTimeout(80);
  let co = await p.evaluate(() => ({ c: LV.S.skyCountry, hemi: LV.S.skyHemi, pressed: document.querySelector('#sky-hemi [aria-pressed="true"]').dataset.v }));
  ok(co.c === 'AU' && co.hemi === 'south' && co.pressed === 'south', 'Australia sets the southern hemisphere (' + JSON.stringify(co) + ')');
  await p.selectOption('#sky-country', 'HT'); await p.waitForTimeout(80);
  co = await p.evaluate(() => ({ c: LV.S.skyCountry, hemi: LV.S.skyHemi, use: document.getElementById('sky-usezone') && document.getElementById('sky-usezone').textContent }));
  ok(co.c === 'HT' && co.hemi === 'north' && /^Keep the time in Haiti \(\d\d:\d\d\)$/.test(co.use || ''), 'Haiti sets the north, and offers Haiti\'s own hour (' + co.use + ')');
  await press(p, '#sky-usezone');
  const ht = await p.evaluate(() => ({ tz: LV.S.skyTz, bar: document.querySelector('#bar-time .bt-t').textContent, sel: document.getElementById('sky-tz').value, date: document.getElementById('sky-date').textContent }));
  ok(ht.tz === 'America/Port-au-Prince' && ht.sel === 'America/Port-au-Prince', 'its hour is kept as the zone (' + ht.tz + ')');
  ok(ht.bar === hhmm('America/Port-au-Prince') || ht.bar === hhmm('America/Port-au-Prince', new Date(Date.now() - 60000)), 'the live time reads Port-au-Prince\'s hour (' + ht.bar + ')');
  ok(/ · Port-au-Prince$/.test(ht.date), 'the face names the place (' + ht.date + ')');
  await p.selectOption('#sky-tz', 'Asia/Tokyo'); await p.waitForTimeout(80);
  const tk = await p.evaluate(() => ({ tz: LV.S.skyTz, bar: document.querySelector('#bar-time .bt-t').textContent }));
  ok(tk.tz === 'Asia/Tokyo' && (tk.bar === hhmm('Asia/Tokyo') || tk.bar === hhmm('Asia/Tokyo', new Date(Date.now() - 60000))), 'any zone can be chosen, and the live time follows it (' + tk.bar + ')');
  const bad = await p.evaluate(() => { LV.S.skyTz = 'Not/AZone'; const z = LV.sky.zone(), t = LV.sky.time(); LV.S.skyTz = 'Asia/Tokyo'; return { z, t }; });
  ok(bad.z === '' && /^\d\d:\d\d$/.test(bad.t), 'a zone that is not one falls back to the device\'s');

  /* ---- 6. the shape of today, your own lines, and the season's line ---- */
  await press(p, '#sky-shape [data-v="reading"]');
  await press(p, '#sky-rainy');
  const gr = await p.evaluate(() => ({ g: document.getElementById('sky-greet').textContent, v: document.getElementById('sky-vibe').textContent, s: LV.S.dayShape }));
  ok(gr.g === 'Time to read what you have found, with rain outside', 'the shape of today and the sky make the day\'s line (' + gr.g + ')');
  ok(gr.s.v === 'reading' && /^\d{4}-\d\d-\d\d$/.test(gr.s.d), 'the shape is kept for today (' + JSON.stringify(gr.s) + ')');
  const vib = await p.evaluate(() => { const o = {}; LV.S.skySeason = 'winter'; o.w = LV.sky.vibe(); LV.S.skySeason = 'summer'; o.s = LV.sky.vibe(); LV.S.skySeason = 'auto'; return o; });
  ok(vib.w === 'Cold winter rain. A good day to search what you have already kept.' && vib.s === 'A rare summer rain. A good day for a long search at your desk.', 'the season\'s line for the sky is Clavis\'s own, since build 220 (' + vib.w + ')');
  await p.evaluate(() => { document.getElementById('sky-lines').open = true; });
  await p.fill('#sky-line-reading', 'Chapter three, and tea.');
  const ol = await p.evaluate(() => ({ g: document.getElementById('sky-greet').textContent, kept: LV.S.dayLines }));
  ok(ol.g === 'Chapter three, and tea, with rain outside' && ol.kept.reading === 'Chapter three, and tea.', 'your own line greets the day in place of the original (' + ol.g + ')');
  const yest = await p.evaluate(() => { const was = LV.S.dayShape; LV.S.dayShape = { d: '2001-01-01', v: 'reading' }; const g = LV.sky.greet(); LV.S.dayShape = was; return g; });
  ok(yest === 'Your desk is ready, with rain outside', 'a shape chosen on another day is gone (' + yest + ')');

  /* ---- 7. the Clepsydra's minutes beside the hour ---- */
  await p.evaluate(() => { LV.ui.closeSheet(); LV.set('clepFocus', 40); LV.support.clockSheet(); });
  await p.waitForTimeout(300); await p.click('#clep-go'); await p.waitForTimeout(1300);
  const run = await p.evaluate(() => { const k = document.getElementById('bar-time'); return { run: k.getAttribute('data-run'), left: k.querySelector('.bt-left').textContent, short: k.querySelector('.bt-short').textContent, label: k.getAttribute('aria-label') }; });
  ok(run.run === 'focus' && run.left === '· 40 min left' && run.short === '· 40 min', 'while the water runs, the live time carries the minutes left (' + run.left + ')');
  ok(/, 40 min left, Rainy\. Open the sky and the day$/.test(run.label), 'and says them to a screen reader (' + run.label + ')');
  await p.evaluate(() => LV.support.clepReset()); await p.waitForTimeout(100);
  const rst = await p.evaluate(() => { const k = document.getElementById('bar-time'); return { run: k.getAttribute('data-run'), left: k.querySelector('.bt-left').hasAttribute('hidden') }; });
  ok(rst.run === '0' && rst.left, 'stilled, the minutes go');

  /* ---- 8. kept after a new start (with the Clepsydra's own settings, which were dropped at every start) ---- */
  await p.evaluate(() => { LV.set('clepShort', 7); LV.set('clepLong', 20); LV.set('clepEvery', 3); LV.set('clepChime', false); LV.set('clepAuto', false); LV.set('clepLive', false); LV.set('clepGuard', false); LV.set('clepGuardMin', 70);
    LV.sky.add('Snow', 'cosy'); LV.S.skyHidden = ['stormy']; LV.save(); });
  await open();
  const kept = await p.evaluate(() => ({ sky: LV.S.sky, own: LV.S.skyOwn.map(o => o.label + ':' + o.mood).join(), hidden: LV.S.skyHidden.join(), tz: LV.S.skyTz, country: LV.S.skyCountry, hemi: LV.S.skyHemi,
    shape: LV.sky.shape(), line: LV.S.dayLines.reading, look: LV.S.skyLook, clep: [LV.S.clepFocus, LV.S.clepShort, LV.S.clepLong, LV.S.clepEvery, LV.S.clepChime, LV.S.clepAuto, LV.S.clepLive, LV.S.clepGuard, LV.S.clepGuardMin].join(),
    bar: document.querySelector('#bar-time .bt-t').textContent, dress: document.documentElement.getAttribute('data-dress'), motion: LV.S.motion }));
  ok(kept.sky === 'rainy' && kept.motion === 'calm', 'the worn sky and its look are kept after a new start');
  ok(kept.own === 'Snow:cosy' && kept.hidden === 'stormy', 'your own skies and the removed ones are kept');
  ok(kept.tz === 'Asia/Tokyo' && kept.country === 'HT' && kept.hemi === 'north' && kept.shape === 'reading' && kept.line === 'Chapter three, and tea.' && kept.look === true, 'the zone, the country, the hemisphere, the shape of today and your lines are kept');
  ok(kept.clep === '40,7,20,3,false,false,false,false,70', 'the Clepsydra\'s nine settings are kept after a new start (' + kept.clep + ')');
  ok(kept.bar === hhmm('Asia/Tokyo') || kept.bar === hhmm('Asia/Tokyo', new Date(Date.now() - 60000)), 'the live time keeps the chosen zone after a new start');
  ok(errs.length === 0, 'no errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();

  /* ---- 9. the turn of the minute (a clock set to 09:41:20 in London) ---- */
  ({ ctx, p, errs } = await fresh({ clock: new Date('2026-12-04T09:41:20Z') }));
  const m1 = await p.evaluate(() => document.querySelector('#bar-time .bt-t').textContent);
  await p.clock.fastForward(60000); await p.waitForTimeout(100);
  const m2 = await p.evaluate(() => document.querySelector('#bar-time .bt-t').textContent);
  ok(/^09:4[12]$/.test(m1) && m2 === (m1 === '09:41' ? '09:42' : '09:43'), 'the live time turns on the minute (' + m1 + ' then ' + m2 + ')');
  await ctx.close();

  /* ---- 10. French, Kreyòl, Night and a phone ---- */
  for (const [lang, title, key] of [['fr', 'Le ciel et la journée', /^L’heure, \d\d:\d\d\. Ouvrir le ciel et la journée$/], ['ht', 'Syèl la ak jounen an', /^Lè a, \d\d:\d\d\. Louvri syèl la ak jounen an$/]]) {
    ({ ctx, p, errs } = await fresh({ settings: { lang } }));
    await sheet(p);
    const l = await p.evaluate(() => ({ t: document.getElementById('sheet-title').textContent, k: document.getElementById('bar-time').getAttribute('aria-label'), sunny: document.querySelector('#sky-sunny b').textContent,
      greet: document.getElementById('sky-greet').textContent, date: document.getElementById('sky-date').textContent }));
    ok(l.t === title && key.test(l.k), lang + ': the key and the sheet in its words (' + l.t + ' · ' + l.k + ')');
    ok(lang === 'fr' ? l.sunny === 'Soleil' && l.greet === 'Votre bureau est prêt' : l.sunny === 'Solèy' && l.greet === 'Biwo ou pare' && /^(Dimanch|Lendi|Madi|Mèkredi|Jedi|Vandredi|Samdi) /.test(l.date), lang + ': the skies, the line and the date (' + l.sunny + ' · ' + l.greet + ' · ' + l.date + ')');
    ok(errs.length === 0, lang + ': no errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  ({ ctx, p, errs } = await fresh({ settings: { dress: 'night' } }));
  await sheet(p);
  const nt = await p.evaluate(() => ({ d: document.documentElement.getAttribute('data-dress'), bg: getComputedStyle(document.querySelector('.sky-face')).backgroundImage !== 'none' }));
  ok(nt.d === 'night' && nt.bg, 'by night the sheet wears Night');
  await ctx.close();
  ({ ctx, p, errs } = await fresh({ viewport: { width: 390, height: 844 } }));
  const ph = await p.evaluate(() => { const k = document.getElementById('bar-time'), r = k.getBoundingClientRect(); return { vis: !!k.offsetParent, right: r.right, w: innerWidth, sw: document.documentElement.scrollWidth }; });
  ok(ph.vis && ph.right <= ph.w && ph.sw <= ph.w, 'on a phone the live time stands on the bar, and nothing runs past the window (' + JSON.stringify(ph) + ')');
  await sheet(p);
  const ps = await p.evaluate(() => { const s = document.querySelector('.sky-sheet').getBoundingClientRect(); return { l: s.left, r: s.right, w: innerWidth, cols: getComputedStyle(document.getElementById('sky-tiles')).gridTemplateColumns.split(' ').length }; });
  ok(ps.l >= 0 && ps.r <= ps.w && ps.cols === 3, 'on a phone the sheet fits the window, three skies to a row (' + JSON.stringify(ps) + ')');
  const tour = await p.evaluate(() => { LV.ui.closeSheet(); return true; });
  ok(tour, 'the sheet closes');
  ok(errs.length === 0, 'phone: no errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();

  console.log(pass + ' passed, ' + fail + ' failed'); await b.close(); process.exit(fail ? 1 : 0);
})();
