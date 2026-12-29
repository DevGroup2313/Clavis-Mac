/* Clavis build 130: the Desk. Her words (26-27 November 2026): "Scriba (its functions, floating windows, side emoji keys, its key and
   symbol), Tabula and the family's other mini apps inside Clavis"; "I want the Scriba and Tabula additions and the other app requests".
   node tests/t_desk.js URL OUT_DIR */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', out = process.argv[3] || '.';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, acceptDownloads: true });
  await mock.install(ctx);
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('clavis_settings')) localStorage.setItem('clavis_settings', JSON.stringify({ door: false })); } catch (e) {} });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw');
  await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const app = w => p.frames().find(f => { try { return f.parentFrame() && f.name() === '' && f.url() === 'about:srcdoc' && f._cvApp === w; } catch (e) { return false; } });
  async function frameOf(sel) { const h = await p.waitForSelector(sel, { timeout: 30000 }); return await h.contentFrame(); }

  // the Menu holds the four apps
  await p.click('#bar-menu'); await p.waitForSelector('.sheet .mn');
  const rows = await p.$$eval('.sheet .mn .mn-row b, .sheet .mn .mn-app b', l => l.map(e => e.textContent).join('|'));
  ok(/Tabula\|Abacus\|Imago\|Scriba/.test(rows), 'the Menu holds the apps: ' + rows);
  await p.screenshot({ path: out + '/desk-menu.png' });
  // Tabula, whole, on the Desk
  await p.click('#mn-tabula');
  const tf = await frameOf('#cv-desk iframe[data-app="tabula"]');
  await tf.waitForLoadState('load'); await p.waitForTimeout(1500);
  const t = await tf.evaluate(() => ({ safe: !!(window.IngSafe && window.IngSafe.html), editor: !!document.getElementById('editor'), lang: window.__APP_LANG__, host: !!window.__CV_HOST,
    title: document.title }));
  ok(t.safe && t.editor && t.host, 'Tabula opens whole on the Desk, its editor there and the sanitiser first in its frame (' + JSON.stringify(t) + ')');
  ok(await p.evaluate(() => document.getElementById('cv-desk').classList.contains('on') && document.getElementById('cv-deskbar').classList.contains('on')), 'the Desk and its pill are shown');
  ok(await p.$$eval('#cv-deskbar button[data-tab]', l => l.map(e => e.textContent).join('|')).then(s => /Clavis/.test(s) && /Tabula/.test(s)), 'the pill: Clavis, then Tabula');
  await p.screenshot({ path: out + '/desk-tabula.png' });
  // a few words, kept by Tabula's own autosave, survive the float into a window
  await tf.evaluate(() => { const ed = document.getElementById('editor'); ed.focus(); ed.innerHTML = '<p>The astrolabe finds the hour.</p>'; ed.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(2600);
  ok(await p.isVisible('#fab-float'), 'the ↗ key stands above the side column while an app is open');
  await p.click('#fab-float');
  const ff = await frameOf('.cv-fw iframe[data-app="tabula"]'); await ff.waitForLoadState('load'); await p.waitForTimeout(1800);
  const kept = await ff.evaluate(() => (document.getElementById('editor') || {}).textContent || '');
  ok(/astrolabe finds the hour/.test(kept), 'floated into a window, Tabula still holds what was written (' + kept.slice(0, 50) + ')');
  ok(!(await p.evaluate(() => document.getElementById('cv-desk').classList.contains('on'))), 'the Desk steps aside for the window');
  await p.screenshot({ path: out + '/desk-window.png' });
  // fold, bring back, fill, back to the Desk
  await p.click('.cv-fw [data-k="fold"]');
  ok(await p.evaluate(() => document.querySelector('.cv-fw').classList.contains('folded')) && await p.$eval('#cv-deskbar button[data-tab="tabula"]', e => e.classList.contains('folded')), 'folded away, its tab stays on the pill, hollow');
  await p.click('#cv-deskbar button[data-tab="tabula"]');
  ok(!(await p.evaluate(() => document.querySelector('.cv-fw').classList.contains('folded'))), 'its tab brings it back');
  await p.click('.cv-fw [data-k="fill"]');
  ok(await p.evaluate(() => { const r = document.querySelector('.cv-fw').getBoundingClientRect(); return r.width > innerWidth - 30 && r.height > innerHeight - 30; }), 'it fills the screen, and the same key brings it back');
  await p.click('.cv-fw [data-k="fill"]');
  // moved by its bar
  const r0 = await p.$eval('.cv-fw', e => e.getBoundingClientRect().left); const bar = await (await p.$('.cv-fw-title')).boundingBox();
  await p.mouse.move(bar.x + 20, bar.y + 8); await p.mouse.down(); await p.mouse.move(bar.x - 120, bar.y + 40, { steps: 6 }); await p.mouse.up();
  ok(Math.abs((await p.$eval('.cv-fw', e => e.getBoundingClientRect().left)) - r0) > 80, 'it moves by its bar');
  await p.click('.cv-fw [data-k="desk"]');
  await p.waitForSelector('#cv-desk iframe[data-app="tabula"]'); ok(!(await p.$('.cv-fw')), 'back to the Desk, full width, the window closed');
  // the Desk's own way back to Clavis
  await p.click('#cv-deskbar button[data-tab="__desk"]');
  ok(!(await p.evaluate(() => document.getElementById('cv-desk').classList.contains('on'))), 'the pill’s Clavis brings Clavis back, Tabula kept open on the pill');
  // a document handed to Tabula, as Fontes hands its bibliography (Carpe Diem's tabula_incoming)
  await p.click('#cv-deskbar button.x[data-tabx="tabula"]');
  await p.evaluate(() => localStorage.setItem('tabula_incoming', JSON.stringify({ title: 'Sources', html: '<h2>Bibliography</h2><p>Shannon, C. E. (1948). A Mathematical Theory of Communication.</p>' })));
  await p.evaluate(() => LV.desk.open('tabula'));
  const tf2 = await frameOf('#cv-desk iframe[data-app="tabula"]'); await tf2.waitForLoadState('load'); await p.waitForTimeout(1500);
  ok(/Mathematical Theory of Communication/.test(await tf2.evaluate(() => (document.getElementById('editor') || {}).textContent || '')), 'what is sent to Tabula arrives in it (the bibliography from Fontes)');
  // a file saved from an app goes out as a file
  const dl = p.waitForEvent('download', { timeout: 8000 }).catch(() => null);
  await tf2.evaluate(() => parent.postMessage({ kind: 'carpe-save', name: 'essay.txt', mime: 'text/plain', bytes: new TextEncoder().encode('Clavis').buffer }, '*'));
  const d = await dl; ok(d && d.suggestedFilename() === 'essay.txt', 'a file saved from an app is handed out as a file (' + (d && d.suggestedFilename()) + ')');
  // day and night follow Clavis
  await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(500);
  ok(await tf2.evaluate(() => document.documentElement.classList.contains('cd-dark')), 'by night the app wears its night');
  await p.evaluate(() => LV.set('dress', 'day')); await p.waitForTimeout(300);
  // Abacus, Imago and Scriba open whole too
  for (const [w, probe] of [['abacus', '#docTitle'], ['slides', '#deckTitle'], ['scriba', 'body']]) {
    await p.evaluate(x => LV.desk.open(x), w);
    const f = await frameOf('#cv-desk iframe[data-app="' + w + '"]'); await f.waitForLoadState('load'); await p.waitForTimeout(1200);
    const has = await f.evaluate(s => !!document.querySelector(s) && !!(window.IngSafe && window.IngSafe.html), probe);
    ok(has, (w === 'slides' ? 'Imago' : w[0].toUpperCase() + w.slice(1)) + ' opens whole, with the sanitiser');
    await p.screenshot({ path: out + '/desk-' + w + '.png' });
  }
  ok(await p.$$eval('#cv-deskbar button[data-tab]', l => l.length) >= 4, 'each open app keeps its tab on the pill');
  // build 137, her words: "please remove the mic emoji from the side emoji buttons and put Scriba where it actually belongs with the other apps"
  await p.click('#cv-deskbar button[data-tab="__desk"]'); await p.waitForTimeout(300);
  ok(!(await p.$('#fab-scriba')), 'no 🎤 on the side column');
  await p.click('#bar-menu'); await p.waitForSelector('.sheet .mn');
  await p.waitForFunction(() => !document.getAnimations().some(a => a.animationName === 'mnRise' && a.playState === 'running'), null, { timeout: 4000 }).catch(() => {});
  ok(await p.$$eval('.sheet .mn-group[data-group="apps"] .mn-app b', l => l.map(e => e.textContent).join('|')) === 'Tabula|Abacus|Imago|Scriba|Fontes', 'Scriba stands with the other apps, in the Menu’s Apps (build 173: Fontes beside it)');
  /* her words (28 November): "give the apps buttons their original jewelled gemstone design and colours"; then "The apps buttons are way too
     big on the Menu panel": Magister's dock as Carpe Diem has it, each stone the exact size of its key there (read from Carpe Diem's build in
     this same browser: Tabula 67, Abacus 69.5, Imago 63.9, Scriba 81.8 by 26 px); and build 143, her words (28 November): "even the apps
     buttons are wider than needed": the same stones, 26 px high, closer about their names (9 px either side of the name, not 14) */
  const dock = await p.$$eval('.sheet .mn-group[data-group="apps"] .mn-app', l => l.map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return { id: e.id, gem: e.getAttribute('data-gem'), w: r.width, h: r.height, svg: /data:image\/svg\+xml/.test(cs.backgroundImage), font: cs.fontFamily, color: cs.color }; }));
  const WANT = { 'mn-tabula': 57, 'mn-abacus': 59.5, 'mn-imago': 53.9, 'mn-scriba': 71.8, 'mn-fontes': 72.4 };
  ok(dock.length === 5 && dock.every(d => Math.abs(d.w - WANT[d.id]) < 0.6 && d.h === 26), 'each app a stone 26 px high, closer about its name than the dock\'s (' + dock.map(d => d.id.slice(3) + ' ' + Math.round(d.w * 10) / 10 + '×' + d.h).join(', ') + ')');
  /* build 194 (her words, 9 December 2026: "give them their standard design and colour ... I want full parity"): each app in Carpe Diem's own
     stone and colour, lettered in white Georgia; Fontes the pale parchment stone in Carpe Diem's deep teal (the step cut of build 173 is gone) */
  ok(dock.map(d => d.gem).join('|') === 'tabula|abacus|imago|scriba|fontes' && dock.every(d => d.svg && /Georgia/.test(d.font) && (d.gem === 'fontes' ? d.color === 'rgb(15, 75, 102)' : d.color === 'rgb(255, 255, 255)')), 'each in its own stone and colour, lettered in white Georgia (Fontes in Carpe Diem\'s deep teal): ' + dock.map(d => d.gem + ' ' + d.color).join(', '));
  const cut = await p.$eval('#mn-imago', e => { const cs = getComputedStyle(e), a = getComputedStyle(e, '::after'); return { radius: cs.borderTopLeftRadius, inset: cs.boxShadow, top: cs.borderTopColor, bottom: cs.borderBottomColor, after: a.content, filter: cs.filter }; });
  ok(cut.radius === '8px' && /rgba\(198, 166, 104, 0\.55\) 0px 0px 0px 1px inset/.test(cut.inset) && /rgba\(16, 42, 58, 0\.24\) 0px 3px 6px/.test(cut.inset) && cut.top === 'rgba(255, 255, 255, 0.42)' && cut.bottom === 'rgba(0, 0, 0, 0.55)' && (cut.after === 'none' || cut.after === 'normal') && cut.filter === 'none', 'Carpe Diem\'s stone: 8-pixel corners, its gilt line and cast shadow, lit above and shaded below, no cut drawing laid over it (' + JSON.stringify(cut) + ')');
  ok(await p.$$eval('.sheet .mn-group[data-group="apps"] .mn-dock', l => l.length === 1 && getComputedStyle(l[0]).display === 'flex' && getComputedStyle(l[0]).columnGap === '7px' && getComputedStyle(l[0]).justifyContent === 'center'), 'a row of stones 7 px apart, centred in the Menu');
  ok(!!(await p.$('#mn-scriba .cv-nib svg')), 'Scriba with its nib and sound waves, as in the dock');
  const ab = await (await p.$('#mn-abacus')).boundingBox(); await p.mouse.move(ab.x + ab.width / 2, ab.y + ab.height / 2); await p.waitForTimeout(400);
  const abh = await p.$eval('#mn-abacus', e => ({ svg: /data:image\/svg\+xml/.test(getComputedStyle(e).backgroundImage), t: getComputedStyle(e).transform }));
  ok(abh.svg && /matrix\(1, 0, 0, 1, 0, -3\)/.test(abh.t), 'under the pointer the stone keeps its face and rises 3 px, as in Carpe Diem (' + abh.t + ')');
  await p.screenshot({ path: out + '/desk-menu-dock.png' });
  /* build 194: by Night, Carpe Diem's night stone: a soft white name (Fontes in its night teal), a breath of light under the drawing */
  await p.mouse.move(4, 600); await p.evaluate(() => LV.set('dress', 'night')); await p.waitForTimeout(400);
  const nst = await p.$$eval('.sheet .mn-group[data-group="apps"] .mn-app', l => l.map(e => { const cs = getComputedStyle(e); return [e.getAttribute('data-gem'), cs.color, cs.backgroundColor, /rgba\(255, 255, 255, 0\.4\) 0px 1px 0px 0px inset/.test(cs.boxShadow)]; }));
  ok(nst.length === 5 && nst.every(n => (n[0] === 'fontes' ? n[1] === 'rgb(13, 63, 87)' : n[1] === 'rgb(232, 232, 236)') && n[2] === 'rgba(255, 255, 255, 0.06)' && n[3]), 'by Night, Carpe Diem\'s night stones: ' + nst.map(n => n[0] + ' ' + n[1]).join(', '));
  await p.screenshot({ path: out + '/desk-menu-dock-night.png' });
  await p.evaluate(() => LV.set('dress', 'day')); await p.waitForTimeout(300);
  await p.click('#mn-scriba'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => LV.desk.state().active === 'scriba' && LV.desk.state().shown), 'and opens Scriba');
  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
