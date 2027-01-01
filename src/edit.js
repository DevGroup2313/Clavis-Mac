/* CLAVIS · THE EDIT MENU OF THE RIGHT PRESS, as Carpe Diem, Ingenium, Lakay and the rest of the Offline Project have it.
   On any field (the search box, a filter, a sticky note, the thoughts panel, Fontes): Undo, Redo, Cut, Copy, Paste,
   Paste as plain text, Select all, Copy the whole field and Clear the field. On chosen text anywhere else: Copy and
   Select all. Nowhere else: a right press on the plain page opens nothing of Clavis's own. On a tablet or a phone, a
   long press on a field opens the same menu. Arrow keys move through it and Escape closes it.
   Copy and Paste reach the device's own clipboard through the app's shell (the Mac and Windows apps through Python, the
   Fire tablet through Android, the iPhone and iPad through iOS), so words move freely between Clavis and every other
   program, both ways; in a browser, the browser's clipboard is used, and where a browser keeps it private the menu says
   which keys paste instead. Nothing read from the clipboard is kept or sent anywhere.
   The module is self-contained (it draws its own look) so that Clavis can lay it into any window of its own, such as
   the Fontes frame, and the menu there is the same menu. */
(function(){
"use strict";
var HOST=window;
function words(){var L=HOST.LV;return function(en,fr,ht,w){try{return L&&L.T?L.T(en,fr,ht,w):en;}catch(e){return en;}};}
function night(){try{return !!(HOST.LV&&HOST.LV.night&&HOST.LV.night());}catch(e){return false;}}
/* build 139, her words (28 November 2026): "Clavis' sticky notes right click copy/paste panel still have the old tan look on both Day and
   Night mode, I want you to change and adjust their colours to match the colour palette of the rest of the app." The menu reads Clavis's
   own colours (the paper, the ink, the plum hairlines and shadows of the Wisteria day, its wisteria tint under the pointer; the plum
   paper, lilac ink and lilac light of the Aubergine night; the champagne thread for its rules), so it wears whichever colour is chosen in
   Display. Each colour falls back to the Wisteria day's or the Aubergine night's, for a window that does not carry Clavis's colours. */
var CSS='#cd-em-menu{position:fixed;z-index:2147482800;min-width:220px;max-width:300px;padding:8px;box-sizing:border-box;border-radius:16px;'
 +'background:linear-gradient(180deg,var(--paper,#ffffff) 0%,var(--paper-3,#fbf6f7) 100%);border:1px solid var(--hair-2,rgba(74,44,62,.15));color:var(--ink,#221c22);'
 +'box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 2px 0 rgba(var(--fam,74,44,62),.07),0 8px 20px rgba(var(--fam,74,44,62),.13),0 22px 44px rgba(var(--fam,74,44,62),.13);'
 +'font-family:"Clavis Cormorant","Cormorant Garamond",Georgia,serif;transform-origin:top left;animation:cdEmOpen .14s cubic-bezier(.34,1.3,.64,1) both;'
 +'-webkit-user-select:none;user-select:none}'
 +'@keyframes cdEmOpen{from{opacity:0;transform:scale(.88) translateY(-6px)}to{opacity:1;transform:scale(1) translateY(0)}}'
 +'#cd-em-menu .cd-em-row{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:34px;padding:6px 12px;border:0;border-radius:10px;'
 +'background:transparent;color:inherit;font:500 15px/1.2 "Clavis Cormorant","Cormorant Garamond",Georgia,serif;cursor:pointer;text-align:left;outline:none;'
 +'transition:transform .1s cubic-bezier(.34,1.3,.64,1),background .12s ease,box-shadow .12s ease}'
 +'#cd-em-menu .cd-em-hint{margin-left:auto;padding-left:14px;font:11px ui-monospace,"SF Mono",Menlo,Consolas,monospace;color:var(--ink-3,#645a66);opacity:.85}'
 +'#cd-em-menu .cd-em-row:hover,#cd-em-menu .cd-em-row:focus-visible{background:linear-gradient(180deg,color-mix(in srgb,var(--t1,#f5ecf6) 55%,#ffffff),var(--t1,#f5ecf6));'
 +'color:var(--t-ink,#61386a);transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 1px 1px rgba(var(--fam,74,44,62),.08),0 4px 10px rgba(var(--fam,74,44,62),.10)}'
 +'#cd-em-menu .cd-em-row:hover .cd-em-hint,#cd-em-menu .cd-em-row:focus-visible .cd-em-hint{color:var(--t-ink,#61386a)}'
 +'#cd-em-menu .cd-em-row:active{transform:translateY(0);background:var(--t2,#e8d6ea);box-shadow:inset 0 1px 3px rgba(var(--fam,74,44,62),.2)}'
 +'#cd-em-menu .cd-em-row[aria-disabled="true"]{opacity:.4;cursor:default;transform:none;box-shadow:none;background:transparent}'
 +'#cd-em-menu .cd-em-danger span:first-child{color:#6e2c62}'
 +'#cd-em-menu .cd-em-sep{height:1px;margin:5px 10px;background:linear-gradient(90deg,transparent,var(--sep,rgba(190,156,92,.4)),transparent)}'
 +'#cd-em-menu .cd-em-note{font:italic 13px/1.4 "Clavis Cormorant",Georgia,serif;color:var(--ink-2,#4a4049);padding:0 12px;max-width:260px}'
 +'#cd-em-menu .cd-em-note:not(:empty){padding:6px 12px 2px}'
 +'#cd-em-menu[data-night="1"]{background:linear-gradient(180deg,var(--paper-3,#291f30) 0%,var(--paper,#1d1622) 100%);border-color:var(--hair-2,rgba(220,200,232,.2));color:var(--ink,#f1ebf2);'
 +'box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 2px 4px rgba(0,0,0,.4),0 10px 24px rgba(0,0,0,.45),0 28px 52px rgba(0,0,0,.32)}'
 +'#cd-em-menu[data-night="1"] .cd-em-hint{color:var(--ink-3,#b2a3b8)}'
 +'#cd-em-menu[data-night="1"] .cd-em-row:hover,#cd-em-menu[data-night="1"] .cd-em-row:focus-visible{background:linear-gradient(180deg,rgba(212,189,226,.15),rgba(212,189,226,.07));'
 +'color:var(--accent-hi,#e4d2ee);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 1px 1px rgba(0,0,0,.4),0 4px 10px rgba(0,0,0,.3)}'
 +'#cd-em-menu[data-night="1"] .cd-em-row:hover .cd-em-hint,#cd-em-menu[data-night="1"] .cd-em-row:focus-visible .cd-em-hint{color:var(--accent-hi,#e4d2ee)}'
 +'#cd-em-menu[data-night="1"] .cd-em-row:active{background:rgba(212,189,226,.22);box-shadow:inset 0 1px 3px rgba(0,0,0,.55)}'
 +'#cd-em-menu[data-night="1"] .cd-em-danger span:first-child{color:#eab8de}'
 +'#cd-em-menu[data-night="1"] .cd-em-sep{background:linear-gradient(90deg,transparent,var(--sep,rgba(226,205,160,.36)),transparent)}'
 +'#cd-em-menu[data-night="1"] .cd-em-note{color:var(--ink-2,#d8cadc)}'
 +'@media (prefers-reduced-motion:reduce){#cd-em-menu{animation:none}#cd-em-menu .cd-em-row{transition:none}}'
 +'html[data-motion="still"] #cd-em-menu{animation:none}';

/* ---------- the device's clipboard: the app's shell first, then the browser ---------- */
var CB={};
function api(){try{var a=HOST.pywebview&&HOST.pywebview.api;return a||null;}catch(e){return null;}}
function droid(){try{return HOST.CarpeNative||null;}catch(e){return null;}}
function ios(){try{var hs=HOST.webkit&&HOST.webkit.messageHandlers;return hs&&hs.shellClipboard||null;}catch(e){return null;}}
function norm(r){try{if(typeof r==="string")r=JSON.parse(r);}catch(e){r={text:String(r||"")};}r=r||{};if(r.ok===false)throw new Error(r.error||"no clipboard");return {text:String(r.text||""),html:String(r.html||"")};}
CB.read=function(nav){
  var a=api();if(a&&typeof a.read_clipboard==="function")return Promise.resolve(a.read_clipboard()).then(norm);
  var d=droid();if(d&&typeof d.clipboardRead==="function"){try{return Promise.resolve(norm(d.clipboardRead()));}catch(e){}}
  var i=ios();if(i)return i.postMessage({op:"read"}).then(norm);
  nav=nav||HOST.navigator;
  if(nav.clipboard&&nav.clipboard.read)return nav.clipboard.read().then(function(items){var html=null,text=null,jobs=[];
    for(var k=0;k<items.length;k++){var it=items[k],ty=it.types||[];
      if(html===null&&ty.indexOf("text/html")>=0){html="";jobs.push(it.getType("text/html").then(function(b){return b.text();}).then(function(v){html=v;}));}
      if(text===null&&ty.indexOf("text/plain")>=0){text="";jobs.push(it.getType("text/plain").then(function(b){return b.text();}).then(function(v){text=v;}));}}
    return Promise.all(jobs).then(function(){return {html:html||"",text:text||""};});},function(){return nav.clipboard.readText().then(function(t){return {html:"",text:t||""};});});
  if(nav.clipboard&&nav.clipboard.readText)return nav.clipboard.readText().then(function(t){return {html:"",text:t||""};});
  return Promise.reject(new Error("no clipboard"));};
CB.write=function(text,D){text=text==null?"":String(text);
  var a=api();if(a&&typeof a.write_clipboard==="function")return Promise.resolve(a.write_clipboard(text)).then(function(r){if(r&&r.ok===false)return legacy(text,D);return true;},function(){return legacy(text,D);});
  var d=droid();if(d&&typeof d.clipboardWrite==="function"){try{if(d.clipboardWrite(text))return Promise.resolve(true);}catch(e){}}
  var i=ios();if(i)return i.postMessage({op:"write",text:text,html:""}).then(function(){return true;},function(){return legacy(text,D);});
  if(legacy(text,D))return Promise.resolve(true);
  if(HOST.navigator.clipboard&&HOST.navigator.clipboard.writeText)return HOST.navigator.clipboard.writeText(text).then(function(){return true;});
  return Promise.resolve(false);};
/* the browser's own copy needs a field of its own for a moment; the focus and the selection go straight back */
function legacy(text,D){D=D||document;var W=D.defaultView||window,act=D.activeElement,sel=W.getSelection(),ranges=[],span=null,ok=false;
  try{for(var i=0;i<sel.rangeCount;i++)ranges.push(sel.getRangeAt(i).cloneRange());}catch(e){}
  try{if(act&&(act.tagName==="INPUT"||act.tagName==="TEXTAREA"))span=[act.selectionStart,act.selectionEnd];}catch(e){}
  try{var ta=D.createElement("textarea");ta.value=text;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;left:-9999px;top:0;opacity:0";
    D.body.appendChild(ta);ta.select();ok=D.execCommand("copy");ta.remove();}catch(e){ok=false;}
  try{if(act&&act!==D.body&&act.focus)act.focus({preventScroll:true});
    if(span&&typeof span[0]==="number")act.setSelectionRange(span[0],span[1]);else if(ranges.length){sel.removeAllRanges();ranges.forEach(function(r){sel.addRange(r);});}}catch(e){}
  return ok;}

/* what a rich field (a sticky note) takes from a paste: its words and its plain marks, nothing else */
var KEEP={B:1,STRONG:1,I:1,EM:1,U:1,S:1,STRIKE:1,DEL:1,P:1,BR:1,DIV:1,UL:1,OL:1,LI:1};
var DROP={SCRIPT:1,STYLE:1,META:1,LINK:1,TITLE:1,IFRAME:1,OBJECT:1,EMBED:1,SVG:1,IMG:1,VIDEO:1,AUDIO:1,CANVAS:1,FORM:1,INPUT:1,BUTTON:1,SELECT:1,TEXTAREA:1,TEMPLATE:1,NOSCRIPT:1,HEAD:1,MATH:1};
function clean(html){try{var doc=new DOMParser().parseFromString(String(html||""),"text/html");
  (function walk(n){var kids=Array.prototype.slice.call(n.childNodes);for(var i=0;i<kids.length;i++){var k=kids[i];
    if(k.nodeType===8){k.remove();continue;}if(k.nodeType!==1)continue;var tag=k.tagName.toUpperCase();
    if(DROP[tag]){k.remove();continue;}walk(k);
    if(!KEEP[tag]){while(k.firstChild)k.parentNode.insertBefore(k.firstChild,k);k.remove();continue;}
    for(var a=k.attributes.length-1;a>=0;a--)k.removeAttribute(k.attributes[a].name);}})(doc.body);
  return doc.body.innerHTML;}catch(e){return "";}}

var APPLE=/Mac|iPhone|iPad|iPod/.test(navigator.platform||"")||/Mac OS X|iPhone|iPad/.test(navigator.userAgent||"");
/* build 224: the keys as each language's keyboard names them */
function key(k,shift){if(APPLE)return (shift?"⇧":"")+"⌘"+k;var l="";try{l=HOST.LV&&HOST.LV.lang?HOST.LV.lang():"";}catch(e){}
  return (l==="de"?"Strg+":"Ctrl+")+(shift?({de:"Umschalt+",es:"Mayús+",it:"Maiusc+"}[l]||"Shift+"):"")+k;}

/* the menu, laid into one window (Clavis's own, or a frame of its own) */
function install(W){
  var D=W.document;if(!D||D.__cdEm)return;D.__cdEm=1;
  function style(){if(D.getElementById("cd-em-css"))return;var st=D.createElement("style");st.id="cd-em-css";st.textContent=CSS;(D.head||D.documentElement).appendChild(st);}
  function isField(n){return !!n&&n.nodeType===1&&(n.tagName==="TEXTAREA"||(n.tagName==="INPUT"&&!/^(checkbox|radio|button|submit|reset|file|range|color|hidden|image)$/i.test(n.type||"text"))||n.isContentEditable===true);}
  function fieldOf(n){while(n&&n!==D.body&&n!==D.documentElement){if(n.nodeType===1&&n.closest&&n.closest("[data-cd-native-menu]"))return null;
      if(isField(n)){if(n.isContentEditable===true)while(n.parentNode&&n.parentNode.nodeType===1&&n.parentNode.isContentEditable===true)n=n.parentNode;return n;}n=n.parentNode;}return null;}
  function plain(t){return t.tagName==="TEXTAREA"||t.tagName==="INPUT";}
  function hasSel(){try{var s=W.getSelection();return !!(s&&!s.isCollapsed&&String(s).length);}catch(e){return false;}}
  function selectionIn(t){if(plain(t)){try{var a=t.selectionStart,b=t.selectionEnd;return (typeof a==="number"&&b>a)?t.value.substring(a,b):"";}catch(e){return "";}}
    try{var sl=W.getSelection();if(sl&&sl.rangeCount&&t.contains(sl.anchorNode))return String(sl);}catch(e){}return "";}
  function fieldText(t){return plain(t)?(t.value||""):(t.innerText||"");}
  function tell(t){try{t.dispatchEvent(new W.Event("input",{bubbles:true}));t.dispatchEvent(new W.Event("change",{bubbles:true}));}catch(e){}}
  function insert(t,txt,html){if(!t||txt==null)return;txt=String(txt);
    if(plain(t)){t.focus();if(t.tagName==="INPUT")txt=txt.replace(/\r?\n/g," ");
      var a=typeof t.selectionStart==="number"?t.selectionStart:t.value.length,b=typeof t.selectionEnd==="number"?t.selectionEnd:a;
      if(t.maxLength>0)txt=txt.slice(0,Math.max(0,t.maxLength-(t.value.length-(b-a))));
      var ok=false;try{ok=D.execCommand("insertText",false,txt);}catch(e){ok=false;}
      if(!ok){try{t.setRangeText(txt,a,b,"end");}catch(e){t.value=t.value.slice(0,a)+txt+t.value.slice(b);}tell(t);}return;}
    t.focus();var done=false;
    if(html){var c=clean(html);if(c.replace(/<[^>]*>/g,"").trim()){try{done=D.execCommand("insertHTML",false,c);}catch(e){done=false;}}}
    if(!done){try{done=D.execCommand("insertText",false,txt);}catch(e){}}
    if(!done){try{var sl=W.getSelection();if(sl&&sl.rangeCount&&t.contains(sl.anchorNode)){var r=sl.getRangeAt(0);r.deleteContents();r.insertNode(D.createTextNode(txt));r.collapse(false);sl.removeAllRanges();sl.addRange(r);done=true;}}catch(e){}}
    if(done)tell(t);}

  var menu=null,target=null,saved=null,swallow=0,lastCtx=0;
  function close(){if(menu&&menu.parentNode)menu.parentNode.removeChild(menu);menu=null;}
  W.__cdEmClose=close;
  function closeOthers(){try{var top=HOST,fs=[top].concat(Array.prototype.slice.call(top.frames||[]));fs.forEach(function(f){try{if(f!==W&&typeof f.__cdEmClose==="function")f.__cdEmClose();}catch(e){}});}catch(e){}}
  function note(text){var n=menu&&menu.querySelector(".cd-em-note");if(n){n.textContent=text;setTimeout(function(){if(n.textContent===text)n.textContent="";},3600);}}
  function place(x,y){var w=menu.offsetWidth,hh=menu.offsetHeight,vw=W.innerWidth,vh=W.innerHeight;
    menu.style.left=Math.max(6,Math.min(x,vw-w-10))+"px";menu.style.top=Math.max(6,Math.min(y,vh-hh-10))+"px";
    menu.style.transformOrigin=(x>vw-w-10?"right":"left")+" "+(y>vh-hh-10?"bottom":"top");}
  function build(rows){close();closeOthers();style();var T=words();
    menu=D.createElement("div");menu.id="cd-em-menu";menu.setAttribute("role","menu");menu.setAttribute("aria-label",T("Edit","Édition","Edisyon"));
    menu.setAttribute("data-cd-native-menu","1");if(night())menu.setAttribute("data-night","1");
    rows.forEach(function(it){
      if(it.sep){var s=D.createElement("div");s.className="cd-em-sep";s.setAttribute("role","separator");menu.appendChild(s);return;}
      var b=D.createElement("button");b.type="button";b.className="cd-em-row"+(it.danger?" cd-em-danger":"");b.setAttribute("role","menuitem");
      var l=D.createElement("span");l.textContent=it.label;b.appendChild(l);
      if(it.hint){var k=D.createElement("span");k.className="cd-em-hint";k.textContent=it.hint;b.appendChild(k);}
      if(it.off){b.setAttribute("aria-disabled","true");b.tabIndex=-1;}
      b.addEventListener("mousedown",function(e){e.preventDefault();});
      b.addEventListener("click",function(e){e.stopPropagation();if(b.getAttribute("aria-disabled")==="true")return;try{it.act();}catch(x){}if(!it.keepOpen)close();});
      menu.appendChild(b);});
    var n=D.createElement("div");n.className="cd-em-note";n.setAttribute("role","status");menu.appendChild(n);
    D.body.appendChild(menu);}
  function paste(asPlain){var t0=target,rg=saved,T=words();
    CB.read(W.navigator).then(function(r){var text=r.text||(r.html?(new DOMParser().parseFromString(r.html,"text/html").body.textContent||""):"");
      if(!text){note(T("The clipboard is empty.","Le presse-papiers est vide.","Pa gen anyen nan klipbòd la."));return;}
      if(rg&&!plain(t0)){try{t0.focus();var sl=W.getSelection();sl.removeAllRanges();sl.addRange(rg);}catch(e){}}
      insert(t0,text,asPlain?"":r.html);close();},
    function(){note(T("This device keeps its clipboard private here. Press "+key("V")+" to paste.","Cet appareil garde son presse-papiers privé ici. Appuyez sur "+key("V")+" pour coller.","Aparèy sa a kenbe klipbòd li prive isit la. Peze "+key("V")+" pou kole.",HOST.LV&&HOST.LV.w?HOST.LV.w("This device keeps its clipboard private here. Press {0} to paste.",key("V")):null));});}
  function copy(text,cut){if(!text)return;var rg=null;copied(cut);
    if(cut&&target&&!plain(target)){try{var sl=W.getSelection();if(sl&&sl.rangeCount)rg=sl.getRangeAt(0).cloneRange();}catch(e){}}
    CB.write(text,D);
    if(cut&&target){if(plain(target)){var a=target.selectionStart,b=target.selectionEnd;if(b>a){target.focus();var ok=false;try{ok=D.execCommand("delete",false,null);}catch(e){}if(!ok){target.setRangeText("",a,b,"end");tell(target);}}}
      else{try{target.focus({preventScroll:true});if(rg){var s2=W.getSelection();s2.removeAllRanges();s2.addRange(rg);}D.execCommand("delete",false,null);tell(target);}catch(e){}}}}
  function openField(x,y,f){target=f;saved=null;var T=words();
    try{var sl=W.getSelection();if(sl&&sl.rangeCount&&f.contains(sl.anchorNode))saved=sl.getRangeAt(0).cloneRange();}catch(e){}
    var chosen=selectionIn(f),secret=f.type==="password",ro=!!(f.readOnly||f.disabled);
    build([
      {label:T("Undo","Annuler","Defèt"),hint:key("Z"),act:function(){f.focus();D.execCommand("undo",false,null);tell(f);},off:ro},
      {label:T("Redo","Rétablir","Refè"),hint:key("Z",true),act:function(){f.focus();D.execCommand("redo",false,null);tell(f);},off:ro},
      {sep:true},
      {label:T("Cut","Couper","Koupe"),hint:key("X"),act:function(){copy(selectionIn(f),true);},off:!chosen||secret||ro},
      {label:T("Copy","Copier","Kopye"),hint:key("C"),act:function(){copy(selectionIn(f));},off:!chosen||secret},
      {label:T("Paste","Coller","Kole"),hint:key("V"),act:function(){paste(false);},keepOpen:true,off:ro},
      {label:T("Paste as plain text","Coller en texte simple","Kole kòm tèks senp"),hint:key("V",true),act:function(){paste(true);},keepOpen:true,off:ro},
      {sep:true},
      {label:T("Select all","Tout sélectionner","Chwazi tout"),hint:key("A"),act:function(){f.focus();if(plain(f)&&f.select)f.select();else{var r=D.createRange();r.selectNodeContents(f);var s2=W.getSelection();s2.removeAllRanges();s2.addRange(r);}}},
      {label:T("Copy the whole field","Copier tout le champ","Kopye tout jaden an"),act:function(){copy(fieldText(f));},off:secret||!fieldText(f)},
      {label:T("Clear the field","Vider le champ","Efase jaden an"),act:function(){f.focus();if(plain(f)){var ok=false;try{f.select();ok=D.execCommand("delete",false,null);}catch(e){}if(!ok){f.value="";tell(f);}}else{var r=D.createRange();r.selectNodeContents(f);var s3=W.getSelection();s3.removeAllRanges();s3.addRange(r);try{D.execCommand("delete",false,null);}catch(e){f.innerText="";}tell(f);}},danger:true,off:ro||!fieldText(f)}]);
    place(x,y);}
  function openSel(x,y){target=null;var T=words();
    build([
      {label:T("Copy","Copier","Kopye"),hint:key("C"),act:function(){copy(String(W.getSelection()||""));}},
      {label:T("Select all","Tout sélectionner","Chwazi tout"),hint:key("A"),act:function(){try{var root=D.querySelector("main")||D.body,r=D.createRange();r.selectNodeContents(root);var s2=W.getSelection();s2.removeAllRanges();s2.addRange(r);}catch(e){}}}]);
    place(x,y);}
  function answer(x,y,el){var f=fieldOf(el);if(f){openField(x,y,f);return true;}if(hasSel()){openSel(x,y);return true;}return false;}

  /* the right press: the menu where there is something to edit or copy, and nothing anywhere else */
  /* build 173: the little notice when words are copied, as Ingenium and Phaistos give it (her words, 3 December 2026: "I also want the little
     'Saved' notifications that I get when I copy a selection inside of Ingenium and Phaistos to be added to Clavis as well ... and be made
     standard"): from the right press's Copy and Cut, and from the keyboard's own copy (never twice for one copy) */
  var lastCopied=0;
  function copied(cut){var now=Date.now();if(now-lastCopied<700)return;lastCopied=now;try{var T=words(),L=HOST.LV;if(L&&L.toast)L.toast(cut?T("Cut","Coupé","Koupe",L.w?L.w("Cut, done"):null):T("Copied","Copié","Kopye"));}catch(e){}}
  D.addEventListener("copy",function(){var s="";try{s=String(W.getSelection()||"");}catch(e){}var a=D.activeElement;
    try{if(!s&&a&&(a.tagName==="TEXTAREA"||a.tagName==="INPUT")&&typeof a.selectionStart==="number")s=a.value.substring(a.selectionStart,a.selectionEnd);}catch(e){}
    if(s&&s.trim())copied(false);},true);
  D.addEventListener("cut",function(){copied(true);},true);
  D.addEventListener("contextmenu",function(e){
    if(menu&&menu.contains(e.target)){e.preventDefault();return;}
    if(Date.now()<swallow){e.preventDefault();e.stopPropagation();return;}
    if(answer(e.clientX,e.clientY,e.target)){e.preventDefault();e.stopPropagation();lastCtx=Date.now();}else close();},true);
  /* a web view that keeps the right press to itself still sends the press: the menu answers it there */
  function secondary(e){return e.button===2||(e.button===0&&e.ctrlKey&&APPLE);}
  D.addEventListener("mousedown",function(e){if(!secondary(e)||Date.now()<swallow)return;var f=fieldOf(e.target);if(!f&&!hasSel())return;
    setTimeout(function(){if(menu||Date.now()-lastCtx<400)return;if(answer(e.clientX,e.clientY,e.target))swallow=Date.now()+450;},120);},true);
  D.addEventListener("pointerdown",function(e){if(e.button===2||(e.button===0&&e.ctrlKey))return;if(menu&&!menu.contains(e.target))close();},true);
  D.addEventListener("keydown",function(e){if(!menu)return;
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();if(target)try{target.focus({preventScroll:true});}catch(x){}return;}
    var items=Array.prototype.filter.call(menu.querySelectorAll(".cd-em-row"),function(b){return b.getAttribute("aria-disabled")!=="true";}),i=items.indexOf(D.activeElement);
    if(e.key==="ArrowDown"){e.preventDefault();(items[i+1]||items[0]).focus();}
    else if(e.key==="ArrowUp"){e.preventDefault();(items[i-1]||items[items.length-1]).focus();}
    else if(e.key==="Tab"){e.preventDefault();close();}},true);
  W.addEventListener("scroll",function(e){if(menu&&!menu.contains(e.target))close();},true);
  W.addEventListener("blur",function(){setTimeout(function(){if(menu&&!(D.activeElement&&menu.contains(D.activeElement)))close();},0);});
  W.addEventListener("resize",close);
  /* a long press on a field, on a tablet or a phone, opens the same menu */
  var lp=null,lx=0,ly=0;
  D.addEventListener("touchstart",function(e){if(e.touches.length!==1)return;var tt=e.touches[0],f=fieldOf(e.target);if(!f)return;
    lx=tt.clientX;ly=tt.clientY;clearTimeout(lp);lp=setTimeout(function(){lp=null;openField(lx,ly,f);swallow=Date.now()+700;},560);},{passive:true,capture:true});
  ["touchend","touchcancel"].forEach(function(ev){D.addEventListener(ev,function(){clearTimeout(lp);lp=null;},{passive:true,capture:true});});
  D.addEventListener("touchmove",function(e){var tt=e.touches[0];if(tt&&Math.abs(tt.clientX-lx)+Math.abs(tt.clientY-ly)>12){clearTimeout(lp);lp=null;}},{passive:true,capture:true});
  W.__cdEmShow=function(x,y,el){return answer(x,y,el||D.body);};
}
install(window);
var LV=window.LV;if(LV){LV.clip=CB;LV.editMenu=install;}
})();
