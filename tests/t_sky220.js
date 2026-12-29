/* Clavis build 220: the sky keys in their own colours, and the sky and the day in Clavis's own words (src/sky.js, src/clavis.css).
   Her words (29 December 2026): "The sky buttons should also be coloured, they look too plain as just white", "I hate flat and
   motionless surfaces with light purple shading when I hover", and "Please also make sure that the welcome line at the top actually
   matches the app and is not just using Carpe Diem's greetings."
   This test checks, by Day and by Night: each key names its sky (your own skies their mood); each wears its own colours, unlike the
   others and unlike its twin in the other look; every name and line on a key reads at 4.5 to 1 or better on both ends of its key;
   under a mouse a key rises and leans toward the pointer and its light shows, and lets go when the pointer leaves; the chosen key
   takes a ring in its own colour, never the old lilac wash, and rises under the pointer too; Display's Flat lays the keys flat with
   only their hairline, and Still keeps them from moving; and the lines are Clavis's own in English (UK), English (US), French and
   Kreyòl, none of them Carpe Diem's.
   node tests/t_sky220.js URL     (the repository served over http, as the other tests: http://127.0.0.1:8151/clavis.html) */
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const SKIES = ['none', 'sunny', 'windy', 'gloomy', 'rainy', 'stormy', 'hot', 'night'];
const OLD_GREET = ['The day is yours to shape', 'La journée est à vous', 'Jounen an se pou ou'];
const OLD_WITH = ['under a bright sky', 'in sun and wind', 'under a heavy grey', 'with rain at the glass', 'with the storm overhead', 'in the heat', 'under a night sky'];
const RAINY = ['Cold winter rain. A good day to search what you have already kept.', 'Soft spring rain. A gentle day for sorting what you have found.',
  'A rare summer rain. A good day for a long search at your desk.', 'A rainy autumn day. Fine weather for looking things up at length.'];
const hex = (h) => { h = h.trim().replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
(async () => {
  const b = await chromium.launch();
  const looks = {};
  for (const dress of ['day', 'night']) {
    console.log('-- ' + dress);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1');
      localStorage.setItem('clavis_terms', JSON.stringify({ v: 2, at: '2026-12-29', b: 'test' })); } } catch (e) {} }, { door: false, lang: 'en', dress });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('page: ' + String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    await p.evaluate(() => LV.sky.open()); await p.waitForSelector('.sky-sheet #sky-tiles'); await p.waitForTimeout(900);
    /* your own sky, with the mood Cosy; adding it wears it, so let it go again */
    await p.fill('#sky-own-in', 'Mist');
    await p.evaluate(() => { const k = [...document.querySelectorAll('#sky-own-mood .key')].find(k => /cos|coz/i.test(k.textContent)); k && k.click(); });
    await p.evaluate(() => document.getElementById('sky-own-add').click()); await p.waitForTimeout(500);
    await p.evaluate(() => { const n = document.getElementById('sky-none'); if (n && n.getAttribute('aria-pressed') !== 'true') n.click(); });
    await p.waitForTimeout(700);
    if (dress === 'night') await p.evaluate(() => { if (document.documentElement.getAttribute('data-dress') !== 'night') LV.set('dress', 'night'); });
    await p.waitForTimeout(300);
    const tiles = await p.evaluate(() => [...document.querySelectorAll('#sky-tiles .sky-tile')].map(t => {
      const cs = getComputedStyle(t), b = t.querySelector('.cs-tt b'), sm = t.querySelector('.cs-tt small');
      const v = (n) => cs.getPropertyValue(n).trim();
      return { id: t.id, sky: t.getAttribute('data-sky'), bg: cs.backgroundImage, top: v('--t-top'), bot: v('--t-bot'), glyph: v('--t-glyph'),
        b: b && getComputedStyle(b).color, sm: sm && getComputedStyle(sm).color, shadow: cs.boxShadow };
    }));
    ok(tiles.length === 9 && SKIES.every((s, i) => tiles[i].id === 'sky-' + s && tiles[i].sky === s), 'each key names its sky (' + tiles.map(t => t.sky).join(' ') + ')');
    const mine = tiles[8];
    ok(mine && mine.sky === 'cosy' && /^sky-own-/.test(mine.id), 'your own sky wears its mood\'s colours (' + (mine && mine.id + '=' + mine.sky) + ')');
    const bgs = tiles.slice(0, 8).map(t => t.bg);
    ok(bgs.every(g => /linear-gradient/.test(g)) && new Set(bgs).size === 8, 'each sky key wears its own colours, unlike the others (' + new Set(bgs).size + ' of 8 differ)');
    ok(!bgs.some(g => /251, 246, 252|239, 227, 243|61, 48, 71|44, 34, 52/.test(g)), 'no key wears the old lilac wash');
    let low = [];
    for (const t of tiles) for (const end of [t.top, t.bot]) for (const [what, c] of [['name', t.b], ['line', t.sm]]) {
      const r = ratio(hex(end), rgb(c)); if (r < 4.5) low.push(t.sky + ' ' + what + ' ' + r.toFixed(2)); }
    const worst = Math.min(...tiles.flatMap(t => [t.top, t.bot].flatMap(e => [ratio(hex(e), rgb(t.b)), ratio(hex(e), rgb(t.sm))])));
    ok(low.length === 0, 'every name and line on a key reads at 4.5 to 1 or better (the lowest ' + worst.toFixed(2) + ')' + (low.length ? ': ' + low.join(', ') : ''));
    looks[dress] = Object.fromEntries(tiles.map(t => [t.sky + (t.id === 'sky-' + t.sky ? '' : '-own'), t.top]));
    /* under the pointer: it rises and leans, its light shows; it lets go when the pointer leaves */
    const box = await (await p.$('#sky-sunny')).boundingBox();
    await p.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.3, { steps: 5 }); await p.waitForTimeout(450);
    const hv = await p.evaluate(() => { const t = document.getElementById('sky-sunny'), cs = getComputedStyle(t);
      return { rx: t.style.getPropertyValue('--rx'), ry: t.style.getPropertyValue('--ry'), tf: cs.transform, light: getComputedStyle(t, '::before').opacity }; });
    ok(/matrix3d/.test(hv.tf) && parseFloat(hv.rx) > 0 && parseFloat(hv.ry) < 0 && hv.light === '1', 'under the pointer a key rises and leans toward it, and its light shows (' + hv.rx + ', ' + hv.ry + ')');
    await p.mouse.move(20, 880, { steps: 3 }); await p.waitForTimeout(500);
    const lv = await p.evaluate(() => { const t = document.getElementById('sky-sunny'); return { rx: t.style.getPropertyValue('--rx'), tf: getComputedStyle(t).transform }; });
    ok(lv.rx === '' && lv.tf === 'none', 'when the pointer leaves, the key settles (' + lv.tf + ')');
    /* the chosen key: its ring in its own colour; it rises under the pointer too */
    await p.evaluate(() => document.getElementById('sky-rainy').click()); await p.waitForTimeout(700);
    if (dress === 'night' && (await p.evaluate(() => document.documentElement.getAttribute('data-dress'))) !== 'night') await p.evaluate(() => LV.set('dress', 'night'));
    await p.waitForTimeout(300);
    const ch = await p.evaluate(() => { const t = document.getElementById('sky-rainy'), cs = getComputedStyle(t);
      return { on: t.getAttribute('aria-pressed'), shadow: cs.boxShadow, glyph: cs.getPropertyValue('--t-glyph').trim(), bg: cs.backgroundImage }; });
    const g = hex(ch.glyph).join(', ');
    ok(ch.on === 'true' && ch.shadow.indexOf('rgb(' + g + ') 0px 0px 0px 2px') >= 0, 'the chosen key takes a ring in its own colour (' + ch.glyph + ')');
    const rb = await (await p.$('#sky-rainy')).boundingBox();
    await p.mouse.move(rb.x + rb.width * 0.7, rb.y + rb.height * 0.6, { steps: 5 }); await p.waitForTimeout(450);
    const chv = await p.evaluate(() => getComputedStyle(document.getElementById('sky-rainy')).transform);
    ok(/matrix3d/.test(chv), 'the chosen key rises and leans under the pointer too');
    await p.mouse.move(20, 880, { steps: 3 }); await p.waitForTimeout(300);
    const lines = await p.evaluate(() => ({ greet: document.getElementById('sky-greet').textContent, vibe: document.getElementById('sky-vibe').textContent }));
    ok(lines.greet === 'Your desk is ready, with rain outside', 'the welcome line is Clavis\'s own (' + lines.greet + ')');
    ok(RAINY.indexOf(lines.vibe) >= 0, 'the season\'s line is Clavis\'s own (' + lines.vibe + ')');
    /* Display's Flat: flat keys, only the hairline, no rise */
    await p.evaluate(() => LV.set('depth', 'flat')); await p.waitForTimeout(400);
    await p.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.3, { steps: 5 }); await p.waitForTimeout(450);
    const fl = await p.evaluate(() => { const a = getComputedStyle(document.getElementById('sky-sunny')), c = getComputedStyle(document.getElementById('sky-rainy'));
      return { tf: a.transform, sh: a.boxShadow, csh: c.boxShadow }; });
    ok(fl.tf === 'none' && (fl.sh.match(/rgba?\(/g) || []).length === 1 && / 0px 0px 0px 1px$/.test(fl.sh) && (fl.csh.match(/rgba?\(/g) || []).length === 1,
      'Flat lays the keys flat: no rise, only the hairline, the chosen key only its ring (' + fl.sh + ')');
    await p.evaluate(() => LV.set('depth', 'raised')); await p.mouse.move(20, 880, { steps: 3 }); await p.waitForTimeout(300);
    /* Display's Still: no key moves */
    await p.evaluate(() => LV.set('motion', 'still')); await p.waitForTimeout(300);
    await p.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.3, { steps: 5 }); await p.waitForTimeout(450);
    const st = await p.evaluate(() => { const t = document.getElementById('sky-sunny'); return { tf: getComputedStyle(t).transform, rx: t.style.getPropertyValue('--rx') }; });
    ok(st.tf === 'none' && st.rx === '', 'Still keeps every key from moving');
    await p.evaluate(() => LV.set('motion', 'full')); await p.mouse.move(20, 880, { steps: 3 });
    await p.evaluate(() => document.getElementById('sky-rainy').click()); await p.waitForTimeout(400);
    ok(errs.length === 0, dress + ': no errors' + (errs.length ? ' (' + errs.slice(0, 3).join(' | ') + ')' : ''));
    await ctx.close();
  }
  const twin = SKIES.filter(s => looks.day[s] && looks.night[s] && looks.day[s] !== looks.night[s]).length;
  ok(twin === 8 && looks.day['cosy-own'] !== looks.night['cosy-own'], 'every key has its own Night twin, unlike its Day colours (' + twin + ' of 8)');
  /* the words, in each language, and never Carpe Diem's */
  for (const [lang, want] of [['en', ['Your desk is ready', 'Your desk is ready, on a grey day', 'Today, every question finds its key, with rain outside']],
    ['en-US', ['Your desk is ready', 'Your desk is ready, on a gray day', 'Today, every question finds its key, with rain outside']],
    ['fr', ['Votre bureau est prêt', 'Votre bureau est prêt, par un jour gris', 'Aujourd’hui, chaque question trouve sa clé, avec la pluie dehors']],
    ['ht', ['Biwo ou pare', 'Biwo ou pare, nan yon jou gri', 'Jodi a, chak kesyon jwenn kle li, ak lapli deyò a']]]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript(s => { try { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1');
      localStorage.setItem('clavis_terms', JSON.stringify({ v: 2, at: '2026-12-29', b: 'test' })); } catch (e) {} }, { door: false, lang, dress: 'day' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    const got = await p.evaluate(() => { const o = [];
      LV.sky.set(''); o.push(LV.sky.greet()); LV.sky.set('gloomy'); o.push(LV.sky.greet());
      LV.S.dayShape = { d: new Date().toISOString().slice(0, 10), v: 'research' }; LV.sky.set('rainy'); o.push(LV.sky.greet());
      LV.S.skySeason = 'winter'; o.push(LV.sky.vibe()); LV.S.skySeason = 'auto'; LV.S.dayShape = null; LV.sky.set(''); return o; });
    ok(got[0] === want[0] && got[1] === want[1] && got[2] === want[2], lang + ': the welcome line (' + got.slice(0, 3).join(' / ') + ')');
    ok(![...OLD_GREET, ...OLD_WITH].some(w => got.some(g => g.indexOf(w) >= 0)) && got[3].length > 20, lang + ': none of Carpe Diem\'s words (' + got[3] + ')');
    ok(errs.length === 0, lang + ': no errors');
    await ctx.close();
  }
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
