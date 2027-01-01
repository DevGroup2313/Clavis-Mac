/* CLAVIS · THE AUTHOR STUDIO (build 131), with Troubleshoot first; build 136: in full parity with Ingenium's.
   Her words (26 November 2026): "I want an Author Studio with a troubleshooting page built into the Clavis app. I want full agency and
   Authorship over the Clavis app both inside of Ingenium and the Forge and in the Clavis app itself through the Author Studio". Then (28
   November 2026): "The Author Studio looks a little off right now, I want full parity with Ingenium, do not take any shortcuts please."
   Built now as Ingenium's Author Studio is, part for part (its r236, the studio itself; r329, Troubleshoot and the rail she approved; r353,
   the studio raised; r226, Your layers), in Clavis's own palette, letters and keys:
   - a studio over the whole window, or docked at the right (480 px) with Clavis live beside it, its rail then only its marks;
   - its top bar: the pen's seal and Author Studio; All changes kept · on this device (with the count, flashing on every save); Show Clavis
     beside, Export all, Import all, Reset all (in plum, asked first), Close;
   - its rail: Troubleshoot (New), The Editor, Words, Names, Menu, Look, Additions, Change log, each with its mark and its count; the room
     she is in pressed into the rail; under the pointer a room glides and its mark tilts;
   - each room under its kicker, its title and its line; its cards raised slabs that rise in one after another; the Editor's kinds raised
     tiles, each with its room's mark on a disc, leaning toward the pointer; the rows raised plates; the fields lit wells; the layers'
     strip a well whose chosen part slides under the choice; the top bar's keys raised keys that lift and sink;
   - Troubleshoot: Check everything, with the gauge (fine, worth a look, wrong); the checks in four groups, each line unfolding to say why
     and what to do; what went wrong; say it in your own words, with what she ticks (Clavis has no model: it is copied or saved as a file,
     and nothing is sent);
   - The Editor: What are you changing (five kinds), Straight to the page, Lately;
   - Words: Rewrite words (Edit words on the page), Find words (every sentence Clavis says, with where it says it), Your words;
   - Names: Clavis's name; each room's name in the Menu (and in the bar where its key is named apart), its line in the Menu, its title;
   - Menu (Ingenium's Side bar): the order of the rooms in each of the Menu's groups, and which of them it shows; the bar follows it.
     Display, Home and the Author Studio always stay, so the way back is never hidden;
   - Look: ready looks; the accent colour; the gold thread by day and by night; the headings' and the text's letters; the keys' depth;
   - Additions (Ingenium's Your layers): pages of her own (each in a frame of its own, apart from her data, with its key in the Menu),
     sections added to a page (written text, or HTML in a frame), scripts that run as Clavis starts, styles that win over Clavis's own, and
     Home's folders set aside; Start without your layers, and on its own after a start that stopped while one of her scripts ran;
   - Change log: every change, newest first, each with Undo (an undo is itself logged, and can be undone); Undo the last change.
   A rewrite is kept as the words it replaces and the words that replace them, in the language it was made in, and applied as Clavis
   starts and whenever a page draws them again; never inside what is hers or comes from a source.
   Kept on this device (clavis_author, clavis_layers), sealed with everything else when the sign-in is on (src/lock.js). An edition leaves
   the studio out (LV.edAllows("studio")), as Ingenium's editions leave out hers. No red, peach or green: fine in Clavis's slate, worth a
   look in its gold, wrong in its plum, each with its word as well as its colour. */
(function(){
"use strict";
var LV=window.LV,UI=LV.ui,h=LV.h,T=LV.T,$=LV.$;
var KEY="clavis_author",LKEY="clavis_layers",BOOTKEY="clavis_layers_boot",SAFEKEY="clavis_layers_safe";
function blank(){return {v:1,words:[],look:{},side:{},log:[],note:"",page:[],ticks:{report:true,errors:true,device:true,record:false}};}
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||"null");if(o&&o.v===1){var b=blank();
  b.words=Array.isArray(o.words)?o.words.filter(okWord):[];b.look=okLook(o.look);b.side=okSide(o.side);b.log=Array.isArray(o.log)?o.log.slice(0,300):[];b.page=Array.isArray(o.page)?o.page.filter(okPage).slice(0,400):[];b.note=String(o.note||"");
  if(o.ticks&&typeof o.ticks==="object")b.ticks={report:o.ticks.report!==false,errors:o.ticks.errors!==false,device:o.ticks.device!==false,record:o.ticks.record===true};return b;}}catch(e){}return blank();}
function okWord(w){return w&&typeof w.from==="string"&&typeof w.to==="string"&&w.from.trim()&&typeof w.lang==="string"&&typeof w.scope==="string"&&w.id;}
var HEX=/^#[0-9a-f]{6}$/i;
function okLook(l){var o={};if(!l||typeof l!=="object")return o;
  ["accent","goldDay","goldNight"].forEach(function(k){if(HEX.test(l[k]||""))o[k]=String(l[k]).toLowerCase();});
  if(HEAD[l.head]&&l.head!=="cormorant")o.head=l.head;if(TEXT[l.text]&&l.text!=="inter")o.text=l.text;if(l.depth==="soft"||l.depth==="deep")o.depth=l.depth;return o;}
/* the letters Clavis carries (Cormorant, Cinzel, Inter, Atkinson Hyperlegible), and those every computer has, as Ingenium's Look offers */
var HEAD={cormorant:null,cinzel:"'Clavis Cinzel','Cinzel',Georgia,serif",palatino:"Palatino,'Palatino Linotype','Book Antiqua',Georgia,serif",
  baskerville:"Baskerville,'Baskerville Old Face','Libre Baskerville',Georgia,serif",garamond:"Garamond,'EB Garamond','Adobe Garamond Pro',Georgia,serif",
  georgia:"Georgia,'Times New Roman',serif",serif:"ui-serif,'New York',Georgia,'Times New Roman',serif",sans:"var(--sans)"};
var TEXT={inter:null,atkinson:"'Clavis Atkinson','Atkinson Hyperlegible',Verdana,Tahoma,sans-serif",avenir:"'Avenir Next',Avenir,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
  helvetica:"'Helvetica Neue',Helvetica,Arial,sans-serif",verdana:"Verdana,Tahoma,Geneva,sans-serif",georgia:"Georgia,'Times New Roman',serif",
  sans:"system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"};
/* the Menu's groups as built (src/ui.js, UI.menu), each room by its key's name (mn-…, and bar-… where the bar carries it too) */
function GROUPS_SIDE(){return [["rooms",T("Rooms","Salles","Sal yo"),["home","library","travel","interpres","history"]],["apps",T("Apps","Apps","Aplikasyon"),["tabula","abacus","imago","scriba","fontes"]],
  ["clavis","Clavis",["guide","news","studio","about"]]];}   /* build 173: Fontes with the apps; What's new after the Guided tour */
var KEEP_SHOWN={display:1,home:1,studio:1};
function sideKnown(){var k={};GROUPS_SIDE().forEach(function(g){g[2].forEach(function(r){k[r]=g[0];});});return k;}
function okSide(sd){var o={};if(!sd||typeof sd!=="object")return o;var known=sideKnown();
  if(sd.order&&typeof sd.order==="object"){var or={};Object.keys(sd.order).forEach(function(g){var l=sd.order[g];if(!Array.isArray(l))return;
    var ok=l.filter(function(r,i){return known[r]===g&&l.indexOf(r)===i;});if(ok.length)or[g]=ok;});if(Object.keys(or).length)o.order=or;}
  if(Array.isArray(sd.hidden)){var hd=sd.hidden.filter(function(r,i){return known[r]&&!KEEP_SHOWN[r]&&sd.hidden.indexOf(r)===i;});if(hd.length)o.hidden=hd;}return o;}
var S=load();
/* her layers (Ingenium's r226): her own additions, loaded as Clavis starts; nothing in the built page is changed */
var CARDS=["recent","desk","kept"];
function lblank(){return {v:1,pages:[],sections:[],scripts:[],styles:[],hide:{cards:[]}};}
function str(v,n){v=v==null?"":String(v);return n?v.slice(0,n):v;}
function lload(){try{return lclean(JSON.parse(localStorage.getItem(LKEY)||"null"));}catch(e){return lblank();}}
function lclean(o){try{if(o&&o.v===1){var b=lblank(),arr=function(a){return Array.isArray(a)?a.filter(function(x){return x&&x.id;}):[];};
  b.pages=arr(o.pages).filter(function(p){return typeof p.html==="string";}).map(function(p){return {id:str(p.id,40),name:str(p.name,40)||"…",icon:str(p.icon,4)||"✦",html:p.html,on:p.on!==false};});
  b.sections=arr(o.sections).filter(function(s){return typeof s.body==="string";}).map(function(s){return {id:str(s.id,40),page:str(s.page,20)||"home",place:s.place==="foot"?"foot":"top",title:str(s.title,80),kind:s.kind==="html"?"html":"md",body:s.body,on:s.on!==false};});
  b.scripts=arr(o.scripts).filter(function(s){return typeof s.code==="string";}).map(function(s){return {id:str(s.id,40),name:str(s.name,60)||"…",code:s.code,on:s.on!==false,err:str(s.err,400),ranAt:+s.ranAt||0};});
  b.styles=arr(o.styles).filter(function(s){return typeof s.css==="string";}).map(function(s){return {id:str(s.id,40),name:str(s.name,60)||"…",css:s.css,on:s.on!==false};});
  b.hide.cards=(o.hide&&Array.isArray(o.hide.cards)?o.hide.cards:[]).filter(function(c,i,a){return CARDS.indexOf(c)>=0&&a.indexOf(c)===i;});return b;}}catch(e){}return lblank();}
var Y=lload();
/* a safe start (Ingenium's): asked for, or on its own when the last start stopped while one of her scripts ran (its mark is still there) */
var SAFE=false,SAFEWHY="";
try{if(/(^|[?&])safe(=1)?(&|$)/.test(String(location.search||"").replace(/^\?/,""))||localStorage.getItem(SAFEKEY)==="1"){SAFE=true;SAFEWHY="asked";}
  else{var bt=JSON.parse(localStorage.getItem(BOOTKEY)||"null");if(bt&&bt.at&&Date.now()-bt.at<6*3600e3){SAFE=true;SAFEWHY="stopped:"+String(bt.name||"");}}}catch(e){}
function clone(o){return o==null?o:JSON.parse(JSON.stringify(o));}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){LV.toast(T("The studio could not keep this change on this device.","L’atelier n’a pas pu garder ce changement sur cet appareil.","Atelye a pa t ka kenbe chanjman sa a sou aparèy sa a."));}
  paintKept(true);}
function lsave(){try{localStorage.setItem(LKEY,JSON.stringify(Y));}catch(e){LV.toast(T("Your layers could not be kept on this device: it may be full.","Vos ajouts n’ont pas pu être gardés sur cet appareil : il est peut-être plein.","Ajou ou yo pa t ka kenbe sou aparèy sa a: li ka plen."));}}
function today(){return new Date().toISOString().slice(0,10);}
function clock(ms){try{return new Date(ms).toLocaleString(LV.loc(),{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});}catch(e){return new Date(ms).toISOString().slice(0,16).replace("T"," ");}}
function hhmm(t){var d=new Date(t);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
function short(s,n){s=String(s||"").replace(/\s+/g," ").trim();n=n||60;return s.length>n?s.slice(0,n-1)+"…":s;}
function toast(m,ms){LV.toast(m,ms||3200);}
function allowed(){return !LV.edAllows||LV.edAllows("studio");}
function svg(d,cls){return '<svg'+(cls?' class="'+cls+'"':'')+' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';}
var PEN=svg('<path d="M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16 4 20z"/><path d="M14.3 6.9l2.8 2.8"/>');
function mark(html){return h("span",{"aria-hidden":"true",html:html});}

/* ====================== the rewrites, applied wherever Clavis draws the words ====================== */
/* never inside what is hers or comes from a source */
var ZONES="script,style,noscript,template,iframe,svg,canvas,video,audio,[contenteditable=\"\"],[contenteditable=\"true\"],[contenteditable=\"plaintext-only\"],"+
  "#cv-studio,#cv-st-pop,#cv-st-hl,#cv-st-pickbar,#cv-st-ask,.cv-lyr,.res,.reader article,ol.trail,.list .item,#cv-desk,.cv-fw,.tc-el,.sticky-panel,#sticky-pins,.qsc-screen,#cvLockDoor,"+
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
  history:T("History","Historique","Istwa"),travel:T("Travel","Voyages","Vwayaj"),interpres:"Interpres",read:T("the reader","la liseuse","lektè a"),paper:T("a paper","un article","yon atik"),author:T("an author","un auteur","yon otè")};};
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
function U(){return T("Undone: ","Annulé : ","Anile: ");}
function log(e){e.lid=LV.uid("l");e.at=Date.now();S.log.unshift(e);if(S.log.length>300)S.log.length=300;}
function setWord(r,old){var before=null,rec;
  if(!old)for(var i=0;i<S.words.length;i++){var w=S.words[i];if(w.lang===r.lang&&w.from===r.from&&w.scope===r.scope&&(w.key||"")===(r.key||"")){old=w;break;}}
  if(old){before=clone(old);unapply(old.id);old.to=r.to;old.scope=r.scope;old.place=r.place||old.place||"";old.at=Date.now();rec=old;}
  else{rec={id:LV.uid("w"),kind:r.kind||"words",key:r.key||"",lang:r.lang,from:r.from,to:r.to,scope:r.scope,place:r.place||"",at:Date.now()};S.words.push(rec);}
  log({k:"word",id:rec.id,what:(rec.kind==="name"?T("Named: ","Nommé : ","Non: "):T("Rewritten: ","Réécrit : ","Reekri: "))+LV.q(short(rec.from,40))+" → "+LV.q(short(rec.to,40))+" ("+placeLabel(rec.scope)+")",before:before,after:clone(rec)});
  save();applyAll();return rec;}
function removeWord(id,quiet){var w=findWord(id);if(!w)return;var before=clone(w);unapply(id);S.words.splice(S.words.indexOf(w),1);
  if(!quiet)log({k:"word",id:id,what:T("Restored: ","Rétabli : ","Retabli: ")+LV.q(short(before.from,50))+" ("+placeLabel(before.scope)+")",before:before,after:null});save();applyAll();}
function setLook(key,val){var before=S.look[key]==null?null:S.look[key];if(val==null||val===""){delete S.look[key];}else S.look[key]=val;
  var after=S.look[key]==null?null:S.look[key];if(before===after)return;
  log({k:"look",key:key,what:(after==null?T("Gave back ","Rendu ","Remete "):T("Set ","Choisi ","Chwazi "))+(LV.lang()==="de"?lookName(key):lookName(key).toLowerCase())+(after==null?"":": "+lookVal(key,after)),before:before,after:after});save();applyLook();}
function lookAll(next,label){var before=clone(S.look);S.look=okLook(next);if(JSON.stringify(before)===JSON.stringify(S.look))return;
  log({k:"lookall",what:label,before:before,after:clone(S.look)});save();applyLook();}
function sideSet(next,label){var before=clone(S.side);S.side=okSide(next);if(JSON.stringify(before)===JSON.stringify(S.side))return;
  log({k:"side",what:label,before:before,after:clone(S.side)});save();applySide();}
/* a layer changed: the change log keeps what that one layer was before (not every layer), so an undo puts it back as it was, in its place */
function layerSet(kind,item,label,remove){var list=kind==="hide"?null:Y[kind],before,at=-1;
  if(kind==="hide"){before=clone(Y.hide.cards);Y.hide.cards=item;}
  else{for(var i=0;i<list.length;i++)if(list[i].id===item.id){at=i;break;}before=at>=0?clone(list[at]):null;
    if(remove){if(at>=0)list.splice(at,1);}else if(at>=0)list[at]=item;else list.push(item);}
  log({k:"layer",kind:kind,id:kind==="hide"?"":item.id,i:at,what:label,before:before});lsave();save();applyLayers();}
function layerUndo(e){var now;if(e.kind==="hide"){now=clone(Y.hide.cards);Y.hide.cards=Array.isArray(e.before)?clone(e.before):[];return now;}
  var list=Y[e.kind];if(!list)return null;var at=-1;for(var i=0;i<list.length;i++)if(list[i].id===e.id){at=i;break;}now=at>=0?clone(list[at]):null;
  if(e.before==null){if(at>=0)list.splice(at,1);}else if(at>=0)list[at]=clone(e.before);else list.splice(e.i>=0?Math.min(e.i,list.length):list.length,0,clone(e.before));return now;}
function snap(){return {words:clone(S.words),look:clone(S.look),side:clone(S.side),page:clone(S.page||[])};}
function undo(lid){var e=null;for(var i=0;i<S.log.length;i++)if(S.log[i].lid===lid){e=S.log[i];break;}if(!e||e.undone)return;
  if(e.k==="word"){var cur=findWord(e.id),now=cur?clone(cur):null;if(cur)unapply(cur.id);
    if(e.before){if(cur){for(var k in cur)delete cur[k];Object.assign(cur,clone(e.before));}else S.words.push(clone(e.before));}else if(cur)S.words.splice(S.words.indexOf(cur),1);
    e.undone=true;log({k:"word",id:e.id,what:U()+e.what,before:now,after:e.before?clone(e.before):null});}
  else if(e.k==="look"){var nv=S.look[e.key]==null?null:S.look[e.key];if(e.before==null)delete S.look[e.key];else S.look[e.key]=e.before;
    e.undone=true;log({k:"look",key:e.key,what:U()+e.what,before:nv,after:e.before});}
  else if(e.k==="lookall"){var nl=clone(S.look);S.look=okLook(e.before||{});e.undone=true;log({k:"lookall",what:U()+e.what,before:nl,after:clone(S.look)});}
  else if(e.k==="side"){var ns=clone(S.side);S.side=okSide(e.before||{});e.undone=true;log({k:"side",what:U()+e.what,before:ns,after:clone(S.side)});}
  else if(e.k==="layer"){var was=layerUndo(e);e.undone=true;log({k:"layer",kind:e.kind,id:e.id,i:e.i,what:U()+e.what,before:was});lsave();}
  else if(e.k==="snap"){var nowS=snap();unapplyAll();S.words=clone(e.before.words)||[];S.look=okLook(e.before.look);S.side=okSide(e.before.side);if(e.before.page)S.page=clone(e.before.page).filter(okPage);
    e.undone=true;log({k:"snap",what:U()+e.what,before:nowS});pgRedraw();}
  else if(e.k==="page"){var np=clone(S.page);S.page=(clone(e.before)||[]).filter(okPage);e.undone=true;log({k:"page",what:U()+e.what,before:np});pgRedraw();}
  save();applyAll();applyLook();applySide();applyLayers();toast(T("Undone.","Annulé.","Anile."));paintRoom();}
function undoLast(){for(var i=0;i<S.log.length;i++)if(!S.log[i].undone){undo(S.log[i].lid);return;}toast(T("Nothing to undo.","Rien à annuler.","Pa gen anyen pou anile."));}
function sideCount(){return (S.side.hidden||[]).length+Object.keys(S.side.order||{}).length;}
function changes(){return S.words.length+Object.keys(S.look).length+sideCount()+(S.page||[]).length;}

/* ====================== the look: the accent, the gold thread, the letters, the keys' depth ====================== */
function lookName(k){return {accent:T("The accent colour","La couleur d’accent","Koulè aksan an"),goldDay:T("The gold thread, by day","Le fil d’or, le jour","Fil lò a, lajounen"),
  goldNight:T("The gold thread, by night","Le fil d’or, la nuit","Fil lò a, lannwit"),head:T("The headings’ letters","Les lettres des titres","Lèt tit yo"),
  text:T("The text’s letters","Les lettres du texte","Lèt tèks la"),depth:T("The depth of the keys","La profondeur des touches","Pwofondè bouton yo")}[k]||k;}
function lookVal(k,v){if(v==null)return T("as built","d’origine","jan li te fèt la");if(k==="head"||k==="text")return fontName(k,v);if(k==="depth")return depthName(v);return v;}
function depthName(v){return {soft:T("Soft","Douce","Dous"),deep:T("Deep","Profonde","Fon")}[v]||T("Clavis’s own","Celle de Clavis","Pa Clavis la");}
function fontName(k,v){return k==="head"?{cormorant:"Cormorant",cinzel:"Cinzel",palatino:"Palatino",baskerville:"Baskerville",garamond:"Garamond",georgia:"Georgia",
    serif:T("this device’s serif","l’empattement de cet appareil","seri aparèy sa a"),sans:T("the same as the text","les mêmes que le texte","menm jan ak tèks la")}[v]||v
  :{inter:"Inter",atkinson:"Atkinson Hyperlegible",avenir:"Avenir Next, Segoe UI",helvetica:"Helvetica Neue, Arial",verdana:"Verdana, Tahoma",georgia:T("Georgia (a serif)","Georgia (à empattement)","Georgia (ak seri)"),
    sans:T("this device’s sans-serif","le sans-empattement de cet appareil","san-seri aparèy sa a")}[v]||v;}
function rgb(hex){var m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex||"");return m?[parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)]:null;}
function hexOf(c){return "#"+c.map(function(x){x=Math.max(0,Math.min(255,Math.round(x)));return (x<16?"0":"")+x.toString(16);}).join("");}
function lighten(hex,t){var c=rgb(hex);return c?hexOf(c.map(function(x){return x+(255-x)*t;})):hex;}
function goldVars(hex,night){var c=rgb(hex);if(!c)return "";var s=c.join(","),a=function(x){return "rgba("+s+","+x+")";};
  var v="--gw:"+s+";--gold:"+hex+";--gold-hi:"+lighten(hex,.22)+";--q-rim:"+a(night?.46:.5)+";--q-rim-on:"+a(night?.66:.72)+";--q-ring:"+a(night?.16:.18)+";--i-ring:"+a(night?.16:.18)+
    ";--act-a:"+a(night?.14:.15)+";--act-b:"+a(.05)+";--act-press:"+a(night?.2:.22)+";--sep:"+a(night?.36:.4);
  if(night)v+=";--n-rim:"+a(.16)+";--n-rim2:"+a(.15)+";--n-rim3:"+a(.12);return v;}
/* the ready looks: each made of Clavis's own shades (its papers' names), never red, peach, green or tan; Clavis's own is the look as built */
function PRESETS(){return [[T("Clavis’s own","Celui de Clavis","Pa Clavis la"),{}],[T("Bluebell","Jacinthe","Jasent"),{accent:"#3b5278"}],[T("Amethyst","Améthyste","Ametis"),{accent:"#5b2a6e",head:"cinzel"}],
  [T("Pewter","Étain","Plon"),{accent:"#4f4b5a",goldDay:"#9a96a6",goldNight:"#c9c5d4"}],[T("Ink","Encre","Lank"),{accent:"#26262e",head:"baskerville",depth:"soft"}],
  [T("Wisteria","Glycine","Glisin"),{accent:"#61386a",head:"garamond",depth:"deep"}]];}
function lookCss(){var L=S.look,css="";
  if(L.accent){var c=rgb(L.accent),deep=hexOf(c.map(function(x){return x+(255-x)*.14;})),nA=lighten(L.accent,.7),nG=lighten(L.accent,.76);
    css+='html:root[data-dress][data-dress]{--t-ink:'+L.accent+';--gold-ink:'+deep+';--st-acc:'+L.accent+'}\n'+
      'html:root[data-dress="night"][data-dress]{--t-ink:'+nA+';--accent:'+nA+';--gold-ink:'+nG+';--st-acc:'+nA+'}\n';}
  if(L.goldDay){css+='html:root[data-dress="day"][data-dress]{'+goldVars(L.goldDay,false)+"}\n"+
    'html:root[data-dress="day"][data-dress] .bar{background-image:linear-gradient(90deg,transparent,rgba(var(--gw),.5) 30%,rgba(var(--gw),.5) 70%,transparent)}\n';}
  if(L.goldNight){css+='html:root[data-dress="night"][data-dress]{'+goldVars(L.goldNight,true)+"}\n"+
    'html:root[data-dress="night"][data-dress] .bar{background-image:linear-gradient(90deg,transparent,rgba(var(--gw),.36) 30%,rgba(var(--gw),.36) 70%,transparent)}\n';}
  if(L.head&&HEAD[L.head])css+="html:root[data-dress]{--serif:"+HEAD[L.head]+"}\n";
  if(L.text&&TEXT[L.text])css+="html:root[data-dress]{--sans:"+TEXT[L.text]+";--read:"+TEXT[L.text]+"}\n";
  /* the keys' depth, as Ingenium's Look gives it: Soft is a finer lip and a fainter cast, Deep the heavier key with the family's weight */
  var K="html:root[data-dress] :is(.key,a.key,.dd-btn,.net)",KS="html:root[data-dress] :is(.key.small,.dd-btn,.net,.bar .key,.bar .dd-btn)",KT="html:root[data-dress] .key.tiny";
  if(L.depth==="soft")css+=K+"{--lip:2px}\n"+KS+"{--lip:1.5px}\n"+KT+"{--lip:1px}\n"+
    K+"{--key-cast:0 calc(var(--lip) + 2px) 6px -3px rgba(var(--fam),.2),0 calc(var(--lip) + 6px) 12px -8px rgba(var(--fam),.14)}\n"+
    'html:root[data-dress="night"] :is(.key,a.key,.dd-btn,.net){--key-cast:0 calc(var(--lip) + 2px) 7px -3px rgba(0,0,0,.6),0 calc(var(--lip) + 6px) 14px -8px rgba(0,0,0,.45)}\n';
  if(L.depth==="deep")css+=K+"{--lip:5px}\n"+KS+"{--lip:4px}\n"+KT+"{--lip:3px}\n"+
    K+"{--key-cast:0 calc(var(--lip) + 4px) 12px -4px rgba(var(--fam),.36),0 calc(var(--lip) + 12px) 24px -10px rgba(var(--fam),.28)}\n"+
    'html:root[data-dress="night"] :is(.key,a.key,.dd-btn,.net){--key-cast:0 calc(var(--lip) + 4px) 12px -4px rgba(0,0,0,.8),0 calc(var(--lip) + 12px) 24px -10px rgba(0,0,0,.62)}\n';
  return css;}
function applyLook(){var css=lookCss(),el=document.getElementById("cv-st-look");
  if(!css){if(el)el.remove();return;}if(!el){el=document.createElement("style");el.id="cv-st-look";}el.textContent=css;document.head.appendChild(el);}
/* a colour as built, read from the page itself while the studio's own is not set */
function builtVar(name,night,fallback){var d=document.documentElement,dress=d.getAttribute("data-dress");
  if((night&&dress==="night")||(!night&&dress!=="night")){var el=document.getElementById("cv-st-look"),dis=el&&el.parentNode;if(dis)el.remove();
    var v=getComputedStyle(d).getPropertyValue(name).trim();if(dis)document.head.appendChild(el);
    if(name==="--gw"){var c=v.split(",").map(function(x){return +x;});if(c.length===3&&c.every(function(x){return x>=0&&x<=255;}))return hexOf(c);}
    else if(HEX.test(v))return v.toLowerCase();}
  return fallback;}
function builtGold(night){return builtVar("--gw",night,night?"#e2cda0":"#be9c5c");}
function builtAccent(){return builtVar("--t-ink",false,"#61386a");}

/* ====================== the Menu (Ingenium's Side bar): the order of its rooms, and which it shows; the bar follows ====================== */
function groupOrder(g){var built=null;GROUPS_SIDE().forEach(function(x){if(x[0]===g)built=x[2];});built=built||[];var want=(S.side.order||{})[g];
  return want?want.concat(built.filter(function(r){return want.indexOf(r)<0;})):built.slice();}
function isHidden(r){return !KEEP_SHOWN[r]&&(S.side.hidden||[]).indexOf(r)>=0;}
/* the keys of one group stand together (in the Menu under its heading, in the bar between its fine lines): they are set in her order in
   the places they stand in, so nothing around them moves */
function arrange(root,pre,g){var els=[];groupOrder(g).forEach(function(r){var e=root.querySelector("#"+pre+r);if(e)els.push(e);});if(els.length<2)return;
  var built=els.slice().sort(function(a,b){return a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1;}),par=built[0].parentNode;
  if(!built.every(function(e){return e.parentNode===par;}))return;var anchor=built[0].previousSibling;
  els.forEach(function(e){par.insertBefore(e,anchor?anchor.nextSibling:par.firstChild);anchor=e;});}
function side(root,go){root=root||document;if(!root.querySelector)return;var menu=root.classList&&root.classList.contains("mn");
  GROUPS_SIDE().forEach(function(g){arrange(root,"mn-",g[0]);arrange(root,"bar-",g[0]);
    g[2].forEach(function(r){[root.querySelector("#mn-"+r),root.querySelector("#bar-"+r)].forEach(function(e){if(e)e.classList.toggle("st-hid",isHidden(r));});});
    /* a group whose rooms are all hidden goes with them, its heading too */
    if(menu){var grp=root.querySelector('.mn-group[data-group="'+g[0]+'"]');
      if(grp)grp.classList.toggle("st-hid",g[2].every(function(r){var e=root.querySelector("#mn-"+r);return !e||isHidden(r);}));}});
  /* her own pages (Additions, Pages), in the Menu after the Desk's apps */
  if(menu&&!SAFE){LV.qsa(".st-mine",root).forEach(function(e){e.remove();});var pages=Y.pages.filter(function(p){return p.on!==false;});
    var before=root.querySelector('.mn-group[data-group="clavis"]');
    if(pages.length&&before){var wrap=function(f){return go?go(f):f;},grid=h("div.mn-grid");
      pages.forEach(function(p){grid.appendChild(UI.key([h("span.mn-ico",{text:p.icon||"✦","aria-hidden":"true"}),h("span.mn-t",null,[h("b",{text:p.name}),h("small",{text:T("A page of your own","Une page à vous","Yon paj pa w")})])],
        wrap(function(){LV.go("mine",{p:p.id});}),"mn-row st-mine",{id:"mn-mine-"+p.id}));});
      before.parentNode.insertBefore(h("div.mn-group.st-mine",{"data-group":"mine"},[h("div.eyebrow.mn-h",{text:T("Your pages","Vos pages","Paj ou yo")}),grid]),before);}}}
function applySide(){side(document);}
function sideName(r){var e=document.getElementById("mn-"+r),b=e&&e.querySelector("b");if(b)return b.textContent;
  return {home:T("Home","Accueil","Akèy"),library:T("Your library","Votre bibliothèque","Bibliyotèk ou"),fontes:"Fontes",travel:T("Travel","Voyages","Vwayaj"),interpres:"Interpres",
    history:T("History","Historique","Istwa"),tabula:"Tabula",abacus:"Abacus",imago:"Imago",scriba:"Scriba",guide:T("Guided tour","Visite guidée","Vizit gide"),
    studio:T("Author Studio","Atelier de l’auteur","Atelye otè a"),about:T("About Clavis","À propos de Clavis","Apropo Clavis"),display:T("Display and settings","Affichage et réglages","Afichaj ak reglaj")}[r]||r;}
function sideMove(g,r,dir){var list=groupOrder(g),i=list.indexOf(r),j=i+dir;if(i<0||j<0||j>=list.length)return;list.splice(j,0,list.splice(i,1)[0]);
  var next=clone(S.side),built=[];GROUPS_SIDE().forEach(function(x){if(x[0]===g)built=x[2];});next.order=next.order||{};
  if(JSON.stringify(list)===JSON.stringify(built))delete next.order[g];else next.order[g]=list;
  sideSet(next,T("Moved ","Déplacé ","Deplase ")+sideName(r)+" "+(dir<0?T("up","vers le haut","anwo"):T("down","vers le bas","anba"))+T(" in the Menu"," dans le Menu"," nan Meni an"));paintRoom();}
function sideShow(r,on){if(KEEP_SHOWN[r])return;var next=clone(S.side),hd=(next.hidden||[]).filter(function(x){return x!==r;});if(!on)hd.push(r);next.hidden=hd;
  sideSet(next,(on?T("Showed ","Montré ","Montre "):T("Hid ","Caché ","Kache "))+sideName(r)+T(" in the Menu and the bar"," dans le Menu et la barre"," nan Meni an ak ba a"));paintRoom();}

/* ====================== her layers: applied as Clavis starts, unless it starts without them ====================== */
/* her styles win over Clavis's own: each of her selectors is given the weight of two ids more, read by the browser's own parser (Ingenium's) */
var BOOST="html:not(#cv-a):not(#cv-b)";
function boostSel(sel){return sel.split(",").map(function(x){x=x.trim();if(!x)return x;if(/^html\b/i.test(x))return x.replace(/^html/i,BOOST);if(/^:root\b/.test(x))return x.replace(/^:root/,BOOST);return BOOST+" "+x;}).join(", ");}
function boostRules(rules){var out=[];for(var i=0;i<rules.length;i++){var r=rules[i];
    if(r.selectorText!==undefined&&r.style){try{r.selectorText=boostSel(r.selectorText);}catch(e){}out.push(r.cssText);}
    else if(r.cssRules&&r.conditionText!==undefined){var inner=boostRules(r.cssRules),head=r.cssText.slice(0,r.cssText.indexOf("{"));out.push(head+"{\n"+inner.join("\n")+"\n}");}
    else out.push(r.cssText);}return out;}
function boost(css){try{if(typeof CSSStyleSheet!=="function")return css;var sh=new CSSStyleSheet();if(typeof sh.replaceSync!=="function")return css;sh.replaceSync(String(css));var t=boostRules(sh.cssRules).join("\n");return t||css;}catch(e){return css;}}
var hideKey="";
function applyStyles(){var css="";if(!SAFE){Y.styles.forEach(function(s){if(s.on!==false&&s.css)css+="\n/* "+String(s.name||"style").replace(/\*\//g,"")+" */\n"+boost(s.css);});
    /* build 175: Home's three folders are the bookcase's three bays now (src/home175.js); a folder set aside sets its bay aside */
    Y.hide.cards.forEach(function(c){c=c.replace(/[^a-z]/g,"");css+='\n.catalogue > .icard[data-card="'+c+'"],.bcase .bc-bay[data-card="'+c+'"]{display:none!important}';});}
  var hk=SAFE?"":Y.hide.cards.join(",");if(hk!==hideKey){hideKey=hk;if(LV.emit)LV.emit("homecards");}
  var el=document.getElementById("cv-st-layers");if(!css){if(el)el.remove();return;}if(!el){el=document.createElement("style");el.id="cv-st-layers";}el.textContent=css;document.head.appendChild(el);}
/* a page or a section of HTML runs in a frame of its own, as a preview does: it cannot read her data, and its links open in a new window */
function frameDoc(html){html=String(html||"");var base='<base target="_blank">';return /<head[^>]*>/i.test(html)?html.replace(/<head([^>]*)>/i,"<head$1>"+base):base+html;}
function frame(html,title,cls){var f=h("iframe"+(cls?"."+cls:""),{title:title||"",sandbox:"allow-scripts allow-forms allow-popups allow-modals",referrerpolicy:"no-referrer"});f.srcdoc=frameDoc(html);return f;}
/* written text: a plain Markdown (headings, lists, bold, italic, code, links), every letter of it escaped first */
function md(src){var esc=LV.esc||function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
  function inl(s){return esc(s).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,"<i>$1</i>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');}
  var out=[],list=null,para=[];function endP(){if(para.length){out.push("<p>"+inl(para.join(" "))+"</p>");para=[];}}function endL(){if(list){out.push("<ul>"+list.join("")+"</ul>");list=null;}}
  String(src||"").split(/\r?\n/).forEach(function(l){var m;if(!l.trim()){endP();endL();return;}
    if((m=/^(#{1,3})\s+(.*)$/.exec(l))){endP();endL();out.push("<h"+(m[1].length+2)+">"+inl(m[2])+"</h"+(m[1].length+2)+">");return;}
    if((m=/^\s*[-*]\s+(.*)$/.exec(l))){endP();(list=list||[]).push("<li>"+inl(m[1])+"</li>");return;}endL();para.push(l.trim());});endP();endL();return out.join("");}
function sections(){var m=$("main"),v=m&&m.querySelector(".view");LV.qsa(".cv-lyr",m||document).forEach(function(e){e.remove();});if(!v||SAFE)return;var path=LV.route().path;
  Y.sections.filter(function(s){return s.on!==false&&s.page===path;}).forEach(function(s){
    var c=h("section.cv-lyr",{"data-lyr":s.id},[s.title?h("h2.cv-lyr-h",{text:s.title}):null,s.kind==="html"?frame(s.body,s.title||T("A section of yours","Une section à vous","Yon seksyon pa w"),"cv-lyr-frame"):h("div.cv-lyr-md",{html:md(s.body)})]);
    if(s.place==="top"){/* build 175: on the new Home, under the search (section#hero); .drawer was the search card before */var at=path==="home"?(v.querySelector(".drawer")||v.querySelector("#hero")):v.querySelector("h1")||v.querySelector("#crumbs");if(at&&at.parentNode)at.parentNode.insertBefore(c,at.nextSibling);else v.insertBefore(c,v.firstChild);}
    else v.appendChild(c);});}
function applyLayers(){try{applyStyles();}catch(e){LV.err&&LV.err(e,"studio styles");}try{sections();}catch(e){LV.err&&LV.err(e,"studio sections");}}
var RAN=false;
function runScripts(){if(RAN)return;RAN=true;if(SAFE)return;var list=Y.scripts.filter(function(s){return s.on!==false&&s.code;});if(!list.length)return;
  list.forEach(function(s){try{localStorage.setItem(BOOTKEY,JSON.stringify({at:Date.now(),running:s.id,name:s.name||""}));}catch(e){}runOne(s);});
  try{localStorage.removeItem(BOOTKEY);}catch(e){}lsave();}
function runOne(s){try{(new Function(String(s.code)))();s.err="";}catch(e){s.err=String(e&&e.message||e).slice(0,400);if(LV.err)LV.err(e,T("your script ","votre script ","script ou ")+(s.name||""));}s.ranAt=Date.now();return !s.err;}
function safeStart(on){try{if(on)localStorage.setItem(SAFEKEY,"1");else{localStorage.removeItem(SAFEKEY);localStorage.removeItem(BOOTKEY);}}catch(e){}
  try{var u=location.pathname+String(location.search||"").replace(/([?&])safe(=1)?(&|$)/,"$1").replace(/[?&]$/,"")+location.hash;if(!on&&u!==location.pathname+location.search+location.hash)history.replaceState(null,"",u);}catch(e){}
  location.reload();}
/* a page of her own, in its own room (#/mine?p=…), behind Clavis's way back */
function pageOf(id){for(var i=0;i<Y.pages.length;i++)if(Y.pages[i].id===id)return Y.pages[i];return null;}
function pageName(id){var p=pageOf(id);return p?p.name:T("Your page","Votre page","Paj ou");}
UI.mine=function(m,p){var pg=pageOf(p&&p.p),v=h("div.view.st-minev");m.appendChild(v);
  if(!pg||pg.on===false||SAFE){v.appendChild(h("h1.h1",{text:pg?pg.name:T("No such page","Pas de telle page","Pa gen paj konsa")}));
    v.appendChild(h("p.say",{text:SAFE?T("Clavis started without your layers: this page comes back when you start with them again (Author Studio, Additions).","Clavis a démarré sans vos ajouts : cette page revient quand vous redémarrez avec eux (Atelier de l’auteur, Ajouts).","Clavis demare san ajou ou yo: paj sa a ap tounen lè ou demare ak yo ankò (Atelye otè a, Ajou).")
      :pg?T("This page is turned off, in the Author Studio’s Additions.","Cette page est désactivée, dans les Ajouts de l’atelier de l’auteur.","Paj sa a etenn, nan Ajou Atelye otè a."):T("It may have been removed in the Author Studio’s Additions.","Elle a peut-être été retirée dans les Ajouts de l’atelier de l’auteur.","Yo ka retire l nan Ajou Atelye otè a.")}));return;}
  document.title=pg.name+" · "+LV.NAME;v.appendChild(h("h1.h1",{text:pg.name}));v.appendChild(frame(pg.html,pg.name,"st-mine-frame"));};

/* ====================== the studio itself ====================== */
var room=null,cur="trouble",docked=false,pane=null,body=null,kept=null,railEl=null,opener=null;
/* the rooms' marks: Ingenium's own (r236 and r329) */
var IC={trouble:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17v3h3l5.2-5.2a4 4 0 0 0 5.3-5.3l-2.4 2.4-2.6-.6-.6-2.6z"/>',
  editor:'<path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18" cy="16" r="3"/>',words:'<path d="M5 6h14M9 6v12M15 10h4M17 10v8"/>',
  names:'<path d="M20 12l-8 8-8-8V4h8z"/><circle cx="8.5" cy="8.5" r="1.5"/>',menu:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M15 4.5v15M16.8 8.5h1.4M16.8 11.5h1.4M16.8 14.5h1.4"/>',
  look:'<circle cx="12" cy="12" r="8.5"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M12 20.5a2.5 2.5 0 0 1 0-5h1.5"/>',
  adds:'<path d="M12 5v14M5 12h14"/>',page:'<rect x="4" y="3.5" width="12" height="15" rx="2"/><path d="M7.5 8h5M7.5 11h3"/><path d="M13.5 13.5l6.5 2.6-2.8 1-1 2.8z"/>',log:'<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.5"/>'};
function ROOMS(){return [
  ["trouble",T("Troubleshoot","Dépannage","Depanaj"),T("See what is wrong, why, and what to do. Every check runs here; nothing of yours is sent.","Voyez ce qui ne va pas, pourquoi, et quoi faire. Chaque contrôle se fait ici ; rien de ce qui est à vous n’est envoyé.","Wè sa ki pa bon, poukisa, ak kisa pou fè. Chak tès fèt isit la; yo pa voye anyen ki pou ou.")],
  ["editor",T("The Editor","L’éditeur","Editè a"),T("Choose what to change. Everything is kept on this device, and every change can be undone.","Choisissez quoi changer. Tout est gardé sur cet appareil, et chaque changement peut être annulé.","Chwazi sa pou chanje. Tout kenbe sou aparèy sa a, e ou ka anile chak chanjman.")],
  ["page",T("The page","La page","Paj la"),T("Lift any part of Clavis, choose it, and rewrite, copy, move, add or restyle it, right on the page.","Soulevez n’importe quelle partie de Clavis, choisissez-la, et réécrivez-la, copiez-la, déplacez-la, ajoutez ou changez son apparence, sur la page même.","Leve nenpòt pati Clavis, chwazi l, epi reekri l, kopye l, deplase l, ajoute oswa chanje aparans li, sou paj la menm.")],
  ["words",T("Words","Mots","Mo"),T("Rewrite any words Clavis says: press them on the page, or find them here.","Réécrivez n’importe quels mots de Clavis : appuyez dessus sur la page, ou trouvez-les ici.","Reekri nenpòt mo Clavis di: peze yo sou paj la, oswa jwenn yo isit la.")],
  ["names",T("Names","Noms","Non"),T("Rename Clavis, and each of its rooms, and see them as they will read.","Renommez Clavis, et chacune de ses salles, et voyez-les comme elles se liront.","Chanje non Clavis, ak chak sal li yo, epi wè yo jan yo pral li.")],
  ["menu",T("Menu","Menu","Meni"),T("Drag the Menu’s rooms into the order you like, and show or hide them.","Glissez les salles du Menu dans l’ordre qui vous plaît, et montrez-les ou cachez-les.","Trennen sal Meni an nan lòd ou renmen, epi montre yo oswa kache yo.")],
  ["look",T("Look","Apparence","Aparans"),T("Choose Clavis’s colours, its letters and its keys’ depth, and watch it change.","Choisissez les couleurs de Clavis, ses lettres et la profondeur de ses touches, et regardez-le changer.","Chwazi koulè Clavis, lèt li ak pwofondè bouton li yo, epi gade l chanje.")],
  ["adds",T("Additions","Ajouts","Ajou"),T("Add pages, sections, scripts and styles of your own, or set things aside.","Ajoutez vos propres pages, sections, scripts et styles, ou mettez des choses de côté.","Ajoute pwòp paj, seksyon, script ak stil pa w, oswa mete bagay sou kote.")],
  ["log",T("Change log","Journal des changements","Jounal chanjman yo"),T("Every change, day by day, each with its Undo. Nothing here is lost.","Chaque changement, jour après jour, chacun avec son Annuler. Rien ici n’est perdu.","Chak chanjman, jou apre jou, chak ak Anile li. Anyen pa pèdi isit la.")]];}
function roomOf(k){var R=null;ROOMS().forEach(function(x){if(x[0]===k)R=x;});return R;}
function narrowWin(){return !!(window.matchMedia&&matchMedia("(max-width:900px)").matches);}
function iconRail(){return docked||!!(window.matchMedia&&matchMedia("(max-width:820px)").matches);}
function pill(label,fn,cls,attrs){var b=h("button.st-pill"+(cls?"."+cls:""),Object.assign({type:"button"},attrs||{}),[label]);b.addEventListener("click",function(e){e.preventDefault();fn.call(b,e);});return b;}
function card(title,lede,attrs){var c=h("div.st-card",attrs||null);if(title)c.appendChild(h("h3",{text:title}));if(lede)c.appendChild(h("p",{text:lede}));return c;}
function cap(s){s=String(s||"");return s.charAt(0).toUpperCase()+s.slice(1);}
function open(which){if(!allowed()){toast(T("This copy of Clavis has no Author Studio.","Cette copie de Clavis n’a pas d’atelier de l’auteur.","Kopi Clavis sa a pa gen Atelye otè."));return;}
  if(which==="checks")which="adds";if(which==="side")which="menu";if(which&&roomOf(which))cur=which;if(UI.closeSheet)UI.closeSheet();
  if(room){go(cur);focusRoom();return;}
  opener=document.activeElement;
  kept=h("span.st-kept",{id:"st-kept",role:"status"});
  var top=h("header.st-top",null,[h("div.st-brand",null,[h("span.st-seal",{html:PEN}),h("h2.st-title#st-title",{text:T("Author Studio","Atelier de l’auteur","Atelye otè a")})]),kept,
    h("div.st-keys",null,[
      pill(T("Show Clavis beside","Montrer Clavis à côté","Montre Clavis bò kote"),function(){setDock(!docked);},"",{id:"st-dock","aria-pressed":"false",title:T("Dock the studio at the right, with Clavis live beside it","Placer l’atelier à droite, Clavis vivant à côté","Mete atelye a adwat, ak Clavis vivan bò kote l")}),
      pill(T("Export all","Tout exporter","Ekspòte tout"),exportAll,"",{id:"st-export",title:T("Every rewritten word, name, the Menu, the look and your layers, in one file","Chaque mot réécrit, nom, le Menu, l’apparence et vos ajouts, en un seul fichier","Chak mo reekri, non, Meni an, aparans lan ak ajou ou yo, nan yon sèl fichye")}),
      pill(T("Import all","Tout importer","Enpòte tout"),importAll,"",{id:"st-import",title:T("Brings back an export","Reprend un export","Remete yon ekspòtasyon")}),
      pill(T("Reset all","Tout rétablir","Retabli tout"),resetAll,"bad",{id:"st-reset",title:T("Clavis as it was built; Undo is in the change log","Clavis tel qu’il a été construit ; Annuler est dans le journal","Clavis jan li te fèt la; Anile nan jounal la")}),
      pill(T("Close","Fermer","Fèmen"),close,"prim",{id:"st-close"})])]);
  railEl=h("nav.st-rail#st-rail",{role:"tablist","aria-label":T("The studio’s rooms","Les salles de l’atelier","Sal atelye a"),"aria-orientation":"vertical",on:{keydown:railKey}});
  body=h("div.st-body#st-room",{role:"tabpanel","aria-labelledby":"st-h"});
  pane=h("div.st-pane#st-pane",null,[h("div.st-mast",null,[h("div.st-kick",{text:T("Author Studio","Atelier de l’auteur","Atelye otè a")}),h("h2.st-h#st-h"),h("p.st-sub#st-sub")]),body]);
  room=h("section#cv-studio",{role:"dialog","aria-modal":"true","aria-label":T("Author Studio","Atelier de l’auteur","Atelye otè a")},[top,h("div.st-shell",null,[railEl,pane])]);
  wireRaised(room);
  document.body.appendChild(room);document.documentElement.classList.add("cv-studio-open");
  paintKept(false);go(cur);focusRoom();}
function close(){if(!room)return;pickOff();closePop();closeAsk();setDock(false,true);room.remove();room=null;pane=null;body=null;kept=null;railEl=null;LEAN=null;
  document.documentElement.classList.remove("cv-studio-open");
  if(opener&&opener.isConnected&&opener.focus)try{opener.focus({preventScroll:true});}catch(e){}opener=null;}
function setDock(on,quiet){docked=!!on&&!!room&&!narrowWin();var d=document.documentElement;d.classList.toggle("cv-st-docked",docked);
  if(room){room.classList.toggle("st-dock",docked);room.setAttribute("aria-modal",docked?"false":"true");}
  var b=$("st-dock");if(b){b.setAttribute("aria-pressed",docked?"true":"false");b.textContent=docked?T("The whole studio","Tout l’atelier","Tout atelye a"):T("Show Clavis beside","Montrer Clavis à côté","Montre Clavis bò kote");}
  paintRail();if(!quiet&&room)paintRoom();}
/* the room's tab takes the focus, unless she is already inside the room: a key pressed at once stays where she pressed it */
function focusRoom(){setTimeout(function(){var a=document.activeElement;if(a&&pane&&a!==pane&&pane.contains(a))return;
  var b=railEl&&railEl.querySelector('[aria-selected="true"]');if(b)try{b.focus({preventScroll:true});}catch(e){}},40);}
function paintKept(flash){if(!kept)return;var n=changes();LV.clear(kept);kept.appendChild(h("i",{"aria-hidden":"true"}));
  kept.appendChild(h("b",{text:T("All changes kept","Tout est gardé","Tout chanjman kenbe")+(n?" · "+LV.plural(n,"change","changes","changement","changements"):"")}));
  kept.appendChild(h("span",{text:"· "+T("on this device","sur cet appareil","sou aparèy sa a")}));
  if(flash){kept.classList.add("flash");setTimeout(function(){if(kept)kept.classList.remove("flash");},700);}counts();}
function counts(){var n={words:S.words.filter(function(w){return w.kind!=="name";}).length,names:S.words.filter(function(w){return w.kind==="name";}).length,menu:sideCount(),
    look:Object.keys(S.look).length,log:S.log.filter(function(e){return !e.undone;}).length};
  Object.keys(n).forEach(function(k){var e=$("st-cnt-"+k);if(e)e.textContent=n[k]?String(n[k]):"";});}
/* a room's name shows as a tip under the pointer only when the rail is narrowed to its marks (docked, or a narrow window) */
function paintRail(){if(!railEl)return;LV.clear(railEl);var narrow=iconRail();ROOMS().forEach(function(r){var on=r[0]===cur;
  railEl.appendChild(h("button.st-room",{type:"button",role:"tab",id:"st-r-"+r[0],"data-room":r[0],"aria-selected":on?"true":"false",tabindex:on?"0":"-1","aria-controls":"st-room","aria-label":r[1],title:narrow?r[1]:null,
    on:{click:function(){go(r[0]);}}},[h("span.st-mark",{"aria-hidden":"true",html:svg(IC[r[0]])}),h("span.st-rn",{text:r[1]}),r[0]==="trouble"?h("span.st-new",{text:T("New","Nouveau","Nouvo")}):null,h("span.n",{id:"st-cnt-"+r[0]})]));});
  counts();}
function railKey(e){var ids=ROOMS().map(function(r){return r[0];}),i=ids.indexOf(cur),k=e.key;
  if(k==="ArrowDown")i=(i+1)%ids.length;else if(k==="ArrowUp")i=(i-1+ids.length)%ids.length;else if(k==="Home")i=0;else if(k==="End")i=ids.length-1;else return;
  e.preventDefault();go(ids[i]);focusRoom();}
function go(which){var R=roomOf(which)||ROOMS()[0];cur=R[0];paintRail();var hh=$("st-h"),ss=$("st-sub");if(hh)hh.textContent=R[1];if(ss)ss.textContent=R[2];
  paintRoom();if(pane)pane.scrollTop=0;if(cur==="trouble"&&!TS.at)runAll();}
function paintRoom(){if(!body)return;var y=pane?pane.scrollTop:0;LV.clear(body);paintKept(false);
  var f={trouble:paneTrouble,editor:paneEditor,page:panePage,words:paneWords,names:paneNames,menu:paneMenu,look:paneLook,adds:paneAdds,log:paneLog}[cur]||paneTrouble;
  try{f(body);}catch(e){LV.err&&LV.err(e,"studio "+cur);body.appendChild(h("p.st-note",{text:String(e&&e.message||e)}));}
  dress();if(pane)pane.scrollTop=y;}

/* ---------- raised, as Ingenium's studio is (its r353): slabs that rise in one after another, tiles that lean toward the pointer ---------- */
function still(){try{return (LV.still&&LV.still())||document.documentElement.getAttribute("data-motion")==="still"||!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);}catch(e){return false;}}
function dress(){if(!body)return;var i=0;LV.qsa(".st-card,.st-kind,.st-tile,.st-ltile,.st-lookcard",body).forEach(function(el){el.style.setProperty("--st-i",String(Math.min(i++,14)));});LV.qsa(".st-strip",body).forEach(placeStrip);}
/* the strip's raised key starts where it stood before the room was drawn again, so it moves only when the choice moves */
var STRIP=null;
function stripAt(s,o){s.style.setProperty("--st-sx",o.x+"px");s.style.setProperty("--st-sw",o.w+"px");s.style.setProperty("--st-sy",o.y+"px");s.style.setProperty("--st-sh",o.h+"px");}
function placeStrip(s){var c=s.querySelector('[aria-selected="true"]');if(!c){s.style.setProperty("--st-sw","0px");return;}var to={x:c.offsetLeft,w:c.offsetWidth,y:c.offsetTop,h:c.offsetHeight};
  if(!s.__placed){s.__placed=1;s.classList.add("st-still");stripAt(s,STRIP||to);void s.offsetWidth;s.classList.remove("st-still");}stripAt(s,to);STRIP=to;}
var LEAN=null,leanRaf=0,lx=0,ly=0;
function leanNow(){leanRaf=0;if(!LEAN||!LEAN.isConnected)return;var r=LEAN.getBoundingClientRect();if(!r.width)return;var x=(lx-r.left)/r.width-.5,y=(ly-r.top)/r.height-.5;
  LEAN.style.setProperty("--st-ry",(x*8).toFixed(2)+"deg");LEAN.style.setProperty("--st-rx",(-y*6).toFixed(2)+"deg");}
function settle(el){if(el){el.style.removeProperty("--st-rx");el.style.removeProperty("--st-ry");}}
function wireRaised(r){r.addEventListener("pointermove",function(e){if(still())return;var t=e.target&&e.target.closest&&e.target.closest(".st-pane .st-kind,.st-pane .st-tile,.st-pane .st-ltile,.st-pane .st-lookcard");
    if(t!==LEAN){settle(LEAN);LEAN=t;}if(!LEAN)return;lx=e.clientX;ly=e.clientY;if(!leanRaf)leanRaf=requestAnimationFrame(leanNow);},{passive:true});
  r.addEventListener("pointerleave",function(){settle(LEAN);LEAN=null;});}
window.addEventListener("resize",function(){if(body)LV.qsa(".st-strip",body).forEach(placeStrip);if(room)paintRail();});

/* ====================== build 137: the rooms, redesigned ======================
   Her words (28 November 2026), on build 136's rooms: "Please redesign the pages of the Author Studio, they look really plain and boring,
   just a lot of scrolling and dull info. It needs to look more interactive and inviting to use. It looks super complex and tedious right now
   and does[n't] feel very accessible and easy to navigate and understand". So each room now shows what it changes, and lets her change it
   there, in few words, and fits the window:
   - The Editor: six tiles to start from (Rewrite words starts picking at once), beside Your Clavis (what she has changed, each a door to
     its room) and Lately (the last changes, each with Undo);
   - Words: how picking works in three steps, with its key; Find a sentence beside Your rewrites (before → after, Rewrite, Restore);
   - Names: Clavis's name over its brand, as it will read; then one room at a time beside the list of rooms, its Menu row, its bar key and
     its title shown as they will read, its words under them;
   - Menu: the Menu itself in miniature, its rows dragged into their order by their handle (or moved with the arrow keys), each shown or
     hidden with a switch, beside the bar as it will stand;
   - Look: ready looks shown as little Clavises, swatches to press, the letters shown in themselves, the keys' depth as three real keys,
     and Clavis in miniature beside them, changing as she chooses;
   - Additions: five tiles open each kind of layer; each layer a card with its switch and its keys; Hidden as switches and Home's folders
     drawn as folders; the safe start at the foot;
   - Change log: a timeline by day, with Undo on each change and filters by kind.
   The rest of what was said before is one press away, under How it works. Every switch is a real switch (role="switch"), every drag has
   its keys, and still motion keeps it still. */
var IK={cursor:'<path d="M5.5 3.5l12.5 6.8-5.4 1.6-1.9 5.4z"/><path d="M12.6 11.9l5.4 5.4"/>',
  eye:'<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff:'<path d="M3.5 3.5l17 17"/><path d="M10.4 5.7c.5-.1 1-.2 1.6-.2 6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.9 3.7"/><path d="M6.6 6.7C4 8.4 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  lock:'<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  grip:'<path d="M9 6.5h.01M15 6.5h.01M9 12h.01M15 12h.01M9 17.5h.01M15 17.5h.01" stroke-width="3.4"/>',
  pen:'<path d="M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16 4 20z"/><path d="M14.3 6.9l2.8 2.8"/>',
  undo:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4.5v3.7h3.7"/>',
  bin:'<path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l1 12.5h9l1-12.5"/><path d="M10 10.5v6M14 10.5v6"/>',
  open:'<path d="M14 4.5h5.5V10"/><path d="M19.5 4.5L11 13"/><path d="M18 14v5.5H4.5V6H10"/>',
  run:'<path d="M8 5.5v13l10.5-6.5z"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
  page:'<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/>',
  section:'<rect x="4" y="4.5" width="16" height="5.5" rx="1.5"/><rect x="4" y="13" width="16" height="6.5" rx="1.5"/>',
  script:'<path d="M9 7.5L4.5 12 9 16.5M15 7.5l4.5 4.5-4.5 4.5"/>',
  style:'<path d="M14.5 4.5l5 5-7 7-5-5z"/><path d="M7.5 11.5L5 14a2.5 2.5 0 0 0 3.5 3.5l2.5-2.5"/>',
  chev:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',arrow:'<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>'};
function ico(k){return h("span.st-ic",{"aria-hidden":"true",html:svg(IK[k]||IC[k]||"")});}
function ibtn(k,label,fn,attrs,cls){var b=h("button.st-ibtn"+(cls?"."+cls:""),Object.assign({type:"button","aria-label":label,"data-tip":label},attrs||{}),[ico(k)]);
  b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();fn.call(b,e);});return b;}
/* a switch: a well with a raised knob that slides; on is the gold thread's side */
function toggle(on,label,fn,attrs){var b=h("button.st-switch",Object.assign({type:"button",role:"switch","aria-checked":on?"true":"false","aria-label":label,"data-tip":label},attrs||{}),[h("span.st-knob",{"aria-hidden":"true"})]);
  b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();var v=b.getAttribute("aria-checked")!=="true";b.setAttribute("aria-checked",v?"true":"false");fn(v,b);});return b;}
function tile(id,mark,title,line,fn,cls){return h("button.st-tile"+(cls?"."+cls:""),{type:"button",id:id,on:{click:function(){fn();}}},
  [h("span.st-disc",{"aria-hidden":"true",html:svg(IK[mark]||IC[mark]||"")}),h("b",{text:title}),line?h("span.st-tl",{text:line}):null,h("span.st-go",{"aria-hidden":"true",html:svg(IK.arrow)})]);}
function cols(a,b,cls){return h("div.st-cols"+(cls?"."+cls.split(" ").join("."):""),null,[h("div.st-col",null,a.filter(Boolean)),h("div.st-col",null,b.filter(Boolean))]);}
function head(title,count,acts){return h("div.st-ch",null,[h("h3",{text:title}),count!=null?h("span.st-count",{text:String(count)}):null,h("span.st-sp")].concat(acts||[]));}
function how(text){return h("details.st-how",null,[h("summary",null,[ico("info"),h("span",{text:T("How it works","Comment ça marche","Kijan sa mache")})]),h("p",{text:text})]);}
function empty(mark,text,key){return h("div.st-empty",null,[h("span.st-emptyic",{"aria-hidden":"true",html:svg(IK[mark]||IC[mark]||"")}),h("p",{text:text}),key||null]);}
function logRow(e){var kd=kindOf(e);return h("div.st-row.st-tle"+(e.undone?".undone":""),{"data-lid":e.lid,"data-kind":kd},[h("span.st-tdisc",{"aria-hidden":"true",html:svg(IC[kd==="names"?"names":kd==="look"?"look":kd==="menu"?"menu":kd==="adds"?"adds":kd==="words"?"words":"log"])}),
  h("div.w",null,[h("div.st-what",{text:e.what}),h("div.when",{text:hhmm(e.at)+(e.undone?" · "+T("undone","annulé","anile"):"")})]),
  e.undone?null:UI.key(T("Undo","Annuler","Anile"),function(){undo(e.lid);},"small ghost",{"data-lid":e.lid,"data-act":"undo"})]);}
function kindOf(e){if(e.k==="word"){var r=e.after||e.before;return r&&r.kind==="name"?"names":"words";}if(e.k==="look"||e.k==="lookall")return "look";if(e.k==="side")return "menu";if(e.k==="layer")return "adds";return "all";}
function layersCount(){return Y.pages.length+Y.sections.length+Y.scripts.length+Y.styles.length+Y.hide.cards.length;}

/* ---------- the Editor: where to begin ---------- */
function paneEditor(b){var g=h("div.st-tiles",{id:"st-tiles"});
  [["st-k-pick","cursor",T("Rewrite words","Réécrire des mots","Reekri mo"),T("Press any words in Clavis and write your own","Appuyez sur des mots de Clavis et écrivez les vôtres","Peze nenpòt mo nan Clavis epi ekri pa w"),function(){pickOn();},"st-lead"],
   ["st-k-names","names",T("Rename","Renommer","Chanje non"),T("Clavis, and each of its rooms","Clavis, et chacune de ses salles","Clavis, ak chak sal li yo"),function(){go("names");}],
   ["st-k-look","look",T("Colours and letters","Couleurs et lettres","Koulè ak lèt"),T("Its accent, its gold and its fonts","Son accent, son or et ses polices","Aksan li, lò li ak polis li yo"),function(){go("look");}],
   ["st-k-menu","menu",T("Arrange the Menu","Arranger le Menu","Ranje Meni an"),T("Drag its rooms into order, show or hide them","Glissez ses salles dans l’ordre, montrez-les ou cachez-les","Trennen sal li yo nan lòd, montre yo oswa kache yo"),function(){go("menu");}],
   ["st-k-adds","adds",T("Add your own","Ajouter les vôtres","Ajoute pa w"),T("Pages, sections, scripts and styles","Pages, sections, scripts et styles","Paj, seksyon, script ak stil"),function(){go("adds");}],
   ["st-k-trouble","trouble",T("Check Clavis","Contrôler Clavis","Tcheke Clavis"),T("See what is wrong, and what to do","Voir ce qui ne va pas, et quoi faire","Wè sa ki pa bon, ak kisa pou fè"),function(){go("trouble");}]].forEach(function(x){g.appendChild(tile(x[0],x[1],x[2],x[3],x[4],x[5]));});
  var start=h("div.st-card.st-start",{id:"st-start"},[head(T("What would you like to change?","Que voulez-vous changer ?","Kisa ou ta renmen chanje?")),g]);
  var nw=S.words.filter(function(w){return w.kind!=="name";}).length,nn=S.words.filter(function(w){return w.kind==="name";}).length;
  var stats=[["words",nw,nw===1?T("word rewritten","mot réécrit","mo reekri"):T("words rewritten","mots réécrits","mo reekri")],["names",nn,nn===1?T("name","nom","non"):T("names","noms","non")],
    ["menu",sideCount(),T("in the Menu","dans le Menu","nan Meni an")],["look",Object.keys(S.look).length,T("in the look","dans l’apparence","nan aparans lan")],["adds",layersCount(),T("of your own","à vous","pa w")]];
  var any=stats.some(function(x){return x[1];}),sg=h("div.st-stats");
  stats.forEach(function(x){sg.appendChild(h("button.st-stat"+(x[1]?".on":""),{type:"button",id:"st-stat-"+x[0],"aria-label":x[1]+" "+x[2]+" · "+roomOf(x[0])[1],on:{click:function(){go(x[0]);}}},[h("b",{text:String(x[1])}),h("span",{text:x[2]})]));});
  var mine=h("div.st-card",{id:"st-mine"},[head(T("Your Clavis","Votre Clavis","Clavis pa w")),any?null:h("p.st-note.st-first",{text:T("As it was built: nothing changed yet.","Tel qu’il a été construit : rien de changé pour l’instant.","Jan li te fèt la: anyen poko chanje.")}),sg]);
  var recent=S.log.slice(0,4),lately=h("div.st-card",{id:"st-lately"},[head(T("Lately","Dernièrement","Dènyèman"),null,S.log.length?[h("button.st-link",{type:"button",id:"st-all-log",on:{click:function(){go("log");}}},[T("Every change","Chaque changement","Chak chanjman"),ico("chev")])]:[])]);
  if(!recent.length)lately.appendChild(empty("log",T("Whatever you change appears here, each with its Undo.","Ce que vous changez apparaît ici, chacun avec son Annuler.","Sa ou chanje parèt isit la, chak ak Anile li.")));
  recent.forEach(function(e){lately.appendChild(logRow(e));});
  b.appendChild(cols([start],[mine,lately],"st-c21"));}

/* ---------- Words ---------- */
var FINDQ="",WORDS=null;
function langName(l){return {en:"English",fr:"Français",ht:"Kreyòl"}[l]||(window.LV_FIVE&&window.LV_FIVE.name(l))||l;}
function fold(s){return LV.fold?LV.fold(String(s)):String(s).toLowerCase();}
function paneWords(b){
  var steps=h("ol.st-steps",null,[[T("Press Pick words","Appuyez sur Choisir des mots","Peze Chwazi mo")],[T("Press any words in Clavis","Appuyez sur des mots de Clavis","Peze nenpòt mo nan Clavis")],[T("Write yours, and keep them","Écrivez les vôtres, et gardez-les","Ekri pa w, epi kenbe yo")]].map(function(s,i){return h("li",null,[h("span.st-stepn",{"aria-hidden":"true",text:String(i+1)}),s[0]]);}));
  b.appendChild(h("div.st-card.st-hero",{id:"st-pickcard"},[h("span.st-disc.st-disc-lg",{"aria-hidden":"true",html:svg(IK.cursor)}),
    h("div.st-herot",null,[h("h3",{text:T("Rewrite any words, right where they stand","Réécrivez n’importe quels mots, là où ils sont","Reekri nenpòt mo, kote yo ye a")}),steps]),
    UI.key(T("Pick words on the page","Choisir des mots sur la page","Chwazi mo sou paj la"),function(){pickOn();},"primary",{id:"st-pick"})]));
  var inp=h("input.st-search",{type:"search",id:"st-find",placeholder:T("A few words Clavis says…","Quelques mots que dit Clavis…","Kèk mo Clavis di…"),"aria-label":T("Find a sentence","Trouver une phrase","Jwenn yon fraz")});inp.value=FINDQ;
  var hits=h("div.st-hits",{id:"st-hits"}),t=0;inp.addEventListener("input",function(){clearTimeout(t);t=setTimeout(function(){FINDQ=inp.value;found(hits);},180);});
  var find=h("div.st-card",{id:"st-findcard"},[head(T("Find a sentence","Trouver une phrase","Jwenn yon fraz")),h("label.st-searchbox",null,[ico("search"),inp]),hits,
    how(T("Every sentence Clavis says, in the language you are using, with where it says it. What is yours (what you type and keep, your notes, your library, the results and the sources’ words) is never searched and never changed.","Chaque phrase que dit Clavis, dans la langue choisie, avec l’endroit où il la dit. Ce qui est à vous (ce que vous tapez et gardez, vos notes, votre bibliothèque, les résultats et les mots des sources) n’est jamais cherché ni changé.","Chak fraz Clavis di, nan lang w ap itilize a, ak kote li di l. Sa ki pou ou (sa ou tape ak kenbe, nòt ou, bibliyotèk ou, rezilta yo ak mo sous yo) pa janm chèche e pa janm chanje."))]);
  if(FINDQ)found(hits);else hits.appendChild(h("p.st-note",{text:T("Type a few words, and every place Clavis says them appears here.","Tapez quelques mots, et chaque endroit où Clavis les dit apparaît ici.","Tape kèk mo, e chak kote Clavis di yo ap parèt isit la.")}));
  var mine=S.words.filter(function(w){return w.kind!=="name";}).sort(function(x,z){return (z.at||0)-(x.at||0);});
  var y=h("div.st-card",{id:"st-yours"},[head(T("Your rewrites","Vos réécritures","Reekriti ou yo"),mine.length)]);
  if(!mine.length)y.appendChild(empty("words",T("Each rewrite stays here, with where it is made. Restore always brings back the words Clavis was built with.","Chaque réécriture reste ici, avec l’endroit où elle est faite. Rétablir ramène toujours les mots d’origine de Clavis.","Chak reekriti rete isit la, ak kote li fèt. Retabli toujou remete mo Clavis te fèt ak yo.")));
  mine.forEach(function(w){y.appendChild(h("div.st-row.st-rw",{"data-id":w.id},[h("div.w",null,[h("span.where",{text:cap(placeLabel(w.scope))+(w.lang!==LV.lang()?" · "+langName(w.lang):"")}),
      h("div.st-ba",null,[h("span.from",{text:w.from}),h("span.st-arrow",{"aria-hidden":"true",html:svg(IK.arrow)}),h("span.to",{text:w.to})])]),
    ibtn("pen",T("Rewrite","Réécrire","Reekri"),function(){popFor(w.from,w.scope,null,w);},{"data-act":"rewrite"}),
    ibtn("undo",T("Restore","Rétablir","Retabli"),function(){removeWord(w.id);toast(T("Restored as built.","Rétabli d’origine.","Retabli jan li te fèt la."));paintRoom();},{"data-act":"restore"})]));});
  b.appendChild(cols([find],[y]));}
/* where a sentence is said, in the language in use: the names tools/i18n.py gives the source files (its PLACE), which the page's list of
   sentences carries in English, a bar between two */
function SAIDIN(){return {"Everywhere":T("Everywhere","Partout","Toupatou"),"Answers worked out on the device":T("Answers worked out on the device","Réponses calculées sur l’appareil","Repons aparèy la jwenn li menm"),
  "Sources, labels and facts":T("Sources, labels and facts","Sources, étiquettes et faits","Sous, etikèt ak enfòmasyon"),"Scholarly":T("Scholarly","Savant"),"Offline":T("Offline","Hors ligne","San entènèt"),"Tabs":T("Tabs","Onglets","Onglè"),
  "Welcome card, search and results":T("Welcome card, search and results","Carte de bienvenue, recherche et résultats","Kat byenveni, rechèch ak rezilta"),
  "Library, history, Display and About":T("Library, history, Display and About","Bibliothèque, historique, Affichage et À propos","Bibliyotèk, istwa, Afichaj ak Apropo"),
  "Tour, Clepsydra and side buttons":T("Tour, Clepsydra and side buttons","Visite guidée, Clepsydre et touches du côté","Vizit gide, Klepsid ak bouton sou kote yo"),
  "Reminders and the Clepsydra":T("Reminders and the Clepsydra","Rappels et Clepsydre","Rapèl ak Klepsid"),"Schedae (sticky notes)":T("Schedae (sticky notes)","Schedae (notes autocollantes)","Schedae (ti nòt)"),
  "The right-press menu":T("The right-press menu","Le menu du clic droit","Meni klike adwat la"),"Lists":T("Lists","Listes","Lis"),
  "Thoughts panel and quiet screen":T("Thoughts panel and quiet screen","Panneau des pensées et écran calme","Panno panse yo ak ekran trankil"),
  "The Desk":T("The Desk","Le Bureau","Biwo a"),"The Author Studio":T("The Author Studio","L’Atelier de l’auteur","Atelye otè a"),"Travel":T("Travel","Voyages","Vwayaj"),
  "Online and the sign-in":T("Online and the sign-in","En ligne et la connexion","Sou entènèt ak koneksyon an"),"Tabs and windows":T("Tabs and windows","Onglets et fenêtres","Onglè ak fenèt"),
  "The browser's Home and its pages":T("The browser's Home and its pages","L’Accueil du navigateur et ses pages","Akèy navigatè a ak paj li yo"),"Home's bookcase":T("Home's bookcase","Les rayonnages de l’Accueil","Etajè liv Akèy la"),
  "Home, the search page":T("Home, the search page","L’Accueil, la page de recherche","Akèy, paj rechèch la"),"The sky and the day":T("The sky and the day","Le ciel et la journée","Syèl la ak jounen an"),
  "At the desk (the Status panel)":T("At the desk (the Status panel)","À mon bureau (le panneau Statut)","Sou biwo a (panno Estati a)"),"The door and the sign-in":T("The door and the sign-in","La porte et la connexion","Pòt la ak koneksyon an"),
  "Bring in":T("Bring in","Importer","Pote antre"),"Settings":T("Settings","Réglages","Reglaj"),"The weather":T("The weather","La météo","Meteyo a"),"Autocorrect":T("Autocorrect","Correction automatique","Koreksyon otomatik"),
  "The keys' tips":T("The keys' tips","Les bulles des touches","Ti mo bouton yo"),"The seal":T("The seal","Le sceau","Sele a"),"Links":T("Links","Liens","Lyen"),"Editions":T("Editions","Éditions","Edisyon"),
  "The astrolabe":T("The astrolabe","L’astrolabe","Astwolab la"),"The terms and the licence":T("The terms and the licence","Les conditions et la licence","Kondisyon yo ak lisans lan")};}
function placesOf(s){var N=SAIDIN();return String(s).split("|").map(function(x){return N[x]||x;}).join(", ");}
function found(out){LV.clear(out);var q=fold(FINDQ.trim());if(q.length<2){out.appendChild(h("p.st-note",{text:T("Type a few words, and every place Clavis says them appears here.","Tapez quelques mots, et chaque endroit où Clavis les dit apparaît ici.","Tape kèk mo, e chak kote Clavis di yo ap parèt isit la.")}));return;}
  out.appendChild(h("p.st-note",{text:T("Looking…","Recherche…","Ap chèche…")}));
  sentences().then(function(all){LV.clear(out);var L=LV.lang(),hits=[];
    for(var i=0;i<all.length&&hits.length<80;i++){var s=(LV.five()?window.LV_FIVE.word(L,all[i][0])||all[i][0]:all[i][L==="fr"?1:L==="ht"?2:0])||"";if(!s||s.length<2||s!==s.trim()||/[:(]$/.test(s))continue;if(fold(s).indexOf(q)>=0)hits.push([s,all[i][3]]);}
    if(!hits.length){out.appendChild(empty("search",T("Nothing Clavis says has those words.","Rien de ce que dit Clavis n’a ces mots.","Anyen Clavis di pa gen mo sa yo.")));return;}
    hits.forEach(function(x){var s=x[0],w=null;for(var j=0;j<S.words.length;j++){var r=S.words[j];if(r.lang===L&&r.from===s&&r.scope==="*"){w=r;break;}}
      out.appendChild(h("div.st-row.st-hit",null,[h("div.w",null,[x[1]?h("span.where",{text:placesOf(x[1])}):null,h("span.st-said",{text:w?w.to:s}),w?h("span.st-asbuilt",{text:" · "+T("as built: ","d’origine : ","jan li te fèt la: ")+s}):null]),
        ibtn("pen",T("Rewrite everywhere","Réécrire partout","Reekri toupatou"),function(){popFor(s,"*",null,w);},{"data-act":"rewrite"})]));});},
    function(){LV.clear(out);out.appendChild(h("p.st-note",{text:T("The list of Clavis’s sentences could not be opened here.","La liste des phrases de Clavis n’a pas pu s’ouvrir ici.","Lis fraz Clavis yo pa t ka louvri isit la.")}));});}
function sentences(){if(WORDS)return Promise.resolve(WORDS);
  return LV.res("words.json").then(function(t){var a=JSON.parse(t),L=LV.HT||{};WORDS=a.map(function(x){return [x[0],x[1]||x[0],x[2]||L[x[0]]||x[0],x[3]||""];});return WORDS;});}

/* ---------- Names: Clavis's own, and each room's name, its line in the Menu and its title ---------- */
/* each as Clavis is built (src/ui.js's Menu and bar, src/ui2.js's and src/travel.js's titles), the same words in the same three languages */
function MENU_T(){return T("Menu","Menu","Meni");}
var EMO={display:"🎛",home:"🏠",library:"📚",fontes:"⛲",travel:"✈️",interpres:"🗣️",history:"🕘",tour:"🧭",guide:"🧭",studio:"🖋️",about:"ℹ️",menu:"☰",everyday:"Ⅰ",scholarly:"Ⅱ"};
function emo(k,name){return EMO[k]?h("span.st-emo",{"aria-hidden":"true",text:EMO[k]}):h("span.st-emo.st-mono",{"aria-hidden":"true",text:String(name||k).charAt(0)});}
function NAMES(){var dl=function(k){try{return LV.desk&&LV.desk.line?LV.desk.line(k):"";}catch(e){return "";}};return [
  {k:"display",n:T("Display and settings","Affichage et réglages","Afichaj ak reglaj"),line:T("Day and night, the bar, the text, every setting","Jour et nuit, la barre, le texte, chaque réglage","Jou ak lannwit, ba a, tèks la, chak reglaj"),bar:T("Display","Affichage")},
  {k:"home",n:T("Home","Accueil","Akèy"),line:T("The search and your folders","La recherche et vos dossiers","Rechèch la ak dosye ou yo"),
    titles:[[T("What are you looking for?","Que cherchez-vous ?","Kisa w ap chèche?"),"home",T("Its title","Son titre","Tit li")],[T("What does the scholarship say?","Que dit la recherche ?","Kisa rechèch yo di?"),"home",T("Its title, Scholarly","Son titre, savant","Tit li, akademik")]]},
  {k:"library",n:T("Your library","Votre bibliothèque","Bibliyotèk ou"),line:T("Everything kept on this device","Tout ce qui est gardé sur cet appareil","Tout sa ki kenbe sou aparèy sa a"),bar:T("Library","Bibliothèque","Bibliyotèk")},
  {k:"fontes",n:T("Fontes","Fontes","Fontes"),line:T("The well of sources: cite, sort and export","Le puits des sources : citer, trier, exporter","Pi sous yo: site, klase, ekspòte")},
  {k:"travel",n:T("Travel","Voyages","Vwayaj"),line:T("Flights, trains and fares","Vols, trains et tarifs","Vòl, tren ak pri"),
    titles:[[T("Find the cheaper fare, from people you can trust","Trouver le tarif le moins cher, auprès de qui l’on peut se fier","Jwenn pri ki pi ba a, nan men moun ou ka fè konfyans"),"travel",T("Its title","Son titre","Tit li")]]},
  {k:"interpres",n:"Interpres",line:T("Translate words and sentences, from dictionaries and people","Traduire mots et phrases, d’après les dictionnaires et les gens","Tradui mo ak fraz, dapre diksyonè ak moun"),
    titles:[[T("Translate, with the words people wrote","Traduire, avec les mots que des gens ont écrits","Tradui, ak mo moun te ekri"),"interpres",T("Its title","Son titre","Tit li")]]},
  {k:"history",n:T("History","Historique","Istwa"),line:T("Every search and page, in order","Chaque recherche et chaque page, dans l’ordre","Chak rechèch ak chak paj, nan lòd"),
    titles:[[T("How you got here","Comment vous êtes arrivé ici"),"history",T("Its title","Son titre","Tit li")]]},
  {k:"tabula",n:"Tabula",line:dl("tabula")},{k:"abacus",n:"Abacus",line:dl("abacus")},{k:"imago",n:"Imago",line:dl("slides")},{k:"scriba",n:"Scriba",line:dl("scriba")},
  {k:"tour",n:T("Guided tour","Visite guidée","Vizit gide"),line:T("A short walk through Clavis","Une courte promenade dans Clavis","Yon ti pwomnad nan Clavis"),bar:T("Guide","Guide")},
  {k:"studio",n:T("Author Studio","Atelier de l’auteur","Atelye otè a"),line:T("Troubleshoot, words, names, the Menu, the look and your own additions","Dépannage, mots, noms, le Menu, l’apparence et vos propres ajouts","Depanaj, mo, non, Meni an, aparans lan ak pwòp ajou pa w")},
  {k:"about",n:T("About Clavis","À propos de Clavis","Apropo Clavis"),line:T("Who made it, and its build","Qui l’a fait, et sa version","Ki moun ki fè l, ak vèsyon li"),bar:T("About","À propos")},
  {k:"menu",n:MENU_T(),bar:"☰ "+T("Menu","Menu")},
  {k:"everyday",n:T("Everyday","Au quotidien")},{k:"scholarly",n:T("Scholarly","Savant")}];}
function nameRec(key){var L=LV.lang();for(var i=0;i<S.words.length;i++){var w=S.words[i];if(w.kind==="name"&&w.key===key&&w.lang===L)return w;}return null;}
function named(key,as){var w=nameRec(key);return w?w.to:as;}
/* a name kept: empty, or the words as built, gives back the words it was built with */
function keepName(key,as,scope,val){var w=nameRec(key),to=String(val||"").replace(/\s+/g," ").trim();
  if(!to||to===as){if(w){removeWord(w.id);toast(T("Restored as built.","Rétabli d’origine.","Retabli jan li te fèt la."));return true;}return false;}
  if(w&&w.to===to)return false;setWord({kind:"name",key:key,from:as,to:to,scope:scope,lang:LV.lang(),place:placeLabel(scope)},w);
  toast(T("Named. Clavis says it your way now.","Nommé. Clavis le dit à votre façon maintenant.","Non an chanje. Clavis di l jan ou vle a kounye a."));return true;}
function nameField(id,label,key,as,scope,live){var w=nameRec(key),inp=h("input",{type:"text",id:id,placeholder:as,"aria-label":label+" · "+as});inp.value=w?w.to:"";
  if(live)inp.addEventListener("input",function(){live(inp.value.replace(/\s+/g," ").trim()||as);});
  function commit(stay){if(!keepName(key,as,scope,inp.value))return;counts();setTimeout(function(){var a=document.activeElement,fid=stay?id:(a&&a.id);paintRoom();if(fid){var x=$(fid);if(x)try{x.focus();}catch(e){}}},0);}
  inp.addEventListener("change",function(){commit(false);});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();commit(true);}});
  return field(label,inp,w?[ibtn("undo",T("As built: ","D’origine : ","Jan li te fèt la: ")+as,function(){keepName(key,as,scope,"");counts();paintRoom();},{"data-act":"asbuilt"})]:null);}
function field(label,input,extra){if(!input.id)input.id=LV.uid("st-f");return h("div.st-field",null,[h("label",{"for":input.id,text:label}),h("div.st-fv",null,[input].concat(extra||[]))]);}
var NSEL="display";
function paneNames(b){
  var big=h("span.st-brandname",{text:named("app",LV.NAME)});
  var app=h("div.st-card.st-brandcard",{id:"st-appcard"},[h("div.st-brandprev",{"aria-hidden":"true"},[h("span.st-brandseal",{html:svg('<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.6"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4"/>')}),big]),
    h("div.st-brandfield",null,[nameField("st-n-app",T("Clavis’s name","Le nom de Clavis","Non Clavis"),"app",LV.NAME,"*",function(v){big.textContent=v;}),
      h("p.st-note",{text:T("In the bar, the window’s title, the Menu and the welcome door, in ","Dans la barre, le titre de la fenêtre, le Menu et la porte d’accueil, en ","Nan ba a, tit fenèt la, Meni an ak pòt akèy la, an ")+langName(LV.lang())+T(". Empty brings back Clavis.",". Vide, il redevient Clavis.",". Vid, li tounen Clavis.")})])]);
  b.appendChild(app);
  var rooms=NAMES(),sel=rooms.filter(function(r){return r.k===NSEL;})[0]||rooms[0];NSEL=sel.k;
  var filter=h("input",{type:"search",id:"st-n-find",placeholder:T("Find a room","Trouver une salle","Jwenn yon sal"),"aria-label":T("Find a room","Trouver une salle","Jwenn yon sal")});
  var list=h("div.st-roomlist",{role:"listbox","aria-label":T("The rooms","Les salles","Sal yo")});
  function changed(k){return !!(nameRec(k)||nameRec(k+":bar")||nameRec(k+":line")||nameRec(k+":title")||nameRec(k+":title2"));}
  function paintList(){LV.clear(list);var q=fold(filter.value.trim());rooms.forEach(function(r){var nm=named(r.k,r.n);if(q&&fold(nm+" "+r.n).indexOf(q)<0)return;
    list.appendChild(h("button.st-roomrow",{type:"button",role:"option",id:"st-nr-"+r.k,"aria-selected":r.k===NSEL?"true":"false",on:{click:function(){NSEL=r.k;paintRoom();var x=$("st-nr-"+r.k);if(x)try{x.focus();}catch(e){}}}},
      [emo(r.k,r.n),h("span.st-rname",{text:nm}),changed(r.k)?h("span.st-dot",{title:T("Renamed","Renommée","Chanje non")}):null,ico("chev")]));});}
  filter.addEventListener("input",paintList);paintList();
  var left=h("div.st-card.st-roomsel",null,[head(T("Each room","Chaque salle","Chak sal")),h("label.st-searchbox",null,[ico("search"),filter]),list]);
  var r=sel,nm=named(r.k,r.n);
  var pvName=h("b",{text:nm}),pvLine=r.line?h("small",{text:named(r.k+":line",r.line)}):null,pvKey=r.bar&&r.bar!==r.n?h("span.st-np-key",{text:named(r.k+":bar",r.bar)}):null,
    pvTitle=(r.titles||[]).length?h("span.st-np-h",{text:named(r.k+":title",r.titles[0][0])}):null;
  var prev=h("div.st-nprev",{"aria-hidden":"true"},[h("div.st-np",null,[h("span.st-np-k",{text:T("In the Menu","Dans le Menu","Nan Meni an")}),h("div.st-np-row",null,[emo(r.k,r.n),h("span.st-np-t",null,[pvName,pvLine])])]),
    pvKey?h("div.st-np",null,[h("span.st-np-k",{text:T("In the bar","Dans la barre","Nan ba a")}),pvKey]):null,pvTitle?h("div.st-np",null,[h("span.st-np-k",{text:T("Its title","Son titre","Tit li")}),pvTitle]):null]);
  var ed=h("div.st-card.st-roomed",{id:"st-roomed","data-room":r.k},[h("div.st-ch",null,[emo(r.k,r.n),h("h3",{text:nm}),nm!==r.n?h("span.st-asb",{text:T("as built: ","d’origine : ","jan li te fèt la: ")+r.n}):null]),prev,
    h("div.st-fields",null,[nameField("st-n-"+r.k,T("Its name","Son nom","Non li"),r.k,r.n,"*",function(v){pvName.textContent=v;}),
      r.bar&&r.bar!==r.n?nameField("st-n-"+r.k+"-bar",T("In the bar","Dans la barre","Nan ba a"),r.k+":bar",r.bar,"bar",function(v){if(pvKey)pvKey.textContent=v;}):null,
      r.line?nameField("st-n-"+r.k+"-line",T("Its line in the Menu","Sa ligne dans le Menu","Liy li nan Meni an"),r.k+":line",r.line,"sheet:"+MENU_T(),function(v){if(pvLine)pvLine.textContent=v;}):null].concat((r.titles||[]).map(function(t,i){
        return nameField("st-n-"+r.k+"-title"+(i?i+1:""),t[2],r.k+":title"+(i?i+1:""),t[0],"page:"+t[1],i?null:function(v){if(pvTitle)pvTitle.textContent=v;});}))),
    how(T("Its name changes wherever Clavis writes it just so: the Menu, the bar, its title and the way back. Where the bar names its key apart, that key has its own words; its line in the Menu and its title change only there. Empty brings back the words it was built with. Names are kept for the language you are using.","Son nom change partout où Clavis l’écrit ainsi : le Menu, la barre, son titre et le chemin du retour. Là où la barre nomme sa touche à part, cette touche a ses propres mots ; sa ligne dans le Menu et son titre ne changent que là. Vide ramène les mots d’origine. Les noms sont gardés pour la langue utilisée.","Non li chanje toupatou kote Clavis ekri l konsa: Meni an, ba a, tit li ak chemen retou a. Kote ba a bay bouton li yon non apa, bouton sa a gen pwòp mo pa l; liy li nan Meni an ak tit li chanje sèlman la. Vid remete mo li te fèt ak yo. Non yo kenbe pou lang w ap itilize a."))]);
  b.appendChild(cols([left],[ed],"st-c12"));}

/* ---------- Menu (Ingenium's Side bar): the Menu itself in miniature ---------- */
function shownName(r){var w=nameRec(r==="guide"?"tour":r);return w?w.to:sideName(r);}
var GRIPFOCUS=null,DRAG=null;
function paneMenu(b){var mm=h("div.st-mm",{id:"st-mm"});
  mm.appendChild(h("div.st-mm-top",{"aria-hidden":"true"},[h("span",{text:named("menu",MENU_T())}),h("span.st-mm-x",{text:"✕"})]));
  mm.appendChild(h("ul.st-mm-g",{"data-group":"top"},[mmRow("top","display",0,1)]));
  GROUPS_SIDE().forEach(function(g){var list=groupOrder(g[0]),ul=h("ul.st-mm-g",{"data-group":g[0],"aria-label":g[1]});
    list.forEach(function(r,i){ul.appendChild(mmRow(g[0],r,i,list.length));});mm.appendChild(h("div.st-mm-h",{text:g[1]}));mm.appendChild(ul);});
  var live=h("p.st-live",{id:"st-mm-live",role:"status","aria-live":"polite"});if(GRIPFOCUS&&GRIPFOCUS.say)live.textContent=GRIPFOCUS.say;
  var left=h("div.st-card",{id:"st-side"},[head(T("Your Menu","Votre Menu","Meni ou"),null,[UI.key(T("As built","D’origine","Jan li te fèt la"),function(){sideSet({},T("Gave the Menu back its built order, every room shown","Rendu au Menu son ordre d’origine, chaque salle montrée","Remete Meni an nan lòd li te fèt la, chak sal parèt"));paintRoom();},"small",{id:"st-side-reset",disabled:sideCount()?null:""})]),
    h("p.st-tip",null,[ico("grip"),h("span",{text:T("Drag a room by its handle, or press the handle and use ↑ ↓. Its switch shows or hides it.","Glissez une salle par sa poignée, ou appuyez sur la poignée et utilisez ↑ ↓. Son interrupteur la montre ou la cache.","Trennen yon sal pa manch li, oswa peze manch lan epi itilize ↑ ↓. Switch li a montre l oswa kache l.")})]),mm,live]);
  var bar=h("div.st-mbar",{id:"st-mbar","aria-hidden":"true"});
  var BAR={library:T("Library","Bibliothèque","Bibliyotèk"),fontes:"Fontes",travel:T("Travel","Voyages","Vwayaj"),interpres:"Interpres",history:T("History","Historique","Istwa"),display:T("Display","Affichage"),guide:T("Guide","Guide"),studio:T("Studio","Atelier","Atelye"),about:T("About","À propos")};
  var keyOf=function(r){var k=r==="guide"?"tour":r,nb=nameRec(k+":bar"),same={fontes:1,travel:1,interpres:1,history:1}[r];return h("span.st-mk"+(isHidden(r)?".off":""),{"data-room":r,text:nb?nb.to:same?named(k,BAR[r]):BAR[r]});};
  groupOrder("rooms").filter(function(r){return BAR[r];}).forEach(function(r){bar.appendChild(keyOf(r));});bar.appendChild(h("i.st-msep"));bar.appendChild(keyOf("display"));
  groupOrder("clavis").forEach(function(r){bar.appendChild(keyOf(r));});bar.appendChild(h("span.st-mk.st-mk-menu",{text:"☰ "+named("menu",MENU_T())}));
  var right=[h("div.st-card",{id:"st-barcard"},[head(T("The bar, with every key out","La barre, toutes touches sorties","Ba a, ak tout bouton yo deyò")),bar,
      h("p.st-note",{text:T("When the bar shows every key (Display, Look, Top bar), it follows your Menu; a hidden room’s key leaves it too.","Quand la barre montre toutes les touches (Affichage, Apparence, Barre du haut), elle suit votre Menu ; la touche d’une salle cachée la quitte aussi.","Lè ba a montre tout bouton yo (Afichaj, Aparans, Ba anlè a), li swiv Meni ou; bouton yon sal ki kache kite l tou.")})]),
    h("div.st-card.st-good",null,[head(T("Good to know","Bon à savoir","Bon pou konnen")),h("ul.st-bul",null,[
      h("li",null,[ico("eyeOff"),h("span",{text:T("A hidden room still opens from Home’s folders, the Guide and the tour.","Une salle cachée s’ouvre encore depuis les dossiers de l’Accueil, le Guide et la visite.","Yon sal ki kache louvri toujou nan dosye Akèy yo, Gid la ak vizit la.")})]),
      h("li",null,[ico("lock"),h("span",{text:T("Display, Home and the Author Studio always stay, so the way back is never hidden.","Affichage, Accueil et l’atelier de l’auteur restent toujours : le chemin du retour n’est jamais caché.","Afichaj, Akèy ak Atelye otè a toujou rete, konsa chemen retou a pa janm kache.")})]),
      h("li",null,[ico("undo"),h("span",{text:T("Every change is in the Change log, with its Undo.","Chaque changement est dans le journal, avec son Annuler.","Chak chanjman nan Jounal la, ak Anile li.")})])])])];
  b.appendChild(cols([left],right,"st-c32"));
  if(GRIPFOCUS){var gb=b.querySelector('.st-mm-row[data-room="'+GRIPFOCUS.r+'"] .st-grip');GRIPFOCUS=null;if(gb)setTimeout(function(){try{gb.focus({preventScroll:true});}catch(e){}},0);}}
function mmRow(g,r,i,n){var off=isHidden(r),nm=shownName(r),keep=!!KEEP_SHOWN[r],top=g==="top";
  var grip=top?h("span.st-grip.st-grip-off",{"aria-hidden":"true",html:svg(IK.grip)})
    :h("button.st-grip",{type:"button","aria-label":T("Move ","Déplacer ","Deplase ")+nm+T(" (arrow keys)"," (flèches)"," (flèch)"),"data-tip":T("Drag, or press and use ↑ ↓","Glissez, ou appuyez et utilisez ↑ ↓","Trennen, oswa peze epi itilize ↑ ↓"),html:svg(IK.grip)});
  var row=h("li.st-mm-row"+(off?".off":""),{"data-room":r,"data-group":g},[grip,emo(r==="guide"?"tour":r,nm),h("span.st-mm-n",{text:nm}),
    keep?h("span.st-lockic",{role:"img","aria-label":T("Always shown","Toujours montrée","Toujou parèt"),"data-tip":T("Always shown","Toujours montrée","Toujou parèt"),html:svg(IK.lock)})
      :toggle(!off,T("Show ","Montrer ","Montre ")+nm+T(" in the Menu"," dans le Menu"," nan Meni an"),function(v){sideShow(r,v);},{id:"st-show-"+r})]);
  if(!top){grip.addEventListener("keydown",function(e){if(e.key!=="ArrowUp"&&e.key!=="ArrowDown")return;e.preventDefault();var d=e.key==="ArrowUp"?-1:1;if((d<0&&i===0)||(d>0&&i===n-1))return;
      GRIPFOCUS={r:r,say:nm+": "+(i+1+d)+T(" of "," sur "," sou ")+n};sideMove(g,r,d);});
    grip.addEventListener("pointerdown",function(e){dragStart(e,row,g);});}
  return row;}
/* dragging a row: it follows the pointer, the others make way, and where it is let go is its place */
function dragStart(e,row,g){if(e.pointerType==="mouse"&&e.button!==0)return;e.preventDefault();DRAG={row:row,ul:row.parentNode,g:g,y0:e.clientY,moved:false};row.classList.add("st-dragging");
  document.addEventListener("pointermove",dragMove,true);document.addEventListener("pointerup",dragEnd,true);document.addEventListener("pointercancel",dragEnd,true);}
function dragMove(e){if(!DRAG)return;var row=DRAG.row,ul=DRAG.ul,y=e.clientY,sib=[].slice.call(ul.children).filter(function(x){return x!==row;}),before=null;
  for(var i=0;i<sib.length;i++){var rc=sib[i].getBoundingClientRect();if(y<rc.top+rc.height/2){before=sib[i];break;}}
  if(before!==row.nextElementSibling){var t0=row.getBoundingClientRect().top;ul.insertBefore(row,before);DRAG.y0+=row.getBoundingClientRect().top-t0;DRAG.moved=true;}
  var dy=y-DRAG.y0;if(Math.abs(dy)>2)DRAG.moved=true;row.style.transform="translateY("+dy+"px)";}
function dragEnd(){if(!DRAG)return;var d=DRAG;DRAG=null;["pointermove","pointerup","pointercancel"].forEach(function(t){document.removeEventListener(t,t==="pointermove"?dragMove:dragEnd,true);});
  d.row.classList.remove("st-dragging");d.row.style.transform="";if(!d.moved)return;
  var order=[].slice.call(d.ul.children).map(function(x){return x.getAttribute("data-room");}),built=[];GROUPS_SIDE().forEach(function(x){if(x[0]===d.g)built=x[2];});
  if(JSON.stringify(order)===JSON.stringify(groupOrder(d.g)))return;var next=clone(S.side);next.order=next.order||{};
  if(JSON.stringify(order)===JSON.stringify(built))delete next.order[d.g];else next.order[d.g]=order;
  sideSet(next,T("Moved ","Déplacé ","Deplase ")+sideName(d.row.getAttribute("data-room"))+T(" in the Menu"," dans le Menu"," nan Meni an"));paintRoom();}

/* ---------- Look: ready looks, swatches, letters shown in themselves, real keys, and Clavis in miniature ---------- */
function ACCENTS(){return [["#61386a",T("Wisteria","Glycine","Glisin")],["#3b5278",T("Bluebell","Jacinthe","Jasent")],["#5b2a6e",T("Amethyst","Améthyste","Ametis")],["#4f4b5a",T("Pewter","Étain","Plon")],["#26262e",T("Ink","Encre","Lank")],["#7a416f",T("Heather","Bruyère","Bri")]];}
function GOLDS(night){return night?[["#e2cda0",T("Champagne","Champagne","Chanpay")],["#c8a45e",T("Old gold","Vieil or","Vye lò")],["#c9c5d4",T("Silver","Argent","Ajan")]]
  :[["#be9c5c",T("Champagne","Champagne","Chanpay")],["#a07a3c",T("Old gold","Vieil or","Vye lò")],["#9a96a6",T("Silver","Argent","Ajan")]];}
var FACE={head:{cormorant:"'Clavis Cormorant','Cormorant Garamond',Cormorant,Garamond,Georgia,serif"},text:{inter:"'Clavis Inter',Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"}};
function faceOf(k,o){var m=k==="head"?HEAD:TEXT;return m[o]||FACE[k][o]||"inherit";}
function swatches(k,list,built){var cur=(S.look[k]||built).toLowerCase(),row=h("div.st-swatches",{role:"radiogroup","aria-label":lookName(k)});
  var inList=list.some(function(x){return x[0].toLowerCase()===cur;});
  list.forEach(function(x){var on=x[0].toLowerCase()===cur;row.appendChild(h("button.st-sw",{type:"button",role:"radio","aria-checked":on?"true":"false","aria-label":x[1]+(x[0].toLowerCase()===built.toLowerCase()?" · "+T("as built","d’origine","jan li te fèt la"):""),
    "data-tip":x[1]+(x[0].toLowerCase()===built.toLowerCase()?" · "+T("as built","d’origine","jan li te fèt la"):""),"data-sw":x[0],style:{"--sw":x[0]},on:{click:function(){setLook(k,x[0].toLowerCase()===built.toLowerCase()?null:x[0].toLowerCase());paintRoom();}}}));});
  var inp=h("input",{type:"color",id:"st-l-"+k,"aria-label":lookName(k)+": "+T("your own","le vôtre","pa w")});inp.value=cur;
  inp.addEventListener("change",function(){var x=inp.value.toLowerCase();setLook(k,x===built.toLowerCase()?null:x);paintRoom();});
  row.appendChild(h("label.st-sw.st-sw-own",{"aria-checked":inList?"false":"true","data-tip":T("Your own colour","Votre propre couleur","Pwòp koulè pa w"),style:{"--sw":cur}},[inp,h("span",{"aria-hidden":"true",html:svg(IK.plus)})]));return row;}
function fontTiles(k,map,built){var cur=S.look[k]||built,row=h("div.st-fonts",{role:"radiogroup","aria-label":lookName(k)});
  Object.keys(map).forEach(function(o){var on=cur===o;row.appendChild(h("button.st-font",{type:"button",role:"radio",id:"st-f-"+k+"-"+o,"aria-checked":on?"true":"false",on:{click:function(){setLook(k,o===built?null:o);paintRoom();}}},
    [h("span.st-aa",{"aria-hidden":"true",text:"Aa",style:{"font-family":faceOf(k,o)}}),h("span.st-fname",{text:fontName(k,o)})]));});return row;}
function paneLook(b){var L=S.look;
  var g=h("div.st-looks");PRESETS().forEach(function(P,i){var on=JSON.stringify(okLook(P[1]))===JSON.stringify(L),acc=P[1].accent||builtAccent(),gold=P[1].goldDay||builtGold(false),hf=P[1].head?faceOf("head",P[1].head):faceOf("head","cormorant");
    g.appendChild(h("button.st-lookcard",{type:"button",id:"st-pre-"+i,"aria-pressed":on?"true":"false",on:{click:function(){lookAll(P[1],T("Chose a look: ","Choisi une apparence : ","Chwazi yon aparans: ")+P[0]);paintRoom();}}},[
      h("span.st-lc",{"aria-hidden":"true",style:{"--lc-acc":acc,"--lc-gold":gold}},[h("span.st-lc-aa",{text:"Aa",style:{"font-family":hf}}),h("span.st-lc-rule"),h("span.st-lc-keys",null,[h("i"),h("i")])]),h("span.st-lc-name",{text:P[0]})]));});
  var ready=h("div.st-card",{id:"st-ready"},[head(T("Ready looks","Apparences prêtes","Aparans ki pare")),g]);
  var colours=h("div.st-card",{id:"st-colours"},[head(T("Colours","Couleurs","Koulè")),
    h("div.st-swl",{text:lookName("accent")}),swatches("accent",ACCENTS(),builtAccent()),
    h("div.st-swl",{text:lookName("goldDay")}),swatches("goldDay",GOLDS(false),builtGold(false)),
    h("div.st-swl",{text:lookName("goldNight")}),swatches("goldNight",GOLDS(true),builtGold(true))]);
  var letters=h("div.st-card",{id:"st-letters"},[head(T("Letters","Lettres","Lèt")),h("div.st-swl",{text:lookName("head")}),fontTiles("head",HEAD,"cormorant"),h("div.st-swl",{text:lookName("text")}),fontTiles("text",TEXT,"inter")]);
  var dr=h("div.st-depths",{role:"radiogroup","aria-label":lookName("depth")});
  [["soft",depthName("soft")],["",depthName("")],["deep",depthName("deep")]].forEach(function(o){var on=(L.depth||"")===o[0];
    dr.appendChild(h("button.st-depth",{type:"button",role:"radio",id:"st-depth-"+(o[0]||"own"),"aria-checked":on?"true":"false","data-depth":o[0]||"own",on:{click:function(){setLook("depth",o[0]||null);paintRoom();}}},
      [h("span.key.small.st-dkey",{"aria-hidden":"true",text:T("Search","Chercher","Chèche")}),h("span.st-dname",{text:o[1]})]));});
  var depth=h("div.st-card",{id:"st-depthcard"},[head(lookName("depth")),dr]);
  var pv=h("div.st-card.st-preview",{id:"st-preview"},[head(T("Clavis, as it looks now","Clavis, tel qu’il est maintenant","Clavis, jan li ye kounye a")),
    h("div.st-pv",{"aria-hidden":"true"},[h("div.st-pv-bar",null,[h("span.st-pv-seal"),h("b.st-pv-name",{text:named("app",LV.NAME)}),h("span.st-sp"),h("span.key.small.st-pv-k",{text:"☰ "+named("menu",MENU_T())})]),
      h("div.st-pv-body",null,[h("div.st-pv-h",{text:named("home:title",T("What are you looking for?","Que cherchez-vous ?","Kisa w ap chèche?"))}),
        h("div.st-pv-q",null,[h("span",{text:T("Search the web, or what you keep…","Cherchez sur le web, ou dans ce que vous gardez…","Chèche sou entènèt, oswa nan sa ou kenbe…")}),h("span.key.small.primary.st-pv-go",{text:T("Search","Chercher","Chèche")})]),
        h("div.st-pv-tab",{text:T("Pick up where you left off","Reprendre où vous en étiez")}),h("div.st-pv-rule"),
        h("div.st-pv-keys",null,[h("span.key.small",{text:named("library:bar",T("Library","Bibliothèque","Bibliyotèk"))}),h("span.key.small",{text:"Fontes"}),h("span.key.small",{text:named("travel",T("Travel","Voyages","Vwayaj"))})])])]),
    h("p.st-note",{text:T("Everything you choose changes at once, here and behind the studio. The accent’s lighter shade is made from it for the night.","Tout ce que vous choisissez change aussitôt, ici et derrière l’atelier. La teinte plus claire de l’accent en est tirée pour la nuit.","Tout sa ou chwazi chanje touswit, isit la ak dèyè atelye a. Nyans pi klè aksan an fèt avè l pou lannwit.")})]);
  b.appendChild(cols([ready,colours,letters],[pv,depth],"st-c32 st-lookcols"));}

/* ---------- Additions: her layers (Ingenium's r226, Your layers) ---------- */
var LT="pages",LF=null;
function PLACES(){return [["home",T("Home","Accueil","Akèy")],["search",T("The results","Les résultats","Rezilta yo")],["library",T("Your library","Votre bibliothèque","Bibliyotèk ou")],
  ["history",T("History","Historique","Istwa")],["travel",T("Travel","Voyages","Vwayaj")],["interpres","Interpres"],["read",T("The reader","La liseuse","Lektè a")],["paper",T("A paper","Un article","Yon atik")],["author",T("An author","Un auteur","Yon otè")]];}
function placeName(p){var n=p;PLACES().forEach(function(x){if(x[0]===p)n=x[1];});return n;}
function cardName(c){return {recent:T("Pick up where you left off","Reprendre où vous en étiez"),desk:T("On your desk (or Waiting for you)","Sur votre bureau (ou Ce qui vous attend)","Sou biwo ou (oswa Sa k ap tann ou)"),kept:T("Kept on this device","Gardé sur cet appareil")}[c]||c;}
function LKINDS(){return [["pages","page",T("Pages","Pages","Paj"),T("Rooms of your own, in the Menu","Des salles à vous, dans le Menu","Sal pa w, nan Meni an")],
  ["sections","section",T("Sections","Sections","Seksyon"),T("Your words on any page","Vos mots sur n’importe quelle page","Mo pa w sou nenpòt paj")],
  ["scripts","script",T("Scripts","Scripts","Script"),T("Code that runs as Clavis starts","Du code lancé au démarrage de Clavis","Kòd ki mache lè Clavis demare")],
  ["styles","style",T("Styles","Styles","Stil"),T("Your CSS, over Clavis’s own","Votre CSS, par-dessus celui de Clavis","CSS pa w, sou pa Clavis la")],
  ["hide","eyeOff",T("Hidden","Cachés","Kache"),T("Rooms and Home’s folders set aside","Salles et dossiers de l’Accueil mis de côté","Sal ak dosye Akèy ou mete sou kote")]];}
function form(title,fields,onKeep){var f=h("div.st-form",{id:"st-lform"},[h("h4",{text:title})]);fields.forEach(function(fl){var inp;
    if(fl.type==="area")inp=h("textarea.st-code",{spellcheck:"false",rows:String(fl.rows||8)});else if(fl.type==="select")inp=h("select",null,fl.opts.map(function(o){return h("option",{value:o[0],text:o[1]});}));else inp=h("input",{type:"text"});
    inp.value=fl.value==null?"":fl.value;if(fl.ph)inp.placeholder=fl.ph;inp.setAttribute("data-k",fl.k);inp.id="st-lf-"+fl.k;
    f.appendChild(h("label.st-lf",{"for":inp.id},[h("span",{text:fl.label}),inp]));if(fl.after)f.appendChild(fl.after(inp));});
  f.appendChild(h("div.st-keys",null,[UI.key(T("Keep it","Le garder","Kenbe l"),function(){var v={};LV.qsa("[data-k]",f).forEach(function(i){v[i.getAttribute("data-k")]=i.value;});if(onKeep(v)!==false){LF=null;paintRoom();}},"small primary",{id:"st-lf-keep"}),
    UI.key(T("Cancel","Annuler","Anile"),function(){LF=null;paintRoom();},"small ghost",{id:"st-lf-cancel"})]));
  /* the first field takes the focus, unless she is already in one of the form's fields: what she types stays where she types it */
  setTimeout(function(){var a=document.activeElement;if(a&&a!==f&&f.contains(a))return;var x=f.querySelector("input,textarea");if(x)try{x.focus({preventScroll:false});}catch(e){}},30);return f;}
function fromFile(inp){return h("div.st-keys",null,[UI.key(T("Read it from a file…","La lire depuis un fichier…","Li l nan yon fichye…"),function(){var x=h("input",{type:"file",accept:".html,.htm,text/html",style:{display:"none"}});document.body.appendChild(x);
  x.addEventListener("change",function(){var fl=x.files&&x.files[0];x.remove();if(!fl)return;(fl.text?fl.text():new Response(fl).text()).then(function(t){inp.value=t;});});x.click();},"small ghost",{id:"st-lf-file"})]);}
/* a layer as a card: its mark, its name, its switch; what it is, in a line; its keys */
function lcard(kind,it,mark,title,sub,bad,acts,onSwitch){return h("div.st-lcard.st-item"+(it.on===false?".off":""),{"data-item":it.id},[
  h("div.st-lc-head",null,[h("span.st-tdisc",{"aria-hidden":"true",html:svg(IK[mark])}),h("b.st-what",{text:title}),toggle(it.on!==false,(it.on===false?T("Turn on ","Activer ","Limen "):T("Turn off ","Désactiver ","Etenn "))+title,onSwitch,{"data-act":"switch"})]),
  h("div.when"+(bad?".st-bad":""),{text:sub}),h("div.st-lc-acts",null,acts)]);}
function paneAdds(b){
  if(SAFE)b.appendChild(h("div.st-safe",{id:"st-safe-note"},[ico("lock"),h("p",{text:SAFEWHY.indexOf("stopped:")===0?T("This start is without your layers: the last start stopped while your script “","Ce démarrage est sans vos ajouts : le dernier s’est arrêté pendant que tournait votre script « ","Demaraj sa a san ajou ou yo: dènye a te kanpe pandan script ou “")+SAFEWHY.slice(8)+T("” ran. Look at it below, then start with your layers again."," ». Regardez-le ci-dessous, puis redémarrez avec vos ajouts.","” t ap mache. Gade l anba a, epi demare ak ajou ou yo ankò."):T("This start is without your layers, as you asked.","Ce démarrage est sans vos ajouts, comme vous l’avez demandé.","Demaraj sa a san ajou ou yo, jan ou te mande a.")}),
    UI.key(T("Start with your layers again","Redémarrer avec vos ajouts","Demare ak ajou ou yo ankò"),function(){safeStart(false);},"small primary",{id:"st-safe-off"})]));
  var tiles=h("div.st-ltiles",{role:"tablist","aria-label":T("Your layers","Vos couches","Kouch ou yo")});
  LKINDS().forEach(function(x){var n=x[0]==="hide"?Y.hide.cards.length+(S.side.hidden||[]).length:Y[x[0]].length;
    tiles.appendChild(h("button.st-ltile",{type:"button",role:"tab",id:"st-lt-"+x[0],"aria-selected":LT===x[0]?"true":"false",on:{click:function(){LT=x[0];LF=null;paintRoom();}}},
      [h("span.st-disc",{"aria-hidden":"true",html:svg(IK[x[1]])}),h("b",{text:x[2]}),h("span.st-tl",{text:x[3]}),h("span.st-ln"+(n?".on":""),{text:String(n)})]));});
  b.appendChild(tiles);
  var panel=h("div.st-card.st-lpanel",{role:"tabpanel","aria-labelledby":"st-lt-"+LT,id:"st-layers"});paintLayer(panel);b.appendChild(panel);
  if(!SAFE)b.appendChild(h("div.st-card.st-safecard",null,[h("span.st-tdisc",{"aria-hidden":"true",html:svg(IK.lock)}),
    h("div.w",null,[h("b",{text:T("Start without your layers","Démarrer sans vos ajouts","Demare san ajou ou yo")}),h("span.st-tl",{text:T("Clavis starts as it was built; your layers stay, ready to come back. A start that stops while one of your scripts runs is followed by one without them, on its own.","Clavis démarre tel qu’il a été construit ; vos ajouts restent, prêts à revenir. Un démarrage qui s’arrête pendant qu’un de vos scripts tourne est suivi d’un démarrage sans eux, de lui-même.","Clavis demare jan li te fèt la; ajou ou yo rete, pare pou tounen. Yon demaraj ki kanpe pandan youn nan script ou yo ap mache gen yon lòt san yo apre l, pou kont li.")})]),
    UI.key(T("Start without them","Démarrer sans eux","Demare san yo"),function(){safeStart(true);},"small",{id:"st-safe",title:T("Starts Clavis again","Redémarre Clavis","Demare Clavis ankò")})]));}
function paintLayer(pn){var F=LF&&LF.k===LT?LF:null,fresh=function(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);};
  var K=null;LKINDS().forEach(function(x){if(x[0]===LT)K=x;});
  var addLabel={pages:T("Add a page","Ajouter une page","Ajoute yon paj"),sections:T("Add a section","Ajouter une section","Ajoute yon seksyon"),scripts:T("Add a script","Ajouter un script","Ajoute yon script"),styles:T("Add a style","Ajouter un style","Ajoute yon stil")}[LT];
  pn.appendChild(head(K[2],LT==="hide"?null:Y[LT].length,addLabel&&!F?[UI.key([ico("plus"),addLabel],function(){LF={k:LT,id:null};paintRoom();},"small primary",{id:"st-add-"+LT})]:[]));
  var grid=h("div.st-lcards");
  if(LT==="pages"){Y.pages.forEach(function(p){grid.appendChild(lcard("pages",p,"page",(p.icon||"✦")+" "+p.name,(p.on===false?T("Off · ","Désactivée · ","Etenn · "):"")+T("in the Menu, under Your pages","dans le Menu, sous Vos pages","nan Meni an, anba Paj ou yo")+" · "+Math.max(1,Math.round(p.html.length/1024))+" KB",false,
      [ibtn("open",T("Open it","L’ouvrir","Louvri l"),function(){if(narrowWin())close();else setDock(true);LV.go("mine",{p:p.id});},{"data-act":"open"}),ibtn("pen",T("Edit","Modifier","Modifye"),function(){LF={k:"pages",id:p.id};paintRoom();},{"data-act":"edit"}),
       ibtn("bin",T("Remove","Retirer","Retire"),function(){layerSet("pages",p,T("Removed the page “","Retiré la page « ","Retire paj “")+p.name+T("”"," »","”"),true);paintRoom();},{"data-act":"remove"},"st-danger")],
      function(v){var x=clone(p);x.on=v;layerSet("pages",x,(v?T("Turned on the page “","Activé la page « ","Limen paj “"):T("Turned off the page “","Désactivé la page « ","Etenn paj “"))+p.name+T("”"," »","”"));paintRoom();}));});
    if(F){var p0=F.id?pageOf(F.id)||{}:{};pn.appendChild(form(p0.id?T("The page “","La page « ","Paj “")+p0.name+T("”"," »","”"):T("A new page","Une nouvelle page","Yon nouvo paj"),[{k:"name",label:T("Its name in the Menu","Son nom dans le Menu","Non li nan Meni an"),value:p0.name||"",ph:T("My reading list","Ma liste de lecture","Lis lekti mwen")},
        {k:"icon",label:T("Its sign (an emoji or a letter)","Son signe (un emoji ou une lettre)","Siy li (yon emoji oswa yon lèt)"),value:p0.icon||"✦"},
        {k:"html",label:T("Its page (HTML; it runs in a frame of its own, apart from your data)","Sa page (HTML ; elle tourne dans un cadre à elle, à l’écart de vos données)","Paj li (HTML; li mache nan yon ankadreman pa l, lwen done ou yo)"),type:"area",rows:12,value:p0.html||"",ph:"<!doctype html>\n<h1>My page</h1>",after:fromFile}],function(v){
        var name=v.name.replace(/\s+/g," ").trim();if(!name){toast(T("Give the page a name.","Donnez un nom à la page.","Bay paj la yon non."));return false;}
        if(!String(v.html||"").trim()){toast(T("Write the page, or read it from a file.","Écrivez la page, ou lisez-la depuis un fichier.","Ekri paj la, oswa li l nan yon fichye."));return false;}
        var rec={id:p0.id||fresh("p"),name:name.slice(0,40),icon:(v.icon||"✦").trim().slice(0,4)||"✦",html:String(v.html),on:p0.on!==false};
        layerSet("pages",rec,(p0.id?T("Changed the page “","Changé la page « ","Chanje paj “"):T("Added the page “","Ajouté la page « ","Ajoute paj “"))+rec.name+T("”"," »","”"));}));}
    if(!Y.pages.length&&!F)grid.appendChild(empty("page",T("A page of your own is a room in the Menu, in a frame of its own, apart from your data.","Une page à vous est une salle dans le Menu, dans un cadre à elle, à l’écart de vos données.","Yon paj pa w se yon sal nan Meni an, nan yon ankadreman pa l, lwen done ou yo.")));}
  if(LT==="sections"){Y.sections.forEach(function(s){var nm=s.title||placeName(s.page);grid.appendChild(lcard("sections",s,"section",nm,(s.on===false?T("Off · ","Désactivée · ","Etenn · "):"")+placeName(s.page)+", "+(s.place==="top"?T("at the top","en haut","anlè"):T("at the foot","en bas","anba"))+" · "+(s.kind==="html"?T("HTML in a frame","HTML dans un cadre","HTML nan yon ankadreman"):T("written text","texte écrit","tèks ekri")),false,
      [ibtn("pen",T("Edit","Modifier","Modifye"),function(){LF={k:"sections",id:s.id};paintRoom();},{"data-act":"edit"}),ibtn("bin",T("Remove","Retirer","Retire"),function(){layerSet("sections",s,T("Removed the section “","Retiré la section « ","Retire seksyon “")+nm+T("”"," »","”"),true);paintRoom();},{"data-act":"remove"},"st-danger")],
      function(v){var x=clone(s);x.on=v;layerSet("sections",x,(v?T("Turned on the section “","Activé la section « ","Limen seksyon “"):T("Turned off the section “","Désactivé la section « ","Etenn seksyon “"))+nm+T("”"," »","”"));paintRoom();}));});
    if(F){var s0=F.id?Y.sections.filter(function(x){return x.id===F.id;})[0]||{}:{};pn.appendChild(form(s0.id?T("The section “","La section « ","Seksyon “")+(s0.title||placeName(s0.page))+T("”"," »","”"):T("A new section","Une nouvelle section","Yon nouvo seksyon"),[{k:"page",label:T("On the page","Sur la page","Sou paj la"),type:"select",value:s0.page||"home",opts:PLACES()},
        {k:"place",label:T("Where","Où","Ki kote"),type:"select",value:s0.place||"top",opts:[["top",T("At the top, under its title","En haut, sous son titre","Anlè, anba tit li")],["foot",T("At the foot","En bas","Anba")]]},
        {k:"title",label:T("Its title","Son titre","Tit li"),value:s0.title||"",ph:T("My reminders","Mes rappels","Rapèl mwen yo")},
        {k:"kind",label:T("Its kind","Son genre","Kalite li"),type:"select",value:s0.kind||"md",opts:[["md",T("Written text (Markdown)","Texte écrit (Markdown)","Tèks ekri (Markdown)")],["html",T("HTML, in a frame of its own","HTML, dans un cadre à lui","HTML, nan yon ankadreman pa l")]]},
        {k:"body",label:T("Its text","Son texte","Tèks li"),type:"area",value:s0.body||"",ph:T("- Read the abstract first\n- Keep what I cite in Fontes","- Lire d’abord le résumé\n- Garder ce que je cite dans Fontes","- Li rezime a an premye\n- Kenbe sa m site nan Fontes")}],function(v){
        if(!String(v.body||"").trim()){toast(T("Write what the section says.","Écrivez ce que dit la section.","Ekri sa seksyon an di."));return false;}
        var rec={id:s0.id||fresh("s"),page:v.page,place:v.place==="foot"?"foot":"top",title:v.title.replace(/\s+/g," ").trim().slice(0,80),kind:v.kind==="html"?"html":"md",body:String(v.body),on:s0.on!==false};
        layerSet("sections",rec,(s0.id?T("Changed the section “","Changé la section « ","Chanje seksyon “"):T("Added the section “","Ajouté la section « ","Ajoute seksyon “"))+(rec.title||placeName(rec.page))+T("”"," »","”"));}));}
    if(!Y.sections.length&&!F)grid.appendChild(empty("section",T("A section is your own words, or HTML, at the top or the foot of any page of Clavis.","Une section, ce sont vos propres mots, ou du HTML, en haut ou en bas de n’importe quelle page de Clavis.","Yon seksyon se pwòp mo pa w, oswa HTML, anlè oswa anba nenpòt paj Clavis.")));}
  if(LT==="scripts"){Y.scripts.forEach(function(s){grid.appendChild(lcard("scripts",s,"script",s.name,(s.on===false?T("Off · ","Désactivé · ","Etenn · "):"")+(s.err?T("stopped with an error: ","arrêté par une erreur : ","kanpe ak yon erè: ")+s.err:s.ranAt?T("ran ","a tourné ","te mache ")+clock(s.ranAt):T("runs as Clavis starts","tourne au démarrage de Clavis","mache lè Clavis demare")),!!s.err,
      [ibtn("run",T("Run it now","Le lancer maintenant","Lanse l kounye a"),function(){var ok2=runOne(s);lsave();toast(ok2?T("It ran.","Il a tourné.","Li mache."):T("It stopped: ","Il s’est arrêté : ","Li kanpe: ")+s.err,4200);paintRoom();},{"data-act":"run"}),
       ibtn("pen",T("Edit","Modifier","Modifye"),function(){LF={k:"scripts",id:s.id};paintRoom();},{"data-act":"edit"}),ibtn("bin",T("Remove","Retirer","Retire"),function(){layerSet("scripts",s,T("Removed the script “","Retiré le script « ","Retire script “")+s.name+T("”"," »","”"),true);paintRoom();},{"data-act":"remove"},"st-danger")],
      function(v){var x=clone(s);x.on=v;layerSet("scripts",x,(v?T("Turned on the script “","Activé le script « ","Limen script “"):T("Turned off the script “","Désactivé le script « ","Etenn script “"))+s.name+T("”"," »","”"));paintRoom();}));});
    if(F){var c0=F.id?Y.scripts.filter(function(x){return x.id===F.id;})[0]||{}:{};pn.appendChild(form(c0.id?T("The script “","Le script « ","Script “")+c0.name+T("”"," »","”"):T("A new script","Un nouveau script","Yon nouvo script"),[{k:"name",label:T("Its name","Son nom","Non li"),value:c0.name||"",ph:T("A quieter Home","Un Accueil plus calme","Yon Akèy pi kalm")},
        {k:"code",label:T("Its code (JavaScript, run in Clavis as it starts, once every room is drawn)","Son code (JavaScript, lancé dans Clavis au démarrage, une fois chaque salle dessinée)","Kòd li (JavaScript, ki mache nan Clavis lè l demare, yon fwa chak sal fin parèt)"),type:"area",value:c0.code||"",ph:"// "+T("for example","par exemple","pa egzanp")+"\ndocument.title = 'Clavis · "+T("my studio","mon atelier","atelye mwen")+"';"}],function(v){
        if(!String(v.code||"").trim()){toast(T("Write the script.","Écrivez le script.","Ekri script la."));return false;}
        try{new Function(String(v.code));}catch(e){toast(T("It cannot run as written: ","Il ne peut pas tourner tel qu’il est écrit : ","Li pa ka mache jan l ekri a: ")+(e&&e.message||e),5200);return false;}
        var rec={id:c0.id||fresh("c"),name:(v.name.replace(/\s+/g," ").trim()||T("A script","Un script","Yon script")).slice(0,60),code:String(v.code),on:c0.on!==false,err:"",ranAt:0};
        layerSet("scripts",rec,(c0.id?T("Changed the script “","Changé le script « ","Chanje script “"):T("Added the script “","Ajouté le script « ","Ajoute script “"))+rec.name+T("”"," »","”"));}));}
    if(!Y.scripts.length&&!F)grid.appendChild(empty("script",T("A script runs inside Clavis with all its power, as it starts: keep only scripts you wrote or understand.","Un script tourne dans Clavis avec tout son pouvoir, au démarrage : ne gardez que des scripts que vous avez écrits ou que vous comprenez.","Yon script mache anndan Clavis ak tout pouvwa li, lè l demare: kenbe sèlman script ou ekri oswa ou konprann.")));}
  if(LT==="styles"){Y.styles.forEach(function(s){grid.appendChild(lcard("styles",s,"style",s.name,(s.on===false?T("Off · ","Désactivé · ","Etenn · "):"")+LV.plural(s.css.length,"character of CSS","characters of CSS","caractère de CSS","caractères de CSS"),false,
      [ibtn("pen",T("Edit","Modifier","Modifye"),function(){LF={k:"styles",id:s.id};paintRoom();},{"data-act":"edit"}),ibtn("bin",T("Remove","Retirer","Retire"),function(){layerSet("styles",s,T("Removed the style “","Retiré le style « ","Retire stil “")+s.name+T("”"," »","”"),true);paintRoom();},{"data-act":"remove"},"st-danger")],
      function(v){var x=clone(s);x.on=v;layerSet("styles",x,(v?T("Turned on the style “","Activé le style « ","Limen stil “"):T("Turned off the style “","Désactivé le style « ","Etenn stil “"))+s.name+T("”"," »","”"));paintRoom();}));});
    if(F){var y0=F.id?Y.styles.filter(function(x){return x.id===F.id;})[0]||{}:{};pn.appendChild(form(y0.id?T("The style “","Le style « ","Stil “")+y0.name+T("”"," »","”"):T("A new style","Un nouveau style","Yon nouvo stil"),[{k:"name",label:T("Its name","Son nom","Non li"),value:y0.name||"",ph:T("Larger headings","Des titres plus grands","Tit ki pi gwo")},
        {k:"css",label:T("Its CSS (applied at once and at every start, ahead of Clavis’s own)","Son CSS (appliqué aussitôt et à chaque démarrage, avant celui de Clavis)","CSS li (aplike touswit ak nan chak demaraj, devan pa Clavis la)"),type:"area",value:y0.css||"",ph:".h1 { font-size: 2.6rem; }"}],function(v){
        if(!String(v.css||"").trim()){toast(T("Write the style.","Écrivez le style.","Ekri stil la."));return false;}
        var rec={id:y0.id||fresh("y"),name:(v.name.replace(/\s+/g," ").trim()||T("A style","Un style","Yon stil")).slice(0,60),css:String(v.css),on:y0.on!==false};
        layerSet("styles",rec,(y0.id?T("Changed the style “","Changé le style « ","Chanje stil “"):T("Added the style “","Ajouté le style « ","Ajoute stil “"))+rec.name+T("”"," »","”"));}));}
    if(!Y.styles.length&&!F)grid.appendChild(empty("style",T("A style is your own CSS: it wins over Clavis’s own, at once and at every start.","Un style, c’est votre propre CSS : il l’emporte sur celui de Clavis, aussitôt et à chaque démarrage.","Yon stil se pwòp CSS pa w: li genyen sou pa Clavis la, touswit ak nan chak demaraj.")));}
  if(LT==="hide"){var rg=h("div.st-hgrid",{id:"st-hrooms"});
    GROUPS_SIDE().forEach(function(g){g[2].forEach(function(r){if(KEEP_SHOWN[r])return;var nm=shownName(r);
      rg.appendChild(h("div.st-hchip"+(isHidden(r)?".off":""),{"data-room":r},[emo(r==="guide"?"tour":r,nm),h("span.st-hn",null,[h("b",{text:nm}),h("small",{text:g[1]})]),
        toggle(!isHidden(r),T("Show ","Montrer ","Montre ")+nm+T(" in the Menu"," dans le Menu"," nan Meni an"),function(v){sideShow(r,v);},{id:"st-hide-"+r})]));});});
    pn.appendChild(h("div.st-swl",{text:T("Rooms in the Menu and the bar","Salles du Menu et de la barre","Sal nan Meni an ak ba a")}));pn.appendChild(rg);
    var fg=h("div.st-folders",{id:"st-hcards"});
    CARDS.forEach(function(k){var off=Y.hide.cards.indexOf(k)>=0;
      fg.appendChild(h("div.st-folder"+(off?".off":""),{"data-card":k},[h("span.st-ftab",{text:cardName(k)}),h("span.st-fface",{"aria-hidden":"true"},[h("i"),h("i"),h("i")]),
        toggle(!off,T("Show the folder “","Montrer le dossier « ","Montre dosye “")+cardName(k)+T("” on Home"," » sur l’Accueil","” sou Akèy"),function(v){var next=Y.hide.cards.filter(function(x){return x!==k;});if(!v)next.push(k);
          layerSet("hide",next,(v?T("Brought back Home’s folder “","Ramené le dossier de l’Accueil « ","Remete dosye Akèy “"):T("Set aside Home’s folder “","Mis de côté le dossier de l’Accueil « ","Mete sou kote dosye Akèy “"))+cardName(k)+T("”"," »","”"));paintRoom();},{id:"st-card-"+k})]));});
    pn.appendChild(h("div.st-swl",{text:T("Home’s folders","Les dossiers de l’Accueil","Dosye Akèy yo")}));pn.appendChild(fg);return;}
  pn.appendChild(grid);
  if(LT==="pages")pn.appendChild(how(T("A page of yours runs in a frame of its own, as a preview does: it cannot read your data, and its links open in a new window. Its key is in the Menu, under Your pages.","Une page à vous tourne dans un cadre à elle, comme un aperçu : elle ne peut pas lire vos données, et ses liens s’ouvrent dans une nouvelle fenêtre. Sa touche est dans le Menu, sous Vos pages.","Yon paj pa w mache nan yon ankadreman pa l, tankou yon apèsi: li pa ka li done ou yo, e lyen li yo louvri nan yon lòt fenèt. Bouton li nan Meni an, anba Paj ou yo.")));
  if(LT==="scripts")pn.appendChild(how(T("Scripts run at the next start, in the order listed; Run it now runs one at once. A change a script makes to the page lasts until Clavis starts again. A script can read and change what Clavis keeps on this device.","Les scripts tournent au prochain démarrage, dans l’ordre de la liste ; Le lancer maintenant en lance un tout de suite. Ce qu’un script change à la page dure jusqu’au prochain démarrage. Un script peut lire et changer ce que Clavis garde sur cet appareil.","Script yo mache nan pwochen demaraj la, nan lòd lis la; Lanse l kounye a fè youn mache touswit. Sa yon script chanje sou paj la dire jiskaske Clavis demare ankò. Yon script ka li e chanje sa Clavis kenbe sou aparèy sa a.")));}

/* ---------- Change log: a timeline by day ---------- */
var LOGF="all";
function dayName(t){var d=new Date(t),n=new Date(),y=new Date(n.getFullYear(),n.getMonth(),n.getDate()-1);
  if(d.toDateString()===n.toDateString())return T("Today","Aujourd’hui","Jodi a");if(d.toDateString()===y.toDateString())return T("Yesterday","Hier","Yè");
  try{return d.toLocaleDateString(LV.loc(),{weekday:"long",day:"numeric",month:"long"});}catch(e){return d.toISOString().slice(0,10);}}
function paneLog(b){var last=null;for(var i=0;i<S.log.length;i++)if(!S.log[i].undone){last=S.log[i];break;}
  var chips=h("div.st-chips",{role:"radiogroup","aria-label":T("Show","Montrer","Montre")});
  [["all",T("Everything","Tout","Tout")],["words",T("Words","Mots","Mo")],["names",T("Names","Noms","Non")],["look",T("Look","Apparence","Aparans")],["menu",T("Menu","Menu","Meni")],["adds",T("Additions","Ajouts","Ajou")]].forEach(function(x){
    var n=x[0]==="all"?S.log.length:S.log.filter(function(e){return kindOf(e)===x[0];}).length;
    chips.appendChild(h("button.st-chip",{type:"button",role:"radio","aria-checked":LOGF===x[0]?"true":"false",id:"st-lgf-"+x[0],on:{click:function(){LOGF=x[0];paintRoom();}}},[x[1],n?h("span",{text:String(n)}):null]));});
  var c=h("div.st-card",{id:"st-logcard"},[h("div.st-ch",null,[chips,h("span.st-sp"),UI.key([ico("undo"),T("Undo the last change","Annuler le dernier changement","Anile dènye chanjman an")],undoLast,"small",{id:"st-undo-last",disabled:last?null:""})])]);
  var list=h("div.st-timeline",{id:"st-log"}),day="",shown=0;
  S.log.forEach(function(e){if(LOGF!=="all"&&kindOf(e)!==LOGF)return;var dn=dayName(e.at);if(dn!==day){day=dn;list.appendChild(h("div.st-day",{text:dn}));}list.appendChild(logRow(e));shown++;});
  if(!shown)list.appendChild(empty("log",S.log.length?T("Nothing of that kind changed yet.","Rien de ce genre n’a encore changé.","Anyen nan kalite sa a poko chanje."):T("No changes yet: Clavis is as it was built.","Aucun changement : Clavis est tel qu’il a été construit.","Pa gen chanjman ankò: Clavis jan li te fèt la.")));
  c.appendChild(list);b.appendChild(c);}

/* ---------- Export all, Import all, Reset all ---------- */
function exportAll(){var data={kind:"clavis-author-studio",v:1,app:LV.NAME,build:LV.BUILD,made:new Date().toISOString(),words:S.words,look:S.look,side:S.side,page:S.page,layers:Y,log:S.log.slice(0,100)};
  LV.download("clavis-author-studio-"+today()+".json",JSON.stringify(data,null,1),"application/json");
  toast(T("The studio’s changes and your layers, in one file: ","Les changements de l’atelier et vos ajouts, en un seul fichier : ","Chanjman atelye a ak ajou ou yo, nan yon sèl fichye: ")+LV.plural(changes(),"change","changes","changement","changements")+".");}
function importAll(){var inp=h("input",{type:"file",accept:".json,application/json",style:{display:"none"}});document.body.appendChild(inp);
  inp.addEventListener("change",function(){var f=inp.files&&inp.files[0];inp.remove();if(!f)return;(f.text?f.text():new Response(f).text()).then(function(t){bringIn(t,f.name);});});inp.click();}
function bringIn(text,name){var o=null;try{o=JSON.parse(text);}catch(e){}
  if(!o||o.kind!=="clavis-author-studio"||!Array.isArray(o.words)){toast(T("That file is not one the Author Studio made.","Ce fichier n’a pas été fait par l’atelier de l’auteur.","Fichye sa a pa Atelye otè a ki fè l."),4200);return false;}
  var before=snap();if(o.layers)before.layers=clone(Y);unapplyAll();
  S.words=o.words.filter(okWord).map(function(w){return {id:String(w.id),kind:w.kind==="name"?"name":"words",key:String(w.key||""),lang:w.lang,from:w.from,to:w.to,scope:w.scope,place:String(w.place||""),at:+w.at||Date.now()};});
  S.look=okLook(o.look);S.side=okSide(o.side);S.page=Array.isArray(o.page)?o.page.filter(okPage):[];if(o.layers){Y=lclean(o.layers);lsave();}
  log({k:"snap",what:T("Imported ","Importé ","Enpòte ")+(name||T("a file","un fichier","yon fichye"))+" ("+LV.plural(S.words.length,"word or name","words and names","mot ou nom","mots et noms")+")",before:before});
  save();applyAll();applyLook();applySide();applyLayers();paintRoom();
  toast(T("Imported. Every change from the file is in place.","Importé. Chaque changement du fichier est en place.","Enpòte. Chak chanjman ki nan fichye a an plas."));return true;}
function resetAll(){if(!changes()){toast(T("Clavis is already as it was built.","Clavis est déjà tel qu’il a été construit.","Clavis deja jan li te fèt la."));return;}
  ask(T("Reset all of the studio’s changes?","Rétablir tous les changements de l’atelier ?","Retabli tout chanjman atelye a?"),T("Every rewritten word and name, the Menu’s order and the look go back to how Clavis was built. Your layers stay. The change log keeps the reset, and Undo brings it all back.","Chaque mot et nom réécrit, l’ordre du Menu et l’apparence reviennent à Clavis tel qu’il a été construit. Vos ajouts restent. Le journal garde le rétablissement, et Annuler ramène tout.","Chak mo ak non ki reekri, lòd Meni an ak aparans lan tounen jan Clavis te fèt la. Ajou ou yo rete. Jounal la kenbe retablisman an, e Anile remete tout."),
    T("Reset all","Tout rétablir","Retabli tout"),T("Keep them","Les garder","Kenbe yo"),function(){
    var before=snap();unapplyAll();S.words=[];S.look={};S.side={};S.page=[];pgRedraw();log({k:"snap",what:T("Reset all: Clavis as it was built","Tout rétablir : Clavis tel qu’il a été construit","Retabli tout: Clavis jan li te fèt la"),before:before});
    save();applyAll();applyLook();applySide();paintRoom();
    toast(T("Clavis is as it was built. Undo is in the change log.","Clavis est tel qu’il a été construit. Annuler est dans le journal.","Clavis jan li te fèt la. Anile nan jounal la."),5200);});}
/* asked first, in the studio's own small card (Ingenium asks with its own dialog) */
var askEl=null;
function closeAsk(){if(askEl){askEl.remove();askEl=null;}}
function ask(title,text,yes,no,fn){closeAsk();var back=null;
  var noK=UI.key(no,function(){closeAsk();if(back)try{back.focus();}catch(e){}},"small ghost",{id:"st-ask-no"}),yesK=UI.key(yes,function(){closeAsk();fn();},"small primary",{id:"st-ask-yes"});
  askEl=h("div#cv-st-ask",{role:"alertdialog","aria-modal":"true","aria-labelledby":"st-ask-h","aria-describedby":"st-ask-p"},[h("div.st-askcard",null,[h("h4#st-ask-h",{text:title}),h("p#st-ask-p",{text:text}),h("div.st-keys",null,[noK,yesK])])]);
  back=document.activeElement;askEl.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();noK.click();}});
  askEl.addEventListener("click",function(e){if(e.target===askEl)noK.click();});(room||document.body).appendChild(askEl);setTimeout(function(){try{noK.focus();}catch(e){}},30);}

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
function CHECKS0(){var wl=LV.wikiLang?LV.wikiLang():"en";return [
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
    /* build 186: the desktop apps serve the page themselves and never set up a keeper at their own address */
    if(LV.atAppAddress())return R("off",T("In the desktop app: not needed","Dans l’app de bureau : inutile","Nan aplikasyon biwo a: pa nesesè"),T("The desktop app serves Clavis’s page itself, from this computer only. No offline keep is needed here: the page opens with no connection all the same.","L’app de bureau sert elle-même la page de Clavis, depuis cet ordinateur seulement. Aucune réserve hors ligne n’est utile ici : la page s’ouvre sans connexion tout de même.","Aplikasyon biwo a bay paj Clavis la li menm, sou òdinatè sa a sèlman. Pa bezwen rezèv san entènèt isit la: paj la louvri san koneksyon kanmenm."));
    if(!("serviceWorker" in navigator))return R("off",T("Not offered here","Non proposée ici","Pa disponib isit la"),T("This browser or app does not keep pages for offline use; Clavis still carries what it needs inside its page.","Ce navigateur ou cette app ne garde pas de pages hors ligne ; Clavis porte quand même ce qu’il lui faut dans sa page.","Navigatè oswa aplikasyon sa a pa kenbe paj pou san entènèt; Clavis toujou pote sa li bezwen nan paj li."));
    if(!LV.websiteCopy())return R("off",T("Not used by this copy","Non utilisée par cette copie","Kopi sa a pa sèvi avè l"),T("The offline keep is set up only by the website’s copy of Clavis. This copy does not use it.","La réserve hors ligne n’est mise en place que par la copie web de Clavis. Cette copie ne s’en sert pas.","Se sèlman kopi sitwèb Clavis la ki mete rezèv san entènèt la an plas. Kopi sa a pa sèvi avè l."));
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

/* her layers, as a line of the check (Ingenium's own check has its line for them) */
function CHECKS(){var l=CHECKS0();l.splice(5,0,{g:"app",id:"layers",name:T("Your layers","Vos couches","Kouch ou yo"),run:function(){
  var n=LV.plural(Y.pages.length,"page","pages","page","pages")+", "+LV.plural(Y.sections.length,"section","sections","section","sections")+", "+LV.plural(Y.scripts.length,"script","scripts","script","scripts")+", "+LV.plural(Y.styles.length,"style","styles","style","styles");
  var bad=Y.scripts.filter(function(s){return s.on!==false&&s.err;});
  if(SAFE)return R("look",T("This start is without them","Ce démarrage est sans eux","Demaraj sa a san yo")+" · "+n,SAFEWHY.indexOf("stopped:")===0?T("The last start stopped while your script “","Le dernier démarrage s’est arrêté pendant que tournait votre script « ","Dènye demaraj la te kanpe pandan script ou “")+SAFEWHY.slice(8)+T("” ran, so Clavis started without your layers."," », alors Clavis a démarré sans vos ajouts.","” t ap mache, kidonk Clavis demare san ajou ou yo."):T("You asked Clavis to start without your layers.","Vous avez demandé à Clavis de démarrer sans vos ajouts.","Ou te mande Clavis demare san ajou ou yo."),
    T("Look at the script in Additions, then press Start with your layers again.","Regardez le script dans Ajouts, puis appuyez sur Redémarrer avec vos ajouts.","Gade script la nan Ajou, epi peze Demare ak ajou ou yo ankò."));
  if(bad.length)return R("look",T("A script stopped with an error","Un script s’est arrêté sur une erreur","Yon script kanpe ak yon erè")+" · "+n,bad.map(function(s){return s.name+": "+s.err;}).join("; "),T("Look at the script in Additions, Your layers; it can be turned off there.","Regardez le script dans Ajouts, Vos couches ; on peut l’y désactiver.","Gade script la nan Ajou, Kouch ou yo; ou ka etenn li la."));
  return R("ok",n,T("Your own additions, loaded as Clavis starts on this device; nothing in the built Clavis is changed.","Vos propres ajouts, chargés au démarrage de Clavis sur cet appareil ; rien du Clavis d’origine n’est changé.","Pwòp ajou pa w, ki chaje lè Clavis demare sou aparèy sa a; anyen nan Clavis jan li te fèt la pa chanje."));}});return l;}
var GROUP_IC={app:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9h16"/>',lib:'<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  net:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5s1.3-6.1 3.9-8.5z"/>',dev:'<rect x="5" y="5" width="14" height="10" rx="1.6"/><path d="M3 18.5h18"/>'};
function stWord(s){return {ok:T("Fine","Bien","Bon"),look:T("Worth a look","À regarder","Merite yon gade"),bad:T("Wrong","Ne va pas","Pa bon"),off:T("Not here","Sans objet","Pa isit la"),wait:T("Checking","Contrôle","Ap tcheke")}[s]||s;}
var TSB=null;
function paneTrouble(b){var R0=h("div#st-ts");b.appendChild(R0);TSB=R0;
  var sum=h("section.ts-sum",{"aria-label":T("Check everything","Tout contrôler","Tcheke tout")},[h("div.ts-dial",{id:"st-dial"}),h("div.ts-sum-r",{id:"st-sum-r"},[h("div.ts-tally",{id:"st-tally"}),h("div.ts-when",{id:"st-when"}),
    h("div.ts-keys",null,[tsKey(T("Check everything","Tout contrôler","Tcheke tout"),function(){if(!TS.busy)runAll();},"pri",{id:"st-check"}),
      tsKey(T("Copy the report","Copier le rapport","Kopye rapò a"),function(){var k=this;copyText(reportOf({report:true,errors:true,device:true,record:false}),function(){k.textContent=T("Copied","Copié","Kopye");setTimeout(function(){if(k.isConnected)k.textContent=T("Copy the report","Copier le rapport","Kopye rapò a");},1600);});},"",{id:"st-copy-checks"})])])]);
  R0.appendChild(sum);
  R0.appendChild(h("h3.ts-sec",null,[T("The checks","Les contrôles","Tès yo"),h("small",{text:T("Press a line to see why, and what to do.","Appuyez sur une ligne pour voir pourquoi, et quoi faire.","Peze yon liy pou wè poukisa, ak kisa pou fè.")})]));
  var gs=h("div.ts-groups",{id:"st-groups"}),list=CHECKS();
  GROUPS().forEach(function(g){var c=h("section.ts-grp",{"data-g":g[0]},[h("h3",null,[h("span",{"aria-hidden":"true",html:svg(GROUP_IC[g[0]]||"")}),g[1]])]);
    list.filter(function(x){return x.g===g[0];}).forEach(function(x){c.appendChild(rowFor(x));});gs.appendChild(c);});R0.appendChild(gs);
  var errs=(LV.errs||[]).slice().reverse();
  R0.appendChild(h("h3.ts-sec",null,[T("What went wrong","Ce qui s’est mal passé","Sa ki mal pase"),h("small",{text:T("Every script error Clavis met, newest first; the last ones are kept across restarts.","Chaque erreur de script rencontrée par Clavis, la plus récente d’abord ; les dernières sont gardées d’un démarrage à l’autre.","Chak erè script Clavis rankontre, dènye a an premye; dènye yo kenbe menm apre ou rekòmanse.")})]));
  var el=h("div.ts-errs",{id:"st-errs"});
  if(!errs.length)el.appendChild(h("p.ts-none",{text:T("Nothing went wrong since Clavis was opened on this device.","Rien ne s’est mal passé depuis que Clavis a été ouvert sur cet appareil.","Anyen pa mal pase depi Clavis louvri sou aparèy sa a.")}));
  errs.slice(0,20).forEach(function(e){el.appendChild(h("div.ts-err",null,[h("time",{text:hhmm(e.at),title:clock(e.at)}),h("span",null,[h("b",{text:String(e.m||"").split("\n")[0].slice(0,160)}),
      h("code",{text:(e.w?e.w:T("Clavis","Clavis","Clavis"))+" · "+T("build ","version ","vèsyon ")+(e.b||"?")+(e.n>1?" (×"+e.n+")":"")})]),
    h("span.ts-keys",null,[tsKey(T("Copy","Copier","Kopye"),function(){var k=this;copyText(e.m+"\n"+(e.w||"")+"\n"+(e.s||""),function(){k.textContent=T("Copied","Copié","Kopye");});},"sm")])]));});
  if(errs.length>20)el.appendChild(h("p.ts-none",{text:T("And ","Et ","Ak ")+(errs.length-20)+T(" older; the report holds the last ten."," plus anciennes ; le rapport garde les dix dernières."," ki pi ansyen; rapò a kenbe dis dènye yo.")}));
  if(errs.length)el.appendChild(h("div.ts-keys",null,[tsKey(T("Clear the list","Vider la liste","Netwaye lis la"),function(){LV.errs.length=0;try{localStorage.removeItem("clavis_errors");}catch(x){}paintRoom();},"sm",{id:"st-errs-clear"})]));
  R0.appendChild(el);
  R0.appendChild(h("h3.ts-sec",null,[T("Say it in your own words","Dites-le avec vos mots","Di l ak pwòp mo pa w"),h("small",{text:T("For what a check cannot see.","Pour ce qu’un contrôle ne peut pas voir.","Pou sa yon tès pa ka wè.")})]));
  var ta=h("textarea",{id:"st-note",placeholder:T("For example: the Scholarly results stay empty when I search for a book title…","Par exemple : les résultats savants restent vides quand je cherche un titre de livre…","Pa egzanp: rezilta akademik yo rete vid lè m chèche tit yon liv…")});ta.value=S.note;
  var keepNote=function(){S.note=ta.value;try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};ta.addEventListener("input",LV.debounce?LV.debounce(keepNote,400):keepNote);
  var left=h("div",null,[h("label",{"for":"st-note",text:T("What happened?","Que s’est-il passé ?","Kisa k te pase?")}),ta,h("div.ts-go",null,[
    tsKey(T("Copy it, with what you tick","Le copier, avec ce que vous cochez","Kopye l, ak sa ou make"),function(){keepNote();if(!S.note.trim()){toast(T("Write what happened first, in your own words.","Écrivez d’abord ce qui s’est passé, avec vos mots.","Ekri sa k te pase a anvan, ak pwòp mo pa w."));return;}
      copyText(report(),function(){toast(T("Copied, with what you ticked: ready to send to Clavis’s author.","Copié, avec ce que vous avez coché : prêt à envoyer à l’auteur de Clavis.","Kopye, ak sa ou te make: pare pou voye bay otè Clavis la."));});},"pri",{id:"st-copy-report"}),
    tsKey(T("Save it as a file","L’enregistrer dans un fichier","Anrejistre l nan yon fichye"),function(){keepNote();LV.download("clavis-troubleshoot-"+today()+".txt",report(),"text/plain");},"",{id:"st-save-report"}),
    h("small",{text:T("Ready to send to Clavis’s author. Nothing leaves this device unless you send it.","Prêt à envoyer à l’auteur de Clavis. Rien ne quitte cet appareil si vous ne l’envoyez pas.","Pare pou voye bay otè Clavis la. Anyen pa kite aparèy sa a si ou pa voye l.")})])]);
  var withs=h("div.ts-with",null,[h("b",{text:T("Sent with it","Envoyé avec","Voye avè l")})]);
  [["report",T("The report of the checks","Le rapport des contrôles","Rapò tès yo")],["errors",T("The last ten errors","Les dix dernières erreurs","Dis dènye erè yo")],["device",T("This device: the window, the language, the browser","Cet appareil : la fenêtre, la langue, le navigateur","Aparèy sa a: fenèt la, lang lan, navigatè a")],
   ["record",T("What the studio changed, and your layers","Ce que l’atelier a changé, et vos ajouts","Sa atelye a chanje, ak ajou ou yo")]].forEach(function(x){
    var t=h("button.ts-tick",{type:"button",role:"checkbox",id:"st-t-"+x[0],"aria-checked":S.ticks[x[0]]?"true":"false",on:{click:function(){S.ticks[x[0]]=!S.ticks[x[0]];t.setAttribute("aria-checked",S.ticks[x[0]]?"true":"false");try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}}},[h("span.bx",{"aria-hidden":"true"}),x[1]]);withs.appendChild(t);});
  R0.appendChild(h("section.ts-ask",null,[left,withs]));
  var fold=h("details.ts-fold",null,[h("summary.cv-ulk",{text:T("Fixing safely","Réparer sans risque","Ranje san danje")}),h("ul",null,[
    h("li",{text:T("Every change the studio makes is in the Change log, with its Undo.","Chaque changement de l’atelier est dans le journal, avec son Annuler.","Chak chanjman atelye a fè nan Jounal la, ak Anile li.")}),
    h("li",{text:T("Your layers can be set aside at once: Start without your layers, in Additions. A start that stops while one of your scripts runs is followed by one without them, and Clavis says which.","Vos ajouts peuvent être mis de côté d’un coup : Démarrer sans vos ajouts, dans Ajouts. Un démarrage qui s’arrête pendant qu’un de vos scripts tourne est suivi d’un démarrage sans eux, et Clavis dit lequel.","Ou ka mete tout ajou ou yo sou kote yon sèl kou: Demare san ajou ou yo, nan Ajou. Yon demaraj ki kanpe pandan youn nan script ou yo ap mache gen yon lòt san yo apre l, e Clavis di kilès.")}),
    h("li",{text:T("Clavis as it was built is always one choice away: Reset all.","Clavis tel qu’il a été construit est toujours à un choix : Tout rétablir.","Clavis jan li te fèt la toujou a yon sèl chwa: Retabli tout.")})])]);
  fold.querySelector("summary").setAttribute("data-read",T("Read","Lire","Li"));fold.querySelector("summary").setAttribute("data-fold",T("Fold","Replier","Pliye"));R0.appendChild(fold);
  paintSum();}
function tsKey(label,fn,cls,attrs){var b=h("button.ts-key"+(cls?"."+cls:""),Object.assign({type:"button"},attrs||{}),[label]);b.addEventListener("click",function(e){fn.call(b,e);});return b;}
function copyText(t,done){var fail=function(){if(LV.copy)LV.copy(t);else toast(T("It could not be copied here.","Impossible de le copier ici.","Li pa t ka kopye isit la."));};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){if(done)done();},fail);return;}}catch(e){}fail();if(done)done();}
function rowFor(c){var r=TS.res[c.id]||{s:TS.at?"wait":"off",v:TS.at?T("Checking…","Contrôle…","Ap tcheke…"):T("Not checked yet","Pas encore contrôlé","Poko tcheke")},st=TS.busy&&r.s==="wait"?"wait":r.s,open=!!TS.open[c.id];
  var b=h("button.ts-row.cv-ulk",{type:"button",id:"st-c-"+c.id,"data-id":c.id,"aria-expanded":open?"true":"false",on:{click:function(){TS.open[c.id]=!TS.open[c.id];b.setAttribute("aria-expanded",TS.open[c.id]?"true":"false");b.querySelector(".o").textContent=TS.open[c.id]?T("Fold","Replier","Pliye"):T("Why","Pourquoi","Poukisa");}}},
    [h("span.ts-st."+st,{title:stWord(st),"aria-hidden":"true"}),h("span",null,[h("b",{text:c.name}),h("span.t",{text:stWord(st)+" · "+(r.v||"")})]),h("span.o",{text:open?T("Fold","Replier","Pliye"):T("Why","Pourquoi","Poukisa")})]);
  var why=h("div.ts-why",null,[h("p",{text:r.why||r.v||T("Nothing more to say.","Rien de plus à dire.","Pa gen anyen pou di ankò.")}),r.fix?h("p",null,[h("b",{text:T("What to do: ","Quoi faire : ","Kisa pou fè: ")}),r.fix]):null,
    h("div.ts-keys",null,[tsKey(T("Copy this line","Copier cette ligne","Kopye liy sa a"),function(){var k=this;copyText(c.name+": "+(r.v||"")+(r.why?" · "+r.why:""),function(){k.textContent=T("Copied","Copié","Kopye");});},"sm")])]);
  return h("div.ts-line",{"data-row":c.id},[b,why]);}
function paintRow(id){var w=body&&body.querySelector('[data-row="'+id+'"]');if(!w)return;var c=null;CHECKS().forEach(function(x){if(x.id===id)c=x;});if(!c)return;
  var had=document.activeElement&&document.activeElement.id==="st-c-"+id,n=rowFor(c);w.replaceWith(n);if(had)try{n.querySelector("button").focus({preventScroll:true});}catch(e){}}
/* the gauge, Ingenium's: fine at the left, worth a look at the top, wrong at the right; the needle leans toward what was found */
function dialSvg(c){var tot=(c.ok+c.look+c.bad)||1,score=(c.look+c.bad*3)/tot,a=TS.at&&!TS.busy?-80+Math.min(160,score*240):-80,ticks="";
  for(var i=0;i<=10;i++){var q=Math.PI*(1-i/10);ticks+='<line class="tk" x1="'+(75+52*Math.cos(q)).toFixed(1)+'" y1="'+(80-52*Math.sin(q)).toFixed(1)+'" x2="'+(75+46*Math.cos(q)).toFixed(1)+'" y2="'+(80-46*Math.sin(q)).toFixed(1)+'"/>';}
  return '<svg viewBox="0 0 150 92" role="img" aria-label="'+T("The whole, on a gauge","L’ensemble, sur une jauge","Tout la, sou yon jòj")+'"><path class="face" d="M8 80a67 67 0 0 1 134 0z"/><path class="arc a1" d="M17 80a58 58 0 0 1 32.4-52"/><path class="arc a2" d="M52 26.2a58 58 0 0 1 46 0"/><path class="arc a3" d="M100.6 28a58 58 0 0 1 32.4 52"/>'+ticks+
    '<text class="lab" x="16" y="90">'+T("FINE","BIEN","BON")+'</text><text class="lab" x="75" y="14" text-anchor="middle">'+T("LOOK","À VOIR","GADE")+'</text><text class="lab" x="134" y="90" text-anchor="end">'+T("WRONG","NE VA PAS","PA BON")+'</text>'+
    '<line class="nd" id="st-needle" x1="75" y1="80" x2="75" y2="30" style="transform:rotate('+a.toFixed(1)+'deg)"/><circle class="hub" cx="75" cy="80" r="5"/></svg>';}
function paintSum(){var dl=body&&body.querySelector("#st-dial"),ta=body&&body.querySelector("#st-tally"),wh=body&&body.querySelector("#st-when"),rk=body&&body.querySelector("#st-check");if(!ta)return;
  var c=tally(),nd=dl&&dl.querySelector("#st-needle");
  if(dl){if(!nd){dl.innerHTML=dialSvg(c);}else{var tmp=document.createElement("div");tmp.innerHTML=dialSvg(c);var nn=tmp.querySelector("#st-needle");nd.style.transform=nn.style.transform;}}
  LV.clear(ta);
  if(TS.busy)ta.appendChild(h("span.ts-chip.lav",{text:T("Checking: each source is asked in turn…","Contrôle : chaque source est interrogée tour à tour…","Ap tcheke: yo mande chak sous youn apre lòt…")}));
  [["ok",T("fine","bien","bon")],["look",T("worth a look","à regarder","merite yon gade")],["bad",T("wrong","ne va pas","pa bon")]].forEach(function(x){ta.appendChild(h("span.ts-chip."+x[0],null,[h("i",{"aria-hidden":"true"}),(c[x[0]]||0)+" "+x[1]]));});
  if(c.off)ta.appendChild(h("span.ts-chip.lav",null,[h("i",{"aria-hidden":"true"}),c.off+" "+T("not here","sans objet","pa isit la")]));
  if(!TS.at)ta.appendChild(h("span.ts-chip.lav",{text:T("The full check not run yet","Le contrôle complet pas encore lancé","Tès konplè a poko fèt")}));
  if(wh)wh.textContent=TS.busy?T("The sources are asked once each, with a word of the studio’s own; it takes a few seconds.","Les sources sont interrogées une fois chacune, avec un mot de l’atelier ; cela prend quelques secondes.","Yo mande chak sous yon fwa, ak yon mo pa atelye a; sa pran kèk segonn.")
    :TS.at?(c.bad?T("Something is wrong: open the lines marked wrong. ","Quelque chose ne va pas : ouvrez les lignes marquées ne va pas. ","Gen yon bagay ki pa bon: louvri liy ki make pa bon yo. "):c.look?T("Clavis works; a few things are worth a look. ","Clavis fonctionne ; quelques points méritent un regard. ","Clavis mache; kèk bagay merite yon gade. "):T("Everything Clavis needs is in order. ","Tout ce dont Clavis a besoin est en ordre. ","Tout sa Clavis bezwen an lòd. "))+T("Checked at ","Contrôlé à ","Tcheke a ")+hhmm(TS.at)+T(". Press a line to see why.",". Appuyez sur une ligne pour voir pourquoi.",". Peze yon liy pou wè poukisa.")
    :T("Check everything asks each source once, tests the stores and reads the rest.","Tout contrôler interroge chaque source une fois, éprouve les mémoires et lit le reste.","Tcheke tout mande chak sous yon fwa, teste depo yo epi li rès la.");
  if(rk){rk.disabled=!!TS.busy;rk.textContent=TS.busy?T("Checking…","Contrôle…","Ap tcheke…"):T("Check everything","Tout contrôler","Tcheke tout");}}
/* the report, with what she ticks; Clavis has no model to hand it to, so it is copied or saved, and nothing is sent */
function report(){return reportOf(S.ticks,true);}
function reportOf(tk,note){var L=[],c=tally(),list=CHECKS();L.push("Clavis · "+T("Troubleshoot report","Rapport de dépannage","Rapò depanaj"));L.push(T("Build ","Version ","Vèsyon ")+LV.BUILD+" · "+shellName()+" · "+new Date().toLocaleString(LV.loc()));
  if(note&&S.note.trim()){L.push("");L.push(T("What happened, in my own words:","Ce qui s’est passé, avec mes mots :","Sa k te pase, ak pwòp mo pa m:"));L.push(S.note.trim());}
  if(tk.report!==false){L.push("");L.push("== "+T("The checks","Les contrôles","Tès yo")+" ("+(TS.at?clock(TS.at):T("not run","non lancés","pa fèt"))+"): "+(c.ok||0)+" "+T("fine","bien","bon")+", "+(c.look||0)+" "+T("worth a look","à regarder","merite yon gade")+", "+(c.bad||0)+" "+T("wrong","ne va pas","pa bon"));
    GROUPS().forEach(function(g){L.push("-- "+g[1]);list.filter(function(x){return x.g===g[0];}).forEach(function(x){var r=TS.res[x.id];if(r)L.push("["+stWord(r.s)+"] "+x.name+": "+(r.v||"")+(r.why&&r.s!=="ok"?" · "+r.why:""));});});}
  if(tk.errors!==false){var e=(LV.errs||[]).slice(-10).reverse();L.push("");L.push("== "+T("The last ten errors","Les dix dernières erreurs","Dis dènye erè yo")+" ("+e.length+")");
    e.forEach(function(x){L.push(new Date(x.at).toISOString().slice(0,19).replace("T"," ")+" · "+x.m+(x.w?" · "+x.w:""));if(x.s)L.push("   "+x.s.split("\n").slice(0,3).join("\n   "));});}
  if(tk.device!==false){L.push("");L.push("== "+T("This device","Cet appareil","Aparèy sa a"));L.push(navigator.userAgent);L.push(innerWidth+"×"+innerHeight+" @"+(window.devicePixelRatio||1)+" · "+(navigator.language||"")+" · "+T("language in Clavis: ","langue dans Clavis : ","lang nan Clavis: ")+LV.lang());}
  if(tk.record){L.push("");L.push("== "+T("What the studio changed","Ce que l’atelier a changé","Sa atelye a chanje"));
    L.push(LV.plural(S.words.filter(function(w){return w.kind!=="name";}).length,"word rewritten","words rewritten","mot réécrit","mots réécrits")+", "+LV.plural(S.words.filter(function(w){return w.kind==="name";}).length,"name","names","nom","noms")+", "+T("the look: ","l’apparence : ","aparans lan: ")+(Object.keys(S.look).join(", ")||T("as built","d’origine","jan li te fèt la"))+", "+T("the Menu: ","le Menu : ","Meni an: ")+(sideCount()?JSON.stringify(S.side):T("as built","d’origine","jan li te fèt la")));
    L.push(T("Your layers","Vos couches","Kouch ou yo")+(SAFE?" ("+T("this start is without them","ce démarrage est sans eux","demaraj sa a san yo")+")":"")+":");
    Y.pages.forEach(function(p){L.push("  "+T("page","page","paj")+" "+p.name+(p.on===false?" (off)":""));});Y.sections.forEach(function(s){L.push("  "+T("section","section","seksyon")+" "+(s.title||"")+" @"+s.page+"/"+s.place+(s.on===false?" (off)":""));});
    Y.scripts.forEach(function(s){L.push("  "+T("script","script","script")+" "+s.name+(s.on===false?" (off)":"")+(s.err?" · "+s.err:""));});Y.styles.forEach(function(s){L.push("  "+T("style","style","stil")+" "+s.name+(s.on===false?" (off)":""));});
    if(Y.hide.cards.length)L.push("  "+T("Home’s folders set aside: ","Dossiers de l’Accueil mis de côté : ","Dosye Akèy sou kote: ")+Y.hide.cards.join(", "));}
  return L.join("\n")+"\n";}

/* ====================== words pressed on the page, and the small editor beside them ====================== */
var picking=false,hl=null,pop=null,pbar=null,moveRaf=0;
function pickOn(){if(picking)return;picking=true;var d=document.documentElement;d.classList.add("cv-st-pick");if(room&&!narrowWin())setDock(true,true);
  if(!hl){hl=h("div#cv-st-hl",{"aria-hidden":"true"});document.body.appendChild(hl);}
  if(!pbar){pbar=h("div#cv-st-pickbar",{role:"status"},[h("span",{text:T("Press any words in Clavis to rewrite them. Esc, or Done, to stop.","Appuyez sur n’importe quels mots de Clavis pour les réécrire. Échap, ou Terminé, pour arrêter.","Peze nenpòt mo nan Clavis pou reekri yo. Esc, oswa Fini, pou sispann.")}),
    h("button",{type:"button",id:"st-pick-done",on:{click:function(){pickOff();}}},[T("Done","Terminé","Fini")])]);document.body.appendChild(pbar);}
  document.addEventListener("click",onPick,true);["pointerdown","mousedown","pointerup","mouseup","dblclick","contextmenu"].forEach(function(t){document.addEventListener(t,swallow,true);});
  document.addEventListener("mousemove",onMove,true);}
function pickOff(){if(!picking)return;picking=false;document.documentElement.classList.remove("cv-st-pick");
  document.removeEventListener("click",onPick,true);["pointerdown","mousedown","pointerup","mouseup","dblclick","contextmenu"].forEach(function(t){document.removeEventListener(t,swallow,true);});
  document.removeEventListener("mousemove",onMove,true);if(hl){hl.remove();hl=null;}if(pbar){pbar.remove();pbar=null;}closePop();if(room)paintRoom();}
function ours(el){return !!(el&&el.closest&&el.closest("#cv-studio,#cv-st-pop,#cv-st-pickbar,#cv-st-ask"));}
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
  hl.style.display="block";hl.style.left=(b.left-3)+"px";hl.style.top=(b.top-3)+"px";hl.style.width=(b.width+6)+"px";hl.style.height=(b.height+6)+"px";});}
function onPick(e){if(!picking||ours(e.target))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  var t=textAt(e.clientX,e.clientY,e.target);
  if(!t){toast(T("No words there: press on the words themselves.","Pas de mots ici : appuyez sur les mots eux-mêmes.","Pa gen mo la: peze sou mo yo menm."));return;}
  if(theirs(t)){toast(T("Those words are yours, or come from a source: the studio leaves them as they are.","Ces mots sont à vous, ou viennent d’une source : l’atelier les laisse tels quels.","Mo sa yo se pou ou, oswa yo soti nan yon sous: atelye a kite yo jan yo ye a."),4200);return;}
  var isA=!!t.attr,cur0=(isA?t.el.getAttribute(t.attr):t.nodeValue)||"",d=isA?((ADONE.get(t.el)||{})[t.attr]):DONE.get(t),rec=d?findWord(d.id):null,orig=(d?d.orig:cur0).trim();
  popFor(orig,placeOf(isA?t.el:t),rectOf(t),rec,isA);}
function closePop(){if(pop){pop.remove();pop=null;}}
/* Ingenium's small editor: the words as built, the new words, Everywhere these exact words appear, and Restore the original, Cancel, Keep it */
function popFor(orig,place,rect,rec,isA){closePop();var everywhere=rec?rec.scope==="*":place==="*";
  var ta=h("textarea",{id:"st-pop-ta",rows:"3","aria-label":T("The new words","Les nouveaux mots","Nouvo mo yo")});ta.value=rec?rec.to:orig;
  var cb=h("input",{type:"checkbox",id:"st-pop-all"});cb.checked=everywhere;
  var note=function(){return cb.checked?T("Everywhere they appear","Partout où ils apparaissent","Toupatou kote yo parèt"):T("On ","Sur ","Sou ")+placeLabel(place);};
  var nt=h("div.st-note",{id:"st-pop-where",text:note()});cb.addEventListener("change",function(){nt.textContent=note();});
  function done(){closePop();if(room)paintRoom();}
  function keep(){var to=ta.value.replace(/\s+/g," ").trim();if(!to){toast(T("Write the new words first.","Écrivez d’abord les nouveaux mots.","Ekri nouvo mo yo anvan."));return;}
    var sc=cb.checked?"*":(place==="*"?"*":place);if(to===orig){if(rec)removeWord(rec.id);done();return;}
    if(rec&&rec.scope!==sc)removeWord(rec.id,true);
    setWord({from:orig,to:to,scope:sc,lang:rec?rec.lang:LV.lang(),place:placeLabel(sc)},rec&&rec.scope===sc?rec:null);
    toast(T("Kept: the new words are in place.","Gardé : les nouveaux mots sont en place.","Kenbe: nouvo mo yo an plas."));done();}
  pop=h("div#cv-st-pop",{role:"dialog","aria-label":T("Rewrite these words","Réécrire ces mots","Reekri mo sa yo")},[
    h("h4",{text:isA?T("Words of a field or a key","Mots d’un champ ou d’une touche","Mo yon chan oswa yon bouton"):T("Rewrite these words","Réécrire ces mots","Reekri mo sa yo")}),nt,
    h("div.orig",{id:"st-pop-orig",text:orig}),ta,
    h("label",{"for":"st-pop-all"},[cb,T("Everywhere these exact words appear, on every page","Partout où ces mots exacts apparaissent, sur chaque page","Toupatou kote mo egzak sa yo parèt, sou chak paj")]),
    h("div.k",null,[rec?UI.key(T("Restore the original","Rétablir l’original","Retabli orijinal la"),function(){removeWord(rec.id);toast(T("Restored as built.","Rétabli d’origine.","Retabli jan li te fèt la."));done();},"small ghost",{id:"st-pop-restore"}):null,
      UI.key(T("Cancel","Annuler","Anile"),closePop,"small ghost",{id:"st-pop-cancel"}),UI.key(T("Keep it","Le garder","Kenbe l"),keep,"small primary",{id:"st-pop-save"})])]);
  pop.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closePop();}else if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)){e.preventDefault();keep();}});
  document.body.appendChild(pop);
  var vw=innerWidth-(docked&&!narrowWin()?Math.min(480,innerWidth):0),pw=pop.offsetWidth,ph=pop.offsetHeight,x,y;
  if(rect){x=Math.max(12,Math.min(rect.left,vw-pw-12));y=rect.bottom+10;if(y+ph>innerHeight-12)y=Math.max(12,rect.top-ph-10);}
  else{x=Math.max(12,(vw-pw)/2);y=Math.max(12,innerHeight*.25);}
  pop.style.left=x+"px";pop.style.top=y+"px";setTimeout(function(){try{ta.focus();ta.select();}catch(e){}},20);}

/* ====================== the doors into the studio: the pen in the bar, the Menu, Display ====================== */
function barKey(){return UI.key([h("span.st-pen",{"aria-hidden":"true",html:PEN}),T("Studio","Atelier","Atelye")],function(){open();},"small wide",
  {id:"bar-studio","data-tip":T("The Author Studio: change Clavis’s words, names, Menu and look","L’atelier de l’auteur : changer les mots, les noms, le Menu et l’apparence de Clavis","Atelye otè a: chanje mo, non, Meni ak aparans Clavis")});}

/* ====================== at start ====================== */
applyLook();applyStyles();
if(document.body)applyAll();else document.addEventListener("DOMContentLoaded",applyAll);
LV.on("rendered",function(){prune();if(S.words.length){if(MAP===null)index();title();}try{sections();}catch(e){LV.err&&LV.err(e,"studio sections");}
  if(!RAN)setTimeout(function(){runScripts();if(SAFE&&SAFEWHY.indexOf("stopped:")===0&&!window.__cvSafeSaid){window.__cvSafeSaid=1;
    toast(T("Clavis started without your layers: the last start stopped while your script “","Clavis a démarré sans vos ajouts : le dernier démarrage s’est arrêté pendant que tournait votre script « ","Clavis demare san ajou ou yo: dènye demaraj la te kanpe pandan script ou “")+SAFEWHY.slice(8)+T("” ran. Look at it in the Author Studio, Additions."," ». Regardez-le dans l’atelier de l’auteur, Ajouts.","” t ap mache. Gade l nan Atelye otè a, Ajou."),8000);}},0);});
LV.on("settings",function(k){if(k==="lang"){index();applyAll();if(room){var t=$("st-title");if(t)t.textContent=T("Author Studio","Atelier de l’auteur","Atelye otè a");go(cur);}}
  else if(k==="dress"&&room&&cur==="look")setTimeout(paintRoom,60);});
/* ---------- build 213 (approved on her previews, 27 December 2026; her word: "Build it into Clavis"): THE PAGE. Her words (27 December 2026): "I want to be able to edit and update all of my apps in the same way
   as its done on the Offline Project's Author Studio", and "I want each app to have their own independant Author Studio that just works and
   behaves in the same manner". Clavis's own: any part of the room in view lifts under the pointer (flat at rest, popped out under it, sinking
   when pressed); a press chooses it, and a raised bar beside it rewrites, copies, cuts, pastes, deletes, moves, adds after it, or changes its
   look. Each change is kept on this device (clavis_author, page), written in the change log with its Undo, and laid on the room again each
   time Clavis draws it. A part is known by its place in the room and the words it held, so a change never lands on another part: if the room
   has changed so that the place no longer holds those words, the change waits. Nothing of hers (a note, a field) is ever a part. ---------- */
var PG={on:false,up:null,ch:null,bar:null,look:null,clip:null,mo:null,edit:null};
var PG_PART='h1,h2,h3,h4,h5,h6,p,li,blockquote,figure,section,article,aside,header,footer,button,[class*="card"],[class*="tile"],.cv-pg-add';
function okPage(o){return !!(o&&typeof o==="object"&&typeof o.t==="string"&&/^(text|hide|move|add|look)$/.test(o.t)&&typeof o.room==="string"&&typeof o.path==="string");}
function pgView(){return document.querySelector("#main > .view");}
function pgRoom(v){v=v||pgView();if(!v)return "";var c=String(v.className||"").split(/\s+/);return c[1]||c[0]||"";}
function pgHers(el){return !!(el&&el.closest&&el.closest('input,textarea,select,[contenteditable="true"],.note,.sticky,[data-hers]'));}
function pgPart(t){if(!t||!t.closest)return null;var v=pgView();if(!v||!v.contains(t)||t.closest("#cv-ptools,#cv-plook"))return null;var e=t.closest(PG_PART);
  return e&&e!==v&&v.contains(e)&&!pgHers(e)?e:null;}
function pgPath(el){var v=pgView(),a=[];while(el&&el!==v){var p=el.parentElement;if(!p)return "";var i=0,s=el.previousElementSibling;while(s){i++;s=s.previousElementSibling;}
  a.unshift(el.tagName.toLowerCase()+(el.id?"#"+el.id:"")+":"+i);el=p;}return el===v?a.join("/"):"";}
function pgFind(path){var v=pgView();if(!v||!path)return null;var el=v,parts=path.split("/");for(var i=0;i<parts.length;i++){var m=/^([a-z0-9-]+)(#[^:]*)?:(\d+)$/.exec(parts[i]);if(!m)return null;
  var c=el.children[+m[3]];if(!c||c.tagName.toLowerCase()!==m[1]||(m[2]&&"#"+c.id!==m[2]))return null;el=c;}return el;}
function pgSig(el){return String(el&&el.textContent||"").replace(/\s+/g," ").trim().slice(0,80);}
function pgKind(el){if(!el)return T("part","partie","pati");var t=el.tagName.toLowerCase(),c=String(el.className||"");
  if(/^h[1-6]$/.test(t))return T("heading","titre","tit");if(t==="p")return T("paragraph","paragraphe","paragraf");if(t==="li")return T("line","ligne","liy");
  if(t==="button")return T("key","touche","bouton");if(/card/.test(c))return T("card","carte","kat");if(/tile/.test(c))return T("tile","tuile","mozayik");
  if(/cv-pg-add/.test(c))return T("addition","ajout","ajou");if(t==="figure")return T("picture","image","imaj");return T("section","section","seksyon");}
function pgName(el){var s=String(el&&(el.innerText||el.textContent)||"").replace(/\s+/g," ").trim();return cap(pgKind(el))+(s?": "+LV.q(short(s,44)):"");}
function pgClean(html){var tp=document.createElement("template");tp.innerHTML=String(html||"");
  LV.qsa("script,iframe,object,embed,link,meta,style,base,form",tp.content).forEach(function(x){x.remove();});
  LV.qsa("*",tp.content).forEach(function(x){[].slice.call(x.attributes).forEach(function(a){var n=a.name.toLowerCase();
    if(/^on/.test(n)||n==="id"||n==="contenteditable"||/^data-clv-/.test(n)||(/^(href|src|action|formaction|xlink:href|srcset)$/.test(n)&&/^\s*(javascript|vbscript|data:text)/i.test(a.value)))x.removeAttribute(a.name);});
    x.classList.remove("cv-pg-up","cv-pg-ch");if(!x.getAttribute("class"))x.removeAttribute("class");});
  var d=document.createElement("div");d.appendChild(tp.content.cloneNode(true));return d.innerHTML;}
function pgOne(o){var el=pgFind(o.path);if(!el)return false;
  if(o.t!=="add"&&o.sig!=null&&pgSig(el)!==o.sig)return false;
  if(o.t==="text"){if(o.lang&&o.lang!==LV.lang())return true;if(el.children.length)return false;el.textContent=o.to;}
  else if(o.t==="hide")el.setAttribute("data-clv-hidden","1");
  else if(o.t==="move"){var p=el.parentElement,s=o.dir<0?el.previousElementSibling:el.nextElementSibling;if(!s)return false;if(o.dir<0)p.insertBefore(el,s);else p.insertBefore(s,el);}
  else if(o.t==="add"){var pid=String(o.id||""),sb=el.nextElementSibling;while(pid&&sb&&sb.classList&&sb.classList.contains("cv-pg-add")){if(sb.getAttribute("data-clv-add")===pid)return true;sb=sb.nextElementSibling;}
    var w=document.createElement("div");w.className="cv-pg-add";if(pid)w.setAttribute("data-clv-add",pid);w.innerHTML=pgClean(o.html);el.parentElement.insertBefore(w,el.nextSibling);}
  else if(o.t==="look"){var st=o.style||{},f=parseFloat(st.size);el.style.fontSize="";el.removeAttribute("data-clv-size");
    if(f>0.5&&f<2.5){var base=parseFloat(getComputedStyle(el).fontSize)||16;el.style.fontSize=(base*f).toFixed(1)+"px";el.setAttribute("data-clv-size",String(st.size));}
    el.style.fontWeight=st.weight||"";el.style.textAlign=st.align||"";el.style.color=/^(gold|slate|soft)$/.test(st.color||"")?"var(--cv-pg-"+st.color+")":"";}
  return true;}
function pgApply(){var v=pgView();if(!v||SAFE||v.__clvPgDone)return;var r=pgRoom(v);v.__clvPgDone=1;
  S.page.forEach(function(o){if(o.room===r){try{pgOne(o);}catch(e){}}});}
function pgWatch(){if(PG.mo)return;var m=document.getElementById("main");if(!m){setTimeout(pgWatch,400);return;}
  PG.mo=new MutationObserver(function(list){for(var i=0;i<list.length;i++)for(var j=0;j<list[i].addedNodes.length;j++){var n=list[i].addedNodes[j];
    if(n.nodeType===1&&n.classList&&n.classList.contains("view")){pgUndress();setTimeout(pgApply,0);return;}}});
  PG.mo.observe(m,{childList:true});pgApply();}
/* a change: the log keeps the page's changes as they were, so its Undo gives them back as a whole */
function pgDo(o,what){var before=clone(S.page);o.room=o.room||pgRoom();o.at=Date.now();S.page.push(o);
  log({k:"page",what:what,before:before});save();try{pgOne(o);}catch(e){}
  paintKept(true);if(room&&cur==="page")paintRoom();toast(what,2200);}
function pgRedraw(){pgUndress();try{LV.emit("route");}catch(e){}setTimeout(pgApply,120);}
/* lifting and choosing */
function pgLift(e){if(PG.up===e)return;if(PG.up)PG.up.classList.remove("cv-pg-up");PG.up=e||null;if(e)e.classList.add("cv-pg-up");}
function pgChoose(e){if(PG.ch)PG.ch.classList.remove("cv-pg-ch");PG.ch=e||null;if(e){e.classList.add("cv-pg-ch");pgBar();pgPlace();}else if(PG.bar)PG.bar.hidden=true;pgLookClose();}
function pgUndress(){pgLift(null);if(PG.ch)PG.ch.classList.remove("cv-pg-ch");PG.ch=null;if(PG.bar)PG.bar.hidden=true;pgLookClose();}
/* build 214: Around it chooses the part that holds the one chosen (a whole card or tile at once), as Ingenium 8.93 has it */
function pgKeys(){return [["around",T("Around it","Autour","Sa ki antoure l"),T("Choose the part around this one","Choisir la partie qui entoure celle-ci","Chwazi pati ki antoure sa a")],["rewrite",T("Rewrite","Réécrire","Reekri")],["copy",T("Copy","Copier","Kopye")],["cut",T("Cut","Couper","Koupe")],["paste",T("Paste","Coller","Kole")],
  ["delete",T("Delete","Supprimer","Efase")],["up","↑",T("Move up","Monter","Monte")],["down","↓",T("Move down","Descendre","Desann")],["add",T("Add after","Ajouter après","Ajoute apre")],
  ["look",T("Look","Apparence","Aparans")],["done",T("Done","Terminé","Fini")]];}
function pgBar(){if(!PG.bar){var b=h("div#cv-ptools",{role:"toolbar","aria-label":T("Change this part","Changer cette partie","Chanje pati sa a")});
    b.appendChild(h("span.cv-pg-what"));pgKeys().forEach(function(k){var x=h("button.cv-pk",{type:"button","data-a":k[0],title:k[2]||k[1],"aria-label":k[2]||k[1]},[k[1]]);
      x.addEventListener("click",function(ev){ev.preventDefault();ev.stopPropagation();pgAct(k[0]);});b.appendChild(x);});document.body.appendChild(b);PG.bar=b;}
  PG.bar.hidden=false;var w=PG.bar.querySelector(".cv-pg-what");if(w)w.textContent=pgName(PG.ch);return PG.bar;}
function pgRight(){var st=document.getElementById("cv-studio");if(st&&document.documentElement.classList.contains("cv-st-docked")){var r=st.getBoundingClientRect();if(r.left>240)return r.left;}return window.innerWidth;}
function pgPlace(){if(!PG.bar||PG.bar.hidden||!PG.ch||!PG.ch.isConnected)return;var lim=pgRight();PG.bar.style.maxWidth=Math.max(240,lim-24)+"px";
  var r=PG.ch.getBoundingClientRect(),bh=PG.bar.offsetHeight||48,bw=PG.bar.offsetWidth||520;
  var y=r.top-bh-12;if(y<8)y=Math.min(window.innerHeight-bh-8,r.bottom+12);var x=Math.max(8,Math.min(lim-bw-12,r.left));
  PG.bar.style.top=Math.round(y)+"px";PG.bar.style.left=Math.round(x)+"px";}
function pgFlow(el){var v=pgView(),a=el;while(a&&a.parentElement&&a.parentElement!==v){var cs=getComputedStyle(a.parentElement),d=cs.display;
  if(/grid/.test(d)||(/flex/.test(d)&&!/column/.test(cs.flexDirection))){a=a.parentElement;continue;}break;}return a||el;}
function pgAct(a){var el=PG.ch;if(a==="done"){pgOff();return;}if(!el||!el.isConnected){toast(T("Choose a part first.","Choisissez d’abord une partie.","Chwazi yon pati anvan."));return;}
  var path=pgPath(el),sig=pgSig(el),nm=pgName(el);if(!path)return;
  if(a==="around"){var v=pgView(),up=el.parentElement?el.parentElement.closest(PG_PART):null;if(!up||up===v||!v||!v.contains(up)||pgHers(up)){toast(T("This is the largest part here.","C’est la plus grande partie ici.","Sa a se pi gwo pati isit la."));return;}pgChoose(up);}
  else if(a==="rewrite")pgEdit(el);
  else if(a==="copy"||a==="cut"){PG.clip=pgClean(el.outerHTML);if(a==="cut")pgDo({t:"hide",path:path,sig:sig},T("Cut ","Coupé : ","Koupe: ")+nm);else toast(T("Copied: ","Copié : ","Kopye: ")+nm,2200);}
  else if(a==="paste"){if(!PG.clip){toast(T("Copy or cut a part first.","Copiez ou coupez d’abord une partie.","Kopye oswa koupe yon pati anvan."));return;}
    var fa=pgFlow(el);pgDo({t:"add",path:pgPath(fa),sig:pgSig(fa),id:LV.uid("pa"),html:PG.clip},T("Pasted after ","Collé après : ","Kole apre: ")+pgName(fa));}
  else if(a==="delete"){pgDo({t:"hide",path:path,sig:sig},T("Deleted ","Supprimé : ","Efase: ")+nm);pgChoose(null);}
  else if(a==="up"||a==="down"){var s=a==="up"?el.previousElementSibling:el.nextElementSibling;if(!s){toast(T("It is already at the end.","Elle est déjà au bout.","Li deja nan bout la."));return;}
    pgDo({t:"move",path:path,sig:sig,dir:a==="up"?-1:1},(a==="up"?T("Moved up ","Monté : ","Monte: "):T("Moved down ","Descendu : ","Desann: "))+nm);pgChoose(el);}
  else if(a==="add"){var words=T("Your words here.","Vos mots ici.","Mo pa w isit la."),fb=pgFlow(el);
    pgDo({t:"add",path:pgPath(fb),sig:pgSig(fb),id:LV.uid("pa"),html:"<p>"+words+"</p>"},T("Added after ","Ajouté après : ","Ajoute apre: ")+pgName(fb));
    var n=fb.nextElementSibling;if(n&&n.classList.contains("cv-pg-add")&&n.firstElementChild){pgChoose(n.firstElementChild);pgEdit(n.firstElementChild);}}
  else if(a==="look")pgLookOpen(el);}
/* rewriting on the page: the words only, as she types them; Enter keeps them, Escape gives them back */
function pgEdit(el){if(el.children.length){toast(T("Choose the words themselves to rewrite them.","Choisissez les mots eux-mêmes pour les réécrire.","Chwazi mo yo menm pou reekri yo."));return;}
  var was=pgSig(el),path=pgPath(el);PG.edit={el:el,was:el.textContent,path:path,sig:was};el.setAttribute("contenteditable","plaintext-only");el.classList.add("cv-pg-editing");el.focus();
  try{var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);}catch(e){}
  var done=function(keep){if(!PG.edit||PG.edit.el!==el)return;var E=PG.edit;PG.edit=null;el.removeAttribute("contenteditable");el.classList.remove("cv-pg-editing");
    el.removeEventListener("keydown",kd,true);el.removeEventListener("blur",bl,true);var now=el.textContent.replace(/\s+/g," ").trim();
    if(!keep||!now||now===E.sig){el.textContent=E.was;return;}el.textContent=E.was;
    pgDo({t:"text",path:E.path,sig:E.sig,to:now,lang:LV.lang()},T("Rewritten on the page: ","Réécrit sur la page : ","Reekri sou paj la: ")+LV.q(short(E.sig,30))+" → "+LV.q(short(now,30)));};
  var kd=function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopPropagation();done(true);}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();done(false);}};
  var bl=function(){setTimeout(function(){done(true);},0);};el.addEventListener("keydown",kd,true);el.addEventListener("blur",bl,true);}
/* its look: four choices; its colours are fixed ones of its own, each with a Day and a Night value (gold, slate, soft ink: never a purple,
   whatever tint Clavis wears) */
function pgLookClose(){if(PG.look){PG.look.remove();PG.look=null;}}
function pgLookOpen(el){pgLookClose();var cur0={size:el.getAttribute("data-clv-size")||"",weight:el.style.fontWeight||"",align:el.style.textAlign||"",color:(/var\(--cv-pg-([a-z]+)\)/.exec(el.style.color||"")||[])[1]||""};
  var box=h("div#cv-plook",{role:"dialog","aria-label":T("The look of this part","L’apparence de cette partie","Aparans pati sa a")});
  var rows=[["size",T("Size","Taille","Gwosè"),[["",T("As built","D’origine","Jan l te fèt")],["0.9",T("Smaller","Plus petit","Pi piti")],["1.15",T("Larger","Plus grand","Pi gwo")],["1.3",T("Largest","Le plus grand","Pi gwo a")]]],
    ["weight",T("Weight","Graisse","Epesè"),[["",T("As built","D’origine","Jan l te fèt")],["400",T("Regular","Normal","Nòmal")],["650",T("Bold","Gras","Fonse")]]],
    ["align",T("Align","Alignement","Aliyman"),[["",T("As built","D’origine","Jan l te fèt")],["left",T("Left","Gauche","Agoch")],["center",T("Centre","Centre","Mitan")]]],
    ["color",T("Colour","Couleur","Koulè"),[["",T("As built","D’origine","Jan l te fèt")],["gold",T("Gold","Or","Lò")],["slate",T("Slate","Ardoise","Adwaz")],["soft",T("Soft ink","Encre douce","Lank dous")]]]];
  rows.forEach(function(r){var row=h("div.cv-pl-row");row.appendChild(h("span.cv-pl-name",{text:r[1]}));var seg=h("div.cv-pl-seg");
    r[2].forEach(function(c){var b=h("button.cv-pk",{type:"button","aria-pressed":cur0[r[0]]===c[0]?"true":"false"},[c[1]]);
      b.addEventListener("click",function(ev){ev.preventDefault();ev.stopPropagation();var next=clone(cur0);next[r[0]]=c[0];var path=pgPath(el),sig=pgSig(el);
        pgDo({t:"look",path:path,sig:sig,style:next},T("Look of ","Apparence de : ","Aparans: ")+pgName(el));pgLookOpen(el);});seg.appendChild(b);});
    row.appendChild(seg);box.appendChild(row);});
  document.body.appendChild(box);PG.look=box;var lim=pgRight();box.style.maxWidth=Math.max(240,lim-24)+"px";var r=PG.bar?PG.bar.getBoundingClientRect():el.getBoundingClientRect();
  /* build 214: below the bar where there is room, else above it, so the panel never covers the bar's keys */var hgt=box.offsetHeight,below=r.bottom+8,above=r.top-hgt-8;box.style.top=Math.round(below+hgt<=window.innerHeight-8?below:(above>=8?above:Math.max(8,window.innerHeight-hgt-8)))+"px";box.style.left=Math.round(Math.max(8,Math.min(lim-box.offsetWidth-12,r.left)))+"px";}
/* on and off: the studio docks at the right, so Clavis stays in view beside it */
function pgMove(e){if(!PG.on||PG.edit)return;pgLift(pgPart(e.target));}
function pgClick(e){if(!PG.on)return;if(e.target.closest&&e.target.closest("#cv-ptools,#cv-plook"))return;if(PG.edit&&PG.edit.el.contains(e.target))return;
  var p=pgPart(e.target);if(!p){if(pgView()&&pgView().contains(e.target)){e.preventDefault();e.stopPropagation();pgChoose(null);}return;}
  e.preventDefault();e.stopPropagation();pgChoose(p);}
function pgOn(){if(PG.on||SAFE)return;if(picking)pickOff();PG.on=true;document.documentElement.classList.add("cv-pg-on");if(room&&!narrowWin())setDock(true,true);
  document.addEventListener("pointermove",pgMove,true);document.addEventListener("click",pgClick,true);window.addEventListener("scroll",pgPlace,true);window.addEventListener("resize",pgPlace);
  toast(T("Point at any part of the page, then press it to change it.","Pointez n’importe quelle partie de la page, puis appuyez dessus pour la changer.","Montre nenpòt pati nan paj la, epi peze l pou chanje l."),3600);if(room&&cur==="page")paintRoom();}
function pgOff(){if(!PG.on)return;PG.on=false;if(PG.edit&&PG.edit.el)PG.edit.el.blur();document.documentElement.classList.remove("cv-pg-on");pgUndress();
  document.removeEventListener("pointermove",pgMove,true);document.removeEventListener("click",pgClick,true);window.removeEventListener("scroll",pgPlace,true);window.removeEventListener("resize",pgPlace);
  if(room&&cur==="page")paintRoom();}
/* versions: everything the studio keeps, under a name, to come back to */
var VKEY="clavis_author_versions";
function vList(){try{var l=JSON.parse(localStorage.getItem(VKEY)||"[]");return Array.isArray(l)?l.filter(function(v){return v&&v.id&&v.name;}):[];}catch(e){return [];}}
function vSave(l){try{localStorage.setItem(VKEY,JSON.stringify(l.slice(0,20)));return true;}catch(e){toast(T("This version could not be kept: the device is full.","Cette version n’a pas pu être gardée : l’appareil est plein.","Vèsyon sa a pa t ka kenbe: aparèy la plen."));return false;}}
function vKeep(name){var l=vList();l.unshift({id:LV.uid("v"),name:String(name||"").slice(0,60)||T("A version","Une version","Yon vèsyon"),at:Date.now(),words:clone(S.words),look:clone(S.look),side:clone(S.side),page:clone(S.page)});
  if(vSave(l))toast(T("Kept as a version.","Gardé comme version.","Kenbe kòm yon vèsyon."));}
function vBack(id){var v=null;vList().forEach(function(x){if(x.id===id)v=x;});if(!v)return;var before=snap();unapplyAll();
  S.words=clone(v.words)||[];S.look=okLook(v.look);S.side=okSide(v.side);S.page=(clone(v.page)||[]).filter(okPage);
  log({k:"snap",what:T("Came back to the version ","Revenu à la version ","Retounen nan vèsyon ")+LV.q(v.name),before:before});save();applyAll();applyLook();applySide();pgRedraw();paintRoom();
  toast(T("Back to “","Retour à « ","Retounen nan “")+v.name+T("”.","».","”."));}
function vDrop(id){vSave(vList().filter(function(x){return x.id!==id;}));paintRoom();}
/* the room in the studio: the page itself, its parts (the Outline, flat at rest, each lifting under the pointer), its changes, its versions */
function panePage(b){var v=pgView(),r=pgRoom(v),rn=pageName?pageName(r):r;
  var c1=card(PG.on?T("You are working on the page","Vous travaillez sur la page","W ap travay sou paj la"):T("Work on the page itself","Travailler sur la page elle-même","Travay sou paj la menm"),
    T("Point at any part of Clavis: it lifts. Press it, and a bar beside it rewrites, copies, cuts, pastes, deletes, moves it, adds after it, or changes its look. Every change is kept, and has its Undo.","Pointez n’importe quelle partie de Clavis : elle se soulève. Appuyez dessus, et une barre à côté la réécrit, la copie, la coupe, la colle, la supprime, la déplace, ajoute après elle, ou change son apparence. Chaque changement est gardé, avec son Annuler.","Montre nenpòt pati Clavis: li leve. Peze l, epi yon ba bò kote l reekri l, kopye l, koupe l, kole, efase l, deplase l, ajoute apre l, oswa chanje aparans li. Chak chanjman kenbe, ak Anile li."));
  var row=h("div.st-row");row.appendChild(pill(PG.on?T("Stop working on the page","Arrêter de travailler sur la page","Sispann travay sou paj la"):T("Choose parts on the page","Choisir des parties sur la page","Chwazi pati sou paj la"),function(){PG.on?pgOff():pgOn();},PG.on?"":"st-pri"));
  c1.appendChild(row);b.appendChild(c1);
  var c2=card(T("The parts of this room","Les parties de cette salle","Pati sal sa a")+(rn?" · "+rn:""),T("Each part as it stands, top to bottom. Move one, set it aside or bring it back; press its name to find it on the page.","Chaque partie telle qu’elle est, de haut en bas. Déplacez-en une, mettez-la de côté ou rendez-la ; appuyez sur son nom pour la trouver sur la page.","Chak pati jan l ye a, de anwo jouk anba. Deplase youn, mete l sou kote oswa remete l; peze non l pou jwenn li sou paj la."));
  var list=h("div.cv-pg-outline",{role:"list"}),n=0;
  if(v)[].slice.call(v.children).forEach(function(top){var kids=[top].concat([].slice.call(top.children).filter(function(k){return k.matches&&k.matches(PG_PART);}));
    kids.forEach(function(el,ix){if(n>=40||!el.matches||(!el.matches(PG_PART)&&ix>0))return;n++;var hid=el.getAttribute("data-clv-hidden")==="1";
      var it=h("div.cv-pg-row"+(ix?".cv-pg-sub":"")+(hid?".cv-pg-off":""),{role:"listitem"});var nm=h("button.cv-pg-name",{type:"button"},[pgName(el)]);
      nm.addEventListener("click",function(){try{el.scrollIntoView({block:"center",behavior:still()?"auto":"smooth"});}catch(e){}if(!PG.on)pgOn();pgChoose(el);});it.appendChild(nm);
      var keys=h("span.cv-pg-keys");
      [["↑",T("Move up","Monter","Monte"),"up"],["↓",T("Move down","Descendre","Desann"),"down"]].forEach(function(k){var x=h("button.cv-pk",{type:"button",title:k[1],"aria-label":k[1]},[k[0]]);
        x.addEventListener("click",function(){var s=k[2]==="up"?el.previousElementSibling:el.nextElementSibling;if(!s)return;pgDo({t:"move",path:pgPath(el),sig:pgSig(el),dir:k[2]==="up"?-1:1},(k[2]==="up"?T("Moved up ","Monté : ","Monte: "):T("Moved down ","Descendu : ","Desann: "))+pgName(el));});keys.appendChild(x);});
      if(!hid){var x2=h("button.cv-pk",{type:"button"},[T("Set aside","Mettre de côté","Mete sou kote")]);x2.addEventListener("click",function(){pgDo({t:"hide",path:pgPath(el),sig:pgSig(el)},T("Set aside ","Mis de côté : ","Mete sou kote: ")+pgName(el));});keys.appendChild(x2);}
      else keys.appendChild(h("span.cv-pg-gone",{text:T("set aside","mise de côté","sou kote")}));
      it.appendChild(keys);list.appendChild(it);});});
  if(!n)list.appendChild(h("p.st-note",{text:T("Open a room of Clavis to see its parts here.","Ouvrez une salle de Clavis pour voir ses parties ici.","Louvri yon sal Clavis pou wè pati l yo isit la.")}));
  c2.appendChild(list);b.appendChild(c2);
  var mine=S.page.filter(function(o){return o.room===r;});
  var c3=card(T("Changes on this room","Changements dans cette salle","Chanjman nan sal sa a")+" · "+mine.length,T("Newest first. Take one back, and the room is drawn again without it.","Les plus récents d’abord. Reprenez-en un, et la salle est dessinée de nouveau sans lui.","Pi resan an anvan. Retire youn, epi sal la desine ankò san li."));
  mine.slice().reverse().slice(0,30).forEach(function(o){var it=h("div.cv-pg-row");it.appendChild(h("span.cv-pg-name",{text:pgWhat(o)}));
    var x=h("button.cv-pk",{type:"button"},[T("Take back","Reprendre","Retire")]);x.addEventListener("click",function(){var before=clone(S.page),i=S.page.indexOf(o);if(i<0)return;S.page.splice(i,1);
      log({k:"page",what:T("Took back: ","Repris : ","Retire: ")+pgWhat(o),before:before});save();pgRedraw();paintKept(true);paintRoom();});it.appendChild(x);c3.appendChild(it);});
  b.appendChild(c3);
  var c4=card(T("Versions","Versions","Vèsyon"),T("Keep everything the studio holds under a name, and come back to it whenever you like. Coming back is itself in the change log, with its Undo.","Gardez tout ce que l’atelier contient sous un nom, et revenez-y quand vous voulez. Revenir est lui-même dans le journal, avec son Annuler.","Kenbe tout sa atelye a genyen anba yon non, epi retounen ladan l lè ou vle. Retounen an li menm nan jounal la, ak Anile li."));
  var vr=h("div.st-row"),vn=h("input.st-field",{type:"text",placeholder:T("A name for this version","Un nom pour cette version","Yon non pou vèsyon sa a"),"aria-label":T("A name for this version","Un nom pour cette version","Yon non pou vèsyon sa a")});
  vr.appendChild(vn);vr.appendChild(pill(T("Keep this version","Garder cette version","Kenbe vèsyon sa a"),function(){vKeep(vn.value.trim());paintRoom();}));c4.appendChild(vr);
  vList().forEach(function(x){var it=h("div.cv-pg-row");it.appendChild(h("span.cv-pg-name",{text:x.name+" · "+clock(x.at)}));var ks=h("span.cv-pg-keys");
    var a1=h("button.cv-pk",{type:"button"},[T("Come back to it","Y revenir","Retounen ladan l")]);a1.addEventListener("click",function(){vBack(x.id);});ks.appendChild(a1);
    var a2=h("button.cv-pk",{type:"button"},[T("Remove","Retirer","Retire")]);a2.addEventListener("click",function(){vDrop(x.id);});ks.appendChild(a2);it.appendChild(ks);c4.appendChild(it);});
  b.appendChild(c4);}
function pgWhat(o){var w={text:T("Rewritten","Réécrit","Reekri"),hide:T("Set aside","Mis de côté","Mete sou kote",LV.w("Set aside (done)")),move:o.dir<0?T("Moved up","Monté","Monte"):T("Moved down","Descendu","Desann"),
  add:T("Added","Ajouté","Ajoute"),look:T("Look","Apparence","Aparans")}[o.t]||o.t;return w+": “"+short(o.t==="text"?o.to:(o.sig||""),46)+"” · "+hhmm(o.at||Date.now());}

pgWatch();
LV.on("dress",function(){if(room&&cur==="look")setTimeout(paintRoom,60);});
window.addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(PG.on&&!PG.edit){e.preventDefault();e.stopPropagation();if(PG.look)pgLookClose();else if(PG.ch)pgChoose(null);else pgOff();return;}if(askEl){e.preventDefault();e.stopPropagation();closeAsk();return;}if(!room&&!picking)return;
  if(pop){closePop();e.preventDefault();e.stopPropagation();return;}
  if(picking){pickOff();e.preventDefault();e.stopPropagation();return;}
  if(room.contains(document.activeElement)||!document.querySelector(".sheet")){e.preventDefault();e.stopPropagation();close();}},true);
LV.studio={open:open,close:close,go:function(r){open(r);},dock:setDock,check:runAll,page:{on:pgOn,off:pgOff,state:function(){return {on:PG.on,changes:clone(S.page),chosen:PG.ch?pgPath(PG.ch):""};}},pick:function(on){on===false?pickOff():pickOn();},
  state:function(){return {open:!!room,room:cur,docked:docked,picking:picking,changes:changes(),words:clone(S.words),look:clone(S.look),side:clone(S.side),log:S.log.length,checked:TS.at,results:clone(TS.res),
    layers:{pages:Y.pages.length,sections:Y.sections.length,scripts:Y.scripts.length,styles:Y.styles.length,hidden:Y.hide.cards.slice()},safe:SAFE?SAFEWHY:""};},
  bringIn:bringIn,report:report,allowed:allowed,side:side,barKey:barKey,pageName:pageName,safe:function(){return SAFE;},safeStart:safeStart,
  /* build 175: the folders set aside, for Home's bookcase (src/home175.js) */
  hidden:function(){return SAFE?[]:Y.hide.cards.slice();}};
})();
