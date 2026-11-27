/* CLAVIS · THE AUTHOR STUDIO (build 131), with Troubleshoot first.
   Her words (26 November 2026): "I want an Author Studio with a troubleshooting page built into the Clavis app. I want full agency and
   Authorship over the Clavis app both inside of Ingenium and the Forge and in the Clavis app itself through the Author Studio".
   Built as Ingenium's Author Studio is (its r236, and Troubleshoot, its r329, both approved by her) and as Carpe Diem's is: a studio over
   the whole window, or docked at the right with Clavis live beside it; its top bar: All changes kept (with the count, flashing on every
   save), Show Clavis beside, Export all, Import all, Reset all, Close; its rail: Troubleshoot, The Editor, Words, Names, Look, Change log.
   - Troubleshoot: Check everything, in four groups (Clavis itself, your library, the connection and the sources, this device) with an
     analogue gauge for the whole; each line unfolds to say why and what to do; what went wrong (the script errors Clavis kept, newest
     first); say it in your own words, with what she ticks, saved as a file or copied. Clavis has no model to ask: nothing is sent.
   - Words: Edit words on the page (the studio docks; any words pressed in Clavis open a small editor beside them, and the press does
     nothing else); the rewrite is made in that place (the page, the Menu, a sheet, the bar) or everywhere, as she chooses; Find words
     searches every sentence Clavis says; Your words lists each rewrite with Rewrite and Restore. A rewrite is kept as the words it
     replaces and the words that replace them, in the language it was made in, and applied as Clavis starts and whenever a page draws
     them again; never inside what is hers or comes from a source: the search box's words, results, the reader's article, her library
     and history, her notes and thoughts, the Desk's apps.
   - Names: the app's name (in the bar, the door, the Menu and the window's title) and each room's.
   - Look: the gold thread by day and by night, the headings' letters and the text's letters; everything changes at once, behind it.
   - Change log: every change, newest first, each with Undo (an undo is itself logged, and can be undone); Export all writes the
     studio's changes to one file, Import all reads one back, Reset all returns Clavis to how it was built (the log keeps the reset,
     and its Undo brings everything back).
   Kept on this device (clavis_author), sealed with everything else when the sign-in is on (src/lock.js). An edition leaves the studio
   out (LV.edAllows("studio")), as Ingenium's editions leave out hers. */
(function(){
"use strict";
var LV=window.LV,UI=LV.ui,h=LV.h,T=LV.T,$=LV.$;
var KEY="clavis_author";
function blank(){return {v:1,words:[],look:{},log:[],note:"",ticks:{report:true,errors:true,device:true}};}
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||"null");if(o&&o.v===1){var b=blank();
  b.words=Array.isArray(o.words)?o.words.filter(okWord):[];b.look=okLook(o.look);b.log=Array.isArray(o.log)?o.log.slice(0,300):[];b.note=String(o.note||"");
  if(o.ticks&&typeof o.ticks==="object")b.ticks={report:o.ticks.report!==false,errors:o.ticks.errors!==false,device:o.ticks.device!==false};return b;}}catch(e){}return blank();}
function okWord(w){return w&&typeof w.from==="string"&&typeof w.to==="string"&&w.from.trim()&&typeof w.lang==="string"&&typeof w.scope==="string"&&w.id;}
var LOOK_KEYS=["goldDay","goldNight","head","text"];
function okLook(l){var o={};if(!l||typeof l!=="object")return o;
  if(/^#[0-9a-f]{6}$/i.test(l.goldDay||""))o.goldDay=l.goldDay.toLowerCase();if(/^#[0-9a-f]{6}$/i.test(l.goldNight||""))o.goldNight=l.goldNight.toLowerCase();
  if(HEAD[l.head]&&l.head!=="cormorant")o.head=l.head;if(TEXT[l.text]&&l.text!=="inter")o.text=l.text;return o;}
var HEAD={cormorant:null,cinzel:"'Clavis Cinzel','Cinzel',Georgia,serif",georgia:"Georgia,'Times New Roman',serif",serif:"ui-serif,'New York',Georgia,'Times New Roman',serif"};
var TEXT={inter:null,atkinson:"'Clavis Atkinson','Atkinson Hyperlegible',Verdana,Tahoma,sans-serif",georgia:"Georgia,'Times New Roman',serif",sans:"system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"};
var S=load();
function clone(o){return o==null?o:JSON.parse(JSON.stringify(o));}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){LV.toast(T("The studio could not keep this change on this device.","L’atelier n’a pas pu garder ce changement sur cet appareil.","Atelye a pa t ka kenbe chanjman sa a sou aparèy sa a."));}
  paintKept(true);}
function today(){return new Date().toISOString().slice(0,10);}
function clock(ms){try{return new Date(ms).toLocaleString(LV.loc(),{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});}catch(e){return new Date(ms).toISOString().slice(0,16).replace("T"," ");}}
function short(s,n){s=String(s||"").replace(/\s+/g," ").trim();n=n||60;return s.length>n?s.slice(0,n-1)+"…":s;}
function toast(m,ms){LV.toast(m,ms||3200);}
function allowed(){return !LV.edAllows||LV.edAllows("studio");}

/* ====================== the rewrites, applied wherever Clavis draws the words ====================== */
/* never inside what is hers or comes from a source */
var ZONES="script,style,noscript,template,iframe,svg,canvas,video,audio,[contenteditable=\"\"],[contenteditable=\"true\"],[contenteditable=\"plaintext-only\"],"+
  "#cv-studio,#cv-st-pop,#cv-st-hl,#cv-st-pickbar,.res,.reader article,ol.trail,.list .item,#cv-desk,.cv-fw,.tc-el,.sticky-panel,#sticky-pins,.qsc-screen,#cvLockDoor,"+
  ".cv-ed-wrap,.cv-tip,.toast,.suggest,.tv-sug,.lv-boot,#lv-boot";
var EXCL="textarea,select,"+ZONES;
var FIELDS="input,textarea,select";
var ATTRS=["placeholder","title","aria-label","data-tip"];
var MAP=null,DONE=new Map(),ADONE=new Map(),MO=null;
function index(){var L=LV.lang();MAP=new Map();S.words.forEach(function(r){if(r.lang!==L)return;var a=MAP.get(r.from);if(!a)MAP.set(r.from,a=[]);a.push(r);});}
function origOf(n){var d=DONE.get(n);return d?d.orig:n.nodeValue;}
/* where words stand: a sheet (by its own title as built), the bar, the side column, the door, the Desk's pill, Fontes, or a page */
function placeOf(n){var el=n.nodeType===1?n:n.parentElement;if(!el||!el.closest)return "*";
  var sh=el.closest(".sheet");if(sh){var t=sh.querySelector("#sheet-title"),tn=t&&t.firstChild;return "sheet:"+(tn&&tn.nodeType===3?origOf(tn):(t?t.textContent:"")).trim();}
  if(el.closest(".bar"))return "bar";if(el.closest(".fabs"))return "side";if(el.closest(".door"))return "door";if(el.closest("#cv-deskbar"))return "desk";
  if(el.closest(".fontes-room"))return "fontes";if(el.closest("main"))return "page:"+LV.route().path;return "*";}
var PAGES=function(){return {home:T("Home","Accueil","Akèy"),search:T("the results","les résultats","rezilta yo"),library:T("Your library","Votre bibliothèque","Bibliyotèk ou"),
  history:T("History","Historique","Istwa"),travel:T("Travel","Voyages","Vwayaj"),read:T("the reader","la liseuse","lektè a"),paper:T("a paper","un article","yon atik"),author:T("an author","un auteur","yon otè")};};
function placeLabel(p){if(!p||p==="*")return T("everywhere","partout","toupatou");
  if(p.indexOf("sheet:")===0)return T("the sheet “","la feuille « ","fèy “")+p.slice(6)+T("”"," »","”");
  if(p.indexOf("page:")===0){var k=p.slice(5);return (PAGES()[k]||k);}
  return {bar:T("the top bar","la barre du haut","ba anlè a"),side:T("the side keys","les touches du côté","bouton sou kote yo"),door:T("the welcome door","la porte d’accueil","pòt akèy la"),
    desk:T("the Desk’s pill","la pastille du Bureau","ti ba Biwo a"),fontes:"Fontes"}[p]||p;}
function choose(recs,n){var place=null,i;for(i=0;i<recs.length;i++){if(recs[i].scope==="*")continue;place=place||placeOf(n);if(recs[i].scope===place)return recs[i];}
  for(i=0;i<recs.length;i++)if(recs[i].scope==="*")return recs[i];return null;}
function fixText(n){if(!MAP||!MAP.size)return;var v=n.nodeValue;if(!v)return;var d=DONE.get(n);if(d&&v===d.now)return;
  var t=v.trim();if(!t||t.length>500)return;var recs=MAP.get(t);if(!recs){if(d)DONE.delete(n);return;}
  var p=n.parentElement;if(!p||p.closest(EXCL))return;var r=choose(recs,n);if(!r)return;
  var lead=/^\s*/.exec(v)[0],tail=/\s*$/.exec(v)[0],now=lead+r.to+tail;DONE.set(n,{id:r.id,orig:v,now:now});n.nodeValue=now;}
function fixAttrs(el){if(!MAP||!MAP.size||!el.getAttribute)return;for(var i=0;i<ATTRS.length;i++){var a=ATTRS[i],v=el.getAttribute(a);if(!v)continue;
  var rec=ADONE.get(el);if(rec&&rec[a]&&rec[a].now===v)continue;var recs=MAP.get(v.trim());if(!recs)continue;var r=choose(recs,el);if(!r)continue;
  if(!rec)ADONE.set(el,rec={});rec[a]={id:r.id,orig:v,now:r.to};el.setAttribute(a,r.to);}}
function walk(root){if(!MAP||!MAP.size||!root)return;if(root.nodeType===3){fixText(root);return;}if(root.nodeType!==1)return;
  if(root.closest&&root.closest(EXCL))return;fixAttrs(root);if(root.matches&&root.matches(FIELDS))return;
  var tw=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:function(n){if(n.nodeType===1){if(n.matches(EXCL))return NodeFilter.FILTER_REJECT;
    fixAttrs(n);return n.matches(FIELDS)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;}return NodeFilter.FILTER_ACCEPT;}});
  var list=[],n;while((n=tw.nextNode()))list.push(n);list.forEach(fixText);}
function onMut(list){if(!MAP||!MAP.size)return;for(var i=0;i<list.length;i++){var m=list[i];if(m.type==="characterData")fixText(m.target);
    else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j]);}
  if(MO)MO.takeRecords();title();}
function observe(){var need=S.words.length>0;if(need&&!MO&&document.body){MO=new MutationObserver(onMut);MO.observe(document.body,{childList:true,subtree:true,characterData:true});}
  else if(!need&&MO){MO.disconnect();MO=null;}}
/* the app's own name, in the window's title too */
function appName(){var L=LV.lang();for(var i=0;i<S.words.length;i++){var w=S.words[i];if(w.kind==="name"&&w.key==="app"&&w.lang===L)return w;}return null;}
var TITLE="";
function title(){var w=appName();if(!w||document.title===TITLE||document.title.indexOf(w.from)<0)return;TITLE=document.title.split(w.from).join(w.to);document.title=TITLE;}
function untitle(w){if(w&&w.key==="app"&&TITLE&&document.title===TITLE)document.title=TITLE.split(w.to).join(w.from);TITLE="";}
function prune(){DONE.forEach(function(d,n){if(!n.isConnected)DONE.delete(n);});ADONE.forEach(function(r,el){if(!el.isConnected)ADONE.delete(el);});}
function applyAll(){index();observe();if(document.body)walk(document.body);title();}
function unapply(id){untitle(findWord(id));DONE.forEach(function(d,n){if(d.id!==id)return;if(n.isConnected&&n.nodeValue===d.now)n.nodeValue=d.orig;DONE.delete(n);});
  ADONE.forEach(function(rec,el){for(var a in rec){if(rec[a].id!==id)continue;if(el.getAttribute(a)===rec[a].now)el.setAttribute(a,rec[a].orig);delete rec[a];}});
  if(MO)MO.takeRecords();}
function unapplyAll(){S.words.forEach(function(w){unapply(w.id);});}
function findWord(id){for(var i=0;i<S.words.length;i++)if(S.words[i].id===id)return S.words[i];return null;}

/* ====================== the change log, and every change undoable ====================== */
function log(e){e.lid=LV.uid("l");e.at=Date.now();S.log.unshift(e);if(S.log.length>300)S.log.length=300;}
function setWord(r,old){var before=null,rec;
  if(!old)for(var i=0;i<S.words.length;i++){var w=S.words[i];if(w.lang===r.lang&&w.from===r.from&&w.scope===r.scope&&(w.key||"")===(r.key||"")){old=w;break;}}
  if(old){before=clone(old);unapply(old.id);old.to=r.to;old.scope=r.scope;old.place=r.place||old.place||"";old.at=Date.now();rec=old;}
  else{rec={id:LV.uid("w"),kind:r.kind||"words",key:r.key||"",lang:r.lang,from:r.from,to:r.to,scope:r.scope,place:r.place||"",at:Date.now()};S.words.push(rec);}
  log({k:"word",id:rec.id,what:(rec.kind==="name"?T("Named: ","Nommé : ","Non: "):T("Rewritten: ","Réécrit : ","Reekri: "))+"“"+short(rec.from,40)+"” → “"+short(rec.to,40)+"”",before:before,after:clone(rec)});
  save();applyAll();return rec;}
function removeWord(id){var w=findWord(id);if(!w)return;var before=clone(w);unapply(id);S.words.splice(S.words.indexOf(w),1);
  log({k:"word",id:id,what:T("Restored: ","Rétabli : ","Retabli: ")+"“"+short(before.from,50)+"”",before:before,after:null});save();applyAll();}
function setLook(key,val){var before=S.look[key]==null?null:S.look[key];if(val==null||val===""){delete S.look[key];}else S.look[key]=val;
  var after=S.look[key]==null?null:S.look[key];if(before===after)return;
  log({k:"look",key:key,what:lookName(key)+": "+lookVal(key,after),before:before,after:after});save();applyLook();}
function snap(){return {words:clone(S.words),look:clone(S.look)};}
function undo(lid){var e=null;for(var i=0;i<S.log.length;i++)if(S.log[i].lid===lid){e=S.log[i];break;}if(!e||e.undone)return;
  if(e.k==="word"){var cur=findWord(e.id),now=cur?clone(cur):null;if(cur)unapply(cur.id);
    if(e.before){if(cur){for(var k in cur)delete cur[k];Object.assign(cur,clone(e.before));}else S.words.push(clone(e.before));}else if(cur)S.words.splice(S.words.indexOf(cur),1);
    e.undone=true;log({k:"word",id:e.id,what:T("Undone: ","Annulé : ","Anile: ")+e.what,before:now,after:e.before?clone(e.before):null});}
  else if(e.k==="look"){var nv=S.look[e.key]==null?null:S.look[e.key];if(e.before==null)delete S.look[e.key];else S.look[e.key]=e.before;
    e.undone=true;log({k:"look",key:e.key,what:T("Undone: ","Annulé : ","Anile: ")+e.what,before:nv,after:e.before});}
  else if(e.k==="snap"){var nowS=snap();unapplyAll();S.words=clone(e.before.words)||[];S.look=okLook(e.before.look);
    e.undone=true;log({k:"snap",what:T("Undone: ","Annulé : ","Anile: ")+e.what,before:nowS});}
  save();applyAll();applyLook();toast(T("Undone.","Annulé.","Anile."));paintRoom();}
function undoLast(){for(var i=0;i<S.log.length;i++)if(!S.log[i].undone){undo(S.log[i].lid);return;}toast(T("Nothing to undo.","Rien à annuler.","Pa gen anyen pou anile."));}
function changes(){return S.words.length+Object.keys(S.look).length;}

/* ====================== the look: the gold thread and the letters ====================== */
function lookName(k){return {goldDay:T("The gold thread, by day","Le fil d’or, le jour","Fil lò a, lajounen"),goldNight:T("The gold thread, by night","Le fil d’or, la nuit","Fil lò a, lannwit"),
  head:T("The headings’ letters","Les lettres des titres","Lèt tit yo"),text:T("The text’s letters","Les lettres du texte","Lèt tèks la")}[k]||k;}
function lookVal(k,v){if(v==null)return T("as built","d’origine","jan li te fèt la");if(k==="head"||k==="text")return fontName(k,v);return v;}
function fontName(k,v){return k==="head"?{cormorant:"Cormorant",cinzel:"Cinzel",georgia:"Georgia",serif:T("this device’s serif","l’empattement de cet appareil","seri aparèy sa a")}[v]||v
  :{inter:"Inter",atkinson:"Atkinson Hyperlegible",georgia:"Georgia",sans:T("this device’s sans-serif","le sans-empattement de cet appareil","san-seri aparèy sa a")}[v]||v;}
function rgb(hex){var m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex||"");return m?[parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)]:null;}
function hexOf(c){return "#"+c.map(function(x){x=Math.max(0,Math.min(255,Math.round(x)));return (x<16?"0":"")+x.toString(16);}).join("");}
function lighten(hex,t){var c=rgb(hex);return c?hexOf(c.map(function(x){return x+(255-x)*t;})):hex;}
function goldVars(hex,night){var c=rgb(hex);if(!c)return "";var s=c.join(","),a=function(x){return "rgba("+s+","+x+")";};
  var v="--gw:"+s+";--gold:"+hex+";--gold-hi:"+lighten(hex,.22)+";--q-rim:"+a(night?.46:.5)+";--q-rim-on:"+a(night?.66:.72)+";--q-ring:"+a(night?.16:.18)+";--i-ring:"+a(night?.16:.18)+
    ";--act-a:"+a(night?.14:.15)+";--act-b:"+a(.05)+";--act-press:"+a(night?.2:.22)+";--sep:"+a(night?.36:.4);
  if(night)v+=";--n-rim:"+a(.16)+";--n-rim2:"+a(.15)+";--n-rim3:"+a(.12);return v;}
function lookCss(){var L=S.look,css="";
  if(L.goldDay){css+='html:root[data-dress="day"][data-dress],html:root[data-dress="dusk"][data-dress]{'+goldVars(L.goldDay,false)+"}\n"+
    'html:root[data-dress="day"][data-dress] .bar,html:root[data-dress="dusk"][data-dress] .bar{background-image:linear-gradient(90deg,transparent,rgba(var(--gw),.5) 30%,rgba(var(--gw),.5) 70%,transparent)}\n';}
  if(L.goldNight){css+='html:root[data-dress="night"][data-dress]{'+goldVars(L.goldNight,true)+"}\n"+
    'html:root[data-dress="night"][data-dress] .bar{background-image:linear-gradient(90deg,transparent,rgba(var(--gw),.36) 30%,rgba(var(--gw),.36) 70%,transparent)}\n';}
  if(L.head&&HEAD[L.head])css+="html:root[data-dress]{--serif:"+HEAD[L.head]+"}\n";
  if(L.text&&TEXT[L.text])css+="html:root[data-dress]{--sans:"+TEXT[L.text]+";--read:"+TEXT[L.text]+"}\n";
  return css;}
function applyLook(){var css=lookCss(),el=document.getElementById("cv-st-look");
  if(!css){if(el)el.remove();return;}if(!el){el=document.createElement("style");el.id="cv-st-look";}el.textContent=css;document.head.appendChild(el);}
/* the gold as built, read from the page itself while the studio's own is not set */
function builtGold(night){var d=document.documentElement,dress=d.getAttribute("data-dress");
  if((night&&dress==="night")||(!night&&dress!=="night")){var el=document.getElementById("cv-st-look"),dis=el&&el.parentNode;if(dis)el.remove();
    var v=getComputedStyle(d).getPropertyValue("--gw").trim();if(dis)document.head.appendChild(el);var c=v.split(",").map(function(x){return +x;});if(c.length===3&&c.every(function(x){return x>=0&&x<=255;}))return hexOf(c);}
  return night?"#e2cda0":"#be9c5c";}

/* ====================== the studio itself ====================== */
var room=null,cur="trouble",docked=false,main=null,kept=null,railEl=null,opener=null;
var ICONS={
  trouble:'<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l3.5-4.5"/><circle cx="12" cy="15" r="1.3"/><path d="M6.5 15H5M19 15h-1.5M12 8V6.6"/>',
  editor:'<path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/>',
  words:'<path d="M4 18L8.5 6h1L14 18"/><path d="M5.6 14h6.8"/><path d="M15.5 12.5c.6-.9 1.5-1.4 2.6-1.4 1.6 0 2.4 1 2.4 2.6V18"/><path d="M20.5 15.2c-3.6-.2-5.5.6-5.5 1.6 0 .8.7 1.3 1.7 1.3 1.6 0 3.2-1 3.8-2.9"/>',
  names:'<path d="M3.5 12.5V5a1.5 1.5 0 0 1 1.5-1.5h7.5L21 12l-8.5 8.5z"/><circle cx="8" cy="8" r="1.4"/>',
  look:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.7 1.8-1.6 0-1.3-1.1-1.5-1.1-2.6 0-1 .8-1.6 1.8-1.6h2.1c2.2 0 3.9-1.7 3.9-4.1 0-4-3.8-7.1-8.5-7.1z"/><circle cx="7.6" cy="11" r="1.1"/><circle cx="10" cy="7.4" r="1.1"/><circle cx="14.6" cy="7.6" r="1.1"/>',
  log:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4.5v3.7h3.7"/><path d="M12 8v4.3l2.8 1.7"/>'};
function ic(k){var s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");
  s.setAttribute("stroke-width","1.7");s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");s.setAttribute("aria-hidden","true");s.setAttribute("focusable","false");s.innerHTML=ICONS[k]||"";return s;}
var SEAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.6"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4"/><path d="M8.6 15.4l6.8-6.8"/></svg>';
function ROOMS(){return [["trouble",T("Troubleshoot","Dépannage","Depanaj")],["editor",T("The Editor","L’éditeur","Editè a")],["words",T("Words","Mots","Mo")],
  ["names",T("Names","Noms","Non")],["look",T("Look","Apparence","Aparans")],["log",T("Change log","Journal des changements","Jounal chanjman yo")]];}

function open(which){if(!allowed()){toast(T("This copy of Clavis has no Author Studio.","Cette copie de Clavis n’a pas d’atelier de l’auteur.","Kopi Clavis sa a pa gen Atelye otè."));return;}
  if(which)cur=which;if(UI.closeSheet)UI.closeSheet();
  if(room){paintRail();paintRoom();focusRoom();return;}
  opener=document.activeElement;
  kept=h("span.st-kept",{id:"st-kept",role:"status"});
  var top=h("header.st-top",null,[h("div.st-brand",null,[h("span.st-seal",{html:SEAL}),h("h2.st-title#st-title",{text:T("Author Studio","Atelier de l’auteur","Atelye otè a")}),kept]),
    h("div.st-keys",null,[
      UI.key(T("Show Clavis beside","Montrer Clavis à côté","Montre Clavis bò kote"),function(){setDock(!docked);},"small",{id:"st-dock","aria-pressed":"false",title:T("Dock the studio at the right, with Clavis live beside it","Placer l’atelier à droite, Clavis vivant à côté","Mete atelye a adwat, ak Clavis vivan bò kote l")}),
      UI.key(T("Export all","Tout exporter","Ekspòte tout"),exportAll,"small",{id:"st-export",title:T("Every change the studio keeps, in one file","Chaque changement que garde l’atelier, en un seul fichier","Chak chanjman atelye a kenbe, nan yon sèl fichye")}),
      UI.key(T("Import all","Tout importer","Enpòte tout"),importAll,"small",{id:"st-import",title:T("Bring back a file made by Export all","Reprendre un fichier fait par Tout exporter","Reprann yon fichye Ekspòte tout te fè")}),
      UI.key(T("Reset all","Tout rétablir","Retabli tout"),function(){resetAll(this);},"small ghost",{id:"st-reset",title:T("Clavis as it was built; the log keeps the reset, and its Undo brings everything back","Clavis tel qu’il a été construit ; le journal garde le rétablissement, et son Annuler ramène tout","Clavis jan li te fèt la; jounal la kenbe retablisman an, e Anile li a remete tout")}),
      UI.key("✕",close,"small ghost",{id:"st-close","aria-label":T("Close the studio","Fermer l’atelier","Fèmen atelye a"),title:T("Close the studio","Fermer l’atelier","Fèmen atelye a")})])]);
  railEl=h("nav.st-rail",{role:"tablist","aria-label":T("The studio’s rooms","Les salles de l’atelier","Sal atelye a"),"aria-orientation":"vertical"});
  main=h("div.st-main",{id:"st-main",role:"tabpanel",tabindex:"-1"});
  room=h("section#cv-studio",{role:"dialog","aria-modal":"false","aria-labelledby":"st-title"},[top,h("div.st-shell",null,[railEl,main])]);
  document.body.appendChild(room);document.documentElement.classList.add("cv-studio-open");
  paintKept(false);paintRail();paintRoom();focusRoom();
  if(cur==="trouble"&&!TS.at)runAll();}
function close(){if(!room)return;pickOff();closePop();setDock(false,true);room.remove();room=null;main=null;kept=null;railEl=null;
  document.documentElement.classList.remove("cv-studio-open");
  if(opener&&opener.isConnected&&opener.focus)try{opener.focus({preventScroll:true});}catch(e){}opener=null;}
function setDock(on,quiet){docked=!!on&&!!room;var d=document.documentElement;d.classList.toggle("cv-st-docked",docked);
  if(room)room.classList.toggle("st-dock",docked);var b=$("st-dock");if(b){b.setAttribute("aria-pressed",docked?"true":"false");
    b.textContent=docked?T("Whole window","Toute la fenêtre","Tout fenèt la"):T("Show Clavis beside","Montrer Clavis à côté","Montre Clavis bò kote");}
  if(!quiet&&room)paintRoom();}
function focusRoom(){setTimeout(function(){var b=railEl&&railEl.querySelector('[aria-selected="true"]');if(b)try{b.focus({preventScroll:true});}catch(e){}},40);}
function paintKept(flash){if(!kept)return;var n=changes();LV.clear(kept);kept.appendChild(h("i",{"aria-hidden":"true"}));
  kept.appendChild(document.createTextNode(T("All changes kept","Tout est gardé","Tout chanjman kenbe")));
  kept.appendChild(h("span",{text:" · "+(n?LV.plural(n,"change","changes","changement","changements"):T("as built","d’origine","jan li te fèt la"))}));
  if(flash){kept.classList.add("flash");setTimeout(function(){if(kept)kept.classList.remove("flash");},700);}}
function paintRail(){if(!railEl)return;LV.clear(railEl);ROOMS().forEach(function(r){var on=r[0]===cur;
  var b=h("button.st-room",{type:"button",role:"tab",id:"st-r-"+r[0],"aria-selected":on?"true":"false",tabindex:on?"0":"-1","aria-controls":"st-main","aria-label":r[1],title:r[1],
    on:{click:function(){go(r[0]);},keydown:railKey}},[ic(r[0]),h("span",{text:r[1]}),r[0]==="trouble"?h("span.st-new",{text:T("New","Nouveau","Nouvo")}):null]);railEl.appendChild(b);});}
function railKey(e){var ids=ROOMS().map(function(r){return r[0];}),i=ids.indexOf(cur),k=e.key;
  if(k==="ArrowDown"||k==="ArrowRight")i=(i+1)%ids.length;else if(k==="ArrowUp"||k==="ArrowLeft")i=(i-1+ids.length)%ids.length;else if(k==="Home")i=0;else if(k==="End")i=ids.length-1;else return;
  e.preventDefault();go(ids[i]);focusRoom();}
function go(which){cur=which;paintRail();paintRoom();if(which==="trouble"&&!TS.at)runAll();}
function pane(head,line,kids){var p=h("div.st-pane",null,[h("h3.st-h",{text:head}),line?h("p.st-line",{text:line}):null]);(kids||[]).forEach(function(k){if(k)p.appendChild(k);});return p;}
function paintRoom(){if(!main)return;var y=main.scrollTop;LV.clear(main);var f={trouble:paneTrouble,editor:paneEditor,words:paneWords,names:paneNames,look:paneLook,log:paneLog}[cur]||paneTrouble;
  try{main.appendChild(f());}catch(e){LV.err&&LV.err(e,"studio "+cur);main.appendChild(h("p.st-empty",{text:String(e&&e.message||e)}));}
  main.scrollTop=y;}

/* ---------- the Editor: what is being changed, and the room that changes it ---------- */
function paneEditor(){var kinds=[["words",T("Words on a page","Les mots d’une page","Mo sou yon paj"),T("Press any words Clavis says and write your own; on that page, in that sheet, or everywhere.","Appuyez sur n’importe quels mots de Clavis et écrivez les vôtres ; sur cette page, dans cette feuille, ou partout.","Peze nenpòt mo Clavis di epi ekri pa w; sou paj sa a, nan fèy sa a, oswa toupatou.")],
  ["names",T("A name","Un nom","Yon non"),T("The app’s own name, and the name of each room.","Le nom de l’app, et celui de chaque salle.","Non aplikasyon an, ak non chak sal.")],
  ["look",T("The look","L’apparence","Aparans lan"),T("The gold thread by day and by night, and the letters of the headings and the text.","Le fil d’or le jour et la nuit, et les lettres des titres et du texte.","Fil lò a lajounen ak lannwit, ak lèt tit yo ak tèks la.")],
  ["log",T("Undo something","Annuler quelque chose","Anile yon bagay"),T("Every change, newest first, each with Undo.","Chaque changement, le plus récent d’abord, chacun avec Annuler.","Chak chanjman, dènye a an premye, chak ak Anile.")]];
  var grid=h("div.st-kinds");kinds.forEach(function(k){grid.appendChild(h("button.st-kind",{type:"button",id:"st-k-"+k[0],on:{click:function(){go(k[0]);}}},[ic(k[0]),h("div",null,[h("b",{text:k[1]}),h("span",{text:k[2]})])]));});
  return pane(T("The Editor","L’éditeur","Editè a"),T("What are you changing? Each door opens the room that changes it. Everything here is kept on this device, undoable, and leaves alone what is yours: what you type and keep, your notes and thoughts, your library and history, the results and the sources’ words.","Que changez-vous ? Chaque porte ouvre la salle qui le change. Tout ici est gardé sur cet appareil, annulable, et laisse ce qui est à vous : ce que vous tapez et gardez, vos notes et pensées, votre bibliothèque et votre historique, les résultats et les mots des sources.","Kisa w ap chanje? Chak pòt louvri sal ki chanje l la. Tout bagay isit la kenbe sou aparèy sa a, ou ka anile l, epi li pa touche sa ki pou ou: sa ou tape ak sa ou kenbe, nòt ou ak panse ou, bibliyotèk ou ak istwa ou, rezilta yo ak mo sous yo."),[grid]);}

/* ---------- Words ---------- */
var FINDQ="",WORDS=null,editing=null;
function paneWords(){var p=pane(T("Words","Mots","Mo"),T("Every word Clavis says is yours to rewrite. Press Edit words on the page, then press any words in Clavis: a small editor opens beside them, and the press does nothing else.","Chaque mot que dit Clavis est à vous de réécrire. Appuyez sur Modifier les mots sur la page, puis sur n’importe quels mots de Clavis : un petit éditeur s’ouvre à côté, et l’appui ne fait rien d’autre.","Chak mo Clavis di, se ou ki ka reekri l. Peze Chanje mo sou paj la, epi peze nenpòt mo nan Clavis: yon ti editè louvri bò kote yo, e pèse a pa fè anyen lòt."));
  p.appendChild(h("div.st-keys",null,[UI.key(picking?T("Stop editing words","Arrêter de modifier les mots","Sispann chanje mo"):T("Edit words on the page","Modifier les mots sur la page","Chanje mo sou paj la"),function(){picking?pickOff():pickOn();},"primary",{id:"st-pick","aria-pressed":picking?"true":"false"})]));
  /* Find words */
  p.appendChild(h("h4.st-sec",null,[T("Find words","Trouver des mots","Chèche mo"),h("small",{text:T("every sentence Clavis says, in the language you are using","chaque phrase que dit Clavis, dans la langue choisie","chak fraz Clavis di, nan lang ou ap itilize a")})]));
  var q=h("input.field",{type:"search",id:"st-find",placeholder:T("A few words Clavis says…","Quelques mots que dit Clavis…","Kèk mo Clavis di…"),"aria-label":T("Find words","Trouver des mots","Chèche mo"),value:FINDQ});
  var out=h("div.st-list",{id:"st-found"});
  var run=LV.debounce?LV.debounce(function(){FINDQ=q.value;found(out);},180):function(){FINDQ=q.value;found(out);};
  q.addEventListener("input",run);p.appendChild(h("div.st-find",null,[q]));p.appendChild(out);if(FINDQ)found(out);
  /* Your words */
  var mine=S.words.filter(function(w){return w.kind!=="name";});
  p.appendChild(h("h4.st-sec",null,[T("Your words","Vos mots","Mo ou yo"),h("small",{text:mine.length?LV.plural(mine.length,"rewrite","rewrites","réécriture","réécritures"):""})]));
  var list=h("div.st-list",{id:"st-mine"});if(!mine.length)list.appendChild(h("p.st-empty",{text:T("No words rewritten yet.","Aucun mot réécrit pour l’instant.","Pa gen mo ki reekri ankò.")}));
  mine.slice().sort(function(a,b){return b.at-a.at;}).forEach(function(w){list.appendChild(wordRow(w));});p.appendChild(list);return p;}
function langName(l){return {en:"English",fr:"Français",ht:"Kreyòl"}[l]||l;}
function wordRow(w){var row=h("div.st-item",{"data-id":w.id},[h("div.st-was",null,[h("s",{text:w.from})]),h("div.st-now",{text:w.to}),
    h("div.st-where",{text:placeLabel(w.scope)+" · "+langName(w.lang)}),
    h("div.st-acts",null,[UI.key(T("Rewrite","Réécrire","Reekri"),function(){inline(row,w.from,w,w.scope);},"small"),
      UI.key(T("Restore","Rétablir","Retabli"),function(){removeWord(w.id);toast(T("Restored as built.","Rétabli d’origine.","Retabli jan li te fèt la."));paintRoom();},"small ghost")])]);return row;}
/* an editor in the room itself, for words found or kept */
function inline(row,from,rec,scope){var old=row.querySelector(".st-inl");if(old){old.remove();return;}
  var ta=h("textarea.st-ta",{rows:"2","aria-label":T("The new words","Les nouveaux mots","Nouvo mo yo")});ta.value=rec?rec.to:from;
  var box=h("div.st-inl",{style:{"grid-column":"1/-1",display:"flex","flex-direction":"column",gap:".4rem"}},[ta,h("div.st-keys",null,[
    UI.key(T("Save","Enregistrer","Anrejistre"),function(){var to=ta.value.replace(/\s+/g," ").trim();if(!to){toast(T("Write the new words first.","Écrivez d’abord les nouveaux mots.","Ekri nouvo mo yo anvan."));return;}
      if(to===from){if(rec)removeWord(rec.id);paintRoom();return;}
      setWord({from:from,to:to,scope:scope||"*",lang:rec?rec.lang:LV.lang(),place:placeLabel(scope||"*")},rec||null);toast(T("Kept. Clavis says it your way now.","Gardé. Clavis le dit à votre façon maintenant.","Kenbe. Clavis di l jan ou vle a kounye a."));paintRoom();},"small primary"),
    UI.key(T("Cancel","Annuler","Anile"),function(){box.remove();},"small ghost")])]);
  row.appendChild(box);setTimeout(function(){ta.focus();ta.select();},20);}
function found(out){LV.clear(out);var q=LV.fold?LV.fold(FINDQ.trim()):FINDQ.trim().toLowerCase();if(q.length<2)return;
  out.appendChild(h("p.st-empty",{text:T("Looking…","Recherche…","Ap chèche…")}));
  sentences().then(function(all){LV.clear(out);var L=LV.lang(),hits=[];
    for(var i=0;i<all.length&&hits.length<40;i++){var s=all[i][L==="fr"?1:L==="ht"?2:0]||"";if(!s||s.length<2||s!==s.trim()||/[:(]$/.test(s))continue;if((LV.fold?LV.fold(s):s.toLowerCase()).indexOf(q)>=0)hits.push([s,all[i][3]]);}
    if(!hits.length){out.appendChild(h("p.st-empty",{text:T("Clavis never says those words.","Clavis ne dit jamais ces mots.","Clavis pa janm di mo sa yo.")}));return;}
    hits.forEach(function(x){var s=x[0].trim(),w=null;for(var j=0;j<S.words.length;j++){var r=S.words[j];if(r.lang===L&&r.from===s&&r.scope==="*"){w=r;break;}}
      var row=h("div.st-item",null,[h("div.st-now",{text:s}),h("div.st-where",{text:x[1]||""}),w?h("div.st-was",{text:T("Now: ","Maintenant : ","Kounye a: ")+w.to}):null,
        h("div.st-acts",null,[UI.key(T("Rewrite everywhere","Réécrire partout","Reekri toupatou"),function(){inline(row,s,w,"*");},"small")])]);out.appendChild(row);});},
    function(){LV.clear(out);out.appendChild(h("p.st-empty",{text:T("The list of Clavis’s sentences could not be opened here.","La liste des phrases de Clavis n’a pas pu s’ouvrir ici.","Lis fraz Clavis yo pa t ka louvri isit la.")}));});}
function sentences(){if(WORDS)return Promise.resolve(WORDS);
  return LV.res("words.json").then(function(t){var a=JSON.parse(t),L=LV.HT||{};WORDS=a.map(function(x){return [x[0],x[1]||x[0],x[2]||L[x[0]]||x[0],x[3]||""];});
    /* and what stands on the screen now, for words written outside the catalogue */
    return WORDS;});}

/* words pressed on the page */
var picking=false,hl=null,pop=null,pbar=null,moveRaf=0;
function narrow(){return window.matchMedia&&matchMedia("(max-width:900px)").matches;}
function pickOn(){if(picking)return;picking=true;var d=document.documentElement;d.classList.add("cv-st-pick");if(!narrow()&&room)setDock(true,true);
  if(!hl){hl=h("div#cv-st-hl",{"aria-hidden":"true"});document.body.appendChild(hl);}
  if(!pbar){pbar=h("div#cv-st-pickbar",{role:"status"},[h("span",{text:T("Press any words to rewrite them","Appuyez sur des mots pour les réécrire","Peze kèk mo pou reekri yo")}),
    UI.key(T("Done","Terminé","Fini"),function(){pickOff();},"small primary",{id:"st-pick-done"})]);document.body.appendChild(pbar);}
  document.addEventListener("click",onPick,true);["pointerdown","mousedown","pointerup","mouseup","dblclick","contextmenu"].forEach(function(t){document.addEventListener(t,swallow,true);});
  document.addEventListener("mousemove",onMove,true);paintRoom();}
function pickOff(){if(!picking)return;picking=false;document.documentElement.classList.remove("cv-st-pick");
  document.removeEventListener("click",onPick,true);["pointerdown","mousedown","pointerup","mouseup","dblclick","contextmenu"].forEach(function(t){document.removeEventListener(t,swallow,true);});
  document.removeEventListener("mousemove",onMove,true);if(hl){hl.remove();hl=null;}if(pbar){pbar.remove();pbar=null;}closePop();if(room)paintRoom();}
function ours(el){return !!(el&&el.closest&&el.closest("#cv-studio,#cv-st-pop,#cv-st-pickbar"));}
function swallow(e){if(!picking||ours(e.target))return;e.stopPropagation();e.stopImmediatePropagation();if(e.type!=="pointerdown"||e.pointerType!=="touch")e.preventDefault();}
function hit(n,x,y){try{var r=document.createRange();r.selectNodeContents(n);var rs=r.getClientRects();for(var i=0;i<rs.length;i++){var b=rs[i];if(x>=b.left-3&&x<=b.right+3&&y>=b.top-3&&y<=b.bottom+3)return true;}}catch(e){}return false;}
function textAt(x,y,target){var n=null;try{if(document.caretPositionFromPoint){var p=document.caretPositionFromPoint(x,y);n=p&&p.offsetNode;}else if(document.caretRangeFromPoint){var r=document.caretRangeFromPoint(x,y);n=r&&r.startContainer;}}catch(e){}
  if(n&&n.nodeType===3&&n.nodeValue.trim()&&hit(n,x,y))return n;
  var el=target&&target.nodeType===1?target:null;if(!el)return null;
  if(el.matches&&el.matches("input[placeholder],textarea[placeholder]"))return {el:el,attr:"placeholder"};
  var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:function(t){return t.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;}}),f=tw.nextNode();
  if(f)return f;var a=el.closest("[aria-label],[title]");if(a&&!a.closest(EXCL))return {el:a,attr:a.getAttribute("aria-label")?"aria-label":"title"};return null;}
function rectOf(t){try{if(t.attr)return t.el.getBoundingClientRect();var r=document.createRange();r.selectNodeContents(t);return r.getBoundingClientRect();}catch(e){return null;}}
function theirs(t){var el=t.attr?t.el:t.parentElement;if(!el)return true;return !!el.closest(t.attr?ZONES:EXCL);}
function onMove(e){if(!picking||moveRaf)return;var x=e.clientX,y=e.clientY,tg=e.target;moveRaf=requestAnimationFrame(function(){moveRaf=0;if(!hl)return;
  if(ours(tg)){hl.style.display="none";return;}var t=textAt(x,y,tg);if(!t||theirs(t)){hl.style.display="none";return;}var b=rectOf(t);if(!b||!b.width){hl.style.display="none";return;}
  hl.style.display="block";hl.style.left=(b.left-3)+"px";hl.style.top=(b.top-2)+"px";hl.style.width=(b.width+6)+"px";hl.style.height=(b.height+4)+"px";});}
function onPick(e){if(!picking||ours(e.target))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  var t=textAt(e.clientX,e.clientY,e.target);
  if(!t){toast(T("No words there: press on the words themselves.","Pas de mots ici : appuyez sur les mots eux-mêmes.","Pa gen mo la: peze sou mo yo menm."));return;}
  if(theirs(t)){toast(T("Those words are yours, or come from a source: the studio leaves them as they are.","Ces mots sont à vous, ou viennent d’une source : l’atelier les laisse tels quels.","Mo sa yo se pou ou, oswa yo soti nan yon sous: atelye a kite yo jan yo ye a."),4200);return;}
  openPop(t);}
function closePop(){if(pop){pop.remove();pop=null;}}
function openPop(t){closePop();var isA=!!t.attr,el=isA?t.el:t.parentElement,curv=(isA?t.el.getAttribute(t.attr):t.nodeValue)||"";
  var d=isA?((ADONE.get(t.el)||{})[t.attr]):DONE.get(t),rec=d?findWord(d.id):null,orig=(d?d.orig:curv).trim();
  var place=placeOf(isA?t.el:t),scope=rec?rec.scope:place;
  var ta=h("textarea",{rows:"2","aria-label":T("The new words","Les nouveaux mots","Nouvo mo yo"),id:"st-pop-ta"});ta.value=(rec?rec.to:orig);
  var where=UI.seg([[place,T("Here: ","Ici : ","Isit la: ")+placeLabel(place)],["*",T("Everywhere","Partout","Toupatou")]],scope,function(v){scope=v;},T("Where the new words stand","Où se tiennent les nouveaux mots","Ki kote nouvo mo yo kanpe"));
  function done(){closePop();if(room)paintRoom();}
  pop=h("div#cv-st-pop",{role:"dialog","aria-label":T("Rewrite these words","Réécrire ces mots","Reekri mo sa yo")},[h("h5",{text:isA?T("Words of a field or a key","Mots d’un champ ou d’une touche","Mo yon chan oswa yon bouton"):T("Rewrite these words","Réécrire ces mots","Reekri mo sa yo")}),
    h("p.st-was",{text:(rec?T("As built: ","D’origine : ","Jan li te fèt la: "):T("Clavis says: ","Clavis dit : ","Clavis di: "))+orig}),ta,where,
    h("div.st-pop-keys",null,[rec?UI.key(T("Restore","Rétablir","Retabli"),function(){removeWord(rec.id);toast(T("Restored as built.","Rétabli d’origine.","Retabli jan li te fèt la."));done();},"small ghost",{id:"st-pop-restore"}):null,
      UI.key(T("Cancel","Annuler","Anile"),closePop,"small ghost",{id:"st-pop-cancel"}),
      UI.key(T("Save","Enregistrer","Anrejistre"),function(){var to=ta.value.replace(/\s+/g," ").trim();
        if(!to){toast(T("Write the new words first.","Écrivez d’abord les nouveaux mots.","Ekri nouvo mo yo anvan."));return;}
        if(to===orig){if(rec)removeWord(rec.id);done();return;}
        setWord({from:orig,to:to,scope:scope,lang:LV.lang(),place:placeLabel(scope)},rec&&rec.scope===scope?rec:null);
        toast(T("Kept. Clavis says it your way now.","Gardé. Clavis le dit à votre façon maintenant.","Kenbe. Clavis di l jan ou vle a kounye a."));done();},"small primary",{id:"st-pop-save"})])]);
  pop.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closePop();}else if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)){e.preventDefault();$("st-pop-save").click();}});
  document.body.appendChild(pop);
  var b=rectOf(t)||{left:20,top:80,bottom:100,width:0},pw=pop.offsetWidth,ph=pop.offsetHeight,vw=innerWidth-(docked&&!narrow()?Math.min(460,innerWidth):0),vh=innerHeight;
  var x=Math.max(10,Math.min(b.left,vw-pw-10)),y=b.bottom+10;if(y+ph>vh-10)y=Math.max(10,b.top-ph-10);pop.style.left=x+"px";pop.style.top=y+"px";
  setTimeout(function(){ta.focus();ta.select();},20);}

/* ---------- Names ---------- */
function NAMES(){return [["app",T("The app’s name","Le nom de l’app","Non aplikasyon an"),LV.NAME],
  ["display",T("Display and settings","Affichage et réglages","Afichaj ak reglaj")],["library",T("Your library","Votre bibliothèque","Bibliyotèk ou")],["fontes","Fontes"],
  ["travel",T("Travel","Voyages","Vwayaj")],["history",T("History","Historique","Istwa")],["everyday",T("Everyday","Au quotidien")],["scholarly",T("Scholarly","Savant")],
  ["menu",T("Menu","Menu","Meni")],["tabula","Tabula"],["abacus","Abacus"],["imago","Imago"],["scriba","Scriba"],
  ["tour",T("Guided tour","Visite guidée","Vizit gide")],["about",T("About Clavis","À propos de Clavis","Apropo Clavis")],["studio",T("Author Studio","Atelier de l’auteur","Atelye otè a")]];}
function nameRec(key){var L=LV.lang();for(var i=0;i<S.words.length;i++){var w=S.words[i];if(w.kind==="name"&&w.key===key&&w.lang===L)return w;}return null;}
function paneNames(){var p=pane(T("Names","Noms","Non"),T("Each name changes wherever Clavis writes it just so: in the bar, the Menu, the room’s own title and its key. The app’s name changes in the bar, the welcome door, the Menu and the window’s title; the installed app keeps the name it was built with. Names are kept for the language you are using: ","Chaque nom change partout où Clavis l’écrit ainsi : dans la barre, le Menu, le titre de la salle et sa touche. Le nom de l’app change dans la barre, la porte d’accueil, le Menu et le titre de la fenêtre ; l’app installée garde le nom avec lequel elle a été construite. Les noms sont gardés pour la langue utilisée : ","Chak non chanje toupatou kote Clavis ekri l konsa: nan ba a, nan Meni an, nan tit sal la ak bouton li. Non aplikasyon an chanje nan ba a, pòt akèy la, Meni an ak tit fenèt la; aplikasyon ki enstale a kenbe non li te fèt ak li a. Non yo kenbe pou lang w ap itilize a: ")+langName(LV.lang())+".");
  var list=h("div.st-names");NAMES().forEach(function(n){var key=n[0],as=n[2]||n[1],w=nameRec(key);
    var inp=h("input.field",{type:"text",id:"st-n-"+key,value:w?w.to:"",placeholder:as,"aria-label":T("New name for ","Nouveau nom pour ","Nouvo non pou ")+(key==="app"?n[1]:as)});
    function keep(){var to=inp.value.replace(/\s+/g," ").trim();if(!to||to===as){if(w){removeWord(w.id);toast(T("Restored as built.","Rétabli d’origine.","Retabli jan li te fèt la."));paintRoom();}return;}
      if(w&&w.to===to)return;setWord({kind:"name",key:key,from:as,to:to,scope:"*",lang:LV.lang(),place:placeLabel("*")},w);toast(T("Named. Clavis says it your way now.","Nommé. Clavis le dit à votre façon maintenant.","Non an chanje. Clavis di l jan ou vle a kounye a."));paintRoom();}
    inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();keep();}});
    list.appendChild(h("div.st-name",null,[h("span",{text:key==="app"?n[1]+" ("+as+")":as}),inp,h("div.st-keys",null,[UI.key(T("Keep","Garder","Kenbe"),keep,"small",{id:"st-nk-"+key}),
      w?UI.key(T("As built","D’origine","Jan li te fèt la"),function(){removeWord(w.id);paintRoom();},"small ghost"):null])]));});
  p.appendChild(h("div.st-card",null,[list]));return p;}

/* ---------- Look ---------- */
function paneLook(){var p=pane(T("Look","Apparence","Aparans"),T("The gold thread that runs through Clavis, by day and by night, and the letters of its headings and its text. Day and night, their palettes and the depth stay in Display; what you choose here changes at once, behind the studio, and As built brings back Clavis’s own.","Le fil d’or qui court dans Clavis, le jour et la nuit, et les lettres de ses titres et de son texte. Le jour, la nuit, leurs palettes et la profondeur restent dans Affichage ; ce que vous choisissez ici change aussitôt, derrière l’atelier, et D’origine ramène ceux de Clavis.","Fil lò ki travèse Clavis, lajounen ak lannwit, ak lèt tit li yo ak tèks li. Jou, lannwit, palèt yo ak pwofondè a rete nan Afichaj; sa ou chwazi isit la chanje touswit, dèyè atelye a, e Jan li te fèt la remete pa Clavis la."));
  var grid=h("div.st-look");
  [["goldDay",false],["goldNight",true]].forEach(function(g){var k=g[0],v=S.look[k]||builtGold(g[1]);
    var inp=h("input",{type:"color",id:"st-l-"+k,value:v,"aria-label":lookName(k)});
    inp.addEventListener("change",function(){setLook(k,inp.value.toLowerCase());toast(lookName(k)+": "+inp.value);paintRoom();});
    grid.appendChild(h("div.st-card",null,[h("h4.st-sec",{text:lookName(k)}),h("div.st-pick",null,[inp,h("span.st-note",{text:S.look[k]?T("Yours: ","Le vôtre : ","Pa w: ")+S.look[k]:T("As built: ","D’origine : ","Jan li te fèt la: ")+(g[1]?"Champagne":T("Champagne gold","Or champagne","Lò chanpay"))}),
      S.look[k]?UI.key(T("As built","D’origine","Jan li te fèt la"),function(){setLook(k,null);paintRoom();},"small ghost",{id:"st-lr-"+k}):null])]));});
  [["head",HEAD,"cormorant"],["text",TEXT,"inter"]].forEach(function(g){var k=g[0],val=S.look[k]||g[2];
    var sel=h("select.field",{id:"st-l-"+k,"aria-label":lookName(k)},Object.keys(g[1]).map(function(o){return h("option",{value:o,selected:o===val,text:fontName(k,o)+(o===g[2]?" "+T("(as built)","(d’origine)","(jan li te fèt la)"):"")});}));
    sel.addEventListener("change",function(){setLook(k,sel.value===g[2]?null:sel.value);toast(lookName(k)+": "+fontName(k,sel.value));});
    grid.appendChild(h("div.st-card",null,[h("h4.st-sec",{text:lookName(k)}),h("div.st-pick",null,[sel])]));});
  p.appendChild(grid);
  p.appendChild(h("p.st-note",{text:T("Your choices stay on this device, in the studio’s file when you export it, and every one is in the Change log with its Undo.","Vos choix restent sur cet appareil, dans le fichier de l’atelier quand vous l’exportez, et chacun est dans le journal avec son Annuler.","Chwa ou yo rete sou aparèy sa a, nan fichye atelye a lè ou ekspòte l, e chak grenn nan Jounal la ak Anile li.")}));
  return p;}

/* ---------- Change log ---------- */
function paneLog(){var p=pane(T("Change log","Journal des changements","Jounal chanjman yo"),T("Every change the studio made, newest first. Undo puts back what was there before that change; an undo is kept here too, and can itself be undone.","Chaque changement fait par l’atelier, le plus récent d’abord. Annuler remet ce qu’il y avait avant ce changement ; une annulation est gardée ici aussi, et peut elle-même être annulée.","Chak chanjman atelye a fè, dènye a an premye. Anile remete sa ki te la anvan chanjman sa a; yon anilasyon kenbe isit la tou, e ou ka anile l tou."));
  p.appendChild(h("div.st-keys",null,[UI.key(T("Undo the last change","Annuler le dernier changement","Anile dènye chanjman an"),undoLast,"small",{id:"st-undo-last"})]));
  var list=h("div.st-list",{id:"st-log"});if(!S.log.length)list.appendChild(h("p.st-empty",{text:T("Nothing changed yet: Clavis is as it was built.","Rien n’a changé : Clavis est tel qu’il a été construit.","Anyen pa chanje ankò: Clavis jan li te fèt la.")}));
  S.log.forEach(function(e){list.appendChild(h("div.st-item"+(e.undone?".undone":""),null,[h("div.st-now",{text:e.what}),h("div.st-where",{text:clock(e.at)+(e.undone?" · "+T("undone","annulé","anile"):"")}),
    h("div.st-acts",null,[e.undone?null:UI.key(T("Undo","Annuler","Anile"),function(){undo(e.lid);},"small",{"data-lid":e.lid})])]));});
  p.appendChild(list);return p;}

/* ---------- Export all, Import all, Reset all ---------- */
function exportAll(){var data={kind:"clavis-author-studio",v:1,app:LV.NAME,build:LV.BUILD,made:new Date().toISOString(),words:S.words,look:S.look,log:S.log.slice(0,100)};
  LV.download("clavis-author-studio-"+today()+".json",JSON.stringify(data,null,1),"application/json");
  toast(T("The studio’s changes, in one file: ","Les changements de l’atelier, en un seul fichier : ","Chanjman atelye a, nan yon sèl fichye: ")+LV.plural(changes(),"change","changes","changement","changements")+".");}
function importAll(){var inp=h("input",{type:"file",accept:".json,application/json",style:{display:"none"}});document.body.appendChild(inp);
  inp.addEventListener("change",function(){var f=inp.files&&inp.files[0];inp.remove();if(!f)return;
    (f.text?f.text():new Response(f).text()).then(function(t){bringIn(t,f.name);});});inp.click();}
function bringIn(text,name){var o=null;try{o=JSON.parse(text);}catch(e){}
  if(!o||o.kind!=="clavis-author-studio"||!Array.isArray(o.words)){toast(T("That file is not one the Author Studio made.","Ce fichier n’a pas été fait par l’atelier de l’auteur.","Fichye sa a pa Atelye otè a ki fè l."),4200);return false;}
  var before=snap();unapplyAll();S.words=o.words.filter(okWord).map(function(w){return {id:String(w.id),kind:w.kind==="name"?"name":"words",key:String(w.key||""),lang:w.lang,from:w.from,to:w.to,scope:w.scope,place:String(w.place||""),at:+w.at||Date.now()};});
  S.look=okLook(o.look);log({k:"snap",what:T("Imported ","Importé ","Enpòte ")+(name||T("a file","un fichier","yon fichye")),before:before});save();applyAll();applyLook();paintRoom();
  toast(T("Brought in: ","Importé : ","Enpòte: ")+LV.plural(changes(),"change","changes","changement","changements")+".");return true;}
function resetAll(btn){if(!changes()){toast(T("Clavis is already as it was built.","Clavis est déjà tel qu’il a été construit.","Clavis deja jan li te fèt la."));return;}
  if(btn&&btn.dataset.sure!=="1"){btn.dataset.sure="1";btn.textContent=T("Reset all? Press again","Tout rétablir ? Appuyez encore","Retabli tout? Peze ankò");
    setTimeout(function(){if(btn.isConnected){btn.dataset.sure="";btn.textContent=T("Reset all","Tout rétablir","Retabli tout");}},4500);return;}
  if(btn){btn.dataset.sure="";btn.textContent=T("Reset all","Tout rétablir","Retabli tout");}
  var before=snap();unapplyAll();S.words=[];S.look={};log({k:"snap",what:T("Reset all","Tout rétablir","Retabli tout"),before:before});save();applyAll();applyLook();paintRoom();
  toast(T("Clavis is as it was built. The Change log keeps the reset, and its Undo brings everything back.","Clavis est tel qu’il a été construit. Le journal garde le rétablissement, et son Annuler ramène tout.","Clavis jan li te fèt la. Jounal la kenbe retablisman an, e Anile li a remete tout."),5200);}

/* ====================== Troubleshoot ====================== */
var TS={at:0,res:{},open:{},busy:false};
function R(s,v,why,fix){return {s:s,v:v,why:why||"",fix:fix||""};}
function ms(t){return t<1000?Math.round(t)+" ms":(t/1000).toFixed(1)+" s";}
function shellName(){var s=LV.shell();if(s==="desktop"){var p=String(navigator.platform||"")+" "+navigator.userAgent;return /Mac/i.test(p)?T("the Mac app","l’app pour Mac","aplikasyon Mac la"):/Win/i.test(p)?T("the Windows app","l’app pour Windows","aplikasyon Windows la"):T("the computer app","l’app pour ordinateur","aplikasyon òdinatè a");}
  if(s==="mobile")return T("the tablet app","l’app pour tablette","aplikasyon tablèt la");
  if(window.webkit&&window.webkit.messageHandlers&&/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)&&!window.chrome)return T("the iPhone or iPad app, or Safari","l’app pour iPhone ou iPad, ou Safari","aplikasyon iPhone oswa iPad la, oswa Safari");
  return location.protocol==="file:"?T("a page opened from a file","une page ouverte depuis un fichier","yon paj louvri nan yon fichye"):T("a browser","un navigateur","yon navigatè");}
function GROUPS(){return [["app",T("Clavis itself","Clavis lui-même","Clavis li menm")],["lib",T("Your library","Votre bibliothèque","Bibliyotèk ou")],
  ["net",T("The connection and the sources","La connexion et les sources","Koneksyon an ak sous yo")],["dev",T("This device","Cet appareil","Aparèy sa a")]];}
var BOOT=Date.now();
function sourceCheck(id,name,url){return {g:"net",id:id,name:name,run:function(){
  if(!LV.online())return R("off",LV.S.offlineOnly?T("Not asked: Clavis is set to stay offline","Pas interrogé : Clavis est réglé pour rester hors ligne","Pa mande: Clavis regle pou l rete san entènèt"):T("Not asked: no connection","Pas interrogé : pas de connexion","Pa mande: pa gen koneksyon"),
    T("Clavis asks a source only with a connection, and only when you search; this check asks each one once, with a word of its own (astrolabe), and sends nothing about you.","Clavis n’interroge une source qu’avec une connexion, et seulement quand vous cherchez ; ce contrôle interroge chacune une fois, avec un mot à lui (astrolabe), et n’envoie rien sur vous.","Clavis mande yon sous sèlman lè gen koneksyon, e sèlman lè w ap chèche; tès sa a mande chak sous yon fwa, ak yon mo pa l (astwolab), e li pa voye anyen sou ou."));
  var t0=performance.now();return LV.fetch(url,{timeout:9000,name:name,as:"text"}).then(function(){var t=performance.now()-t0;
      return t>4000?R("look",T("Slow: answered in ","Lent : a répondu en ","Lan: reponn nan ")+ms(t),T("The source answered, but slowly: searches that ask it will wait for it.","La source a répondu, mais lentement : les recherches qui l’interrogent l’attendront.","Sous la reponn, men lantman: rechèch ki mande l ap tann li."),T("Nothing to do in Clavis; try again later. When a source is slow, Clavis shows what the others found first.","Rien à faire dans Clavis ; réessayez plus tard. Quand une source est lente, Clavis montre d’abord ce que les autres ont trouvé.","Pa gen anyen pou fè nan Clavis; eseye ankò pita. Lè yon sous lan, Clavis montre sa lòt yo jwenn anvan."))
        :R("ok",T("Answered in ","A répondu en ","Reponn nan ")+ms(t),T("The source answers as Clavis asks it.","La source répond comme Clavis l’interroge.","Sous la reponn jan Clavis mande l la."));},
    function(e){return R("bad",T("Did not answer: ","N’a pas répondu : ","Pa reponn: ")+short(e&&e.message||e,90),T("The source refused or did not answer in nine seconds. Searches that ask it show the others’ answers and say this one did not open.","La source a refusé ou n’a pas répondu en neuf secondes. Les recherches qui l’interrogent montrent les réponses des autres et disent qu’elle ne s’est pas ouverte.","Sous la refize oswa li pa reponn nan nèf segonn. Rechèch ki mande l montre repons lòt yo e yo di sa a pa louvri."),
      T("Try again in a few minutes. If it stays so, the source may be down or blocked on this network (a school or office network can block it).","Réessayez dans quelques minutes. Si cela dure, la source est peut-être en panne ou bloquée sur ce réseau (un réseau d’école ou de bureau peut la bloquer).","Eseye ankò nan kèk minit. Si sa rete konsa, sous la ka an pàn oswa bloke sou rezo sa a (yon rezo lekòl oswa biwo ka bloke l)."));});}};}
function CHECKS(){var wl=LV.wikiLang?LV.wikiLang():"en";return [
  {g:"app",id:"copy",name:T("This copy","Cette copie","Kopi sa a"),run:function(){return R("ok",T("Build ","Version ","Vèsyon ")+LV.BUILD+" · "+shellName()+(LV.ED?" · "+LV.edName():""),
    T("The build number is the one About shows and the releases carry; tell it with any report.","Le numéro est celui qu’affiche À propos et que portent les versions publiées ; donnez-le avec tout rapport.","Nimewo a se sa Apropo montre e piblikasyon yo pote; bay li ak nenpòt rapò."));}},
  {g:"app",id:"page",name:T("The page, whole","La page, entière","Paj la, antye"),run:function(){var parts=LV.qsa('script[id^="lvres-"]'),empty=parts.filter(function(s){return s.textContent.replace(/\s+/g,"").length<16;});
    if(!parts.length)return R(location.protocol==="file:"?"look":"off",T("No carried parts in this page","Aucune partie portée dans cette page","Pa gen pati ki pote nan paj sa a"),T("This copy reads its dictionary, its citation styles and its apps from beside the page.","Cette copie lit son dictionnaire, ses styles de citation et ses apps à côté de la page.","Kopi sa a li diksyonè l, estil sitasyon l ak aplikasyon l bò kote paj la."));
    if(empty.length)return R("bad",LV.plural(empty.length,"part is empty","parts are empty","partie est vide","parties sont vides")+": "+empty.map(function(s){return s.id.slice(6);}).join(", "),T("A part Clavis carries inside its page came through empty: the copy is damaged.","Une partie que Clavis porte dans sa page est arrivée vide : la copie est abîmée.","Yon pati Clavis pote nan paj li a rive vid: kopi a domaje."),T("Download and install this build again from its release.","Téléchargez et installez de nouveau cette version depuis sa publication.","Telechaje epi enstale vèsyon sa a ankò depi piblikasyon li."));
    return LV.res("apps/dark.json").then(function(t){JSON.parse(t);return R("ok",LV.plural(parts.length,"part carried, each whole","parts carried, each whole","partie portée, entière","parties portées, chacune entière"),
      T("Clavis carries its dictionary, spelling list, citation styles, PDF reader, airports and the Desk’s apps inside its own page, packed; one was opened to prove the packing.","Clavis porte son dictionnaire, sa liste d’orthographe, ses styles de citation, son lecteur PDF, ses aéroports et les apps du Bureau dans sa page, compressés ; l’un a été ouvert pour le prouver.","Clavis pote diksyonè l, lis òtograf li, estil sitasyon l, lektè PDF li, ayewopò yo ak aplikasyon Biwo a nan paj li, sere; yo louvri youn pou pwouve sa."));},
      function(e){return R("bad",T("A carried part does not open: ","Une partie portée ne s’ouvre pas : ","Yon pati ki pote pa louvri: ")+short(e&&e.message||e,80),T("This browser could not unpack what Clavis carries (it needs DecompressionStream, in every current browser).","Ce navigateur n’a pas pu décompresser ce que porte Clavis (il faut DecompressionStream, présent dans tout navigateur récent).","Navigatè sa a pa t ka louvri sa Clavis pote (li bezwen DecompressionStream, ki nan tout navigatè resan)."),T("Update the browser or the system, or use the Mac, Windows, tablet or iPhone app.","Mettez à jour le navigateur ou le système, ou utilisez l’app pour Mac, Windows, tablette ou iPhone.","Mete navigatè a oswa sistèm nan ajou, oswa sèvi ak aplikasyon Mac, Windows, tablèt oswa iPhone."));});}},
  {g:"app",id:"errs",name:T("Since Clavis opened","Depuis l’ouverture de Clavis","Depi Clavis louvri"),run:function(){var n=(LV.errs||[]).filter(function(e){return e.at>=BOOT;}).length;
    return n?R("look",LV.plural(n,"script error","script errors","erreur de script","erreurs de script"),T("Something in Clavis went wrong while you used it; each one is listed below, under What went wrong, with where it happened.","Quelque chose dans Clavis s’est mal passé pendant l’usage ; chacune est listée plus bas, sous Ce qui s’est mal passé, avec l’endroit.","Yon bagay nan Clavis mal pase pandan ou t ap sèvi ak li; chak grenn nan lis anba a, anba Sa ki mal pase, ak kote sa te rive."),T("Save the report (below) and keep it with the build number; most errors are harmless once the page is drawn again.","Enregistrez le rapport (plus bas) avec le numéro de version ; la plupart des erreurs sont sans effet une fois la page redessinée.","Anrejistre rapò a (anba a) ak nimewo vèsyon an; pi fò erè pa fè anyen lè paj la redesine."))
      :R("ok",T("No script errors","Aucune erreur de script","Pa gen erè script"),T("Nothing in Clavis has gone wrong since it opened.","Rien dans Clavis ne s’est mal passé depuis son ouverture.","Anyen pa mal pase nan Clavis depi li louvri."));}},
  {g:"app",id:"keep",name:T("The offline keep","La réserve hors ligne","Rezèv san entènèt la"),run:function(){
    if(location.protocol==="file:")return R("off",T("Opened from a file: not used","Ouvert depuis un fichier : non utilisée","Louvri nan yon fichye: pa itilize"),T("A page opened from a file carries everything inside it already; the keep is for the website and the apps.","Une page ouverte depuis un fichier porte déjà tout en elle ; la réserve sert au site et aux apps.","Yon paj louvri nan yon fichye deja pote tout anndan l; rezèv la se pou sitwèb la ak aplikasyon yo."));
    if(!("serviceWorker" in navigator))return R("off",T("Not offered here","Non proposée ici","Pa disponib isit la"),T("This browser or app does not keep pages for offline use; Clavis still carries what it needs inside its page.","Ce navigateur ou cette app ne garde pas de pages hors ligne ; Clavis porte quand même ce qu’il lui faut dans sa page.","Navigatè oswa aplikasyon sa a pa kenbe paj pou san entènèt; Clavis toujou pote sa li bezwen nan paj li."));
    return navigator.serviceWorker.getRegistration().then(function(reg){if(!reg)return R("look",T("Not set up yet","Pas encore en place","Poko an plas"),T("The keep is set up the first time Clavis opens with a connection (not with ?nosw).","La réserve se met en place la première fois que Clavis s’ouvre avec une connexion.","Rezèv la mete an plas premye fwa Clavis louvri ak koneksyon."),T("Open Clavis once with a connection.","Ouvrez Clavis une fois avec une connexion.","Louvri Clavis yon fwa ak koneksyon."));
      return caches.keys().then(function(ks){var mine=ks.filter(function(k){return /^clavis-[0-9a-f]{10}$/.test(k);});
        if(!mine.length)return R("look",T("Set up, still filling","En place, en cours de remplissage","An plas, ap ranpli"),T("The keep is there but holds nothing yet.","La réserve est là mais ne contient encore rien.","Rezèv la la men li poko gen anyen."));
        return caches.open(mine[mine.length-1]).then(function(c){return c.keys();}).then(function(r){return R(navigator.serviceWorker.controller?"ok":"look",
          LV.plural(r.length,"file kept","files kept","fichier gardé","fichiers gardés")+(navigator.serviceWorker.controller?"":" · "+T("ready from the next opening","prête à la prochaine ouverture","pare pwochen fwa li louvri")),
          T("The website’s copy of Clavis keeps itself here so it opens with no connection; a new build replaces it as soon as it is published.","La copie web de Clavis se garde ici pour s’ouvrir sans connexion ; une nouvelle version la remplace dès sa publication.","Kopi sitwèb Clavis la kenbe tèt li isit la pou l louvri san koneksyon; yon nouvo vèsyon ranplase l lè l pibliye."));});});});}},
  {g:"app",id:"desk",name:T("The Desk’s apps","Les apps du Bureau","Aplikasyon Biwo a"),run:function(){var miss=["tabula","abacus","slides","scriba"].filter(function(a){return !document.getElementById("lvres-apps-"+a+"-html");});
    return miss.length?R("bad",T("Missing: ","Manquent : ","Manke: ")+miss.join(", "),T("The page came without some of the Desk’s apps.","La page est arrivée sans certaines apps du Bureau.","Paj la rive san kèk aplikasyon Biwo a."),T("Download and install this build again from its release.","Téléchargez et installez de nouveau cette version depuis sa publication.","Telechaje epi enstale vèsyon sa a ankò depi piblikasyon li."))
      :R("ok",T("Tabula, Abacus, Imago and Scriba, carried","Tabula, Abacus, Imago et Scriba, portés","Tabula, Abacus, Imago ak Scriba, pote"),T("Each opens whole on the Desk, from the Menu.","Chacune s’ouvre entière sur le Bureau, depuis le Menu.","Chak grenn louvri antye sou Biwo a, depi Meni an."));}},
  {g:"lib",id:"write",name:T("Storage on this device","Stockage sur cet appareil","Depo sou aparèy sa a"),run:function(){var k="clavis_probe_"+Date.now();
    try{localStorage.setItem(k,"1");var ok=localStorage.getItem(k)==="1";localStorage.removeItem(k);if(ok)return R("ok",T("Writes and reads back","Écrit et relit","Ekri epi li ankò"),T("Clavis can keep your settings, notes and studio here.","Clavis peut garder ici vos réglages, notes et l’atelier.","Clavis ka kenbe reglaj ou, nòt ou ak atelye a isit la."));}catch(e){}
    return R("bad",T("Cannot write","Impossible d’écrire","Pa ka ekri"),T("This browser refuses Clavis a place to keep things (a private window, or storage turned off for this site).","Ce navigateur refuse à Clavis un endroit où garder (fenêtre privée, ou stockage désactivé pour ce site).","Navigatè sa a refize Clavis yon kote pou l kenbe bagay (yon fenèt prive, oswa depo fèmen pou sit sa a)."),T("Open Clavis in an ordinary window, or use the app.","Ouvrez Clavis dans une fenêtre ordinaire, ou utilisez l’app.","Louvri Clavis nan yon fenèt òdinè, oswa sèvi ak aplikasyon an."));}},
  {g:"lib",id:"db",name:T("The library’s database","La base de la bibliothèque","Baz done bibliyotèk la"),run:function(){var n=(LV.lib&&LV.lib.items||[]).length;
    return (LV.hist&&LV.hist.all?LV.hist.all():Promise.resolve([])).then(function(a){return R("ok",LV.plural(n,"page or paper kept","pages and papers kept","page ou article gardé","pages et articles gardés")+" · "+LV.plural((a||[]).length,"step in the history","steps in the history","étape dans l’historique","étapes dans l’historique"),
      T("The library and the history open and read back.","La bibliothèque et l’historique s’ouvrent et se relisent.","Bibliyotèk la ak istwa a louvri e yo li ankò."));},
      function(e){return R("bad",T("Does not open: ","Ne s’ouvre pas : ","Pa louvri: ")+short(e&&e.message||e,80),T("The browser’s database (IndexedDB) refused to open.","La base du navigateur (IndexedDB) a refusé de s’ouvrir.","Baz done navigatè a (IndexedDB) refize louvri."),T("Close other Clavis windows and open Clavis again; in a private window the database is not offered.","Fermez les autres fenêtres de Clavis et rouvrez-le ; en fenêtre privée la base n’est pas offerte.","Fèmen lòt fenèt Clavis yo epi louvri Clavis ankò; nan yon fenèt prive baz done a pa disponib."));});}},
  {g:"lib",id:"space",name:T("Space","Espace","Espas"),run:function(){if(!(navigator.storage&&navigator.storage.estimate))return R("off",T("Not told here","Non indiqué ici","Pa di isit la"),T("This browser does not say how much room Clavis uses.","Ce navigateur n’indique pas la place utilisée par Clavis.","Navigatè sa a pa di konbyen plas Clavis itilize."));
    return Promise.all([navigator.storage.estimate(),navigator.storage.persisted?navigator.storage.persisted():Promise.resolve(null)]).then(function(x){var u=x[0].usage||0,q=x[0].quota||0,pct=q?u/q:0,kept=x[1];
      var v=LV.bytes(u)+(q?" "+T("of","sur","sou")+" "+LV.bytes(q)+" ("+Math.round(pct*100)+"%)":"")+(kept===true?" · "+T("kept safe","protégé","pwoteje"):kept===false?" · "+T("may be cleared","peut être effacé","ka efase"):"");
      if(pct>.8)return R("look",v,T("Clavis is using most of the room this browser gives it.","Clavis utilise presque toute la place que lui donne ce navigateur.","Clavis ap itilize prèske tout plas navigatè sa a ba li."),T("In Your library, remove pages kept offline that you no longer need.","Dans Votre bibliothèque, retirez les pages gardées hors ligne dont vous n’avez plus besoin.","Nan Bibliyotèk ou, retire paj ki kenbe san entènèt ou pa bezwen ankò."));
      if(kept===false)return R("look",v,T("The browser may clear what Clavis keeps when the device runs short of room.","Le navigateur peut effacer ce que garde Clavis quand l’appareil manque de place.","Navigatè a ka efase sa Clavis kenbe lè aparèy la manke plas."),T("Display, Your library: keep it safe (or install the app, where it is always kept).","Affichage, Votre bibliothèque : protégez-la (ou installez l’app, où elle est toujours gardée).","Afichaj, Bibliyotèk ou: pwoteje l (oswa enstale aplikasyon an, kote li toujou kenbe)."));
      return R("ok",v,T("Room enough, and what Clavis keeps stays.","Assez de place, et ce que garde Clavis reste.","Ase plas, e sa Clavis kenbe rete."));});}},
  {g:"lib",id:"seal",name:T("The sign-in seal","Le sceau de connexion","Sele koneksyon an"),run:function(){var l=window.__cvLock,s=l&&l.state?l.state():{guest:true};
    if(s.guest)return R("look",T("Guest: not sealed","Invité : non scellé","Envite: pa sele"),T("No profile on this device: what Clavis keeps here is readable by anyone using this device.","Aucun profil sur cet appareil : ce que garde Clavis ici est lisible par quiconque utilise cet appareil.","Pa gen pwofil sou aparèy sa a: nenpòt moun ki sèvi ak aparèy la ka li sa Clavis kenbe isit la."),T("Online, then Protect this copy with a sign-in.","En ligne, puis Protéger cette copie par une connexion.","Sou entènèt, epi Pwoteje kopi sa a ak yon koneksyon."));
    return R("ok",T("On: signed in as ","Activé : connecté en tant que ","Aktive: konekte kòm ")+s.user,T("Sealed with AES-256-GCM, opened only by your password or your recovery phrase.","Scellé avec AES-256-GCM, ouvert seulement par votre mot de passe ou votre phrase de récupération.","Sele ak AES-256-GCM, louvri sèlman ak modpas ou oswa fraz rekiperasyon ou."));}},
  {g:"lib",id:"read",name:T("Every store reads back","Chaque réserve se relit","Chak depo li ankò"),run:function(){var bad=[],n=0;
    for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!/^(clavis_|fontes_|tabula_|abacus_|scriba_|carpe_|cd_)/.test(k||""))continue;n++;var v=localStorage.getItem(k)||"";
      if(/^\s*[\[{]/.test(v))try{JSON.parse(v);}catch(e){bad.push(k);}}
    return bad.length?R("bad",LV.plural(bad.length,"store cannot be read","stores cannot be read","réserve illisible","réserves illisibles")+": "+bad.slice(0,4).join(", "),T("What is kept under these names is damaged and is no longer read.","Ce qui est gardé sous ces noms est abîmé et n’est plus lu.","Sa ki kenbe anba non sa yo domaje e yo pa li l ankò."),T("Export your library first; then, in the room that keeps it, set it again.","Exportez d’abord votre bibliothèque ; puis, dans la salle qui la garde, refaites-la.","Ekspòte bibliyotèk ou anvan; epi, nan sal ki kenbe l la, refè l."))
      :R("ok",LV.plural(n,"store, each read back","stores, each read back","réserve, relue","réserves, chacune relue"),T("Your settings, notes, sources, studio and the apps’ work all read back.","Vos réglages, notes, sources, l’atelier et le travail des apps se relisent tous.","Reglaj ou, nòt ou, sous ou, atelye a ak travay aplikasyon yo li ankò."));}},
  {g:"lib",id:"backup",name:T("Your last saved copy","Votre dernière copie enregistrée","Dènye kopi ou anrejistre"),run:function(){var t=+(localStorage.getItem("clavis_lastExport")||0),n=(LV.lib&&LV.lib.items||[]).length;
    if(!t)return R(n?"look":"off",n?T("Never saved to a file","Jamais enregistrée dans un fichier","Pa janm anrejistre nan yon fichye"):T("Nothing kept yet","Rien de gardé pour l’instant","Anyen poko kenbe"),T("Your library lives on this device only; a file keeps it safe from a lost or wiped device.","Votre bibliothèque ne vit que sur cet appareil ; un fichier la protège d’un appareil perdu ou effacé.","Bibliyotèk ou viv sou aparèy sa a sèlman; yon fichye pwoteje l si aparèy la pèdi oswa efase."),T("Your library, Export the library.","Votre bibliothèque, Exporter la bibliothèque.","Bibliyotèk ou, Ekspòte bibliyotèk la."));
    var days=Math.floor((Date.now()-t)/864e5);return R(days>30?"look":"ok",days<1?T("Saved to a file today","Enregistrée dans un fichier aujourd’hui","Anrejistre nan yon fichye jodi a"):T("Saved to a file ","Enregistrée dans un fichier il y a ","Anrejistre nan yon fichye sa gen ")+LV.plural(days,"day ago","days ago","jour","jours"),
      T("A file keeps your library safe from a lost or wiped device.","Un fichier protège votre bibliothèque d’un appareil perdu ou effacé.","Yon fichye pwoteje bibliyotèk ou si aparèy la pèdi oswa efase."),days>30?T("Your library, Export the library.","Votre bibliothèque, Exporter la bibliothèque.","Bibliyotèk ou, Ekspòte bibliyotèk la."):"");}},
  {g:"net",id:"online",name:T("The connection","La connexion","Koneksyon an"),run:function(){if(LV.S.offlineOnly)return R("off",T("Clavis is set to stay offline","Clavis est réglé pour rester hors ligne","Clavis regle pou l rete san entènèt"),T("Only what you keep answers; no source is asked.","Seul ce que vous gardez répond ; aucune source n’est interrogée.","Se sèlman sa ou kenbe ki reponn; yo pa mande okenn sous."));
    return navigator.onLine===false?R("look",T("Offline","Hors ligne","San entènèt"),T("This device has no connection: everything you keep still opens and can be searched.","Cet appareil n’est pas connecté : tout ce que vous gardez s’ouvre encore et peut être cherché.","Aparèy sa a pa gen koneksyon: tout sa ou kenbe toujou louvri e ou ka chèche yo."),T("Join a network to ask the sources.","Rejoignez un réseau pour interroger les sources.","Konekte ak yon rezo pou mande sous yo.")):R("ok",T("Online","En ligne","Sou entènèt"),T("The device says it has a connection; the sources below say whether they answer.","L’appareil dit être connecté ; les sources ci-dessous disent si elles répondent.","Aparèy la di li gen koneksyon; sous anba yo di si yo reponn."));}},
  sourceCheck("wiki","Wikipedia","https://"+wl+".wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&formatversion=2&origin=*"),
  sourceCheck("ddg","DuckDuckGo","https://api.duckduckgo.com/?q=astrolabe&format=json&no_html=1&skip_disambig=1"),
  sourceCheck("crossref","Crossref","https://api.crossref.org/works?rows=0"),
  sourceCheck("openalex","OpenAlex","https://api.openalex.org/works?per-page=1&select=id"),
  sourceCheck("s2","Semantic Scholar","https://api.semanticscholar.org/graph/v1/paper/search?query=astrolabe&limit=1&fields=title"),
  sourceCheck("ol","Open Library","https://openlibrary.org/search.json?q=astrolabe&limit=1&fields=key"),
  sourceCheck("meteo","Open-Meteo",'https://api.open-meteo.com/v1/forecast?latitude=48.85&longitude=2.35&current=temperature_2m'),
  {g:"dev",id:"dark",name:T("Day and night","Jour et nuit","Jou ak lannwit"),run:function(){var dev=LV.sysDark===true||(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches),
      dress=document.documentElement.getAttribute("data-dress"),auto=LV.S.dress==="auto",said=dev?T("the device says dark","l’appareil dit sombre","aparèy la di nwa"):T("the device says light","l’appareil dit clair","aparèy la di klè");
    if(!auto)return R("ok",T("Chosen by you: ","Choisi par vous : ","Ou chwazi: ")+({day:T("day","jour","jou"),dusk:T("dusk","crépuscule","solèy kouche"),night:T("night","nuit","lannwit")}[LV.S.dress]||LV.S.dress)+" · "+said,T("Auto is off: Clavis keeps the dress you chose.","Auto est désactivé : Clavis garde la tenue choisie.","Oto pa aktive: Clavis kenbe rad ou chwazi a."));
    var follows=(dev&&dress==="night")||(!dev&&dress!=="night")||LV.S.dressHold;return R(follows?"ok":"look",T("Auto: ","Auto : ","Oto: ")+said+", "+(dress==="night"?T("Clavis is at night","Clavis est en nuit","Clavis nan lannwit"):T("Clavis is by day","Clavis est en jour","Clavis nan lajounen")),
      T("Auto follows the device (the Mac and Windows apps ask the system itself).","Auto suit l’appareil (les apps Mac et Windows interrogent le système lui-même).","Oto swiv aparèy la (aplikasyon Mac ak Windows mande sistèm nan li menm)."),follows?"":T("Press the day-or-night key on the side once, or open Clavis again.","Appuyez une fois sur la touche jour ou nuit du côté, ou rouvrez Clavis.","Peze bouton jou oswa lannwit sou kote a yon fwa, oswa louvri Clavis ankò."));}},
  {g:"dev",id:"screen",name:T("The window","La fenêtre","Fenèt la"),run:function(){return R("ok",innerWidth+" × "+innerHeight+" · "+T("pixel ratio ","densité ","dansite ")+(window.devicePixelRatio||1),
    T("Clavis fits from a phone 360 pixels wide to the widest screen.","Clavis tient d’un téléphone de 360 pixels à l’écran le plus large.","Clavis anfòm depi yon telefòn 360 piksèl rive sou pi gwo ekran an."));}},
  {g:"dev",id:"mem",name:T("Memory","Mémoire","Memwa"),run:function(){var m=navigator.deviceMemory;return m?R(m<2?"look":"ok",T("About ","Environ ","Anviwon ")+m+" GB",T("As the browser rounds it.","Comme l’arrondit le navigateur.","Jan navigatè a awondi l."),m<2?T("Close other apps while Clavis reads long PDFs.","Fermez d’autres apps quand Clavis lit de longs PDF.","Fèmen lòt aplikasyon lè Clavis ap li long PDF."):"")
    :R("off",T("Not told here","Non indiqué ici","Pa di isit la"),T("This browser does not say.","Ce navigateur ne le dit pas.","Navigatè sa a pa di l."));}},
  {g:"dev",id:"motion",name:T("Motion","Mouvement","Mouvman"),run:function(){var red=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,m=LV.S.motion||"full";
    return R("ok",({full:T("Full","Complet","Konplè"),calm:T("Calm","Calme","Kalm"),still:T("Still","Immobile","Imobil")}[m]||m)+(red?" · "+T("the device asks for less motion","l’appareil demande moins de mouvement","aparèy la mande mwens mouvman"):""),T("Display, Motion: Full, Calm or Still. When the device asks for less motion, Clavis gives less unless Full is chosen.","Affichage, Mouvement : Complet, Calme ou Immobile. Quand l’appareil demande moins de mouvement, Clavis en donne moins sauf si Complet est choisi.","Afichaj, Mouvman: Konplè, Kalm oswa Imobil. Lè aparèy la mande mwens mouvman, Clavis bay mwens sof si ou chwazi Konplè."));}},
  {g:"dev",id:"mic",name:T("The microphone, for Scriba","Le microphone, pour Scriba","Mikwofòn nan, pou Scriba"),run:function(){
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return R("look",T("Not reachable in this window","Inaccessible dans cette fenêtre","Pa ka rive nan fenèt sa a"),T("This window cannot reach a microphone (not a secure page, or the web view is too old).","Cette fenêtre n’accède pas au microphone (page non sécurisée, ou vue web trop ancienne).","Fenèt sa a pa ka rive nan mikwofòn nan (paj la pa an sekirite, oswa vi entènèt la twò vye)."),T("Use the Mac, Windows, tablet or iPhone app, or open the website over https.","Utilisez l’app pour Mac, Windows, tablette ou iPhone, ou ouvrez le site en https.","Sèvi ak aplikasyon Mac, Windows, tablèt oswa iPhone, oswa louvri sitwèb la an https."));
    var q=navigator.permissions&&navigator.permissions.query?navigator.permissions.query({name:"microphone"}).catch(function(){return null;}):Promise.resolve(null);
    return q.then(function(p){var s=p&&p.state;if(s==="denied")return R("look",T("Refused","Refusé","Refize"),T("Scriba cannot listen: the microphone was refused to Clavis.","Scriba ne peut pas écouter : le microphone a été refusé à Clavis.","Scriba pa ka koute: yo refize Clavis mikwofòn nan."),T("Allow it in the device’s settings (Privacy, Microphone) or the browser’s site settings.","Autorisez-le dans les réglages de l’appareil (Confidentialité, Microphone) ou ceux du site dans le navigateur.","Pèmèt li nan reglaj aparèy la (Konfidansyalite, Mikwofòn) oswa reglaj sit la nan navigatè a."));
      return R("ok",s==="granted"?T("Allowed","Autorisé","Pèmèt"):T("Ready to ask","Prêt à demander","Pare pou mande"),T("Scriba asks the first time it listens; what it hears stays on this device.","Scriba demande la première fois qu’il écoute ; ce qu’il entend reste sur cet appareil.","Scriba mande premye fwa li koute; sa li tande rete sou aparèy sa a."));});}},
  {g:"dev",id:"fonts",name:T("Clavis’s letters","Les lettres de Clavis","Lèt Clavis yo"),run:function(){if(!(document.fonts&&document.fonts.check))return R("off",T("Not told here","Non indiqué ici","Pa di isit la"),"");
    var f=[{n:"Clavis Cormorant",w:"600 16px"},{n:"Clavis Inter",w:"400 16px"},{n:"Clavis Cinzel",w:"700 12px"}];return Promise.all(f.map(function(x){return document.fonts.load(x.w+' "'+x.n+'"').then(function(r){return r&&r.length>0;},function(){return false;});})).then(function(ok){
      var miss=f.filter(function(x,i){return !ok[i];}).map(function(x){return x.n.replace("Clavis ","");});
      return miss.length?R("look",T("Not loaded: ","Non chargées : ","Pa chaje: ")+miss.join(", "),T("The device draws these words in a stand-in face.","L’appareil dessine ces mots dans une police de remplacement.","Aparèy la desine mo sa yo ak yon lòt polis."),T("Open Clavis again; if it stays so, install this build again.","Rouvrez Clavis ; si cela dure, réinstallez cette version.","Louvri Clavis ankò; si sa rete konsa, reenstale vèsyon sa a.")):R("ok",T("Cormorant, Inter and Cinzel, loaded","Cormorant, Inter et Cinzel, chargées","Cormorant, Inter ak Cinzel, chaje"),T("The faces Clavis carries inside its page.","Les polices que Clavis porte dans sa page.","Polis Clavis pote nan paj li yo."));});}},
  {g:"dev",id:"bridge",name:T("The app around Clavis","L’app autour de Clavis","Aplikasyon ki antoure Clavis"),run:function(){var s=LV.shell();
    return R("ok",shellName(),s==="desktop"?T("Files go out through the app’s own save box.","Les fichiers sortent par la boîte d’enregistrement de l’app.","Fichye yo soti nan bwat anrejistreman aplikasyon an."):s==="mobile"?T("Files go out through the tablet’s Save as.","Les fichiers sortent par Enregistrer sous de la tablette.","Fichye yo soti nan Anrejistre kòm tablèt la."):T("Files go to the browser’s downloads.","Les fichiers vont dans les téléchargements du navigateur.","Fichye yo ale nan telechajman navigatè a."));}}];}
function tally(){var c={ok:0,look:0,bad:0,off:0,wait:0};Object.keys(TS.res).forEach(function(k){var s=TS.res[k].s;c[s]=(c[s]||0)+1;});return c;}
function runAll(){if(TS.busy)return;TS.busy=true;TS.at=Date.now();TS.res={};var list=CHECKS();list.forEach(function(c){TS.res[c.id]={s:"wait",v:T("Checking…","Contrôle…","Ap tcheke…")};});
  paintRoom();
  return Promise.all(list.map(function(c){return Promise.resolve().then(c.run).then(function(r){TS.res[c.id]=r||R("off","");},function(e){TS.res[c.id]=R("bad",short(e&&e.message||e,90));}).then(function(){paintRow(c.id);paintSum();});}))
    .then(function(){TS.busy=false;paintSum();});}
var SIGN={ok:"✓",look:"!",bad:"✕",off:"–",wait:"…"};
function word(s){return {ok:T("Fine","Bien","Bon"),look:T("Look at this","À regarder","Gade sa"),bad:T("Wrong","Ne va pas","Pa bon"),off:T("Not here","Sans objet","Pa isit la"),wait:T("Checking","Contrôle","Ap tcheke")}[s]||s;}
function paneTrouble(){var p=pane(T("Troubleshoot","Dépannage","Depanaj"),T("Check everything Clavis needs, on this device, now: each line unfolds to say why and what to do. Nothing is sent anywhere; the sources are asked once each, with a word of the studio’s own.","Contrôlez tout ce dont Clavis a besoin, sur cet appareil, maintenant : chaque ligne s’ouvre pour dire pourquoi et quoi faire. Rien n’est envoyé ; les sources sont interrogées une fois chacune, avec un mot de l’atelier.","Tcheke tout sa Clavis bezwen, sou aparèy sa a, kounye a: chak liy louvri pou di poukisa ak kisa pou fè. Yo pa voye anyen okenn kote; yo mande chak sous yon fwa, ak yon mo pa atelye a."));
  var dial=h("div.st-dial",{id:"st-dial",html:dialSvg()}),sumR=h("div.st-sum-r",{id:"st-sum-r"});p.appendChild(h("div.st-card.st-sum",null,[dial,sumR]));
  var groups=h("div.st-groups",{id:"st-groups"}),list=CHECKS();
  GROUPS().forEach(function(g){var box=h("div.st-grp",{"data-g":g[0]},[h("h4",{text:g[1]})]);list.filter(function(c){return c.g===g[0];}).forEach(function(c){box.appendChild(rowFor(c));});groups.appendChild(box);});
  p.appendChild(groups);
  /* what went wrong */
  var errs=(LV.errs||[]).slice().reverse();
  p.appendChild(h("h4.st-sec",null,[T("What went wrong","Ce qui s’est mal passé","Sa ki mal pase"),h("small",{text:errs.length?LV.plural(errs.length,"error kept","errors kept","erreur gardée","erreurs gardées")+T(", newest first",", la plus récente d’abord",", dènye a an premye"):T("nothing kept","rien de gardé","anyen pa kenbe")})]));
  var el=h("div.st-errs",{id:"st-errs"});
  if(!errs.length)el.appendChild(h("p.st-empty",{text:T("No script error has been kept on this device.","Aucune erreur de script n’a été gardée sur cet appareil.","Pa gen erè script ki kenbe sou aparèy sa a.")}));
  errs.slice(0,30).forEach(function(e){el.appendChild(h("div.st-err",null,[h("b",{text:e.m+(e.n>1?" (×"+e.n+")":"")}),h("small",{text:clock(e.at)+" · "+T("build ","version ","vèsyon ")+(e.b||"?")+(e.w?" · "+e.w:"")}),
    e.s?h("pre",{text:e.s}):null,UI.key(T("Copy","Copier","Kopye"),function(){LV.copy(e.m+"\n"+(e.w||"")+"\n"+(e.s||""));},"small ghost")]));});
  if(errs.length)el.appendChild(h("div.st-keys",null,[UI.key(T("Clear the list","Vider la liste","Netwaye lis la"),function(){LV.errs.length=0;try{localStorage.removeItem("clavis_errors");}catch(x){}paintRoom();},"small ghost",{id:"st-errs-clear"})]));
  p.appendChild(el);
  /* say it in your own words */
  p.appendChild(h("h4.st-sec",null,[T("Say it in your own words","Dites-le avec vos mots","Di l ak pwòp mo pa w"),h("small",{text:T("what happened, and what you were doing","ce qui s’est passé, et ce que vous faisiez","sa k te pase, ak sa ou t ap fè")})]));
  var ta=h("textarea.st-ta",{id:"st-note","aria-label":T("What happened, in your own words","Ce qui s’est passé, avec vos mots","Sa k te pase, ak pwòp mo pa w"),placeholder:T("For example: the Scholarly results stay empty when I search for a book title…","Par exemple : les résultats savants restent vides quand je cherche un titre de livre…","Pa egzanp: rezilta akademik yo rete vid lè m chèche tit yon liv…")});ta.value=S.note;
  ta.addEventListener("input",LV.debounce?LV.debounce(function(){S.note=ta.value;try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}},400):function(){S.note=ta.value;});
  var ticks=h("div.st-ticks",null,[["report",T("the checks","les contrôles","tès yo")],["errors",T("the last ten errors","les dix dernières erreurs","dis dènye erè yo")],["device",T("this device","cet appareil","aparèy sa a")]].map(function(x){
    var cb=h("input",{type:"checkbox",id:"st-t-"+x[0]});cb.checked=S.ticks[x[0]]!==false;cb.addEventListener("change",function(){S.ticks[x[0]]=cb.checked;try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}});
    return h("label",null,[cb,T("With ","Avec ","Avèk ")+x[1]]);}));
  p.appendChild(h("div.st-card",null,[ta,ticks,h("div.st-keys",null,[UI.key(T("Save as a file","Enregistrer dans un fichier","Anrejistre nan yon fichye"),function(){S.note=ta.value;LV.download("clavis-troubleshoot-"+today()+".txt",report(),"text/plain");},"small primary",{id:"st-save-report"}),
    UI.key(T("Copy all","Tout copier","Kopye tout"),function(){S.note=ta.value;LV.copy(report());},"small",{id:"st-copy-report"})]),
    h("p.st-note",{text:T("The file stays with you: Clavis sends nothing. Keep it with the build number, or hand it to whoever helps you.","Le fichier reste avec vous : Clavis n’envoie rien. Gardez-le avec le numéro de version, ou donnez-le à qui vous aide.","Fichye a rete avè w: Clavis pa voye anyen. Kenbe l ak nimewo vèsyon an, oswa bay moun k ap ede w la.")})]));
  setTimeout(function(){paintSum();},0);return p;}
function rowFor(c){var r=TS.res[c.id]||{s:"wait",v:TS.at?T("Checking…","Contrôle…","Ap tcheke…"):T("Not checked yet","Pas encore contrôlé","Poko tcheke")};
  var b=h("button.st-row",{type:"button",id:"st-c-"+c.id,"data-id":c.id,"aria-expanded":TS.open[c.id]?"true":"false",on:{click:function(){TS.open[c.id]=!TS.open[c.id];paintRow(c.id);}}},
    [h("span.st-sg."+r.s,{text:SIGN[r.s]||"","aria-hidden":"true"}),h("span.st-rn",null,[h("b",{text:c.name}),h("span",{text:word(r.s)+" · "+(r.v||"")})]),h("span.st-chev",{text:"›","aria-hidden":"true"})]);
  var wrap=h("div",{"data-row":c.id},[b]);if(TS.open[c.id])wrap.appendChild(why(r));return wrap;}
function why(r){var w=h("div.st-why");w.appendChild(h("p",null,[h("b",{text:T("Why: ","Pourquoi : ","Poukisa: ")}),r.why||T("Nothing more to say.","Rien de plus à dire.","Pa gen anyen pou di ankò.")]));
  if(r.fix)w.appendChild(h("p",null,[h("b",{text:T("What to do: ","Quoi faire : ","Kisa pou fè: ")}),r.fix]));return w;}
function paintRow(id){var w=main&&main.querySelector('[data-row="'+id+'"]');if(!w)return;var c=null;CHECKS().forEach(function(x){if(x.id===id)c=x;});if(!c)return;
  var had=document.activeElement&&document.activeElement.id==="st-c-"+id,n=rowFor(c);w.replaceWith(n);if(had)try{n.querySelector("button").focus({preventScroll:true});}catch(e){}}
function dialSvg(){var cx=75,cy=80,r=60,arc=function(a0,a1,cls){var p=function(a){var t=Math.PI*(1-a);return [cx+r*Math.cos(t),cy-r*Math.sin(t)];},s=p(a0),e=p(a1);
    return '<path class="arc '+cls+'" d="M'+s[0].toFixed(1)+' '+s[1].toFixed(1)+' A'+r+' '+r+' 0 0 1 '+e[0].toFixed(1)+' '+e[1].toFixed(1)+'"/>';};
  var ticks="";for(var i=0;i<=10;i++){var t=Math.PI*(1-i/10),x1=cx+(r-9)*Math.cos(t),y1=cy-(r-9)*Math.sin(t),x2=cx+(r-3)*Math.cos(t),y2=cy-(r-3)*Math.sin(t);
    ticks+='<line class="tk" x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'"/>';}
  return '<svg viewBox="0 0 150 92" role="img" aria-label="'+T("The whole, on a gauge","L’ensemble, sur une jauge","Tout la, sou yon jòj")+'"><path class="face" d="M10 80 A65 65 0 0 1 140 80 Z"/>'+arc(0,.33,"a1")+arc(.335,.66,"a2")+arc(.665,1,"a3")+ticks+
    '<line class="nd" id="st-needle" x1="75" y1="80" x2="75" y2="27" style="transform:rotate(-90deg)"/><circle class="hub" cx="75" cy="80" r="4.2"/>'+
    '<text class="lab" x="12" y="91">'+T("WRONG","NE VA PAS","PA BON")+'</text><text class="lab" x="138" y="91" text-anchor="end">'+T("FINE","BIEN","BON")+'</text></svg>';}
function paintSum(){var sr=main&&main.querySelector("#st-sum-r"),nd=main&&main.querySelector("#st-needle");if(!sr)return;var c=tally(),n=c.ok+c.look+c.bad;
  var score=n?(c.ok+c.look*.5)/n:0,deg=-90+180*score;if(nd)nd.style.transform="rotate("+deg.toFixed(1)+"deg)";
  LV.clear(sr);var chips=h("div.st-tally",{id:"st-tally"},[h("span.st-chip.ok",null,["✓ ",h("b",{text:String(c.ok)})," ",word("ok")]),h("span.st-chip.look",null,["! ",h("b",{text:String(c.look)})," ",word("look")]),
    h("span.st-chip.bad",null,["✕ ",h("b",{text:String(c.bad)})," ",word("bad")]),c.off?h("span.st-chip.off",null,["– ",h("b",{text:String(c.off)})," ",word("off")]):null]);
  var head=!TS.at?T("Not checked yet.","Pas encore contrôlé.","Poko tcheke."):TS.busy?T("Checking…","Contrôle…","Ap tcheke…"):c.bad?T("Something is wrong: open the lines marked ✕.","Quelque chose ne va pas : ouvrez les lignes marquées ✕.","Gen yon bagay ki pa bon: louvri liy ki make ✕ yo."):c.look?T("Clavis works; a few things are worth a look.","Clavis fonctionne ; quelques points méritent un regard.","Clavis mache; kèk bagay merite yon gade."):T("Everything Clavis needs is in order.","Tout ce dont Clavis a besoin est en ordre.","Tout sa Clavis bezwen an lòd.");
  sr.appendChild(h("p",{id:"st-verdict",style:{margin:"0","font-weight":"600"},text:head}));sr.appendChild(chips);
  sr.appendChild(h("div.st-when",{text:TS.at?T("Checked ","Contrôlé ","Tcheke ")+clock(TS.at):""}));
  sr.appendChild(h("div.st-keys",null,[UI.key(TS.busy?T("Checking…","Contrôle…","Ap tcheke…"):T("Check everything","Tout contrôler","Tcheke tout"),function(){if(!TS.busy)runAll();},"small primary",{id:"st-check",disabled:TS.busy?"":null})]));}
function report(){var L=[],c=tally(),list=CHECKS();L.push("Clavis · "+T("Troubleshoot report","Rapport de dépannage","Rapò depanaj"));L.push(T("Build ","Version ","Vèsyon ")+LV.BUILD+" · "+shellName()+" · "+new Date().toLocaleString(LV.loc()));
  if(S.note.trim()){L.push("");L.push(T("In my own words:","Avec mes mots :","Ak pwòp mo pa m:"));L.push(S.note.trim());}
  if(S.ticks.report!==false){L.push("");L.push("== "+T("The checks","Les contrôles","Tès yo")+" ("+(TS.at?clock(TS.at):T("not run","non lancés","pa fèt"))+"): "+c.ok+" "+word("ok")+", "+c.look+" "+word("look")+", "+c.bad+" "+word("bad"));
    GROUPS().forEach(function(g){L.push("-- "+g[1]);list.filter(function(x){return x.g===g[0];}).forEach(function(x){var r=TS.res[x.id];if(r)L.push("["+word(r.s)+"] "+x.name+": "+(r.v||""));});});}
  if(S.ticks.errors!==false){var e=(LV.errs||[]).slice(-10).reverse();L.push("");L.push("== "+T("The last ten errors","Les dix dernières erreurs","Dis dènye erè yo")+" ("+e.length+")");
    e.forEach(function(x){L.push(new Date(x.at).toISOString().slice(0,19).replace("T"," ")+" · "+x.m+(x.w?" · "+x.w:""));if(x.s)L.push("   "+x.s.split("\n").slice(0,3).join("\n   "));});}
  if(S.ticks.device!==false){L.push("");L.push("== "+T("This device","Cet appareil","Aparèy sa a"));L.push(navigator.userAgent);L.push(innerWidth+"×"+innerHeight+" @"+(window.devicePixelRatio||1)+" · "+(navigator.language||"")+" · "+T("language in Clavis: ","langue dans Clavis : ","lang nan Clavis: ")+LV.lang());}
  return L.join("\n")+"\n";}

/* ====================== at start, and the doors into the studio ====================== */
applyLook();
if(document.body)applyAll();else document.addEventListener("DOMContentLoaded",applyAll);
LV.on("rendered",function(){prune();if(S.words.length){if(MAP===null)index();title();}});
LV.on("settings",function(k){if(k==="lang"){index();applyAll();if(room){paintRail();var t=$("st-title");if(t)t.textContent=T("Author Studio","Atelier de l’auteur","Atelye otè a");paintKept(false);paintRoom();}}
  else if(k==="dress"&&room&&cur==="look")setTimeout(paintRoom,60);});
LV.on("dress",function(){if(room&&cur==="look")setTimeout(paintRoom,60);});
window.addEventListener("keydown",function(e){if(e.key!=="Escape"||!room)return;if(pop){closePop();e.preventDefault();e.stopPropagation();return;}
  if(picking){pickOff();e.preventDefault();e.stopPropagation();return;}
  if(room.contains(document.activeElement)||!document.querySelector(".sheet")){e.preventDefault();e.stopPropagation();close();}},true);
LV.studio={open:open,close:close,go:function(r){open(r);},dock:setDock,check:runAll,pick:function(on){on===false?pickOff():pickOn();},
  state:function(){return {open:!!room,room:cur,docked:docked,picking:picking,changes:changes(),words:clone(S.words),look:clone(S.look),log:S.log.length,checked:TS.at,results:clone(TS.res)};},
  bringIn:bringIn,report:report,allowed:allowed};
})();
