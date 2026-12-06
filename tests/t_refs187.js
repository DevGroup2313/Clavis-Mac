/* Clavis build 187: no address that runs a script is ever drawn, and a kept article is cleaned again as it is drawn.
   The security review's second part, from its reading of every place the page writes HTML (127 of them) and every address it draws.
   1. LV.okRef: the web's addresses, the page's own, mail and telephone links and pictures held in the page pass; javascript:,
      vbscript:, a data: page, file: and the browser's own pages do not, however they are written (capitals, a tab inside, spaces before).
   2. h() draws no such address as a link, a picture, a frame or a form's; UI.link neither.
   3. A record brought back from a backup is whatever its maker wrote: a kept "article" carrying a script, a picture that runs one when it
      fails, a drawing with a script, a frame and javascript: links is shown with none of them, its words and its own anchors kept, and
      nothing it carried runs. (The record is written to the store as a backup brought back writes it, then the page starts again.)
   4. A real kept article (the stand-in Wikipedia page) reads as it did: cleaning twice changes nothing, its contents and its note
      links find their places, and no anchor is given its "w-" twice.
   node tests/t_refs187.js URL      (the repository served over http). Every name and word here is invented. */
const { chromium } = require('playwright');
const mock = require('./mock');
const url = process.argv[2] || 'http://127.0.0.1:8177/clavis.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const CRAFTED = '<p>Kept words of a crafted page.</p>' +
  '<img src="nowhere-187.png" onerror="window.__p187a=1">' +
  '<script>window.__p187b=1</script>' +
  '<svg><script>window.__p187c=1</script><image href="x" onerror="window.__p187d=1"/></svg>' +
  '<a href="javascript:window.__p187e=1" id="cr-js">a javascript link</a>' +
  '<a href=" JaVa&#09;ScRiPt:window.__p187e=1">another</a>' +
  '<iframe src="javascript:parent.__p187f=1"></iframe>' +
  '<a href="#/settings" id="cr-own">Clavis\'s own page</a>' +
  '<h2 id="w-Crafted_part">Crafted part</h2><p><a href="#w-Crafted_part" id="cr-anchor">to the crafted part</a></p>' +
  '<math><mi><style><img src=x onerror="window.__p187g=1"></style></mi></math>' +
  '<noscript><p title="</noscript><img src=x onerror=window.__p187h=1>"></p></noscript>';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Europe/London' });
  await mock.install(ctx, {});
  await ctx.addInitScript(s => { try { if (!localStorage.getItem('clavis_settings')) { localStorage.setItem('clavis_settings', JSON.stringify(s)); localStorage.setItem('clavis_bar126', '1'); } } catch (e) {} },
    { door: false, lang: 'en' });
  const p = await ctx.newPage(); const errs = [], dialogs = [];
  p.setDefaultTimeout(60000);
  p.on('pageerror', e => errs.push('page: ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  p.on('dialog', d => { dialogs.push(d.message()); d.dismiss().catch(() => {}); });
  /* each opening starts the page again (by way of a blank page): a change of the address after "#" alone would keep the page that is
     open, with the library it read when it started, and a record written since would not be read */
  const open = async (hash) => { await p.goto('about:blank'); await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw' + (hash || ''));
    await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 30000 }); };
  await open();

  /* ---- 1. LV.okRef ---- */
  console.log('• the addresses');
  const r1 = await p.evaluate(() => {
    if (typeof LV.okRef !== 'function') return { wrong: ['LV.okRef is missing'], n: 0 };
    const no = [['href', 'javascript:alert(1)'], ['href', ' JaVaScRiPt:alert(1)'], ['href', 'java\tscript:alert(1)'], ['href', 'java\nscript:alert(1)'],
      ['href', '\u0001javascript:alert(1)'], ['href', 'vbscript:msgbox(1)'], ['href', 'data:text/html,<script>alert(1)</script>'],
      ['src', 'data:text/html,<script>alert(1)</script>'], ['href', 'data:image/svg+xml,<svg onload=alert(1)>'], ['href', 'file:///etc/passwd'],
      ['src', 'file:///C:/Windows/win.ini'], ['href', 'about:config'], ['href', 'chrome://settings'], ['href', 'intent://x#Intent;end'],
      ['src', 'javascript:alert(1)'], ['action', 'javascript:alert(1)'], ['formaction', 'javascript:alert(1)']];
    const yes = [['href', 'https://example.org/'], ['href', 'http://example.org/a?b=1'], ['href', 'HTTPS://EXAMPLE.ORG/'], ['href', 'mailto:someone@example.org'],
      ['href', 'tel:+15550100'], ['href', 'blob:http://127.0.0.1:8177/1'], ['href', '#/home'], ['href', '#w-History'], ['href', '?q=lanterns'],
      ['src', 'icons/seal-32.png'], ['href', '//example.org/x'], ['src', 'about:blank'], ['src', 'data:image/png;base64,iVBORw0KGgo='],
      ['src', 'data:image/svg+xml;base64,PHN2Zy8+'], ['href', '']];
    return { wrong: no.filter(x => LV.okRef(x[1], x[0])).map(String).concat(yes.filter(x => !LV.okRef(x[1], x[0])).map(String)), n: no.length + yes.length };
  });
  ok(r1.wrong.length === 0, r1.n + ' addresses judged as they should be (17 refused, 15 kept)' + (r1.wrong.length ? ': wrong for ' + JSON.stringify(r1.wrong) : ''));

  /* ---- 2. h() and UI.link ---- */
  const r2 = await p.evaluate(() => {
    const h = LV.h, out = {};
    out.js = h('a', { href: 'javascript:alert(1)', text: 'x' }).hasAttribute('href');
    out.tab = h('a', { href: 'java\tscript:alert(1)' }).hasAttribute('href');
    out.web = h('a', { href: 'https://example.org/' }).getAttribute('href');
    out.own = h('a', { href: '#/library' }).getAttribute('href');
    out.pic = h('img', { src: 'data:image/png;base64,iVBORw0KGgo=' }).getAttribute('src');
    out.picPage = h('img', { src: 'data:text/html,<b>x</b>' }).hasAttribute('src');
    out.frame = h('iframe', { src: 'javascript:parent.__p187i=1' }).hasAttribute('src');
    out.form = h('form', { action: 'javascript:alert(1)' }).hasAttribute('action');
    out.btn = h('button', { formaction: 'javascript:alert(1)' }).hasAttribute('formaction');
    out.text = h('a', { href: 'javascript:alert(1)', text: 'still here' }).textContent;
    out.link = LV.ui.link('Original', 'javascript:window.__p187j=1').hasAttribute('href');
    out.link2 = LV.ui.link('Original', 'https://example.org/').getAttribute('href');
    return out;
  });
  ok(!r2.js && !r2.tab && !r2.frame && !r2.form && !r2.btn && !r2.picPage, 'h() draws no javascript: link, frame or form, and no data: page as a picture: ' + JSON.stringify(r2));
  ok(r2.web === 'https://example.org/' && r2.own === '#/library' && /^data:image\/png/.test(r2.pic || '') && r2.text === 'still here', 'h() keeps the web\'s addresses, the page\'s own and a picture held in the page; the words stay');
  ok(!r2.link && r2.link2 === 'https://example.org/', 'UI.link draws no javascript: address, and draws a web address as before');

  /* ---- 3. a crafted "article" brought back from a backup ---- */
  console.log('• a record brought back from a backup');
  await p.evaluate(async (html) => {
    await LV.db.put('items', { id: 'f:crafted-187', kind: 'file', src: 'file', title: 'A crafted page', url: 'javascript:window.__p187k=1', html: html,
      text: 'Kept words of a crafted page.', snippet: 'Kept words of a crafted page.', shelf: '', note: '', q: '', at: Date.now(), edited: Date.now(),
      file: { name: 'crafted.html', type: 'html', size: html.length, modified: Date.now() } });
  }, CRAFTED);
  await open('#/read?id=' + encodeURIComponent('f:crafted-187'));
  await p.waitForFunction(() => /Kept words of a crafted page/.test((document.querySelector('.reader article') || {}).textContent || ''), null, { timeout: 20000 });
  await p.waitForTimeout(1200);   // a picture that fails would run its script by now
  const r3 = await p.evaluate(() => {
    /* the reader's whole view: the bar above the article (its "Original" link is the record's own address) and the article */
    const view = document.querySelector('.reader'), art = document.querySelector('.reader article'), body = art && art.querySelector('.body');
    const ran = Object.keys(window).filter(k => /^__p187/.test(k));
    return { ran, scripts: body ? body.querySelectorAll('script').length : -1, svg: body ? body.querySelectorAll('svg,math,iframe,noscript,style').length : -1,
      handlers: body ? [].slice.call(body.querySelectorAll('*')).filter(e => [].slice.call(e.attributes).some(a => /^on/i.test(a.name))).length : -1,
      jsLinks: view ? [].slice.call(view.querySelectorAll('a[href]')).filter(a => /^(javascript|vbscript|data|file):/i.test(String(a.getAttribute('href')).replace(/[\t\n\r]/g, '').replace(/^[\u0000- ]+/, ''))).length : -1,
      words: !!body && /Kept words of a crafted page\./.test(body.textContent),
      own: !!(body && body.querySelector('a[href="#/settings"]')),
      anchor: !!(body && body.querySelector('a[href="#w-Crafted_part"]')) && !!document.getElementById('w-Crafted_part'),
      twice: !!(body && /w-w-/.test(body.innerHTML)),
      original: view ? [].slice.call(view.querySelectorAll('a')).filter(a => /Original/.test(a.textContent)).map(a => a.getAttribute('href')) : [] };
  });
  ok(r3.ran.length === 0 && dialogs.length === 0, 'nothing the record carried ran (' + JSON.stringify(r3.ran) + ', dialogs ' + dialogs.length + ')');
  ok(r3.scripts === 0 && r3.svg === 0 && r3.handlers === 0, 'no script, drawing, formula, frame or style, and no handler on any element of it: ' + JSON.stringify({ s: r3.scripts, o: r3.svg, h: r3.handlers }));
  ok(r3.jsLinks === 0, 'no link on the page that runs a script (the record\'s own address included: ' + JSON.stringify(r3.original) + ')');
  ok(r3.words && r3.own && r3.anchor && !r3.twice, 'its words, its link to a page of Clavis\'s own and its own anchor are kept, the anchor given its "w-" once: ' + JSON.stringify({ w: r3.words, o: r3.own, a: r3.anchor, t: r3.twice }));

  /* ---- 4. a real kept article reads as it did ---- */
  console.log('• a kept article');
  const r4 = await p.evaluate(async () => {
    const a = await LV.web.article('Lantern', 'en'), once = LV.web.clean(a.html, null), twice = LV.web.clean(once, null);
    await LV.lib.keepArticle('Lantern', 'en', '', true);
    return { same: once === a.html && twice === once, len: once.length, ids: (once.match(/ id="w-/g) || []).length, w2: /w-w-/.test(once) };
  });
  ok(r4.same && r4.len > 400 && r4.ids >= 4 && !r4.w2, 'the stand-in article cleaned again, and again, is the same to the letter (' + r4.len + ' letters, ' + r4.ids + ' anchors)');
  await open('#/read?wiki=Lantern&lang=en');
  await p.waitForFunction(() => /source of lighting/.test((document.querySelector('.reader article') || {}).textContent || ''), null, { timeout: 20000 });
  const r5 = await p.evaluate(() => {
    const art = document.querySelector('.reader article'), toc = [].slice.call(art.querySelectorAll('nav.toc a'));
    const cite = art.querySelector('a[href^="#w-cite_note"]');
    return { toc: toc.length, found: toc.filter(a => document.getElementById(a.getAttribute('data-anchor'))).length,
      cite: !!cite && !!document.getElementById(cite.getAttribute('href').slice(1)), w2: /w-w-/.test(art.innerHTML),
      script: art.querySelectorAll('script,style').length, pwned: !!window.__pwned };
  });
  ok(r5.toc >= 4 && r5.found === r5.toc, 'its contents find every heading (' + r5.found + ' of ' + r5.toc + ')');
  ok(r5.cite && !r5.w2, 'its note link finds its note, and no anchor has its "w-" twice');
  ok(r5.script === 0 && !r5.pwned, 'the stand-in\'s own script and style are not there, and did not run');

  ok(errs.length === 0, 'no error' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
