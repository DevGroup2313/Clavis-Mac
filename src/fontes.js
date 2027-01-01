/* CLAVIS · FONTES, the family's well of sources, built into Clavis.
   Fontes is carried whole (the same room Carpe Diem and Inkwell open), inside the page, and opens in a room of its own
   over the search: a frame dressed in Clavis's onyx, ivory and gold by day and by night, with Clavis's own lists, its
   right-press menu and no scroll bar. Its sources are the same well everywhere in Clavis (fontes_sources on this
   device): a paper or a book found in Clavis goes into it in one press ("Add to Fontes", in Cite), and Fontes formats,
   sorts, tags and exports them (BibTeX, RIS, a bibliography to copy or take to Word).
   Fontes speaks English and French; in Kreyòl it opens in French, as the encyclopaedia does. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,$=LV.$,UI=LV.ui;
var F=LV.fontes={},KEY="fontes_sources";
/* the tokens the room borrows from Clavis, so that its keys, lists and paper are Clavis's own in every dress */
var TOKENS=["--q-rim","--q-rim-on","--q-ring","--n-rim","--n-rim3","--act-a","--act-b","--act-press","--sep","--bg","--bg-2","--paper","--paper-2","--paper-3","--ink","--ink-2","--ink-3","--gold","--gold-hi","--gold-ink","--gold-soft","--hair","--hair-2",
  "--key-face","--key-line","--key-lip","--key-in","--key-drop","--key-drop-hi","--prim-face","--prim-line","--prim-lip","--on-prim","--accent","--accent-edge","--accent-soft","--accent-softer",
  "--sans","--serif","--fam","--dur","--spring","--t1","--t2","--t3","--t-ink","--accent-hi"];
function tokens(){var cs=getComputedStyle(document.documentElement),s=":root{";TOKENS.forEach(function(k){var v=cs.getPropertyValue(k);if(v)s+=k+":"+v.trim()+";";});return s+"}";}
/* each rule is written under html[data-dress], which Clavis sets on the room's page, so that it outranks Fontes's own
   day and night rules (html.cd-dark …) and comes after them */
var RULES=[
 [":root","--cream-1:var(--paper);--cream-2:var(--paper-2);--edge:var(--hair-2);--text:var(--ink-2);--text-2:var(--ink-3);--line:var(--hair-2)",1],
 ["body","background:var(--bg) !important;color:var(--ink) !important;scrollbar-width:none;-ms-overflow-style:none"],
 ["*","scrollbar-width:none !important"],
 ["::-webkit-scrollbar","width:0 !important;height:0 !important;display:none !important"],
 [".wrap","background:transparent !important"],
 ["header h1, h1","color:var(--accent-edge) !important;font-family:var(--serif) !important;font-weight:600 !important;letter-spacing:.01em"],
 ["header .mark, .mark","color:var(--gold-ink) !important"],
 [".sub, #subLine, .status, .mark, .muted, .hint, .empty","color:var(--ink-3) !important"],
 [".wrap .card, .card","background:linear-gradient(180deg,var(--paper),var(--paper-2)) !important;border:0 !important;border-radius:14px !important;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 0 0 1px var(--hair),0 1px 2px rgba(var(--fam),.06),0 4px 7px -3px rgba(var(--fam),.08),0 12px 22px -12px rgba(var(--fam),.2) !important"],
 ["label, .lbl, [id^='l']","color:var(--ink-2) !important"],
 ["input, textarea, select","background:var(--paper) !important;color:var(--ink) !important;border:1px solid var(--key-line) !important;border-radius:10px !important;box-shadow:inset 0 1px 2px rgba(var(--fam),.06) !important"],
 ["input::placeholder, textarea::placeholder","color:var(--ink-3) !important;opacity:1"],
 ["input:focus, textarea:focus","outline:2px solid var(--gold) !important;outline-offset:1px !important;border-color:var(--gold) !important"],
 [".wrap button, button","font-family:var(--sans) !important;border-radius:999px !important;border:1px solid var(--key-line) !important;background:var(--key-face) !important;color:var(--ink) !important;box-shadow:0 1.5px 0 var(--key-lip),var(--key-drop),var(--key-in) !important;transition:border-color .15s ease,box-shadow .15s ease !important;transform:none !important;text-shadow:none !important"],
 [".wrap button:hover, button:hover","border-color:var(--q-rim,rgba(184,134,47,.55)) !important;box-shadow:0 1.5px 0 var(--key-lip),var(--key-drop-hi),var(--key-in) !important;transform:none !important"],
 [".wrap button:active, button:active","transform:translateY(1px) !important;box-shadow:0 .5px 0 var(--key-lip),var(--key-in) !important"],
 ["#addBtn, #compileBtn","background:var(--prim-face) !important;color:var(--on-prim) !important;border-color:var(--prim-line) !important;box-shadow:0 1.5px 0 var(--prim-lip),var(--key-drop) !important"],
 ["a","color:var(--gold-ink) !important"],
 ["#status","color:var(--gold-ink) !important"],
 ["::selection","background:var(--gold-soft)"],
 /* build 130: Carpe Diem's "Send to Tabula" goes to Clavis's own Tabula now (src/desk.js); only its foot line stays away */
 ["#footLine","display:none !important"]];
var NIGHT=[
 ["header h1, h1","color:var(--ink) !important"],
 ["header .mark, .mark, a, #status","color:var(--gold) !important"],
 [".wrap .card, .card","box-shadow:inset 0 1px 0 rgba(255,255,255,.04),0 0 0 1px var(--hair),0 4px 7px -3px rgba(0,0,0,.4),0 12px 22px -12px rgba(0,0,0,.7) !important"]];
function rule(pre,r){return r[2]?":root{"+r[1]+"}":r[0].split(/\s*,\s*/).map(function(x){return pre+" "+x;}).join(",")+"{"+r[1]+"}";}
var LOOK=RULES.map(function(r){return rule("html[data-dress]",r);}).join("\n")+"\n"+NIGHT.map(function(r){return rule('html[data-dress="night"]',r);}).join("\n");
var room=null,frame=null;
function lang(){var l=LV.lang();return l==="fr"||l==="ht"?"fr":"en";}
function dress(){var r=document.documentElement;return {dress:r.getAttribute("data-dress")||"day",motion:r.getAttribute("data-motion")||"full",depth:r.getAttribute("data-depth")||"raised"};}
function paint(){if(!frame)return;var d=null;try{d=frame.contentDocument;}catch(e){d=null;}if(!d||!d.documentElement)return;var x=dress(),r=d.documentElement;
  r.setAttribute("data-dress",x.dress);r.setAttribute("data-motion",x.motion);r.setAttribute("data-depth",x.depth);r.classList.toggle("cd-dark",LV.night());
  var st=d.getElementById("clavis-tokens");if(!st){st=d.createElement("style");st.id="clavis-tokens";(d.head||r).appendChild(st);}st.textContent=tokens();
  var lk=d.getElementById("clavis-look");if(!lk){lk=d.createElement("style");lk.id="clavis-look";(d.body||r).appendChild(lk);}lk.textContent=LOOK;
  try{frame.contentWindow.postMessage({kind:"cd-theme-apply",dark:LV.night()},"*");}catch(e){}}
function load(){return LV.res("fontes.html").then(function(html){
  var pre='<script>window.__APP_LANG__='+JSON.stringify(lang())+';<\/script>';
  return html.replace(/<head>/i,"<head>"+pre);});}
/* build 132: Carpe Diem's pass 1047, in Fontes as in Carpe Diem: a saved source can be corrected (Edit fills the form with it; the main
   key reads Save changes; Cancel or Escape puts the form back; the source keeps its place, its id, everything the form does not show,
   and its imported record is kept in step), and the DOI look-up asks the "stay offline" switch first. Laid into the page at load, as
   Carpe Diem lays it, so the room itself stays Inkwell's file whole; a part whose place is not found is left out, never half laid. */
function lay1047(html,edit){
  var rowA='var row = document.createElement("div"); row.className = "src";',
      btnA='btns.appendChild(b1); btns.appendChild(b2); btns.appendChild(b3);',
      addA='$("addBtn").onclick = function () {',
      doiC='/* DOI lookup via CrossRef */',
      doiA='$("doiBtn").onclick = function(){';
  var once=function(a){return html.split(a).length===2;};
  if(edit&&once(rowA)&&once(btnA)&&once(addA)&&once(doiC)){
    html=html.replace(rowA,rowA+' if (foEdit && foSame(s, foEdit)) row.className += " editing";')
      .replace(btnA,'var bE = document.createElement("button"); bE.className = "small"; bE.textContent = FR ? "\u270E Modifier" : "\u270E Edit"; bE.title = FR ? "Corriger cette source" : "Correct this source"; bE.onclick = function () { foStartEdit(s); }; btns.appendChild(b1); btns.appendChild(b2); btns.appendChild(bE); btns.appendChild(b3);')
      .replace(addA,'function foAddNew() {')
      .replace(doiC,function(){return String(edit).replace(/<\/script/gi,"<\\/script")+"\n"+doiC;});}
  if(once(doiA))html=html.replace(doiA,'/* PASS 1047: is the online look-up allowed? The host\u2019s switch (Clavis: Display, Stay offline) */\n'+
    'function foOnline() { try { var P = window.parent; if (P && P !== window && typeof P.cdOnlineLookups === "function") return !!P.cdOnlineLookups(); } catch (e) {} return true; }\n'+
    doiA+'\n  if (!foOnline()) { say(FR ? "La recherche en ligne est d\u00e9sactiv\u00e9e dans Affichage. Remplissez la source vous-m\u00eame : rien ne quitte cet appareil." : "Online look-up is switched off in Display. Fill in the source yourself: nothing leaves this device."); return; }');
  return html;}
function fill(){if(!frame)return;Promise.all([load(),LV.res("fontes_edit_1047.js").catch(function(){return "";})]).then(function(x){var html=lay1047(String(x[0]),x[1]);
  html=html.replace(/<head[^>]*>/i,function(m){return m+"<script>try{parent.__cvEdition&&parent.__cvEdition.shim(window)}catch(e){}try{parent.__cvLock&&parent.__cvLock.shim(window)}catch(e){}<\/script>";});frame.srcdoc=html;},function(e){var m=$("fontes-oops");if(m)m.textContent=String(e.message||e);});}
function frameReady(){paint();try{var w=frame.contentWindow;if(LV.editMenu)LV.editMenu(w);if(LV.dropdown&&LV.dropdown.install)LV.dropdown.install(w);
    /* Fontes's exports go out the way every file from Clavis goes: through the app on a Mac, a PC, a tablet or a phone */
    w.downloadText=function(text,name,done){name=String(name||"fontes.txt");
      LV.download(name,String(text==null?"":text),/\.bib$/.test(name)?"application/x-bibtex":/\.ris$/.test(name)?"application/x-research-info-systems":/\.json$/.test(name)?"application/json":/\.docx?$/.test(name)?"application/msword":"text/plain");
      try{if(typeof w.say==="function")w.say(done);}catch(e){}};
    w.addEventListener("keydown",function(e){if(e.key==="Escape"&&!e.defaultPrevented&&!w.foEdit&&!w.document.getElementById("cd-em-menu")&&!w.document.querySelector(".dd-menu")){e.preventDefault();F.close();}});}catch(e){}
  F.count();}
/* build 132: Fontes formats as it does inside Inkwell and Carpe Diem. Her words (26 November 2026): "I want Clavis' Fontes to have full
   parity with all of the other apps' Fontes and be just as efficient and capable and behave the same everywhere". Inside Inkwell the
   room formats with the desk's engine (window.INK_FONTES: citeproc-js and the official Citation Style Language styles, as Zotero does,
   and the import card: a DOI, an ISBN, or BibTeX, RIS or CSL-JSON, which Zotero exports; and export to RIS and CSL-JSON); on its own it
   keeps a simpler formatting, which is what Clavis gave it until now. Clavis lends it the same engine (Carpe Diem 1091's
   cd-ink-host-1045, Inkwell 7.36's code), with the citeproc-js and the eleven styles and two locales Clavis already carries for its own
   Cite, and one choice of style for both (clavis_style), so a reference reads the same in Cite and in Fontes. A look-up that reaches the
   internet asks Clavis first: with no connection, or Display set to stay offline, nothing leaves the device. */
window.cdOnlineLookups=function(){return LV.online();};
var CITE_IDS=["apa","harvard-cite-them-right","chicago-author-date","chicago-notes-bibliography","oscola","oscola-no-ibid","modern-language-association","ieee","nature","mhra-notes"];
function cslId(){var v="";try{v=localStorage.getItem("clavis_style")||"";}catch(e){}return CITE_IDS.indexOf(v)>=0?v:"apa";}
function cslLang(id){return /harvard|oscola|mhra/.test(id)?"en-GB":"en-US";}  /* as Clavis's own Cite chooses (src/scholar.js) */
function cslLoad(){var id=cslId(),lg=cslLang(id);return LV.script("citeproc.js",function(){return !!window.CSL;}).then(function(){
  return Promise.all([LV.res("csl/"+id+".csl"),LV.res("csl/locales-"+lg+".xml")]);}).then(function(r){return {style:r[0],locale:r[1],lang:lg};});}
function libRead(){var raw=[];try{raw=JSON.parse(localStorage.getItem(KEY)||"[]");}catch(e){raw=[];}if(!Array.isArray(raw))raw=[];
  var ch=false,seen={};raw.forEach(function(x,i){if(!x||typeof x!=="object")return;if(!x.id||seen[x.id]){x.id="fo"+Date.now().toString(36)+i;ch=true;}x.id=String(x.id);seen[x.id]=1;});
  if(ch)try{localStorage.setItem(KEY,JSON.stringify(raw));}catch(e){}return raw.filter(function(x){return x&&(x.title||x.author);});}
function libMerge(found){var C=window.FONTES,L=libRead(),added=0,dup=0;
  found.forEach(function(c){var doi=(c.DOI||"").toLowerCase(),key=(c.title||"").toLowerCase().replace(/\W+/g,"")+"|"+C.yearOf(c.issued);
    if(L.some(function(x){return (doi&&(x.doi||"").toLowerCase()===doi)||((x.title||"").toLowerCase().replace(/\W+/g,"")+"|"+(x.year||""))===key;})){dup++;return;}
    L.push(C.fromCSL(c));added++;});
  try{localStorage.setItem(KEY,JSON.stringify(L));}catch(e){}F.count();return {added:added,dup:dup};}
var FMT={key:"",val:null};
if(window.FONTES)window.INK_FONTES={
  styles:function(){return window.FONTES.STYLES.slice();},
  style:function(){return cslId();},
  setStyle:function(id){if(CITE_IDS.indexOf(id)<0)return;try{localStorage.setItem("clavis_style",id);}catch(e){}},
  format:function(){var C=window.FONTES,L=libRead();
    if(!L.length)return Promise.resolve({ids:[],bib:{},text:{},cite:{},full:[],note:false,numeric:false});
    var key="";try{key=cslId()+"|"+(localStorage.getItem(KEY)||"");}catch(x){}if(key&&FMT.key===key)return Promise.resolve(FMT.val);
    var items=L.map(C.toCSL);
    return cslLoad().then(function(st){var e=C.engine(window.CSL,st.style,st.locale,items,st.lang);e.setOutput("html");
      var ids=items.map(function(c){return c.id;}),bib={},text={},cite={};
      var all=e.bibliographyIds(ids),full=all.map(function(x){return {id:x.id,html:C.htmlFlat(x.text),text:C.htmlToText(x.text)};});
      var bare=function(h){return String(h).replace(/<div class="csl-left-margin">[\s\S]*?<\/div>/,"");};
      ids.forEach(function(id){var hh="";try{hh=(e.bibliographyIds([id])[0]||{}).text||"";}catch(x){}bib[id]=C.htmlFlat(bare(hh));text[id]=C.htmlToText(bare(hh));});
      if(!e.isNumeric)ids.forEach(function(id){try{cite[id]=C.htmlToText(e.citeAll([{items:[{id:id}]}],"html")[0]||"");}catch(x){cite[id]="";}});
      var val={ids:ids,bib:bib,text:text,cite:cite,full:full,note:e.isNote,numeric:e.isNumeric};FMT={key:key,val:val};return val;});},
  add:function(v){var C=window.FONTES;v=String(v||"").trim();var found=[];
    if(/^[\[{@]|^TY\s{2}-/m.test(v)){found=C.parseAny(v);return Promise.resolve(Object.assign({found:found.length},libMerge(found)));}
    var pieces=v.split(/[\s,;]+/).filter(Boolean),chain=Promise.resolve();
    if(pieces.length&&!LV.online())return Promise.reject(new Error(T("a DOI or an ISBN is looked up on the internet, and Clavis is offline or set to stay offline","un DOI ou un ISBN se cherche sur internet, et Clavis est hors ligne ou réglé pour le rester","yon DOI oswa yon ISBN chèche sou entènèt, e Clavis san entènèt oswa li regle pou l rete konsa")));
    pieces.forEach(function(piece){chain=chain.then(function(){
      if(C.cleanDOI(piece))return C.lookupDOI(piece).then(function(c){found.push(c);});
      if(/^(97[89])?\d{9}[\dXx]$/.test(piece.replace(/-/g,"")))return C.lookupISBN(piece).then(function(c){found.push(c);});});});
    return chain.then(function(){return Object.assign({found:found.length},libMerge(found));});},
  exportText:function(kind){var C=window.FONTES,items=libRead().map(C.toCSL);return kind==="bib"?C.toBibTeX(items):kind==="ris"?C.toRIS(items):JSON.stringify(items,null,1);}};
F.open=function(){if(room){try{frame.focus();}catch(e){}return;}UI.closeSheet&&UI.closeSheet();
  var veil=h("div.veil.fontes-veil",{on:{click:function(){F.close();}}});
  frame=h("iframe.fontes-frame",{title:"Fontes",sandbox:"allow-scripts allow-same-origin allow-downloads allow-modals allow-popups allow-forms"});
  frame.addEventListener("load",frameReady);
  room=h("section.fontes-room",{role:"dialog","aria-modal":"true","aria-labelledby":"fontes-title"},[
    h("header.fontes-head",null,[h("h2.eyebrow#fontes-title",{text:T("Fontes · the well of sources","Fontes · le puits des sources","Fontes · pi sous yo")}),
      h("span.fontes-n#fontes-n"),UI.key("✕",function(){F.close();},"small ghost",{"aria-label":T("Close Fontes","Fermer Fontes","Fèmen Fontes"),title:T("Close Fontes","Fermer Fontes","Fèmen Fontes")})]),
    h("div.fontes-body",null,[frame,h("p.muted#fontes-oops")])]);
  room.__veil=veil;document.body.appendChild(veil);document.body.appendChild(room);document.documentElement.classList.add("fontes-open");
  room.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();F.close();}});
  fill();setTimeout(function(){try{frame.focus();}catch(e){}},60);};
F.close=function(){if(!room)return;room.__veil.remove();room.remove();room=null;frame=null;document.documentElement.classList.remove("fontes-open");
  var b=$("bar-fontes");if(b)try{b.focus({preventScroll:true});}catch(e){}};
F.isOpen=function(){return !!room;};
LV.on("dress",function(){setTimeout(paint,30);});
LV.on("settings",function(k){if(k==="lang"&&room)fill();else if(room)setTimeout(paint,30);});

/* ---------- the well itself: Clavis's works become Fontes's sources ---------- */
function list(){try{var a=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(a)?a:[];}catch(e){return [];}}
F.list=list;
F.count=function(){var n=list().length,c=$("fontes-n");if(c)c.textContent=n?LV.plural(n,"source","sources","source","sources"):"";return n;};
var TYPE={article:"article",review:"article",editorial:"article",letter:"article",comment:"article",erratum:"article",preprint:"article","book-chapter":"chapter",book:"book",monograph:"book",
  dissertation:"thesis",thesis:"thesis","proceedings-article":"conference"};
function names(x){var a=(x.authors||[]).map(function(p){if(p.family)return p.family+(p.given?", "+p.given:"");var n=String(p.name||"").trim(),parts=n.split(/\s+/);
    if(parts.length<2)return n;var fam=parts.pop();return fam+", "+parts.join(" ");});
  if(!a.length&&x.book&&x.book.authors)a=x.book.authors.map(function(n){var parts=String(n).trim().split(/\s+/);if(parts.length<2)return n;var fam=parts.pop();return fam+", "+parts.join(" ");});
  return a.join("; ");}
F.toSource=function(x){var type=TYPE[x.type]||(x.kind==="book"?"book":x.kind==="paper"?"article":"website");
  var y=String(x.year||(x.book&&x.book.year)||(x.date||"").slice(0,4)||"");
  var url=x.doi?"https://doi.org/"+x.doi:(x.url||"");
  var s={type:type,author:names(x),title:String(x.title||"").trim(),container:type==="website"?(LV.host?LV.host(x.url||""):""):String(x.venue||""),editor:"",city:"",
    publisher:String(x.publisher||(x.book&&x.book.publisher)||""),volume:String(x.volume||""),issue:String(x.issue||""),year:y,pages:String(x.pages||""),url:url,
    accessed:type==="website"?new Date().toISOString().slice(0,10):"",tags:"clavis",notes:""};
  return s;};
/* build 110: the Fontes key in the bar is one of Clavis's own keys, with Fontes's own symbol (the fountain the family's Fontes button
   carries, in Fontes's teal) before its name. Her words (22 November 2026): first "I want the Fontes button to be given its proper symbols
   and design instead of the generic one", then, of the family's ivory jewel in Clavis's bar, "keep the generic design of the Fontes
   buttons so the button don't look foreign and weird on the top bar but still add the Fontes app symbol so that it still signals the
   Fontes app and looks like a nice merge of the two looks". */
F.SYMBOL='<svg class="fontes-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 19h14"/><path d="M8.2 19c0-2.9 1.5-4.9 3.8-6.2 2.3 1.3 3.8 3.3 3.8 6.2"/><path d="M12 12.8V5"/><path d="M9.5 7.5C10.1 6.4 11 5.5 12 5c1 .5 1.9 1.4 2.5 2.5"/></svg>';
F.key=function(cls,attrs){var b=UI.key("Fontes",function(){F.open();},"small fontes-key"+(cls?" "+cls:""),Object.assign({title:T("Fontes: the well of sources","Fontes : le puits des sources","Fontes: pi sous yo")},attrs||{}));
  var ic=document.createElement("span");ic.className="fontes-mark";ic.innerHTML=F.SYMBOL;b.insertBefore(ic,b.firstChild);return b;};
function same(a,b){var k=function(s){return LV.fold(String(s.title||"")).replace(/[^a-z0-9]/g,"")+"|"+String(s.year||"");};return k(a)===k(b);}
F.add=function(works){works=Array.isArray(works)?works:[works];var a=list(),added=0,had=0;
  works.forEach(function(x){var s=F.toSource(x);if(!s.title)return;if(a.some(function(o){return same(o,s);})){had++;return;}a.push(s);added++;});
  try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){LV.toast(T("This device would not keep it (its storage may be full).","Cet appareil n’a pas pu le garder (son stockage est peut-être plein)."));return 0;}
  try{window.dispatchEvent(new StorageEvent("storage",{key:KEY}));}catch(e){}
  if(frame){try{var w=frame.contentWindow;w.dispatchEvent(new w.StorageEvent("storage",{key:KEY}));}catch(e){}}
  F.count();
  LV.toast(added?(added===1?T("Added to Fontes, the well of sources.","Ajoutée à Fontes, le puits des sources.","Ajoute nan Fontes, pi sous yo."):T(added+" sources added to Fontes.",added+" sources ajoutées à Fontes.",added+" sous ajoute nan Fontes.",LV.w("{0} sources added to Fontes.",added))):
    T("Fontes already holds it.","Fontes l’a déjà.","Fontes gen li deja."));
  return added;};
})();
