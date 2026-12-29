/* CLAVIS · THE SHARED PANELS IN FRENCH AND KREYÒL. The thoughts panel and the quiet screen are carried whole from
   Ingenium, as the family's are: the thoughts panel speaks English and French by itself, the quiet screen English. While
   Clavis is in French or Kreyòl, this layer shows their English lines in Clavis's language, the family's way (Carpe
   Diem's fr_engine): it changes only what is drawn (a line of text, and a field's placeholder, title and spoken label),
   never what is typed or kept (a thought's own words), and puts every line back the moment Clavis returns to English.
   Its words are in src/i18n/panels.js, keyed by the English line; lines built from a number or a time are read by the
   rules below. */
(function(){
"use strict";
var LV=window.LV,D=window.LV_PANELS||{},ATTR=["placeholder","title","aria-label"];
var NOT=".tc-item-t,.tc-nudge-t,textarea,input,select,[contenteditable]";      /* a thought's own words, and fields */
var DAY={Monday:"lendi",Tuesday:"madi",Wednesday:"mèkredi",Thursday:"jedi",Friday:"vandredi",Saturday:"samdi",Sunday:"dimanch",
  Mon:"len",Tue:"mad",Wed:"mèk",Thu:"jed",Fri:"van",Sat:"sam",Sun:"dim"};
var MON={January:"janvye",February:"fevriye",March:"mas",April:"avril",May:"me",June:"jen",July:"jiyè",August:"out",September:"septanm",
  October:"oktòb",November:"novanm",December:"desanm",Jan:"jan",Feb:"fev",Mar:"mas",Apr:"avr",Jun:"jen",Jul:"jiy",Aug:"out",Sep:"sep",Oct:"okt",Nov:"nov",Dec:"des"};
function word(k,l){var e=D[k];return e&&e[l]!=null?e[l]:null;}
/* a time the thoughts panel wrote in English (its own French it writes itself) */
function when(s,l){if(l!=="ht")return s;var w=word(s.trim(),l);if(w!=null)return w;
  return s.replace(/\b(today|tomorrow), /g,function(m,d){return word(d+", ",l)||m;})
    .replace(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g,function(d){return DAY[d];})
    .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g,function(m){return MON[m];});}
var RULES=[
  [/^(\d+) waiting\. Send each one where it belongs, or let it go\.$/,function(m,l){return m[1]+word(" waiting",l)+word(". Send each one where it belongs, or let it go.",l);}],
  [/^(\d+) in the Inbox$/,function(m,l){return m[1]+word(" in the Inbox",l);}],
  [/^(\d+) put away$/,function(m,l){return word("1 put away",l).replace(/^1/,m[1]);}],
  [/^All · (\d+)$/,function(m,l){return word("All · ",l)+m[1];}],
  [/^Suggested: (.+)$/,function(m,l){return word("Suggested: ",l)+(word(m[1],l)||m[1]);}],
  [/^It will come back to you (.+)$/,function(m,l){return word("It will come back to you ",l)+when(m[1],l);}],
  [/^It will come back (.+)$/,function(m,l){return word("It will come back ",l)+when(m[1],l);}],
  [/^(today|tomorrow), (.+)$/,function(m,l){return when(m[0],l);}],
  [/^(\S+) (Academic|Professional|Creative|Personal)$/,function(m,l){var w=word(m[2],l);return w?m[1]+" "+w:null;}]];
/* build 216: in English (US) the panels' English lines are shown in American spelling (LV.us), and put back in English (UK) */
function say(s,l){if(l==="us"){var u=LV.us(s);return u!==s?u:null;}var k=s.replace(/\s+/g," ").trim();if(!k)return null;var w=word(k,l);
  if(w==null)for(var i=0;i<RULES.length&&w==null;i++){var m=RULES[i][0].exec(k);if(m){try{w=RULES[i][1](m,l);}catch(e){w=null;}}}
  return w==null?null:s.replace(k,w);}
/* which language a panel should be shown in: the quiet screen in French and Kreyòl, the thoughts panel in Kreyòl */
function lang(root){var l=LV.lang();if(l==="en")return LV.code()==="en-US"?"us":null;return root.id==="lvQuiet"?l:(l==="ht"?"ht":null);}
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
LV.panelsLang={scan:all};
})();
