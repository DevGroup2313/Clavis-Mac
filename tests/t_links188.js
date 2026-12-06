/* Clavis build 188: her link rule. Her words (6 December 2026): "I also want you to underline "Why" and "Fold" dark purple text and make
   them animated upon hover just like the ones from the "Terms and Conditions", that way they all have the same animated and clickable as
   the rest of the app. Please make the fix and adopt this as a rule just like it is done in Ingenium for Clavis so that I don't have to keep
   making that request and I can have full and exact parity throughout the app."
   1. The Terms' "Read it in full" is the measure: its line, at rest and under the pointer, read from the real sheet.
   2. The Author Studio's Why and Fold, and its Read and Fold: that line, stepping down under the pointer and the keyboard's focus, the
      colour unchanged; the keys around them are left to their words' own line.
   3. What's new: Read more and Fold carry it; the key itself carries none, so no line runs under its arrow.
   4. The sweep: a word key drawn later has the line before the page is painted; looked at again by Night; keys with a face, tabs, chosen
      keys, keys in grey ink and keys whose word has a line of its own are left as they are; Still steps the line at once.
   5. On the pages, sheets and rooms looked at, by Day and by Night: no word key in colour left without a line, none with two lines.
   6. The reader: a link whose address was refused is plain words; the Original key only for a page from the web.
   node tests/t_links188.js URL      (the repository served over http). Every name and word here is invented. */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const U = url + (url.includes('?') ? '&' : '?') + 'nosw';
/* a key's line as drawn: line, offset, thickness, its colour and the line's */
const LINE = (a) => { const sel = Array.isArray(a) ? a[0] : a, ps = Array.isArray(a) ? a[1] : null, e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e, ps);
  return { line: c.textDecorationLine, off: c.textUnderlineOffset, th: c.textDecorationThickness, color: c.color, dc: c.textDecorationColor, dur: c.transitionDuration, prop: c.transitionProperty }; };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const watch = (p) => { p.on('pageerror', e => errs.push('page: ' + String(e))); p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); }); };

  /* ---- 1. the measure: the Terms' Read it in full, on the real sheet (a first start: the door, then the terms) ---- */
  console.log('1. the measure: the Terms’ Read it in full');
  const c0 = await b.newContext({ viewport: { width: 1280, height: 900 } }); await mock.install(c0, { terms: false });
  await c0.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
    { door: true, lang: 'en', dress: 'day' });
  const p0 = await c0.newPage(); watch(p0);
  await p0.goto(U); await p0.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  await p0.waitForSelector('#door .door-card', { timeout: 15000 }); await p0.waitForTimeout(1200); await p0.click('#door-open');
  await p0.waitForSelector('#cvt-veil .cvt-sc[data-sc="2"] .cvt-rf u', { timeout: 8000 });
  const R0 = await p0.evaluate(LINE, '.cvt-sc[data-sc="2"] .cvt-rf u');
  await p0.hover('.cvt-sc[data-sc="2"]'); await p0.waitForTimeout(500);
  const R1 = await p0.evaluate(LINE, '.cvt-sc[data-sc="2"] .cvt-rf u');
  await c0.close();
  ok(R0 && /underline/.test(R0.line) && R0.off === '3px' && R0.th === '1.5px' && R1.off === '5px' && R1.th === '2px' && R1.color === R0.color && R1.dc === R0.dc,
    'the Terms’ line: 1.5px, 3px below the letters, stepping to 5px and 2px under the pointer, its colour unchanged (' + JSON.stringify([R0 && R0.off, R0 && R0.th, R1 && R1.off, R1 && R1.th]) + ')');

  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Europe/London' });
  await mock.install(ctx, {});
  await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
    { door: false, lang: 'en' });
  const p = await ctx.newPage(); watch(p); p.setDefaultTimeout(40000);
  const open = async (hash) => { await p.goto('about:blank'); await p.goto(U + (hash || '')); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); await p.waitForTimeout(300); };
  await open('#/home');
  /* the line the rule should draw for a colour: the Terms' own mixture of it */
  const mix = (c) => p.evaluate(col => { const s = document.createElement('span'); s.style.color = col; s.style.textDecorationColor = 'color-mix(in srgb, currentColor 55%, transparent)';
    document.body.appendChild(s); const v = getComputedStyle(s).textDecorationColor; s.remove(); return v; }, c);
  /* as the Terms' line: at rest and under the pointer (or the keyboard), the colour of the word and of its line unchanged */
  const asTerms = async (a, z) => a && z && /underline/.test(a.line) && a.off === R0.off && a.th === R0.th && z.off === R1.off && z.th === R1.th && z.color === a.color && z.dc === a.dc && a.dc === await mix(a.color);
  /* the keyboard's focus: given by a Tab and a Shift+Tab, so that it shows as the keyboard's */
  const keyFocus = async (sel) => { await p.mouse.move(2, 2); await p.evaluate(s => document.querySelector(s).focus(), sel); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(450);
    return p.evaluate(s => { const e = document.querySelector(s); return document.activeElement === e && e.matches(':focus-visible'); }, sel); };
  const ok2 = (x) => JSON.stringify(x && [x.off, x.th, x.color]);
  /* at rest: no pointer over it, no focus on it */
  const rest = async () => { await p.evaluate(() => { const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); }); await p.mouse.move(2, 2); await p.waitForTimeout(500); };

  for (const dress of ['day', 'night']) {
    await open('#/home'); await p.evaluate(d => { LV.S.dress = d; LV.S.dressHold = 1; LV.dress(); }, dress); await p.waitForTimeout(300);
    const D = dress === 'day' ? 'By Day' : 'By Night';

    /* ---- 2. the Studio's Why and Fold, its Read and Fold ---- */
    console.log('2. ' + D + ': the Author Studio’s Why and Fold');
    await p.evaluate(() => LV.studio.open()); await p.waitForSelector('#st-ts .ts-row .o', { timeout: 40000 }); await p.waitForTimeout(400);
    const why0 = await p.evaluate(LINE, '#st-ts .ts-row .o');
    await p.hover('#st-ts .ts-row', { force: true }); await p.waitForTimeout(450);
    const why1 = await p.evaluate(LINE, '#st-ts .ts-row .o');
    ok(await p.evaluate(() => document.querySelector('#st-ts .ts-row .o').textContent === 'Why') && await asTerms(why0, why1), D + ', Why is underlined as the Terms’ line and steps down under the pointer, its colour unchanged: ' + ok2(why0) + ' → ' + ok2(why1));
    const kf = await keyFocus('#st-ts .ts-row'); const why2 = await p.evaluate(LINE, '#st-ts .ts-row .o');
    ok(kf && why2.off === R1.off && why2.th === R1.th && why2.color === why0.color, D + ', and under the keyboard’s focus too (' + kf + ', ' + ok2(why2) + ')');
    await p.click('#st-ts .ts-row', { force: true }); await rest();
    const fold0 = await p.evaluate(LINE, '#st-ts .ts-row .o');
    const fw = await p.evaluate(() => [document.querySelector('#st-ts .ts-row .o').textContent, document.querySelector('#st-ts .ts-row').getAttribute('aria-expanded')].join(' '));
    ok(fw === 'Fold true' && /underline/.test(fold0.line) && fold0.off === R0.off && fold0.th === R0.th && fold0.color === why0.color,
      D + ', pressed, Why becomes Fold, with the same line (' + fw + ', ' + ok2(fold0) + ')');
    await p.click('#st-ts .ts-row', { force: true }); await p.mouse.move(2, 2);
    const rd0 = await p.evaluate(LINE, ['#st-ts details.ts-fold summary', '::after']);
    await p.hover('#st-ts details.ts-fold summary', { force: true }); await p.waitForTimeout(450);
    const rd1 = await p.evaluate(LINE, ['#st-ts details.ts-fold summary', '::after']);
    ok(await asTerms(rd0, rd1), D + ', Read (Fixing safely) is underlined and steps down under the pointer: ' + ok2(rd0) + ' → ' + ok2(rd1));
    await p.click('#st-ts details.ts-fold summary', { force: true }); await p.mouse.move(2, 2); await p.waitForTimeout(400);
    const rd2 = await p.evaluate(() => { const s = document.querySelector('#st-ts details.ts-fold summary'), c = getComputedStyle(s, '::after'); return { open: s.parentNode.open, content: c.content, line: c.textDecorationLine, off: c.textUnderlineOffset }; });
    ok(rd2.open && rd2.content === '"Fold"' && /underline/.test(rd2.line) && rd2.off === R0.off, D + ', opened, Read becomes Fold, with the same line (' + JSON.stringify(rd2) + ')');
    const keysOwn = await p.evaluate(() => { const r = document.querySelector('#st-ts .ts-row'), s = document.querySelector('#st-ts details.ts-fold summary');
      return { row: r.classList.contains('cv-ulk') && !r.classList.contains('cv-ul') && !/underline/.test(getComputedStyle(r).textDecorationLine),
        sum: s.classList.contains('cv-ulk') && !s.classList.contains('cv-ul') && !/underline/.test(getComputedStyle(s).textDecorationLine) }; });
    ok(keysOwn.row && keysOwn.sum, D + ', the row and the fold themselves carry no line: only their words Why, Read and Fold do (' + JSON.stringify(keysOwn) + ')');
    await p.evaluate(() => LV.studio.close()); await p.waitForTimeout(300);

    /* ---- 3. What's new ---- */
    console.log('3. ' + D + ': What’s new');
    await p.evaluate(() => LV.ui.whatsNew()); await p.waitForSelector('.cvn .cvn-more'); await p.waitForTimeout(500);
    const nk = await p.evaluate(() => { const l = [...document.querySelectorAll('.cvn .cvn-more')];
      return { cards: document.querySelectorAll('.cvn .cvn-b').length, n: l.length, ulk: l.every(m => m.classList.contains('cv-ulk') && !m.classList.contains('cv-ul')), bare: l.every(m => !/underline/.test(getComputedStyle(m).textDecorationLine)),
        words: l.slice(0, 2).map(m => m.querySelector('.cvn-mw').textContent).join('|') }; });
    ok(nk.cards >= 20 && nk.n >= 10 && nk.ulk && nk.bare && nk.words === 'Fold|Read more', D + ', ' + nk.cards + ' cards, ' + nk.n + ' with points to open; their keys carry no line of their own (none under the arrow), only their words: ' + nk.words);
    const sel = '.cvn .cvn-b:nth-child(2) .cvn-more';
    const m0 = await p.evaluate(LINE, sel + ' .cvn-mw');
    await p.hover(sel); await p.waitForTimeout(450);
    const m1 = await p.evaluate(LINE, sel + ' .cvn-mw');
    ok(await asTerms(m0, m1), D + ', Read more is underlined as the Terms’ line and steps down under the pointer, its colour unchanged: ' + ok2(m0) + ' → ' + ok2(m1));
    const kf2 = await keyFocus(sel); const m2 = await p.evaluate(LINE, sel + ' .cvn-mw');
    ok(kf2 && m2.off === R1.off && m2.th === R1.th, D + ', and under the keyboard’s focus too (' + kf2 + ', ' + ok2(m2) + ')');
    await p.click(sel); await rest();
    const m3 = await p.evaluate(s => { const m = document.querySelector(s), w = getComputedStyle(m.querySelector('.cvn-mw'));
      return { word: m.querySelector('.cvn-mw').textContent, exp: m.getAttribute('aria-expanded'), line: w.textDecorationLine, off: w.textUnderlineOffset, keyLine: getComputedStyle(m).textDecorationLine }; }, sel);
    ok(m3.word === 'Fold' && m3.exp === 'true' && /underline/.test(m3.line) && m3.off === R0.off && !/underline/.test(m3.keyLine), D + ', pressed, Read more becomes Fold with the same line (' + JSON.stringify(m3) + ')');
    await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(300);

    /* ---- 4. the sweep ---- */
    console.log('4. ' + D + ': the sweep');
    const sw = await p.evaluate(async () => {
      const plum = getComputedStyle(document.documentElement).getPropertyValue('--cvt-plum').trim() || (LV.S.dress === 'night' ? '#cdb0dc' : '#61386a');
      const box = document.createElement('div'); box.id = 'lk-box'; box.style.cssText = 'position:fixed;left:24px;bottom:24px;z-index:99;display:flex;gap:14px;padding:6px;font:500 14px/1.4 sans-serif';
      box.innerHTML = '<button type="button" id="lk-a" style="background:none;border:0;padding:0;margin:0;font:inherit;cursor:pointer;color:' + plum + '">Show the sources</button>' +
        '<button type="button" id="lk-b" style="color:' + plum + ';background:rgba(122,65,111,.12);border:1px solid rgba(122,65,111,.4);border-radius:9px;padding:2px 8px">Open</button>' +
        '<span role="tablist"><button type="button" role="tab" id="lk-c" style="background:none;border:0;padding:0;margin:0;font:inherit;color:' + plum + '">Library</button></span>' +
        '<button type="button" id="lk-d" aria-pressed="true" style="background:none;border:0;padding:0;margin:0;font:inherit;color:' + plum + '">Chosen</button>' +
        '<button type="button" id="lk-e" style="background:none;border:0;padding:0;margin:0;font:inherit;color:#6b6670">Close</button>' +
        '<a href="#/library" id="lk-f" style="color:#3b3540;text-decoration:underline">your library</a>' +
        '<button type="button" id="lk-g" class="cv-ulk" style="background:none;border:0;padding:0;margin:0;font:inherit;color:' + plum + '">Its own part</button>';
      document.body.appendChild(box);
      await Promise.resolve();   // the watcher has answered by now, before any frame is painted
      const at = id => document.getElementById(id).classList.contains('cv-ul');
      const first = { a: at('lk-a'), f: at('lk-f') };
      await new Promise(r => requestAnimationFrame(() => r()));
      return { first, a: at('lk-a'), b: at('lk-b'), c: at('lk-c'), d: at('lk-d'), e: at('lk-e'), f: at('lk-f'), g: at('lk-g') };
    });
    ok(sw.first.a && sw.first.f, D + ', a word key drawn later has its line before the page is painted (' + JSON.stringify(sw.first) + ')');
    ok(sw.a && sw.f && !sw.b && !sw.c && !sw.d && !sw.e && !sw.g, D + ', a word key in colour and a link already underlined have the line; a key with a face, a tab, a chosen key, a word in grey ink and a key whose word has its own line do not: ' + JSON.stringify(sw));
    const a0 = await p.evaluate(LINE, '#lk-a'); await p.hover('#lk-a'); await p.waitForTimeout(450); const a1 = await p.evaluate(LINE, '#lk-a');
    ok(await asTerms(a0, a1), D + ', its line is the Terms’ and steps down under the pointer, its colour unchanged: ' + ok2(a0) + ' → ' + ok2(a1));
    const f0 = await p.evaluate(LINE, '#lk-f');
    ok(f0.off === R0.off && f0.th === R0.th && f0.dc === await mix(f0.color), D + ', the link that drew its own line now draws the Terms’ (' + ok2(f0) + ')');
    await p.mouse.move(2, 2);
    if (dress === 'day') {
      /* the dress changes: every key is looked at again, and the link keeps the line it had of its own */
      await p.evaluate(() => { LV.S.dress = 'night'; LV.dress(); }); await p.waitForTimeout(300);
      const again = await p.evaluate(() => ({ a: document.getElementById('lk-a').classList.contains('cv-ul'), f: document.getElementById('lk-f').classList.contains('cv-ul') }));
      ok(again.a && again.f, 'looked at again by Night, the keys keep their line (' + JSON.stringify(again) + ')');
      await p.evaluate(() => { LV.S.dress = 'day'; LV.dress(); }); await p.waitForTimeout(300);
      /* Still: the line steps at once */
      await p.evaluate(() => { LV.S.motion = 'still'; LV.dress(); }); await p.waitForTimeout(200);
      const st = await p.evaluate(LINE, '#lk-a'), sx = await p.evaluate(() => [document.documentElement.getAttribute('data-motion'), getComputedStyle(document.documentElement).getPropertyValue('--dur').trim(), document.getElementById('lk-a').className].join(' / '));
      ok(/^0s(, 0s)*$/.test(st.dur), 'with Still (no motion anywhere, as for every part of Clavis), the line steps at once (' + st.dur + ' ' + st.prop + ' | ' + sx + ')');
      await p.evaluate(() => { LV.S.motion = 'full'; LV.dress(); }); await p.waitForTimeout(200);
      const mv = await p.evaluate(LINE, '#lk-a'), mx = await p.evaluate(() => [document.documentElement.getAttribute('data-motion'), getComputedStyle(document.documentElement).getPropertyValue('--dur').trim(), document.getElementById('lk-a').className].join(' / '));
      ok(!/^0s(, 0s)*$/.test(mv.dur), 'with motion, the line moves with the spring (' + mv.dur + ' ' + mv.prop + ' | ' + mx + ')');
    }
    await p.evaluate(() => { const x = document.getElementById('lk-box'); if (x) x.remove(); });

    /* ---- 5. no word key in colour left without its line, none with two ---- */
    console.log('5. ' + D + ': every page looked at');
    const FIND = () => {
      const AROUND = '[role="tablist"],[role="menu"],[role="menubar"],[role="listbox"],[role="radiogroup"],.seg,.chips,.cm-editor,.brand,.reader article,[contenteditable="true"]';
      const SELF = '[role="tab"],[role="option"],[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"],[role="switch"],[role="checkbox"],[aria-pressed],[aria-selected],[aria-current],.cv-ulk';
      const hsl = (c) => { const m = String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (!m) return null; const r = m[1] / 255, g = m[2] / 255, bl = m[3] / 255, a = m[4] == null ? 1 : +m[4];
        const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), l = (mx + mn) / 2; let s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); } return { s, l, a }; };
      const coloured = (c) => { const x = hsl(c); return !!x && x.a >= 0.6 && x.s >= 0.25 && x.l >= 0.15 && x.l <= 0.9; };
      const faced = (cs) => { const bg = hsl(cs.backgroundColor); if (bg && bg.a >= 0.08) return true; if (cs.backgroundImage !== 'none') return true;
        if (cs.boxShadow !== 'none' && !/^(rgba\(0, 0, 0, 0\)[^,]*,?\s*)+$/.test(cs.boxShadow)) return true;
        return ['Top', 'Right', 'Bottom', 'Left'].some(s => parseFloat(cs['border' + s + 'Width']) > 0.4 && cs['border' + s + 'Style'] !== 'none' && (hsl(cs['border' + s + 'Color']) || { a: 0 }).a > 0.12); };
      const out = { bare: [], twice: [], n: 0 };
      document.querySelectorAll('a[href],button,summary,[role="button"],[role="link"]').forEach(e => {
        const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < 0.05 || cs.display === 'contents') return;
        if (e.classList.contains('cv-ul')) { out.n++; if ([...e.querySelectorAll('*')].some(k => /underline/.test(getComputedStyle(k).textDecorationLine))) out.twice.push((e.textContent || '').trim().slice(0, 30)); }
        if (e.closest(AROUND) || e.matches(SELF)) return;
        const t = (e.textContent || '').replace(/\s+/g, ' ').trim(); if (!t || t.length > 60 || !/[A-Za-zÀ-ɏ]{2}/.test(t) || parseFloat(cs.fontSize) > 19 || !coloured(cs.color)) return;
        if (faced(cs) || ['::before', '::after'].some(ps => { const q = getComputedStyle(e, ps); return q.content && q.content !== 'none' && q.content !== 'normal' && faced(q); })) return;
        let k = e.firstElementChild, i = 0, kid = false; while (k && i < 8) { if (faced(getComputedStyle(k))) { kid = true; break; } k = k.nextElementSibling; i++; } if (kid) return;
        let lined = false; for (let x = e; x; x = x.parentElement) { if (/underline/.test(getComputedStyle(x).textDecorationLine)) { lined = true; break; } if (x === e) break; }
        if (!lined) out.bare.push(t.slice(0, 30) + ' [' + (e.id || e.className || e.tagName) + ']'); });
      return out; };
    const tot = { bare: [], twice: [], n: 0, where: 0 };
    const look = async (where) => { await p.waitForTimeout(500); const r = await p.evaluate(FIND); tot.n += r.n; tot.where++;
      r.bare.forEach(x => tot.bare.push(where + ': ' + x)); r.twice.forEach(x => tot.twice.push(where + ': ' + x)); };
    for (const r of ['home', 'search?q=lighthouse', 'library', 'history', 'travel', 'interpres', 'vesta', 'custodia', 'settings', 'sky']) {
      await p.evaluate(h => { location.hash = '#/' + h; }, r); await look(r); }
    await p.evaluate(() => { location.hash = '#/home'; }); await p.waitForTimeout(300);
    await p.evaluate(() => LV.ui.menu()); await look('the Menu'); await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(250);
    await p.evaluate(() => LV.ui.whatsNew()); await look('What’s new'); await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(250);
    for (const rm of ['trouble', 'words', 'names', 'menu', 'look', 'adds', 'log']) { await p.evaluate(x => LV.studio.open(x), rm); await look('the Studio, ' + rm); }
    await p.evaluate(() => LV.studio.close()); await p.waitForTimeout(250);
    ok(tot.bare.length === 0, D + ', ' + tot.where + ' pages, sheets and rooms: no word key in colour without its line' + (tot.bare.length ? ': ' + tot.bare.slice(0, 6).join(' / ') : ' (' + tot.n + ' keys given the line)'));
    ok(tot.twice.length === 0, D + ', and no key with two lines (its own and its word’s)' + (tot.twice.length ? ': ' + tot.twice.slice(0, 6).join(' / ') : ''));
  }

  /* ---- 6. the reader ---- */
  console.log('6. the reader: a refused address is plain words; the Original key only for a page from the web');
  const HTML = '<p>Words of an invented page, with <a href="javascript:window.__p188=1" id="lk-js">a refused link</a> and <a href="https://example.org/harbour" id="lk-web">a link to the web</a>.</p>';
  await p.evaluate(async (html) => {
    const now = Date.now(), base = { kind: 'file', src: 'file', html, text: 'Words of an invented page.', snippet: 'Words of an invented page.', shelf: '', note: '', q: '', at: now, edited: now,
      file: { name: 'harbour.html', type: 'html', size: html.length, modified: now } };
    await LV.db.put('items', Object.assign({}, base, { id: 'f:harbour-188', title: 'An invented page', url: 'javascript:window.__p188u=1' }));
    await LV.db.put('items', Object.assign({}, base, { id: 'f:harbour-188w', title: 'An invented page from the web', url: 'https://example.org/harbour-page' }));
  }, HTML);
  await open('#/read?id=' + encodeURIComponent('f:harbour-188'));
  await p.waitForFunction(() => /Words of an invented page/.test((document.querySelector('.reader article') || {}).textContent || ''), null, { timeout: 20000 });
  await p.waitForTimeout(500);
  const rd = await p.evaluate(() => { const art = document.querySelector('.reader article'), js = [...art.querySelectorAll('a')].find(a => /refused link/.test(a.textContent)),
    web = [...art.querySelectorAll('a')].find(a => /link to the web/.test(a.textContent)), para = js.closest('p'), cj = getComputedStyle(js), cw = getComputedStyle(web);
    return { jsHref: js.hasAttribute('href'), jsLine: cj.textDecorationLine, jsColour: cj.color === getComputedStyle(para).color, jsCursor: cj.cursor,
      webHref: web.getAttribute('href'), webLine: cw.textDecorationLine, webOff: cw.textUnderlineOffset, webTh: cw.textDecorationThickness, ul: !!art.querySelector('.cv-ul'),
      original: [...document.querySelectorAll('.reader a, .reader button')].filter(a => /^\s*Original\b/.test(a.textContent)).length, ran: Object.keys(window).filter(k => /^__p188/.test(k)) }; });
  ok(!rd.jsHref && !/underline/.test(rd.jsLine) && rd.jsColour && rd.jsCursor === 'text', 'a link whose address was refused is plain words: no line, the paragraph’s colour, no hand (' + JSON.stringify([rd.jsLine, rd.jsCursor]) + ')');
  ok(rd.webHref === 'https://example.org/harbour' && /underline/.test(rd.webLine) && rd.webOff === R0.off && rd.webTh === R0.th && !rd.ul, 'a link to the web in the article has the Terms’ line, from the stylesheet (no sweep in an article): ' + JSON.stringify([rd.webOff, rd.webTh]));
  await p.hover('.reader article a[href="https://example.org/harbour"]'); await p.waitForTimeout(450);
  const w1 = await p.evaluate(LINE, '.reader article a[href="https://example.org/harbour"]');
  ok(w1.off === R1.off && w1.th === R1.th, 'and it steps down under the pointer (' + ok2(w1) + ')');
  ok(rd.original === 0 && rd.ran.length === 0, 'a page whose own address was refused has no Original key, and nothing ran (' + rd.original + ', ' + JSON.stringify(rd.ran) + ')');
  await open('#/read?id=' + encodeURIComponent('f:harbour-188w'));
  await p.waitForFunction(() => /Words of an invented page/.test((document.querySelector('.reader article') || {}).textContent || ''), null, { timeout: 20000 });
  const orig = await p.evaluate(() => [...document.querySelectorAll('.reader a, .reader button')].filter(a => /^\s*Original\b/.test(a.textContent)).map(a => a.getAttribute('href') || '').join('|'));
  ok(orig === 'https://example.org/harbour-page', 'a page from the web has its Original key, to its own address (' + orig + ')');

  ok(errs.length === 0, 'no script errors (' + errs.slice(0, 3).join(' / ') + ')');
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
