/* CLAVIS · THE SHARED PANELS IN CLAVIS'S LANGUAGE. The thoughts panel and the quiet screen are carried whole from
   Ingenium, as the family's are: the thoughts panel speaks English and French by itself, the quiet screen English. While
   Clavis is in another language, this layer shows their English lines in Clavis's language, the family's way (Carpe
   Diem's fr_engine): it changes only what is drawn (a line of text, and a field's placeholder, title and spoken label),
   never what is typed or kept (a thought's own words), and puts every line back the moment Clavis returns to English.
   Its words are in src/i18n/panels.js (French and Kreyòl) and src/i18n/five.json (Spanish, Portuguese, Italian, Dutch and
   German, build 224), keyed by the English line; lines built from a number or a time are read by the rules below. */
(function(){
"use strict";
var LV=window.LV,D=window.LV_PANELS||{},ATTR=["placeholder","title","aria-label"];
var F5=window.LV_FIVE||{is:function(){return false;},word:function(){return null;}};
var NOT=".tc-item-t,.tc-nudge-t q,textarea,input,select,[contenteditable]";      /* a thought's own words, and fields; build 224: a reminder's own line is the panel's, only the thought it quotes is not */
var DAY={Monday:"lendi",Tuesday:"madi",Wednesday:"mèkredi",Thursday:"jedi",Friday:"vandredi",Saturday:"samdi",Sunday:"dimanch",
  Mon:"len",Tue:"mad",Wed:"mèk",Thu:"jed",Fri:"van",Sat:"sam",Sun:"dim"};
var MON={January:"janvye",February:"fevriye",March:"mas",April:"avril",May:"me",June:"jen",July:"jiyè",August:"out",September:"septanm",
  October:"oktòb",November:"novanm",December:"desanm",Jan:"jan",Feb:"fev",Mar:"mas",Apr:"avr",Jun:"jen",Jul:"jiy",Aug:"out",Sep:"sep",Oct:"okt",Nov:"nov",Dec:"des"};
function word(k,l){if(F5.is(l))return F5.word(l,k);var e=D[k];return e&&e[l]!=null?e[l]:null;}
/* build 224: a line built from a number or a time: its words in the five (src/i18n/five.json), or in Kreyòl from here; {0}, {1} are the values */
var HTL={"{0} caught today":"{0} note jodi a","{0} caught today, all sorted.":"{0} note jodi a, tout ranje.","Let all {0} go?":"Kite tout {0} yo ale?",
  "You put a thought away {0}:":"Ou te mete yon panse sou kote {0}:","A thought you asked to come back to:":"Yon panse ou te vle tounen sou li:",
  "A thought you asked to come back to, from {0}:":"Yon panse ou te vle tounen sou li, ou te note l {0}:",
  "{0} thoughts are waiting in the Inbox: {1}.":"{0} panse ap tann nan Bwat la: {1}.","The oldest ({0}) has waited {1}:":"Pi ansyen an ({0}) ap tann depi {1}:",
  "on {0}":"jou ki te {0}","{0} put away":"{0} mete sou kote","{0} waiting":"{0} k ap tann"};
function put(l,k){var v=[].slice.call(arguments,2),s=F5.is(l)?word(k,l):HTL[k];return s==null?null:s.replace(/\{(\d)\}/g,function(m,i){return v[+i]==null?"":String(v[+i]);});}
function one(l,n,k){return F5.is(l)&&+n===1?word(k.replace("{0}","1"),l)||put(l,k,n):put(l,k,n);}
/* how long ago, and how long it has waited: the panel writes "5 minutes ago", "yesterday", "just now" or a day of the month */
var UN={minute:"minit",hour:"èdtan",day:"jou",week:"semèn"};
function ago(s,l){var w=word(s,l),m;if(w!=null)return w;m=/^(\d+) (minute|hour|day|week)s? ago$/.exec(s);
  if(m)return l==="ht"?"sa gen "+m[1]+" "+UN[m[2]]:new Intl.RelativeTimeFormat(LV.loc()).format(-m[1],m[2]);
  return /^(?:\d|[A-Z])/.test(s)?put(l,"on {0}",when(s,l)):null;}
function waited(s,l){var w=word(s,l),m;if(w!=null)return w;m=/^(\d+) (hour|day)s?$/.exec(s);
  return !m?null:l==="ht"?m[1]+" "+UN[m[2]]:new Intl.NumberFormat(LV.loc(),{style:"unit",unit:m[2],unitDisplay:"long"}).format(+m[1]);}
var SPH={academic:"Academic",professional:"Professional",creative:"Creative",personal:"Personal"};
/* "2 academic, 1 professional": each part of a life by its own name, its number after it, so no word has to agree with it */
function parts(s,l){return s.split(", ").map(function(x){var m=/^(\d+) (\w+)$/.exec(x);return m?(word(SPH[m[2]],l)||m[2])+" "+m[1]:x;}).join(", ");}
/* a time the thoughts panel wrote in English (its own French it writes itself) */
function when(s,l){if(F5.is(l))return s.replace(/^(today|tomorrow), /,function(m,d){return word(d+", ",l)||m;});   /* build 224: its date and time are in the language already */
  if(l!=="ht")return s;var w=word(s.trim(),l);if(w!=null)return w;
  return s.replace(/\b(today|tomorrow), /g,function(m,d){return word(d+", ",l)||m;})
    .replace(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g,function(d){return DAY[d];})
    .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g,function(m){return MON[m];})
    .replace(/^(dimanch|lendi|madi|mèkredi|jedi|vandredi|samdi), (?=\d)/,"$1 ");}   /* dimanch 3 janvye, as Haiti writes it */
var RULES=[
  [/^(\d+) waiting\. Send each one where it belongs, or let it go\.$/,function(m,l){return m[1]+word(" waiting",l)+word(". Send each one where it belongs, or let it go.",l);}],
  [/^(\d+) in the Inbox$/,function(m,l){return m[1]+word(" in the Inbox",l);}],
  [/^(\d+) put away$/,function(m,l){return +m[1]===1?word("1 put away",l):put(l,"{0} put away",m[1]);}],
  /* build 224: these were English in Kreyòl too */
  [/^(\d+) waiting · (\d+) caught today\. Send each one where it belongs, or let it go\.$/,function(m,l){return m[1]+word(" waiting",l)+" · "+one(l,m[2],"{0} caught today")+word(". Send each one where it belongs, or let it go.",l);}],
  [/^Nothing is waiting\. (\d+) caught today, all sorted\.$/,function(m,l){return word("Nothing is waiting.",l)+" "+one(l,m[1],"{0} caught today, all sorted.");}],
  [/^(\d+) caught today$/,function(m,l){return one(l,m[1],"{0} caught today");}],
  [/^(Catch a thought|Bring back your thought) \((.+)\)$/,function(m,l){return word(m[1],l)+" ("+m[2].split(", ").map(function(x){return say(x,l)||x;}).join(", ")+")";}],
  [/^Let all (\d+) go\?$/,function(m,l){return put(l,"Let all {0} go?",m[1]);}],
  [/^You put a thought away (.+):$/,function(m,l){return put(l,"You put a thought away {0}:",ago(m[1],l)||m[1]);}],
  [/^A thought you asked to come back to(?:, from (.+))?:$/,function(m,l){return m[1]?put(l,"A thought you asked to come back to, from {0}:",ago(m[1],l)||m[1]):put(l,"A thought you asked to come back to:");}],
  [/^(One thought is waiting in the Inbox\.|(\d+) thoughts are waiting in the Inbox: (.+)\.) Your oldest (\w+) one has waited (.+):$/,function(m,l){
    return (m[2]?put(l,"{0} thoughts are waiting in the Inbox: {1}.",m[2],parts(m[3],l)):word(m[1],l))+" "+put(l,"The oldest ({0}) has waited {1}:",word(SPH[m[4]],l)||m[4],waited(m[5],l)||m[5]);}],
  [/^(\d+ (?:minute|hour|day|week)s? ago)$/,function(m,l){return ago(m[1],l);}],
  [/^⏰ (.+)$/,function(m,l){var w=word(m[1],l)||when(m[1],l);return w===m[1]?null:"⏰ "+w;}],   /* a time, or how often the panel reminds */
  [/^All · (\d+)$/,function(m,l){return word("All · ",l)+m[1];}],
  [/^Suggested: (.+)$/,function(m,l){return word("Suggested: ",l)+(word(m[1],l)||m[1]);}],
  [/^It will come back to you (.+)$/,function(m,l){return word("It will come back to you ",l)+when(m[1],l);}],
  [/^It will come back (.+)$/,function(m,l){return word("It will come back ",l)+when(m[1],l);}],
  [/^(today|tomorrow), (.+)$/,function(m,l){return when(m[0],l);}],
  [/^(.+) · (\d+)$/,function(m,l){var w=say(m[1],l);return w==null?null:w+" · "+m[2];}],
  [/^(\S+) (Academic|Professional|Creative|Personal)$/,function(m,l){var w=word(m[2],l);return w?m[1]+" "+w:null;}]];
/* build 216: in English (US) the panels' English lines are shown in American spelling (LV.us), and put back in English (UK) */
function say(s,l){if(l==="us"){var u=LV.us(s);return u!==s?u:null;}var k=s.replace(/\s+/g," ").trim();if(!k)return null;var w=word(k,l);
  if(w==null)for(var i=0;i<RULES.length&&w==null;i++){var m=RULES[i][0].exec(k);if(m){try{w=RULES[i][1](m,l);}catch(e){w=null;}}}
  return w==null?null:s.replace(k,w);}
/* which language a panel should be shown in: the quiet screen in every language but English, the thoughts panel in every one but the two it speaks itself */
function lang(root){var l=LV.lang();if(l==="en")return LV.code()==="en-US"?"us":null;return root.id==="lvQuiet"||l!=="fr"?l:null;}
function text(n,l){if(n.__lvOut!=null&&n.nodeValue===n.__lvOut)return;var src=n.nodeValue,o=l?say(src,l):null;
  if(o!=null&&o!==src){n.__lvIn=src;n.__lvOut=o;n.nodeValue=o;}}
function undo(n){if(n.__lvOut!=null&&n.nodeValue===n.__lvOut)n.nodeValue=n.__lvIn;n.__lvIn=n.__lvOut=null;}
function attrs(el,l){var m=el.__lvA||(el.__lvA={});ATTR.forEach(function(a){if(!el.hasAttribute(a))return;var v=el.getAttribute(a),r=m[a];
  if(!l){if(r&&v===r.o)el.setAttribute(a,r.i);delete m[a];return;}
  if(r&&v===r.o)return;var o=say(v,l);if(o!=null&&o!==v){m[a]={i:v,o:o};el.setAttribute(a,o);}});}
function scan(root){var l=lang(root),w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),n=root;
  do{if(n.nodeType===3){var p=n.parentElement;if(p&&p.closest(NOT))continue;if(l)text(n,l);else undo(n);}
    else if(n.nodeType===1)attrs(n,l);}while((n=w.nextNode()));}
var roots=[],busy=false;
function isRoot(el){return el&&el.nodeType===1&&(el.id==="lvQuiet"||el.id==="fab-thought"||el.classList.contains("tc-el"));}
function watch(root){if(roots.indexOf(root)>=0)return;roots.push(root);
  new MutationObserver(function(){if(busy)return;busy=true;try{scan(root);}finally{busy=false;}})
    .observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
  busy=true;try{scan(root);}finally{busy=false;}}
function outer(r){return !r.parentElement||!r.parentElement.closest("#lvQuiet,.tc-el");}     /* a panel's own outermost part */
function find(){LV.qsa("#lvQuiet,#fab-thought,.tc-el").forEach(function(r){if(outer(r))watch(r);});}
function all(){busy=true;try{roots.forEach(function(r){if(r.isConnected)scan(r);});}finally{busy=false;}}
function start(){find();new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType!==1)return;if(isRoot(n)&&outer(n))watch(n);else if(!n.closest("#lvQuiet,.tc-el"))[].forEach.call(n.querySelectorAll("#lvQuiet,#fab-thought,.tc-el"),function(r){if(outer(r))watch(r);});});});})
  .observe(document.body,{childList:true,subtree:true});
  LV.on("settings",function(k){if(k==="lang")all();});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
/* build 224: a panel's line shown outside it (its message at the foot of the page) */
LV.panelsLang={scan:all,say:function(s){var l=LV.lang();if(l==="en"||l==="fr"||typeof s!=="string")return s;var o=say(s,l);return o==null?s:o;}};
})();
