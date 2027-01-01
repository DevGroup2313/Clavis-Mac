/* CLAVIS · AUTOCORRECT (build 184)
   Her words (29 November 2026): "I want Clavis to have autocorrect and have both US and UK spelling as well as French and Haitian Creole to
   start. I want Spanish to be added on later and for the app to also be translated to Spanish as well and then Italian and Portuguese. I want
   to cover all of the Latin based languages later on. I want Clavis to be multilingual."
   All of it is worked out here, on this device, by plain rules over lists made by people: no word she writes leaves the device, and nothing
   is guessed by a model. tools/make_ac.py makes the lists and names their sources and licences.
   - English: SCOWL (vendor/scowl-words.txt, which also says how common each word is), its British and American spellings paired
     (vendor/ac-en.txt), the short forms written without their apostrophe (dont, isnt), and everyday misspellings from Wikipedia's list
     (vendor/ac-en-fix.txt). French: Grammalecte's 476,035 forms with how often each is written (vendor/ac-fr.txt). Kreyòl: Wiktionary's
     words, Clavis's own Kreyòl and a short list by hand, with the words the Kreyòl Wikipedia writes often kept as words never to change
     (vendor/ac-ht.txt).
   - When a word is ended (a space, a comma, a closing mark, a new line in a text box; a full stop or a colon waits for the space after it,
     so an address or 3.5 is never touched), it is looked up in the lists of the languages she writes in. A word any of them knows is never
     changed; nor is a name (a capital inside a sentence), a word in capitals or with a capital inside it, a word with a figure, a piece of
     an address or an e-mail, a word joined by a hyphen in English, one of Clavis's own words, or a word she has kept.
   - English follows the spelling she chose: British (colour, organise), American (color, organize), or as she types it (neither is ever
     changed into the other, and a word put right is written in the spelling her sentence already uses).
   - Otherwise the words one slip away (a letter missed, doubled, swapped with the next, a key's neighbour, an accent) are weighed by how
     near and how common they are, and the word is changed only when one of them is clearly meant. The language is read from the words
     around it; when it is unclear, nothing is changed. Kreyòl has only its accents put back (lekol, lekòl), never one she typed taken away.
   - Nothing is changed until every list she writes in is read.
   - A small note says what changed. Backspace at once, or Undo on the note, puts back what she typed (the caret where she was writing),
     and Clavis keeps that word from then on (Settings, Writing, Your words).
   Where: the notes, the reader's and the pages' writing boxes, Interpres, Vesta, the Sky's lines, and Tabula, Slides and Scriba on the Desk; never
   a password, an address, a code box or a box marked not to be checked; the search box only when she asks. */
(function(){
"use strict";
var LV=window.LV;if(!LV)return;
var T=LV.T,h=LV.h;
var AC=LV.ac={};

/* what each slip costs, and how sure a change must be (weighed on thousands of slips of each kind: see tests/t_autocorrect184.js) */
var P={swap:0.5,adj:0.75,extraAdj:0.75,dbl:0.55,acc:0.3,miss:1,other:1,first:1.25,margin:0.4,freq:0.8,shortCost:0.66,rare:0.3};
AC._P=P;

/* ---------- the lists, each read the first time it is wanted ---------- */
var L={en:null,fr:null,ht:null},LP={},VAR=null,FIX=null,EF=null;
function readVar(t){var v={uk2us:new Map(),us2uk:new Map(),ukOnly:new Set(),usOnly:new Set(),never:new Set(),ctr:new Map(),clear:new Map(),own:new Set()},sec="";
  t.split("\n").forEach(function(line){if(!line)return;
    if(line.charAt(0)==="#"){sec=/uk>us/.test(line)?"u2":/us>uk/.test(line)?"s2":/uk only/.test(line)?"uo":/us only/.test(line)?"so":/never offered/.test(line)?"nv":
        /clearly English/.test(line)?"cc":/short forms/.test(line)?"ct":/^# own/.test(line)?"ow":"";return;}
    if(sec==="u2"||sec==="s2"||sec==="ct"||sec==="cc"){var i=line.indexOf(" ");if(i>0)({u2:v.uk2us,s2:v.us2uk,ct:v.ctr,cc:v.clear})[sec].set(line.slice(0,i),line.slice(i+1));return;}
    if(sec)line.split(" ").forEach(function(w){if(w)({uo:v.ukOnly,so:v.usOnly,nv:v.never,ow:v.own})[sec].add(w.toLowerCase());});});
  return v;}
function readFix(t){var m=new Map();t.split("\n").forEach(function(line){if(!line||line.charAt(0)==="#")return;var i=line.indexOf(" ");if(i>0)m.set(line.slice(0,i),line.slice(i+1));});return m;}
/* English: how often the commonest words are written (a band and its words on each line) */
function readFreq(t){var m=new Map();t.split("\n").forEach(function(line){if(!line||line.charAt(0)==="#")return;var p=line.split(" "),b=+p[0];for(var i=1;i<p.length;i++)if(p[i])m.set(p[i],b);});return m;}
/* French: every form in order, 32 to a line, each after the part it shares with the one before and ending with how often it is written;
   kept as it comes, and searched line by line (no table of half a million words in memory) */
function readFr(t){var lines=[],heads=[];
  t.split("\n").forEach(function(line){if(!line||line.charAt(0)==="#")return;var j=line.indexOf(" ");lines.push(line);heads.push(line.slice(1,(j<0?line.length:j)-1));});
  return {lines:lines,heads:heads};}
function frBand(w){var F=L.fr;if(!F||!w)return -1;var H=F.heads,lo=0,hi=H.length-1;if(!H.length||w<H[0])return -1;
  while(lo<hi){var mid=(lo+hi+1)>>1;if(H[mid]<=w)lo=mid;else hi=mid-1;}
  var line=F.lines[lo],i=0,n=line.length,prev="";
  while(i<n){var j=line.indexOf(" ",i);if(j<0)j=n;var x=prev.slice(0,line.charCodeAt(i)-48)+line.slice(i+1,j-1);
    if(x===w)return line.charCodeAt(j-1)-65;if(x>w)return -1;prev=x;i=j+1;}
  return -1;}
function readHt(t){var ok=new Set(),aim=new Set(),seen=new Set();
  t.split("\n").forEach(function(line){if(!line||line.charAt(0)==="#")return;var kind=line.charAt(0);
    line.slice(2).split(" ").forEach(function(w){if(!w)return;var k=w.toLowerCase();if(kind==="s"){seen.add(k);return;}ok.add(k);if(kind!=="c")aim.add(k);});});
  return {ok:ok,aim:aim,seen:seen};}
function load(lang){if(L[lang])return Promise.resolve(L[lang]);if(LP[lang])return LP[lang];
  var p=lang==="en"?Promise.all([LV.answers.loadWords(),LV.res("ac-en.txt"),LV.res("ac-en-fix.txt"),LV.res("ac-en-freq.txt")]).then(function(r){VAR=readVar(r[1]);FIX=readFix(r[2]);EF=readFreq(r[3]);return r[0];})
    :lang==="fr"?LV.res("ac-fr.txt").then(readFr):LV.res("ac-ht.txt").then(readHt);
  LP[lang]=p.then(function(x){L[lang]=x;return x;}).catch(function(e){delete LP[lang];throw e;});return LP[lang];}
AC.load=function(langs){return Promise.all((langs||langsOn()).map(load));};
AC.ready=function(lang){return !!L[lang]&&(lang!=="en"||(!!VAR&&!!FIX&&!!EF));};

/* ---------- her choices ---------- */
var LANGS=["en","fr","ht"];
function langsOn(){var a=LV.S.acLangs;a=Array.isArray(a)?a.filter(function(l){return LANGS.indexOf(l)>=0;}):LANGS.slice();return a.length?a:["en"];}
function spelling(){var s=LV.S.acEn;return s==="us"||s==="uk"||s==="any"?s:"uk";}
/* build 216: English (UK) and English (US) in the language list. Choosing English (US) moves autocorrect's English from British to American,
   so what she types the American way (color) is never changed into the British way (colour); going back from English (US) to English (UK)
   moves it back. "As I type it" is never changed, and Display still lets her choose any of the three. */
var lastCode=LV.code();
LV.on("settings",function(k){if(k!=="lang")return;var c=LV.code(),was=lastCode;lastCode=c;var s=LV.S.acEn;
  if(c==="en-US"&&s==="uk")LV.set("acEn","us");else if(c==="en"&&was==="en-US"&&s==="us")LV.set("acEn","uk");});
function kept(){var a=LV.S.acWords;return Array.isArray(a)?a:[];}
function isKept(w){var k=w.toLowerCase();return kept().some(function(x){return String(x).toLowerCase()===k;});}
AC.langs=langsOn;
AC.keep=function(w){w=String(w||"").trim();if(!w||w.length>48||/\s/.test(w)||isKept(w))return false;var a=kept().slice();a.push(w);if(a.length>2000)a=a.slice(-2000);LV.set("acWords",a);return true;};
AC.forget=function(w){var k=String(w||"").toLowerCase();LV.set("acWords",kept().filter(function(x){return String(x).toLowerCase()!==k;}));};

/* ---------- is a word known? ---------- */
function en1(w){return w.replace(/[‘’ʼ`]/g,"'");}
function fr1(w){return w.replace(/['‘ʼ`]/g,"’");}
function knownEn(w){var m=L.en;if(!m)return false;var k=en1(w).toLowerCase();if(m.has(k))return true;var b=k.replace(/'s$/,"");return b!==k&&m.has(b);}
function knownFr(w){if(!L.fr)return false;var k=fr1(w),lo=k.toLowerCase();if(frBand(k)>=0||frBand(lo)>=0)return true;
  var i=lo.indexOf("’");if(i>0&&i<lo.length-1&&frBand(lo.slice(0,i+1))>=0&&knownFr(lo.slice(i+1)))return true;
  if(lo.indexOf("-")>0)return lo.split("-").every(function(p){return !p||frBand(p)>=0;});
  return false;}
function knownHt(w){return !!L.ht&&L.ht.ok.has(w.toLowerCase().replace(/[‘’ʼ`']/g,""));}
var KNOWN={en:knownEn,fr:knownFr,ht:knownHt};
AC.known=function(w,lang){return KNOWN[lang]?KNOWN[lang](w):false;};

/* ---------- which language is she writing in here? ---------- */
var WORDS=/[\p{L}\p{M}][\p{L}\p{M}'’-]*/gu;
function langOf(text,on){var sc={},n=0,kn={};on.forEach(function(l){sc[l]=0;kn[l]=0;});
  (String(text||"").slice(-600).match(WORDS)||[]).slice(-40).forEach(function(w){if(w.length<2)return;n++;
    var k=on.filter(function(l){return AC.ready(l)&&KNOWN[l](w);});if(!k.length)return;k.forEach(function(l){sc[l]+=1/k.length;kn[l]++;});});
  var app=LV.lang();if(sc[app]!=null)sc[app]+=0.75;
  var order=on.slice().sort(function(a,b){return sc[b]-sc[a];}),best=order[0],second=order[1];
  /* build 224: Clavis in Spanish, Portuguese, Italian, Dutch or German, whose words autocorrect does not hold: nothing is changed unless four
     words in five before this one are words of one language it does hold */
  if(LV.five()&&(n<3||sc[best]<1.5||kn[best]<0.8*n))return {lang:null,thin:false};
  if(sc[best]<1.5)return {lang:on.indexOf(app)>=0?app:on[0],thin:true};
  if(second&&sc[second]>=2&&sc[second]>=0.8*sc[best])return {lang:null,thin:false};
  return {lang:best,thin:false};}
AC.langOf=function(text){return langOf(text,langsOn()).lang;};

/* ---------- the words one slip away, each with what the slip costs ---------- */
var ALPHA={en:"abcdefghijklmnopqrstuvwxyz'",fr:"abcdefghijklmnopqrstuvwxyzàâäçéèêëîïôöùûüÿœæ’-",ht:"abcdefghijklmnopqrstuvwxyzèòà"};
var ACC={fr:{a:"àâä",c:"ç",e:"éèêë",i:"îï",o:"ôö",u:"ùûü",y:"ÿ"},ht:{a:"à",e:"è",o:"ò"},en:{}};
var BASE={"ò":"o"};Object.keys(ACC.fr).forEach(function(b){ACC.fr[b].split("").forEach(function(c){BASE[c]=b;});});
function base(c){return BASE[c]||c;}
var POS=(function(){var p={},rows=["qwertyuiop","asdfghjkl","zxcvbnm"],off=[0,.3,.8];rows.forEach(function(r,i){r.split("").forEach(function(c,j){p[c]=[i,j+off[i]];});});return p;})();
function near(a,b){if(!a||!b)return false;var p=POS[base(a)],q=POS[base(b)];return !!p&&!!q&&a!==b&&Math.abs(p[0]-q[0])<=1&&Math.abs(p[1]-q[1])<=1.1;}
function edits(w,lang){var out=new Map(),A=ALPHA[lang];
  function add(x,c,i){if(x===w||!x)return;if(i===0)c*=P.first;var o=out.get(x);if(o==null||c<o)out.set(x,c);}
  for(var i=0;i<=w.length;i++){var ch=w.charAt(i),prev=w.charAt(i-1),next=w.charAt(i+1);
    if(i<w.length){
      /* a letter too many: doubled, or a key beside its neighbour caught too */
      add(w.slice(0,i)+w.slice(i+1),(prev===ch||next===ch)?P.dbl:(near(ch,prev)||near(ch,next))?P.extraAdj:P.other,i);
      if(i<w.length-1&&ch!==next)add(w.slice(0,i)+next+ch+w.slice(i+2),P.swap,i);
      for(var j=0;j<A.length;j++){var c=A.charAt(j);if(c===ch)continue;var same=base(c)===base(ch);
        add(w.slice(0,i)+c+w.slice(i+1),same?P.acc:near(c,ch)?P.adj:P.other,same?-1:i);}}
    /* a letter missed */
    for(var k=0;k<A.length;k++){var d=A.charAt(k);
      add(w.slice(0,i)+d+w.slice(i),d==="'"||d==="’"?0.4:(d===prev||d===ch)?P.dbl:P.miss,i);}}
  return out;}
/* the word with accents put on its letters (évènement, déjà, lekòl): a third of a slip for each letter changed. In Kreyòl only an accent
   missing is put back; one she typed is never taken away or changed. */
function accents(w,lang){var acc=ACC[lang]||{},addOnly=lang==="ht",combos=1,i,opts=[];
  for(i=0;i<w.length;i++){var ch=w.charAt(i),b=base(ch),o=acc[b]&&(!addOnly||ch===b)?[b].concat(acc[b].split("")):[ch];opts.push(o);combos*=o.length;}
  if(combos<=1||combos>4096)return new Map();
  var res=[["",0]];for(i=0;i<w.length;i++){var c0=w.charAt(i),nx=[];
    res.forEach(function(r){opts[i].forEach(function(o){nx.push([r[0]+o,r[1]+(o===c0?0:1)]);});});res=nx;}
  var out=new Map();res.forEach(function(r){if(r[0]!==w&&r[1])out.set(r[0],P.acc*r[1]);});return out;}

/* how common a word is, from 0 to 1, or -1 when it is not one to change a word into */
function commonness(lang,x){
  if(lang==="en"){var lv=L.en.get(x);if(lv==null||lv>70||VAR.never.has(x))return -1;var sp=spelling();
    if(sp==="us"&&(VAR.ukOnly.has(x)||VAR.uk2us.has(x)))return -1;if(sp==="uk"&&(VAR.usOnly.has(x)||VAR.us2uk.has(x)))return -1;
    /* Wiktionary's counts for the commonest words; SCOWL's level for the others (and for words the old books seldom wrote) */
    var pg=EF.get(x),sc=lv<=10?0.5:lv<=20?0.45:lv<=35?0.4:lv<=50?0.3:0.15;
    return pg==null?sc:Math.max(pg/31,sc);}
  if(lang==="fr"){var b=frBand(x);return b<8?-1:b/36;}
  if(lang==="ht")return L.ht.aim.has(x)?0.5:-1;
  return -1;}

/* the word meant, or null when none is clearly meant */
function best(w,lang,accOnly){var cands=lang==="ht"||accOnly?new Map():edits(w,lang);
  if(lang!=="en")accents(w,lang).forEach(function(c,x){var o=cands.get(x);if(o==null||c<o)cands.set(x,c);});
  var top=null,next=null;
  cands.forEach(function(cost,x){var f=commonness(lang,x);if(f<0)return;var s=cost-P.freq*f,o={x:x,s:s,c:cost,f:f};
    if(!top||s<top.s){next=top;top=o;}else if(!next||s<next.s)next=o;});
  if(!top||top.c>1)return null;
  if(next&&next.s-top.s<P.margin)return null;
  if(w.length<=3&&top.c>P.shortCost)return null;
  if(lang==="en"&&top.c>0.6&&top.f<P.rare)return null;
  return top.x;}

/* ---------- a word, judged ---------- */
var FIX_EN={i:"I",im:"I'm"};
function caseLike(src,x){if(src===src.toLowerCase())return x;if(src.charAt(0)===src.charAt(0).toUpperCase()&&src.slice(1)===src.slice(1).toLowerCase())return x.charAt(0).toUpperCase()+x.slice(1);return null;}
/* the spelling to write a word in: the one she chose; or, as she types it, the one her writing here already uses (colour or color), if it
   says */
function spellHere(before){var sp=spelling();if(sp!=="any")return sp;var uk=0,us=0;
  (String(before||"").slice(-600).match(WORDS)||[]).forEach(function(x){x=en1(x).toLowerCase();
    if(VAR.uk2us.has(x)||VAR.ukOnly.has(x))uk++;else if(VAR.us2uk.has(x)||VAR.usOnly.has(x))us++;});
  return uk>us?"uk":us>uk?"us":"any";}
/* a word in that spelling (a word of Wikipedia's list may be written the American way) */
function spellAs(x,sp){if(sp==="any")return x;var m=sp==="us"?VAR.uk2us:VAR.us2uk;
  return x.split(" ").map(function(p){var t=m.get(p.toLowerCase());return t?(caseLike(p,t)||p):p;}).join(" ");}
/* a word that stays as she typed it: one her languages know, one of Clavis's own, one she kept; in Kreyòl writing (or when the language is
   not yet clear), one the Kreyòl Wikipedia writes often */
function stays(w,ctx,on){var lo=w.toLowerCase();
  for(var i=0;i<on.length;i++)if(AC.ready(on[i])&&KNOWN[on[i]](w))return true;
  if(L.ht&&on.indexOf("ht")>=0&&(ctx.thin||ctx.lang==="ht")&&L.ht.seen.has(lo.replace(/[‘’ʼ`']/g,"")))return true;
  return false;}
/* a word common in another of her languages (the, le) is never given accents: an English or French phrase inside other writing stays */
function commonElsewhere(lw,lang){if(lang!=="en"&&EF){var pg=EF.get(lw);if(pg!=null&&pg>=18)return true;}
  return lang!=="fr"&&!!L.fr&&frBand(lw)>=26;}
/* what to write for the word `w` typed after `before` (the text before it), or null to leave it as it is */
AC.judge=function(w,before,o){o=o||{};var on=o.langs||langsOn(),also=o.also||[];
  if(!w||w.length>40)return null;
  for(var r=0;r<on.length;r++)if(!AC.ready(on[r]))return null;             /* nothing is changed until every list she writes in is read */
  if(/[\d_@#/\\]/.test(w))return null;
  var lo=w.toLowerCase(),cap=w!==lo;
  if(cap){if(w.length>1&&w.slice(1)!==w.slice(1).toLowerCase())return null;   /* capitals inside: an acronym, a brand, a name */
    var pb=String(before||"").replace(/[\s"“«‘'(\[]+$/,"");if(pb&&!/[.!?…:\n]$/.test(pb))return null;}   /* a capital inside a sentence: a name */
  if(isKept(w)||(VAR&&VAR.own.has(lo)))return null;
  var ctx=langOf(before,on);if(!ctx.lang)return null;var lang=ctx.lang;
  var lw=lang==="en"?en1(lo):lang==="fr"?fr1(lo):lo;
  if(lang==="en"){
    if(FIX_EN[lw]){var fx=FIX_EN[lw];return w===fx?null:fx;}
    var sp=spelling();
    if(sp!=="any"){var map=sp==="us"?VAR.uk2us:VAR.us2uk,other=sp==="us"?VAR.ukOnly:VAR.usOnly,pair=map.get(lw);
      if(pair){var t=caseLike(w,pair);return t&&t!==w?t:null;}
      if(other.has(lw))return null;}
    /* a short form without its apostrophe that is a French or Kreyòl word too (dont): only in writing that is clearly English */
    if(VAR.clear.has(lw)&&!ctx.thin){var cf=caseLike(w,VAR.clear.get(lw));return cf&&cf!==w?quoteLike(cf,before):null;}}
  if(stays(w,ctx,on.concat(also))){
    /* in writing that is clearly French or Kreyòl, a word another of her languages holds still has its accents put back when it is
       plainly this language's word without them (deja, déjà; cafe, café; fe, fè), and nothing else is changed */
    if(lang==="en"||ctx.thin||KNOWN[lang](w)||(lang==="ht"&&L.ht.seen.has(lw))||/['’-]/.test(lw)||commonElsewhere(lw,lang))return null;
    var ab=best(lw,lang,true);if(!ab||(lang==="fr"&&frBand(ab)<22))return null;var ao=caseLike(w,ab);return ao&&ao!==w?ao:null;}
  if(lang==="en"){
    if(lw.indexOf("-")>=0)return null;
    var meant=VAR.ctr.get(lw)||FIX.get(lw);
    if(meant){var mf=caseLike(w,spellAs(meant,spellHere(before)));return mf&&mf!==w?quoteLike(mf,before):null;}}
  if(lw.length<(lang==="ht"?2:3))return null;
  /* French: after an elision (l’, d’, qu’), only the word after it */
  if(lang==="fr"){var ap=lw.indexOf("’");
    if(ap>0&&ap<lw.length-1){if(frBand(lw.slice(0,ap+1))<0)return null;var fixed=AC.judge(w.slice(ap+1),String(before||"")+" "+w.slice(0,ap+1),{langs:["fr"],also:on.filter(function(l){return l!=="fr";})});
      return fixed?w.slice(0,ap+1)+fixed:null;}
    if(lw.indexOf("-")>=0)return null;}
  if(lang!=="en"&&/['’-]/.test(lw.slice(1,-1)))return null;
  var b=best(lw,lang);if(!b)return null;
  if(lang==="en")b=spellAs(b,spellHere(before));
  var out=caseLike(w,b);if(!out||out===w)return null;
  if(lang==="en"&&/^i'/.test(out))out="I"+out.slice(1);
  return quoteLike(out,before);};
/* an apostrophe put in is written as she writes hers: straight (') or curly (’), as in the text before it */
function quoteLike(x,before){var b=String(before||""),s=b.lastIndexOf("'"),c=b.lastIndexOf("’");
  if(s<0&&c<0)return x;return s>c?x.replace(/’/g,"'"):x.replace(/'/g,"’");}

/* ---------- the text boxes ---------- */
var TRIG=/^[\s,;!?)\]}"”»…]$/;      /* a word ends here; a full stop or a colon waits for the space after it */
var CLOSE=/[.,;:!?)\]}"”»…]/;
var WCH=/[\p{L}\p{M}'’-]/u;
var BLOCK=/^(DIV|P|LI|H[1-6]|BLOCKQUOTE|PRE|TD|TH|SECTION|ARTICLE|BODY)$/;
function frameOf(doc){if(doc===document)return null;var f=null;[].forEach.call(document.querySelectorAll("iframe"),function(x){try{if(x.contentDocument===doc)f=x;}catch(e){}});return f;}
function isSearch(el){return el.tagName==="INPUT"&&(el.type==="search"||el.name==="q"||el.id==="q");}
function eligible(el){if(!el||!LV.S.ac)return false;
  if(el.closest&&el.closest("[data-ac='off'],[contenteditable='false']"))return false;
  if(el.getAttribute&&(el.getAttribute("spellcheck")==="false"||/off/i.test(el.getAttribute("autocorrect")||"")))return false;
  var tag=el.tagName;
  if(tag==="TEXTAREA")return !el.readOnly&&!el.disabled;
  if(tag==="INPUT"){var ty=(el.type||"text").toLowerCase();if(ty!=="text"&&ty!=="search")return false;if(el.readOnly||el.disabled)return false;
    if(isSearch(el)&&!LV.S.acSearch)return false;return el.getAttribute("spellcheck")==="true";}
  return !!el.isContentEditable;}
AC.eligible=eligible;

var last=null,busy=false;
function caretText(el){var doc=el.ownerDocument;
  if(el.tagName==="TEXTAREA"||el.tagName==="INPUT"){if(el.selectionStart!==el.selectionEnd)return null;return {text:el.value,at:el.selectionStart};}
  var sel=doc.getSelection();if(!sel||!sel.isCollapsed||!sel.focusNode||sel.focusNode.nodeType!==3)return null;
  return {node:sel.focusNode,text:sel.focusNode.nodeValue,at:sel.focusOffset};}
function blockOf(n){var e=n.parentElement;while(e&&!BLOCK.test(e.tagName))e=e.parentElement;return e;}
/* the text before the word (its last 600 letters are enough to tell the language; a new paragraph reads as a new line) */
function beforeText(el,ct,start){if(!ct.node)return ct.text.slice(Math.max(0,start-600),start);
  var out=ct.text.slice(0,start),doc=el.ownerDocument,tw=doc.createTreeWalker(el,4),n,cur=ct.node,b=blockOf(cur);
  tw.currentNode=cur;
  while(out.length<600&&(n=tw.previousNode())){var nb=blockOf(n);out=n.nodeValue+(nb!==b?"\n":"")+out;b=nb;}
  return out.slice(-600);}
/* the word just ended: where it starts and ends in its text, and what it is */
function wordBefore(ct,bl){var t=ct.text,end=ct.at-bl;
  while(end>0&&CLOSE.test(t.charAt(end-1)))end--;
  var start=end;while(start>0&&WCH.test(t.charAt(start-1)))start--;
  while(start<end&&/['’-]/.test(t.charAt(start)))start++;
  var e2=end;while(e2>start&&/['’-]/.test(t.charAt(e2-1)))e2--;
  if(e2<=start)return null;
  /* a piece of an address, an e-mail, a path or a number */
  var ls=start;while(ls>0&&!/\s/.test(t.charAt(ls-1)))ls--;if(/[@/\\.:#_\d=&?+]/.test(t.slice(ls,start)))return null;
  return {start:start,end:e2,word:t.slice(start,e2)};}

/* write `text` in place of [start, end) and set the caret at `caret` (counted in the text as it is after the change) */
function put(el,ct,start,end,text,caret){var doc=el.ownerDocument;busy=true;
  try{if(ct.node){var sel=doc.getSelection(),r=doc.createRange();r.setStart(ct.node,start);r.setEnd(ct.node,end);sel.removeAllRanges();sel.addRange(r);
      var ok=false;try{ok=doc.execCommand("insertText",false,text);}catch(e){}
      if(!ok){r.deleteContents();var tn=doc.createTextNode(text);r.insertNode(tn);el.dispatchEvent(new Event("input",{bubbles:true}));
        var r2=doc.createRange();r2.setStartAfter(tn);r2.collapse(true);sel.removeAllRanges();sel.addRange(r2);}
      var s2=doc.getSelection(),n=s2.focusNode;if(n&&n.nodeType===3){var o=Math.max(0,Math.min(n.nodeValue.length,s2.focusOffset+caret-(start+text.length)));s2.collapse(n,o);}}
    else{el.setSelectionRange(start,end);var ok2=false;try{ok2=doc.execCommand("insertText",false,text);}catch(e){}
      if(!ok2||el.value.slice(start,start+text.length)!==text){el.setRangeText(text,start,end,"end");el.dispatchEvent(new Event("input",{bubbles:true}));}
      var c=Math.max(0,Math.min(el.value.length,caret));el.setSelectionRange(c,c);}}
  finally{busy=false;}}

function onInput(e){if(busy||e.isComposing)return;var el=e.target;
  if(el&&el.nodeType===3)el=el.parentElement;
  var host=el&&(el.isContentEditable?(el.closest&&el.closest("[contenteditable='true'],[contenteditable=''],[contenteditable='plaintext-only']"))||el:el);
  if(!host||!eligible(host))return;
  var it=e.inputType||"";
  if(it==="deleteContentBackward"){undoByKey(host);return;}
  var bl=0;
  if(it==="insertText"&&e.data&&e.data.length===1&&TRIG.test(e.data))bl=1;
  else if(it==="insertLineBreak"&&host.tagName==="TEXTAREA")bl=1;
  else{if(it.indexOf("insert")===0)last=null;return;}
  last=null;
  var need=langsOn().filter(function(l){return !AC.ready(l);});
  if(need.length){AC.load(need).catch(function(){});return;}
  var ct=caretText(host);if(!ct)return;
  var wb=wordBefore(ct,bl);if(!wb)return;
  var fix=AC.judge(wb.word,beforeText(host,ct,wb.start));
  if(!fix)return;
  var tail=ct.at-wb.end;
  put(host,ct,wb.start,wb.end,fix,wb.start+fix.length+tail);
  last={el:host,start:wb.start,was:wb.word,now:fix,tail:tail,at:Date.now(),node:ct.node||null};
  note(host,last);}

/* Backspace at once after a change (it takes away the space or mark just typed) puts back what she typed, and keeps the word */
function undoByKey(el){var c=last;last=null;if(!c||c.el!==el||Date.now()-c.at>8000)return;
  var ct=caretText(el);if(!ct)return;
  if(ct.at!==c.start+c.now.length+c.tail-1||(c.node&&ct.node!==c.node))return;
  if(ct.text.slice(c.start,c.start+c.now.length)!==c.now)return;
  put(el,ct,c.start,c.start+c.now.length,c.was,c.start+c.was.length+c.tail-1);
  AC.keep(c.was);note(el,c,true);}
/* Undo on the note: what she typed comes back, and the caret goes back where she was writing */
function undoByNote(c){var el=c.el;if(!el||!el.isConnected)return;var doc=el.ownerDocument,ct,caret=null,end=c.start+c.now.length;
  if(el.tagName==="TEXTAREA"||el.tagName==="INPUT"){if(el.value.slice(c.start,end)!==c.now)return;
    if(doc.activeElement===el&&el.selectionStart===el.selectionEnd)caret=el.selectionStart;
    ct={text:el.value,at:end};}
  else{var n=c.node;if(!n||!n.isConnected||n.nodeValue.slice(c.start,end)!==c.now)return;
    var sel=doc.getSelection();if(sel&&sel.isCollapsed&&sel.focusNode===n)caret=sel.focusOffset;
    ct={node:n,text:n.nodeValue,at:end};}
  var to=caret==null?c.start+c.was.length+c.tail:caret>=end?caret+c.was.length-c.now.length:caret<=c.start?caret:c.start+c.was.length;
  if(el.focus)el.focus();
  put(el,ct,c.start,end,c.was,to);
  AC.keep(c.was);if(last===c)last=null;note(el,c,true);}

/* ---------- the small note: what changed, and the way back ---------- */
var noteT=0;
function where(el,c){var doc=el.ownerDocument,r;
  try{if(c.node){var rg=doc.createRange();rg.setStart(c.node,Math.min(c.start,c.node.nodeValue.length));rg.setEnd(c.node,Math.min(c.start+c.now.length,c.node.nodeValue.length));r=rg.getBoundingClientRect();}
    else r=caretBox(el,c.start);}catch(e){r=null;}
  if(!r||(!r.width&&!r.height&&!r.left&&!r.top))r=el.getBoundingClientRect();
  var f=frameOf(doc);if(f){var fr=f.getBoundingClientRect();return {left:r.left+fr.left,top:r.top+fr.top,bottom:r.bottom+fr.top};}
  return {left:r.left,top:r.top,bottom:r.bottom};}
/* where a letter of a text box stands on the screen (a hidden copy of the box, laid out alike) */
function caretBox(el,pos){var doc=el.ownerDocument,cs=getComputedStyle(el),m=doc.createElement("div"),r=el.getBoundingClientRect();
  ["boxSizing","width","borderTopWidth","borderRightWidth","borderBottomWidth","borderLeftWidth","paddingTop","paddingRight","paddingBottom","paddingLeft",
   "fontStyle","fontVariant","fontWeight","fontStretch","fontSize","lineHeight","fontFamily","textAlign","textTransform","textIndent","letterSpacing","wordSpacing","tabSize"].forEach(function(p){m.style[p]=cs[p];});
  m.style.position="fixed";m.style.visibility="hidden";m.style.left="0";m.style.top="0";m.style.overflow="hidden";m.style.height="auto";
  m.style.whiteSpace=el.tagName==="TEXTAREA"?"pre-wrap":"pre";m.style.overflowWrap="break-word";
  m.textContent=el.value.slice(0,pos);var s=doc.createElement("span");s.textContent=el.value.slice(pos)||".";m.appendChild(s);doc.body.appendChild(m);
  var x=r.left+s.offsetLeft-el.scrollLeft,y=r.top+s.offsetTop-el.scrollTop,lh=s.offsetHeight||parseFloat(cs.fontSize)*1.3;m.remove();
  return {left:x,top:y,bottom:y+lh,width:1,height:lh};}
function note(el,c,undone){var n=document.getElementById("cv-ac");
  if(!n){n=h("div",{id:"cv-ac",role:"status","aria-live":"polite"});document.body.appendChild(n);
    n.addEventListener("mousedown",function(e){e.preventDefault();});}
  n.textContent="";
  if(undone){n.appendChild(h("span.cv-ac-now",{text:LV.q(c.was)}));n.appendChild(h("span.cv-ac-say",{text:T(" kept as you typed it."," gardé tel que vous l’avez écrit."," kenbe jan ou te tape l la.")}));
    n.appendChild(h("button.key.tiny.cv-ac-key",{type:"button",text:T("Forget it","L’oublier","Bliye l"),on:{click:function(){AC.forget(c.was);hide();}}}));}
  else{n.appendChild(h("s.cv-ac-was",{text:c.was}));n.appendChild(h("span.cv-ac-to",{"aria-hidden":"true",text:"→"}));n.appendChild(h("b.cv-ac-now",{text:c.now}));
    n.appendChild(h("span.cv-sr",{text:T(" written for "," écrit à la place de "," ekri olye de ")+c.was+T(". Backspace puts it back.",". Retour arrière le remet.",". Bouton efase a remete l.")}));
    n.appendChild(h("button.key.tiny.cv-ac-key",{type:"button",text:T("Undo","Annuler","Anile"),on:{click:function(){undoByNote(c);}}}));}
  var p=where(el,c),vw=window.innerWidth,vh=window.innerHeight;
  n.classList.add("show");n.style.left="0px";n.style.top="0px";
  var w=n.offsetWidth,hh=n.offsetHeight,x=Math.max(8,Math.min(vw-w-8,p.left-6)),y=p.bottom+8;if(y+hh>vh-8)y=Math.max(8,p.top-hh-8);
  n.style.left=Math.round(x)+"px";n.style.top=Math.round(y)+"px";
  clearTimeout(noteT);noteT=setTimeout(hide,undone?3200:4200);}
function hide(){var n=document.getElementById("cv-ac");if(n)n.classList.remove("show");clearTimeout(noteT);}
AC.hide=hide;

/* ---------- listening: this page, and the Desk's writing apps (their frames share this page's origin) ---------- */
var tied=typeof WeakSet==="function"?new WeakSet():null;
AC.attach=function(doc){if(!doc||(tied&&tied.has(doc)))return;if(tied)tied.add(doc);
  doc.addEventListener("input",onInput,true);
  doc.addEventListener("focusin",function(e){if(LV.S.ac&&eligible(e.target))AC.load().catch(function(){});},true);
  doc.addEventListener("keydown",function(e){if(e.key==="Escape")hide();},true);
  doc.addEventListener("focusout",function(){setTimeout(function(){var a=doc.activeElement;if(!a||a===doc.body)hide();},0);},true);};
AC.attach(document);
LV.on("settings",function(k){if(k==="ac"&&!LV.S.ac)hide();if(k==="acLangs"||k==="ac")last=null;});

/* "Did you mean" in French and Kreyòl (src/answers.js asks this when the search is not in English); her other languages' words stay */
AC.line=function(q,lang){var on=langsOn();return AC.load(on.indexOf(lang)<0?on.concat([lang]):on).then(function(){var changed=false,out=String(q||"").split(/(\s+)/).map(function(tok){
    if(/^\s+$/.test(tok)||!tok||tok.length<3||/[\d"“”:@#/]/.test(tok))return tok;
    var fix=AC.judge(tok,"",{langs:[lang],also:on.filter(function(l){return l!==lang;})});if(fix&&fix!==tok){changed=true;return fix;}return tok;}).join("");
  return changed?out:null;});};
})();
