/* Clavis build 182: Settings, a page of its own (src/settings.js; the rows are the Display and settings panel's own, UI.settingsRooms in src/ui2.js).
   Her words (29 November 2026): "Also, please give Clavis its own Custodia and Settings page I want full parity with Ingenium's pages and all
   of their functions but repurposed and customised for the Clavis app".
   This test checks the way in (the Menu's rooms, the route, the trail back); the head; the console (Find a setting, Every setting at once, the
   room keys, the room's line or the section keys and the section's line); the cards (a title with a drawn icon, rows with the name at the left
   and the control at the right, a long control under its name); that every row of the panel has its card (none falls into More); that a
   setting changed here is the same setting in the panel; the room and the section kept after a reload; the keys that move between rooms; the
   chosen room and choice in the day's tint (never the dark key) by Day, and the night's own key by Night; Your data's sealed backups and sign-in,
   each opening the Status panel's own part; the Menu's Display and settings pressed on the page; the three languages; and a phone.
   node tests/t_settings182.js URL     (the repository served over http, as the other tests: http://127.0.0.1:8177/clavis.html) */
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
  const txt = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, sel);
  const cards = (p) => p.evaluate(() => [...document.querySelectorAll('#sp-cards .sp-card')].map(c => c.getAttribute('data-card')).join(','));
  const chosen = (p) => p.evaluate(() => { const r = document.querySelector('#sp-rooms .sp-room[aria-selected="true"]'), s = document.querySelector('#sp-sects .sp-sect[aria-selected="true"]');
    return (r ? r.getAttribute('data-room') : '-') + '/' + (s ? s.getAttribute('data-sec') : '-'); });
  const room = async (p, k) => { await p.click('#sp-room-' + k); await p.waitForTimeout(150); };
  const sect = async (p, k) => { await p.click('#sp-sect-' + k); await p.waitForTimeout(150); };

  /* ---- 1. the way in: the Menu's rooms, the route, the trail ---- */
  let { ctx, p, errs, open } = await fresh();
  await p.click('#bar-menu'); await p.waitForSelector('.sheet .mn');
  const tile = await p.evaluate(() => { const k = document.getElementById('mn-settings'), prev = k && k.previousElementSibling;
    return k && { group: k.closest('.mn-group').getAttribute('data-group'), after: prev && prev.id, svg: !!k.querySelector('.mn-medal svg'), tip: k.getAttribute('data-tip') || '', name: k.querySelector('b').textContent }; });
  /* build 183: Custodia stands between Vesta and Settings, so Settings follows Custodia */
  ok(tile && tile.group === 'rooms' && tile.after === 'mn-custodia' && tile.svg && tile.name === 'Settings' && tile.tip.length > 8, 'the Menu holds Settings among the rooms, after Custodia (build 183; after Vesta before it), with its drawn medallion and its tip: ' + JSON.stringify(tile));
  await p.click('#mn-settings'); await p.waitForSelector('#settings-page .sp-room');
  ok(await p.evaluate(() => LV.route().path) === 'settings' && /Settings/.test(await txt(p, '#crumbs')), 'it opens the Settings page, with its way back: ' + await txt(p, '#crumbs'));
  ok(await p.evaluate(() => document.title) === 'Settings · Clavis', 'the window is named Settings · Clavis');
  ok((await txt(p, '#sp-title')) === 'Settings' && /room by room/.test(await txt(p, '#settings-page .sp-lede')) && await p.evaluate(() => !!document.querySelector('#settings-page .sp-medal svg')), 'the head: its medallion, Settings, and what the page holds');

  /* ---- 2. the console ---- */
  const rooms = await p.$$eval('#sp-rooms .sp-room', l => l.map(e => e.getAttribute('data-room') + ':' + e.textContent.trim() + ':' + !!e.querySelector('svg')));
  ok(rooms.map(r => r.split(':')[0]).join(',') === 'look,reading,writing,calm,search,data,studio' && rooms.every(r => r.endsWith(':true')), 'the room keys, each with its icon, the panel’s rooms in its order (the Author Studio in the master copy): ' + rooms.join(' '));
  ok(await chosen(p) === 'look/-' && /day or night/i.test(await txt(p, '#sp-says')), 'Look first, with its line: ' + await txt(p, '#sp-says'));
  ok(await p.evaluate(() => { const f = document.getElementById('sp-find'), a = document.getElementById('sp-all'), r = f.getBoundingClientRect(), s = a.getBoundingClientRect();
    return Math.abs((r.top + r.height / 2) - (s.top + s.height / 2)) < 6 && s.left > r.right - 2; }), 'Find a setting, with Every setting at once beside it');
  ok(await cards(p) === 'daynight,home,lang', 'Look in three cards: Day and night, Home, Language: ' + await cards(p));
  const anat = await p.evaluate(() => { const c = document.getElementById('sp-card-daynight'), h2 = c.querySelector('h2.sp-ch'), rows = [...c.querySelectorAll('.sp-row')];
    return { title: h2.textContent.trim(), icon: !!h2.querySelector('.sp-ci svg'), rows: rows.map(r => { const n = r.querySelector('.sp-name').getBoundingClientRect(), k = r.querySelector('.sp-ctl').getBoundingClientRect();
      return { name: r.querySelector('.sp-name b').textContent, side: k.left >= n.right - 1 && Math.abs(k.top - n.top) < 40 }; }) }; });
  ok(anat.title === 'Day and night' && anat.icon && anat.rows.length === 4 && anat.rows.every(r => r.side), 'a card: its title with a drawn icon, then each setting as a row, its name at the left and its control at the right: ' + anat.rows.map(r => r.name).join(', '));
  ok((await p.$$eval('#sp-card-daynight .sp-name b', l => l.map(e => e.textContent))).join('|') === 'Dress|Day colour|Ground and cards|Depth', 'Day and night holds Dress, Day colour, Ground and cards, Depth');

  /* ---- 3. one setting, wherever it is changed ---- */
  await p.evaluate(() => [...document.querySelectorAll('#sp-card-daynight .seg .key')].find(k => /Night/.test(k.textContent)).click()); await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.S.dress === 'night' && document.documentElement.getAttribute('data-dress') === 'night'), 'Dress: Night pressed on the page is Clavis’s Night');
  const nightKey = await p.evaluate(() => { const k = document.querySelector('#sp-rooms .sp-room[aria-selected="true"]'), cs = getComputedStyle(k); return { c: cs.color, bg: cs.backgroundImage }; });
  await p.evaluate(() => [...document.querySelectorAll('#sp-card-daynight .seg .key')].find(k => /Day/.test(k.textContent) && !/Auto/.test(k.textContent)).click()); await p.waitForTimeout(250);
  ok(await p.evaluate(() => LV.S.dress === 'day'), 'and Day again');
  const dayKey = await p.evaluate(() => { const k = document.querySelector('#sp-rooms .sp-room[aria-selected="true"]'), cs = getComputedStyle(k), pill = document.querySelector('#sp-card-daynight .seg .key[aria-pressed="true"]'), ps = getComputedStyle(pill);
    return { c: cs.color, bg: cs.backgroundImage, pc: ps.color, pbg: ps.backgroundImage }; });
  /* build 217: the chosen key's tint is fuller (Wisteria's --t1 to --t2), so it is told from the others at a glance (the owner's words,
     29 December 2026: "These two buttons look the same when one is selected, please fix that.") */
  ok(/rgb\(245, 236, 246\)/.test(dayKey.bg) && /rgb\(232, 214, 234\)/.test(dayKey.bg) && !/rgb\(61, 61, 71\)/.test(dayKey.bg) && /rgb\(232, 214, 234\)/.test(dayKey.pbg), 'by Day the chosen room and the chosen choice are raised in the day’s tint, never the dark key: ' + dayKey.c + ' / ' + dayKey.pc);
  ok(!/rgb\(232, 214, 234\)/.test(nightKey.bg) && nightKey.c !== dayKey.c, 'by Night the chosen room keeps the night’s own key: ' + nightKey.c);
  await room(p, 'reading');
  ok(await cards(p) === 'text,reader,results', 'Reading: The text, In the reader, The results: ' + await cards(p));
  await p.click('#sp-card-reader label.switch'); await p.waitForTimeout(150);
  const ruler = await p.evaluate(() => LV.S.ruler);
  await p.evaluate(() => LV.go('home')); await p.waitForTimeout(300);
  await p.evaluate(() => LV.ui.settings('reading')); await p.waitForSelector('.sheet .findset');
  const inPanel = await p.evaluate(() => { const o = [...document.querySelectorAll('.sheet .opt')].find(x => /Reading ruler/.test(x.textContent)); return o && o.querySelector('input[type="checkbox"]').checked; });
  ok(ruler === true && inPanel === true, 'the Reading ruler switched on here is on in the Display and settings panel: the same setting');
  ok(await p.evaluate(() => !!document.getElementById('set-page')), 'the panel offers the Settings page');
  await p.click('#set-page'); await p.waitForSelector('#settings-page .sp-room');
  ok(await chosen(p) === 'reading/-' && !(await p.evaluate(() => !!document.querySelector('.sheet'))), 'and its key opens the page on the room it showed');
  await p.click('#sp-card-reader label.switch'); await p.waitForTimeout(150);

  /* ---- 4. sections, kept ---- */
  await room(p, 'search');
  const sects = await p.$$eval('#sp-sects .sp-sect', l => l.map(e => e.getAttribute('data-sec')));
  ok(sects.join(',') === 'web,sources,scholarly' && await chosen(p) === 'search/web', 'Search in three sections, the first open: ' + sects.join(','));
  ok(await cards(p) === 'reach,browser' && /whole web/.test(await txt(p, '#sp-says')), 'The whole web: its cards and its line: ' + await txt(p, '#sp-says'));
  ok((await p.$$eval('#sp-card-reach .sp-name b', l => l.map(e => e.textContent))).join('|') === 'The whole web|Suggestions as you type|Ad-like links', 'the card’s rows in its own order');
  ok(await p.evaluate(() => { const r = document.querySelector('#sp-card-reach .sp-row.wide'), c = r && r.querySelector('.sp-ctl').getBoundingClientRect(), n = r && r.querySelector('.sp-name').getBoundingClientRect();
    return !!r && c.top >= n.bottom - 1 && document.getElementById('sp-card-reach').classList.contains('wide'); }), 'a long control lies under its name, and its card takes the whole width');
  await sect(p, 'sources');
  ok(await chosen(p) === 'search/sources' && await cards(p) === 'ask,tabs,every', 'Sources: ' + await cards(p));
  await room(p, 'data');
  ok((await p.$$eval('#sp-sects .sp-sect', l => l.map(e => e.getAttribute('data-sec')))).join(',') === 'kept,move,room,signin', 'Your data in four sections: What is kept, Back up and move, Storage, Sign-in and reset');
  await sect(p, 'signin');
  await open('#/settings'); await p.waitForSelector('#settings-page .sp-room');
  ok(await chosen(p) === 'data/signin', 'after a reload the room and its section chosen last are kept: ' + await chosen(p));
  await room(p, 'search');
  ok(await chosen(p) === 'search/sources', 'and each room keeps its own section: ' + await chosen(p));
  await p.focus('#sp-room-search'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok(await chosen(p) === 'data/signin' && await p.evaluate(() => document.activeElement.id) === 'sp-room-data', 'the arrow keys move between the rooms');

  /* ---- 5. Your data: the sealed backups and the sign-in, in the Status panel ---- */
  ok(await cards(p) === 'lock,reset' && /No sign-in yet/.test(await txt(p, '#sp-signin-says')) && (await txt(p, '#sp-signin')) === 'Protect Clavis', 'Your sign-in: a guest is told so, and offered Protect Clavis');
  await p.click('#sp-signin'); await p.waitForSelector('#st-panel');
  ok(await p.evaluate(() => LV.status.part()) === 'protect', 'which opens the Status panel on its Protection part');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  await sect(p, 'move');
  ok(await cards(p) === 'library,sealed,bring' && /None has been made/.test(await txt(p, '#sp-backup-when')), 'Back up and move: your library, the sealed backups (none made yet), and Bring in from another browser (build 185)');
  await p.click('#sp-backup'); await p.waitForSelector('#st-panel');
  ok(await p.evaluate(() => LV.status.part()) === 'keep', 'Make or open one opens the Status panel on its Backups');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);

  /* ---- 6. Find a setting, and Every setting at once ---- */
  await p.fill('#sp-find', 'ruler'); await p.waitForTimeout(150);
  ok((await p.$$eval('#sp-cards .sp-row .sp-name b', l => l.map(e => e.textContent))).join('|') === 'Reading ruler' && await cards(p) === 'reader' && /match: 1/.test(await txt(p, '#sp-says')), 'Find a setting: ruler finds the Reading ruler, in its card');
  ok(await p.evaluate(() => !document.querySelector('#sp-rooms .sp-room[aria-selected="true"]')), 'no room is chosen while finding');
  await p.fill('#sp-find', 'zzqx'); await p.waitForTimeout(150);
  ok(/No setting has those words/.test(await txt(p, '#sp-says')) && await cards(p) === '', 'words no setting has say so');
  await p.fill('#sp-find', 'brave'); await p.waitForTimeout(150);
  ok(/reach/.test(await cards(p)), 'brave finds The whole web');
  await p.fill('#sp-find', ''); await p.waitForTimeout(100);
  await p.click('#sp-all'); await p.waitForTimeout(250);
  const every = await p.evaluate(() => ({ rooms: [...document.querySelectorAll('#sp-cards .sp-roomname')].map(e => e.textContent), rows: document.querySelectorAll('#sp-cards .sp-row').length,
    more: document.querySelectorAll('#sp-cards [data-card^="more-"]').length, pressed: document.getElementById('sp-all').getAttribute('aria-pressed'),
    want: (() => { const R = LV.ui.settingsRooms(() => {}); return Object.keys(R).reduce((n, k) => n + R[k].opts.length, 0) + 2; })() }));
  ok(every.pressed === 'true' && every.rooms.length === 7 && every.rows === every.want, 'Every setting at once: every room, every row (' + every.rows + ' of ' + every.want + ')');
  ok(every.more === 0, 'every row of the panel has its card here: none is left over in More');
  await p.click('#sp-all'); await p.waitForTimeout(150);
  const back = await chosen(p);
  ok(back === 'data/move', 'pressed again, it gives back the room and the section chosen there last (Back up and move): ' + back);

  /* ---- 7. Display and settings, pressed on the page, opens the room here ---- */
  await p.click('#bar-menu'); await p.waitForSelector('#mn-display'); await p.click('#mn-display'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.querySelector('.sheet') && document.activeElement && document.activeElement.id === 'sp-find'), 'the Menu’s Display and settings, pressed on this page, brings you to its Find a setting, with no second copy over it');
  ok(await p.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return ids.length === new Set(ids).size; }), 'no name is used twice on the page');
  ok(errs.length === 0, 'no error on the page' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();

  /* ---- 8. French, Kreyòl, Night, a phone ---- */
  ({ ctx, p, errs, open } = await fresh({ settings: { lang: 'fr' }, hash: '#/settings' }));
  await p.waitForSelector('#settings-page .sp-room');
  ok((await txt(p, '#sp-title')) === 'Réglages' && (await p.getAttribute('#sp-find', 'placeholder')) === 'Trouver un réglage…' && /Tous les réglages/.test(await txt(p, '#sp-all')), 'in French: Réglages, Trouver un réglage, Tous les réglages');
  await room(p, 'data');
  ok(/Sauvegarder et déménager/.test(await txt(p, '#sp-sects')) && /Ce que cet appareil note/.test(await txt(p, '#sp-says')), 'its sections and lines in French');
  await ctx.close();
  ({ ctx, p, errs, open } = await fresh({ settings: { lang: 'ht' }, hash: '#/settings' }));
  await p.waitForSelector('#settings-page .sp-room');
  ok((await txt(p, '#sp-title')) === 'Reglaj' && (await p.getAttribute('#sp-find', 'placeholder')) === 'Jwenn yon reglaj…', 'in Kreyòl: Reglaj, Jwenn yon reglaj');
  await ctx.close();
  ({ ctx, p, errs, open } = await fresh({ viewport: { width: 390, height: 844 }, hash: '#/settings?room=search&sec=scholarly' }));
  await p.waitForSelector('#settings-page .sp-room');
  ok(await chosen(p) === 'search/scholarly' && await cards(p) === 'uni,keys', 'the address can name a room and its section');
  const phone = await p.evaluate(() => { const r = document.querySelector('#sp-card-uni .sp-row'), n = r.querySelector('.sp-name').getBoundingClientRect(), c = r.querySelector('.sp-ctl').getBoundingClientRect();
    return { fits: document.scrollingElement.scrollWidth <= innerWidth + 1, under: c.top >= n.bottom - 1 }; });
  ok(phone.fits && phone.under, 'on a phone nothing runs off the side, and each control lies under its name');
  ok(errs.length === 0, 'no error on a phone' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await ctx.close();
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
