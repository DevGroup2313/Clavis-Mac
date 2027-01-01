/* Clavis build 224: a word of Clavis's own is never cut short. Five languages more, and longer words: the places that ended in three
   dots, or pushed a name away, are measured in every language, on a computer and on a phone: the book of the library on Home, the Menu's
   tiles, the tiles of Status, its Time report and its sources, and the cards of About.
     node tests/t_fit224.js http://127.0.0.1:8151/clavis.html [LANGS] */
const { chromium } = require('playwright');
const mock = require('./mock');
const U = (process.argv[2] || 'http://127.0.0.1:8151/clavis.html') + '?nosw';
const LANGS = (process.argv[3] && !/\//.test(process.argv[3]) ? process.argv[3] : 'en,fr,ht,es,pt,it,nl,de').split(',');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '  ok   ' : '  FAIL ') + m); };
(async () => {
  const b = await chromium.launch(), J = [], out = [];
  for (const vp of [[1440, 900], [390, 844]]) for (const l of LANGS) J.push([l, vp]);
  for (let i = 0; i < J.length; i += 4) await Promise.all(J.slice(i, i + 4).map(async ([l, [w, h]]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 }), bad = [], errs = []; let read = 0;
    await mock.install(c);
    await c.addInitScript(l => { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: l, motion: 'still', bar: 'full' })); localStorage.setItem('clavis_bar126', '1'); }, l);
    const p = await c.newPage(); p.setDefaultTimeout(7000); p.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
    /* whole: nothing of it past its own box, the window or its neighbour */
    const whole = async (sel, what) => {
      const r = await p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length && e.textContent.trim()).map(e => { const q = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 60), c: e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 3 || q.right > innerWidth + 1 || q.left < -1 || q.width < 8 }; }), sel);
      if (!r.length) bad.push(what + ' not found'); read += r.length; r.filter(z => z.c).forEach(z => bad.push(what + ': ' + z.t)); };
    try {
      await p.goto(U); await p.waitForFunction(() => window.__cvReady === true); await p.waitForTimeout(450);
      await whole('#home-library .cov-author', 'the library’s book');
      const gap = await p.evaluate(() => { const a = document.querySelector('#home-library .cov-author'), n = document.querySelector('#home-library .cov-big'), r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect().top - n.getBoundingClientRect().bottom; });
      if (gap < 0) bad.push('the library’s book: its words lie over the count');
      await p.evaluate(() => document.getElementById('bar-menu').click()); await p.waitForSelector('.mn-grid'); await p.waitForTimeout(250);
      await whole('.mn-t b', 'the Menu'); await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(150);
      await p.evaluate(() => document.getElementById('net').click()); await p.waitForSelector('.cs-tile'); await p.waitForTimeout(300);
      await whole('.cs-tt b,.cs-tt small', 'Status');
      await p.evaluate(() => document.getElementById('pd-report').click()); await p.waitForSelector('#pd-r-today'); await whole('.pd-rn', 'the Time report');
      await p.evaluate(() => document.getElementById('cs-t-sources').click()); await p.waitForSelector('.cs-src'); await p.waitForTimeout(250); await whole('.cs-sn,.cs-sv', 'the sources');
      const over = await p.evaluate(() => [...document.querySelectorAll('.cs-src')].filter(e => { const a = e.querySelector('.cs-sn').getBoundingClientRect(), v = e.querySelector('.cs-sv').getBoundingClientRect(), P = e.parentElement.getBoundingClientRect(); return v.left < a.right - 1 || v.right > P.right + 1; }).map(e => e.textContent));
      over.forEach(t => bad.push('the sources, one over the other: ' + t)); await p.evaluate(() => LV.ui.closeSheet()); await p.waitForTimeout(150);
      await p.evaluate(() => LV.ui.about()); await p.waitForSelector('.cvt-row'); await p.waitForTimeout(200); await whole('.cvt-row b,.cvt-row span span', 'About');
    } catch (e) { bad.push('stopped: ' + String(e.message || e).split('\n')[0]); }
    if (errs.length) bad.push('page error: ' + errs[0]);
    out.push([J.findIndex(j => j[0] === l && j[1][0] === w), !bad.length, l + (w < 500 ? ', a phone' : ', a computer') + ': ' + read + ' labels read, all whole' + (bad.length ? ', except ' + bad.slice(0, 6).join(' | ') : '')]);
    await c.close();
  }));
  out.sort((x, y) => x[0] - y[0]).forEach(x => ok(x[1], x[2]));
  await b.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
