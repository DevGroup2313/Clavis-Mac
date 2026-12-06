/* Build 187: the sign-in's own AES-GCM (src/lock.js, jsGcm), which seals what Clavis writes while it is open, checked against an
   AES-256-GCM made elsewhere: Node's, from OpenSSL.            node tests/u_gcm187.js          (from the clavis folder)
   The functions are read from src/lock.js as they are written there (SBOX to jsGcm) and run on their own, with nothing of the page.
   1. Every seal is the very bytes OpenSSL makes (ciphertext and tag), for random keys, nonces, associated data and texts of every
      length around the block's edges, and for long ones.
   2. OpenSSL opens every seal; a seal with one bit changed (in the text, the tag, the nonce or the associated data) is refused.
   No vectors are typed in from memory: OpenSSL is the reference. Invented content only. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
let pass = 0, fail = 0;
const ok = (c, w) => { (c ? pass++ : fail++); console.log((c ? 'PASS ' : 'FAIL ') + w); };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'lock.js'), 'utf8');
const a = src.indexOf('var SBOX='), b = src.indexOf('return {seal:seal};}', a);
if (a < 0 || b < 0) { console.log('FAIL the sign-in\'s AES-GCM was not found in src/lock.js'); process.exit(1); }
const code = src.slice(a, b + 'return {seal:seal};}'.length) + '\n;this.jsGcm=jsGcm;';
const box = {}; vm.runInNewContext(code, box);
ok(typeof box.jsGcm === 'function', 'the sign-in\'s AES-GCM is read from src/lock.js as written (' + code.length + ' characters)');

function ref(key, iv, aad, pt) {
  const c = crypto.createCipheriv('aes-256-gcm', key, iv); c.setAAD(aad);
  return Buffer.concat([c.update(pt), c.final(), c.getAuthTag()]);
}
function opens(key, iv, aad, sealed) {
  try { const d = crypto.createDecipheriv('aes-256-gcm', key, iv); d.setAAD(aad); d.setAuthTag(sealed.subarray(sealed.length - 16));
    return Buffer.concat([d.update(sealed.subarray(0, sealed.length - 16)), d.final()]); } catch (e) { return null; }
}
const lens = [0, 1, 2, 15, 16, 17, 31, 32, 33, 47, 48, 63, 64, 65, 255, 256, 257, 1000, 4095, 4096, 4097, 65537];
const aadLens = [0, 1, 12, 15, 16, 17, 32, 33, 100];
let same = 0, tried = 0, opened = 0, refused = 0, flips = 0, first = '';
for (const n of lens) for (const m of aadLens) {
  for (let rep = 0; rep < 3; rep++) {
    const key = crypto.randomBytes(32), iv = crypto.randomBytes(12), aad = crypto.randomBytes(m), pt = crypto.randomBytes(n);
    const mine = Buffer.from(box.jsGcm(new Uint8Array(key)).seal(new Uint8Array(iv), new Uint8Array(aad), new Uint8Array(pt)));
    const theirs = ref(key, iv, aad, pt);
    tried++;
    if (mine.equals(theirs)) same++; else if (!first) first = 'text ' + n + ', associated ' + m + ': ' + mine.toString('hex').slice(0, 40) + ' / ' + theirs.toString('hex').slice(0, 40);
    const back = opens(key, iv, aad, mine);
    if (back && back.equals(pt)) opened++;
    // one bit changed, in turn: the text (when there is one), the tag, the nonce, the associated data (when there is some)
    const tries = [];
    if (n) { const x = Buffer.from(mine); x[crypto.randomInt(n)] ^= 1 << crypto.randomInt(8); tries.push([iv, aad, x]); }
    { const x = Buffer.from(mine); x[n + crypto.randomInt(16)] ^= 1 << crypto.randomInt(8); tries.push([iv, aad, x]); }
    { const v = Buffer.from(iv); v[crypto.randomInt(12)] ^= 1 << crypto.randomInt(8); tries.push([v, aad, mine]); }
    if (m) { const d = Buffer.from(aad); d[crypto.randomInt(m)] ^= 1 << crypto.randomInt(8); tries.push([iv, d, mine]); }
    for (const [v, d, x] of tries) { flips++; if (opens(key, v, d, x) === null) refused++; }
  }
}
ok(same === tried, 'every seal is the very bytes OpenSSL makes: ' + same + ' of ' + tried + ' (texts of ' + lens.join(', ') + ' bytes; associated data of ' + aadLens.join(', ') + ')' + (first ? '; first difference: ' + first : ''));
ok(opened === tried, 'OpenSSL opens every seal and gets the text back: ' + opened + ' of ' + tried);
ok(refused === flips, 'a seal with one bit changed is refused, in the text, the tag, the nonce or the associated data: ' + refused + ' of ' + flips);
// the same key used again and again (as the sign-in does while it is open), and a long text
{ const key = crypto.randomBytes(32), g = box.jsGcm(new Uint8Array(key)); let k = 0;
  for (let i = 0; i < 200; i++) { const iv = crypto.randomBytes(12), aad = crypto.randomBytes(i % 40), pt = crypto.randomBytes(i * 7);
    if (Buffer.from(g.seal(new Uint8Array(iv), new Uint8Array(aad), new Uint8Array(pt))).equals(ref(key, iv, aad, pt))) k++; }
  ok(k === 200, 'one key, two hundred seals in a row: ' + k + ' of 200 the same as OpenSSL\'s');
  const iv = crypto.randomBytes(12), pt = crypto.randomBytes(3 * 1024 * 1024 + 5);
  ok(Buffer.from(g.seal(new Uint8Array(iv), new Uint8Array(0), new Uint8Array(pt))).equals(ref(key, iv, Buffer.alloc(0), pt)), 'a text of three megabytes and five bytes: the same as OpenSSL\'s'); }
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
