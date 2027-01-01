// node tests/t_quiet206.js URL [OUT_DIR]
// Build 206: the Quiet Screen 4.10 in Clavis: 4.9's checks (below), and the boats: the Minoan ship (the Minoan town's second
// choice), the reed boat (Babylon's third) and the white sailing ship (Numenor's own), carried with the flowers, named in English,
// French and Kreyol, each offered in its place's Water part, chosen, kept and drawn on the water by Day and by Night.
// Build 205: the Quiet Screen 4.9 in Clavis (shared/quiet_screen.html, Ingenium 8.63's). Ten places, the Citadelle before the elven
// valley; the dove key still opens on Velaris. Each place's own flower, drawn from its pictures (nine flowers carried, in the
// page's block ing-scene-qsc-flowers): the panel's Water part names it first (the Citadelle's red hibiscus, Velaris's moonflower and
// night-blooming cereus), then the lantern, the water lily, the glass float, the paper boat and nothing, with their words in English,
// French and Kreyol; each choice shown on the Citadelle by Day and by Night, kept, with the breathing words that go with it; Velaris's
// second flower chosen and kept; the Weather choice; no page error. WebGL through SwiftShader.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL0 = process.argv[2]; const OUT = process.argv[3] || '';
if (!URL0) { console.log('usage: node tests/t_quiet206.js URL [OUT_DIR]'); process.exit(2); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-color-profile=srgb'];
const wait = ms => new Promise(z => setTimeout(z, ms));
// the panel (Explore) is made the first time it is opened: open it to read the Water part's keys
async function openPanel(p) { await p.evaluate(() => { const r = document.getElementById('lvQuiet'); const k = [...r.querySelectorAll('button')].find(x =>
  /view and its light|vue et sa lumi|Vi a ak limy|^Explore$|^Explorer$|^Eksplore$/i.test((x.getAttribute('aria-label') || '') + (x.title ? ' ' + x.title : '')) || /^(Explore|Explorer|Eksplore)$/.test((x.textContent || '').trim()));
  if (k && !document.querySelector('#lvQuiet .qsc-obgrid')) k.click(); }); await wait(900); }
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const OBS = ['place', 'lantern', 'none', 'lily', 'float', 'boat'];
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
    const things = await p.evaluate(() => { const e = document.getElementById('ing-scene-qsc-flowers'); try { return Object.keys(JSON.parse(e.textContent)); } catch (x) { return []; } });
    ok(things.length === 12 && ['lotus4', 'wl_blue4', 'wl_white4', 'hibiscus4', 'dahlia4', 'mlily4', 'moonflower4', 'cereus4', 'pomegranate4',
      'mship4', 'reedboat4', 'whiteship4'].every(k => things.indexOf(k) >= 0), 'the nine flowers and the three boats are carried (' + things.join(', ') + ')');
    const boats = { en: ['Minoan ship', 'Reed boat', 'White sailing ship'], fr: ['Navire minoen', 'Barque de roseaux', 'Voilier blanc'],
      ht: ['Batò minoyen', 'Kannòt wozo', 'Batò blan ak vwal'] };
    for (const l of ['en', 'fr', 'ht']) { const nm = ['thMship', 'thReedboat', 'thWhiteship'].map(k => q.w[l][k]);
      ok(JSON.stringify(nm) === JSON.stringify(boats[l]), l + ': the boats are named ' + nm.join(', ')); }
    const names = { en: ['Red hibiscus', 'Moonflower', 'Night-blooming cereus'], fr: ['Hibiscus rouge', 'Fleur de lune', 'Reine de la nuit'],
      ht: ['Choublak wouj', 'Flè lalin', 'Rèn lannwit'] };
    for (const l of ['en', 'fr', 'ht']) {
      const w = q.w[l]; const nm = ['thHibiscus', 'thMoonflower', 'thCereus'].map(k => w[k]);
      ok(JSON.stringify(nm) === JSON.stringify(names[l]), l + ': the flowers are named ' + nm.join(', '));
      ok(['weatherL', 'fair', 'showers', 'rain'].every(k => typeof w[k] === 'string' && w[k].length > 1), l + ': the Weather choice has its words (' + ['weatherL', 'fair', 'showers', 'rain'].map(k => w[k]).join(', ') + ')');
      const got = ['waterL', 'middle', 'lantern', 'nothing', 'lily', 'float', 'boat'].map(k => w[k]);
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
    await p.evaluate(ob => { const Q = LV.qs_; Q.set('obp', ob); document.getElementById('fab-quiet').click(); Q.choose('citadelle'); }, ob);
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
    if (ob === 'place') {   // the Citadelle's own flower: drawn from its pictures over the water, and named in the panel
      await openPanel(p);
      const f = await p.evaluate(() => { const c = document.querySelector('#lvQuiet canvas.qsc-lamp'); const k = [...document.querySelectorAll('#lvQuiet .qsc-obgrid .qsc-key')].map(x => x.textContent);
        return { shown: !!(c && c.getBoundingClientRect().width > 40 && getComputedStyle(c).visibility !== 'hidden'), keys: k }; });
      ok(f.shown, look + ': the Citadelle\'s hibiscus is drawn on the water');
      ok(f.keys.length === 6 && /hibiscus/i.test(f.keys[0]), look + ': the Water part names it first (' + f.keys.join(', ') + ')');
    }
    ok(st.small.indexOf(wantSmall.slice(0, 24)) >= 0 || st.small === W.stay, look + ', ' + ob + ' (' + lang + '): the breathing words follow the choice ("' + st.small + '")');
    if (OUT) await p.screenshot({ path: path.join(OUT, 'citadelle_' + ob + '_' + look + '.png') });
    ok(errs.length === 0, look + ', ' + ob + ': no page error' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  // Velaris's second flower, the night-blooming cereus, chosen from the panel and kept
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    await p.evaluate(() => { LV.qs_.set('obp', 'place'); document.getElementById('fab-quiet').click(); LV.qs_.choose('city'); }); await wait(3000);
    await openPanel(p);
    const k1 = await p.evaluate(() => [...document.querySelectorAll('#lvQuiet .qsc-obgrid .qsc-key')].map(x => x.textContent));
    ok(k1[0] === 'Moonflower' && k1[1] === 'Night-blooming cereus', 'Velaris: the Water part offers its two flowers (' + k1.join(', ') + ')');
    await p.evaluate(() => { const k = [...document.querySelectorAll('#lvQuiet .qsc-obgrid .qsc-key')].find(x => x.textContent === 'Night-blooming cereus'); if (k) k.click(); }); await wait(1500);
    const k2 = await p.evaluate(() => ({ pressed: [...document.querySelectorAll('#lvQuiet .qsc-obgrid .qsc-key')].filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.textContent),
      kept: (LV.qs_.settings().obx || {}).city }));
    ok(k2.pressed.length === 1 && k2.pressed[0] === 'Night-blooming cereus' && k2.kept === 1, 'Velaris: the cereus chosen and kept (' + JSON.stringify(k2) + ')');
    ok(errs.length === 0, 'Velaris: no page error' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  // the boats, each in its place: offered in the Water part, chosen, kept and drawn, by Day and by Night
  for (const [pid, idx, want] of [['minoan', 1, ['Madonna lily', 'Minoan ship']], ['babylon', 2, ['Pomegranate blossom', 'White water lily', 'Reed boat']],
                                  ['isle', 0, ['White sailing ship']]]) for (const look of ['day', 'night']) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: look === 'night' ? 'dark' : 'light' });
    await ctx.addInitScript(look => { try { localStorage.setItem('clavis_settings', JSON.stringify({ dress: look, lang: 'en' })); } catch (e) {} }, look);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.LV && LV.qs_, null, { timeout: 30000 });
    await p.evaluate(pid => { LV.qs_.set('obp', 'place'); document.getElementById('fab-quiet').click(); LV.qs_.choose(pid); }, pid); await wait(3000);
    await openPanel(p);
    const keys = await p.evaluate(() => [...document.querySelectorAll('#lvQuiet .qsc-obgrid .qsc-key')].map(x => x.textContent));
    ok(JSON.stringify(keys.slice(0, want.length)) === JSON.stringify(want), pid + ', ' + look + ': the Water part offers ' + keys.slice(0, want.length).join(', '));
    await p.evaluate(name => { const k = [...document.querySelectorAll('#lvQuiet .qsc-obgrid .qsc-key')].find(x => x.textContent === name); if (k) k.click(); }, want[idx]);
    await wait(4000);
    const st = await p.evaluate(pid => { const c = document.querySelector('#lvQuiet canvas.qsc-lamp');
      return { pressed: [...document.querySelectorAll('#lvQuiet .qsc-obgrid .qsc-key')].filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.textContent),
        kept: (LV.qs_.settings().obx || {})[pid], shown: !!(c && c.getBoundingClientRect().width > 40 && getComputedStyle(c).visibility !== 'hidden'),
        night: document.documentElement.getAttribute('data-dress') }; }, pid);
    ok(st.pressed.length === 1 && st.pressed[0] === want[idx] && (st.kept | 0) === idx, pid + ', ' + look + ': ' + want[idx] + ' chosen and kept (' + JSON.stringify(st) + ')');
    ok(st.shown && st.night === look, pid + ', ' + look + ': it is drawn on the water');
    if (OUT) await p.screenshot({ path: path.join(OUT, 'boat_' + pid + '_' + look + '.png') });
    ok(errs.length === 0, pid + ', ' + look + ': no page error' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();
  }
  await b.close();
  console.log(pass + ' of ' + (pass + fail) + ' pass'); process.exit(fail ? 1 : 0);
})();
