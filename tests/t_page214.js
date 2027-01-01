// Build 214: The page with Around it, and its Look panel clear of the bar (her word, 27 December 2026: "Build all three").
// Build 213's checks (lift, choose, rewrite, move, delete, add, look, copy and paste; kept over a reload; Undo; by Day and by
// Night), and: Around it chooses the part that holds the one chosen; a part low in the window opens its Look panel above the bar,
// never over its keys. The last line gives both, PASS or FAIL.
// node tests/t_page214.js [URL] [OUT_DIR]   (URL: the page served, as t_smoke.js has it; OUT_DIR: where its pictures go)
// Lift, choose, rewrite, move, delete, add, look, copy and paste; kept over a reload; Undo; by Day and by Night
const { chromium } = require('playwright');
const URL0 = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', SH = (process.argv[3] || require('os').tmpdir()) + '/';
const R = {};
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 860 }, deviceScaleFactor: 2 });
  let p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  const boot = async () => { await p.goto(URL0, { timeout: 120000 }); await p.waitForSelector('#main .view', { timeout: 60000 }); await p.waitForTimeout(2500); await p.keyboard.press('Escape'); await p.waitForTimeout(700);
    if (await p.getByText('I have read and agree').count()) { try { await p.getByText('I have read and agree').first().click(); await p.waitForTimeout(300); await p.getByRole('button', { name: 'I agree' }).click(); await p.waitForTimeout(900); } catch (e) { R.termsErr = String(e.message).slice(0, 120); } } };
  const center = async sel => { const bx = await p.locator(sel).first().boundingBox(); return { x: bx.x + bx.width / 2, y: bx.y + Math.min(bx.height / 2, 18) }; };
  const settled = async sel => { let a = ''; for (let i = 0; i < 40; i++) { const z = JSON.stringify(await p.locator(sel).first().boundingBox()); if (z === a) return; a = z; await p.waitForTimeout(100); } };   // the page narrows as the studio docks: wait until the part stands still
  const pick = async sel => { await settled(sel); const c = await center(sel); await p.mouse.move(c.x, c.y); await p.waitForTimeout(250); const up = await p.evaluate(s => document.querySelector(s).classList.contains('cv-pg-up'), sel); await p.mouse.click(c.x, c.y); await p.waitForTimeout(350); return up; };
  const key = async a => { await p.click('#cv-ptools .cv-pk[data-a="' + a + '"]'); await p.waitForTimeout(400); };
  await boot();
  await p.evaluate(() => { LV.studio.open('page'); }); await p.waitForTimeout(900);
  await p.evaluate(() => LV.studio.page.on()); await p.waitForTimeout(900);
  R.docked = await p.evaluate(() => document.documentElement.classList.contains('cv-st-docked'));
  const H = '#main .view h1, #main .view h2';
  R.liftOnHeading = await pick(H);
  R.bar = await p.evaluate(() => { const b = document.getElementById('cv-ptools'); return b && !b.hidden ? b.querySelector('.cv-pg-what').textContent : null; });
  await key('rewrite'); await p.keyboard.press('Control+A'); await p.keyboard.type('Clavis, my own way in'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  R.heading = await p.evaluate(s => document.querySelector(s).textContent, H);
  await p.screenshot({ path: SH + 'pg_day_bar.png' });
  R.par = await p.evaluate(() => { const v = document.querySelector('#main .view'); const PART = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,figure,section,article,aside,header,footer,button,[class*="card"],[class*="tile"]'; let best = null, bn = 0; [...v.querySelectorAll('*')].forEach(e => { const n = [...e.children].filter(k => k.matches(PART) && k.getBoundingClientRect().height > 20).length; if (n > bn && n === e.children.length) { best = e; bn = n; } }); if (!best || bn < 3) return null; best.setAttribute('data-test-par', '1'); return best.tagName + '.' + String(best.className).slice(0, 30) + ' (' + bn + ')'; });
  const cards = '[data-test-par] > *';
  R.nCards = await p.evaluate(s => document.querySelectorAll(s).length, cards);
  if (R.nCards >= 3) {
    const first = await p.evaluate(s => document.querySelectorAll(s)[0].textContent.replace(/\s+/g, ' ').trim().slice(0, 30), cards);
    await pick(cards + ':nth-child(1)'); await key('down'); R.movedDown = await p.evaluate(o => document.querySelectorAll(o.s)[1].textContent.replace(/\s+/g, ' ').trim().slice(0, 30) === o.f, { s: cards, f: first });
    await pick(cards + ':nth-child(3)'); await key('delete'); R.hidden = await p.evaluate(s => document.querySelectorAll(s)[2].getAttribute('data-clv-hidden'), cards);
  }
  await pick(H); await key('add'); await p.keyboard.press('Control+A'); await p.keyboard.type('A line of my own.'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  R.added = await p.evaluate(() => { const a = document.querySelector('#main .view .cv-pg-add'); return a ? a.textContent.trim() : null; });
  R.sizeBuilt = await p.evaluate(s => getComputedStyle(document.querySelector(s)).fontSize, H);
  await pick(H); await key('look');
  R.barClear = await p.evaluate(() => { const b = document.getElementById('cv-ptools').getBoundingClientRect(), k = document.getElementById('cv-plook').getBoundingClientRect(), st = document.getElementById('cv-studio').getBoundingClientRect(); return b.right <= st.left + 1 && k.right <= st.left + 1; });
  await p.click('#cv-plook .cv-pk:has-text("Larger")'); await p.waitForTimeout(400);
  R.size = await p.evaluate(s => getComputedStyle(document.querySelector(s)).fontSize, H);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // build 214: Around it chooses the nearest part around the one chosen
  R.around = await p.evaluate(() => { const PART = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,figure,section,article,aside,header,footer,button,[class*="card"],[class*="tile"]'; const v = document.querySelector('#main .view');
    const inner = [...v.querySelectorAll(PART)].find(x => { const up = x.parentElement && x.parentElement.closest(PART); const r = x.getBoundingClientRect(); return up && up !== v && v.contains(up) && r.height > 8 && r.top > 60 && r.bottom < innerHeight - 20 && r.left < 800 && !x.closest('input,textarea,select,[contenteditable="true"],.note,.sticky,[data-hers],.cv-pg-add'); });
    document.querySelectorAll('[data-test-in]').forEach(x => x.removeAttribute('data-test-in')); if (!inner) return 'no part inside another'; inner.setAttribute('data-test-in', '1'); return 'ok'; });
  if (R.around === 'ok') {
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); await pick('[data-test-in]');
    const before = await p.evaluate(() => { const ch = document.querySelector('.cv-pg-ch'); if (!ch) return null; ch.setAttribute('data-test-was', '1'); return ch.tagName; });
    await key('around');
    R.around = await p.evaluate(() => { const PART = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,figure,section,article,aside,header,footer,button,[class*="card"],[class*="tile"]'; const was = document.querySelector('[data-test-was]'), ch = document.querySelector('.cv-pg-ch');
      const want = was && was.parentElement ? was.parentElement.closest(PART) : null; const ok = !!(ch && want && ch === want); if (was) was.removeAttribute('data-test-was'); return ok ? true : ('chose ' + (ch ? ch.tagName + '.' + String(ch.className).slice(0, 30) : 'nothing') + ', wanted ' + (want ? want.tagName + '.' + String(want.className).slice(0, 30) : 'none')); });
    R.aroundFrom = before;
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  }
  // build 214: a part low in the window opens its Look panel above the bar, never over the bar's keys
  R.low = await p.evaluate(() => { const v = document.querySelector('#main .view'); const c = [...v.querySelectorAll('h2,h3,p,li,button')].filter(x => { const r = x.getBoundingClientRect(); return r.top > 600 && r.bottom < innerHeight - 16 && r.left < 700 && r.width > 40 && !x.closest('#cv-studio'); })[0];
    document.querySelectorAll('[data-test-low]').forEach(x => x.removeAttribute('data-test-low')); if (!c) return null; c.setAttribute('data-test-low', '1'); return c.tagName + ' at ' + Math.round(c.getBoundingClientRect().top); });
  if (R.low) {
    await pick('[data-test-low]'); await key('look');
    R.lowOver = await p.evaluate(() => { const b = document.getElementById('cv-ptools').getBoundingClientRect(), k = document.getElementById('cv-plook').getBoundingClientRect(); return !(k.bottom <= b.top + 1 || k.top >= b.bottom - 1 || k.right <= b.left + 1 || k.left >= b.right - 1); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  }
  await pick(H); await key('copy');
  if (R.nCards >= 2) { await pick(cards + ':nth-child(2)'); await key('paste'); R.pasted = await p.evaluate(() => document.querySelectorAll('#main .view .cv-pg-add').length); }
  R.ops = await p.evaluate(() => LV.studio.page.state().changes.map(o => o.t).join(','));
  // the studio's room as it stands, by Day
  await p.evaluate(() => LV.studio.page.off()); await p.waitForTimeout(500);
  await p.screenshot({ path: SH + 'pg_day_studio.png' });
  // kept over a reload
  await boot();
  R.afterReload = await p.evaluate(s => ({ heading: document.querySelector(s).textContent, added: document.querySelectorAll('#main .view .cv-pg-add').length, size: document.querySelector(s).style.fontSize, hidden: document.querySelectorAll('#main .view [data-clv-hidden]').length }), H);
  await p.screenshot({ path: SH + 'pg_day_reloaded.png' });
  // Undo: the newest change taken back from the studio's room, then the change log's Undo
  await p.evaluate(() => { LV.studio.open('page'); }); await p.waitForTimeout(800);
  const nBefore = await p.evaluate(() => LV.studio.page.state().changes.length);
  await p.evaluate(() => { const k = [...document.querySelectorAll('.cv-pg-row .cv-pk')].find(x => /Take back/.test(x.textContent)); if (k) k.click(); }); await p.waitForTimeout(900);
  R.takeBack = nBefore + ' -> ' + await p.evaluate(() => LV.studio.page.state().changes.length);
  await p.evaluate(() => { LV.studio.open('log'); }); await p.waitForTimeout(700);
  await p.evaluate(() => { const k = [...document.querySelectorAll('button')].find(x => /^Undo( the last change)?$/.test(x.textContent.trim()) && x.offsetParent); if (k) k.click(); }); await p.waitForTimeout(900);
  R.afterUndo = await p.evaluate(() => LV.studio.page.state().changes.length);
  R.onceOnly = await p.evaluate(() => ({ adds: document.querySelectorAll('#main .view .cv-pg-add').length, lines: [...document.querySelectorAll('#main .view .cv-pg-add')].filter(x => x.textContent.trim() === 'A line of my own.').length }));
  // the pictures for her: a fresh profile, the heading rewritten, a line added, the heading larger; by Day and by Night
  const c2 = await b.newContext({ viewport: { width: 1366, height: 860 }, deviceScaleFactor: 2 }); const q = await c2.newPage(); q.on('pageerror', e => errs.push('pictures: ' + String(e.message).slice(0, 160)));
  const P0 = p; p = q; await boot();
  await p.evaluate(() => { LV.studio.open('page'); }); await p.waitForTimeout(800); await p.evaluate(() => LV.studio.page.on()); await p.waitForTimeout(800);
  await pick(H); await key('rewrite'); await p.keyboard.press('Control+A'); await p.keyboard.type('Clavis, my own way in'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  await pick(H); await key('add'); await p.keyboard.press('Control+A'); await p.keyboard.type('Everything I keep stays on this device.'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  await pick(H); await key('look'); await p.click('#cv-plook .cv-pk:has-text("Larger")'); await p.waitForTimeout(500);
  await p.screenshot({ path: SH + 'pic_day_look.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await pick(H); await p.waitForTimeout(2600);
  await p.screenshot({ path: SH + 'pic_day_bar.png' });
  await p.evaluate(() => { LV.S.dress = 'night'; LV.dress(); }); await p.waitForTimeout(1200); await pick(H); await p.waitForTimeout(2600);
  await p.screenshot({ path: SH + 'pic_night_bar.png' });
  R.night = await p.evaluate(() => document.documentElement.getAttribute('data-dress'));
  R.ringNight = await p.evaluate(() => { const c = document.querySelector('.cv-pg-ch'); return c ? getComputedStyle(c).outlineColor : null; });
  R.addedWhere = await p.evaluate(() => { const a = document.querySelector('#main .view .cv-pg-add'); if (!a) return null; const h = document.querySelector('#main .view h1, #main .view h2').getBoundingClientRect(), r = a.getBoundingClientRect(); return { belowHeading: r.top > h.bottom, prev: a.previousElementSibling ? (a.previousElementSibling.id || a.previousElementSibling.className) : null }; });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.evaluate(() => LV.studio.page.off()); await p.waitForTimeout(2600);
  await p.screenshot({ path: SH + 'pic_night_studio.png' });
  await p.evaluate(() => { LV.S.dress = 'day'; LV.dress(); }); await p.waitForTimeout(1500);
  await p.screenshot({ path: SH + 'pic_day_studio.png' });
  p = P0; await c2.close();
  R.errors = errs;
  console.log(JSON.stringify(R, null, 1));
  console.log('build 214: Around it ' + (R.around === true ? 'PASS' : 'FAIL ' + R.around) + ' | a low part\'s Look panel clear of the bar ' + (R.low && R.lowOver === false ? 'PASS' : 'FAIL ' + R.low + ' ' + R.lowOver) + ' | page errors ' + R.errors.length);
  await b.close();
})();
