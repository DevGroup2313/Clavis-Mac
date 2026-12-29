/* Clavis build 186: the caret stays in the box being written in. Two forms put the caret in their first box 40 ms after they open: the
   sealed backup's form (src/status.js) and each of the sign-in's views (src/lock.js). A password manager fills a later box sooner than
   that, and the caret taken back to the first box put what came next there: in the suite's Custodia test (tests/t_custodia183.js, one
   run in two or three) the second phrase went into the first box, and the backup said "The two phrases differ". Now the caret is moved
   only when no box of the form is being written in already.
   1. The sealed backup's form: a later box written in at once keeps the caret and all its text, and the first box stays empty. With
      nothing written in, the caret still goes to the first box.
   2. The sign-in's own form (Protect this copy: a user name, a password, the same password again): the same, for the second password.
   Each box is written in from inside the page, at once, so the test never depends on how fast the browser answers.
   node tests/t_caret186.js URL      (the repository served over http). The phrases and the password are invented. */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
const PHRASE = 'quiet harbour lanterns at dusk', PW = 'lantern-river-58';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Europe/London' });
  await mock.install(ctx, {});
  await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
    { door: false, lang: 'en' });
  const p = await ctx.newPage(); const errs = [];
  p.setDefaultTimeout(60000);
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 });
  const wait = ms => p.waitForTimeout(ms);

  /* ---- 1. the sealed backup's form ---- */
  console.log('• the sealed backup\'s form');
  await p.evaluate(() => LV.status.open('keep')); await p.waitForSelector('#cs-bk-save'); await wait(300);
  let r = await p.evaluate(async (phrase) => {
    document.getElementById('cs-bk-save').click();   // the form opens: its caret is due in 40 ms
    const p1 = document.getElementById('cs-bk-p1'), p2 = document.getElementById('cs-bk-p2');
    p2.focus(); document.execCommand('insertText', false, phrase.slice(0, 12));   // a password manager fills the second box at once
    await new Promise(ok => setTimeout(ok, 150));
    document.execCommand('insertText', false, phrase.slice(12));   // and goes on where the caret is
    return { active: document.activeElement && document.activeElement.id, p1: p1.value.length, p2: p2.value === phrase };
  }, PHRASE);
  ok(r.active === 'cs-bk-p2' && r.p1 === 0 && r.p2 === true,
    'a later box written in at once keeps the caret and all its text; the first box stays empty: ' + JSON.stringify(r));
  await p.evaluate(() => LV.status.open('keep')); await wait(300);
  r = await p.evaluate(async () => { document.getElementById('cs-bk-save').click(); await new Promise(ok => setTimeout(ok, 150));
    return document.activeElement && document.activeElement.id; });
  ok(r === 'cs-bk-p1', 'with nothing written in, the caret still goes to the first box (' + r + ')');
  await p.evaluate(() => { const c = document.getElementById('cs-bk-p1'); if (c) c.blur(); LV.ui.closeSheet && LV.ui.closeSheet(); });

  /* ---- 2. the sign-in's own form ---- */
  console.log('• the sign-in\'s form');
  r = await p.evaluate(async (pw) => {
    __cvLock.setup();   // Protect this copy: a user name, a password, the same password again; the caret is due in the first empty box in 40 ms
    const name = document.getElementById('cvlName'), p1 = document.getElementById('cvlP1'), p2 = document.getElementById('cvlP2');
    if (!name || !p1 || !p2) return { missing: [!!name, !!p1, !!p2] };
    p2.focus(); document.execCommand('insertText', false, pw.slice(0, 7));
    await new Promise(ok => setTimeout(ok, 150));
    document.execCommand('insertText', false, pw.slice(7));
    return { active: document.activeElement && document.activeElement.id, name: name.value.length, p1: p1.value.length, p2: p2.value === pw };
  }, PW);
  ok(r.active === 'cvlP2' && r.name === 0 && r.p1 === 0 && r.p2 === true,
    'a later box written in at once keeps the caret and all its text; the boxes before it stay empty: ' + JSON.stringify(r));
  r = await p.evaluate(async () => { const c = document.getElementById('cvlCancel'); if (c) c.click(); await new Promise(ok => setTimeout(ok, 100));
    __cvLock.setup(); await new Promise(ok => setTimeout(ok, 150)); return document.activeElement && document.activeElement.id; });
  ok(r === 'cvlName', 'with nothing written in, the caret still goes to the first empty box (' + r + ')');
  await p.evaluate(() => { const c = document.getElementById('cvlCancel'); if (c) c.click(); });
  ok(await p.evaluate(() => __cvLock.state().guest && !document.getElementById('cvlSet')), 'nothing was protected: the form is closed as it was opened');

  ok(errs.length === 0, 'no error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
