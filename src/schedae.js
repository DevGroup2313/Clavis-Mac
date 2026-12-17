/* CLAVIS · SCHEDAE, Carpe Diem's sticky notes, behind the 🗒️ key at the foot of the side column.
   A note floats over every page of Clavis until it is unpinned. It takes bold, italic, underline, strikethrough, a
   bulleted list and pictures; it moves by its top, grows from any edge or its corner, folds to its head, and changes
   its paper: Carpe Diem's six, each with its own night paper (Foolscap, Primrose, Inkwell, Claret, Laurel, Vespers).
   The notes list finds, pins, unpins and deletes them; Carpe Diem's "To Tabula" becomes "To your library", which keeps
   the note's words in Clavis's library (searchable with no connection), and a note's words can be copied anywhere.
   The look is Carpe Diem's, measured: a matte paper face with no gloss, the floating window's four casts beneath it, a
   whisper of tilt, a lift under the hand, a note that is born with a little spring and torn away when deleted.
   A note's words and marks are kept as a small model of allowed marks, never as markup (Lakay's way), so a note can
   never carry a script, a link or a picture from outside. The notes live on this device only (clavis_schedae). */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,$=LV.$,UI=LV.ui;
var S=LV.schedae={},KEY="clavis_schedae";
/* build 112: Clavis's own six papers (her words, 26 November 2026: "I want Clavis to have its own customised names and colour shades if
   possible just like all of my other apps have their own"), named from the scriptorium and the library, in Clavis's ivory, gold and pastel
   colours, with no green and no red; each has its own night paper. The stored ids stay, so a note already written keeps its paper. */
/* build 137 had put back her papers as they were (build 134), at her word (28 November 2026): "the new colour swatches for the sticky
   notes are freaking ugly and do not fit the app"; build 138 gives them the papers she then chose from the previews, below. */
/* build 138, her papers (28 November 2026): "I choose Option B - Wisteria garden but I want the blue colour from option A to also be
   added and I want the champagne night mode look to be adjusted so it doesn't look like this ugly mustard colour". The blue notes
   (sky) keep their place as Bluebell; Hydrangea is the seventh. */
var PAPERS=[
  {id:"ivory",name:["Pearl","Perle","Pèl"],day:["pearl white","blanc perle","blan pèl"],night:["smoky plum","prune fumée","prin fimen"]},
  {id:"gold",name:["Champagne","Champagne","Chanpay"],day:["pale champagne","champagne pâle","chanpay pal"],night:["champagne taupe","champagne taupe","chanpay tòp"]},
  {id:"sky",name:["Bluebell","Jacinthe","Jasent"],day:["soft blue","bleu doux","ble dous"],night:["midnight blue","bleu de minuit","ble minui"]},
  {id:"hydrangea",name:["Hydrangea","Hortensia","Ortansya"],day:["periwinkle","pervenche","pèvank"],night:["deep periwinkle","pervenche profonde","pèvank fon"]},
  {id:"rose",name:["Orchid","Orchidée","Òkide"],day:["orchid pink","rose orchidée","woz òkide"],night:["dark orchid","orchidée sombre","òkide fonse"]},
  {id:"sage",name:["Lilac grey","Gris lilas","Gri lila"],day:["lilac grey","gris lilas","gri lila"],night:["slate lilac","lilas ardoise","lila adwaz"]},
  {id:"violet",name:["Wisteria","Glycine","Glisin"],day:["wisteria","glycine","glisin"],night:["deep wisteria","glycine profonde","glisin fon"]},
  /* build 200: four plain papers, her words (14 December 2026): "I want you to add a white, light grey, dark grey, and black colour shades
     to the sticky notes colour shades on all of my apps's Schedae panel ... I want those colour shades shown on both Day and Night mode
     inside of my apps". Build 201, her words (17 December 2026): "please only show the dark colour shades of the sticky notes on Night
     mode and keep the light ones on Day mode". So by night each turns to its own dark twin, as the papers above do, and its night shade
     is named for it: White a moonstone grey, Light grey a pewter grey, Dark grey a graphite; Black stays black (clavis.css, build 201). */
  {id:"white",name:["White","Blanc","Blan"],day:["paper white","blanc papier","blan papye"],night:["moonstone grey","gris pierre de lune","gri wòch lalin"]},
  {id:"lightgrey",name:["Light grey","Gris clair","Gri klè"],day:["silver grey","gris argent","gri ajan"],night:["pewter grey","gris étain","gri plon"]},
  {id:"darkgrey",name:["Dark grey","Gris foncé","Gri fonse"],day:["charcoal grey","gris anthracite","gri chabon"],night:["graphite","graphite","grafit"]},
  {id:"black",name:["Black","Noir","Nwa"],day:["ink black","noir d’encre","nwa lank"],night:["ink black","noir d’encre","nwa lank"]}];
function paper(id){for(var i=0;i<PAPERS.length;i++)if(PAPERS[i].id===id)return PAPERS[i];return PAPERS[0];}
function tr(a){return T(a[0],a[1],a[2]);}
function paperLabel(p){return tr(p.name)+" ("+(LV.night()?tr(p.night):tr(p.day))+")";}
function still(){return LV.S.motion==="still"||!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);}
var list=(function(){try{var a=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(a)?a:[];}catch(e){return [];}})();
var saveWait=0;
function save(now){clearTimeout(saveWait);var go=function(){try{localStorage.setItem(KEY,JSON.stringify(list));}catch(e){LV.toast(T("This device would not keep the note (its storage may be full).","Cet appareil n’a pas pu garder la note (son stockage est peut-être plein).","Aparèy sa a pa t ka kenbe nòt la (espas li ka plen)."));}};
  if(now)go();else saveWait=setTimeout(go,250);}
window.addEventListener("pagehide",function(){save(true);});
function byId(id){for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];return null;}
function uid(){return "sn-"+Date.now()+"-"+Math.floor(Math.random()*1e6);}
S.list=function(){return list;};

/* ---------- the words of a note: a small model of allowed marks ----------
   A string is text; ["br"] a line break; ["img","data:image/..."] a picture kept in the note itself; [mark,[...]] a
   mark around its contents, where the mark is one of b, i, u, s, ul, ol, li, div. Anything else that arrives in a note
   (a paste from elsewhere, say) keeps its words and loses its markup. */
var KEEPM={B:"b",STRONG:"b",I:"i",EM:"i",U:"u",INS:"u",S:"s",STRIKE:"s",DEL:"s",UL:"ul",OL:"ol",LI:"li",DIV:"div",P:"div",H1:"div",H2:"div",H3:"div",H4:"div",H5:"div",H6:"div",BLOCKQUOTE:"div",PRE:"div",SECTION:"div",ARTICLE:"div"};
var SKIP={SCRIPT:1,STYLE:1,TEMPLATE:1,IFRAME:1,OBJECT:1,EMBED:1,NOSCRIPT:1,SVG:1,MATH:1,LINK:1,META:1,HEAD:1,TITLE:1,INPUT:1,BUTTON:1,SELECT:1,TEXTAREA:1,VIDEO:1,AUDIO:1,CANVAS:1,PICTURE:1,SOURCE:1};
var MAKE={b:1,i:1,u:1,s:1,ul:1,ol:1,li:1,div:1};
var PIC=/^data:image\/(png|jpeg|gif|webp|bmp|avif);base64,[A-Za-z0-9+\/=]+$/;
function push(out,x){if(typeof x==="string"){if(!x)return;if(typeof out[out.length-1]==="string")out[out.length-1]+=x;else out.push(x);}else out.push(x);}
function toModel(node,depth){var out=[];if(depth>24){push(out,node.textContent||"");return out;}
  for(var c=node.firstChild;c;c=c.nextSibling){
    if(c.nodeType===3){push(out,c.nodeValue||"");continue;}if(c.nodeType!==1)continue;
    var tag=String(c.tagName).toUpperCase();if(SKIP[tag])continue;
    if(tag==="BR"){out.push(["br"]);continue;}
    if(tag==="IMG"){var src=c.getAttribute("src")||"";if(PIC.test(src))out.push(["img",src]);continue;}
    var kids=toModel(c,depth+1),k=KEEPM[tag];if(k){out.push([k,kids]);continue;}
    var st=c.style||{},fw=String(st.fontWeight||""),deco=String(st.textDecorationLine||st.textDecoration||""),wrap=kids;
    if(deco.indexOf("line-through")>=0)wrap=[["s",wrap]];if(deco.indexOf("underline")>=0)wrap=[["u",wrap]];
    if(st.fontStyle==="italic")wrap=[["i",wrap]];if(fw==="bold"||fw==="bolder"||parseInt(fw,10)>=600)wrap=[["b",wrap]];
    wrap.forEach(function(x){push(out,x);});}
  return out;}
function fromModel(model,into,depth){if(!Array.isArray(model)||depth>24)return into;
  model.forEach(function(x){if(typeof x==="string")into.appendChild(document.createTextNode(x));
    else if(Array.isArray(x)){if(x[0]==="br")into.appendChild(document.createElement("br"));
      else if(x[0]==="img"){if(typeof x[1]==="string"&&PIC.test(x[1])){var im=document.createElement("img");im.alt="";im.src=x[1];into.appendChild(im);}}
      else if(MAKE[x[0]])into.appendChild(fromModel(x[1],document.createElement(x[0]),depth+1));}});
  return into;}
function plain(model){var s="";(function walk(m,depth){if(!Array.isArray(m)||depth>24)return;m.forEach(function(x){
    if(typeof x==="string")s+=x;else if(Array.isArray(x)){if(x[0]==="br")s+="\n";else if(x[0]!=="img"){var block=x[0]==="div"||x[0]==="li";
      if(block&&s&&s.slice(-1)!=="\n")s+="\n";if(x[0]==="li")s+="• ";walk(x[1],depth+1);}}});})(model,0);
  return s.replace(/\n{3,}/g,"\n\n").trim();}
S.plain=plain;
function preview(n){var p=plain(n&&n.doc).replace(/\s+/g," ").trim();return p?p.slice(0,64):T("(empty note)","(note vide)","(nòt vid)");}

/* ---------- the notes ---------- */
var Z=10;
S.create=function(){var e=list.length%5;
  var n={id:uid(),doc:[],ts:Date.now(),pinned:true,color:PAPERS[0].id,x:90+e*20,y:100+e*20};
  list.unshift(n);save(true);render(n.id);
  var el=cardOf(n.id),body=el&&el.querySelector(".sn-body");
  if(body){try{body.focus({preventScroll:true});}catch(x){}setTimeout(function(){try{if(document.activeElement!==body)body.focus({preventScroll:true});}catch(x){}},40);}
  return n;};
function remove(id){for(var i=0;i<list.length;i++)if(list[i].id===id){list.splice(i,1);break;}save(true);render();if(panelOpen())openPanel();}
S.remove=function(id){var el=cardOf(id);if(el&&!still()){el.classList.add("cd-ripping");setTimeout(function(){remove(id);},430);}else remove(id);};
S.togglePin=function(id){var n=byId(id);if(!n)return;n.pinned=!n.pinned;save(true);render();if(panelOpen())openPanel();};
S.copy=function(id){var n=byId(id);if(!n)return Promise.resolve(false);var w=LV.clip?LV.clip.write(plain(n.doc)):Promise.reject(new Error("no clipboard"));
  return w.then(function(ok){if(ok===false)throw new Error("refused");LV.toast(T("The note’s words are copied.","Les mots de la note sont copiés.","Mo nòt la kopye."));return true;},
    function(){LV.toast(T("The note could not be copied. Select its words and press Ctrl+C (⌘C on a Mac).","La note n’a pas pu être copiée. Sélectionnez ses mots et appuyez sur Ctrl+C (⌘C sur un Mac).","Nòt la pa t ka kopye. Chwazi mo li yo epi peze Ctrl+C (⌘C sou yon Mac)."));return false;});};
/* Carpe Diem sends a note to Tabula; Clavis keeps it in the library, where it is found again with no connection */
/* build 135: as Ingenium's Send to Tabula: the note's words and marks (rebuilt from its own model, so nothing but allowed marks travels)
   arrive in Tabula on the Desk under a heading of their own */
S.toTabula=function(id){var n=byId(id);if(!n)return false;var box=document.createElement("div");fromModel(n.doc,box,0);
  var when="";try{when=new Date().toLocaleDateString(LV.loc());}catch(e){}
  var title=T("Sticky note","Note","Nòt")+(when?" · "+when:"");
  try{localStorage.setItem("tabula_incoming",JSON.stringify({title:title,html:"<h2>"+LV.esc(title)+"</h2>"+(box.innerHTML||"<p></p>")}));}catch(e){}
  if(LV.desk&&LV.desk.open){LV.desk.open("tabula");LV.toast(T("Sent to Tabula.","Envoyée à Tabula.","Voye bay Tabula."));return true;}
  return false;};
S.toLibrary=function(id){var n=byId(id);if(!n)return Promise.resolve(false);var words=plain(n.doc);
  if(!words){LV.toast(T("This note is empty: there is nothing to keep yet.","Cette note est vide : rien à garder pour l’instant.","Nòt sa a vid: poko gen anyen pou kenbe."));return Promise.resolve(false);}
  var title=words.split("\n")[0].replace(/^•\s*/,"").slice(0,80)||T("Sticky note","Note","Ti nòt");
  return LV.lib.put({id:"n:"+n.id,kind:"file",src:"file",title:title,url:"",text:words,file:{name:title+".txt",type:"txt",size:words.length,modified:Date.now()},shelf:T("Schedae","Schedae","Schedae"),note:""})
    .then(function(){LV.toast(T("Kept in your library, on the Schedae shelf.","Gardée dans votre bibliothèque, sur l’étagère Schedae.","Kenbe nan bibliyotèk ou, sou etajè Schedae a."));return true;},function(){return false;});};
function cardOf(id){if(!pins)return null;for(var c=pins.firstChild;c;c=c.nextSibling)if(c.getAttribute&&c.getAttribute("data-sn-id")===id)return c;return null;}

/* a picture, made small enough to keep in a note (as Carpe Diem does: at most 600 points a side, as a JPEG) */
function picture(file,done){if(!file||!/^image\//.test(file.type||""))return;var rd=new FileReader();
  rd.onload=function(){var img=new Image();img.onload=function(){var max=600,w=img.width,hh=img.height;
      if(w>max||hh>max){var k=Math.min(max/w,max/hh);w=Math.round(w*k);hh=Math.round(hh*k);}
      var cv=document.createElement("canvas");cv.width=w;cv.height=hh;var src;
      try{cv.getContext("2d").drawImage(img,0,0,w,hh);src=cv.toDataURL("image/jpeg",0.82);}catch(e){src=rd.result;}
      if(PIC.test(src))done(src);};img.src=rd.result;};
  rd.readAsDataURL(file);}

/* one note on the page */
/* build 148, her words (29 November 2026): "Also the sticky notes is still missing the autoscroll function from Ingenium that I asked for. I
   want full and complete parity with Ingenium for this." So a note writes as Ingenium's notes do (Ingenium's modules/r370.js, her words of
   24 November: "I want it to auto-scroll slightly and leave the page at half a page ... that way I can keep my sticky notes at my desired
   size on the page and continue writing"): when the line being written comes within about three lines of the foot of a note that keeps a
   size (one she has resized, or one whose words are already longer than it), the note scrolls gently so that line stands a little above
   the middle, with blank room below it; room is kept under the last line so the end of a note can rise that far. The note keeps its size;
   nothing moves while she reads or scrolls herself; a new note that still grows line by line grows as before; Still motion and reduced
   motion scroll at once, without the glide. Build 146's way (the line kept at the very foot, and a fade there) is gone. */
var ROOM_AT=0.42;
function calmNote(){try{if(LV.S.motion==="still")return true;return !!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);}catch(e){return false;}}
/* where the caret stands, on the screen: a collapsed range has no box at a line's end, so a marker is put in for a moment */
function caretRect(body){var s=window.getSelection&&window.getSelection();if(!s||!s.rangeCount)return null;var r=s.getRangeAt(0);if(!body.contains(r.endContainer))return null;
  var q=r.cloneRange();q.collapse(false);var rs=q.getClientRects();if(rs.length&&rs[rs.length-1].height>0)return rs[rs.length-1];
  var m=document.createElement("span");m.textContent="​";try{q.insertNode(m);var b=m.getBoundingClientRect();var p=m.parentNode;p.removeChild(m);try{p.normalize();}catch(e){}
    try{s.removeAllRanges();s.addRange(r);}catch(e){}return b.height>0?b:null;}catch(e){try{if(m.parentNode)m.parentNode.removeChild(m);}catch(_){}return null;}}
/* a note that keeps a size: resized by her (its height set), or its writing already longer than the note */
function sized(body){var c=body.closest(".sticky-note");return !!(c&&(c.style.height||body.scrollHeight>body.clientHeight+2));}
function lineH(body){var cs=getComputedStyle(body),lh=parseFloat(cs.lineHeight);if(!(lh>0))lh=(parseFloat(cs.fontSize)||15)*1.45;return lh;}
/* room under the last line, so its end can rise to the middle: the note's own height is kept */
function room(body){var want=Math.round(body.clientHeight*(1-ROOM_AT))-Math.round(lineH(body));if(want<0)want=0;
  if(body.__room!==want){body.__room=want;body.style.setProperty("padding-bottom",want+"px","important");}}
function follow(body){if(!body||!body.isConnected||document.activeElement!==body||!sized(body))return;var c=caretRect(body);if(!c)return;
  var br=body.getBoundingClientRect(),lh=lineH(body),foot=br.top+body.clientHeight;
  if(c.bottom<=foot-lh*3)return;   /* still more than three lines of room: nothing moves */
  room(body);var to=body.scrollTop+(c.top-br.top)-Math.round(body.clientHeight*ROOM_AT);if(to<=body.scrollTop+1)return;
  try{body.scrollTo({top:to,behavior:calmNote()?"auto":"smooth"});}catch(e){body.scrollTop=to;}}
var followT=0;function followSoon(body){if(followT)cancelAnimationFrame(followT);followT=requestAnimationFrame(function(){followT=0;try{follow(body);}catch(e){}});}
/* a note resized by her keeps the right room */
var roomRO=typeof ResizeObserver!=="undefined"?new ResizeObserver(function(es){es.forEach(function(x){var b=x.target;if(b.__room!=null)room(b);});}):null;
window.addEventListener("resize",LV.debounce(function(){LV.qsa(".sticky-note").forEach(function(c){if(c.__fit)c.__fit();});},150));
document.addEventListener("pointerup",function(){setTimeout(function(){LV.qsa(".sticky-note").forEach(function(c){if(c.__fit)c.__fit();});},30);},true);
/* ---------- build 167: a note's typeface and size ---------- */
var FONTS=[["note",["Note","Note","Nòt"],'Georgia,"Iowan Old Style","Times New Roman",serif'],["book",["Book","Livre","Liv"],'"Cormorant Garamond","Iowan Old Style",Georgia,serif'],
  ["sans",["Sans","Sans","San"],'-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif'],["mono",["Mono","Mono","Mono"],'ui-monospace,"SF Mono",Menlo,Consolas,monospace']];
var SIZES=[["s","S",12],["m","M",13],["l","L",15],["xl","XL",18],["xxl","XXL",22]],styleOpen=null;
function applyStyle(n,el){var b=el&&el.querySelector(".sn-body");if(!n||!b)return;
  var f=FONTS.filter(function(x){return x[0]===n.font;})[0],z=SIZES.filter(function(x){return x[0]===n.fsize;})[0];
  b.style.fontFamily=f?f[2]:"";b.style.fontSize=z?z[2]+"px":"";b.style.lineHeight=z?(z[2]>=18?"1.35":"1.45"):"";
  if(f&&f[0]==="book"&&!z)b.style.fontSize="15px";
  if(f)el.setAttribute("data-sn-font",f[0]);else el.removeAttribute("data-sn-font");
  if(z||(f&&f[0]==="book"))el.setAttribute("data-sn-fsize",z?z[0]:"l");else el.removeAttribute("data-sn-fsize");}
function closeStyle(){if(styleOpen){try{styleOpen.remove();}catch(e){}styleOpen=null;document.removeEventListener("pointerdown",styleAway,true);document.removeEventListener("keydown",styleEsc,true);}}
function styleAway(e){if(styleOpen&&!styleOpen.contains(e.target)&&!(e.target.closest&&e.target.closest(".sn-aa")))closeStyle();}
function styleEsc(e){if(e.key==="Escape"){e.stopPropagation();closeStyle();}}
function styleCard(n,el,at){closeStyle();var c=h("div.sn-style-card",{role:"dialog","aria-label":T("The note's typeface and size","La police et la taille de la note","Fòn ak gwosè nòt la")});
  function row(label,list,key,show,def){c.appendChild(h("div.sns-lab",{text:label}));var r=h("div.sns-row");
    list.forEach(function(o){var b=h("button",{type:"button","aria-pressed":(n[key]||def)===o[0]?"true":"false"},typeof o[1]==="string"?o[1]:tr(o[1]));show(b,o);
      b.addEventListener("mousedown",function(ev){ev.preventDefault();});
      b.addEventListener("click",function(){n[key]=o[0];save(true);applyStyle(n,el);LV.qsa("button",r).forEach(function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");});
      r.appendChild(b);});c.appendChild(r);}
  row(T("Typeface","Police","Fòn"),FONTS,"font",function(b,o){b.style.fontFamily=o[2];},"note");
  row(T("Size","Taille","Gwosè"),SIZES,"fsize",function(b,o){b.title=o[2]+" pt";},"m");
  document.body.appendChild(c);styleOpen=c;
  var w=c.offsetWidth,hh=c.offsetHeight,x=Math.max(8,Math.min(at.left,window.innerWidth-w-8)),y=at.top-hh-8;if(y<8)y=Math.min(window.innerHeight-hh-8,at.bottom+8);
  c.style.left=x+"px";c.style.top=y+"px";
  setTimeout(function(){document.addEventListener("pointerdown",styleAway,true);document.addEventListener("keydown",styleEsc,true);},0);}
S.style=styleCard;
function card(n,born){
  if(paper(n.color).id!==n.color)n.color=paper(n.color).id;
  var el=h("div.sticky-note",{"data-sn-id":n.id,"data-sn-col":n.color,role:"group","aria-label":T("Sticky note","Note","Ti nòt")});
  if(n.min)el.setAttribute("data-sn-min","1");
  var body=h("div.sn-body",{contenteditable:"true",role:"textbox","aria-multiline":"true","aria-label":T("Sticky note","Note","Ti nòt"),"data-ph":T("Write a note…","Écrire une note…","Ekri yon nòt…"),spellcheck:"true"});
  fromModel(n.doc,body,0);setTimeout(function(){applyStyle(n,el);},0);
  function keep(){n.doc=toModel(body,0);n.ts=Date.now();save();}
  body.addEventListener("input",keep);
  /* build 148: the note writes as Ingenium's do (follow, above): near its foot, the line being written rises a little above the middle */
  body.addEventListener("input",function(){followSoon(body);});
  body.addEventListener("keyup",function(e){if(e.key==="Enter"||e.key==="ArrowDown"||e.key==="PageDown"||e.key==="End")followSoon(body);});
  body.addEventListener("focus",function(){if(sized(body))room(body);});
  if(roomRO)try{roomRO.observe(body);}catch(e){}
  /* what arrives from elsewhere comes in as words (or as a picture), never as foreign markup */
  body.addEventListener("paste",function(e){var cd=e.clipboardData;if(!cd)return;e.preventDefault();
    var file=null;try{for(var i=0;i<cd.items.length;i++)if(cd.items[i].kind==="file"&&/^image\//.test(cd.items[i].type)){file=cd.items[i].getAsFile();break;}}catch(x){}
    if(file){picture(file,function(src){body.focus();try{document.execCommand("insertImage",false,src);}catch(x){}keep();});return;}
    var text=cd.getData("text/plain");if(!text)return;try{document.execCommand("insertText",false,text);}catch(x){}keep();});
  body.addEventListener("drop",function(e){var dt=e.dataTransfer;if(!dt)return;e.preventDefault();var file=dt.files&&dt.files[0];
    if(file){picture(file,function(src){body.focus();try{document.execCommand("insertImage",false,src);}catch(x){}keep();});return;}
    var text=dt.getData("text/plain");if(!text)return;body.focus();try{document.execCommand("insertText",false,text);}catch(x){}keep();});
  function iconKey(sym,title,fn){var b=h("button.sn-iconbtn",{type:"button",title:title,"aria-label":title},sym);b.addEventListener("click",function(e){e.stopPropagation();fn(b);});return b;}
  var grip=h("div.sn-grip",{title:T("Drag to move","Glisser pour déplacer","Trennen pou deplase")});
  var mac=/Mac|iPhone|iPad/.test(navigator.platform||"");
  el.appendChild(h("div.sn-head",null,[
    iconKey("+",T("New note","Nouvelle note","Nouvo nòt"),function(){S.create();}),grip,
    iconKey("↶",T("Undo","Annuler","Defèt")+(mac?" (⌘Z)":" (Ctrl+Z)"),function(){try{body.focus();document.execCommand("undo");}catch(x){}}),
    iconKey("↷",T("Redo","Rétablir","Refè")+(mac?" (⇧⌘Z)":" (Ctrl+Y)"),function(){try{body.focus();document.execCommand("redo");}catch(x){}}),
    iconKey("⋯",T("Menu","Menu","Meni"),function(b){openMenu(n,b);}),
    iconKey("✕",T("Close (unpin)","Fermer (détacher)","Fèmen (detache)"),function(){S.togglePin(n.id);})]));
  el.appendChild(body);
  /* the tools: bold, italic, underline, strikethrough, a list, a picture, and Save (which Carpe Diem shows first) */
  var tools=h("div.sn-tools");
  function tool(label,cmd,title,cls){var b=h("button.sn-tool"+(cls?"."+cls:""),{type:"button",title:title,"aria-label":title},label);
    b.addEventListener("mousedown",function(e){e.preventDefault();});
    b.addEventListener("click",function(e){e.preventDefault();body.focus();try{document.execCommand(cmd,false,null);}catch(x){}keep();});return b;}
  /* build 167 (as Ingenium 8.20 and 8.21, her words: "Please deepen and expand the feature so that it works properly inside of all of my apps
     and their sticky notes"): an Aa key just before B opens a small card with the note's typeface and size, kept with the note, holding for
     every word in it */
  var aa=h("button.sn-tool.sn-aa",{type:"button",title:T("Typeface and size","Police et taille","Fòn ak gwosè"),"aria-label":T("Typeface and size","Police et taille","Fòn ak gwosè")},"Aa");
  aa.addEventListener("mousedown",function(e){e.preventDefault();});
  aa.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();if(styleOpen){closeStyle();return;}styleCard(n,el,aa.getBoundingClientRect());});
  tools.appendChild(aa);
  tools.appendChild(tool("B","bold",T("Bold","Gras","Gra"),"snb"));
  tools.appendChild(tool("I","italic",T("Italic","Italique","Italik"),"sni"));
  tools.appendChild(tool("U","underline",T("Underline","Souligné","Souliye"),"snu"));
  tools.appendChild(tool("ab","strikeThrough",T("Strikethrough","Barré","Bare"),"sns"));
  tools.appendChild(tool("•","insertUnorderedList",T("Bulleted list","Liste à puces","Lis ak pwen")));
  var file=h("input.sn-file",{type:"file",accept:"image/*",hidden:true,tabindex:"-1","aria-hidden":"true"});
  file.addEventListener("change",function(){var f=file.files&&file.files[0];file.value="";picture(f,function(src){body.focus();try{document.execCommand("insertImage",false,src);}catch(x){}keep();});});
  var pic=h("button.sn-tool.sn-pic",{type:"button",title:T("Insert a picture","Insérer une image","Mete yon foto"),"aria-label":T("Insert a picture","Insérer une image","Mete yon foto"),
    html:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L6 21"/></svg>'});
  pic.addEventListener("mousedown",function(e){e.preventDefault();});pic.addEventListener("click",function(e){e.preventDefault();file.click();});
  tools.appendChild(pic);
  var saveKey=h("button.sn-tool.sn-save",{type:"button",title:T("Save this note now (it also saves itself as you write)","Enregistrer cette note maintenant (elle s’enregistre aussi pendant que vous écrivez)","Anrejistre nòt sa a kounye a (li anrejistre tou pandan w ap ekri)")},T("Save","Enregistrer","Anrejistre"));
  saveKey.addEventListener("mousedown",function(e){e.preventDefault();});
  saveKey.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();n.doc=toModel(body,0);save(true);
    saveKey.textContent=T("Saved","Enregistré","Anrejistre ✓");setTimeout(function(){saveKey.textContent=T("Save","Enregistrer","Anrejistre");},1200);});
  tools.appendChild(saveKey);
  el.appendChild(tools);el.appendChild(file);
  if(n.w)el.style.width=n.w+"px";if(n.h)el.style.height=n.h+"px";
  /* build 146: a note never grows past the foot of the window; from there its words scroll inside it, following the pen (follow) */
  el.__fit=function(){var top=el.getBoundingClientRect().top;el.style.maxHeight=Math.max(120,Math.round((window.innerHeight||800)-Math.max(0,top)-14))+"px";if(body.__room!=null)room(body);};
  setTimeout(el.__fit,0);
  /* the corner grows the note */
  var corner=h("div.sn-resize",{title:T("Resize","Redimensionner","Chanje gwosè")}),rz=null;
  corner.addEventListener("pointerdown",function(e){e.preventDefault();rz={sx:e.clientX,sy:e.clientY,ow:el.offsetWidth,oh:el.offsetHeight};try{corner.setPointerCapture(e.pointerId);}catch(x){}});
  corner.addEventListener("pointermove",function(e){if(!rz)return;n.w=Math.max(150,rz.ow+(e.clientX-rz.sx));n.h=Math.max(120,rz.oh+(e.clientY-rz.sy));el.style.width=n.w+"px";el.style.height=n.h+"px";});
  corner.addEventListener("pointerup",function(){if(rz){rz=null;save();}});corner.addEventListener("pointercancel",function(){rz=null;});
  el.appendChild(corner);
  /* every edge grows it too (Carpe Diem's edges: four sides and three corners) */
  [["n","ns-resize"],["s","ns-resize"],["e","ew-resize"],["w","ew-resize"],["ne","nesw-resize"],["sw","nesw-resize"],["nw","nwse-resize"]].forEach(function(g){
    var k=g[0],edge=h("div.cd-sn-edge.cd-sn-edge-"+k,{"aria-hidden":"true"}),on=null;edge.style.cursor=g[1];
    edge.addEventListener("pointerdown",function(e){if(LV.tabs&&LV.tabs.docked&&LV.tabs.docked())return;e.preventDefault();e.stopPropagation();var r=el.getBoundingClientRect();on={sx:e.clientX,sy:e.clientY,x:n.x,y:n.y,w:r.width,h:r.height};try{edge.setPointerCapture(e.pointerId);}catch(x){}});
    edge.addEventListener("pointermove",function(e){if(!on)return;var dx=e.clientX-on.sx,dy=e.clientY-on.sy,x=on.x,y=on.y,w=on.w,hh=on.h;
      if(k.indexOf("e")>=0)w=on.w+dx;if(k.indexOf("w")>=0){w=on.w-dx;x=on.x+dx;}if(k.indexOf("s")>=0)hh=on.h+dy;if(k.indexOf("n")>=0){hh=on.h-dy;y=on.y+dy;}
      if(w<150){if(k.indexOf("w")>=0)x-=150-w;w=150;}if(hh<120){if(k.indexOf("n")>=0)y-=120-hh;hh=120;}
      n.w=Math.round(w);n.h=Math.round(hh);n.x=Math.max(0,Math.round(x));n.y=Math.max(0,Math.round(y));
      el.style.width=n.w+"px";el.style.height=n.h+"px";el.style.left=n.x+"px";el.style.top=n.y+"px";});
    function up(){if(on){on=null;save();}}edge.addEventListener("pointerup",up);edge.addEventListener("pointercancel",up);el.appendChild(edge);});
  /* the top carries the note anywhere on the page */
  var drag=null,frame=0;
  grip.addEventListener("pointerdown",function(e){if(LV.tabs&&LV.tabs.docked&&LV.tabs.docked())return;drag={sx:e.clientX,sy:e.clientY,ox:n.x||90,oy:n.y||100};try{grip.setPointerCapture(e.pointerId);}catch(x){}grip.style.cursor="grabbing";el.classList.add("sn-dragging");});
  grip.addEventListener("pointermove",function(e){if(!drag)return;if(!(e.buttons&1)&&e.pointerType==="mouse"){drag=null;grip.style.cursor="";el.classList.remove("sn-dragging");return;}
    n.x=Math.max(0,Math.min(drag.ox+(e.clientX-drag.sx),innerWidth-214));n.y=Math.max(0,Math.min(drag.oy+(e.clientY-drag.sy),innerHeight-164));
    if(frame)return;frame=requestAnimationFrame(function(){frame=0;el.style.left=n.x+"px";el.style.top=n.y+"px";});});
  function drop(){if(drag){drag=null;grip.style.cursor="";el.classList.remove("sn-dragging");save();}}
  grip.addEventListener("pointerup",drop);grip.addEventListener("pointercancel",drop);
  /* where it stands: on the page, never off it */
  var x=Math.max(0,Math.min(n.x||90,innerWidth-214)),y=Math.max(0,Math.min(n.y||100,innerHeight-164));
  if((n.x||0)>innerWidth-60||(n.y||0)>innerHeight-60){var i=list.indexOf(n);if(i<0)i=0;x=90+(i%5)*20;y=100+(i%5)*20;}
  n.x=x;n.y=y;el.style.left=x+"px";el.style.top=y+"px";el.style.zIndex=String(++Z);
  el.addEventListener("pointerdown",function(){el.style.zIndex=String(++Z);},true);
  if(born&&!still()){el.classList.add("cd-born");setTimeout(function(){el.classList.remove("cd-born");},360);}
  return el;}

/* ---------- the notes on the page ---------- */
var pins=null;
function render(bornId){closeMenu();
  if(!pins||!pins.isConnected){pins=h("div#sticky-pins",{role:"region","aria-label":T("Schedae: sticky notes","Schedae : notes autocollantes","Schedae: ti nòt")});document.body.appendChild(pins);}
  LV.clear(pins);list.filter(function(n){return n.pinned;}).forEach(function(n){pins.appendChild(card(n,n.id===bornId));});}
S.render=render;
var resizeWait=0;
window.addEventListener("resize",function(){clearTimeout(resizeWait);resizeWait=setTimeout(function(){if(!pins||(LV.tabs&&LV.tabs.docked&&LV.tabs.docked()))return;var moved=false;
  list.forEach(function(n){var x=Math.max(0,Math.min(n.x||90,innerWidth-214)),y=Math.max(0,Math.min(n.y||100,innerHeight-164));
    if(x!==n.x||y!==n.y){n.x=x;n.y=y;moved=true;var el=cardOf(n.id);if(el){el.style.left=x+"px";el.style.top=y+"px";}}});if(moved)save();},180);});

/* ---------- a note's ⋯ menu: its paper, fold, unpin, the list, Tabula, the library, copy, delete ----------
   build 135: the look she approved (28 November 2026: "I approve of all of the sticky notes new colour swatches and the new menu panel look
   with the raised 3D popped out look"); the same menu serves a note on the page and a row of the notes list (inList) */
function closeMenu(){var m=document.querySelector(".sticky-card-menu-back");if(m)m.remove();}
function keepWords(n){var c=cardOf(n.id),b=c&&c.querySelector(".sn-body");if(b){n.doc=toModel(b,0);save(true);}}
function openMenu(n,btn,inList){closeMenu();if(!inList)closePanel(true);
  var back=h("div.sticky-card-menu-back");back.addEventListener("click",function(e){if(e.target===back)back.remove();});
  var r=btn.getBoundingClientRect(),left=Math.min(Math.round(inList?r.right-206:r.left),(innerWidth||360)-214);
  var box=h("div.sn-menu",{role:"menu","aria-label":T("Menu","Menu","Meni")});
  box.style.left=Math.max(8,left)+"px";box.style.top=Math.max(8,Math.min(Math.round(r.bottom+4),innerHeight-360))+"px";
  var dots=h("div.sn-dots",{role:"group","aria-label":T("Paper colour","Couleur du papier","Koulè papye a")});
  PAPERS.forEach(function(p){var d=h("button.sn-dot",{type:"button","data-sn-col":p.id,"aria-label":paperLabel(p),title:paperLabel(p),"aria-pressed":String(paper(n.color).id===p.id)});
    d.addEventListener("click",function(){n.color=p.id;save(true);var c=cardOf(n.id);if(c)c.setAttribute("data-sn-col",p.id);
      var rd=document.querySelector('[data-sn-row="'+n.id+'"] .sn-rowdot');if(rd)rd.setAttribute("data-sn-col",p.id);
      Array.prototype.forEach.call(dots.children,function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-sn-col")===p.id));});});
    dots.appendChild(d);});
  box.appendChild(dots);
  function item(label,fn,cls){var b=h("button.sn-mbtn"+(cls?"."+cls:""),{type:"button",role:"menuitem"},label);b.addEventListener("click",fn);box.appendChild(b);return b;}
  if(inList){
    item(n.pinned?T("Show the note","Montrer la note","Montre nòt la"):T("Put it on the page","La remettre sur la page","Remete l sou paj la"),function(){back.remove();closePanel(true);S.show(n.id);});
    if(n.pinned)item(T("Tuck it away","La ranger","Sere l"),function(){back.remove();S.togglePin(n.id);});
  }else{
    item(n.min?T("Unfold note","Déplier la note","Depliye nòt la"):T("Minimise note","Réduire la note","Pliye nòt la"),function(){n.min=!n.min;save(true);render();});
    item(T("Unpin note","Détacher la note","Detache nòt la"),function(){back.remove();S.togglePin(n.id);});
    item(T("Notes list","Liste des notes","Lis nòt yo"),function(){back.remove();openPanel();});}
  item(T("Send to Tabula","Envoyer à Tabula","Voye bay Tabula"),function(){back.remove();keepWords(n);if(inList)closePanel(true);S.toTabula(n.id);});
  item(T("To your library","Vers votre bibliothèque","Nan bibliyotèk ou"),function(){back.remove();keepWords(n);S.toLibrary(n.id);});
  item(T("Copy the note","Copier la note","Kopye nòt la"),function(){back.remove();S.copy(n.id);});
  box.appendChild(h("div.sn-menu-sep",{"aria-hidden":"true"}));
  item(T("Delete note","Supprimer la note","Efase nòt la"),function(){back.remove();S.remove(n.id);if(inList)setTimeout(function(){if(panelOpen())openPanel();},480);},"sn-danger");
  back.appendChild(box);document.body.appendChild(back);
  var first=box.querySelector(".sn-mbtn");if(first)try{first.focus({preventScroll:true});}catch(x){}}

/* ---------- the notes list (the 🗒️ key) ----------
   build 137, her words (28 November 2026): "The Schedae panel is way too big and looks nothing like what I requested" (she had asked for
   "full and exact parity with Ingenium"). As Ingenium's (openSchedae, #schedaePanel): a small card at the foot of the side keys, its title
   and New note, the search, and each note a row, its paper's stone and its first words, with Pin, To Tabula and Delete. Pressed, a note comes
   to the front (onto the page if it was tucked away). The backdrop, Escape and the 🗒️ key let it go. */
/* ---------- build 167: the filters (they hold while the app is open; nothing about a note changes) ---------- */
var F={when:"all",which:"all",col:"",sort:"new",group:false,dates:false},DEF={when:"all",which:"all",col:"",sort:"new"},FK={};
var SECS=[["today",["Today","Aujourd’hui","Jodi a"]],["yesterday",["Yesterday","Hier","Yè"]],["week",["Earlier this week","Plus tôt cette semaine","Pi bonè semèn sa a"]],["month",["Earlier this month","Plus tôt ce mois-ci","Pi bonè mwa sa a"]],["older",["Older","Plus anciennes","Pi ansyen"]]];
function day0(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime();}
function whenOf(ts){var now=Date.now(),t0=day0(now);ts=+ts||0;if(ts>=t0)return "today";if(ts>=t0-864e5)return "yesterday";if(ts>=t0-6*864e5)return "week";
  var a=new Date(ts),b=new Date(now);return a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear()?"month":"older";}
function whenText(ts){ts=+ts||0;if(!ts)return "";try{var d=new Date(ts);return d.toLocaleDateString(LV.loc(),{weekday:"long",day:"numeric",month:"long"})+", "+d.toLocaleTimeString(LV.loc(),{hour:"numeric",minute:"2-digit"});}catch(e){return "";}}
function filtered(){return F.when!==DEF.when||F.which!==DEF.which||F.col!==DEF.col||F.sort!==DEF.sort;}
var FUNNEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16l-6.2 7.3v5.4l-3.6 1.8v-7.2z"/></svg>';
function filters(changed){var wrap=h("span.sn-fwrap"),key=h("button.sn-fkey",{type:"button","aria-label":T("Filter the notes","Filtrer les notes","Filtre nòt yo"),title:T("Filter the notes: when, which, paper, order","Filtrer les notes : quand, lesquelles, papier, ordre","Filtre nòt yo: kilè, kiyès, papye, lòd"),"aria-expanded":"false",html:FUNNEL+'<i class="sn-fdot"></i>'});
  var pop=h("div.sn-pop",{role:"group","aria-label":T("Filter the notes","Filtrer les notes","Filtre nòt yo")});
  var back=h("button.sn-px.sn-back",{type:"button","aria-label":T("Back to the filters","Retour aux filtres","Retounen nan filt yo"),text:"\u2039"}),ttl=h("span.sn-ptitle",{text:T("Filter notes","Filtrer les notes","Filtre nòt yo")});
  var px=h("button.sn-px",{type:"button","aria-label":T("Close the filters","Fermer les filtres","Fèmen filt yo"),text:"\u00d7"});back.hidden=true;
  pop.appendChild(h("div.sn-phead",null,[back,ttl,px]));
  var used=[];list.forEach(function(n){var c=n.color||"";if(c&&used.indexOf(c)<0)used.push(c);});
  var K=[{k:"when",lab:["When","Quand","Kilè"],icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.5" r="7.8"/><path d="M12 8.4v4.3l2.9 1.8"/></svg>',
      opts:[["all",["Any time","N’importe quand","Nenpòt lè"]],["today",["Today","Aujourd’hui","Jodi a"]],["week",["This week","Cette semaine","Semèn sa a"]],["month",["This month","Ce mois-ci","Mwa sa a"]],["older",["Older","Plus anciennes","Pi ansyen"]]]},
    {k:"which",lab:["Which","Lesquelles","Kiyès"],icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 4.5h5.6l-.9 4.6 2.8 2.9H7.3l2.8-2.9z"/><path d="M12 12v7.5"/></svg>',
      opts:[["all",["All notes","Toutes les notes","Tout nòt yo"]],["pinned",["Pinned","Épinglées","Tache"]],["away",["Put away","Rangées","Sere"]]]},
    {k:"col",lab:["Paper","Papier","Papye"],icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h8l3 3v12h-11z"/><path d="M14.5 4.5v3h3"/></svg>',
      opts:[["",["Every paper","Tous les papiers","Tout papye"]]].concat(used.map(function(c){return [c,paper(c).name,c];}))},
    {k:"sort",lab:["Order","Ordre","Lòd"],icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 18.5v-13M5 8.5l3-3 3 3M16 5.5v13M13 15.5l3 3 3-3"/></svg>',
      opts:[["new",["Newest first","Les plus récentes","Pi nouvo yo anvan"]],["old",["Oldest first","Les plus anciennes","Pi ansyen yo anvan"]],["az",["A to Z","De A à Z","A rive Z"]]]}];
  var tiles=h("div.sn-tiles"),tray=h("div.sn-tray",{role:"radiogroup"}),tgs=h("div.sn-tgs"),foot=h("div.sn-pfoot"),openK="";tray.hidden=true;
  function lab(x){for(var i=0;i<x.opts.length;i++)if(x.opts[i][0]===F[x.k])return tr(x.opts[i][1]);return tr(x.opts[0][1]);}
  K.forEach(function(x){var t=h("button.sn-tile",{type:"button","aria-expanded":"false","data-k":x.k,html:'<i class="sn-ti">'+x.icon+'</i>'});t.appendChild(h("span.sn-tl",{text:tr(x.lab)}));x.v=h("b.sn-tv");t.appendChild(x.v);x.t=t;
    t.addEventListener("click",function(e){view(openK===x.k?"":x.k,e.detail===0);});tiles.appendChild(t);});
  function now(){K.forEach(function(x){x.v.textContent=lab(x);x.t.classList.toggle("chg",F[x.k]!==DEF[x.k]);x.t.setAttribute("aria-label",tr(x.lab)+": "+lab(x));});
    key.classList.toggle("on",filtered());clear.disabled=!filtered();}
  function view(k,keyed){var was=openK;openK=k;K.forEach(function(x){x.t.setAttribute("aria-expanded",x.k===k?"true":"false");});LV.clear(tray);
    tray.hidden=!k;tiles.hidden=!!k;tgs.hidden=!!k;foot.hidden=!!k;back.hidden=!k;setTimeout(fit,0);
    if(!k){ttl.textContent=T("Filter notes","Filtrer les notes","Filtre nòt yo");if(was&&keyed){var t0=tiles.querySelector('[data-k="'+was+'"]');try{t0&&t0.focus();}catch(e){}}return;}
    var x=K.filter(function(y){return y.k===k;})[0];ttl.textContent=tr(x.lab);tray.setAttribute("aria-label",tr(x.lab));
    x.opts.forEach(function(o){var b=h("button.sn-opt",{type:"button",role:"radio","aria-checked":F[k]===o[0]?"true":"false"});
      b.appendChild(k==="col"&&o[0]?h("i.sn-rowdot.sn-sws",{"data-sn-col":o[2]}):h("i.sn-ck"));b.appendChild(h("span",{text:tr(o[1])}));
      b.addEventListener("click",function(e){F[k]=o[0];LV.qsa(".sn-opt",tray).forEach(function(y){y.setAttribute("aria-checked",y===b?"true":"false");});now();changed();var kd=e.detail===0;setTimeout(function(){if(openK===k)view("",kd);},170);});
      tray.appendChild(b);});
    if(keyed){var f=tray.querySelector('[aria-checked="true"]')||tray.querySelector(".sn-opt");try{f&&f.focus();}catch(e){}}}
  [["group",["The days as headings","Les jours en titres","Jou yo kòm tit"]],["dates",["The date on each note","La date de chaque note","Dat chak nòt"]]].forEach(function(o){
    var b=h("button.sn-tog",{type:"button",role:"switch","aria-checked":F[o[0]]?"true":"false","aria-label":tr(o[1])},[h("i")]),row=h("div.sn-tg",null,[h("span",{text:tr(o[1])}),b]);
    b.addEventListener("click",function(e){e.stopPropagation();F[o[0]]=!F[o[0]];b.setAttribute("aria-checked",F[o[0]]?"true":"false");changed();});
    row.addEventListener("click",function(e){if(e.target!==b&&!b.contains(e.target))b.click();});tgs.appendChild(row);});
  var count=h("span.sn-fcount"),clear=h("button.sn-clear",{type:"button",text:T("Clear","Effacer","Efase")});
  clear.addEventListener("click",function(){F.when=DEF.when;F.which=DEF.which;F.col=DEF.col;F.sort=DEF.sort;now();changed();});
  foot.appendChild(count);foot.appendChild(clear);
  FK.count=function(n,all){count.textContent=n===all?(all===1?T("1 note","1 note","1 nòt"):all+" "+T("notes","notes","nòt")):n+" / "+all+" "+T("notes","notes","nòt");};
  [tiles,tray,tgs,foot].forEach(function(e){pop.appendChild(e);});
  /* the panel stands on the foot of the window: it grows upward to hold the card whole, never letting it fall below the window */
  function fit(){var panel=wrap.closest(".sn-panel");if(!panel)return;panel.style.minHeight="";if(!pop.classList.contains("open"))return;
    var need=Math.ceil(pop.getBoundingClientRect().bottom-panel.getBoundingClientRect().top)+14;if(need>panel.offsetHeight)panel.style.minHeight=Math.min(need,window.innerHeight-36)+"px";}
  function open(on,keyed){pop.classList.toggle("open",on);key.setAttribute("aria-expanded",on?"true":"false");if(!on)view("");fit();if(on&&keyed){try{tiles.firstChild.focus();}catch(e){}}}
  key.addEventListener("click",function(e){e.stopPropagation();open(!pop.classList.contains("open"),e.detail===0);});
  px.addEventListener("click",function(){open(false);try{key.focus();}catch(e){}});back.addEventListener("click",function(e){view("",e.detail===0);});
  pop.addEventListener("click",function(e){e.stopPropagation();});
  pop.addEventListener("keydown",function(e){if(e.key!=="Escape")return;e.stopPropagation();e.preventDefault();if(openK)view("",true);else{open(false);try{key.focus();}catch(x){}}});
  document.addEventListener("click",function(){if(pop.classList.contains("open"))open(false);});
  now();wrap.appendChild(key);wrap.appendChild(pop);return wrap;}
function panelOpen(){return !!document.querySelector(".sticky-panel-back");}
function closePanel(quiet){var p=document.querySelector(".sticky-panel-back");if(!p)return;p.remove();if(!quiet){var f=$("fab-notes");if(f)try{f.focus({preventScroll:true});}catch(x){}}}
function dayOf(ts){try{return new Date(ts).toLocaleDateString(LV.loc(),{day:"numeric",month:"short"});}catch(e){return "";}}
function rowOf(n){var p=paper(n.color),r=h("div.sn-row",{"data-sn-row":n.id});r.__pv=plain(n.doc).toLowerCase();
  var tip=n.pinned?T("Show this note","Montrer cette note","Montre nòt sa a"):T("Put this note back on the page","Remettre cette note sur la page","Remete nòt sa a sou paj la");
  var main=h("button.sn-row-main",{type:"button","data-tip":tip,"aria-label":tip+": "+preview(n)},[
    h("span.sn-rowdot",{"data-sn-col":p.id,title:tr(p.name),"aria-hidden":"true"}),
    h("span.sn-row-t",null,[h("b",{text:preview(n)}),h("small",{text:(n.pinned?"":T("tucked away","rangée","sere")+(n.ts?" · ":""))+(n.ts?dayOf(n.ts):"")})])]);
  main.addEventListener("click",function(){closePanel(true);S.show(n.id);});
  var pin=UI.key(n.pinned?T("Unpin","Détacher","Detache"):T("Pin","Épingler","Tache"),function(){S.togglePin(n.id);},"tiny",{"data-act":"pin"});
  var tab=UI.key(T("Send to Tabula","Envoyer à Tabula","Voye bay Tabula"),function(){keepWords(n);closePanel(true);S.toTabula(n.id);},"tiny",{"data-act":"tabula"});
  var del=UI.key(T("Delete","Supprimer","Efase"),function(){S.remove(n.id);},"tiny ghost sn-del",{"data-act":"delete"});
  r.appendChild(main);var wh=h("div.sn-row-when",{text:whenText(n.ts)});wh.hidden=!F.dates;r.appendChild(wh);r.appendChild(h("div.sn-row-keys",null,[pin,tab,del]));return r;}
function openPanel(){closePanel(true);closeMenu();
  var back=h("div.sticky-panel-back");back.addEventListener("click",function(e){if(e.target===back)closePanel();});
  var box=h("div.sn-panel#sn-panel",{role:"dialog","aria-modal":"true","aria-labelledby":"sn-panel-title"});
  var newKey=UI.key(T("New note","Nouvelle note","Nouvo nòt"),function(){closePanel(true);S.create();},"small primary",{id:"sn-new"});
  box.appendChild(h("div.sn-panel-head",null,[h("h3.sn-panel-title#sn-panel-title",{text:"Schedae"}),list.length?h("span.sn-count",{text:String(list.length)}):null,newKey]));
  var q=null,rows=h("div.sn-list"),allRows=[];
  if(list.length){q=h("input.field.sn-search#sn-search",{type:"search",placeholder:T("Search notes…","Rechercher des notes…","Chèche nan nòt yo…"),"aria-label":T("Search notes…","Rechercher des notes…","Chèche nan nòt yo…"),autocomplete:"off",spellcheck:"false"});
    q.addEventListener("input",function(){show();});
    /* build 167, her words (as for Ingenium, 30 November and 1 December 2026): "I want to be able to filter and search through my notes by dates and
       other identifiers", then "group them under a small toggle or button", and "I don't like how flat the new buttons and sections look ... It
       triggers my AuDHD sensory issues": a small filter key in the search opens a calm card of four raised tiles (When, Which, Paper, Order), each
       showing its choice; a tile pressed, its few choices stand in its place with a back key; two switches; the count and Clear */
    var sw=h("div.sn-sw");sw.appendChild(q);sw.appendChild(filters(function(){show();}));box.appendChild(sw);}
  else rows.appendChild(h("p.sn-empty",{text:T("No notes yet. A new note floats on every page until you unpin it, and its words can go to Tabula or into your library.","Aucune note pour l’instant. Une nouvelle note flotte sur chaque page jusqu’à ce que vous la détachiez, et ses mots peuvent aller dans Tabula ou dans votre bibliothèque.","Poko gen nòt. Yon nouvo nòt rete sou chak paj jiskaske ou detache l, e mo li yo ka ale nan Tabula oswa nan bibliyotèk ou.")}));
  list.forEach(function(n){var r=rowOf(n);r.__n=n;allRows.push(r);});
  function show(){var v=q?q.value.toLowerCase().trim():"";while(rows.firstChild)rows.removeChild(rows.firstChild);
    var shown=allRows.filter(function(r){var n=r.__n,k=whenOf(n.ts);
      if(v&&(r.__pv||"").indexOf(v)<0)return false;
      if(F.when==="today"&&k!=="today")return false;if(F.when==="week"&&!(k==="today"||k==="yesterday"||k==="week"))return false;
      if(F.when==="month"&&k==="older")return false;if(F.when==="older"&&k!=="older")return false;
      if(F.which==="pinned"&&!n.pinned)return false;if(F.which==="away"&&n.pinned)return false;if(F.col&&(n.color||"")!==F.col)return false;return true;});
    shown.sort(function(a,b){var x=a.__n,y=b.__n;if(F.sort==="az")return (a.__pv||"").localeCompare(b.__pv||"");if(F.sort==="old")return (x.ts||0)-(y.ts||0);
      return F.sort==="new"&&!filtered()?((y.pinned?1:0)-(x.pinned?1:0)||(y.ts||0)-(x.ts||0)):(y.ts||0)-(x.ts||0);});
    allRows.forEach(function(r){var w=r.querySelector(".sn-row-when");if(w)w.hidden=!F.dates;});
    if(!shown.length&&list.length)rows.appendChild(h("p.sn-empty",{text:T("No note matches. Clear the search, or the filters under the filter key.","Aucune note ne correspond. Effacez la recherche, ou les filtres sous la clé des filtres.","Pa gen nòt ki koresponn. Efase rechèch la, oswa filt yo anba kle filt la.")}));
    else if(!F.group||F.sort==="az")shown.forEach(function(r){rows.appendChild(r);});
    else{var g={};shown.forEach(function(r){var k=whenOf(r.__n.ts);(g[k]=g[k]||[]).push(r);});(F.sort==="old"?SECS.slice().reverse():SECS).forEach(function(sc){if(!g[sc[0]])return;rows.appendChild(h("div.sn-sec",{text:tr(sc[1])}));g[sc[0]].forEach(function(r){rows.appendChild(r);});});}
    if(FK.count)FK.count(shown.length,allRows.length);}
  show();
  box.appendChild(rows);back.appendChild(box);document.body.appendChild(back);
  setTimeout(function(){try{(q||newKey).focus({preventScroll:true});}catch(x){}},30);}
/* a note shown from the list: onto the page if it was tucked away, to the front, and a soft light round it for a moment */
S.show=function(id){var n=byId(id);if(!n)return;if(!n.pinned){n.pinned=true;save(true);render();}
  var el=cardOf(id);if(!el)return;el.style.zIndex=String(++Z);el.classList.remove("sn-flash");void el.offsetWidth;
  if(!still()){el.classList.add("sn-flash");setTimeout(function(){el.classList.remove("sn-flash");},1300);}
  var b=el.querySelector(".sn-body");if(b)try{b.focus({preventScroll:true});}catch(e){}};
S.panel=openPanel;
S.toggle=function(){if(panelOpen())closePanel();else openPanel();};
S.badge=function(){};
document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;
  if(document.getElementById("cd-em-menu"))return;
  if(document.querySelector(".sticky-card-menu-back")){e.preventDefault();closeMenu();return;}
  if(panelOpen()){e.preventDefault();closePanel();}},true);
/* the notes come with Clavis: shown once the page is drawn, and again when the language or the dress changes */
function start(){render();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(start,0);});else setTimeout(start,0);
LV.on("settings",function(k){if(k==="lang"&&pins)render();});
window.addEventListener("storage",function(e){if(e.key!==KEY)return;try{var a=JSON.parse(e.newValue||"[]");if(Array.isArray(a)){list=a;render();}}catch(x){}});
})();
