/* CLAVIS · INTERPRES, THE TRANSLATOR (build 142).
   Her words (28 November 2026): "I also want a translator added into Clavis"; and Clavis's first words, hers: "I basically want my own
   alternative to Google without AI." So Interpres translates with no model of any kind: it generates nothing and guesses nothing. Every
   answer is one that people wrote, and each says where it comes from:
   - the dictionary: Wiktionary's translation tables, in its English and French editions (each sense of a word, with its gender), and the
     meanings its editors give a word of another language;
   - names and things: Wikidata's labels, the name each language gives a place, a person, a work or a thing;
   - sentences people wrote and people translated: Tatoeba, each translation joined to its sentence by hand and signed by its author;
   - translation memory: MyMemory's sentences translated by people (the machine translations it also holds are left out, every one);
   - a draft by rules: Apertium, whose dictionaries and grammar rules linguists write by hand, only for the languages it has rules for
     (through Spanish where it has no direct rules), and always called a draft;
   - word by word: each word of a sentence, one press each, looked up in the dictionary.
   What it finds is kept on this device (Clavis's own cache), so a translation looked up once comes back with no connection.
   In the search box: "translate house into French", "house in French", "how do you say house in French", "traduire maison en anglais",
   "maison en anglais", "tradui kay an angle", "kijan yo di kay an angle"; the answer stands at the head of the results, and Interpres
   opens with all of it. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h;
var UA={"Api-User-Agent":"Clavis/"+LV.VERSION+" (The Offline Project; offline search app)"};
var WEEK=7*864e5,enc=encodeURIComponent;
var REST="https://en.wiktionary.org/api/rest_v1/page/definition/";

/* ---------- the languages: their names in Clavis's own, and their codes at each source (Dutch: build 224) ---------- */
var L={en:{n:["English","anglais","angle"],t3:"eng",ap:"eng",w:"English"},
  fr:{n:["French","français","franse"],t3:"fra",ap:"fra",w:"French"},
  ht:{n:["Haitian Creole","créole haïtien","kreyòl ayisyen"],t3:"hat",w:"Haitian Creole"},
  es:{n:["Spanish","espagnol","panyòl"],t3:"spa",ap:"spa",w:"Spanish"},
  pt:{n:["Portuguese","portugais","pòtigè"],t3:"por",ap:"por",w:"Portuguese"},
  it:{n:["Italian","italien","italyen"],t3:"ita",ap:"ita",w:"Italian"},
  nl:{n:["Dutch","néerlandais","olandè"],t3:"nld",w:"Dutch"},
  de:{n:["German","allemand","alman"],t3:"deu",w:"German"},
  la:{n:["Latin","latin","laten"],t3:"lat",w:"Latin"}};
var ORDER=["en","fr","ht","es","pt","it","nl","de","la"];
function lname(c,cap){var n=L[c]&&L[c].n,s=n?T(n[0],n[1],n[2]):String(c||""),u=LV.lang();if(!cap&&n&&(u==="es"||u==="pt"||u==="it"))s=s.charAt(0).toLowerCase()+s.slice(1);return cap?s.charAt(0).toUpperCase()+s.slice(1):s;}
function other(to){var u=LV.lang();return u!==to?u:to==="en"?"fr":"en";}
/* the article French puts before a language's name: l’anglais, le français */
function frArt(c){return /^[aeiouéèh]/i.test(L[c]?L[c].n[1]:"")?"l’":"le ";}
/* the room's address follows what it shows, quietly: LV.go would draw the room again */
function setAddr(p){var qs=new URLSearchParams();for(var k in p||{})if(p[k])qs.set(k,p[k]);var a="#/interpres"+(qs.toString()?"?"+qs.toString():"");
  if(location.hash!==a)try{history.replaceState(history.state,"",a);}catch(e){}}

/* a string folded for matching (small letters, no accents), one letter for one letter, so a match in it marks the same place in the original */
function nfc(s){s=String(s==null?"":s);try{s=s.normalize("NFC");}catch(e){}return s.replace(/[‘’ʼ]/g,"'");}
function fold(s){s=nfc(s);var out="";for(var i=0;i<s.length;i++){var c=s.charAt(i),d=c;try{d=c.normalize("NFD").replace(/[̀-ͯ]/g,"");}catch(e){}
  d=d.toLowerCase();if(d.length!==1){d=c.toLowerCase();if(d.length!==1)d=c;}out+=d;}return out;}

/* ---------- the search box: "translate X into French", "X en anglais", "kijan yo di X an angle" ---------- */
var NAMES={en:["english","anglais","angle","ingles","inglese","englisch"],fr:["french","francais","franse","frances","francese","franzosisch"],
  ht:["haitian creole","haitian kreyol","haitian","creole haitien","creole","kreyol ayisyen","kreyol","ayisyen"],
  es:["spanish","espagnol","panyol","espanol","castellano","spagnolo","spanisch"],pt:["portuguese","portugais","potige","portugues","portoghese","portugiesisch"],
  it:["italian","italien","italyen","italiano","italienisch"],de:["german","allemand","alman","deutsch","aleman","tedesco","alemao"],la:["latin","laten","latino","latein","latim"],nl:[]};
/* build 224: and as Spanish, Portuguese, Italian, Dutch and German name them (src/i18n/ask5.js) */
if(LV.ask5)Object.keys(LV.ask5.LANGN).forEach(function(c){NAMES[c]=NAMES[c].concat(LV.ask5.LANGN[c]);});
var NM={};Object.keys(NAMES).forEach(function(c){NAMES[c].forEach(function(n){NM[n]=c;});});
var NX="("+Object.keys(NM).sort(function(a,b){return b.length-a.length;}).map(function(n){return n.replace(/ /g,"\\s+");}).join("|")+")";
function codeOf(n){return NM[String(n||"").replace(/\s+/g," ").trim()]||null;}
var TR="(?:traduction\\s+des|traduction\\s+du|traduction\\s+de|traduction|traduisez|traduire|traduis)\\s+(?:le\\s+mot\\s+|la\\s+phrase\\s+|l'expression\\s+)?";
/* [the pattern, where the words stand, where the language they are in stands (0: not said), where the language wanted stands, at most so many words] */
var PATS=(LV.ask5?LV.ask5.PATS(NX):[]).concat([
  ["^(?:please\\s+)?translate\\s+(.+?)\\s+from\\s+"+NX+"\\s+(?:to|into|in)\\s+"+NX+"$",1,2,3],
  ["^(?:please\\s+)?translate\\s+(.+?)\\s+(?:to|into|in)\\s+"+NX+"$",1,0,2],
  ["^how\\s+(?:do\\s+(?:you|i|we|they|people)|does\\s+one|to|would\\s+you|can\\s+i|should\\s+i)\\s+say\\s+(.+?)\\s+in\\s+"+NX+"$",1,0,2],
  ["^what(?:'s|\\s+is|\\s+are|\\s+was)\\s+(.+?)\\s+in\\s+"+NX+"$",1,0,2],
  ["^(?:the\\s+)?"+NX+"\\s+(?:word|words|term|name)\\s+for\\s+(.+)$",2,0,1],
  ["^"+TR+"(.+?)\\s+(?:de\\s+l'|du\\s+|de\\s+)"+NX+"\\s+(?:en|vers\\s+l'|vers\\s+le|vers)\\s*"+NX+"$",1,2,3],
  ["^"+TR+"(.+?)\\s+(?:en|vers\\s+l'|vers\\s+le|vers)\\s*"+NX+"$",1,0,2],
  ["^comment\\s+(?:dit-on|dit\\s+on|on\\s+dit|dire|se\\s+dit|ecrit-on|ecrire)\\s+(.+?)\\s+en\\s+"+NX+"$",1,0,2],
  ["^(?:tradui|tradwi|tradiksyon)\\s+(.+?)\\s+(?:an|nan|pou)\\s+"+NX+"$",1,0,2],
  ["^(?:kijan|kouman|koman)\\s+(?:yo|pou|ou|nou|w)\\s+(?:di|ekri)\\s+(.+?)\\s+(?:an|nan)\\s+"+NX+"$",1,0,2],
  ["^(.+?)\\s+(?:in|to|into)\\s+"+NX+"$",1,0,2,6],
  ["^(.+?)\\s+en\\s+"+NX+"$",1,0,2,6],
  ["^(.+?)\\s+(?:an|nan)\\s+"+NX+"$",1,0,2,6]]).map(function(p){return {re:new RegExp(p[0]),w:p[1],f:p[2],t:p[3],max:p[4]||0};});
var QUOTES=/^[\s"'«»“”‘’`]+|[\s"'«»“”‘’`]+$/g;
function ask(q){var s=nfc(q).trim().replace(/[\s?!.¿¡]+$/,""),f=fold(s);if(!s||s.length>600)return null;
  for(var i=0;i<PATS.length;i++){var p=PATS[i],m=p.re.exec(f);if(!m)continue;
    var at=f.indexOf(m[p.w]),text=s.substr(at,m[p.w].length).replace(QUOTES,"").trim(),to=codeOf(m[p.t]),from=p.f?codeOf(m[p.f]):null;
    if(!text||!to||codeOf(fold(text))||(p.max&&text.split(/\s+/).length>p.max))continue;
    return {text:text,from:from&&from!==to?from:null,to:to};}
  return null;}

/* ---------- which language: the little words each language uses most, then Wiktionary, which knows every word's languages ---------- */
var STOP={en:"the and is are of to you i it my your what how this that with for have be not good thank thanks please where who we they he she was were will would can hello morning night love yes",
  fr:"le les des du est et je il elle nous vous ils elles pas une ce cette avec pour dans que qui mon ton son sont merci bonjour oui au aux c'est j'ai suis etes ma ta mes tes ses tres bien comment pourquoi quoi",
  ht:"mwen ou li nou yo pa ki nan ak pou gen kijan kouman kote poukisa mesi bonjou lakay m w ap pral va anko tout anpil kounye konnen vle renmen manje bagay moun kreyol ale vini isit",
  es:"el los las es y del por para yo usted estoy gracias hola buenos dias muy pero donde hay tiene somos",
  pt:"os as um uma do dos das nao eu voce obrigado obrigada ola bom com em muito onde sao estou tem",
  it:"il lo gli di che non io lui lei grazie ciao buongiorno sono sei per dove molto anche questo questa",
  de:"der das und ist ich er sie nicht ein eine mit fur danke hallo guten morgen wie wo sehr ja nein auf zu dem",
  nl:"het een en van ik je jij niet dat die zijn maar ook naar bedankt hallo goede morgen hoe waar wat wie geen nog voor met zij wij jullie deze dit heb heeft ben dank goedemorgen",
  la:"sum sunt quod cum atque sed enim ergo esse deus vita omnia carpe diem veritas lux mea meus tuus nostra"};
var SW={};Object.keys(STOP).forEach(function(c){SW[c]={};STOP[c].split(" ").forEach(function(w){SW[c][w]=1;});});
function words(s){return fold(s).match(/[a-zß-ɏ']+/g)||[];}
function scoreLang(text){var sc={},raw=nfc(text);ORDER.forEach(function(c){sc[c]=0;});
  words(text).forEach(function(w){ORDER.forEach(function(c){if(SW[c][w])sc[c]++;});});
  if(/ò/i.test(raw))sc.ht+=2;if(/ñ/i.test(raw))sc.es+=2;if(/[ãõ]/i.test(raw))sc.pt+=2;if(/[ßäöü]/i.test(raw))sc.de+=2;if(/œ/i.test(raw))sc.fr+=2;
  if(/ç/i.test(raw)){sc.fr++;sc.pt++;}if(/[êâîû]/i.test(raw))sc.fr++;
  return sc;}
/* the language found first, and the others the words could also be in (the room offers them, one press each) */
function guessAll(text,to){var sc=scoreLang(text),pref=[LV.lang(),"en","fr"].concat(ORDER),rank=function(list){return list.filter(function(c,i){return list.indexOf(c)===i;}).sort(function(a,b){return pref.indexOf(a)-pref.indexOf(b);});};
  var hit=ORDER.filter(function(c){return sc[c]>0;}).sort(function(a,b){return sc[b]-sc[a]||pref.indexOf(a)-pref.indexOf(b);});
  if(hit.length)return Promise.resolve({code:hit[0],alts:hit.slice(1,4)});
  var w=String(text).trim();if(/\s/.test(w)||!w)return Promise.resolve({code:other(to),alts:[]});
  return cached(["langs",w],function(){return rest(w).then(function(d){return Object.keys(d||{});});}).then(function(have){
    var ok=rank(have.filter(function(c){return L[c]&&c!==to;}));if(!ok.length)return {code:have.indexOf(to)>=0?to:other(to),alts:[]};
    return {code:ok[0],alts:ok.slice(1,4)};},function(){return {code:other(to),alts:[]};});}
function guess(text,to){return guessAll(text,to).then(function(g){return g.code;});}

/* ---------- the cache: every answer kept a while on this device, and given back when there is no connection ---------- */
function cached(parts,fn,maxAge){var k=LV.cache.key(["interpres"].concat(parts));
  return LV.cache.get(k,maxAge||WEEK).then(function(v){if(v)return v.data;
    return fn().then(function(d){LV.cache.put(k,d);return d;},function(e){return LV.cache.get(k).then(function(old){if(old)return old.data;throw e;});});});}

/* ---------- wikitext, read: its templates, their parameters, and the plain words they stand for ---------- */
function tops(s){var out=[],d=0,st=-1;for(var i=0;i<s.length-1;i++){var a=s.charAt(i),b=s.charAt(i+1);
    if(a==="{"&&b==="{"){if(!d)st=i;d++;i++;}else if(a==="}"&&b==="}"&&d){d--;i++;if(!d&&st>=0){out.push({at:st,end:i+1,body:s.slice(st+2,i-1)});st=-1;}}}
  return out;}
function splitTop(s,ch){var out=[],d=0,cur="";for(var i=0;i<s.length;i++){var c=s.charAt(i),n=s.charAt(i+1);
    if((c==="{"&&n==="{")||(c==="["&&n==="[")){d++;cur+=c+n;i++;continue;}if((c==="}"&&n==="}")||(c==="]"&&n==="]")){if(d)d--;cur+=c+n;i++;continue;}
    if(ch.indexOf(c)>=0&&!d){out.push(cur);cur="";continue;}cur+=c;}
  out.push(cur);return out;}
function tpl(body){var p=splitTop(body,"|"),t={name:String(p.shift()||"").trim(),pos:[],named:{}};
  p.forEach(function(x){var m=/^\s*([A-Za-z][\w -]*?|\d+)\s*=([\s\S]*)$/.exec(x);if(m&&/^\d+$/.test(m[1]))t.pos[+m[1]-1]=m[2].trim();else if(m)t.named[m[1]]=m[2].trim();else t.pos.push(x.trim());});
  for(var i=0;i<t.pos.length;i++)if(t.pos[i]==null)t.pos[i]="";return t;}
var LINKS=/^(l|m|ll|l-self|lien|w|wp|pedia|lang|vern|taxlink|ng|n-g|non-gloss definition|non-gloss|gloss-lite|nom w pc|smallcaps|lien web)$/;
var DROP=/^(siècle|siecle|date|pron|phon|ébauche.*|ebauche.*|réf.*|ref\b.*|r:.*|source|ancre|senseid|sid|defdate|ux|uxi|quote.*|rq:.*|cite.*|exemple|audio|ipa|rfdef|rfclarify|rfv-sense|attention|cot|syn|ant|hyper|hypo|t-needed|nobr|nb\.\.\.|anchor|c|cln|catlangname|top\d?|der\d?|rel\d?|col\d?|vérifier|wikisource|etyl|étyl|term-label)$/i;
function isCode(x){return /^[a-z]{2,3}(-[a-z]{2,8})?$/.test(String(x||""));}
function plain(s){s=String(s||"").replace(/<!--[\s\S]*?-->/g,"").replace(/<ref[^>]*\/>/gi,"").replace(/<ref[\s\S]*?<\/ref>/gi,"");
  if(s.indexOf("{{")>=0){var ts=tops(s),out="",at=0;ts.forEach(function(x){out+=s.slice(at,x.at)+tplText(tpl(x.body));at=x.end;});s=out+s.slice(at);}
  return s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,"$1").replace(/\[(?:https?:)?\/\/\S+\s+([^\]]+)\]/g,"$1").replace(/'{2,}/g,"").replace(/<[^>]+>/g,"")
    .replace(/&nbsp;/g," ").replace(/\s+/g," ").replace(/\(\s*\)/g,"").replace(/\s+([,.;:)])/g,"$1").replace(/\(\s+/g,"(").replace(/^[\s,;:]+/,"").trim();}
function tplText(t){var n=t.name.toLowerCase(),P=t.pos.map(plain),Q=P.filter(function(x){return x&&!isCode(x);});
  if(DROP.test(n))return "";
  if(n==="w"||n==="wp"||n==="pedia")return P[1]||P[0]||"";
  if(n==="nom w pc")return [P[0],P[1]].filter(Boolean).join(" ");
  if(n==="lien"||n==="lang"||n==="l"||n==="m"||n==="ll"||n==="l-self")return t.named.dif?plain(t.named.dif):(n==="lien"||n==="lang"?P[0]:(P[2]||P[1]||""));
  if(LINKS.test(n))return Q[0]||"";
  if(n==="refnec"||n==="réfnéc"||n==="référence nécessaire")return P[0]||"";
  if(n==="m"||n==="masculin")return "m.";if(n==="f"||n==="féminin")return "f.";if(n==="n"||n==="neutre")return "n.";if(n==="p"||n==="pluriel")return "pl.";
  if(n==="term"||n==="q"||n==="qual"||n==="qualifier"||n==="i"||n==="gloss"||n==="info lex")return Q.length?"("+Q.join(", ")+")":"";
  if(n==="lb"||n==="lbl"||n==="label"||n==="lexique")return Q.length?"("+cap1(Q.join(", "))+")":"";
  if(/ of$/.test(n)||n==="variante de"||n==="variante ortho de")return (n==="variante de"||n==="variante ortho de"?"Variante de ":n.charAt(0).toUpperCase()+n.slice(1)+" ")+(isCode(P[0])?P[1]:P[0]);
  /* a label written as its own template, {{familier|fr}}, {{figuré|fr}}, the way the French Wiktionary writes them: "(Familier)" */
  if(!Q.length&&/^[a-zàâçéèêëîïôûùüœ' -]+$/.test(n)&&n.length<28)return "("+cap1(n)+")";
  return "";}
function cap1(s){s=String(s||"");return s.charAt(0).toUpperCase()+s.slice(1);}
/* a level-2 section (one language's entry) of a page */
function level2(wt,test){var re=/^==\s*([^=].*?)\s*==\s*$/gm,m,st=-1,end=wt.length;
  while((m=re.exec(wt))){if(st<0){if(test(m[1]))st=re.lastIndex;}else{end=m.index;break;}}
  return st<0?"":wt.slice(st,end);}

/* the parts of speech, as both editions name them, said in Clavis's language */
var POS_EN={noun:"noun",verb:"verb",adjective:"adj",adverb:"adv",pronoun:"pron",preposition:"prep",postposition:"prep",conjunction:"conj",interjection:"interj",
  "proper noun":"propn",phrase:"phrase","prepositional phrase":"phrase",proverb:"phrase",idiom:"phrase",contraction:"phrase",numeral:"num",number:"num",
  determiner:"det",article:"art",particle:"particle",prefix:"prefix",suffix:"suffix",participle:"verb"};
var POS_FR={nom:"noun","nom commun":"noun","nom propre":"propn","nom de famille":"propn","prénom":"propn",verbe:"verb",adjectif:"adj","adjectif numéral":"num",
  adverbe:"adv",pronom:"pron","pronom personnel":"pron","pronom démonstratif":"pron","pronom interrogatif":"pron","pronom relatif":"pron","pronom possessif":"pron",
  "pronom indéfini":"pron","préposition":"prep",conjonction:"conj","conjonction de coordination":"conj",interjection:"interj","locution-phrase":"phrase",
  "locution phrase":"phrase","locution nominale":"noun","locution verbale":"verb","locution adverbiale":"adv","locution adjectivale":"adj","locution prépositive":"prep",
  "locution interjective":"interj",article:"art","article défini":"art","article indéfini":"art","article partitif":"art",particule:"particle","préfixe":"prefix",
  suffixe:"suffix","numéral":"num","adjectif possessif":"det","adjectif démonstratif":"det","adjectif interrogatif":"det","adjectif indéfini":"det","onomatopée":"interj",proverbe:"phrase"};
function posName(k){return ({noun:T("Noun","Nom","Non"),verb:T("Verb","Verbe","Vèb"),adj:T("Adjective","Adjectif","Adjektif"),adv:T("Adverb","Adverbe","Advèb"),
  pron:T("Pronoun","Pronom","Pwonon"),prep:T("Preposition","Préposition","Prepozisyon"),conj:T("Conjunction","Conjonction","Konjonksyon"),
  interj:T("Interjection","Interjection","Entèjeksyon"),propn:T("Proper noun","Nom propre","Non pwòp"),phrase:T("Phrase","Locution","Ekspresyon"),
  num:T("Number","Numéral","Nimewo"),det:T("Determiner","Déterminant","Detèminan"),art:T("Article","Article","Atik"),particle:T("Particle","Particule","Patikil"),
  prefix:T("Prefix","Préfixe","Prefiks"),suffix:T("Suffix","Suffixe","Sifiks")})[k]||"";}
function posEn(s){return POS_EN[String(s||"").toLowerCase()]||"";}
function gender(g){return (g||[]).map(function(x){return String(x).split("-").map(function(p){return {m:"m.",f:"f.",n:"n.",c:"c.",p:T("pl.","pl.","pl."),s:T("sg.","sing.","sing."),mf:"m. f."}[p]||"";}).filter(Boolean).join(" ");}).filter(Boolean).join(", ");}

/* ---------- Wiktionary's pages: several at once, by the action API (it allows any page to read it) ---------- */
function pages(host,titles){var uniq=titles.filter(function(t,i){return t&&titles.indexOf(t)===i;});
  return LV.fetch("https://"+host+"/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&formatversion=2&redirects=1&origin=*&titles="+enc(uniq.join("|")),
    {name:"Wiktionary",headers:UA,timeout:15000}).then(function(d){var out={},q=d&&d.query||{},from={};
      (q.normalized||[]).forEach(function(n){from[n.to]=n.from;});(q.redirects||[]).forEach(function(r){from[r.to]=from[r.from]||r.from;});
      (q.pages||[]).forEach(function(p){if(p.missing||!p.revisions||!p.revisions[0])return;var r=p.revisions[0],c=r.slots&&r.slots.main?r.slots.main.content:r.content;
        if(c==null)return;out[p.title]=c;if(from[p.title])out[from[p.title]]=c;});
      return out;});}
function variants(w){var lc=w.toLowerCase();return lc!==w?[w,lc]:[w];}
function rest(w){return LV.fetch(REST+enc(w.replace(/ /g,"_")),{name:"Wiktionary",headers:UA}).catch(function(e){var lc=w.toLowerCase();
  if(e&&e.status===404&&lc!==w)return LV.fetch(REST+enc(lc.replace(/ /g,"_")),{name:"Wiktionary",headers:UA});throw e;});}

/* the translations of a word into `code`, sense by sense, from its English entry in the English Wiktionary (or its translations subpage) */
var TT=/^(t|t\+|tt|tt\+|t-check|t\+check|tt-check|tt\+check|t-simple|t\+simple)$/;
function chunks(line){return splitTop(line,",;");}
function termsIn(line,code,isT,wname){var out=[];
  chunks(line).forEach(function(ch){var q=[],got=[];tops(ch).forEach(function(x){var t=tpl(x.body),n=t.name;
      if(/^(q|qual|qualifier|i|gloss|term|qualificatif)$/.test(n))q.push(plain(t.pos.join(", ")));
      else if(isT(n)&&t.pos[0]===code&&t.pos[1]){var g=t.pos.slice(2).concat([t.named.g,t.named.g2,t.named.g3]).filter(function(x){return x&&/^[a-z-]{1,6}$/.test(x);});
        got.push({w:plain(t.named.alt||t.named.dif||t.pos[1]),g:g,tr:plain(t.named.tr||t.named.R||""),check:/check/.test(n)});}});
    got.forEach(function(x){if(q.length)x.q=q.join(", ");if(x.w)out.push(x);});});
  /* a line that names its language and links its words with no template, as older entries do */
  if(!out.length&&wname){var m=new RegExp("^\\*:?\\s*(?:\\{\\{T\\|"+code+"\\}\\}|"+wname+")\\s*:").exec(line);
    if(m)(line.slice(m[0].length).match(/\[\[([^\]|#]+)(?:[^\]]*)\]\]/g)||[]).forEach(function(l){var w=/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/.exec(l);if(w&&w[1])out.push({w:w[1].trim(),g:[]});});}
  return out;}
function lemmaIn(sec){var lem="";sec.split("\n").some(function(line){if(!/^#\s/.test(line))return false;
    return tops(line).some(function(x){var t=tpl(x.body),n=t.name.toLowerCase();if(!(/ of$/.test(n)||n==="infl of"))return false;
      var a=t.pos[0]||"",b=t.pos[1]||"";lem=plain(isCode(a)&&b?b:a);return !!lem;});});
  return lem;}
function enTrans(wt,code){var sec=level2(wt||"",function(n){return n==="English";});if(!sec)return null;
  var out=[],pos="",block=null,sub=false,wname=L[code]&&L[code].w||"";
  sec.split("\n").forEach(function(line){var hm=/^(={3,6})\s*(.+?)\s*\1\s*$/.exec(line);if(hm){var k=posEn(hm[2]);if(k)pos=k;return;}
    var lt=line.trim();
    if(/^\{\{(trans-top|trans-top-see|trans-top-also|checktrans-top)\s*[|}]/.test(lt)){var x=tops(lt)[0],t=x?tpl(x.body):{name:"",pos:[],named:{}};
      block={pos:pos,gloss:plain(t.pos[0]||t.named.gloss||""),terms:[],see:t.name==="trans-top-see"?plain(t.pos[1]||""):"",check:t.name==="checktrans-top"};return;}
    if(/^\{\{trans-bottom/.test(lt)){if(block&&!block.check&&(block.terms.length||block.see))out.push(block);block=null;return;}
    if(/^\{\{trans-see\s*\|/.test(lt)){var y=tops(lt)[0];if(y){var s=tpl(y.body);out.push({pos:pos,gloss:plain(s.pos[0]||""),terms:[],see:plain(s.pos[1]||s.pos[0]||"")});}return;}
    if(/\{\{see translation subpage/.test(lt)){sub=true;return;}
    if(block&&/^\*/.test(lt))block.terms=block.terms.concat(termsIn(lt,code,function(n){return TT.test(n);},wname));});
  return {senses:out,sub:sub,lemma:out.length?"":lemmaIn(sec)};}
/* the same from the French Wiktionary's entry for a French word: {{trad-début|…}} … {{trad+|en|house}} … {{trad-fin}} */
var TRAD=/^(trad|trad\+|trad-|trad--)$/;
function frHead(line){var hm=/^(={2,6})\s*(.+?)\s*\1\s*$/.exec(line);if(!hm)return null;var x=tops(hm[2])[0];if(!x)return {name:hm[2].toLowerCase()};
  var t=tpl(x.body);return {name:String(t.pos[0]||"").toLowerCase(),lang:t.pos[1]||"",s:t.name==="S"};}
function frSection(wt,code){return level2(wt||"",function(n){var x=tops(n)[0];if(!x)return false;var t=tpl(x.body);return t.name==="langue"&&t.pos[0]===code;});}
function frTrans(wt,code){var sec=frSection(wt,"fr");if(!sec)return null;var out=[],pos="",block=null,skip=false,lemma="";
  sec.split("\n").forEach(function(line){var hd=frHead(line);
    if(hd){if(POS_FR[hd.name]){pos=POS_FR[hd.name];skip=false;}else if(hd.name==="traductions")skip=false;else if(/à trier/.test(hd.name))skip=true;return;}
    var lt=line.trim();
    if(/^\{\{trad-début/.test(lt)){var x=tops(lt)[0],t=x?tpl(x.body):{pos:[]};block=skip?null:{pos:pos,gloss:plain(t.pos[0]||""),terms:[],see:""};return;}
    if(/^\{\{trad-fin/.test(lt)){if(block&&block.terms.length)out.push(block);block=null;return;}
    if(block&&/^\*/.test(lt))block.terms=block.terms.concat(termsIn(lt,code,function(n){return TRAD.test(n);},""));
    if(!lemma){var v=/\{\{fr-verbe-flexion\|(?:[^|}]*=[^|}]*\|)*([^|}=]+)/.exec(lt);if(v)lemma=v[1].trim();
      var d=/^#\s.*?(?:pluriel|féminin|masculin|participe|personne|forme)[^\n]*?\bde(?:\s|'')+\[\[([^\]|#]+)/i.exec(lt);if(d)lemma=d[1].trim();}});
  return {senses:out,sub:false,lemma:out.length?"":lemma};}
/* the meanings the French Wiktionary gives a word of another language (they are its French translations), part of speech by part of speech */
function frDefs(wt,code){var sec=frSection(wt,code);if(!sec)return [];var out=[],cur=null;
  sec.split("\n").forEach(function(line){var hd=frHead(line);if(hd){var k=POS_FR[hd.name];cur=k?{pos:k,defs:[],lang:"fr"}:null;if(cur)out.push(cur);return;}
    if(cur&&/^#\s/.test(line)&&cur.defs.length<5){var d=plain(line.replace(/^#\s*/,""));if(d&&d.length>1)cur.defs.push(d.replace(/\.$/,""));}});
  return out.filter(function(g){return g.defs.length;}).slice(0,4);}
/* the meanings the English Wiktionary gives a word of `code`, in English, as its own REST service gives them */
function restDefs(w,code){return cached(["rest",w],function(){return rest(w).then(function(d){var o={};Object.keys(d||{}).forEach(function(c){
    o[c]=(d[c]||[]).map(function(e){return {pos:posEn(e.partOfSpeech),p:e.partOfSpeech||"",defs:(e.definitions||[]).map(function(x){return LV.text(x.definition);}).filter(Boolean).slice(0,5)};}).filter(function(g){return g.defs.length;});});return o;});})
  .then(function(o){return (o[code]||[]).map(function(g){return {pos:g.pos,defs:g.defs,lang:"en"};}).slice(0,4);});}
function lemmaOfDefs(groups){var lem="";(groups||[]).some(function(g){return g.defs.every(function(d){var m=/\b(?:plural|singular|feminine|masculine|inflection|form|participle|person|tense|spelling|variant|gerund|conjugation|diminutive|pluriel|féminin|masculin|participe|personne|forme)\b.*?\b(?:of|de)\s+([^\s,.;:()]+)\s*\.?$/i.exec(d);if(m&&!lem)lem=m[1];return !!m;})&&!!lem;});return lem;}
/* short meanings as words to copy: "house, home" gives two */
function termsOfDefs(groups){var out=[];(groups||[]).forEach(function(g){g.defs.forEach(function(d){var parts=String(d).replace(/\.$/,"").split(/\s*[,;]\s*/);
  if(parts.length&&parts.every(function(p){return p&&p.split(/\s+/).length<=3&&!/[()]/.test(p);}))parts.forEach(function(p){if(out.indexOf(p)<0&&out.length<8)out.push(p);});});});return out;}

/* ---------- the dictionary: a word or a few words, from one language into another ---------- */
var ENW="en.wiktionary.org",FRW="fr.wiktionary.org";
function wurl(host,w){return "https://"+host+"/wiki/"+enc(String(w).replace(/ /g,"_"));}
function enLook(w,code){return cached(["en",w,code],function(){var v=variants(w),titles=[];v.forEach(function(x){titles.push(x,x+"/translations");});
    return pages(ENW,titles).then(function(pg){var pick=null,r=null;v.some(function(x){var t=enTrans(pg[x],code);if(t&&(t.senses.length||t.sub||t.lemma)){pick=x;r=t;return true;}return false;});
      if(!r)return null;if(r.sub){var s=enTrans(pg[pick+"/translations"],code);if(s)r.senses=s.senses.concat(r.senses);}
      return {title:pick,senses:tidy(r.senses).slice(0,10),lemma:r.lemma};});});}
/* when some senses have words in the language asked for, the senses that only point to another entry are left out, and so are the pointers */
function tidy(senses){var some=senses.some(function(s){return s.terms.length;});if(!some)return senses;
  return senses.filter(function(s){return s.terms.length;}).map(function(s){return {pos:s.pos,gloss:s.gloss,terms:s.terms,see:""};});}
function frLook(w,code){return cached(["fr",w,code],function(){var v=variants(w);return pages(FRW,v).then(function(pg){var pick=null,r=null;
    v.some(function(x){var t=frTrans(pg[x],code);if(t&&(t.senses.length||t.lemma)){pick=x;r=t;return true;}return false;});
    return r?{title:pick,senses:tidy(r.senses).slice(0,10),lemma:r.lemma}:null;});});}
function frGloss(w,code){return cached(["frdefs",w,code],function(){var v=variants(w);return pages(FRW,v).then(function(pg){var out=[];
    v.some(function(x){out=frDefs(pg[x],code);return out.length>0;});return out;});});}
function withTerms(r){return !!(r&&r.senses.some(function(s){return s.terms.length;}));}
/* through a language between, for a pair no page joins: the first words of the best sense, looked up again */
function via(mid,first,from,to,look){var seen=[],ws=[];(first&&first.senses||[]).some(function(s){s.terms.forEach(function(t){if(ws.length<2&&seen.indexOf(t.w)<0){seen.push(t.w);ws.push(t.w);}});return ws.length>=2;});
  if(!ws.length)return Promise.resolve(null);
  return Promise.all(ws.map(function(x){return look(x,to).catch(function(){return null;});})).then(function(rs){var senses=[];
    rs.forEach(function(r,i){if(r)r.senses.forEach(function(s){if(s.terms.length&&senses.length<6)senses.push({pos:s.pos,gloss:ws[i]+(s.gloss?" · "+s.gloss:""),terms:s.terms,see:""});});});
    return senses.length?{senses:senses,via:mid}:null;});}
function dict(text,from,to,depth){var w=nfc(text).trim().replace(/\s+/g," ");depth=depth||0;
  if(!w||w.length>60||w.split(" ").length>5||from===to)return Promise.resolve(null);
  var res={word:w,from:from,to:to,senses:[],glosses:[],via:"",lemma:"",url:""},soft=function(p){return p.catch(function(){return null;});};
  var again=function(lem){if(!lem||depth||fold(lem)===fold(w))return null;return dict(lem,from,to,1).then(function(r){if(r){r.formOf=w;r.lemma=lem;}return r;});};
  var done=function(){return res.senses.length||res.glosses.length?res:null;};
  if(from==="en")return Promise.all([enLook(w,to),to==="fr"?soft(frGloss(w,"en")):null,to!=="fr"&&to!=="en"?soft(enLook(w,"fr")):null]).then(function(a){var r=a[0];
      res.url=wurl(ENW,r&&r.title||w);if(r)res.senses=r.senses;if(a[1])res.glosses=a[1];
      if(!withTerms(r)&&r&&r.lemma&&!res.glosses.length)return again(r.lemma)||done();
      if(!withTerms(r)&&to!=="fr"&&a[2])return via("fr",a[2],"en",to,frLook).then(function(v){if(v){res.senses=res.senses.concat(v.senses);res.via="fr";}return done();});
      return done();});
  if(from==="fr")return Promise.all([frLook(w,to),to==="en"?soft(restDefs(w,"fr")):null,to!=="en"&&to!=="fr"?soft(frLook(w,"en")):null]).then(function(a){var r=a[0];
      res.url=wurl(FRW,r&&r.title||w);if(r)res.senses=r.senses;if(a[1])res.glosses=a[1];
      var lem=r&&r.lemma||(a[1]&&lemmaOfDefs(a[1]));if(!withTerms(r)&&lem&&(!res.glosses.length||lemmaOfDefs(res.glosses)))return again(lem)||done();
      if(!withTerms(r)&&to!=="en"&&a[2])return via("en",a[2],"fr",to,enLook).then(function(v){if(v){res.senses=res.senses.concat(v.senses);res.via="en";}return done();});
      return done();});
  /* a word of another language: its meanings, in English from the English Wiktionary, in French from the French one; else through English */
  if(to==="en"||to==="fr")return (to==="en"?restDefs(w,from):frGloss(w,from)).then(function(g){res.glosses=g;res.url=wurl(to==="en"?ENW:FRW,w);
      var lem=lemmaOfDefs(g);if(lem)return again(lem)||done();return done();});
  return restDefs(w,from).then(function(g){res.url=wurl(ENW,w);res.glosses=g;var ws=termsOfDefs(g).slice(0,2);if(!ws.length)return done();
    return via("en",{senses:[{terms:ws.map(function(x){return {w:x};})}]},from,to,enLook).then(function(v){if(v){res.senses=v.senses;res.via="en";}return done();});});}

/* ---------- names and things: Wikidata's labels ---------- */
var WD="https://www.wikidata.org/w/api.php?format=json&origin=*&";
function names(text,from,to){var w=nfc(text).trim();if(!w||w.length>80||w.split(/\s+/).length>8||from===to)return Promise.resolve([]);
  return cached(["wd",w,from,to],function(){return LV.fetch(WD+"action=wbsearchentities&type=item&limit=7&search="+enc(w)+"&language="+from+"&uselang="+from,{name:"Wikidata",headers:UA}).then(function(d){
      var ids=(d&&d.search||[]).filter(function(x){return fold((x.match&&x.match.text)||x.label)===fold(w)||fold(x.label)===fold(w);})
        .filter(function(x){return !/disambiguation|homonymie|wikimedia/i.test(x.description||"");}).slice(0,4).map(function(x){return x.id;});
      if(!ids.length)return [];
      return LV.fetch(WD+"action=wbgetentities&props=labels|descriptions&ids="+ids.join("|")+"&languages="+from+"|"+to,{name:"Wikidata",headers:UA}).then(function(e){var out=[];
        ids.forEach(function(id){var x=e&&e.entities&&e.entities[id];if(!x)return;var lb=x.labels||{},ds=x.descriptions||{};if(!lb[to])return;
          var dsc=ds[to]&&ds[to].value||"";if(/disambiguation|homonymie|wikimedia/i.test(dsc))return;
          out.push({id:id,src:lb[from]?lb[from].value:w,srcDesc:ds[from]&&ds[from].value||"",tgt:lb[to].value,tgtDesc:dsc,url:"https://www.wikidata.org/wiki/"+id});});
        return out.slice(0,3);});});});}

/* ---------- sentences people wrote and people translated: Tatoeba ---------- */
function bare(s){return fold(s).replace(/[^a-z0-9ß-ɏ' ]+/g," ").replace(/\s+/g," ").trim();}
function said(text,from,to){var w=nfc(text).trim();if(!w||w.length>220||from===to||!L[from]||!L[to])return Promise.resolve([]);
  var q=w.replace(/[!"$()*\/<=>@\[\\\]^|~-]+/g," ").replace(/\s+/g," ").trim();
  return cached(["tatoeba",w,from,to],function(){return LV.fetch("https://api.tatoeba.org/unstable/sentences?lang="+L[from].t3+"&q="+enc(q)+"&trans:lang="+L[to].t3+"&sort=relevance&limit=12",{name:"Tatoeba"}).then(function(d){
      var out=[];(d&&d.data||[]).forEach(function(s){if(s.is_unapproved)return;var tr=(s.translations||[]).filter(function(t){return t.is_direct&&t.lang===L[to].t3&&!t.is_unapproved;});
        if(!tr.length)return;out.push({id:s.id,text:s.text,owner:s.owner||"",exact:bare(s.text)===bare(w),tr:tr.slice(0,3).map(function(t){return {id:t.id,text:t.text,owner:t.owner||""};})});});
      out.sort(function(a,b){return (b.exact-a.exact)||(a.text.length-b.text.length);});return out.slice(0,6);});});}

/* ---------- translation memory, by people only: MyMemory (the machine's translations it holds are left out) ---------- */
function memory(text,from,to){var w=nfc(text).trim();if(!w||from===to)return Promise.resolve([]);
  if(unescape(enc(w)).length>480){var e=new Error("long");e.long=true;return Promise.reject(e);}
  return cached(["mymemory",w,from,to],function(){return LV.fetch("https://api.mymemory.translated.net/get?q="+enc(w)+"&langpair="+from+"|"+to+"&mt=0",{name:"MyMemory"}).then(function(d){
      if(d&&(+d.responseStatus===429||/YOU USED ALL AVAILABLE FREE TRANSLATIONS/i.test(d.responseDetails||""))){var e=new Error("MyMemory answered 429");e.status=429;throw e;}
      var seen={},out=[];(Array.isArray(d&&d.matches)?d.matches:[]).forEach(function(m){var by=String(m["created-by"]||""),ref=String(m.reference||"");
        if(by==="MT!"||String(m["last-updated-by"]||"")==="MT!"||/machine translation/i.test(ref))return;var mt=+m.match||0;if(mt<0.7||!m.translation)return;
        var k=fold(m.translation).trim();if(seen[k])return;seen[k]=1;out.push({seg:LV.text(m.segment),tr:LV.text(m.translation),match:Math.round(mt*100),by:by&&by!=="Anonymous"?by:""});});
      out.sort(function(a,b){return b.match-a.match;});return out.slice(0,4);});});}

/* ---------- a draft by rules: Apertium, rules and dictionaries written by hand by linguists; never presented as more than a draft ---------- */
var AP={"en-es":1,"es-en":1,"fr-es":1,"es-fr":1,"es-pt":1,"pt-es":1,"es-it":1,"it-es":1};
function route(from,to){if(AP[from+"-"+to])return [[from,to]];if(from!=="es"&&to!=="es"&&AP[from+"-es"]&&AP["es-"+to])return [[from,"es"],["es",to]];return null;}
function rules(text,from,to){var w=nfc(text).trim(),r=route(from,to);if(!w||!r||w.length>1500)return Promise.resolve(null);
  return cached(["apertium",w,from,to],function(){var step=function(s,i){if(i>=r.length)return Promise.resolve(s);
      return LV.fetch("https://www.apertium.org/apy/translate?markUnknown=no&langpair="+L[r[i][0]].ap+"|"+L[r[i][1]].ap+"&q="+enc(s),{name:"Apertium",timeout:15000}).then(function(d){
        var t=d&&d.responseData&&d.responseData.translatedText;if(!t)throw new Error("Apertium answered nothing");return step(String(t).replace(/(^|\s)[*@#](?=\S)/g,"$1"),i+1);});};
    return step(w,0).then(function(t){return {text:t,via:r.length>1?r[0][1]:""};});});}

/* ---------- all of it, for one text: each source drawn as it answers, the best answer at the head ---------- */
function count(text){return nfc(text).trim().split(/\s+/).filter(Boolean).length;}
var RANK={said:1,memory:2,dict:3,names:4,rules:5};
function trDict(r){var t=null;(r&&r.senses||[]).some(function(s){if(s.terms.length){t=s.terms[0];return true;}return false;});
  if(t)return {text:t.w,note:gender(t.g)};var g=termsOfDefs(r&&r.glosses);return g.length?{text:g[0],note:""}:null;}

/* ---------- drawing ---------- */
function copyKey(text,cls){return LV.ui.key(T("Copy","Copier","Kopye"),function(){LV.copy(text);},cls||"tiny",{"data-tip":T("Copy it, to paste it where you write","Le copier, pour le coller là où vous écrivez","Kopye l, pou kole l kote w ap ekri")});}
function termKey(t,lang){var g=gender(t.g),lab=[h("span",{lang:lang,text:t.w})];if(g)lab.push(h("i.ip-g",{text:" "+g}));if(t.q)lab.push(h("i.ip-q",{text:" ("+t.q+")"}));
  return LV.ui.key(lab,function(){LV.copy(t.w);},"small ip-term",{"data-tip":[t.tr?t.tr:"",t.q?"("+t.q+")":"",T("Press to copy it","Appuyez pour le copier","Peze pou kopye l")].filter(Boolean).join(" · ")});}
function senseRows(r,max){var box=h("div.ip-senses");(r.senses||[]).slice(0,max||10).forEach(function(s){
    var head=[s.pos?h("span.ip-pos",{text:posName(s.pos)}):null,s.gloss?h("span.ip-gloss",{text:s.gloss}):null];
    var keys=s.terms.slice(0,8).map(function(t){return termKey(t,r.to);});
    if(s.see)keys.push(LV.ui.key(T("See: ","Voir : ","Gade: ")+s.see,function(){LV.go("interpres",{q:s.see,from:r.from,to:r.to});},"tiny",{"data-tip":T("Wiktionary gives these translations under another word","Le Wiktionnaire donne ces traductions sous un autre mot","Wiktionary bay tradiksyon sa yo anba yon lòt mo")}));
    if(keys.length)box.appendChild(h("div.ip-sense",null,[h("div.ip-sense-h",null,head),h("div.ip-terms",null,keys)]));});
  (r.glosses||[]).forEach(function(g){box.appendChild(h("div.ip-sense",null,[h("div.ip-sense-h",null,[g.pos?h("span.ip-pos",{text:posName(g.pos)}):null,
      h("span.ip-gloss",{text:g.lang==="fr"?T("Its meanings, in French","Ses sens, en français","Sans li, an franse"):T("Its meanings, in English","Ses sens, en anglais","Sans li, an angle")})]),
    h("ol.ip-defs",{lang:g.lang},g.defs.map(function(d){return h("li",{text:d});}))]));});
  return box;}
function dictNote(r){var bits=[];if(r.formOf)bits.push(T("“"+r.formOf+"” is a form of “"+r.lemma+"”.","« "+r.formOf+" » est une forme de « "+r.lemma+" ».","« "+r.formOf+" » se yon fòm « "+r.lemma+" ».",LV.w("“{0}” is a form of “{1}”.",r.formOf,r.lemma)));
  if(r.via)bits.push(T("No entry joins these two languages directly: the words were found through "+lname(r.via)+".","Aucune entrée ne relie directement ces deux langues : les mots ont été trouvés en passant par "+frArt(r.via)+lname(r.via)+".","Pa gen antre ki mare de lang sa yo dirèkteman: mo yo jwenn pa mwayen "+lname(r.via)+".",LV.w("No entry joins these two languages directly: the words were found through {0}.",lname(r.via))));
  return bits.length?h("p.small.muted.ip-note",{text:bits.join(" ")}):null;}
function source(text,url){return h("p.small.muted.ip-from",null,[text,url?" · ":"",url?h("a",{href:url,target:"_blank",rel:"noopener noreferrer",text:LV.host(url)+" ↗"}):null]);}
function errText(e,who){if(e&&e.message==="offline")return T("No connection just now.","Pas de connexion pour l’instant.","Pa gen koneksyon kounye a.");
  if(e&&e.status===429)return who==="MyMemory"?T("MyMemory's free share for today is used up on this connection; it comes back within a day.","La part gratuite de MyMemory pour aujourd’hui est épuisée sur cette connexion ; elle revient d’ici un jour.","Pati gratis MyMemory pou jodi a fini sou koneksyon sa a; l ap tounen nan yon jou."):T(who+" is busy just now; try again in a moment.",who+" est occupé pour l’instant ; réessayez dans un moment.",who+" okipe kounye a; eseye ankò nan yon ti moman.",LV.w("{0} is busy just now; try again in a moment.",who));
  if(e&&e.long)return T("Too long for the translation memory, which takes up to about 480 letters.","Trop long pour la mémoire de traduction, qui en prend jusqu’à environ 480 lettres.","Twò long pou memwa tradiksyon an, ki pran jiska anviwon 480 lèt.");
  return T(who+" did not answer just now.",who+" n’a pas répondu pour l’instant.",who+" pa reponn kounye a.",LV.w("{0} did not answer just now.",who));}

/* the room's sections: each appears when its source has something to say */
function section(id,title,src){var body=h("div.ip-body");var s=h("section.card.ip-sec",{id:id},[h("header.ip-h",null,[h("h2.ip-t",{text:title}),h("span.ip-src",{text:src})]),body]);s.body=body;return s;}
function look(out,q,from,to,opt){opt=opt||{};LV.clear(out);var n=count(q),alive=function(){return out.isConnected&&out.__q===key;},key=from+"|"+to+"|"+q;out.__q=key;
  var best=h("div.ip-best",{id:"ip-best",hidden:true}),bestRank=99,sections=h("div.ip-secs"),left=0,anything=false,errs=[];
  var wait=h("p.small.muted.ip-wait",{id:"ip-wait",text:T("Looking in the dictionaries and among people's translations…","Recherche dans les dictionnaires et parmi les traductions faites par des gens…","N ap chèche nan diksyonè yo ak nan tradiksyon moun fè…")});
  out.appendChild(best);out.appendChild(wait);out.appendChild(sections);
  function setBest(rank,text,label,note){if(!alive()||rank>=bestRank||!text)return;bestRank=rank;best.hidden=false;LV.clear(best);
    best.appendChild(h("div.ip-best-t",{lang:to,text:text}));if(note)best.appendChild(h("span.ip-g",{text:note}));
    best.appendChild(h("div.ip-best-s",null,[h("span.small.muted",{text:label}),copyKey(text,"tiny"),
      LV.ui.key("⇄ "+T("Back the other way","Dans l’autre sens","Nan lòt sans lan"),function(){if(opt.reverse)opt.reverse(text);},"tiny",{id:"ip-back","data-tip":T("Put it in the box and translate it back","Le mettre dans la case et le retraduire","Mete l nan bwat la epi tradui l tounen")})]));}
  /* each source's card takes its place as it comes (a person's own translation first, the draft by rules and the words last), so nothing moves after */
  function ord(el){var o=el.dataset.o;return o!=null&&o!==""?+o:9;}
  function place(el){var at=null;[].some.call(sections.children,function(c){if(ord(c)>ord(el)){at=c;return true;}return false;});sections.insertBefore(el,at);}
  function one(fn,draw,who){left++;fn().then(function(d){if(!alive())return;var el=draw(d);if(el){anything=true;place(el);}},function(e){if(!alive())return;errs.push({who:who,e:e});
      var ok=e&&e.long;if(ok||(e&&e.status===429)){anything=true;var s=section("ip-err-"+who.toLowerCase(),who,"");s.classList.add("ip-quiet");s.body.appendChild(h("p.small.muted",{text:errText(e,who)}));place(s);}})
    .then(function(){if(!alive())return;if(--left)return;wait.remove();if(!anything)out.appendChild(nothing());if(opt.done)opt.done(bestRank<99);});}
  function nothing(){var off=!LV.online()||errs.length&&errs.every(function(x){return x.e&&x.e.message==="offline";});
    return h("div.empty.ip-empty",{id:"ip-nothing"},[h("p.big",{text:off?T("Interpres needs a connection for this.","Interpres a besoin d’une connexion pour cela.","Interpres bezwen koneksyon pou sa."):T("Nothing came back for this.","Rien n’est revenu pour cela.","Anyen pa tounen pou sa.")}),
      h("p",{text:off?T("Its dictionaries and people's translations are online. Whatever you have translated before is kept on this device, and comes back with no connection.","Ses dictionnaires et les traductions faites par des gens sont en ligne. Tout ce que vous avez déjà traduit est gardé sur cet appareil, et revient sans connexion.","Diksyonè li yo ak tradiksyon moun fè yo sou entènèt. Tout sa w te deja tradui kenbe sou aparèy sa a, epi l tounen san koneksyon."):
        T("Try one word at a time, check the spelling, or choose the language it is in.","Essayez un mot à la fois, vérifiez l’orthographe, ou choisissez la langue dans laquelle il est écrit.","Eseye yon mo alafwa, verifye òtograf la, oswa chwazi lang li ekri a.")}),
      !off&&errs.length?h("p.small.muted",{id:"ip-silent",text:errs.map(function(x){return errText(x.e,x.who);}).join(" ")}):null]);}
  if(n<=5)one(function(){return dict(q,from,to);},function(r){if(!r)return null;var t=trDict(r);if(t)setBest(RANK.dict,t.text,T("From the dictionary · Wiktionary","D’après le dictionnaire · Wiktionnaire","Dapre diksyonè a · Wiktionary"),t.note);
      var s=section("ip-dict",T("Dictionary","Dictionnaire","Diksyonè"),"Wiktionary");s.dataset.o=n>2?3:1;s.body.appendChild(h("div.ip-word",null,[h("b",{lang:from,text:r.formOf||r.word}),r.formOf?h("span.small.muted",{text:" → "+r.lemma}):null]));
      s.body.appendChild(senseRows(r));var nt=dictNote(r);if(nt)s.body.appendChild(nt);
      s.body.appendChild(source(T("Written by Wiktionary's editors.","Écrit par les rédacteurs du Wiktionnaire.","Se editè Wiktionary yo ki ekri l."),r.url));return s;},"Wiktionary");
  if(n<=8)one(function(){return names(q,from,to);},function(list){if(!list||!list.length)return null;setBest(RANK.names,list[0].tgt,T("Its name · Wikidata","Son nom · Wikidata","Non li · Wikidata"));
      var s=section("ip-names",T("Names and things","Noms et choses","Non ak bagay"),"Wikidata");s.dataset.o=2;
      list.forEach(function(x){s.body.appendChild(h("div.ip-name",null,[h("div.ip-name-a",null,[h("b",{lang:from,text:x.src}),x.srcDesc?h("span.small.muted",{text:" · "+x.srcDesc}):null]),
        h("div.ip-name-b",null,[LV.ui.key(h("span",{lang:to,text:x.tgt}),function(){LV.copy(x.tgt);},"small ip-term",{"data-tip":T("Press to copy it","Appuyez pour le copier","Peze pou kopye l")}),x.tgtDesc?h("span.small.muted",{lang:to,text:" "+x.tgtDesc}):null,
          h("a.small",{href:x.url,target:"_blank",rel:"noopener noreferrer",text:" ↗"})])]));});
      s.body.appendChild(source(T("The names each language gives it, entered by Wikidata's editors.","Les noms que chaque langue lui donne, saisis par les rédacteurs de Wikidata.","Non chak lang ba li, editè Wikidata yo mete yo."),""));return s;},"Wikidata");
  one(function(){return said(q,from,to);},function(list){if(!list||!list.length)return null;var ex=list.filter(function(x){return x.exact;})[0];
      if(ex)setBest(RANK.said,ex.tr[0].text,T("Translated by a person · Tatoeba","Traduit par une personne · Tatoeba","Yon moun tradui l · Tatoeba"));
      var s=section("ip-said",T("Sentences people translated","Phrases traduites par des gens","Fraz moun tradui"),"Tatoeba");s.dataset.o=ex?0:4;
      list.slice(0,ex?4:5).forEach(function(x){s.body.appendChild(h("div.ip-pair"+(x.exact?".ip-exact":""),null,[h("p.ip-a",{lang:from},[h("a",{href:"https://tatoeba.org/sentences/show/"+x.id,target:"_blank",rel:"noopener noreferrer",text:x.text})]),
        h("div.ip-b",null,x.tr.map(function(t){return h("p",{lang:to},[h("span",{text:t.text}),t.owner?h("span.small.muted",{text:" · "+t.owner}):null]);}))]));});
      s.body.appendChild(source(T("Each sentence written by a person and translated by a person, under the CC BY 2.0 FR licence.","Chaque phrase écrite par une personne et traduite par une personne, sous licence CC BY 2.0 FR.","Chak fraz yon moun ekri epi yon moun tradui, anba lisans CC BY 2.0 FR."),"https://tatoeba.org/"));return s;},"Tatoeba");
  one(function(){return memory(q,from,to);},function(list){if(!list||!list.length)return null;var top=list[0];if(top.match>=97)setBest(RANK.memory,top.tr,T("Translated by people · MyMemory","Traduit par des gens · MyMemory","Moun tradui l · MyMemory"));
      var s=section("ip-mem",T("Translation memory","Mémoire de traduction","Memwa tradiksyon"),"MyMemory");s.dataset.o=top.match>=97?1:5;
      list.forEach(function(m){s.body.appendChild(h("div.ip-pair",null,[h("p.ip-a",{lang:from,text:m.seg}),h("div.ip-b",null,h("p",{lang:to},[h("span",{text:m.tr}),h("span.small.muted",{text:" · "+T(m.match+"% alike",m.match+" % semblable",m.match+"% sanble",LV.w("{0}% alike",m.match))+(m.by?" · "+m.by:"")})]))]));});
      s.body.appendChild(source(T("Translations people made, kept by MyMemory; the machine translations it also holds are left out.","Des traductions faites par des gens, gardées par MyMemory ; les traductions automatiques qu’il garde aussi sont écartées.","Tradiksyon moun fè, MyMemory kenbe yo; tradiksyon machin li kenbe tou yo retire."),"https://mymemory.translated.net/"));return s;},"MyMemory");
  if(n>=2)one(function(){return rules(q,from,to);},function(r){if(!r||!r.text)return null;setBest(RANK.rules,r.text,T("A draft by rules · Apertium","Un brouillon par règles · Apertium","Yon bouyon dapre règ · Apertium"));
      var s=section("ip-rules",T("A draft by rules","Un brouillon par règles","Yon bouyon dapre règ"),"Apertium");s.dataset.o=6;
      s.body.appendChild(h("p.ip-draft",{lang:to,text:r.text}));s.body.appendChild(h("div.ip-row",null,[copyKey(r.text)]));
      s.body.appendChild(source(T("Apertium translates by the dictionaries and grammar rules linguists write by hand, with no model: a rough draft, to check."+(r.via?" Through "+lname(r.via)+", for want of direct rules.":""),
        "Apertium traduit d’après les dictionnaires et les règles de grammaire que des linguistes écrivent à la main, sans modèle : un brouillon, à vérifier."+(r.via?" En passant par "+frArt(r.via)+lname(r.via)+", faute de règles directes.":""),
        "Apertium tradui dapre diksyonè ak règ gramè lengwis ekri alamen, san modèl: yon bouyon, pou verifye."+(r.via?" Pa mwayen "+lname(r.via)+", paske pa gen règ dirèk.":""),
        LV.five()?LV.w("Apertium translates by the dictionaries and grammar rules linguists write by hand, with no model: a rough draft, to check.")+(r.via?LV.w(" Through {0}, for want of direct rules.",lname(r.via)):""):null),"https://www.apertium.org/"));return s;},"Apertium");
  if(n>=2){var ws=[];(nfc(q).match(/[A-Za-z\u00c0-\u024f\u1e00-\u1eff'’-]+/g)||[]).forEach(function(x){x=x.replace(/^['’-]+|['’-]+$/g,"");if(x&&ws.indexOf(x)<0&&ws.length<24)ws.push(x);});
    if(ws.length>=2){var s=section("ip-words",T("Word by word","Mot à mot","Mo pa mo"),"Wiktionary");s.dataset.o=7;var spot=h("div.ip-spot",{id:"ip-spot"});
      s.body.appendChild(h("p.small.muted",{text:T("Press a word to look it up on its own.","Appuyez sur un mot pour le chercher seul.","Peze yon mo pou chèche l poukont li.")}));
      s.body.appendChild(h("div.ip-terms",null,ws.map(function(x){var k=LV.ui.key(h("span",{lang:from,text:x}),function(){[].forEach.call(s.querySelectorAll(".ip-wk.on"),function(o){o.classList.remove("on");});k.classList.add("on");
          LV.clear(spot);spot.appendChild(h("p.small.muted",{text:T("Looking…","Recherche…","N ap chèche…")}));
          dict(x,from,to).then(function(r){if(!k.classList.contains("on"))return;LV.clear(spot);if(!r){spot.appendChild(h("p.small.muted",{text:T("Not in the dictionary as it is written; it may be a form of another word.","Pas dans le dictionnaire tel qu’il est écrit ; c’est peut-être une forme d’un autre mot.","Li pa nan diksyonè a jan l ekri a; petèt se yon fòm yon lòt mo.")}));return;}
            spot.appendChild(senseRows(r,4));var nt=dictNote(r);if(nt)spot.appendChild(nt);spot.appendChild(source("",r.url));},function(e){LV.clear(spot);spot.appendChild(h("p.small.muted",{text:errText(e,"Wiktionary")}));});},"small ip-wk");return k;})));
      s.body.appendChild(spot);place(s);}}
  if(!left){wait.remove();out.appendChild(nothing());}}

/* ---------- the answer at the head of a search: the best of the dictionary, or a person's translation, and the way into the room ---------- */
function card(a){var c=h("section.answer.ip-card",{id:"ip-card","aria-label":"Interpres"});
  var head=h("div.q",{text:"Interpres · "+(a.from?lname(a.from,true):"…")+" → "+lname(a.to,true)}),big=h("div.big",{lang:a.from||"",text:a.text}),body=h("div.ip-cbody",null,h("p.small.muted",{text:T("Looking it up…","Recherche…","N ap chèche…")}));
  var open=LV.ui.key(T("Open in Interpres ›","Ouvrir dans Interpres ›","Louvri nan Interpres ›"),function(){LV.go("interpres",{q:a.text,from:c.__from||a.from||"",to:a.to});},"tiny primary",{id:"ip-open","data-tip":T("Every sense, sentences people translated, and more","Chaque sens, des phrases traduites par des gens, et plus","Chak sans, fraz moun tradui, ak plis ankò")});
  c.appendChild(head);c.appendChild(big);c.appendChild(body);c.appendChild(h("div.ip-row",null,[open]));
  (a.from?Promise.resolve(a.from):guess(a.text,a.to)).then(function(from){c.__from=from;if(from===a.to){a.to=other(from);}head.textContent="Interpres · "+lname(from,true)+" → "+lname(a.to,true);big.setAttribute("lang",from);
    var n=count(a.text),fill=function(el,src,url){LV.clear(body);body.appendChild(el);body.appendChild(source(src,url));};
    var nothing=function(){LV.clear(body);body.appendChild(h("p.small.muted",{text:T("Nothing came back for this here. Interpres has more ways to look.","Rien n’est revenu pour cela ici. Interpres a d’autres façons de chercher.","Anyen pa tounen pou sa isit. Interpres gen lòt fason pou chèche.")}));};
    var sentence=function(){return said(a.text,from,a.to).then(function(list){var ex=(list||[]).filter(function(x){return x.exact;})[0];
      if(ex){fill(h("div.ip-cbest",{lang:a.to},[h("b",{text:ex.tr[0].text}),copyKey(ex.tr[0].text)]),T("Translated by a person · Tatoeba","Traduit par une personne · Tatoeba","Yon moun tradui l · Tatoeba"),"https://tatoeba.org/sentences/show/"+ex.id);return true;}return false;}).catch(function(){return false;});};
    var p=n<=5?dict(a.text,from,a.to).then(function(r){if(!r)return false;LV.clear(body);var seen={},few=r.senses.filter(function(x){var k=x.terms.map(function(t){return t.w;}).join("|");if(!k||seen[k])return false;seen[k]=1;return true;}).slice(0,3);
      body.appendChild(senseRows({senses:few,glosses:r.glosses.slice(0,1),to:r.to,from:r.from},3));
      var nt=dictNote(r);if(nt)body.appendChild(nt);body.appendChild(source(T("From the dictionary · Wiktionary","D’après le dictionnaire · Wiktionnaire","Dapre diksyonè a · Wiktionary"),r.url));return true;}).catch(function(){return false;}):Promise.resolve(false);
    var mem=function(){return memory(a.text,from,a.to).then(function(list){var m=(list||[])[0];if(m&&m.match>=97){fill(h("div.ip-cbest",{lang:a.to},[h("b",{text:m.tr}),copyKey(m.tr)]),T("Translated by people · MyMemory","Traduit par des gens · MyMemory","Moun tradui l · MyMemory"),"");return true;}return false;}).catch(function(){return false;});};
    var draft=function(){if(n<2)return Promise.resolve(false);return rules(a.text,from,a.to).then(function(r){if(!r||!r.text)return false;
      fill(h("div.ip-cbest",{lang:a.to},[h("b",{text:r.text}),copyKey(r.text)]),T("A draft by rules, to check · Apertium","Un brouillon par règles, à vérifier · Apertium","Yon bouyon dapre règ, pou verifye · Apertium"),"");return true;}).catch(function(){return false;});};
    p.then(function(ok){return ok||sentence();}).then(function(ok){return ok||(n>1?mem():false);}).then(function(ok){return ok||draft();}).then(function(ok){if(!ok)nothing();});});
  return c;}

/* ---------- the room ---------- */
function recent(){var r=LV.S.ipRecent;return Array.isArray(r)?r.filter(function(x){return x&&x.q;}):[];}
function remember(q,from,to){var list=recent().filter(function(x){return !(x.q===q&&x.from===from&&x.to===to);});list.unshift({q:q,from:from,to:to});LV.S.ipRecent=list.slice(0,12);LV.save();}
LV.ui.interpres=function(m,p){var UI=LV.ui,v=h("div.view.interpres");m.appendChild(v);document.title="Interpres · Clavis";
  v.appendChild(h("header.ip-top",null,[h("div.eyebrow",{text:"Interpres"}),
    h("h1.h1",{text:T("Translate, with the words people wrote","Traduire, avec les mots que des gens ont écrits","Tradui, ak mo moun te ekri")}),
    h("p.small.muted.ip-lede",{text:T("Dictionaries, sentences translated by people, and translation memories. No model and no guesswork: every answer says who wrote it.",
      "Des dictionnaires, des phrases traduites par des gens et des mémoires de traduction. Aucun modèle, rien de deviné : chaque réponse dit qui l’a écrite.",
      "Diksyonè, fraz moun tradui ak memwa tradiksyon. Pa gen modèl, pa gen devinèt: chak repons di ki moun ki ekri l.")})]));
  var to0=L[p.to]?p.to:L[LV.S.ipTo]?LV.S.ipTo:(LV.lang()==="en"?"fr":"en"),from0=L[p.from]?p.from:(p.q?"auto":(L[LV.S.ipFrom]||LV.S.ipFrom==="auto"?LV.S.ipFrom:"auto"));
  function sel(id,val,auto,label){var s=h("select.field.ip-sel",{id:id,"aria-label":label});if(auto)s.appendChild(h("option",{value:"auto",text:T("Find the language","Trouver la langue","Jwenn lang lan")}));
    ORDER.forEach(function(c){s.appendChild(h("option",{value:c,text:lname(c,true)}));});s.value=val;return s;}
  var fromS=sel("ip-from",from0,true,T("From","De","Soti nan")),toS=sel("ip-to",to0,false,T("Into","Vers","Nan"));
  var text=h("textarea.field.ip-text",{id:"ip-text",rows:"3",maxlength:"1500",spellcheck:"true",placeholder:T("A word, a few words or a sentence","Un mot, quelques mots ou une phrase","Yon mo, kèk mo oswa yon fraz"),"aria-label":T("What to translate","Ce qu’il faut traduire","Sa pou tradui")});
  if(p.q)text.value=p.q;
  var found=h("p.small.muted.ip-found",{id:"ip-found",hidden:true}),out=h("div.ip-out",{id:"ip-out","aria-live":"polite"}),rec=h("div.ip-recent",{id:"ip-recent"});
  var swap=UI.key("⇄",function(){var f=fromS.value==="auto"?(fromS.__found||""):fromS.value,t=toS.value,b=out.querySelector(".ip-best-t");if(!f||f===t){f=other(t);}
      fromS.value=t;toS.value=f;if(b&&b.textContent)text.value=b.textContent;keep();if(text.value.trim())go();},"small ip-swap",{id:"ip-swap","aria-label":T("Swap the languages","Inverser les langues","Chanje lang yo de bò"),"data-tip":T("Swap the languages","Inverser les langues","Chanje lang yo de bò")});
  var form=h("form.card.ip-form",{on:{submit:function(e){e.preventDefault();go();}}},[
    h("div.ip-langs",null,[h("label.ip-l",null,[h("span.small.muted",{text:T("From","De","Soti nan")}),fromS]),swap,h("label.ip-l",null,[h("span.small.muted",{text:T("Into","Vers","Nan")}),toS])]),
    text,h("div.ip-row",null,[h("button.key.primary",{type:"submit",id:"ip-go"},T("Translate","Traduire","Tradui")),
      UI.key(T("Clear","Effacer","Efase"),function(){text.value="";LV.clear(out);found.hidden=true;drawRecent();text.focus();setAddr(null);},"small",{id:"ip-clear"})])]);
  v.appendChild(form);v.appendChild(found);v.appendChild(out);v.appendChild(rec);
  text.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();go();}});
  fromS.addEventListener("change",function(){keep();if(text.value.trim())go();});toS.addEventListener("change",function(){keep();if(text.value.trim())go();});
  function keep(){LV.S.ipFrom=fromS.value;LV.S.ipTo=toS.value;LV.save();acMark();}
  /* build 184: autocorrect puts right what is typed here only when it is written in English, French or Kreyòl (from a language chosen as
     one of them); from any other language, or while the language is still to be found, the words are left as typed */
  function acMark(){text.setAttribute("data-ac",/^(en|fr|ht)$/.test(fromS.value)?"on":"off");}
  acMark();
  function drawRecent(){LV.clear(rec);if(text.value.trim())return;var list=recent();if(!list.length)return;
    rec.appendChild(h("div.ip-glance",null,[h("span.ip-gl",{text:T("Recently","Récemment","Dènyèman")})].concat(list.slice(0,10).map(function(x){
      return UI.key(x.q+" · "+(x.from==="auto"?"…":x.from.toUpperCase())+"→"+x.to.toUpperCase(),function(){text.value=x.q;if(L[x.from])fromS.value=x.from;toS.value=x.to;go();},"small",{"data-tip":lname(x.from,true)+" → "+lname(x.to,true)});}))));}
  function go(){acMark();var q=nfc(text.value).trim();if(!q){text.focus();return;}LV.clear(rec);var to=toS.value;
    (fromS.value==="auto"?guessAll(q,to):Promise.resolve({code:fromS.value,alts:[]})).then(function(g){var from=g.code;if(!v.isConnected)return;fromS.__found=from;found.hidden=true;LV.clear(found);
      if(fromS.value==="auto"){var note=T("Found: "+lname(from,true)+".","Langue trouvée : "+lname(from)+".","Lang ki jwenn: "+lname(from)+".",LV.w("Found: {0}.",lname(from)));
        if(from===to){to=other(from);toS.value=to;note+=" "+T("It is already in "+lname(from)+", so into "+lname(to)+".","C’est déjà en "+lname(from)+", donc vers "+frArt(to)+lname(to)+".","Li deja an "+lname(from)+", kidonk nan "+lname(to)+".",LV.w("It is already in {0}, so into {1}.",lname(from),lname(to)));}
        found.appendChild(document.createTextNode(note));
        if(g.alts.length){found.appendChild(document.createTextNode(" "+T("Or:","Ou :","Oswa:")+" "));g.alts.forEach(function(c){found.appendChild(UI.key(lname(c,true),function(){fromS.value=c;keep();go();},"tiny ip-alt",{"data-lang":c,"data-tip":T("Translate it from "+lname(c,true)+" instead","Le traduire plutôt depuis "+frArt(c)+lname(c),"Tradui l pito soti nan "+lname(c),LV.w("Translate it from {0} instead",lname(c)))}));});}
        found.hidden=false;}
      else if(from===to){LV.toast(T("Choose two different languages.","Choisissez deux langues différentes.","Chwazi de lang diferan."));return;}
      text.setAttribute("lang",from);setAddr({q:q,from:fromS.value==="auto"?"":from,to:to});
      look(out,q,from,to,{reverse:function(t){text.value=t;fromS.value=to;toS.value=from;keep();go();},done:function(any){if(any)remember(q,fromS.value,to);}});});}
  drawRecent();if(p.q)go();else setTimeout(function(){try{text.focus({preventScroll:true});}catch(e){}},30);};

function answer(q){var a=ask(q);if(!a)return Promise.resolve(null);
  return (a.from?Promise.resolve(a.from):guess(a.text,a.to)).then(function(from){if(from===a.to)return null;return {kind:"translate",text:a.text,from:from,to:a.to};},function(){return null;});}
LV.interpres={ask:ask,answer:answer,guess:guess,card:card,dict:dict,names:names,said:said,memory:memory,rules:rules,route:route,lname:lname,
  _:{fold:fold,tops:tops,tpl:tpl,plain:plain,enTrans:enTrans,frTrans:frTrans,frDefs:frDefs,scoreLang:scoreLang,termsOfDefs:termsOfDefs,lemmaOfDefs:lemmaOfDefs}};
})();
