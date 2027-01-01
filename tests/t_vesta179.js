/* Clavis build 179: Vesta, one step at a time (src/vesta.js, src/vesta_stones.js, the family's support module in shared/support_core.html).
   Her words (29 November 2026): "I also want Ingenium's entire Vesta page with its entire system and function to be built into Clavis and
   reworked to fit the app and Clavis' own ecosystem. I want all mentions of Ingenium and its pages and unimportant data to be scrubbed and
   replaced and reworded for the Clavis app. I think it would be a very important feature for my AuDHD accessibility needs and supporting me
   on long research and heavy work days inside of the app."
   This test checks the page and its way in (the Menu, the route, the guided tour); the head (the words, the keys, the stepping stones and
   their label); the four raised card-tabs and the keys that move between them; the cards of each part; a task cut into Clavis's own steps
   (a search, in English, French and Kreyòl) and the stones following it; what you came for; today's reminders and the thoughts that asked to
   come back; the low-energy day; calm mode (still, no chime, short results, five to a page); the Inbox switched off (its side button gone,
   Ctrl and the full stop held back); the Clepsydra started from the Time card; the routines; the reading aids (read aloud, read a message
   plainly, start a reply), which keep nothing and use no AI; no word of Ingenium on the page; the three languages; Night; and a phone.
   node tests/t_vesta179.js URL     (the repository served over http, as the other tests: http://127.0.0.1:8177/clavis.html) */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const fresh = async (o) => {
    o = o || {};
    const ctx = await b.newContext({ viewport: o.viewport || { width: 1280, height: 900 }, timezoneId: 'Europe/London' });
    await mock.install(ctx, {});
    await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
      Object.assign({ door: false, lang: 'en' }, o.settings || {}));
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('page: ' + String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    const open = async (hash) => { await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw' + (hash || '')); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); };
    await open(o.hash);
    return { ctx, p, errs, open };
  };
  const vesta = async (p, part) => { await p.evaluate(k => LV.vesta.open(k), part || null); await p.waitForSelector('#vesta .vs-tab'); await p.waitForTimeout(500); };
  const shown = (p) => p.evaluate(() => [...document.querySelectorAll('#vesta .vs-parts .sc-card')].filter(c => getComputedStyle(c).display !== 'none').map(c => c.getAttribute('data-sc-card')).join(','));
  const head = (p) => p.evaluate(() => ({ n: document.getElementById('vs-label-n').textContent, t: document.getElementById('vs-label-t').textContent, s: LV.vestaStones.state() }));
  const press = async (p, sel) => { await p.evaluate(s => document.querySelector(s).click(), sel); await p.waitForTimeout(120); };
  const keyIn = (p, card, re) => p.evaluate(([c, r]) => { const k = [...document.querySelectorAll('#vesta [data-sc-card="' + c + '"] button')].find(x => new RegExp(r).test(x.textContent)); if (k) k.click(); return !!k; }, [card, re]);

  /* ---- 1. the way in: the Menu, the route ---- */
  let { ctx, p, errs, open } = await fresh();
  await p.click('#bar-menu'); await p.waitForSelector('#mn-vesta');
  const row = await p.evaluate(() => { const r = document.getElementById('mn-vesta'); return { txt: r.textContent, prev: r.previousElementSibling && r.previousElementSibling.id }; });
  ok(/Vesta/.test(row.txt) && /One step at a time, for long research days/.test(row.txt), 'the Menu has a Vesta row, named for what it is for (' + row.txt.trim().slice(0, 70) + ')');
  await p.click('#mn-vesta'); await p.waitForSelector('#vesta .vs-tab'); await p.waitForTimeout(600);
  const pg = await p.evaluate(() => ({ hash: location.hash, title: document.title, h1: document.querySelector('#vesta h1').textContent, crumb: (document.querySelector('.crumbs') || document.body).textContent,
    keys: ['vs-open-today', 'vs-routines'].map(i => !!document.getElementById(i)), hint: document.querySelector('#vesta .vs-hint').textContent,
    pool: document.getElementById('vs-pool').getAttribute('role'), poolLabel: document.getElementById('vs-pool').getAttribute('aria-label'), cv: !!document.querySelector('#vs-pool canvas.vs-cv'),
    text: document.getElementById('vesta').textContent }));
  ok(/^#\/vesta/.test(pg.hash) && pg.title === 'Vesta · Clavis' && pg.h1 === 'Vesta', 'the Menu row opens the page: its route, its window title, its name (' + pg.hash + ', ' + pg.title + ')');
  ok(/Vesta/.test(pg.crumb), 'the trail of pages names it');
  ok(pg.keys.every(Boolean) && /Press a stone/.test(pg.hint), 'the head has its two keys (Open Today, Your routines) and the hint about the stones');
  ok(pg.pool === 'img' && /Stepping stones across still water/.test(pg.poolLabel) && pg.cv, 'the stones are one canvas in a pool a screen reader can name (' + pg.poolLabel.slice(0, 60) + ')');
  ok(!/Ingenium|Vocatio|Lector|Fabrica|Memoria|Concordia|Custodia/.test(pg.text), 'no word of Ingenium or its pages on Clavis\'s Vesta');
  await p.waitForTimeout(900);
  const st0 = await p.evaluate(() => LV.vestaStones.state());
  ok(st0.ok && st0.frames > 0 && st0.cnt === 5, 'the stones are drawn (' + JSON.stringify({ ok: st0.ok, frames: st0.frames, cnt: st0.cnt, cur: st0.cur }) + ')');
  ok(st0.cw > 0 && st0.cw * st0.ch <= 380000 * 1.01, 'the canvas keeps within its budget of pixels, so it never runs hot (' + st0.cw + ' × ' + st0.ch + ')');
  /* a stone pressed: the water answers */
  const pressed = await p.evaluate(() => { try { LV.vestaStones.press(2); return true; } catch (e) { return String(e); } });
  ok(pressed === true, 'a stone can be pressed (the water answers)');

  /* ---- 2. the four parts, as raised card-tabs ---- */
  const tabs = await p.evaluate(() => [...document.querySelectorAll('#vesta .vs-tab')].map(t => ({ id: t.id, role: t.getAttribute('role'), sel: t.getAttribute('aria-selected'), ctl: t.getAttribute('aria-controls'), n: t.querySelector('.vs-tab-n').textContent, s: t.querySelector('.vs-tab-s').textContent, ti: t.tabIndex })));
  ok(tabs.length === 4 && tabs.map(t => t.n).join(',') === 'Today,Work,Calm,Supports', 'four parts: Today, Work, Calm, Supports (' + tabs.map(t => t.n).join(', ') + ')');
  ok(tabs.every(t => t.role === 'tab' && t.ctl === 'vs-parts') && tabs.filter(t => t.sel === 'true').length === 1 && tabs.filter(t => t.ti === 0).length === 1, 'each is a tab of one tab list, one chosen and one in the Tab order');
  ok(tabs.every(t => t.s.length > 3), 'each tab says in a line where things stand (' + tabs.map(t => t.s).join(' | ').slice(0, 140) + ')');
  ok((await p.evaluate(() => document.getElementById('vs-tabs').getAttribute('role'))) === 'tablist', 'the tabs stand in a tab list');
  const lift = await p.evaluate(() => { const t = document.getElementById('vs-tab-work'), s = getComputedStyle(t); return { sh: s.boxShadow !== 'none', r: parseFloat(s.borderTopLeftRadius) }; });
  ok(lift.sh && lift.r >= 10, 'the tabs are raised cards, as Clavis\'s other surfaces');
  /* build 179, her words (4 December 2026): "I don't like the black selector for the page." By Day the chosen part is light, in the day's tint */
  const dayTab = await p.evaluate(() => { const t = document.querySelector('#vesta .vs-tab[aria-selected="true"]');
    return { bg: getComputedStyle(t).backgroundImage, ink: getComputedStyle(t.querySelector('.vs-tab-n')).color, ic: getComputedStyle(t.querySelector('.vs-tab-ic')).color, night: LV.night() }; });
  const rgbOf = c => { const m = c.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); return m ? m.slice(1, 4).map(v => +v * 255) : c.match(/[\d.]+/g).map(Number).slice(0, 3); };
  const lumOf = c => { const m = rgbOf(c); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
  const stops = (dayTab.bg.match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).map(lumOf);
  ok(!dayTab.night && stops.length >= 3 && stops.every(v => v > 0.75) && lumOf(dayTab.ink) < 0.35 && dayTab.ink === dayTab.ic,
    'by Day the chosen part is light and in the tint, its name and mark in the tint\'s ink, no longer black (' + dayTab.ink + '; ' + stops.map(v => v.toFixed(2)).join(', ') + ')');
  await p.click('#vs-tab-today'); await p.waitForTimeout(300);
  ok((await shown(p)) === 'now,today,routines', 'Today shows what you came for, what today asks of you, and the routines (' + (await shown(p)) + ')');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.activeElement.id + '|' + document.getElementById('vesta').getAttribute('data-part'))) === 'vs-tab-work|work', 'the arrow key moves to the next part, and its tab takes the focus');
  ok((await shown(p)) === 'steps,time,inbox', 'Work shows the steps, the time and the Inbox (' + (await shown(p)) + ')');
  await p.keyboard.press('End'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.getElementById('vesta').getAttribute('data-part'))) === 'supports' && (await shown(p)) === 'supports', 'End goes to the last part, Supports, with its one card');
  await p.keyboard.press('Home'); await p.waitForTimeout(200); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.getElementById('vesta').getAttribute('data-part'))) === 'supports', 'from the first part, the left arrow wraps round to the last');
  await p.click('#vs-tab-calm'); await p.waitForTimeout(300);
  ok((await shown(p)) === 'calm,words', 'Calm shows calm mode and the reading aids (' + (await shown(p)) + ')');
  ok((await p.evaluate(() => document.getElementById('vs-parts').getAttribute('aria-labelledby'))) === 'vs-tab-calm', 'the panel is named by its tab');
  await open('#/vesta'); await p.waitForSelector('#vesta .vs-tab'); await p.waitForTimeout(400);
  ok((await p.evaluate(() => document.getElementById('vesta').getAttribute('data-part'))) === 'calm', 'the part you chose is kept after a new start');
  await vesta(p, 'work');
  ok((await p.evaluate(() => document.getElementById('vesta').getAttribute('data-part'))) === 'work', 'a part can be opened by name (LV.vesta.open)');
  await press(p, '#vs-open-today'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.getElementById('vesta').getAttribute('data-part'))) === 'today', 'Open Today goes to Today');

  /* ---- 3. a task cut into Clavis's own steps, and the stones following it ---- */
  await p.click('#vs-tab-work'); await p.waitForTimeout(300);
  const h0 = await head(p);
  ok(h0.n === 'One step at a time' || h0.n === 'Nothing planned yet', 'with no task, the stones say so (' + h0.n + ')');
  const ex = await p.evaluate(() => document.querySelector('#vesta [data-sc-card="steps"] input.sc-in').placeholder);
  ok(/find three sources for chapter two/.test(ex), 'the example is a research task (' + ex + ')');
  const note = await p.evaluate(() => document.querySelector('#vesta [data-sc-card="steps"] .sc-note').textContent);
  ok(/no AI/.test(note) && /on this device/.test(note), 'Break it down says it is made on this device, with no AI');
  await p.fill('#vesta [data-sc-card="steps"] input.sc-in', 'find three sources for chapter two'); await p.press('#vesta [data-sc-card="steps"] input.sc-in', 'Enter');
  await p.waitForSelector('#vesta [data-sc-card="steps"] .sc-step'); await p.waitForTimeout(1300);
  const s1 = await p.evaluate(() => ({ step: document.querySelector('#vesta .sc-step').textContent, count: document.querySelector('#vesta .sc-count').textContent, task: LV.vesta.sc.current() }));
  ok(s1.step === 'Write the question you are asking, in one line', 'a search is cut into Clavis\'s own steps, the first in under five minutes (' + s1.step + ')');
  ok(s1.task && s1.task.steps.length === 5 && s1.task.steps.some(x => /Search once in Clavis, in Everyday or Scholarly/.test(x.t)) && s1.task.steps.some(x => /keep what helps in your library/.test(x.t)),
    'the steps name Clavis\'s own ways: a search in Everyday or Scholarly, the library (' + (s1.task ? s1.task.steps.length : 0) + ' steps)');
  const hs = await head(p);
  ok(hs.n === 'Step 1 of 5' && hs.t === 'Write the question you are asking, in one line' && hs.s.cnt === 5 && hs.s.cur === 0, 'the stones show the task: five stones, the first is yours (' + hs.n + ')');
  await keyIn(p, 'steps', '^Done$'); await p.waitForTimeout(1300);
  const h2 = await head(p), tabW = await p.evaluate(() => document.querySelector('#vs-tab-today .vs-tab-s').textContent);
  ok(h2.n === 'Step 2 of 5' && h2.s.cur === 1 && /Choose two or three words/.test(h2.t), 'a step done moves your stone one on (' + h2.n + ', ' + h2.t.slice(0, 40) + ')');
  ok(/Step 2 of 5/.test(tabW), 'Today\'s tab says which step you are on (' + tabW + ')');
  for (let i = 0; i < 4; i++) { await keyIn(p, 'steps', '^Done$'); await p.waitForTimeout(150); }
  await p.waitForTimeout(1200);
  const h3 = await head(p);
  ok(h3.n === 'Every step done' && h3.s.cur === h3.s.cnt, 'every step done: the stones say so, and none is left ahead (' + h3.n + ')');
  /* a task in French and in Kreyòl, cut with the same care */
  const fr = await p.evaluate(() => { LV.S.lang = 'fr'; const a = SupportCore.steps('chercher trois sources pour le chapitre deux'); LV.S.lang = 'ht'; const c = LV.vesta.htClean('Mwen bezwen chèche twa sous pou chapit de a'); const k = SupportCore.steps(c); LV.S.lang = 'en'; return { a, c, k }; });
  ok(fr.a[0] === 'Écrire la question que vous posez, en une ligne', 'in French, a search is cut into the same steps, in French (' + fr.a[0] + ')');
  ok(fr.c === 'chèche twa sous pou chapit de a', 'in Kreyòl, “Mwen bezwen” is set aside before the task is read (' + fr.c + ')');
  ok(fr.k[0] === 'Ekri kesyon w ap poze a, nan yon liy' && fr.k.length === 5, 'in Kreyòl, the search\'s steps are in Kreyòl (' + fr.k[0] + ')');

  /* ---- 4. what you came for, today's reminders, the thoughts that asked to come back ---- */
  await p.evaluate(() => { LV.session = { id: 's-test', start: Date.now(), lastAt: Date.now(), active: 0, intent: 'rivers of the north', found: false, checks: 0 };
    const it = LV.tc.add('ring the archive about the maps'); it.remindAt = Date.now() + 60000; LV.vesta.sc.refresh(); });
  await p.click('#vs-tab-today'); await p.waitForTimeout(400);
  const now = await p.evaluate(() => ({ now: document.querySelector('#vesta [data-sc-card="now"]').textContent, today: document.querySelector('#vesta [data-sc-card="today"]').textContent }));
  ok(/You came for: “rivers of the north”/.test(now.now) && /Found it/.test(now.now) && /Put the rest aside/.test(now.now), 'Now names what you came to search for, with Found it and Put the rest aside');
  /* build 183: before ten o'clock en-GB writes the hour with one digit (0:31, as the shared support module asks), so one digit or two */
  ok(/You opened Clavis at \d{1,2}:\d\d/.test(now.now), 'Now says when you opened Clavis');
  ok(/A thought you asked to come back to: “ring the archive about the maps”/.test(now.today), 'Today lists the thought that asked to come back today');
  ok(/No focus session yet today|focus session/.test(now.today) && /Start one/.test(now.today), 'Today lists the Clepsydra\'s sessions, with Start one');
  await keyIn(p, 'now', 'Found it'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => LV.session.found === true && !/You came for/.test(document.querySelector('#vesta [data-sc-card="now"]').textContent))), 'Found it closes the search, as the nudge does');

  /* ---- 5. the low-energy day ---- */
  await p.evaluate(() => LV.vesta.sc.setLow(true)); await p.waitForTimeout(1200);
  const low = await p.evaluate(() => ({ hidden: document.getElementById('vs-low').hidden, card: !!document.querySelector('#vs-low [data-sc-card="low"]'), body: document.body.hasAttribute('data-sc-low'),
    tab: document.querySelector('#vs-tab-today .vs-tab-s').textContent, routines: !!document.querySelector('#vesta .vs-parts [data-sc-card="routines"]') }));
  ok(!low.hidden && low.card && low.body, 'a low-energy day stands above the parts, and the page knows it');
  ok(!low.routines, 'on a low-energy day the routines step aside');
  ok(/low|essential/i.test(low.tab), 'Today\'s tab says it is a low-energy day (' + low.tab + ')');
  await p.evaluate(() => LV.vesta.sc.setLow(false)); await p.waitForTimeout(400);
  ok((await p.evaluate(() => document.getElementById('vs-low').hidden && !document.body.hasAttribute('data-sc-low'))), 'and it goes when you say the day is better');

  /* ---- 6. calm mode: still, no chime, short results ---- */
  await p.evaluate(() => LV.set('perPage', 20));
  const before = await p.evaluate(() => ({ per: LV.perPage(), snip: document.documentElement.getAttribute('data-snippets') }));
  await p.click('#vs-tab-calm'); await p.waitForTimeout(300);
  const calmHelp = await p.evaluate(() => document.querySelector('#vesta [data-sc-key="calm"] .sc-sw-h').textContent);
  ok(/no motion, no chime from the Clepsydra/i.test(calmHelp) && /five to a page, two lines each, no pictures/.test(calmHelp), 'calm mode says what it does, truly (' + calmHelp.slice(0, 90) + ')');
  await p.evaluate(() => LV.vesta.sc.set('calm', true)); await p.waitForTimeout(1600);
  const calm = await p.evaluate(() => { const k = document.querySelector('#vs-tab-work'), s = getComputedStyle(k);
    return { attr: document.documentElement.hasAttribute('data-sc-calm'), still: LV.still(), calmMode: LV.calmMode(), per: LV.perPage(), snip: document.documentElement.getAttribute('data-snippets'),
      thumbs: document.documentElement.getAttribute('data-thumbs'), tr: s.transitionDuration, running: LV.vestaStones.state().running, tab: document.querySelector('#vs-tab-calm .vs-tab-s').textContent }; });
  ok(calm.attr && calm.still && calm.calmMode, 'calm mode makes the whole app still (LV.still is true)');
  ok(calm.per <= 5 && before.per === 20, 'results come five to a page in calm mode (' + before.per + ' → ' + calm.per + ')');
  ok(calm.snip === 'short', 'each result keeps to two lines (' + before.snip + ' → ' + calm.snip + ')');
  ok(calm.thumbs === '0', 'and no pictures beside the results (data-thumbs ' + calm.thumbs + ')');
  ok(/^0s(, 0s)*$/.test(calm.tr), 'nothing moves: no transition on the page\'s keys (' + calm.tr + ')');
  ok(calm.running === false, 'the stones stand still: one quiet frame, no more drawing');
  ok(/Calm mode on/.test(calm.tab), 'the Calm tab says calm mode is on (' + calm.tab + ')');
  /* kept after a new start: the module applies it again as Clavis opens, before Vesta is visited */
  await open('#/home'); await p.waitForTimeout(800);
  const again = await p.evaluate(() => ({ attr: document.documentElement.hasAttribute('data-sc-calm'), per: LV.perPage(), still: LV.still(), vesta: !!document.getElementById('vesta') }));
  ok(again.attr && again.still && again.per <= 5 && !again.vesta, 'calm mode is kept after a new start, on every page, before Vesta is opened');
  await vesta(p, 'calm');
  await p.evaluate(() => LV.vesta.sc.set('calm', false)); await p.waitForTimeout(600);
  const after = await p.evaluate(() => ({ attr: document.documentElement.hasAttribute('data-sc-calm'), per: LV.perPage(), snip: document.documentElement.getAttribute('data-snippets') }));
  ok(!after.attr && after.per === 20 && after.snip === before.snip, 'and all comes back as it was when calm mode is off');
  /* Display's own choices, from the Calm card */
  const rowsC = await p.evaluate(() => [...document.querySelectorAll('#vesta [data-sc-card="calm"] .vs-sw .sc-sw-t')].map(e => e.textContent));
  ok(rowsC.join(',') === 'Motion,Text size,Line spacing,Reading letters', 'the Calm card holds Display\'s motion, text size, spacing and letters (' + rowsC.join(', ') + ')');
  await p.evaluate(() => { const r = [...document.querySelectorAll('#vesta [data-sc-card="calm"] .vs-sw')].find(x => /Text size/.test(x.textContent)); [...r.querySelectorAll('button')].find(x => /^Larger$/.test(x.textContent)).click(); });
  await p.waitForTimeout(1300);
  const ts = await p.evaluate(() => ({ html: document.documentElement.getAttribute('data-size') || document.documentElement.getAttribute('data-text') || '', tab: document.querySelector('#vs-tab-calm .vs-tab-s').textContent }));
  ok(/Larger/.test(ts.tab), 'a text size chosen there is Display\'s own, and the tab says it (' + ts.tab + ')');
  await p.evaluate(() => { const r = [...document.querySelectorAll('#vesta [data-sc-card="calm"] .vs-sw')].find(x => /Text size/.test(x.textContent)); [...r.querySelectorAll('button')].find(x => /^Standard$/.test(x.textContent)).click(); });

  /* ---- 7. the Inbox switched off ---- */
  ok((await p.evaluate(() => { const f = document.getElementById('fab-thought'); return !!f && getComputedStyle(f).display !== 'none'; })), 'the side button for a thought is there while the Inbox is on');
  await p.evaluate(() => LV.vesta.sc.set('inbox', false)); await p.waitForTimeout(400);
  const off = await p.evaluate(() => ({ attr: document.documentElement.hasAttribute('data-vs-inbox-off'), fab: getComputedStyle(document.getElementById('fab-thought')).display }));
  ok(off.attr && off.fab === 'none', 'switched off, the Inbox\'s side button goes');
  await p.click('#vs-tab-today'); await p.keyboard.press('Control+Period'); await p.waitForTimeout(500);
  const blocked = await p.evaluate(() => ({ open: LV.tc.isOpen(), toast: (document.getElementById('lv-toast') || {}).textContent || '' }));
  ok(!blocked.open && /The Inbox is switched off in Vesta’s supports/.test(blocked.toast), 'and Ctrl and the full stop do not open it, but say why (' + blocked.toast.slice(0, 60) + ')');
  await p.evaluate(() => LV.vesta.sc.set('inbox', true)); await p.waitForTimeout(300);
  ok((await p.evaluate(() => !document.documentElement.hasAttribute('data-vs-inbox-off'))), 'switched on again, it comes back');

  /* ---- 8. the Clepsydra, from the Time card ---- */
  await p.click('#vs-tab-work'); await p.waitForTimeout(300);
  ok(await keyIn(p, 'time', '^25 min$'), 'the Time card offers sessions of 10, 15, 25 and 45 minutes');
  await p.waitForTimeout(1300);
  const clep = await p.evaluate(() => ({ left: (document.querySelector('#bar-time .bt-left') || {}).textContent || '', tab: document.querySelector('#vs-tab-work .vs-tab-s').textContent }));
  ok(/Focus|left|\d+:\d\d/.test(clep.tab), 'a session started there is the Clepsydra\'s own: the Work tab counts it down (' + clep.tab + ')');
  ok(/\d/.test(clep.left), 'and the live time on the bar shows the minutes left beside it (' + clep.left + ')');
  await p.evaluate(() => LV.vesta.sc.set('time', false)); await p.waitForTimeout(1600);
  const offLeft = await p.evaluate(() => (document.querySelector('#bar-time .bt-left') || {}).textContent || '');
  ok(offLeft === '', 'with time support off in Vesta, the bar keeps to the hour, with no countdown beside it (“' + offLeft + '”)');
  await p.evaluate(() => LV.vesta.sc.set('time', true));
  await keyIn(p, 'time', 'The Clepsydra'); await p.waitForTimeout(500);
  ok((await p.evaluate(() => !!document.querySelector('.sheet'))), 'The Clepsydra key opens the Clepsydra itself');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  /* ---- 9. the routines ---- */
  await p.click('#vs-tab-today'); await p.waitForTimeout(300);
  const rt = await p.evaluate(() => document.querySelector('#vesta [data-sc-card="routines"]').textContent);
  ok(/Start of a research day/.test(rt) && /End of a research day/.test(rt), 'two routines for a research day: its start and its end');
  await press(p, '#vs-routines'); await p.waitForTimeout(500);
  const rs = await p.evaluate(() => { const s = [...document.querySelectorAll('.sc-sheet')]; return s.map(x => x.textContent + ' ' + [...x.querySelectorAll('input,textarea')].map(i => i.value).join(' ')).join(' ').slice(0, 4000); });
  ok(/Start of a research day/.test(rs) && /question/.test(rs), 'Your routines opens them to read and to change (its steps include the question of the day)');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  /* ---- 10. the reading aids: read aloud, read a message plainly, start a reply ---- */
  await p.click('#vs-tab-calm'); await p.waitForTimeout(300);
  const words = await p.evaluate(() => document.querySelector('#vesta [data-sc-card="words"]').textContent);
  ok(/with no AI/.test(words) && /never kept/.test(words) && /never leaves this device/.test(words), 'the reading aids say they use no AI and keep nothing');
  await press(p, '#vs-aloud'); await p.waitForSelector('#vs-aloud-text');
  const al = await p.evaluate(() => ({ langs: [...document.querySelectorAll('#vs-aloud-lang option')].map(o => o.value).join(','), keys: ['vs-aloud-go', 'vs-aloud-pause', 'vs-aloud-stop'].map(i => !!document.getElementById(i)) }));
  ok(al.langs === 'en-GB,en-US,fr-FR,ht,es-ES,pt-BR,it-IT,nl-NL,de-DE' && al.keys.every(Boolean), 'Read aloud: British and American English, French, Kreyòl and, since build 224, Spanish, Portuguese, Italian, Dutch and German, with Read, Pause and Stop (' + al.langs + ')');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await press(p, '#vs-plain'); await p.waitForSelector('#vs-plain-text');
  const msg = 'Dear Ana, thank you for the draft. Could you send the second chapter by Friday 12 December? Please add the page numbers to the quotations. The fee is £120. The form is at https://example.org/form and my address is ana@example.org. Can we meet at 14:30 next week?';
  await p.fill('#vs-plain-text', msg); await press(p, '#vs-plain-go'); await p.waitForTimeout(300);
  const out = await p.evaluate(() => document.getElementById('vs-plain-out').textContent);
  ok(/Questions it asks/.test(out) && /Could you send the second chapter by Friday 12 December\?/.test(out) && /Can we meet at 14:30 next week\?/.test(out), 'Read it plainly sets out the questions, quoted as written');
  ok(/What it asks you to do/.test(out) && /Please add the page numbers/.test(out), 'and what it asks you to do');
  ok(/Dates and times/.test(out) && /Friday 12 December/.test(out) && /Links and e-mail addresses/.test(out) && /https:\/\/example\.org\/form/.test(out) && /ana@example\.org/.test(out) && /£120/.test(out), 'and its dates, links, addresses and amounts');
  ok(/does not guess the tone or the meaning/.test(out), 'and says it does not guess the tone or the meaning');
  await press(p, '#vs-reply-go'); await p.waitForTimeout(300);
  const reply = await p.evaluate(() => document.getElementById('vs-reply-text').value);
  ok(/^Hello,/.test(reply) && /On your question “Could you send the second chapter/.test(reply) && /About “Please add the page numbers/.test(reply), 'Start a reply makes an outline, a line for each question and each request, for you to write');
  ok((await p.evaluate(() => !!document.getElementById('vs-reply-copy'))), 'and it can be copied');
  const kept = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /vesta/.test(k)).map(k => localStorage.getItem(k))));
  ok(!/second chapter|example\.org/.test(kept), 'what you pasted is not kept anywhere');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const frr = await p.evaluate(() => { const r = LV.vesta.read('Bonjour Marc. Pouvez-vous relire le chapitre avant lundi ? Merci de m’envoyer la liste. Le prix est de 45 €.'); return { q: r.q.length, ask: r.ask.length, when: r.when.length, money: r.money.join(' ') }; });
  ok(frr.q === 1 && frr.ask === 1 && frr.when >= 1 && /45 €/.test(frr.money), 'it reads a French message too (' + JSON.stringify(frr) + ')');
  const htr = await p.evaluate(() => { const r = LV.vesta.read('Bonjou Jak. Èske ou ka voye papye yo anvan vandredi? Tanpri rele m demen. '); return { q: r.q.length, ask: r.ask.length, when: r.when.length }; });
  ok(htr.q === 1 && htr.ask === 1 && htr.when >= 1, 'and a Kreyòl one (' + JSON.stringify(htr) + ')');

  /* ---- 11. the guided tour has a card for Vesta ---- */
  const tour = await p.evaluate(() => { const s = [...document.querySelectorAll('script')].map(x => x.textContent).join(''); return /sel:"#bar-menu",t:\["Vesta, one step at a time"/.test(s); });
  ok(tour, 'the guided tour has a card for Vesta, pointing at the Menu');
  ok(errs.length === 0, 'no error on the page (' + errs.join(' | ').slice(0, 300) + ')');
  await ctx.close();

  /* ---- 12. French and Kreyòl: every line in its language ---- */
  for (const lang of ['fr', 'ht']) {
    ({ ctx, p, errs } = await fresh({ settings: { lang }, hash: '#/vesta' }));
    await p.waitForSelector('#vesta .vs-tab'); await p.waitForTimeout(800);
    for (const k of ['today', 'work', 'calm', 'supports']) { await p.click('#vs-tab-' + k); await p.waitForTimeout(250); }
    await press(p, '#vs-plain'); await p.waitForSelector('#vs-plain-text'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    const L = await p.evaluate(() => ({ miss: Object.keys(LV.missing || {}), tabs: [...document.querySelectorAll('#vesta .vs-tab-n')].map(e => e.textContent).join(','), h: document.querySelector('#vesta .vs-eyebrow, #vesta .vs-words').textContent,
      text: document.getElementById('vesta').textContent }));
    const want = lang === 'fr' ? 'Aujourd’hui,Travail,Calme,Aides' : 'Jodi a,Travay,Kalm,Sipò';
    ok(L.tabs === want, lang + ': the four parts in its language (' + L.tabs + ')');
    ok(L.miss.length === 0, lang + ': no line left in English (' + L.miss.slice(0, 4).join(' | ') + ')');
    const en = L.text.match(/\b(Step \d|Today asks of you|Calm mode|Break it down|One step at a time|Supports|Your routines|Read aloud)\b/);
    ok(!en, lang + ': no English on the page' + (en ? ' (' + en[0] + ')' : ''));
    ok(errs.length === 0, lang + ': no error (' + errs.join(' | ').slice(0, 200) + ')');
    await ctx.close();
  }

  /* ---- 13. Night, Still and a phone ---- */
  ({ ctx, p, errs } = await fresh({ settings: { dress: 'night' }, hash: '#/vesta' }));
  await p.waitForSelector('#vesta .vs-tab'); await p.waitForTimeout(900);
  const nt = await p.evaluate(() => ({ night: LV.night(), bg: getComputedStyle(document.getElementById('vs-pool')).backgroundImage, ink: getComputedStyle(document.querySelector('#vesta .vs-tab[aria-selected="false"] .vs-tab-n')).color, st: LV.vestaStones.state() }));
  ok(nt.night && /gradient/.test(nt.bg) && nt.st.ok, 'Night: the pool and the stones in Clavis\'s night colours');
  const inkL = (c => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; })(nt.ink);
  ok(inkL > 0.6, 'Night: the names of the tabs not chosen are light on dark (' + nt.ink + ')');
  ok(errs.length === 0, 'Night: no error');
  await ctx.close();
  ({ ctx, p, errs } = await fresh({ settings: { motion: 'still' }, hash: '#/vesta' }));
  await p.waitForSelector('#vesta .vs-tab'); await p.waitForTimeout(1500);
  ok((await p.evaluate(() => LV.vestaStones.state().running)) === false, 'Still: the stones are drawn once and stay still');
  await ctx.close();
  ({ ctx, p, errs } = await fresh({ viewport: { width: 390, height: 844 }, hash: '#/vesta' }));
  await p.waitForSelector('#vesta .vs-tab'); await p.waitForTimeout(900);
  const ph = await p.evaluate(() => { const w = document.querySelector('#vesta .vs-words').getBoundingClientRect(), pool = document.getElementById('vs-pool').getBoundingClientRect(),
    t = [...document.querySelectorAll('#vesta .vs-tab')].map(e => e.getBoundingClientRect());
    return { stacked: pool.top >= w.bottom - 1, cols: new Set(t.map(r => Math.round(r.left))).size, over: document.documentElement.scrollWidth - innerWidth, poolH: Math.round(pool.height) }; });
  ok(ph.stacked && ph.poolH >= 240, 'phone: the stones stand under the words (' + ph.poolH + ' px high)');
  ok(ph.cols === 2, 'phone: the four tabs stand two by two');
  ok(ph.over <= 0, 'phone: nothing runs off the side of the screen (' + ph.over + ')');
  ok(errs.length === 0, 'phone: no error');
  await ctx.close();

  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
