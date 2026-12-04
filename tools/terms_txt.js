/* Clavis's TERMS.txt and PRIVACY.txt (build 178), made from the very words the app shows (src/terms.js, in English), in the form of
   Ingenium's own TERMS.txt and PRIVACY.txt: the app's name, the title, the version and its maker, a rule, then each section under its
   number in capitals, wrapped at 76 characters. tools/make_apps.py runs it and puts both files beside LICENCE.txt in every app.
     node tools/terms_txt.js            (writes TERMS.txt and PRIVACY.txt at the repository's root)
     node tools/terms_txt.js --check    (only says whether they are up to date) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const core = fs.readFileSync(path.join(ROOT, 'src', 'core.js'), 'utf8');
const AUTHOR = (core.match(/AUTHOR\s*[:=]\s*"([^"]+)"/) || [])[1];
if (!AUTHOR) { console.error('terms_txt: LV.AUTHOR was not found in src/core.js'); process.exit(1); }
const LV = { T: en => en, ED: null, AUTHOR };
const box = { window: { LV } };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src', 'terms.js'), 'utf8'), box, { filename: 'terms.js' });
if (typeof LV.termsText !== 'function') { console.error('terms_txt: src/terms.js gave no LV.termsText'); process.exit(1); }
const X = LV.termsText();
const W = 76, RULE = '='.repeat(W);
/* the placeholders, as Ingenium's files write theirs: the contact its maker adds, and the age the lawyer sets */
const fill = s => s.replace(/\{NAME\}/g, AUTHOR).replace(/\{CONTACT\}/g, 'the contact its maker adds').replace(/\{AGE\}/g, 'the age the lawyer sets');
function wrap(s, first, rest) {
  const words = s.split(/\s+/).filter(Boolean), out = []; let line = first, empty = true;
  for (const w of words) {
    if (empty) { line += w; empty = false; continue; }
    if ((line + ' ' + w).length > W) { out.push(line); line = rest + w; } else line += ' ' + w;
  }
  if (!empty) out.push(line);
  return out.join('\n');
}
function doc(title, sections) {
  const parts = ['CLAVIS', title, X.version + '. Made by ' + AUTHOR + '.', '', RULE];
  for (const [head, blocks] of sections) {
    parts.push('', fill(head).toUpperCase(), '');
    const paras = [];
    for (const b of blocks) {
      if (typeof b === 'string') paras.push(wrap(fill(b), '', ''));
      else paras.push(b.ul.map(x => wrap(fill(x), '- ', '    ')).join('\n'));
    }
    parts.push(paras.join('\n\n'));
  }
  return parts.join('\n') + '\n';
}
const files = { 'TERMS.txt': doc('TERMS OF USE', X.terms), 'PRIVACY.txt': doc('PRIVACY NOTICE', X.priv) };
const check = process.argv.includes('--check'); let stale = 0;
for (const [name, text] of Object.entries(files)) {
  const p = path.join(ROOT, name), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (old === text) { console.log(name + ' up to date (' + text.length + ' characters)'); continue; }
  if (check) { stale++; console.log(name + ' is out of date'); continue; }
  fs.writeFileSync(p, text); console.log(name + ' written (' + text.length + ' characters)');
}
const long = Object.entries(files).flatMap(([n, t]) => t.split('\n').filter(l => l.length > W).map(l => n + ': ' + l));
if (long.length) { console.error('terms_txt: lines over ' + W + ' characters:\n' + long.join('\n')); process.exit(1); }
process.exit(stale ? 1 : 0);
