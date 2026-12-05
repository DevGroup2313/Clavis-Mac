/* Clavis build 143: the Menu redesigned. Her words (28 November 2026): "the Menu panel still looks plain and basic and its buttons and cards
   violate a lot of my rules and set ways of working, I don't like bulky, long and wide buttons and cards and even the apps buttons are wider
   than needed, please redesign it and refine and elevate the look of the Menu panel to better reflect the app and have the Offline Project's
   sleek and refined display design and animated look and effect but customise it to reflect the Clavis app"; and "The Interpres button is
   out of format and badly placed on the "Kept on this device" folder".
   node tests/t_menu.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: 'en' })); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });

  // ---- Home: Interpres on the desk's folder, a ruled line after Travel; none on "Kept on this device" ----
  // build 175: the desk is a bay of the bookcase; each way in is a volume (div.bk), its spine carrying the id
  const home = await p.evaluate(() => { const i = document.getElementById('home-interpres'), t = document.getElementById('home-travel');
    const bk = e => e && (e.closest('.bk') || e), bay = e => e && e.closest('.bc-bay');
    return { same: !!(i && t && bay(i) && bay(i) === bay(t) && bay(i).getAttribute('data-card') === 'desk'), after: !!(t && i && bk(t).nextElementSibling === bk(i)),
      kept: !!(i && bay(i) && bay(i).getAttribute('data-card') === 'kept') }; });
  ok(home.same && home.after && !home.kept, 'Home: Interpres is one of the desk\'s volumes, after Travel, and not on "Kept on this device"');
  const rows = await p.evaluate(() => { const i = document.getElementById('home-interpres'), t = document.getElementById('home-travel'), a = i.getBoundingClientRect(), c = t.getBoundingClientRect();
    return { w: Math.round(a.width) === Math.round(c.width), h: Math.abs(a.height - c.height) < 2 }; });
  ok(rows.w && rows.h, 'and it has the same shape as Travel\'s volume');

  // ---- the Menu ----
  await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet .mn'); await p.waitForTimeout(900);
  const sh = await p.evaluate(() => { const s = document.querySelector('.sheet.mn-sheet'), r = s.getBoundingClientRect(), rim = getComputedStyle(s, '::before');
    return { w: Math.round(r.width), bottom: Math.round(r.bottom), vh: innerHeight, rim: rim.borderTopColor, motto: (document.querySelector('.mn-motto') || {}).textContent || '' }; });
  ok(sh.w <= 410, 'a narrower sheet: ' + sh.w + ' px (520 before)');
  ok(sh.bottom < sh.vh - 60, 'it ends where its contents end (bottom ' + sh.bottom + ' of ' + sh.vh + ')');
  ok(/rgba\(190, 156, 92/.test(sh.rim), 'a fine champagne rim inside it, as the Offline Project\'s panel: ' + sh.rim);
  ok(/^Clavis · [IVXLCDM]+ · [A-Z]+ · [IVXLCDM]+$/.test(sh.motto), 'the day in Latin capitals under its title: ' + sh.motto);
  const tiles = await p.evaluate(() => [...document.querySelectorAll('.mn-group[data-group="rooms"] .key.mn-row, .mn-group[data-group="clavis"] .key.mn-row')].map(k => {
    const r = k.getBoundingClientRect(), sm = k.querySelector('small'), med = k.querySelector('.mn-medal svg');
    return { id: k.id, w: Math.round(r.width), h: Math.round(r.height), tip: k.getAttribute('data-tip') || '', hidden: !sm || sm.getBoundingClientRect().width <= 1, svg: !!med, emoji: /\p{Extended_Pictographic}/u.test(k.textContent) }; }));
  /* build 173: Fontes is an app among the stones, so five rooms and Clavis's own four; build 179: Vesta joins the rooms after History, so six;
     build 182: Settings joins them after Vesta, so seven; build 183: Custodia between Vesta and Settings, so eight */
  ok(tiles.length === 12 && tiles.every(t => t.w <= 130 && t.h <= 96), 'the rooms (build 179: Vesta among them; build 182: Settings; build 183: Custodia) and Clavis\'s own (build 169: What\'s new among them) as small tiles, none bulky: ' + tiles.map(t => t.w + '×' + t.h).join(' '));
  ok(tiles.every(t => t.svg && !t.emoji), 'each with its medallion, drawn, with no emoji');
  ok(tiles.every(t => t.hidden && t.tip.length > 8), 'its name alone; what it holds is its pointer tip');
  const cols = await p.evaluate(() => getComputedStyle(document.querySelector('.mn-group[data-group="rooms"] .mn-grid')).gridTemplateColumns.split(' ').length);
  ok(cols === 3, 'three to a row');
  /* build 173 (her words, 3 December 2026): Fontes among the apps, beside Scriba, with its own mark on its own stone */
  const fontes = await p.evaluate(() => { const f = document.getElementById('mn-fontes'), w = f && f.querySelector('.cv-well svg'), prev = f && f.previousElementSibling;
    return { gem: f && f.classList.contains('cv-gem') && f.getAttribute('data-gem'), mark: !!w, after: prev && prev.id, stone: f && /^url\("data:image\/svg/.test(getComputedStyle(f, '::after').borderImageSource) }; });
  ok(fontes.gem === 'fontes' && fontes.mark && fontes.stone && fontes.after === 'mn-scriba', 'Fontes is a stone among the apps, its mark on it, beside Scriba: ' + JSON.stringify(fontes));
  const disp = await p.evaluate(() => { const r = document.getElementById('mn-display').getBoundingClientRect(); return Math.round(r.width) + '×' + Math.round(r.height); });
  ok(+disp.split('×')[0] < 260 && +disp.split('×')[1] < 46, 'Display and settings, one compact key: ' + disp);
  const gems = await p.evaluate(() => [...document.querySelectorAll('.mn-dock .key.cv-gem')].map(k => { const r = k.getBoundingClientRect(); return [k.id, Math.round(r.width), Math.round(r.height)]; }));
  ok(gems.length === 5 && gems.every(g => g[2] === 26) && gems[0][1] < 67 && gems[1][1] < 69 && gems[2][1] < 64 && gems[3][1] < 82 && gems[4][1] < 82, 'the apps\' stones closer about their names: ' + gems.map(g => g[0].replace('mn-', '') + ' ' + g[1]).join(', '));
  const anim = await p.evaluate(() => { const ks = [...document.querySelectorAll('.sheet.mn-sheet .key.mn-row')]; return ks.map(k => getComputedStyle(k).animationName + '@' + getComputedStyle(k).animationDelay); });
  ok(anim.every(a => /^mnRise@/.test(a)) && parseFloat(anim[anim.length - 1].split('@')[1]) > parseFloat(anim[0].split('@')[1]), 'each part rises into place in its turn as the Menu opens');
  const tb = await (await p.$('#mn-travel')).boundingBox(); await p.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await p.waitForTimeout(350);
  const hov = await p.evaluate(() => { const k = document.getElementById('mn-travel'); return { t: getComputedStyle(k).transform, sheen: getComputedStyle(k.querySelector('.mn-ico'), '::after').animationName, sway: getComputedStyle(k.querySelector('.mn-glyph')).animationName }; });
  ok(/matrix\(1, 0, 0, 1, 0, -2\)/.test(hov.t) && hov.sheen === 'mnSheen' && hov.sway === 'mnSway', 'under the pointer: the tile lifts, a sheen crosses its medallion, its drawing sways');
  await p.screenshot({ path: out + '/menu-day.png' });
  await p.click('#mn-travel'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => LV.route().path) === 'travel' && !(await p.$('.sheet.mn-sheet')), 'a tile goes to its room, and the Menu closes');

  // ---- Still: nothing moves ----
  await p.evaluate(() => LV.set('motion', 'still')); await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => [...document.querySelectorAll('.sheet.mn-sheet .key.mn-row')].every(k => getComputedStyle(k).animationName === 'none')), 'with Motion: Still, nothing moves');
  await p.keyboard.press('Escape'); await p.evaluate(() => LV.set('motion', 'full'));

  // ---- night ----
  await p.evaluate(() => LV.set('dress', 'night')); await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet'); await p.waitForTimeout(900);
  const night = await p.evaluate(() => { const m = document.querySelector('#mn-home .mn-ico'), cs = getComputedStyle(m); return { c: cs.color, bg: cs.backgroundImage, sh: cs.boxShadow }; });
  ok(night.c === 'rgb(212, 189, 226)' && /226, 205, 160/.test(night.sh), 'at night: lilac drawings in champagne rims');
  await p.screenshot({ path: out + '/menu-night.png' });
  await p.keyboard.press('Escape'); await p.evaluate(() => LV.set('dress', 'auto'));

  // ---- French and Kreyòl ----
  await p.evaluate(() => LV.set('lang', 'fr')); await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet'); await p.waitForTimeout(300);
  ok(/Votre bibliothèque/.test(await p.textContent('#mn-library')) && /Visite guidée/.test(await p.textContent('#mn-guide')), 'in French');
  await p.keyboard.press('Escape'); await p.evaluate(() => LV.set('lang', 'ht')); await p.click('#bar-menu'); await p.waitForSelector('.sheet.mn-sheet'); await p.waitForTimeout(300);
  ok(/Bibliyotèk ou/.test(await p.textContent('#mn-library')) && /Vizit gide/.test(await p.textContent('#mn-guide')), 'in Kreyòl');
  await p.keyboard.press('Escape'); await p.evaluate(() => LV.set('lang', 'en'));

  // ---- a phone ----
  const ph = await ctx.newPage(); await ph.setViewportSize({ width: 390, height: 844 }); await ph.goto(url + (url.includes('?') ? '&' : '?') + 'nosw');
  await ph.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); await ph.click('#bar-menu'); await ph.waitForSelector('.sheet.mn-sheet'); await ph.waitForTimeout(900);
  const pw = await ph.evaluate(() => { const s = document.querySelector('.sheet.mn-sheet').getBoundingClientRect(), g = document.querySelector('.mn-group[data-group="rooms"] .mn-grid'); return { fits: s.right <= innerWidth && s.left >= 0, cols: getComputedStyle(g).gridTemplateColumns.split(' ').length }; });
  ok(pw.fits && pw.cols === 3, 'on a phone the Menu fits, three tiles to a row');
  await ph.screenshot({ path: out + '/menu-phone.png' }); await ph.close();

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
