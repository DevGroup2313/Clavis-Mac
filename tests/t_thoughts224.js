/* Clavis build 224: the thoughts panel's messages and reminders, and Vesta's steps, in the eight languages (in English, in French and in
   the six others, where the panel's words are laid by src/panels_lang.js and Vesta's by src/i18n/vesta5.js).
   1. the panel: the little card with words in it, asked to close; put away; the three reminders (words put away, a thought to come back
      to, what waits in the Inbox) at every age from a minute to two months; the Inbox with its menus, its dates and its messages: nothing
      in English, in French or in Kreyòl where the language is another, and the person's own words left exactly as they were written;
   2. Vesta: a task is set out in steps of its language, the task's own words kept.
   node tests/t_thoughts224.js URL [LANGS] ; SAY=1 prints every line it read */
const { chromium } = require('playwright');
const mock = require('./mock');
const fs = require('fs'), path = require('path');
const URL0 = (process.argv[2] || 'http://127.0.0.1:8151/clavis.html') + '?nosw';
const LANGS = (process.argv[3] || 'en,fr,ht,es,pt,it,nl,de').split(',');
let pass = 0, fail = 0;
/* small words that tell a language apart, none of them a word of the other seven as these lines use them */
const TELL = { en: 'the|your|you|with|from|this|that|are|were|have|has|put|away|ago|yesterday|today|tomorrow|waiting|waits|waited|thoughts?|oldest|keep|kept|days?|hours?|minutes?|weeks?|months?|reminders?|nothing|done|later|back|close|which|when|where|open',
  fr: 'votre|vous|vos|cette|aujourd|hier|demain|pensées?|jours?|heures?|semaines?|attend|attendent|garder|gardée|rappels?|fermer|plus tard|ouvrir|boîte|rien',
  ht: 'ou|nan|yo|lide|jodi|demen|ayè|èdtan|semèn|kenbe|bwat|louvri|fèmen|pita|anyen' };
const OWN = { en: ['en'], fr: ['fr'], ht: ['ht'], es: [], pt: [], it: [], nl: [], de: [] };
const ALSO = { nl: /\b(open|week|minuten|later|dag)\b/gi, de: /\b(open|later|minute)\b/gi, fr: /\b(minutes?|ou)\b/gi, ht: /\b(minutes?)\b/gi, pt: /\b(ou)\b/gi, it: /$^/, es: /$^/, en: /$^/ };
const alien = (l, t) => { const s = t.replace(ALSO[l], ' '); for (const k of Object.keys(TELL)) { if (OWN[l].includes(k)) continue; const m = s.match(new RegExp('(^|[^\\p{L}])(' + TELL[k] + ')(?![\\p{L}])', 'iu')); if (m) return k + ' “' + m[2] + '”'; } return ''; };
const MINE = ['Ring the bank about the card', 'The thesis and the seminar: read chapter two', 'Paint the door blue', 'Send the invoice before the meeting', 'Call my sister today'];
/* a task in each language, and what its steps must hold */
const TASKS = {
  en: [['call the bank tomorrow', /number|call|dial/i], ['clean the kitchen', /kitchen/i], ['read chapter two', /chapter two/i]],
  fr: [['appeler la banque demain', /numéro|appel/i], ['ranger la cuisine', /cuisine/i], ['lire le chapitre deux', /chapitre deux/i]],
  ht: [['rele bank la demen', /nimewo|rele/i], ['netwaye kizin nan', /kizin/i], ['li chapit de a', /chapit/i]],
  es: [['Tengo que llamar al banco mañana', /número|llama|marca/i], ['limpiar la cocina', /cocina/i], ['leer el capítulo dos', /capítulo dos/i], ['escribir un correo a mi casera sobre el alquiler', /correo|casera|alquiler/i]],
  pt: [['Preciso ligar para o banco amanhã', /número|ligu|ligar/i], ['limpar a cozinha', /cozinha/i], ['ler o capítulo dois', /capítulo dois/i], ['mandar um e-mail para a minha orientadora sobre a tese', /e-mail|orientadora|tese/i]],
  it: [['Devo chiamare la banca domani', /numero|chiam/i], ['pulire la cucina', /cucina/i], ['leggere il secondo capitolo', /secondo capitolo/i], ['fare il bucato', /bucato|lavatrice/i]],
  nl: [['Ik moet morgen de bank bellen', /nummer|bel/i], ['de keuken opruimen', /keuken/i], ['hoofdstuk twee lezen', /hoofdstuk twee/i], ['de was doen', /was/i]],
  de: [['Ich muss morgen die Bank anrufen', /Nummer|ruf/i], ['die Küche aufräumen', /Küche/i], ['Kapitel zwei lesen', /Kapitel zwei/i], ['Wäsche waschen', /Wäsche|Maschine/i]] };
(async () => {
  const b = await chromium.launch(); const out = {};
  await Promise.all(LANGS.map(async lang => { const log = out[lang] = []; const ok = (c, m) => log.push([!!c, m]), errs = [];
    const c = await b.newContext({ viewport: { width: 1280, height: 860 } }); await mock.install(c);
    await c.addInitScript(l => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: l, motion: 'still' })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} }, lang);
    const p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => errs.push(e.message));
    try {
      await p.goto(URL0); await p.waitForFunction(() => window.__cvReady === true && window.LV && LV.tc);
      const seen = new Map(), wait = ms => p.waitForTimeout(ms);
      /* every word, tip and label of the panel's own parts and of the app's messages, the person's words apart */
      const read = async where => { await wait(90); const got = await p.evaluate(MINE => { const a = [], mine = [];
          document.querySelectorAll('.tc-el,.toast').forEach(r => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (!t || !/\p{L}{2}/u.test(t)) continue; if (MINE.includes(t)) mine.push(t); else a.push(t); }
            [r, ...r.querySelectorAll('[title],[aria-label],[placeholder],[data-tip]')].forEach(e => ['title', 'aria-label', 'placeholder', 'data-tip'].forEach(k => { const v = (e.getAttribute(k) || '').trim(); if (v && /\p{L}{2}/u.test(v)) a.push(v); })); });
          return { a, mine }; }, MINE); got.a.forEach(t => { if (!seen.has(t)) seen.set(t, where); }); return got; };
      const toast = () => p.evaluate(() => [...document.querySelectorAll('.toast')].map(x => x.textContent.trim()).filter(Boolean).slice(-1)[0] || '');
      /* 1. the little card */
      await p.evaluate(() => LV.tc.open('')); await read('the card'); await p.fill('.tc-in', MINE[0]); await p.click('.tc-x'); await read('asked to close'); await p.click('.tc-ask button >> nth=2');
      await p.click('.tc-min'); await wait(120); const away = await toast(); await read('put away');
      const AGES = [0.5, 1, 7, 61, 130, 60 * 25, 60 * 24 * 3, 60 * 24 * 8, 60 * 24 * 16, 60 * 24 * 60];
      for (const m of AGES) { const t = await p.evaluate(m => { const d = JSON.parse(localStorage.getItem('clavis_tc_draft')); d.at = Date.now() - m * 6e4; localStorage.setItem('clavis_tc_draft', JSON.stringify(d)); LV.tc.nudge('draft', true); return 1; }, m); await read('words put away, ' + m + ' minutes ago'); }
      const q1 = await p.$eval('.tc-nudge q', e => e.textContent); await p.click('.tc-nudge-k button >> nth=1'); await wait(80); await read('kept from the reminder'); const kept = await toast();
      /* 2. a thought to come back to, and what waits */
      await p.evaluate(() => { LV.tc.list().length = 0; LV.tc.nudge('roundup', true); }); await read('nothing waits');
      for (const m of AGES) { await p.evaluate(([m, t]) => { const l = LV.tc.list(); l.length = 0; l.push({ id: 'a' + m, t, at: Date.now() - m * 6e4, sphere: 'personal', remindAt: Date.now() - 1000, reminded: 0 }); LV.tc.nudge('due'); }, [m, MINE[4]]); await read('due, caught ' + m + ' minutes ago'); }
      await p.click('.tc-nudge-k button >> nth=1'); await wait(80); await read('later'); const later = await toast();
      for (const [i, m] of AGES.entries()) { await p.evaluate(([m, i, MINE]) => { const l = LV.tc.list(), S = ['personal', 'academic', 'creative', 'work', 'personal']; l.length = 0; for (let k = 0; k < (i % 5) + 1; k++) l.push({ id: 'r' + k, t: MINE[k], at: Date.now() - m * 6e4 - k * 1000, sphere: S[(k + i) % 5] }); LV.tc.nudge('roundup', true); }, [m, i, MINE]); await read('what waits, ' + ((i % 5) + 1) + ', ' + m + ' minutes'); }
      /* 3. the Inbox: dates of its reminders, its menus, its messages */
      await p.evaluate(MINE => { const l = LV.tc.list(), D = 864e5, at = h => { const d = new Date(); d.setHours(h, 0, 0, 0); return d.getTime(); }; l.length = 0;
        [[0, at(23)], [1, at(9) + D], [2, at(18) + 2 * D], [3, at(9) + 12 * D], [4, at(9) + 40 * D]].forEach(([k, r]) => l.push({ id: 'i' + k, t: MINE[k], at: Date.now() - (k * 26 + 1) * 36e5, sphere: ['work', 'academic', 'creative', 'work', 'personal'][k], remindAt: r, reminded: 0 })); LV.tc.inbox(); }, MINE);
      await p.waitForSelector('.tc-sheet'); const sheet = await read('the Inbox'); const times = await p.evaluate(() => [...document.querySelectorAll('.tc-sheet .tc-chip')].map(x => x.textContent).filter(x => /⏰/.test(x)));
      const chips = await p.$$('.tc-list .tc-chip'); for (const k of [0, 1]) { await chips[k].click(); await read('menu ' + k); await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.tc-menu').forEach(m => m.remove())); if (!await p.$('.tc-sheet')) { await p.evaluate(() => LV.tc.inbox()); await p.waitForSelector('.tc-sheet'); } }
      await p.evaluate(() => { const c = [...document.querySelectorAll('.tc-list .tc-chip')].find(x => /⏰/.test(x.textContent)); c.click(); }); await p.click('.tc-menu button >> nth=2'); await wait(80); await read('a reminder set'); const set = await toast();
      await p.evaluate(() => { const c = [...document.querySelectorAll('.tc-sheet .tc-chip')].filter(x => /⏰/.test(x.textContent)).pop(); c.click(); }); await read('how often'); await p.evaluate(() => document.querySelectorAll('.tc-menu').forEach(m => m.remove()));
      for (const k of ['often', 'off', 'gentle']) { await p.evaluate(k => { LV.tc.cadence(k); LV.tc.refresh(); }, k); await read('reminders ' + k); }
      await p.evaluate(() => { const a = document.querySelector('.tc-list .tc-acts'); const bs = a.querySelectorAll('button'); bs[bs.length - 1].click(); }); await wait(80); await read('done'); const done = await toast();
      await p.evaluate(() => { const k = [...document.querySelectorAll('.tc-sheet .tc-key')].filter(x => !x.closest('.tc-list')).pop(); k.click(); }); await read('let them all go');
      const whole = await p.evaluate(MINE => [...document.querySelectorAll('.tc-list *')].filter(e => !e.children.length && MINE.includes(e.textContent.trim())).length, MINE);
      await p.evaluate(() => { LV.tc.list().length = 0; LV.tc.refresh(); }); await read('an empty Inbox'); await p.evaluate(() => LV.tc.closeInbox());
      const bad = []; seen.forEach((w, t) => { const x = alien(lang, t); if (x) bad.push(w + ': ' + t.slice(0, 110) + ' (' + x + ')'); });
      ok(!bad.length, 'the thoughts panel, ' + seen.size + ' lines read: none in another language' + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') + (bad.length > 6 ? ' and ' + (bad.length - 6) + ' more' : '') : ''));
      ok(q1 === MINE[0] && sheet.mine.length >= 5 && whole >= 4, 'the person’s own words stand as they were written, in the reminder and in the Inbox (' + sheet.mine.length + ', ' + whole + ')');
      ok(away && kept && later && set && done, 'its messages: ' + [away, kept, later, set, done].join(' · '));
      ok(times.length === 6, 'its dates: ' + times.join(' · '));
      if (process.env.SAY) seen.forEach((w, t) => log.push([null, '     ' + w + ': ' + t]));
      /* 4. Vesta's steps */
      await p.evaluate(() => LV.vesta.open('work')); await p.waitForSelector('#vesta'); await wait(300); const list = [];
      const C = '#vesta [data-sc-card="steps"] ';
      for (const [t, want] of TASKS[lang]) {
        await p.evaluate(() => { const k = LV.vesta.sc; k.tasks().length = 0; k.store().active = ''; k.store().view = 'one'; k.refresh(); }); await p.waitForSelector(C + 'input.sc-in');
        await p.fill(C + 'input.sc-in', t); await p.press(C + 'input.sc-in', 'Enter'); await p.waitForFunction(() => LV.vesta.sc.current() && document.querySelector('#vesta [data-sc-card="steps"] .sc-step'), null, { timeout: 6000 }); await wait(150);
        const r = await p.evaluate(C => { const read = () => { const c = document.querySelector(C.trim()), w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), a = []; let n; while ((n = w.nextNode())) { const x = n.nodeValue.replace(/\s+/g, ' ').trim(); if (x && n.parentElement.getClientRects().length && !n.parentElement.closest('script,style')) a.push(x); }
            c.querySelectorAll('[title],[aria-label],[data-tip],[placeholder]').forEach(e => ['title', 'aria-label', 'data-tip', 'placeholder'].forEach(k => { const x = (e.getAttribute(k) || '').trim(); if (x) a.push(x); })); return a; };
          const k = LV.vesta.sc, shown = document.querySelector(C + '.sc-step').textContent.trim(), one = read(); k.store().view = 'all'; k.refresh(); const all = read(); return { steps: k.current().steps.map(x => x.t), title: k.current().title, shown, lines: one.concat(all) }; }, C);
        const x = [...r.steps, ...r.lines].map(y => { const z = alien(lang, y.split(t).join(' ')); return z ? y.slice(0, 90) + ' (' + z + ')' : ''; }).filter(Boolean); list.push(r);
        ok(r.steps.length > 1 && want.test(r.steps.join(' ')) && r.title === t && r.steps.some(y => y.indexOf(r.shown) >= 0 || r.shown.indexOf(y) >= 0) && !x.length, 'Vesta: “' + t + '” → ' + r.steps.join(' / ') + (x.length ? ' WRONG: ' + [...new Set(x)].slice(0, 4).join(' | ') : ''));
        if (process.env.SAY) [...new Set(r.lines)].forEach(y => log.push([null, '     ' + y])); }
    } catch (e) { ok(false, 'stopped: ' + String(e.message || e).split('\n')[0]); }
    ok(!errs.length, 'no page error' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : '')); await c.close(); }));
  for (const l of LANGS) { console.log('• ' + l); out[l].forEach(([c, m]) => { if (c === null) return console.log(m); if (c) pass++; else fail++; console.log((c ? '  ok   ' : '  FAIL ') + m); }); }
  await b.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
