// node tests/t_quiet212.js URL [OUT_DIR]
// Build 212: the Quiet Screen 5.0 in Clavis (shared/quiet_screen.html, Ingenium 8.92's). The owner's words (26 December 2026): "The
// waterfalls are all still weirdly placed and also look really fake." Of the previews: "Release all four".
// - fourteen places: the ten cities, then the four quiet scenes (the Moonlit lake, the Moon in mist, Dusk, the Lantern), named in English,
//   French and Kreyol, the list's words for them in each; the four stand on one land, carried once (lv-quiet-place-lake);
// - the elven valley and Velaris carry their filmed falls (the land's cut: every frame of the water, in one grey picture) and their
//   pictures by Day; the film of the falls carried since 4.4 is gone from the page;
// - each of the six places opened by Day and by Night: the screen open on it, its land drawn, no page error.
// WebGL through SwiftShader.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL0 = process.argv[2]; const OUT = process.argv[3] || '';
if (!URL0) { console.log('usage: node tests/t_quiet212.js URL [OUT_DIR]'); process.exit(2); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-color-profile=srgb'];
const wait = ms => new Promise(z => setTimeout(z, ms));
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const CITIES = ['alexandria', 'thebes', 'babylon', 'tenochtitlan', 'minoan', 'angkor', 'citadelle', 'vale', 'isle', 'city'];
const SCENES = ['moonlake', 'mistlake', 'dusklake', 'lanternlake'];
const NAMES = { en: ['Moonlit lake', 'Moon in mist', 'Dusk', 'Lantern'], fr: ['Lac au clair de lune', 'Lune dans la brume', 'Crépuscule', 'Lanterne'],
  ht: ['Lak anba lalin', 'Lalin nan bwouya', 'Labrin', 'Lantèn'] };
const HEAD = { en: 'Quiet scenes', fr: 'Scènes calmes', ht: 'Sèn kalm' };
(async () => {
  const b = await chromium.launch({ args: GL });
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    const q = await p.evaluate(() => { const C = window.CV_QUIET; const blk = id => { const e = document.getElementById('lv-quiet-place-' + id); if (!e) return null; try { return JSON.parse(e.textContent); } catch (x) { return 'bad'; } };
      const v = blk('vale'), c = blk('city'), l = blk('lake');
      return { ids: C.places().map(x => x.id), w: C.words, v: QuietScreen.v + '.' + QuietScreen.rev,
        vale: v && { cut: /^data:image\/webp/.test(v.cut || ''), day: !!v.day, still: !!v.still }, city: c && { cut: /^data:image\/webp/.test(c.cut || ''), day: !!c.day, still: !!c.still },
        lake: l && { day: !!l.day, land: !!l.land }, sceneBlocks: ['moonlake', 'mistlake', 'dusklake', 'lanternlake'].filter(id => document.getElementById('lv-quiet-place-' + id)).length,
        lakes: document.querySelectorAll('[id="lv-quiet-place-lake"]').length, oldFilm: /qsc-falls|QSC_FALLS|fallsFilm/.test(document.documentElement.innerHTML.slice(0, 40000000)) }; });
    ok(JSON.stringify(q.ids) === JSON.stringify(CITIES.concat(SCENES)), 'fourteen places: the ten cities, then the four quiet scenes (' + q.ids.join(', ') + ')');
    ok(q.vale && q.vale.cut && q.vale.day && q.vale.still, 'the elven valley carries its filmed falls, its Day picture and its still picture ' + JSON.stringify(q.vale));
    ok(q.city && q.city.cut && q.city.day && q.city.still, 'Velaris carries its filmed fall, its Day picture and its still picture ' + JSON.stringify(q.city));
    ok(q.lake && q.lake.land && q.lake.day && q.lakes === 1 && q.sceneBlocks === 0, 'the four scenes stand on one lake, carried once, by Night and by Day');
    ok(!q.oldFilm, 'the film of the falls carried since 4.4 is not in the page');
    const names = await p.evaluate(() => { const out = {}; for (const l of ['en', 'fr', 'ht']) { const save = LV.lang; LV.lang = () => l; out[l] = CV_QUIET.places().slice(-4).map(x => x.name); LV.lang = save; } return out; });
    for (const l of ['en', 'fr', 'ht']) {
      ok(JSON.stringify(names[l]) === JSON.stringify(NAMES[l]), l + ': the scenes are named ' + (names[l] || []).join(', '));
      const w = q.w[l] || {}; ok(w.scenes === HEAD[l] && (w.placeS || '').length > 3 && (w.placesS || '').length > 10, l + ': the list says ' + [w.scenes, w.placeS, w.placesS].join(' | '));
    }
    ok(errs.length === 0, 'no page error on opening Clavis' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  for (const look of ['day', 'night']) for (const id of ['vale', 'city'].concat(SCENES)) {
    const lang = id === 'dusklake' ? 'fr' : id === 'lanternlake' ? 'ht' : 'en';
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: look === 'night' ? 'dark' : 'light' });
    await ctx.addInitScript(([look, lang]) => { try { localStorage.setItem('clavis_settings', JSON.stringify({ dress: look, lang: lang })); } catch (e) {} }, [look, lang]);
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_FILE_NOT_FOUND|net::/.test(m.text())) errs.push(m.text()); });
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    await p.evaluate(id => { document.getElementById('fab-quiet').click(); LV.qs_.choose(id); }, id);
    let s; const t0 = Date.now();
    do { await wait(300); s = await p.evaluate(() => { const Q = LV.qs_, c = Q.scene(); return { open: Q.isOpen(), place: Q.place(), ready: !!(c.land && c.land.ready) }; }); }
    while (!(s.ready && s.place === id) && Date.now() - t0 < 25000);
    await wait(2500);
    const st = await p.evaluate(() => ({ dress: document.documentElement.getAttribute('data-dress'), small: ((document.querySelector('#lvQuiet .qsc-small') || {}).textContent || '').trim() }));
    ok(s.open && s.ready && s.place === id, look + ', ' + id + ': the screen is open on it, its land drawn');
    ok(st.dress === look, look + ', ' + id + ': Clavis is dressed for ' + look);
    if (SCENES.indexOf(id) >= 0) ok(st.small.length > 20, look + ', ' + id + ' (' + lang + '): its breathing words are said (' + st.small.slice(0, 90) + ')');
    ok(errs.length === 0, look + ', ' + id + ': no page error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    if (OUT) await p.screenshot({ path: path.join(OUT, 'q212_' + look + '_' + id + '.png') });
    await ctx.close();
  }
  await b.close();
  console.log((fail ? 'FAILED ' : 'PASSED ') + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
