// node tests/t_quiet204.js URL [OUT_DIR]
// Build 204: the Quiet Screen 4.5 in Clavis (shared/quiet_screen.html, Ingenium's). The Citadelle among the places (ten, the
// Citadelle before the elven valley; the dove key still opens on Velaris); the panel's Water part with its five choices for the middle of the water (the
// lantern, a water lily, a glass float, a paper boat, nothing) and their words in English, French and Kreyol; each choice shown on
// the Citadelle by Day and by Night, with the breathing words that go with it; no page error. WebGL through SwiftShader.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL0 = process.argv[2]; const OUT = process.argv[3] || '';
if (!URL0) { console.log('usage: node tests/t_quiet204.js URL [OUT_DIR]'); process.exit(2); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-color-profile=srgb'];
const wait = ms => new Promise(z => setTimeout(z, ms));
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const OBS = ['lantern', 'none', 'lily', 'float', 'boat'];
(async () => {
  const b = await chromium.launch({ args: GL });
  // the places and the words, as the page carries them
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    const q = await p.evaluate(() => { const C = window.CV_QUIET; return { ids: C.places().map(x => x.id), w: C.words, v: QuietScreen.v + '.' + QuietScreen.rev }; });
    ok(q.ids.length === 14 && ['moonlake', 'mistlake', 'dusklake', 'lanternlake'].every((k, i) => q.ids.indexOf(k) === 10 + i), 'the ten places, then the four quiet scenes (' + q.ids.join(', ') + ')');
    // the dove key opens the screen as she does (its words set first in Clavis's language); Velaris is the place it opens on
    await p.evaluate(() => document.getElementById('fab-quiet').click()); await wait(1500);
    const first = await p.evaluate(() => ({ open: LV.qs_.isOpen(), place: LV.qs_.place() }));
    ok(first.open && first.place === 'city', 'the dove key opens the screen on Velaris, as before (' + first.place + ')');
    ok(q.ids.indexOf('citadelle') >= 0 && q.ids.indexOf('citadelle') === q.ids.indexOf('vale') - 1, 'the Citadelle is among them, before the elven valley');
    const want = { en: ['Water', 'In the middle', 'Lantern', 'Nothing', 'Water lily', 'Glass float', 'Paper boat'],
      fr: ['Eau', 'Au milieu', 'Lanterne', 'Rien', 'Nénuphar', 'Flotteur en verre', 'Bateau en papier'],
      ht: ['Dlo', 'Nan mitan', 'Lantèn', 'Anyen', 'Flè sou dlo', 'Boul vè', 'Batò papye'] };
    for (const l of ['en', 'fr', 'ht']) {
      const w = q.w[l]; const got = ['waterL', 'middle', 'lantern', 'nothing', 'lily', 'float', 'boat'].map(k => w[k]);
      ok(JSON.stringify(got) === JSON.stringify(want[l]), l + ': the Water part says ' + got.join(', '));
      ok(['hintNone', 'hintLily', 'hintFloat', 'hintBoat', 'breatheNone'].every(k => typeof w[k] === 'string' && w[k].length > 20), l + ': each choice has its own press line, and the ring its breathing words');
    }
    ok(errs.length === 0, 'no page error on opening Clavis' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  // each choice on the Citadelle, by Day and by Night (the lantern and nothing in French and in Kreyol, so all three languages show)
  for (const look of ['day', 'night']) for (const ob of OBS) {
    const lang = ob === 'lantern' ? (look === 'day' ? 'ht' : 'fr') : ob === 'none' ? (look === 'day' ? 'fr' : 'ht') : 'en';
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: look === 'night' ? 'dark' : 'light' });
    await ctx.addInitScript(([look, lang]) => { try { localStorage.setItem('clavis_settings', JSON.stringify({ dress: look, lang: lang })); } catch (e) {} }, [look, lang]);
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_FILE_NOT_FOUND|net::/.test(m.text())) errs.push(m.text()); });
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    await p.evaluate(ob => { const Q = LV.qs_; Q.set('obp', ob);   // since the Quiet Screen 5 the choice is kept as obp, each place's own thing when none is chosen
      document.getElementById('fab-quiet').click(); Q.choose('citadelle'); }, ob);
    let s; const t0 = Date.now();
    do { await wait(300); s = await p.evaluate(() => { const Q = LV.qs_, c = Q.scene(); return { open: Q.isOpen(), place: Q.place(), ready: !!(c.land && c.land.ready) }; }); }
    while (!(s.ready && s.place === 'citadelle') && Date.now() - t0 < 20000);
    await wait(2500);
    const st = await p.evaluate(() => { const r = document.getElementById('lvQuiet'); return { ob: r && r.getAttribute('data-qsc-ob'), small: (r && r.querySelector('.qsc-small') || {}).textContent || '',
      night: document.documentElement.getAttribute('data-dress'), set: LV.qs_.settings().obp, lamp: ((r && r.querySelector('.qsc-lamp')) || { style: {} }).style.visibility || '' }; });
    ok(s.open && s.ready && s.place === 'citadelle', look + ', ' + ob + ': the screen is open on the Citadelle, its land drawn');
    ok(st.set === ob && (st.ob === ob || (ob === 'lantern' && !st.ob)), look + ', ' + ob + ': the choice is kept and shown (' + st.ob + ')');
    ok(st.night === look, look + ', ' + ob + ': Clavis is dressed for ' + look);
    const words = await p.evaluate(() => window.CV_QUIET.words);
    const W = words[lang];
    const wantSmall = ob === 'lantern' ? W.breathe : W.breatheNone;
    ok(st.small.indexOf(wantSmall.slice(0, 24)) >= 0 || st.small === W.stay, look + ', ' + ob + ' (' + lang + '): the breathing words follow the choice ("' + st.small + '")');
    if (OUT) await p.screenshot({ path: path.join(OUT, 'citadelle_' + ob + '_' + look + '.png') });
    ok(errs.length === 0, look + ', ' + ob + ': no page error' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  await b.close();
  console.log(pass + ' of ' + (pass + fail) + ' pass'); process.exit(fail ? 1 : 0);
})();
