/* CLAVIS · THE DESK (build 130): Tabula, Abacus, Imago and Scriba, whole, as Carpe Diem and Ingenium open them.
   Her words (26 November 2026): "Scriba (its functions, floating windows, side emoji keys, its key and symbol), Tabula and the family's other
   mini apps inside Clavis"; (27 November 2026): "I want the Scriba and Tabula additions and the other app requests for clavis".
   The four apps are her own single-page apps, the very files Ingenium carries (its source/build/apps), each prepared as Carpe Diem prepares
   it (its ingCdPrep) and dressed as Carpe Diem dresses it once it is open (its cd_inject), with the family's sanitiser first in the frame
   (safe_html.js: no markup from a file, the clipboard or a backup can run as Clavis) and Ingenium's own dialogs in place of the browser's
   grey boxes. Each frame stores under Clavis's sign-in and an edition's own names, as Fontes does (src/fontes.js), and the apps' own stores
   (Tabula's documents and autosave, Abacus's book, Imago's deck, Scriba's pad and words, the signatures, marks and letterheads) are sealed
   with everything else Clavis keeps (src/lock.js).
   They open as Carpe Diem opens them: full width, with the Desk pill at the top (Desk, then each app open, and its ✕); the ↗ key on the side
   column floats the open app into a window that moves and sizes from every edge, folds away into its tab, fills the screen and comes back to
   the Desk; an app's own "new window" opens a second document in a window of its own. Their requests are answered here: save a file (it
   goes out the way every file from Clavis goes: through the app on a Mac, a PC, a tablet or a phone), open another app (Fontes opens in its
   own room), close. Fontes's "Send to Tabula" hands the bibliography to Tabula, as in Carpe Diem. Day and night follow Clavis. */
(function(){
"use strict";
var LV=window.LV,UI=LV.ui,h=LV.h,T=LV.T,$=LV.$;
var APPS=["tabula","abacus","slides","scriba"];
var NAMES={tabula:"Tabula",abacus:"Abacus",slides:"Imago",scriba:"Scriba",fontes:"Fontes"};
/* no emoji beside an app's name (her word, 27 November 2026): the names stand alone in the Menu, the pill and the windows */
function line(w){return {tabula:T("Write: documents, notes, footnotes, Word and PDF","Écrire : documents, notes, notes de bas de page, Word et PDF","Ekri: dokiman, nòt, nòt anba paj, Word ak PDF"),
  abacus:T("Sheets: figures, formulas and tables","Feuilles : chiffres, formules et tableaux","Fèy: chif, fòmil ak tablo"),
  slides:T("Slides: a deck to present or print","Diapositives : une présentation à montrer ou imprimer","Diapozitiv: yon prezantasyon pou montre oswa enprime"),
  scriba:T("Speak and it writes: dictation, on this device","Parlez, il écrit : la dictée, sur cet appareil","Pale, li ekri: dikte, sou aparèy sa a")}[w]||"";}

/* ---------- the apps' pages, prepared for Clavis ---------- */
var KIT=null,kitP=null;
function kit(){if(KIT)return Promise.resolve(KIT);if(kitP)return kitP;
  kitP=Promise.all(["apps/cd_prep.js","apps/cd_inject.json","apps/dark.json","apps/safe_html.js","apps/dialog_shim.js"].map(function(n){return LV.res(n);})).then(function(r){
    var prep=null;try{prep=(new Function(r[0]+"\n;return typeof ingCdPrep===\"function\"?ingCdPrep:null;"))();}catch(e){prep=null;}
    KIT={prep:prep||function(w,x){return x;},inject:JSON.parse(r[1]),dark:JSON.parse(r[2]),safe:r[3],dlg:r[4]};return KIT;},function(e){kitP=null;throw e;});
  return kitP;}
function esc(s){return String(s).replace(/<\/(script|style)/gi,"<\\/$1");}
function appLang(){var l=LV.lang();return l==="fr"||l==="ht"?"fr":"en";}
function prep(which,html,K,o){o=o||{};
  try{html=K.prep(which,html);}catch(e){}
  /* Abacus's script is one closure: Ingenium reaches its CSV import, its book and its saving through hooks written into the script (R118) */
  if(which==="abacus"){
    html=html.replace("function importCSV(text){","window.__ingImportCSV=function(t){importCSV(t);};window.__ingBook=function(){return {data:data,COLS:COLS,ROWS:ROWS,title:(document.getElementById(\"docTitle\")||{}).value||\"\"};};window.__ingSaveFile=function(n,m,c){saveFile(n,m,c);};function importCSV(text){");
    html=html.replace("function saveFile(name,mime,content){","function saveFile(name,mime,content){try{if(window.parent&&window.parent!==window){var __p=(content instanceof Uint8Array)?content.buffer.slice(content.byteOffset,content.byteOffset+content.byteLength):(content instanceof ArrayBuffer?content:new TextEncoder().encode(String(content)).buffer);window.parent.postMessage({kind:\"carpe-save\",name:name,mime:mime,bytes:__p},\"*\");return;}}catch(e){}");}
  var shims='<script>try{parent.__cvEdition&&parent.__cvEdition.shim(window)}catch(e){}try{parent.__cvLock&&parent.__cvLock.shim(window)}catch(e){}<\/script>';
  var guard='<script id="ing-safe">'+esc(K.safe)+';(function(){var S=ingSafeMake(window);window.IngSafe=S;S.install({sinks:1,clipboard:1,links:1});})();<\/script>';
  var head='<script>'+(o.close?'':'window.__CD_NOCLOSE=1;')+(o.inst?'window.__CD_INSTANCE='+(+o.inst)+';':'')+'window.__APP_LANG__="'+appLang()+'";window.__ING_HOST=1;window.__CV_HOST=1;<\/script>';
  var dlg='<script id="ing-dialogs">'+esc(K.dlg)+'<\/script>';
  html=html.replace(/<head[^>]*>/i,function(m){return m+shims+guard+head+dlg;});
  /* Carpe Diem's dress, in the places and the order Carpe Diem gives it */
  var items=(K.inject&&K.inject.apps&&K.inject.apps[which])||[],hs="",bs="";
  items.forEach(function(it){var t=K.inject.texts[it[3]];if(t==null)return;t=esc(String(t));
    var tag=it[0]==="script"?'<script id="'+it[1]+'">'+t+'<\/script>':'<style id="'+it[1]+'">'+t+'</style>';if(it[2]==="head")hs+=tag;else bs+=tag;});
  if(hs){var hi=html.indexOf("</head>");html=hi>=0?html.slice(0,hi)+hs+html.slice(hi):hs+html;}
  bs+='<script id="ing-stone-tags">(function(){var MAP={Tabula:"tabula-btn",Abacus:"abacus-btn",Imago:"imago-btn",Scriba:"scriba-btn",Fontes:"fontes-btn"};'
    +'function tag(){try{var b=document.querySelectorAll("button");for(var i=0;i<b.length;i++){var x=b[i],l=(x.textContent||"").trim().replace(/\\s*\\([^)]*\\)\\s*$/,"").trim();'
    +'if(!MAP[l])continue;if(x.getBoundingClientRect().width>220)continue;if(String(x.className).indexOf(MAP[l])<0)x.className+=" "+MAP[l];if(x.getAttribute("data-cd-stonekey")!==MAP[l])x.setAttribute("data-cd-stonekey",MAP[l]);}}catch(e){}}'
    +'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tag);else tag();setInterval(tag,1200);})();<\/script>';
  /* Carpe Diem's own night dress for the app, and the bridge that keeps it in step with Clavis's day and night */
  var dark=(K.dark&&K.dark[which])||"";
  var bridge='<style id="ing-dark">'+esc(dark)+'</style><script>(function(){var W='+JSON.stringify(which)+';function ap(d){document.documentElement.classList.toggle("cd-dark",!!d);}'
    +'function post(){try{parent.postMessage({kind:"cd-theme-state",which:W,dark:document.documentElement.classList.contains("cd-dark")},"*");}catch(e){}}'
    +'function init(){ap('+(LV.night()?"true":"false")+');post();}'
    +'window.addEventListener("message",function(ev){var m=ev&&ev.data;if(!m)return;if(m.kind==="cd-theme-apply"){ap(m.dark);post();}});'
    +'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();})();<\/script>';
  var bi=html.lastIndexOf("</body>");html=bi>=0?html.slice(0,bi)+bs+bridge+html.slice(bi):html+bs+bridge;
  return html;}
function themeTo(ifr){try{ifr.contentWindow.postMessage({kind:"cd-theme-apply",dark:LV.night(),user:true},"*");}catch(e){}}
function frameFor(which,o){return kit().then(function(K){return LV.res("apps/"+which+".html").then(function(html){
  var ifr=h("iframe",{title:NAMES[which],"data-app":which,allow:"microphone *; fullscreen *; clipboard-read *; clipboard-write *"});
  ifr.addEventListener("load",function(){themeTo(ifr);
    /* build 184: autocorrect in Tabula's pages, the Slides' boxes and Scriba's transcripts (their frames share this page's origin; a box
       an app marks not to be checked, as Tabula's when its spelling is off, is left alone) */
    if(LV.ac&&/^(tabula|slides|scriba)$/.test(which))try{LV.ac.attach(ifr.contentDocument);}catch(e){}
    /* build 186: a file dropped on an app where it takes nothing is refused there too, as on Clavis's own page */
    try{LV.guardDrops(ifr.contentDocument);}catch(e){}});
  ifr.srcdoc=prep(which,html,K,o);return ifr;});});}
/* what an app holds is written to its own store before its frame goes (Tabula's autosave, as Ingenium's capture asks it to) */
function flush(ifr){try{var w=ifr&&ifr.contentWindow;if(w&&typeof w.__tabulaFlush==="function")w.__tabulaFlush();}catch(e){}}

/* ---------- the Desk: full width, with the pill ---------- */
var desk=null,pill=null,openL=[],active=null,shown=false,wins={},ORDER=[],front=null,busy={};
/* the windows keep to their own band (63 to 79, a step each): over the Desk and the bar, under the sticky notes (80) and the side keys (90),
   as Ingenium's keep to 600-607 */
function restack(){ORDER=ORDER.filter(function(id){return !!wins[id];});ORDER.forEach(function(id,i){wins[id].style.zIndex=String(Math.min(79,63+i));});}
function raise(id){ORDER=ORDER.filter(function(x){return x!==id;});ORDER.push(id);restack();}
function ensure(){if(desk)return;desk=h("div",{id:"cv-desk","data-notip":"1"});document.body.appendChild(desk);
  pill=h("div",{id:"cv-deskbar",role:"tablist","aria-label":T("Open apps","Apps ouvertes","Aplikasyon ki louvri")});document.body.appendChild(pill);pill.addEventListener("click",onPill);}
function deskFrame(w){return desk?desk.querySelector('iframe[data-app="'+w+'"]'):null;}
function open(which){if(which==="fontes"){if(LV.fontes&&LV.fontes.open)LV.fontes.open();return Promise.resolve(true);}
  if(APPS.indexOf(which)<0)return Promise.resolve(false);ensure();UI.closeSheet&&UI.closeSheet();
  if(wins[which]){surface(wins[which]);return Promise.resolve(true);}
  var f=deskFrame(which);
  var p=f?Promise.resolve(f):(busy[which]||(busy[which]=frameFor(which,{close:true}).then(function(ifr){busy[which]=null;desk.appendChild(ifr);return ifr;},function(e){busy[which]=null;throw e;})));
  return p.then(function(){if(openL.indexOf(which)<0)openL.push(which);active=which;show(true);return true;},
    function(){LV.toast(T("The whole "+NAMES[which]+" is not inside this copy of Clavis.","Le "+NAMES[which]+" complet n’est pas dans cette copie de Clavis.",NAMES[which]+" konplè a pa nan kopi Clavis sa a.",LV.w("The whole {0} is not inside this copy of Clavis.",NAMES[which])));return false;});}
function show(on){ensure();shown=!!on&&!!active;desk.classList.toggle("on",shown);document.documentElement.classList.toggle("cv-desk-on",shown);
  [].forEach.call(desk.querySelectorAll("iframe"),function(f){f.classList.toggle("on",shown&&f.getAttribute("data-app")===active);});syncFloat();paint();
  if(shown){var f=deskFrame(active);setTimeout(function(){try{if(f)f.focus();}catch(e){}},60);}}
function close(which){var f=deskFrame(which);if(f){flush(f);f.remove();}var i=openL.indexOf(which);if(i>=0)openL.splice(i,1);
  if(active===which)active=openL.length?openL[openL.length-1]:null;show(shown&&!!active);}
function label(id){var p=String(id).split("-"),n=p.length>1?(+p[1]||0):0;return NAMES[p[0]]+(n>=2?" ("+n+")":"");}
function paint(){if(!pill)return;var ids=Object.keys(wins),any=openL.length+ids.length;pill.classList.toggle("on",!!any);
  document.documentElement.classList.toggle("cv-fw-up",ids.some(function(k){return !wins[k].classList.contains("folded");}));
  if(!any){LV.clear(pill);pill.removeAttribute("data-sig");return;}
  var cur=shown?active:front,sig=openL.join(",")+"|"+ids.map(function(k){return k+(wins[k].classList.contains("folded")?"*":"");}).join(",")+"|"+cur+"|"+LV.lang();
  if(pill.getAttribute("data-sig")===sig)return;pill.setAttribute("data-sig",sig);LV.clear(pill);
  function tab(id,nm,tip,folded,on){var b=h("button",{type:"button",role:"tab","data-tab":id,title:tip,"aria-selected":on?"true":"false"},nm);
    if(folded)b.classList.add("folded");if(on)b.classList.add("on");pill.appendChild(b);
    pill.appendChild(h("button.x",{type:"button","data-tabx":id,title:T("Close ","Fermer ","Fèmen ")+nm,"aria-label":T("Close ","Fermer ","Fèmen ")+nm,text:"✕"}));}
  pill.appendChild(h("button",{type:"button",role:"tab","data-tab":"__desk",title:T("Back to Clavis","Retour à Clavis","Retounen nan Clavis"),"aria-selected":cur?"false":"true",class:cur?"":"on"},"Clavis"));
  openL.forEach(function(w){tab(w,NAMES[w],NAMES[w],false,w===cur);});
  ids.forEach(function(id){var fo=wins[id].classList.contains("folded");tab(id,label(id),label(id)+(fo?T(", folded away: press to bring it back",", rangée : appuyez pour la ramener",", ranje: peze pou fè l tounen"):T(", in its floating window",", dans sa fenêtre flottante",", nan fenèt flotan li")),fo,id===cur);});}
function onPill(e){var t=e.target.closest("button");if(!t)return;var tab=t.getAttribute("data-tab"),x=t.getAttribute("data-tabx");
  if(tab==="__desk"){Object.keys(wins).forEach(function(id){fold(wins[id],true);});front=null;show(false);return;}
  if(tab){if(openL.indexOf(tab)>=0){active=tab;show(true);}else if(wins[tab])surface(wins[tab]);return;}
  if(x){if(openL.indexOf(x)>=0)close(x);else if(wins[x])closeWin(x);}}

/* ---------- the float key on the side column, as Carpe Diem's and Ingenium's ---------- */
var floatKey=null;
function syncFloat(){if(!floatKey){floatKey=h("button.fab.cv-float",{id:"fab-float",type:"button","aria-label":T("Open this app in a floating window","Ouvrir cette app dans une fenêtre flottante","Louvri aplikasyon sa a nan yon fenèt flotan"),
      title:T("Open this app in a floating window","Ouvrir cette app dans une fenêtre flottante","Louvri aplikasyon sa a nan yon fenèt flotan"),on:{click:function(){if(active&&shown)floatApp(active);}}},h("span.fg",{"aria-hidden":"true",text:"↗"}));
    document.body.appendChild(floatKey);}
  floatKey.hidden=!(shown&&active);
  if(!floatKey.hidden){var col=$("fabs"),top=col?col.getBoundingClientRect().top:window.innerHeight-420;floatKey.style.bottom=Math.max(60,Math.round(window.innerHeight-top+8))+"px";}}

/* ---------- floating windows: moved and sized from every edge, folded, filled, closed ---------- */
function floatApp(which){var f=deskFrame(which);if(f){flush(f);f.remove();}var i=openL.indexOf(which);if(i>=0)openL.splice(i,1);
  if(active===which)active=openL.length?openL[openL.length-1]:null;makeWin(which,1);show(false);}
function surface(w){w.classList.remove("folded");raise(w.getAttribute("data-id"));front=w.getAttribute("data-id");paint();}
function fold(w,quiet){w.classList.add("folded");if(front===w.getAttribute("data-id"))front=null;if(!quiet)paint();else paint();}
function closeWin(id){var w=wins[id];if(!w)return;flush(w.querySelector("iframe"));w.remove();delete wins[id];if(front===id)front=null;paint();}
function backToDesk(id){var w=wins[id];if(!w)return;var which=id.split("-")[0];closeWin(id);open(which);}
var KEYS=[["fold","–"],["fill","⤢"],["desk","⤓"],["close","✕"]];
function makeWin(which,inst){var id=inst>1?which+"-"+inst:which;if(wins[id]){surface(wins[id]);return;}
  var n=Object.keys(wins).length,vw=window.innerWidth,vh=window.innerHeight,W=Math.min(980,vw-40),H=Math.min(660,vh-80);
  var x=Math.max(10,Math.round((vw-W)/2)+n*28),y=Math.max(56,Math.round((vh-H)/2)+n*24);
  var tips={fold:T("Fold away (its tab stays on the pill)","Ranger (son onglet reste sur la barre)","Ranje (onglè li rete sou ba a)"),fill:T("Fill the screen, or come back","Remplir l’écran, ou revenir","Ranpli ekran an, oswa tounen"),
    desk:T("Back to the Desk, full width","Retour au bureau, pleine largeur","Retounen sou biwo a, tout lajè"),close:T("Close","Fermer","Fèmen")};
  var keys=h("div.cv-fw-keys",null,KEYS.map(function(k){return h("button",{type:"button","data-k":k[0],title:tips[k[0]],"aria-label":tips[k[0]],text:k[1]});}));
  var bar=h("div.cv-fw-bar",null,[h("span.cv-fw-title",{text:label(id)}),keys]);  /* her words (27 November 2026): "Please remove the emojis next to Tabula's and the other apps headers and titles" */
  var body=h("div.cv-fw-body",null,h("div.cv-fw-wait",{text:T("Opening ","Ouverture de ","N ap louvri ")+NAMES[which]+"…"}));
  var w=h("section.cv-fw",{role:"dialog","aria-label":label(id),"data-id":id,style:{left:x+"px",top:y+"px",width:W+"px",height:H+"px"}},[bar,body]);
  ["n","s","e","w","ne","nw","se","sw"].forEach(function(e){w.appendChild(h("span.cv-fw-edge.e-"+e,{"data-edge":e,"aria-hidden":"true"}));});
  document.body.appendChild(w);wins[id]=w;raise(id);front=id;paint();
  frameFor(which,{close:false,inst:inst>1?inst:0}).then(function(ifr){LV.clear(body);body.appendChild(ifr);},function(){body.firstChild.textContent=T("It could not be opened here.","Elle n’a pas pu s’ouvrir ici.","Li pa t ka louvri isit la.");});
  keys.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var k=b.getAttribute("data-k");
    if(k==="fold")fold(w);else if(k==="fill")fill(w);else if(k==="desk")backToDesk(id);else if(k==="close")closeWin(id);});
  w.addEventListener("pointerdown",function(){if(ORDER[ORDER.length-1]!==id){raise(id);front=id;paint();}},true);
  drag(w,bar);[].forEach.call(w.querySelectorAll(".cv-fw-edge"),function(ed){resize(w,ed);});}
function fill(w){if(w.__was){var r=w.__was;w.__was=null;w.classList.remove("filled");Object.keys(r).forEach(function(k){w.style[k]=r[k];});return;}
  w.__was={left:w.style.left,top:w.style.top,width:w.style.width,height:w.style.height};w.classList.add("filled");
  w.style.left="8px";w.style.top="8px";w.style.width=(window.innerWidth-16)+"px";w.style.height=(window.innerHeight-16)+"px";}
function track(w,start,move){w.classList.add("moving");var stop=function(){w.classList.remove("moving");window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",stop);window.removeEventListener("pointercancel",stop);};
  var mv=function(e){move(e);};window.addEventListener("pointermove",mv);window.addEventListener("pointerup",stop);window.addEventListener("pointercancel",stop);}
function drag(w,bar){bar.addEventListener("pointerdown",function(e){if(e.button>0||e.target.closest(".cv-fw-keys"))return;e.preventDefault();
  var r=w.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;w.__was=null;w.classList.remove("filled");
  track(w,e,function(ev){var x=LV.clamp(ev.clientX-dx,-r.width+120,window.innerWidth-120),y=LV.clamp(ev.clientY-dy,0,window.innerHeight-40);w.style.left=x+"px";w.style.top=y+"px";});});
  bar.addEventListener("dblclick",function(e){if(!e.target.closest(".cv-fw-keys"))fill(w);});}
function resize(w,ed){var e0=ed.getAttribute("data-edge");ed.addEventListener("pointerdown",function(e){if(e.button>0)return;e.preventDefault();e.stopPropagation();
  var r=w.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,MINW=360,MINH=240;w.__was=null;w.classList.remove("filled");
  track(w,e,function(ev){var dx=ev.clientX-sx,dy=ev.clientY-sy,L=r.left,Tp=r.top,Wd=r.width,Ht=r.height;
    if(/e/.test(e0))Wd=Math.max(MINW,r.width+dx);if(/s/.test(e0))Ht=Math.max(MINH,r.height+dy);
    if(/w/.test(e0)){Wd=Math.max(MINW,r.width-dx);L=r.left+(r.width-Wd);}if(/n/.test(e0)){Ht=Math.max(MINH,r.height-dy);Tp=Math.max(0,r.top+(r.height-Ht));}
    w.style.left=L+"px";w.style.top=Tp+"px";w.style.width=Wd+"px";w.style.height=Ht+"px";});});}

/* ---------- the apps' requests ---------- */
function srcOf(ev){var r=null;if(desk)[].forEach.call(desk.querySelectorAll("iframe"),function(f){if(f.contentWindow===ev.source)r={kind:"desk",which:f.getAttribute("data-app")};});
  Object.keys(wins).forEach(function(id){var f=wins[id].querySelector("iframe");if(f&&f.contentWindow===ev.source)r={kind:"fw",id:id,which:id.split("-")[0]};});
  var ff=document.querySelector("iframe.fontes-frame");if(!r&&ff&&ff.contentWindow===ev.source)r={kind:"fontes",which:"fontes"};return r;}
function bytesOf(d){if(d.bytes instanceof ArrayBuffer)return new Uint8Array(d.bytes);if(d.bytes&&d.bytes.buffer)return new Uint8Array(d.bytes.buffer);
  var v=d.data!=null?d.data:d.content;if(v instanceof ArrayBuffer)return new Uint8Array(v);
  v=String(v==null?"":v);var m=/^data:[^;,]*(;base64)?,(.*)$/s.exec(v);
  if(d.encoding==="base64"||m){var b=atob(m?m[2]:v),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
  return new TextEncoder().encode(v);}
window.addEventListener("message",function(ev){var d=ev&&ev.data;if(!d||typeof d!=="object"||typeof d.kind!=="string"||!/^carpe-/.test(d.kind))return;var s=srcOf(ev);if(!s)return;
  if(d.kind==="carpe-save"||d.kind==="carpe-download"){var name=String(d.name||d.filename||"document");try{LV.downloadBytes(name,String(d.mime||"application/octet-stream"),bytesOf(d));}
    catch(e){LV.toast(T("The file could not be saved: ","Le fichier n’a pas pu être enregistré : ","Fichye a pa t ka anrejistre: ")+(e&&e.message||e));}return;}
  if(d.kind==="carpe-open"){var w=String(d.which||"");if(w==="fontes"||APPS.indexOf(w)>=0)open(w);return;}
  if(d.kind==="carpe-close"){if(s.kind==="desk")close(s.which);else if(s.kind==="fw")closeWin(s.id);return;}
  if(d.kind==="carpe-new-window"){var a=APPS.indexOf(d.which)>=0?d.which:s.which;if(APPS.indexOf(a)>=0){var k=2;while(wins[a+"-"+k]&&k<3)k++;makeWin(a,k);}return;}});
/* day and night, and Escape: the Desk's way back */
LV.on("dress",function(){if(desk)[].forEach.call(desk.querySelectorAll("iframe"),themeTo);Object.keys(wins).forEach(function(id){var f=wins[id].querySelector("iframe");if(f)themeTo(f);});});
LV.on("settings",function(k){if(k==="lang")paint();});
window.addEventListener("beforeunload",function(){if(desk)[].forEach.call(desk.querySelectorAll("iframe"),flush);Object.keys(wins).forEach(function(id){flush(wins[id].querySelector("iframe"));});});

LV.desk={open:open,close:close,float:floatApp,show:show,APPS:APPS,NAMES:NAMES,line:line,
  state:function(){return {open:openL.slice(),active:active,shown:shown,wins:Object.keys(wins).map(function(id){return {id:id,folded:wins[id].classList.contains("folded")};})};}};
})();
