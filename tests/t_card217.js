/* Clavis build 217: by Night the volume's card is aubergine, or plum leather when chosen in Look, Volume cards by Night; by Day it stays
   the pearl sheet. The owner's words (28 and 29 December 2026): "I don't like the brown pointer card, please fix it and change it to a
   better colour"; her choice: "Card B aubergine"; and "I liked the Plum leather option as well, please add it to the app as a second
   option to choose from". node tests/t_card217.js URL OUT */
/* and the owner's words (29 December 2026), on the Settings page by Day: "These two buttons look the same when one is selected, please fix that." */
const { chromium } = require('playwright'); const mock = require('./mock'); const fs = require('fs'); const path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8204/clavis.html'; const out = process.argv[3] || 'out_card217';
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const rgb = s => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const errs = [];
  async function open(dress) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await mock.install(ctx);
    await ctx.addInitScript(d => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en', dress: d })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} }, dress);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(dress + ': ' + e.message));
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
    return { ctx, p };
  }
  async function card(p, shot) {
    await p.evaluate(() => LV.go('home')); await p.waitForTimeout(500); await p.mouse.move(5, 5); await p.waitForTimeout(200);
    await p.locator('.bcase').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    const sp = p.locator('.bcase .bc-bay').nth(1).locator('.bk .book-spine').nth(2); const sb = await sp.boundingBox();
    await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height * 0.55, { steps: 3 }); await p.waitForTimeout(700);
    const c = await p.evaluate(() => { const e = document.getElementById('lib-preview'), s = getComputedStyle(e), q = k => e.querySelector(k) ? getComputedStyle(e.querySelector(k)).color : null;
      return { shown: s.display !== 'none' && +s.opacity > 0.9, bg: s.backgroundImage, title: q('.libp-title'), sub: q('.libp-author'), note: q('.libp-note'), attr: document.documentElement.getAttribute('data-card-night') }; });
    if (shot) { const cb = await p.locator('#lib-preview').boundingBox(), bx = await p.locator('.bcase').first().boundingBox(); const y = Math.min(bx.y - 8, cb.y - 44);
      await p.screenshot({ path: path.join(out, shot), clip: { x: bx.x - 8, y, width: bx.width + 16, height: bx.y + bx.height + 8 - y } }); }
    return c;
  }
  function readable(c, label) { const st = (c.bg.match(/rgba?\([^)]*\)/g) || []).map(rgb); const top = st[0], bot = st[st.length - 1];
    for (const [k, min] of [['title', 7], ['sub', 4.5], ['note', 4.5]]) if (c[k]) { const r = Math.min(ratio(rgb(c[k]), top), ratio(rgb(c[k]), bot)); ok(r >= min, label + ': its ' + k + ' reads clearly (contrast ' + r.toFixed(1) + ')'); } }
  console.log('1. by Night');
  let { ctx, p } = await open('night');
  let c = await card(p, 'card217-night-aubergine.png');
  ok(c.shown && c.attr === 'aubergine' && /rgb\(41, 31, 48\)/.test(c.bg) && !/rgb\(36, 24, 19\)/.test(c.bg), 'the card is aubergine by default, no longer brown (' + c.bg.slice(0, 60) + ')');
  readable(c, 'aubergine');
  await p.evaluate(() => LV.go('settings', { room: 'look' })); await p.waitForTimeout(900);
  const row = await p.evaluate(() => /Volume cards by Night/.test(document.body.innerText) && /Plum leather/.test(document.body.innerText));
  ok(row, 'Look offers Volume cards by Night: Aubergine or Plum leather');
  const pressed = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Plum leather' && x.offsetParent); if (!b) return false; b.click(); return true; });
  await p.waitForTimeout(400);
  ok(pressed && await p.evaluate(() => LV.S.cardNight === 'plum' && document.documentElement.getAttribute('data-card-night') === 'plum'), 'pressing Plum leather chooses it at once');
  await p.screenshot({ path: path.join(out, 'card217-look-row.png') });
  const nk = await p.evaluate(() => { const k = document.querySelector('#settings-page .seg .key[aria-pressed="true"]'); return k ? getComputedStyle(k).backgroundImage : ''; });
  ok(/rgb\(247, 239, 251\)|rgb\(190, 156, 210\)/.test(nk), 'by Night the Settings page\'s chosen choice keeps its lilac (' + nk.slice(0, 60) + ')');
  c = await card(p, 'card217-night-plum.png');
  ok(c.shown && /rgb\(79, 44, 74\)/.test(c.bg), 'the card is then plum leather (' + c.bg.slice(0, 60) + ')');
  readable(c, 'plum leather');
  await ctx.close();
  console.log('2. by Day');
  ({ ctx, p } = await open('day'));
  await p.evaluate(() => LV.go('settings', { room: 'look' })); await p.waitForTimeout(900); await p.mouse.move(2, 450);
  const keys = await p.evaluate(() => { const ks = [...document.querySelectorAll('#settings-page .seg .key')]; const on = ks.find(k => k.getAttribute('aria-pressed') === 'true' && k.textContent.trim() === 'Aubergine'), off = ks.find(k => k.textContent.trim() === 'Plum leather');
    const st = k => { const s = getComputedStyle(k); return { bg: s.backgroundImage + ' ' + s.backgroundColor, sh: s.boxShadow }; }; return { on: st(on), off: st(off) }; });
  ok(/none rgba\(0, 0, 0, 0\)/.test(keys.off.bg) && keys.off.sh === 'none', 'by Day an unchosen choice lies flat in its row, with no face and no shadow (' + keys.off.sh.slice(0, 40) + ')');
  ok(/rgb\(232, 214, 234\)/.test(keys.on.bg) && /rgb\(180, 140, 187\) 0px 2px 0px/.test(keys.on.sh), 'by Day the chosen choice is raised in the day\'s tint, on its mid-tint edge (' + keys.on.bg.slice(0, 60) + ')');
  const kb = await p.locator('#settings-page .seg .key', { hasText: 'Plum leather' }).first().boundingBox(); await p.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await p.waitForTimeout(350);
  const lift = await p.evaluate(() => { const k = [...document.querySelectorAll('#settings-page .seg .key')].find(x => x.textContent.trim() === 'Plum leather'); const s = getComputedStyle(k); return s.transform + ' | ' + s.boxShadow; });
  ok(/matrix\(1, 0, 0, 1, 0, -1\)/.test(lift) && !/^none/.test(lift.split(' | ')[1]), 'under the pointer the unchosen choice rises (' + lift.slice(0, 50) + ')');
  await p.mouse.move(2, 450);
  c = await card(p, 'card217-day.png');
  ok(c.shown && /rgb\(255, 255, 255\)/.test(c.bg), 'by Day the card is the pearl sheet (' + c.bg.slice(0, 60) + ')');
  await p.evaluate(() => LV.set('cardNight', 'plum')); c = await card(p, null);
  ok(/rgb\(255, 255, 255\)/.test(c.bg), 'by Day it stays the pearl sheet with Plum leather chosen too');
  await ctx.close();
  ok(errs.length === 0, 'no page error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
