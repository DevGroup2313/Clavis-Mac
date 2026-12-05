/* CLAVIS · CUSTODIA: EVERY KEY CLAVIS KEEPS, AND ITS WAYS BACK (build 183)
   Her words (29 November 2026): "Also, please give Clavis its own Custodia and Settings page I want full parity with Ingenium's pages and all
   of their functions but repurposed and customised for the Clavis app"; and of every app of hers: "I want my data to be safely stored and not
   be at risk of being stolen or lost inside of Clavis and its library."
   Ingenium's Custodia (its module r408) in Clavis's own words and metals. What was found first, every part read: Clavis keeps three kinds of
   key. The sign-in (src/lock.js) has its ten recovery words. A sealed backup (src/status.js) opens only with its phrase, and a forgotten
   phrase locked that backup for good. The keys of her own for the search (Brave Search, OpenAlex, Marginalia, her SearXNG) can be had again
   from their makers.
   Custodia (Latin: safekeeping), a page of its own among the Menu's rooms, between Vesta and Settings:
   - its head: a combination dial in champagne gold, Clavis's astrolabe at its heart; on its ring a bead for each key, Wisteria when the key
     has a way back, garnet when it has none yet, graphite when there is nothing to keep yet. A bead pressed turns under the pointer and its
     key opens; the ring turns under the hand and settles on the nearest tick. Nothing moves by itself; Motion: Still and the device's
     reduced motion keep the dial still;
   - Your keys: a tag for each key, its ways back as lamps;
   - each key opened: its ways back, with keys to the places that keep them (the Status panel's Protection and Backups, the Settings page's
     Search), and what is new: a sealed copy of each sealed backup's phrase, kept inside the sign-in as the backup is made (on by default; the
     last ten). Each copy is sealed with the sign-in's own key (AES-256-GCM, a label of its own) and is never written in plain. It is opened
     again only through the sign-in's password form (__cvLock.revealText): no script in the page can read it silently. A backup being opened
     is known by its file's own salt, and Custodia offers the phrase it keeps for it, after the password;
   - My recovery sheet: the sign-in's ten words (after its password; boxes to write them in otherwise) and where each key's ways back are,
     to print or save. No password is ever written on it.
   Nothing here leaves the device. */
(function(){
"use strict";
var LV=window.LV;if(!LV||!LV.ui)return;
var T=LV.T,h=LV.h,UI=LV.ui,D=document;
var CK="clavis_custodia",AAD="backup",MAX=10;
function $(id){return D.getElementById(id);}
function L(){return window.__cvLock||null;}
function st(){var l=L();try{return l&&l.state?l.state():{guest:true,on:false};}catch(e){return {guest:true,on:false};}}
function inHand(){var s=st(),l=L();return !s.guest&&!!s.on&&!!(l&&l.sealText&&l.revealText);}
function C(){var c={};try{c=JSON.parse(localStorage.getItem(CK)||"{}")||{};}catch(e){c={};}if(typeof c!=="object"||!c)c={};if(!Array.isArray(c.backups))c.backups=[];if(c.keep==null)c.keep=true;return c;}
function save(c){try{localStorage.setItem(CK,JSON.stringify(c));}catch(e){}}
function still(){try{return !!(LV.still&&LV.still());}catch(e){return false;}}
function day(t){try{return t?new Date(t).toLocaleDateString(LV.loc(),{day:"numeric",month:"long",year:"numeric"}):"";}catch(e){return "";}}
function when(t){try{return t?new Date(t).toLocaleString(LV.loc(),{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";}catch(e){return "";}}
function P(n,en1,enN,fr1,frN,ht){var l=LV.lang();return LV.num(n)+" "+(l==="fr"?(n<2?fr1:frN):l==="ht"?ht:(n===1?en1:enN));}
function PWT(){return T("Your sign-in’s password first: what Custodia keeps is shown to no one without it.","D’abord le mot de passe de votre connexion : ce que garde Custodia n’est montré à personne sans lui.","Anvan, modpas koneksyon ou: yo pa montre pèsonn sa Custodia kenbe san li.");}
function protect(){if(LV.status)LV.status.open("protect");}

/* ---------- the copies of the backups' phrases ---------- */
/* status.js calls this as a sealed backup is saved; the phrase is sealed with the sign-in's own key before it is written anywhere */
function kept(phrase,info){info=info||{};var c=C();if(c.keep===false||!inHand()||!phrase)return Promise.resolve(false);
  return L().sealText(String(phrase),AAD).then(function(ct){var c2=C();
    c2.backups.unshift({at:Date.now(),made:String(info.made||""),build:String(LV.BUILD||""),file:String(info.file||"").slice(0,120),lib:+info.lib||0,salt:String(info.salt||"").slice(0,64),c:ct});
    c2.backups=c2.backups.slice(0,MAX);save(c2);redraw();return true;},function(){return false;});}
/* the copy that belongs to a backup's file, known by the file's own salt (which the file carries in plain); null when none */
function forFile(hd){var s=hd&&hd.kdf&&hd.kdf.salt;if(!s||!inHand())return null;return C().backups.filter(function(x){return x.salt===s;})[0]||null;}
/* the phrase of that copy, through the sign-in's password form; null when cancelled or when none is kept */
function phraseFor(hd){var b=forFile(hd);if(!b)return Promise.resolve(null);
  return L().revealText(b.c,AAD,T("The phrase Custodia keeps","La phrase que garde Custodia","Fraz Custodia kenbe a"),PWT()).catch(function(){return null;});}
function forget(i){var c=C();c.backups.splice(i,1);save(c);}
/* protection turned off: the copies can no longer be opened (their key is gone with the sign-in), so they are let go */
function tidy(){if(st().guest){var c=C();if(c.backups.length){c.backups=[];save(c);}}}

/* ---------- the keys, read from the parts that hold them ---------- */
function own(){var S=LV.S||{};return [["brave",T("Brave Search key","Clé Brave Search","Kle Brave Search"),S.braveKey],["openalex",T("OpenAlex key","Clé OpenAlex","Kle OpenAlex"),S.openalexKey],
  ["marginalia",T("Marginalia key","Clé Marginalia","Kle Marginalia"),S.marginaliaKey],["searx",T("Your SearXNG","Votre SearXNG","SearXNG ou"),S.searxUrl]];}
/* each key: its state is "ok" (it has a way back), "no" (none yet) or "idle" (nothing to keep yet) */
function model(){var s=st(),c=C(),out=[];
  var si={k:"signin",name:T("Your sign-in","Votre connexion","Koneksyon ou"),opens:T("Opens everything Clavis keeps on this device: your library, history, notes and settings","Ouvre tout ce que Clavis garde sur cet appareil : votre bibliothèque, l’historique, les notes et les réglages","Louvri tout sa Clavis kenbe sou aparèy sa a: bibliyotèk ou, istwa, nòt ak reglaj")};
  if(s.guest){si.st="idle";si.line=T("No password yet","Pas encore de mot de passe","Poko gen modpas");si.ways=[];}
  else{si.ways=[["words",!!s.words],["sheet",!!c.sheetAt]];si.st=s.words?"ok":"no";}
  out.push(si);
  var bk={k:"backup",name:T("Backup phrases","Phrases des sauvegardes","Fraz sovgad yo"),opens:T("Open your sealed backups, here or on another device","Ouvrent vos sauvegardes scellées, ici ou sur un autre appareil","Louvri sovgad sele ou yo, isit la oswa sou yon lòt aparèy")};
  if(s.guest){bk.st="idle";bk.line=T("Needs your sign-in","Demande votre connexion","Bezwen koneksyon ou");bk.ways=[];}
  else{bk.ways=[["seal",c.keep!==false],["kept",c.backups.length>0]];bk.st=c.keep!==false?"ok":"no";}
  out.push(bk);
  var n=own().filter(function(x){return !!x[2];}).length,ow={k:"own",name:T("Keys of your own","Vos propres clés","Pwòp kle pa w"),opens:T("Let Browse ask the whole web, and the scholarly indexes answer sooner","Permettent à Naviguer d’interroger tout le web, et aux index savants de répondre plus vite","Pèmèt Navige mande tout entènèt la, epi endèks akademik yo reponn pi vit")};
  ow.ways=[["again",true],["sealedset",!s.guest]];if(n)ow.st="ok";else{ow.st="idle";ow.line=T("None set","Aucune","Pa gen okenn");}
  out.push(ow);
  return out;}
var WAY={words:function(){return T("The ten recovery words","Les dix mots de secours","Dis mo pou rekipere yo");},sheet:function(){return T("Your recovery sheet","Votre feuille de secours","Fèy rekiperasyon ou");},
  seal:function(){return T("A sealed copy, inside your sign-in","Une copie scellée, dans votre connexion","Yon kopi sele, anndan koneksyon ou");},kept:function(){return T("Copies kept","Copies gardées","Kopi ki kenbe");},
  again:function(){return T("A new one from its maker","Une nouvelle chez son fabricant","Yon nouvo kote moun ki fè l");},sealedset:function(){return T("Sealed with your settings","Scellée avec vos réglages","Sele ak reglaj ou yo");}};
var I={signin:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/><path d="M12 14.4v2.4"/>',
  backup:'<rect x="3.2" y="5.5" width="17.6" height="13" rx="1.6"/><path d="m3.8 6.4 8.2 6.4 8.2-6.4"/><circle cx="12" cy="15.4" r="1.8"/>',
  own:'<circle cx="8" cy="15.5" r="3.6"/><path d="m10.6 13 8.4-8.4M16.2 7.4l2.4 2.4M14 9.6l1.8 1.8"/>',
  words:'<path d="M4.5 6.5h15M4.5 10.5h15M4.5 14.5h10M4.5 18.5h7"/>',sheet:'<path d="M6.5 3.5h8l3.5 3.5v13.5h-11.5z"/><path d="M14.5 3.5V7H18"/><path d="M9 11h6M9 14.5h6M9 18h3.5"/>',
  seal:'<path d="M12 3.2 19 6v5.4c0 4.6-3 7.9-7 9.4-4-1.5-7-4.8-7-9.4V6z"/><path d="m9.2 12 2 2 3.8-4"/>',stack:'<path d="m12 3.8 8.5 4.4-8.5 4.4-8.5-4.4z"/><path d="m3.5 12.2 8.5 4.4 8.5-4.4"/><path d="m3.5 16 8.5 4.4 8.5-4.4"/>',
  refresh:'<path d="M19.4 12a7.4 7.4 0 1 1-2.2-5.3"/><path d="M19.8 4.2v3.9h-3.9"/>',lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/>',
  print:'<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="7.5" rx="1.6"/><path d="M7 14h10v6.5H7z"/>',shield:'<path d="M12 3.2 19 6v5.4c0 4.6-3 7.9-7 9.4-4-1.5-7-4.8-7-9.4V6z"/>',
  go:'<path d="M9 6l6 6-6 6"/>',eye:'<path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>'};
function svg(k,sz){return '<svg viewBox="0 0 24 24" width="'+(sz||16)+'" height="'+(sz||16)+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(I[k]||"")+'</svg>';}
function key(label,fn,cls,id,ico){return UI.key([ico?h("span.cu-ki",{"aria-hidden":"true",html:svg(ico,15)}):null,h("span",{text:label})],fn,"small"+(cls?" "+cls:""),id?{id:id}:null);}
function stateLine(x){return x.st==="idle"?x.line:x.st==="ok"?T("Has a way back","A un chemin de retour","Gen yon chemen pou tounen"):T("No way back yet","Pas encore de chemin de retour","Poko gen chemen pou tounen");}
function okAttr(x){return x.st==="ok"?"1":x.st==="no"?"0":"-";}

/* ---------- the page ---------- */
var CUR=null,REVEAL=null,ARMED=null,DL={rot:0};
UI.custodia=function(m,p){p=p||{};var keys=model();
  CUR=keys.some(function(x){return x.k===p.key;})?p.key:(CUR&&keys.some(function(x){return x.k===CUR;})?CUR:null);REVEAL=null;ARMED=null;DL.rot=0;
  var v=h("div.view.cu-view",{id:"custodia"});m.appendChild(v);D.title="Custodia · Clavis";
  v.appendChild(head(keys));v.appendChild(h("section.cu-board",{id:"cu-board","aria-labelledby":"cu-board-h"}));v.appendChild(h("section.cu-open",{id:"cu-open","aria-live":"polite"}));
  paint();if(CUR)turnTo(CUR,true);};
function chips(keys){var ok=keys.filter(function(x){return x.st==="ok";}).length,no=keys.filter(function(x){return x.st==="no";}).length;
  return [h("span.cu-chip",{text:P(keys.length,"key","keys","clé","clés","kle")}),h("span.cu-chip.good",{text:P(ok,"with a way back","with a way back","avec un chemin de retour","avec un chemin de retour","ak yon chemen pou tounen")}),
    no?h("span.cu-chip.warn",{text:P(no,"without one yet","without one yet","sans chemin encore","sans chemin encore","poko genyen")}):null];}
function head(keys){var words=h("div.cu-words",null,[h("div.eyebrow",{text:T("Custodia · every key and its ways back","Custodia · chaque clé et ses chemins de retour","Custodia · chak kle ak chemen pou tounen li yo")}),
    h("h1.h1.cu-title",{id:"cu-title",text:"Custodia"}),
    h("p.lede.cu-lede",{text:T("Every key Clavis keeps, and the ways back to each, so a forgotten password or phrase never locks you out of your own work. Nothing here leaves this device.",
      "Chaque clé que garde Clavis, et les chemins de retour vers chacune, pour qu’un mot de passe ou une phrase oubliés ne vous enferment jamais hors de votre propre travail. Rien ici ne quitte cet appareil.",
      "Chak kle Clavis kenbe, ak chemen pou tounen sou chak, pou yon modpas oswa yon fraz ou bliye pa janm fèmen ou deyò travay pa w. Anyen isit la pa kite aparèy sa a.")}),
    h("div.cu-chips",{id:"cu-chips"},chips(keys)),
    h("div.cu-keys",null,[key(T("My recovery sheet","Ma feuille de secours","Fèy rekiperasyon mwen"),function(){sheet();},"cu-main","cu-sheet","print"),
      key(st().guest?T("Protect Clavis","Protéger Clavis","Pwoteje Clavis"):T("Open the sign-in","Ouvrir la connexion","Louvri koneksyon an"),protect,"","cu-signin","signin")])]);
  return h("section.cu-head",{id:"cu-head","aria-labelledby":"cu-title"},[words,dial(keys)]);}

/* the dial: a ring of ticks and numbers that turns, a bead for each key on it, the pointer above, Clavis's astrolabe at the heart */
function dial(keys){var box=h("div.cu-dialbox",{id:"cu-dial",role:"group","aria-label":T("The dial: a bead for each key","Le cadran : une perle par clé","Kadran an: yon grenn pou chak kle")});
  var ticks="";for(var i=0;i<100;i++){var long=i%10===0,mid=i%5===0&&!long,r1=long?80:mid?83:85;ticks+='<line x1="100" y1="'+(100-r1)+'" x2="100" y2="11" transform="rotate('+(i*3.6)+' 100 100)" class="'+(long?"tl":mid?"tm":"ts")+'"/>';}
  for(var n=0;n<10;n++)ticks+='<text x="100" y="31" transform="rotate('+(n*36)+' 100 100)" class="tn">'+(n*10)+'</text>';
  var turn=h("div.cu-turn",{id:"cu-turn"},[h("span.cu-ticks",{"aria-hidden":"true",html:'<svg viewBox="0 0 200 200" focusable="false"><circle cx="100" cy="100" r="92" class="rim"/><circle cx="100" cy="100" r="64" class="in"/>'+ticks+'</svg>'})]);
  keys.forEach(function(x,i){var a=i*(360/keys.length);turn.appendChild(h("button.cu-bead",{type:"button",id:"cu-bead-"+x.k,"data-k":x.k,"data-ok":okAttr(x),style:{"--a":a+"deg"},
    "aria-label":x.name+": "+stateLine(x),"data-tip":x.name,on:{click:function(e){e.stopPropagation();open(x.k);}}}));});
  var sl=UI.seal?UI.seal("seal-big"):null;if(sl)sl.classList.add("cu-seal");
  var face=h("div.cu-face",null,[sl]);
  var lab=h("div.cu-lab",{id:"cu-lab","aria-live":"polite"});
  box.appendChild(h("span.cu-bezel",{"aria-hidden":"true"}));box.appendChild(turn);box.appendChild(face);box.appendChild(h("span.cu-pointer",{"aria-hidden":"true"}));
  wire(box,turn);var wrap=h("div.cu-dialwrap",null,[box,lab]);setLab(null,lab);return wrap;}
function setLab(x,l){l=l||$("cu-lab");if(!l)return;LV.clear(l);
  if(!x){l.appendChild(h("b",{text:T("Press a bead","Touchez une perle","Peze yon grenn")}));l.appendChild(h("small",{text:T("or turn the ring","ou tournez l’anneau","oswa vire bag la")}));return;}
  l.appendChild(h("b",{text:x.name}));l.appendChild(h("small",{"data-ok":okAttr(x),text:stateLine(x)}));}
function show(t){t.style.transform="rotate("+DL.rot.toFixed(2)+"deg)";}
function turnTo(k,now){var keys=model(),x=keys.filter(function(y){return y.k===k;})[0],t=$("cu-turn");if(!x||!t)return;var target=-(keys.indexOf(x)*(360/keys.length));
  DL.rot+=((target-DL.rot)%360+540)%360-180;t.style.transition=now||still()?"none":"transform calc(.7s * var(--dur, 1)) cubic-bezier(.3,1.25,.5,1)";show(t);setLab(x);}
function wire(box,turn){var drag=null;
  function ang(e){var r=box.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;}
  /* the key whose bead stands under the pointer (within 14 degrees), read from the keys as they were when the hand took the ring */
  function near(ks){ks=ks||model();var best=null,bd=99;ks.forEach(function(x,i){var at=((i*(360/ks.length)+DL.rot)%360+360)%360,dd=Math.min(at,360-at);if(dd<bd){bd=dd;best=x;}});return bd<=14?best:null;}
  turn.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest(".cu-bead"))return;drag={a:ang(e),v:0,t:performance.now(),moved:false,ks:model()};turn.style.transition="none";try{turn.setPointerCapture(e.pointerId);}catch(x){}turn.classList.add("held");});
  turn.addEventListener("pointermove",function(e){if(!drag)return;var a=ang(e),d=((a-drag.a)%360+540)%360-180,now=performance.now();if(Math.abs(d)>.5)drag.moved=true;
    DL.rot+=d;drag.v=d/Math.max(1,now-drag.t)*1000;drag.a=a;drag.t=now;show(turn);setLab(near(drag.ks));});
  function end(e){if(!drag)return;var v=drag.v,moved=drag.moved,ks=drag.ks;drag=null;turn.classList.remove("held");try{turn.releasePointerCapture(e.pointerId);}catch(x){}
    /* the ring settles on the nearest tick; the key whose bead then stands under the pointer opens, as a bead pressed would */
    function snap(){DL.rot=Math.round(DL.rot/3.6)*3.6;turn.style.transition=still()?"none":"transform .2s cubic-bezier(.3,1.4,.5,1)";show(turn);var x=near(ks);setLab(x);
      if(moved&&x&&x.k!==CUR){CUR=x.k;REVEAL=null;ARMED=null;paint();setLab(x);}}
    if(!moved||still()||Math.abs(v)<40){snap();return;}
    var last=performance.now();(function glide(now){var dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;v*=Math.pow(.05,dt);DL.rot+=v*dt;show(turn);if(Math.abs(v)>12)requestAnimationFrame(glide);else snap();})(last);}
  turn.addEventListener("pointerup",end);turn.addEventListener("pointercancel",end);
  box.addEventListener("keydown",function(e){var ks=model(),i=ks.map(function(x){return x.k;}).indexOf(CUR),n=-1;
    if(e.key==="ArrowRight"||e.key==="ArrowDown")n=(i+1)%ks.length;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")n=i<0?ks.length-1:(i+ks.length-1)%ks.length;
    if(n<0)return;e.preventDefault();open(ks[n].k);var b=$("cu-bead-"+ks[n].k);if(b)b.focus();});}

/* Your keys: a tag for each, its ways back as lamps */
function board(keys){var b=$("cu-board");if(!b)return;LV.clear(b);
  b.appendChild(h("div.cu-bh",null,[h("h2",{id:"cu-board-h",text:T("Your keys","Vos clés","Kle ou yo")}),h("span.small.muted",{text:T("Press a key for its ways back.","Touchez une clé pour ses chemins de retour.","Peze yon kle pou wè chemen pou tounen li yo.")})]));
  var g=h("div.cu-tags",{role:"list"});keys.forEach(function(x){var lamps=h("span.cu-lamps",{"aria-hidden":"true"},x.ways.map(function(w){return h("i.cu-lamp",{"data-on":w[1]?"1":"0",title:WAY[w[0]]?WAY[w[0]]():""});}));
    g.appendChild(h("div",{role:"listitem"},[h("button.cu-tag",{type:"button",id:"cu-tag-"+x.k,"data-k":x.k,"data-ok":okAttr(x),"aria-pressed":CUR===x.k?"true":"false",on:{click:function(){open(x.k);}}},[
      h("span.cu-ti",{"aria-hidden":"true",html:svg(x.k,18)}),h("span.cu-tt",null,[h("b",{text:x.name}),h("small",{text:x.opens})]),h("span.cu-ts",null,[lamps,h("small",{text:stateLine(x)})])])]));});
  b.appendChild(g);}
function open(k){CUR=k;REVEAL=null;ARMED=null;paint();turnTo(k);var o=$("cu-open");
  if(o&&o.getBoundingClientRect().top>innerHeight-120)try{o.scrollIntoView({block:"start",behavior:still()?"auto":"smooth"});}catch(e){}}
function paint(){var keys=model();board(keys);
  /* the head's key follows the sign-in: Protect Clavis for a guest, Open the sign-in once it is made */
  var sk=$("cu-signin"),sl=sk&&sk.querySelector("span:last-child");if(sl)sl.textContent=st().guest?T("Protect Clavis","Protéger Clavis","Pwoteje Clavis"):T("Open the sign-in","Ouvrir la connexion","Louvri koneksyon an");
  var ch=$("cu-chips");if(ch){LV.clear(ch);chips(keys).forEach(function(c){if(c)ch.appendChild(c);});}
  [].forEach.call(D.querySelectorAll(".cu-bead"),function(b){var x=keys.filter(function(y){return y.k===b.getAttribute("data-k");})[0];if(x){b.setAttribute("data-ok",okAttr(x));b.setAttribute("aria-label",x.name+": "+stateLine(x));}
    b.classList.toggle("on",b.getAttribute("data-k")===CUR);b.setAttribute("aria-pressed",b.getAttribute("data-k")===CUR?"true":"false");});
  var o=$("cu-open");if(!o)return;LV.clear(o);
  var x=keys.filter(function(y){return y.k===CUR;})[0];if(!x){o.appendChild(h("p.cu-hint",{text:T("Choose a key, on the dial or among your keys, to see its ways back.","Choisissez une clé, sur le cadran ou parmi vos clés, pour voir ses chemins de retour.","Chwazi yon kle, sou kadran an oswa pami kle ou yo, pou wè chemen pou tounen li yo.")}));return;}
  o.appendChild(h("header.cu-oh",null,[h("span.cu-oi",{"aria-hidden":"true",html:svg(x.k,20)}),h("div",null,[h("span.cu-pno",{text:T("Its ways back","Ses chemins de retour","Chemen pou tounen li yo")}),h("h3",{id:"cu-open-h",text:x.name}),h("small",{text:x.opens})])]));
  var ul=h("ul.cu-ways",{id:"cu-ways"});(x.k==="signin"?waysSignin:x.k==="backup"?waysBackup:waysOwn)(ul,x);o.appendChild(ul);
  o.appendChild(h("p.cu-foot",null,[h("span",{"aria-hidden":"true",html:svg("shield",15)}),h("span",{text:T("Nothing here leaves this device. What Custodia keeps is sealed with your sign-in’s own key.","Rien ici ne quitte cet appareil. Ce que garde Custodia est scellé avec la clé de votre connexion.","Anyen isit la pa kite aparèy sa a. Sa Custodia kenbe sele ak kle koneksyon ou.")})]));}
function redraw(){if($("custodia"))paint();}
function way(icon,title,text,on,acts,id,extra){return h("li.cu-way",{id:id||null,"data-on":on==null?"":on?"1":"0"},[h("span.cu-wi",{"aria-hidden":"true",html:svg(icon,17)}),
  h("div.cu-wt",null,[h("b",{text:title}),h("p",{text:text}),extra||null,acts&&acts.filter(Boolean).length?h("div.cu-acts",null,acts.filter(Boolean)):null]),
  on==null?null:h("span.cu-ws",{text:on?T("Ready","Prêt","Pare"):T("Not yet","Pas encore","Poko")})]);}

function waysSignin(ul){var s=st(),l=L(),c=C();
  if(s.guest){ul.appendChild(way("signin",T("No sign-in on this device yet","Pas encore de connexion sur cet appareil","Poko gen koneksyon sou aparèy sa a"),
    T("Clavis opens as a guest and keeps what it keeps in plain. With a password, everything it keeps is sealed (AES-256-GCM), and ten recovery words are given to you: your way back if the password is forgotten.","Clavis s’ouvre en invité et garde ce qu’il garde en clair. Avec un mot de passe, tout ce qu’il garde est scellé (AES-256-GCM), et dix mots de secours vous sont donnés : votre chemin de retour si le mot de passe est oublié.","Clavis louvri tankou yon envite epi li kenbe sa li kenbe san sele. Ak yon modpas, tout sa li kenbe sele (AES-256-GCM), epi yo ba ou dis mo pou rekipere: chemen pou tounen ou si w bliye modpas la."),
    null,[key(T("Protect Clavis","Protéger Clavis","Pwoteje Clavis"),protect,"cu-main","cu-protect","signin")],"cu-w-guest"));return;}
  ul.appendChild(way("words",T("The ten recovery words","Les dix mots de secours","Dis mo pou rekipere yo"),
    s.words?T("They open Clavis on this device if the password is forgotten, and let you choose a new one. They are shown again only after your password. Keep them away from this device.","Ils ouvrent Clavis sur cet appareil si le mot de passe est oublié, et vous laissent en choisir un nouveau. Ils ne sont montrés à nouveau qu’après votre mot de passe. Gardez-les loin de cet appareil.","Yo louvri Clavis sou aparèy sa a si w bliye modpas la, epi yo kite w chwazi yon nouvo. Yo montre yo ankò sèlman apre modpas ou. Kenbe yo lwen aparèy sa a."):
      T("This sign-in keeps no copy of its ten words to show. If you wrote them down when the sign-in was made, keep that paper safe; otherwise your password is the only way in.","Cette connexion ne garde aucune copie de ses dix mots à montrer. Si vous les avez écrits quand la connexion a été faite, gardez ce papier en lieu sûr ; sinon votre mot de passe est le seul chemin.","Koneksyon sa a pa kenbe okenn kopi dis mo li yo pou montre. Si ou te ekri yo lè yo te fè koneksyon an, kenbe papye sa a an sekirite; sinon modpas ou se sèl chemen pou antre."),
    !!s.words,[s.words&&l&&l.showRecovery?key(T("Show my ten words","Montrer mes dix mots","Montre dis mo mwen yo"),function(){l.showRecovery();},"","cu-words","eye"):null],"cu-w-words"));
  ul.appendChild(way("sheet",T("Your recovery sheet","Votre feuille de secours","Fèy rekiperasyon ou"),
    (c.sheetAt?T("Made on ","Faite le ","Fèt ")+day(c.sheetAt)+". ":"")+T("The ten words, or boxes to write them in, and where each key’s ways back are, to print or save. No password is ever written on it.","Les dix mots, ou des cases pour les écrire, et où sont les chemins de retour de chaque clé, à imprimer ou enregistrer. Aucun mot de passe n’y est jamais écrit.","Dis mo yo, oswa bwat pou ekri yo, ak kote chemen pou tounen chak kle ye, pou enprime oswa anrejistre. Pa janm gen modpas ki ekri sou li."),
    !!c.sheetAt,[key(T("My recovery sheet","Ma feuille de secours","Fèy rekiperasyon mwen"),function(){sheet();},"","cu-sheet2","print")],"cu-w-sheet"));
  ul.appendChild(way("lock",T("Where it lives","Où elle se trouve","Ki kote li ye"),
    T("Signed in as ","Connecté en tant que ","Konekte kòm ")+(s.user||"")+". "+T("Change the password, lock Clavis or turn the protection off in the Status panel, under the Online key.","Changez le mot de passe, verrouillez Clavis ou retirez la protection dans le panneau Statut, sous la touche En ligne.","Chanje modpas la, fèmen Clavis oswa retire pwoteksyon an nan panno Estati a, anba bouton Konekte a."),
    null,[key(T("Open the sign-in","Ouvrir la connexion","Louvri koneksyon an"),protect,"","cu-open-signin","go"),
      l&&l.changePassword?key(T("Change the password","Changer le mot de passe","Chanje modpas la"),function(){l.changePassword();},"ghost","cu-change"):null],"cu-w-where"));}

function waysBackup(ul){var s=st(),c=C();
  if(s.guest){ul.appendChild(way("seal",T("A copy of each phrase needs your sign-in","Une copie de chaque phrase demande votre connexion","Yon kopi chak fraz bezwen koneksyon ou"),
    T("A sealed backup opens only with its phrase. Custodia can keep a sealed copy of each phrase for you, but only inside a sign-in, so that it is never written in plain. Until then, write each phrase down and keep it apart from its file.","Une sauvegarde scellée ne s’ouvre qu’avec sa phrase. Custodia peut garder pour vous une copie scellée de chaque phrase, mais seulement dans une connexion, pour qu’elle ne soit jamais écrite en clair. D’ici là, écrivez chaque phrase et gardez-la loin de son fichier.","Yon sovgad sele louvri sèlman ak fraz li. Custodia ka kenbe yon kopi sele chak fraz pou ou, men sèlman anndan yon koneksyon, pou li pa janm ekri san sele. Jiskaprezan, ekri chak fraz epi kenbe l lwen fichye li."),
    null,[key(T("Protect Clavis","Protéger Clavis","Pwoteje Clavis"),protect,"cu-main","cu-protect2","signin")],"cu-w-guest"));return;}
  var sw=h("input",{type:"checkbox",id:"cu-keep",checked:c.keep!==false,on:{change:function(){var c2=C();c2.keep=sw.checked;save(c2);paint();var k=$("cu-keep");if(k)try{k.focus({preventScroll:true});}catch(e){}}}});
  ul.appendChild(way("seal",T("A sealed copy of each new phrase","Une copie scellée de chaque nouvelle phrase","Yon kopi sele chak nouvo fraz"),
    T("As each sealed backup is saved, its phrase is sealed with your sign-in’s own key and kept here, the last ten. When you open a backup, Custodia knows its file and offers the phrase it keeps, after your password.","À chaque sauvegarde scellée enregistrée, sa phrase est scellée avec la clé de votre connexion et gardée ici, les dix dernières. Quand vous ouvrez une sauvegarde, Custodia reconnaît son fichier et propose la phrase qu’il garde, après votre mot de passe.","Chak fwa yon sovgad sele anrejistre, fraz li sele ak kle koneksyon ou epi li kenbe isit la, dis dènye yo. Lè ou louvri yon sovgad, Custodia rekonèt fichye li epi li ofri fraz li kenbe a, apre modpas ou."),
    c.keep!==false,null,"cu-w-seal",h("label.switch",null,[sw,h("span.track",{"aria-hidden":"true"}),T("Keep a sealed copy of each new backup’s phrase","Garder une copie scellée de la phrase de chaque nouvelle sauvegarde","Kenbe yon kopi sele fraz chak nouvo sovgad")])));
  var list=h("ol.cu-copies",{id:"cu-copies"});
  if(!c.backups.length)list.appendChild(h("li.cu-none",{text:T("No copy kept yet. The next sealed backup you save will leave its sealed copy here.","Aucune copie gardée pour l’instant. La prochaine sauvegarde scellée que vous enregistrerez laissera ici sa copie scellée.","Poko gen kopi ki kenbe. Pwochen sovgad sele ou anrejistre a ap kite kopi sele li isit la.")}));
  c.backups.forEach(function(b,i){var shown=REVEAL&&REVEAL.i===i?REVEAL.t:null,armed=ARMED===i;
    list.appendChild(h("li.cu-copy",{"data-i":String(i)},[h("div.cu-cw",null,[h("b",{text:T("Sealed backup of ","Sauvegarde scellée du ","Sovgad sele ")+when(b.made||b.at)}),
        h("small",{text:[b.file,b.lib?P(b.lib,"page or paper","pages and papers","page ou article","pages et articles","paj oswa atik"):"",b.build?T("build ","version ","vèsyon ")+b.build:""].filter(Boolean).join(" · ")}),
        shown?h("div.cu-reveal",{id:"cu-reveal"},[h("code",{text:shown}),UI.key(T("Copy","Copier","Kopye"),function(){try{navigator.clipboard.writeText(shown);LV.toast(T("Copied.","Copié.","Kopye."));}catch(e){}},"tiny",{id:"cu-copy-"+i}),
          UI.key(T("Hide","Cacher","Kache"),function(){REVEAL=null;paint();},"tiny ghost",{id:"cu-hide-"+i})]):null]),
      h("div.cu-acts",null,[shown?null:UI.key(T("Show the phrase","Montrer la phrase","Montre fraz la"),function(){reveal(i);},"tiny",{id:"cu-show-"+i}),
        UI.key(armed?T("Press again to forget","Appuyez encore pour oublier","Peze ankò pou bliye"):T("Forget","Oublier","Bliye"),function(){if(ARMED!==i){ARMED=i;paint();var k=$("cu-forget-"+i);if(k)try{k.focus({preventScroll:true});}catch(e){}return;}ARMED=null;REVEAL=null;forget(i);paint();},"tiny ghost",{id:"cu-forget-"+i})])]));});
  ul.appendChild(way("stack",T("Copies kept","Copies gardées","Kopi ki kenbe"),P(c.backups.length,"copy kept, newest first.","copies kept, newest first.","copie gardée, la plus récente d’abord.","copies gardées, les plus récentes d’abord.","kopi ki kenbe, sa ki pi nouvo an premye.")+" "+T("Each is shown again only after your password.","Chacune n’est montrée à nouveau qu’après votre mot de passe.","Yo montre chak ankò sèlman apre modpas ou."),
    c.backups.length>0,[key(T("Make a sealed backup","Faire une sauvegarde scellée","Fè yon sovgad sele"),function(){if(LV.status)LV.status.open("keep");},"","cu-make","go")],"cu-w-kept",list));}
function reveal(i){var b=C().backups[i];if(!b||!inHand())return;
  L().revealText(b.c,AAD,T("Show the phrase","Montrer la phrase","Montre fraz la"),PWT()).then(function(t){if(t==null)return;REVEAL={i:i,t:t};paint();
    clearTimeout(reveal.tt);reveal.tt=setTimeout(function(){if(REVEAL&&REVEAL.i===i){REVEAL=null;redraw();}},60000);},
    function(){LV.toast(T("This copy could not be opened with your sign-in.","Cette copie n’a pas pu être ouverte avec votre connexion.","Kopi sa a pa t ka louvri ak koneksyon ou."));});}

function waysOwn(ul){var s=st(),list=h("ul.cu-own",{id:"cu-own"});
  own().forEach(function(x){var v=String(x[2]||""),set=!!v,tail=x[0]==="searx"?v:(v.length>4?"•••• "+v.slice(-4):"••••");
    list.appendChild(h("li",{"data-set":set?"1":"0"},[h("b",{text:x[1]}),h("span.small.muted",{text:set?tail:T("Not set","Aucune","Pa gen")})]));});
  ul.appendChild(way("own",T("Where they are","Où elles sont","Ki kote yo ye"),
    T("Each is kept in Clavis’s settings on this device and sent only to its own source. Only their last letters are shown here.","Chacune est gardée dans les réglages de Clavis sur cet appareil et n’est envoyée qu’à sa propre source. Seules leurs dernières lettres sont montrées ici.","Chak rete nan reglaj Clavis sou aparèy sa a epi yo voye l sèlman bay pwòp sous li. Se sèlman dènye lèt yo ki parèt isit la."),
    null,[key(T("Change them in Settings","Les changer dans les réglages","Chanje yo nan Reglaj"),function(){LV.go("settings",{room:"search",sec:"scholarly"});},"","cu-own-set","go")],"cu-w-own",list));
  ul.appendChild(way("refresh",T("A new one from its maker","Une nouvelle chez son fabricant","Yon nouvo kote moun ki fè l"),
    T("A key forgotten or lost is never a door shut: Brave gives a new Search key from your account with them, OpenAlex gives its key again at openalex.org and Marginalia by e-mail, and your SearXNG is wherever you set it up.","Une clé oubliée ou perdue n’est jamais une porte fermée : Brave donne une nouvelle clé Search depuis votre compte chez eux, OpenAlex redonne la sienne sur openalex.org et Marginalia par e-mail, et votre SearXNG est là où vous l’avez installé.","Yon kle ou bliye oswa pèdi pa janm yon pòt fèmen: Brave bay yon nouvo kle Search nan kont ou genyen kote yo, OpenAlex bay pa l ankò sou openalex.org ak Marginalia pa imèl, epi SearXNG ou a la kote ou te enstale l la."),
    true,[UI.link(T("Brave Search keys","Clés Brave Search","Kle Brave Search"),"https://brave.com/search/api/","small ghost")],"cu-w-again"));
  ul.appendChild(way("lock",T("Sealed with your settings","Scellées avec vos réglages","Sele ak reglaj ou yo"),
    s.guest?T("As a guest, Clavis keeps them in plain on this device. Protect Clavis and they are sealed with everything else.","En invité, Clavis les garde en clair sur cet appareil. Protégez Clavis et elles sont scellées avec tout le reste.","Kòm envite, Clavis kenbe yo san sele sou aparèy sa a. Pwoteje Clavis epi yo sele ak tout lòt bagay."):
      T("Your sign-in seals them with the rest of Clavis’s settings (AES-256-GCM).","Votre connexion les scelle avec le reste des réglages de Clavis (AES-256-GCM).","Koneksyon ou sele yo ak rès reglaj Clavis yo (AES-256-GCM)."),
    !s.guest,s.guest?[key(T("Protect Clavis","Protéger Clavis","Pwoteje Clavis"),protect,"","cu-protect3","signin")]:null,"cu-w-sealed"));}

/* ---------- my recovery sheet: printed or saved; no password is ever written on it ---------- */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c];});}
function sheetHtml(words,user){var w=words?String(words).split(" "):null,keys=model();
  var cells="";for(var i=0;i<10;i++)cells+='<li><span>'+(i+1)+'</span><b>'+(w?esc(w[i]||""):"")+'</b></li>';
  var where=keys.map(function(x){return '<li><b>'+esc(x.name)+'</b>: '+esc(x.k==="signin"?T("its ten words, above; the Status panel, under the Online key.","ses dix mots, ci-dessus ; le panneau Statut, sous la touche En ligne.","dis mo li yo, anwo a; panno Estati a, anba bouton Konekte a."):
    x.k==="backup"?T("each backup’s own phrase; a sealed copy of each in Custodia, inside your sign-in.","la phrase propre à chaque sauvegarde ; une copie scellée de chacune dans Custodia, dans votre connexion.","fraz pwòp chak sovgad; yon kopi sele chak nan Custodia, anndan koneksyon ou."):
    T("from their makers again; kept in Clavis’s settings.","à nouveau chez leurs fabricants ; gardées dans les réglages de Clavis.","ankò kote moun ki fè yo; yo kenbe nan reglaj Clavis."))+'</li>';}).join("");
  return '<div class="cu-print-sheet"><h1>Clavis · '+esc(T("Recovery sheet","Feuille de secours","Fèy rekiperasyon"))+'</h1><p class="d">'+esc(day(Date.now()))+(user?' · '+esc(user):'')+'</p>'
    +'<h2>'+esc(T("The ten recovery words of your sign-in","Les dix mots de secours de votre connexion","Dis mo pou rekipere koneksyon ou"))+'</h2><ol class="w">'+cells+'</ol>'
    +'<h2>'+esc(T("Where each key’s ways back are","Où sont les chemins de retour de chaque clé","Ki kote chemen pou tounen chak kle ye"))+'</h2><ul>'+where+'</ul>'
    +'<p class="n">'+esc(T("No password is written on this sheet. Keep it away from this device, somewhere only you can reach.","Aucun mot de passe n’est écrit sur cette feuille. Gardez-la loin de cet appareil, là où vous seul pouvez l’atteindre.","Pa gen modpas ki ekri sou fèy sa a. Kenbe l lwen aparèy sa a, kote se ou sèl ki ka rive."))+'</p></div>';}
var PRINT_CSS="body{font:14px/1.5 Georgia,serif;color:#111;margin:2rem}.cu-print-sheet h1{font-size:1.6rem;margin:0 0 .2rem}.cu-print-sheet .d{color:#555;margin:0 0 1.2rem}.cu-print-sheet h2{font-size:1rem;margin:1.2rem 0 .5rem}"
  +".cu-print-sheet ol.w{display:grid;grid-template-columns:repeat(2,1fr);gap:.5rem 1.5rem;list-style:none;padding:0;margin:0}.cu-print-sheet ol.w li{display:flex;gap:.6rem;align-items:baseline;border-bottom:1px solid #999;min-height:1.9rem}"
  +".cu-print-sheet ol.w span{color:#777;min-width:1.4rem}.cu-print-sheet ol.w b{font:600 1.05rem monospace}.cu-print-sheet ul{padding-left:1.1rem}.cu-print-sheet .n{margin-top:1.4rem;font-style:italic}";
function page(html){return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Clavis</title><style>'+PRINT_CSS+'</style></head><body>'+html+'</body></html>';}
function segTo(g,v){[].forEach.call(g.querySelectorAll(".key"),function(k){k.setAttribute("aria-pressed",k.getAttribute("data-v")===v?"true":"false");});}
function sheet(){var s=st(),l=L(),words=null,prev=h("div.cu-sheetprev",{id:"cu-sheetprev"});
  function draw(){prev.innerHTML=sheetHtml(words,s.user||"");}
  function mark(){var c=C();c.sheetAt=Date.now();save(c);redraw();}
  var seg=UI.seg([["boxes",T("Boxes to write them in","Des cases pour les écrire","Bwat pou ekri yo")],["words",T("My ten words","Mes dix mots","Dis mo mwen yo")]],"boxes",function(v){
    if(v!=="words"){words=null;draw();return;}
    /* the group marks the pressed key after this returns, so the boxes are marked again just after */
    if(s.guest||!s.words||!l||!l.recoveryWords){setTimeout(function(){segTo(seg,"boxes");},0);LV.toast(T("Your sign-in keeps no ten words to show.","Votre connexion ne garde aucun mot à montrer.","Koneksyon ou pa kenbe dis mo pou montre."));return;}
    l.recoveryWords(T("Your ten words on the sheet","Vos dix mots sur la feuille","Dis mo ou yo sou fèy la"),PWT()).then(function(w){if(!w){segTo(seg,"boxes");return;}words=w;draw();},function(){segTo(seg,"boxes");});},
    T("What the sheet holds","Ce que tient la feuille","Sa fèy la genyen"));
  seg.id="cu-sheet-what";draw();
  var body=[h("p.small",{text:T("Print it, or save it as a page to print later. Keep it away from this device. No password is ever written on it.","Imprimez-la, ou enregistrez-la comme une page à imprimer plus tard. Gardez-la loin de cet appareil. Aucun mot de passe n’y est jamais écrit.","Enprime l, oswa anrejistre l tankou yon paj pou enprime pita. Kenbe l lwen aparèy sa a. Pa janm gen modpas ki ekri sou li.")}),
    seg,prev,h("div.cu-acts",null,[UI.key(T("Print","Imprimer","Enprime"),function(){var w=null;try{w=window.open("","_blank");}catch(e){}
        if(w&&w.document){w.document.write(page(prev.innerHTML));w.document.close();try{w.focus();w.print();}catch(e){}mark();}
        else LV.toast(T("This window cannot print here. Save the sheet, then print it.","Cette fenêtre ne peut pas imprimer ici. Enregistrez la feuille, puis imprimez-la.","Fenèt sa a pa ka enprime isit la. Anrejistre fèy la, epi enprime l."));},"small",{id:"cu-print"}),
      UI.key(T("Save as a page","Enregistrer comme page","Anrejistre tankou yon paj"),function(){LV.download("clavis-recovery-sheet.html",page(prev.innerHTML),"text/html");mark();},"small",{id:"cu-save"})])];
  UI.sheet({title:T("My recovery sheet","Ma feuille de secours","Fèy rekiperasyon mwen"),body:body,cls:"cu-sheet-panel"});}

LV.custodia={kept:kept,forFile:forFile,phraseFor:phraseFor,count:function(){return C().backups.length;},keeps:function(){return C().keep!==false&&inHand();},model:model,open:function(k){LV.go("custodia",{key:k||null});}};
try{var l0=L();if(l0&&l0.on)l0.on(function(){tidy();redraw();});}catch(e){}
})();
