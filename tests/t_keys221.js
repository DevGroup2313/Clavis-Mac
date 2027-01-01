/* Clavis build 221: a choice not picked lies flat in its row and rises a little under the pointer (src/clavis.css, build 221).
   Her choice on the preview of the keys that only changed colour (29 December 2026): "A, calm then gentle", with her words "I approve
   of the preview, please build it into the app".
   This test moves a real mouse, by Day and by Night, over the rows of choices on the Settings page, in the sky panel and in the Menu:
   a key not picked lies flat at rest (no face, no edge, no shadow, not moved); under the pointer it rises 1 pixel on its plate (the
   Settings page's own plate by Day, Clavis's Night key face by Night) on a fine lip, its words in the full ink, readable at 4.5 to 1 or
   better; pressed, it settles into its row (the pointer leaves before it lets go, so no choice is changed). By Night a row has its own
   Night edge, with no white line under it. Display's Still keeps the keys from moving; Display's Flat keeps them flat at rest.
   Given build 220's page as well, it checks that what should not change has not: the chosen keys, the rows by Day, Home's kinds of
   search, and the Settings page by Day, where this look was already in place.
   node tests/t_keys221.js URL [URL_OF_220] [OUT]     (each page served over http, as the other tests) */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs'); const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8221/clavis.html'; const old = process.argv[3] || ''; const out = process.argv[4] || 'out_keys221';
let pass = 0, fail = 0; const fails = [];
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; fails.push(m); console.log('  FAIL ' + m); } }
const rgb = s => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const PROPS = ['box-shadow', 'background-image', 'background-color', 'border-top-color', 'color', 'transform', 'filter'];
const UP1 = 'matrix(1, 0, 0, 1, 0, -1)';
const DAY = { face: 'rgb(255, 254, 253)', hov: '0 1.5px 0 var(--key-lip),0 4px 9px -4px rgba(74,44,62,.32),inset 0 1px 0 rgba(255,255,255,.95)', seat: 'inset 0 1px 2px rgba(74,44,62,.18)' };
const NIGHT = { hov: '0 1.5px 0 var(--key-lip),0 1.5px 0 1px rgba(226,205,160,.13),0 4px 9px -4px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.08)', seat: 'inset 0 1px 3px rgba(0,0,0,.6)',
  row: 'var(--track-in),0 1px 0 var(--track-hover)' };
const PLACES = [
  ['the Settings page', 'settings', '#settings-page .seg'],
  ['the sky panel', 'sky', '#sky-season, #sky-hemi'],
  /* build 224: the Menu's one segmented row was the language row (223: English (UK), English (US), Français, Kreyòl); the family's
     language list took its place (src/langlist.js; its rows, flat at rest and raised under the pointer, are tried in t_us216.js) */
];

async function open(b, u, dress, extra) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await mock.install(ctx);
  await ctx.addInitScript(([d, x]) => { try { localStorage.setItem('clavis_settings', JSON.stringify(Object.assign({ door: false, lang: 'en', dress: d }, x || {})));
    localStorage.setItem('clavis_bar126', '1'); localStorage.setItem('clavis_terms', JSON.stringify({ v: 2, at: '2026-12-29', b: 'test' })); } catch (e) {} }, [dress, extra || null]);
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(dress + ': ' + e.message));
  await p.goto(u + (u.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 60000 });
  if (dress === 'night') await p.evaluate(() => { if (document.documentElement.getAttribute('data-dress') !== 'night') LV.set('dress', 'night'); });
  await p.waitForTimeout(600);
  return { ctx, p, errs };
}
async function go(p, where) {
  await p.evaluate(() => { try { LV.ui.closeSheet(); } catch (e) {} try { LV.sky && LV.sky.close && LV.sky.close(); } catch (e) {} });
  await p.mouse.move(5, 5); await p.waitForTimeout(300);
  if (where === 'settings') await p.evaluate(() => LV.go('settings', { room: 'look' }));
  if (where === 'sky') { await p.evaluate(() => LV.go('home')); await p.waitForTimeout(400); await p.evaluate(() => LV.sky.open()); }
  if (where === 'menu') { await p.evaluate(() => LV.go('home')); await p.waitForTimeout(400); await p.evaluate(() => LV.ui.menu()); }
  if (where === 'home') await p.evaluate(() => LV.go('home'));
  await p.waitForTimeout(1000);
}
/* mark a key in the first row in view: the first key not picked (on), or the picked one (on = true) */
async function mark(p, rows, on) {
  return p.evaluate(([rows, on]) => {
    document.querySelectorAll('[data-k221]').forEach(e => e.removeAttribute('data-k221'));
    for (const row of document.querySelectorAll(rows)) {
      if (!row.offsetParent) continue; row.scrollIntoView({ block: 'center' });
      const keys = [...row.querySelectorAll('.key')].filter(k => k.offsetParent && !k.disabled);
      const k = keys.find(k => (k.getAttribute('aria-pressed') === 'true' || k.getAttribute('aria-selected') === 'true') === on);
      if (!k) continue; const r = k.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight || r.width < 4) continue;
      k.setAttribute('data-k221', '1'); row.setAttribute('data-k221', 'row'); return k.textContent.trim().slice(0, 30);
    }
    return null; }, [rows, on]);
}
const read1 = (p, sel) => p.evaluate(([sel, PROPS]) => { const e = document.querySelector(sel); if (!e) return null; const cs = getComputedStyle(e); const o = {};
  for (const k of PROPS) o[k] = cs.getPropertyValue(k); return o; }, [sel, PROPS]);
/* the value once it has settled (two reads 120 ms apart agree), at most 4 seconds */
async function read(p, sel) { let a = await read1(p, sel); for (let i = 0; i < 33; i++) { await p.waitForTimeout(120); const b = await read1(p, sel); if (JSON.stringify(a) === JSON.stringify(b)) return b; a = b; } return a; }
/* a value as the page computes it, read from a plain element in the same row */
const norm = (p, prop, v) => p.evaluate(([prop, v]) => { const row = document.querySelector('[data-k221="row"]') || document.body; const d = document.createElement('span'); d.style.setProperty(prop, v); row.appendChild(d);
  const r = getComputedStyle(d).getPropertyValue(prop); d.remove(); return r; }, [prop, v]);
async function centre(p, sel) { return p.evaluate((sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, sel); }
/* at rest, under the pointer, and pressed (the pointer leaves before it lets go, so nothing is chosen) */
async function states(p, sel, noPress) {
  await p.mouse.move(5, 5); await p.waitForTimeout(250); const rest = await read(p, sel);
  const [x, y] = await centre(p, sel); await p.mouse.move(x, y, { steps: 3 }); const hover = await read(p, sel);
  let press = null;
  if (!noPress) { await p.mouse.down(); press = await read(p, sel); await p.mouse.move(5, 5, { steps: 2 }); await p.mouse.up(); await p.waitForTimeout(250); }
  return { rest, hover, press };
}

(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch();
  const seen = {};
  for (const dress of ['day', 'night']) {
    console.log('-- ' + dress);
    const { ctx, p, errs } = await open(b, url, dress);
    ok(await p.evaluate(() => document.documentElement.getAttribute('data-dress')) === dress, dress + ': the look is set');
    const E = dress === 'day' ? DAY : NIGHT;
    for (const [name, where, rows] of PLACES) {
      await go(p, where);
      const word = await mark(p, rows, false);
      ok(!!word, dress + ', ' + name + ': a row with a choice not picked is shown (' + word + ')');
      if (!word) continue;
      const s = await states(p, '[data-k221="1"]');
      const ink2 = await norm(p, 'color', 'var(--ink-2)'), ink = await norm(p, 'color', 'var(--ink)');
      ok(s.rest.transform === 'none' && s.rest['box-shadow'] === 'none' && s.rest['background-image'] === 'none' && s.rest['background-color'] === 'rgba(0, 0, 0, 0)' && s.rest['border-top-color'] === 'rgba(0, 0, 0, 0)',
        dress + ', ' + name + ': a choice not picked lies flat in its row at rest (' + [s.rest.transform, s.rest['box-shadow'].slice(0, 40), s.rest['background-color']].join(' | ') + ')');
      ok(s.rest.color === ink2, dress + ', ' + name + ': at rest its words are in the row\'s quieter ink');
      ok(s.hover.transform === UP1, dress + ', ' + name + ': under the pointer it rises 1 pixel (' + s.hover.transform + ')');
      ok(s.hover['box-shadow'] === await norm(p, 'box-shadow', E.hov), dress + ', ' + name + ': it rises on a fine lip, the preview\'s shadow (' + s.hover['box-shadow'].slice(0, 70) + ')');
      let ends;
      if (dress === 'day') { ok(s.hover['background-color'] === E.face && s.hover['background-image'] === 'none', dress + ', ' + name + ': its plate is the Settings page\'s own (' + s.hover['background-color'] + ')'); ends = [rgb(E.face)]; }
      else { const kf = await norm(p, 'background-image', 'var(--key-face)'); ok(s.hover['background-image'] === kf && /gradient/.test(kf), dress + ', ' + name + ': its plate is Clavis\'s Night key face'); ends = (kf.match(/rgba?\([^)]*\)/g) || []).map(rgb); }
      ok(s.hover.color === ink, dress + ', ' + name + ': under the pointer its words take the full ink');
      const worst = Math.min(...ends.map(e => ratio(rgb(s.hover.color), e)));
      ok(worst >= 4.5, dress + ', ' + name + ': its words read clearly on the plate (' + worst.toFixed(2) + ' to 1)');
      ok(s.press && (s.press.transform === 'matrix(1, 0, 0, 1, 0, 0)' || s.press.transform === 'none') && s.press['box-shadow'] === await norm(p, 'box-shadow', E.seat),
        dress + ', ' + name + ': pressed, it settles into its row (' + (s.press && s.press.transform) + ')');
      const row = await read(p, '[data-k221="row"]');
      if (dress === 'night') {
        ok(row['box-shadow'] === await norm(p, 'box-shadow', NIGHT.row) && !/255, 255, 255, 0\.8/.test(row['box-shadow']), dress + ', ' + name + ': the row has its own Night edge, with no white line under it');
      }
      seen[dress + where] = { off: s, row, word };
      /* a picture of the row with the key under the pointer, for my own check */
      { const [x, y] = await centre(p, '[data-k221="1"]'); await p.mouse.move(x, y, { steps: 3 }); await p.waitForTimeout(400);
        const r = await p.evaluate(() => { const e = document.querySelector('[data-k221="row"]').getBoundingClientRect(); return { x: Math.max(0, e.left - 16), y: Math.max(0, e.top - 14), width: Math.min(900, e.width + 32), height: e.height + 30 }; });
        await p.screenshot({ path: path.join(out, dress + '_' + where + '.png'), clip: r }); await p.mouse.move(5, 5); }
      /* the chosen key of the same row */
      const onWord = await mark(p, rows, true);
      if (onWord) { const c = await states(p, '[data-k221="1"]', true); seen[dress + where].on = c; }
    }
    /* Home's kinds of search keep their own keys */
    await go(p, 'home');
    const hm = await p.evaluate(() => { const k = [...document.querySelectorAll('.view.home.h175 .modes .key')].find(k => k.offsetParent && k.getAttribute('aria-pressed') !== 'true'); if (!k) return null; k.setAttribute('data-k221', 'home'); return k.textContent.trim(); });
    if (hm) seen[dress + 'home'] = await states(p, '[data-k221="home"]', true);
    ok(errs.length === 0, dress + ': no errors on the page (' + errs.slice(0, 2).join(' / ') + ')');
    await ctx.close();
  }
  /* Display's Still and Flat, by Day and by Night, on the Settings page */
  for (const dress of ['day', 'night']) for (const [what, extra] of [['Still', { motion: 'still' }], ['Flat', { depth: 'flat' }]]) {
    const { ctx, p, errs } = await open(b, url, dress, extra);
    await go(p, 'settings');
    const word = await mark(p, PLACES[0][2], false);
    if (!word) { ok(false, dress + ', ' + what + ': a choice not picked is shown'); await ctx.close(); continue; }
    const s = await states(p, '[data-k221="1"]');
    if (what === 'Still') ok(s.hover.transform === 'none' && s.press.transform === 'none' && s.hover['box-shadow'] !== 'none', dress + ', Display\'s Still: the key takes its plate under the pointer and does not move');
    else ok(s.rest['box-shadow'] === 'none' && s.rest.transform === 'none' && s.hover.transform === UP1, dress + ', Display\'s Flat: the key lies flat at rest and still rises under the pointer');
    ok(errs.length === 0, dress + ', ' + what + ': no errors on the page');
    await ctx.close();
  }
  /* what should not change, against build 220's page */
  if (old) for (const dress of ['day', 'night']) {
    console.log('-- against build 220, ' + dress);
    const { ctx, p } = await open(b, old, dress);
    for (const [name, where, rows] of PLACES) {
      await go(p, where);
      const now = seen[dress + where]; if (!now) continue;
      if (await mark(p, rows, true) && now.on) {
        const c = await states(p, '[data-k221="1"]', true);
        const keys = ['box-shadow', 'background-image', 'color', 'transform', 'border-top-color'];
        ok(keys.every(k => c.rest[k] === now.on.rest[k] && c.hover[k] === now.on.hover[k]), dress + ', ' + name + ': the chosen key is as it was, at rest and under the pointer');
      }
      if (await mark(p, rows, false)) {
        const row = await read(p, '[data-k221="row"]');
        if (dress === 'day') ok(row['box-shadow'] === now.row['box-shadow'], dress + ', ' + name + ': the row by Day is as it was');
        else ok(row['box-shadow'] !== now.row['box-shadow'] && /255, 255, 255, 0\.8/.test(row['box-shadow']), dress + ', ' + name + ': build 220 had the white line under the row by Night; 221 has its own edge');
        const s = await states(p, '[data-k221="1"]');
        if (dress === 'day' && where === 'settings') ok(['box-shadow', 'background-color', 'transform', 'color'].every(k => s.rest[k] === now.off.rest[k] && s.hover[k] === now.off.hover[k] && s.press[k] === now.off.press[k]),
          'day, the Settings page: a choice not picked is exactly as it was (this look was already in place there)');
        else ok(s.rest['box-shadow'] !== 'none' || s.hover.transform !== UP1, dress + ', ' + name + ': in build 220 a choice not picked stood raised at rest or sank under the pointer (rest ' + s.rest['box-shadow'].slice(0, 28) + ', under the pointer ' + s.hover.transform + ')');
      }
    }
    await go(p, 'home');
    const hm = await p.evaluate(() => { const k = [...document.querySelectorAll('.view.home.h175 .modes .key')].find(k => k.offsetParent && k.getAttribute('aria-pressed') !== 'true'); if (!k) return null; k.setAttribute('data-k221', 'home'); return k.textContent.trim(); });
    if (hm && seen[dress + 'home']) { const s = await states(p, '[data-k221="home"]', true); const n = seen[dress + 'home'];
      ok(['box-shadow', 'background-image', 'transform', 'color'].every(k => s.rest[k] === n.rest[k] && s.hover[k] === n.hover[k]), dress + ': Home\'s kinds of search keep their own keys, as they were'); }
    await ctx.close();
  }
  await b.close();
  console.log('t_keys221: ' + pass + ' passed, ' + fail + ' failed'); if (fails.length) console.log(fails.join('\n'));
  process.exit(fail ? 1 : 0);
})();
