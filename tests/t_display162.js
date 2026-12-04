/* Clavis build 162: Display, simpler, at her word (30 November 2026): no Paper, no tan day colour (Gilt), no Night colour but Aubergine, no
   Satin gilt, no Top bar choice (Simple), no Links choice (Underlined); the Author Studio a tab of its own after Your data, before Every setting
   at once; and the astrolabe's face by night is smoked glass, the page's dark seen through it.
     node tests/t_display162.js http://127.0.0.1:8151/clavis.html */
const { chromium } = require('playwright');
const { agreed } = require('./mock');   // build 178: Clavis's terms agreed already (they are asked once)
const URL_ = process.argv[2];
let pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } }); await agreed(ctx);
  // one who had chosen what is gone
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('t162')) { sessionStorage.setItem('t162', '1'); const k = Object.keys(localStorage).find(x => /^clavis/.test(x) && /settings|prefs|^clavis$/.test(x)); } } catch (e) {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL_); await p.waitForFunction(() => window.LV && LV.set && LV.ui, null, { timeout: 60000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { LV.S.paper = 'pearl'; LV.S.tintNight = 'onyx'; LV.S.gold = 'satin'; LV.S.bar = 'full'; LV.S.links = 'plain'; LV.S.tintDay = 'gilt'; LV.save(); });
  await p.reload(); await p.waitForFunction(() => window.LV && LV.set && LV.ui, null, { timeout: 60000 }); await p.waitForTimeout(800);
  const S = await p.evaluate(() => ({ paper: LV.S.paper, night: LV.S.tintNight, gold: LV.S.gold, bar: LV.S.bar, links: LV.S.links, day: LV.S.tintDay, attr: document.documentElement.getAttribute('data-links') }));
  ok(S.paper === 'ivory' && S.night === 'aubergine' && S.gold === 'polished' && S.bar === 'simple' && S.links === 'underline' && S.day === 'wisteria' && S.attr === 'underline',
    'choices once set to what is gone open as Clavis\'s own: Ivory, Aubergine, polished gold, the simple bar, links underlined, Wisteria (' + JSON.stringify(S) + ')');
  await p.evaluate(() => { LV.set('door', false); LV.ui.settings(); const a = document.getElementById('set-all'); if (a) a.click(); }); await p.waitForTimeout(600);
  const t = await p.evaluate(() => document.querySelector('.sheet').innerText);
  const labels = await p.evaluate(() => [...document.querySelectorAll('.sheet .opt .ol')].map(x => x.textContent.replace(/^\S+\s*/u, '').trim()));
  ok(labels.length > 20 && !labels.some(l => /^(Paper|Night colour|Gold|Top bar|Links)$/.test(l)) && !/Satin gilt/.test(t) && !/\bGilt\b/.test(t), 'Display holds no Paper, Night colour, Gold, Top bar or Links choice, and no Gilt (' + labels.length + ' settings)');
  ok(/Day colour/.test(t) && /Wisteria/.test(t) && /Ground and cards/.test(t), 'the day colour and the ground and cards are still there');
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.sheet [role="tab"], .sheet #set-all')].map(x => x.textContent.trim()));
  const iD = tabs.findIndex(x => /Your data/.test(x)), iS = tabs.findIndex(x => /Author Studio/.test(x)), iA = tabs.findIndex(x => /Every setting/.test(x));
  ok(iS > iD && iS === iD + 1 && iA > iS, 'the Author Studio is a tab of its own, right after Your data and before Every setting at once (' + tabs.join(' | ') + ')');
  const face = await p.evaluate(() => { const c = LV.astro.whole(256, true, 0, -32), x = c.getContext('2d'), d = x.getImageData(128 + 45, 128, 1, 1).data; return d[3]; });
  ok(face > 40 && face < 200, 'by night the astrolabe\'s face is smoked glass, the page seen through it (alpha ' + face + ' of 255)');
  ok(errs.length === 0, 'no page error (' + errs.slice(0, 2).join(' | ') + ')');
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
