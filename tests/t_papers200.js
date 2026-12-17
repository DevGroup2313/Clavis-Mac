/* Clavis build 200: four plain papers, White, Light grey, Dark grey and Black. Her words (14 December 2026): "I want you to add a white,
   light grey, dark grey, and black colour shades to the sticky notes colour shades on all of my apps's Schedae panel ... I want those
   colour shades shown on both Day and Night mode inside of my apps", and her choice B on the preview: each paper keeps its day shade by
   night. A note is made on each paper (one with writing, one empty), by Day (in each day tint), by Dusk and by Night, and what she sees is
   measured: the paper, its writing, its keys at rest and under the pointer, the hint in an empty note, its edges, the swatches in the
   note's menu and in the notes list, their names in English, French and Kreyòl, and the way back from Night to Day.
   node tests/t_papers200.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m, d) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m + (d === undefined ? '' : '  ' + JSON.stringify(d).slice(0, 600))); } }
const NEW = [['white', '#ffffff', 'White', 'Blanc', 'Blan'], ['lightgrey', '#e3e5e8', 'Light grey', 'Gris clair', 'Gri klè'],
  ['darkgrey', '#4b4f56', 'Dark grey', 'Gris foncé', 'Gri fonse'], ['black', '#202124', 'Black', 'Noir', 'Nwa']];
const rgb = h => 'rgb(' + [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')';
const MEASURE = () => {
  const parse = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100; };
  const ink = el => { const s = getComputedStyle(el); return parse(s.webkitTextFillColor || s.color); };
  const lay = (el, under) => over(parse(getComputedStyle(el).backgroundColor) || [0, 0, 0, 0], under);
  window.__pm = card => {
    const face = parse(getComputedStyle(card).backgroundColor), head = card.querySelector('.sn-head'), body = card.querySelector('.sn-body');
    const btn = card.querySelector('.sn-iconbtn'), tool = card.querySelector('.sn-tool'), headFace = lay(head, face);
    const ph = parse(getComputedStyle(body, '::before').webkitTextFillColor || getComputedStyle(body, '::before').color), b = body.querySelector('b');
    return { face: getComputedStyle(card).backgroundColor, shadow: getComputedStyle(card).boxShadow, inkR: ratio(ink(body), face), boldR: b ? ratio(ink(b), face) : null,
      keyR: ratio(ink(btn), lay(btn, headFace)), toolR: ratio(ink(tool), lay(tool, face)), hint: body.textContent ? null : (ph ? ratio(over(ph, face), face) : null) };
  };
  window.__pkey = el => { const card = el.closest('.sticky-note'), face = parse(getComputedStyle(card).backgroundColor);
    const headFace = lay(card.querySelector('.sn-head'), face); return { c: getComputedStyle(el).webkitTextFillColor, r: ratio(ink(el), lay(el, headFace)) }; };
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await mock.install(ctx);
  await ctx.addInitScript(NEW => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: 'day' })); localStorage.setItem('clavis_bar126', '1');
    const notes = [];
    NEW.forEach((w, i) => {
      notes.push({ id: 'p200-w-' + w[0], doc: ['A note on ' + w[2] + ', with a ', ['b', ['bold']], ' word.'], ts: Date.now() - i * 1000, pinned: true, color: w[0], x: 40 + i * 230, y: 300 });
      notes.push({ id: 'p200-e-' + w[0], doc: [], ts: Date.now() - i * 1000 - 500, pinned: true, color: w[0], x: 40 + i * 230, y: 520 });
    });
    notes.push({ id: 'p200-e-ref', doc: [], ts: Date.now() - 9000, pinned: true, color: 'ivory', x: 980, y: 520 });
    localStorage.setItem('clavis_schedae', JSON.stringify(notes)); } } catch (e) {} }, NEW);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p.waitForSelector('.sticky-note'); await p.waitForTimeout(500); await p.evaluate(MEASURE);
  const card = id => p.evaluate(id => window.__pm(document.querySelector('.sticky-note[data-sn-id="' + id + '"]')), id);
  // the hint is faint by design. By night the app's own hint takes the full ink (it inherits the writing's fill), so by night the
  // new papers' hints are judged against the app's own hint by day, on Pearl
  let dayRef = null;
  async function look(tag, night) {
    const ref = await card('p200-e-ref');
    if (!night && dayRef === null) dayRef = ref.hint;
    const base = night ? dayRef : ref.hint;
    for (const [id, top, name] of NEW) {
      const w = await card('p200-w-' + id), e = await card('p200-e-' + id), dark = id === 'darkgrey' || id === 'black', sh = w.shadow.replace(/\s/g, '');
      ok(w.face === rgb(top), `${tag}: ${name} wears its own shade (${w.face})`, w);
      ok(w.inkR >= 4.5 && w.boldR !== null && w.boldR >= 4.5, `${tag}: ${name}: the writing reads (${w.inkR} to 1, bold ${w.boldR})`, w);
      ok(w.keyR >= 4.5 && w.toolR >= 4.5, `${tag}: ${name}: the keys read (head ${w.keyR}, tools ${w.toolR})`, w);
      ok(e.hint !== null && e.hint >= Math.min(base, 2.8) - 0.05, `${tag}: ${name}: the hint in an empty note reads as the app's own does (${e.hint}; Pearl ${base}${night ? ' by day' : ''})`, { e, ref, base });
      ok(night ? sh.includes('rgba(236,224,244,0.1)') && sh.includes('rgba(0,0,0,0.55)')
               : (dark ? sh.includes('rgba(236,224,244,0.16)') && !sh.includes('rgba(255,255,255,0.72)') : sh.includes('rgba(255,255,255,0.72)')),
         `${tag}: ${name}: its edges are ${night ? "the night's" : (dark ? 'a faint lilac light, for a dark paper' : 'the bright light of a light paper')}`, w.shadow);
      const sel = '.sticky-note[data-sn-id="p200-w-' + id + '"] .sn-iconbtn';
      await p.hover(sel); await p.waitForTimeout(220);
      const hk = await p.evaluate(sel => window.__pkey(document.querySelector(sel)), sel);
      ok(hk.r >= 4.5, `${tag}: ${name}: a key under the pointer reads (${hk.r} to 1)`, hk);
      await p.mouse.move(700, 120); await p.waitForTimeout(120);
    }
  }
  async function swatches(tag, night) {
    await p.click('.sticky-note[data-sn-id="p200-w-white"] .sn-iconbtn >> nth=3'); await p.waitForSelector('.sn-menu'); await p.waitForTimeout(250);
    const dots = await p.$$eval('.sn-menu .sn-dot', l => l.map(e => ({ id: e.getAttribute('data-sn-col'), bg: getComputedStyle(e).backgroundColor, img: getComputedStyle(e).backgroundImage, t: e.title, y: Math.round(e.getBoundingClientRect().top) })));
    const menu = await p.$eval('.sn-menu', e => Math.round(e.getBoundingClientRect().width));
    ok(dots.length === 11 && NEW.every(w => dots.some(d => d.id === w[0])), `${tag}: the menu offers eleven papers, the four new ones last (${dots.map(d => d.id).join(', ')})`);
    for (const [id, top, name] of NEW) {
      const d = dots.find(x => x.id === id) || {};
      ok(d.bg === rgb(top) && (night ? /radial-gradient/.test(d.img) : true) && d.t.indexOf(name) === 0, `${tag}: ${name}'s swatch is its own shade${night ? ', lit from above' : ''}, titled "${d.t}"`, d);
    }
    ok(new Set(dots.map(d => d.y)).size === 2 && menu <= 230, `${tag}: the swatches wrap onto a second row and the menu keeps its width (${menu} px)`, { menu, rows: [...new Set(dots.map(d => d.y))] });
    await p.screenshot({ path: out + '/papers200-' + tag.replace(/\W+/g, '_') + '-menu.png' });
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  }
  // by Day, in each day tint
  for (const tint of ['wisteria', 'lapis', 'lavender']) {
    await p.evaluate(t => { LV.set('tintDay', t); LV.set('dress', 'day'); }, tint); await p.waitForTimeout(400);
    await look('Day (' + tint + ')', false);
  }
  await p.evaluate(() => LV.set('tintDay', 'wisteria')); await p.waitForTimeout(300);
  await p.screenshot({ path: out + '/papers200-day.png' });
  await swatches('Day', false);
  // by Dusk
  await p.evaluate(() => LV.set('dress', 'dusk')); await p.waitForTimeout(400);
  await look('Dusk', false);
  await p.screenshot({ path: out + '/papers200-dusk.png' });
  // by Night
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(400);
  await look('Night', true);
  await p.screenshot({ path: out + '/papers200-night.png' });
  await swatches('Night', true);
  // the notes list's swatches
  await p.click('#fab-notes'); await p.waitForSelector('#sn-panel'); await p.waitForTimeout(400);
  const rows = await p.$$eval('#sn-panel .sn-rowdot[data-sn-col]', l => l.map(e => ({ id: e.getAttribute('data-sn-col'), bg: getComputedStyle(e).backgroundColor })));
  ok(NEW.every(([id, top]) => rows.some(r => r.id === id && r.bg === rgb(top))), 'Night: in the notes list, each new paper\'s swatch is its own shade', rows);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // Night gives way to Day
  await p.evaluate(() => LV.set('dress', 'day')); await p.waitForTimeout(400);
  await look('Day again', false);
  // the names in French and in Kreyòl
  for (const [lang, k] of [['fr', 3], ['ht', 4]]) {
    await p.evaluate(l => LV.set('lang', l), lang); await p.waitForTimeout(400);
    await p.click('.sticky-note[data-sn-id="p200-w-white"] .sn-iconbtn >> nth=3'); await p.waitForSelector('.sn-menu'); await p.waitForTimeout(200);
    const t = await p.$$eval('.sn-menu .sn-dot', l => l.map(e => e.title));
    ok(NEW.every(w => t.some(x => x.indexOf(w[k] + ' (') === 0)), `in ${lang === 'fr' ? 'French' : 'Kreyòl'}: ${NEW.map(w => w[k]).join(', ')}`, t);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  }
  await p.evaluate(() => LV.set('lang', 'en'));
  ok(errs.length === 0, 'no errors on the page', errs);
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
