/* CLAVIS | Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED. See LICENCE.txt.
   Build 224: the language list, opened from a key, as every app of the family has it (Ingenium's modules/r441.js and r444.js, Lakay's
   33-lang.js, Iter's 20-lang.js), written again here as Clavis's own: no other app's code is loaded or called.
   The owner's words (1 January 2027): "Clavis's language list should be a drop down list panel that is like the other apps and not this
   weird layout. I don't like it. Don't change my designs."
   So wherever Clavis chose its language with a row of keys (the door's top left corner, the Menu, Display), one key now stands in that
   place, with the flag and the name of the language in use. Pressed, the list opens beside it: each language in its own words, with its
   name in the language in use beneath; the rows lie flat on the list's paper and rise under the pointer, and sink when pressed; the chosen
   language sits on a soft seat, which glides to a new choice while its tick draws itself; Clavis takes the language, the list says its
   words in it for a moment, and closes. A letter finds a language (D: Deutsch; K: Kreyòl; the same letter again goes on to the next);
   the arrows, Home and End move through it; Escape or Tab closes it, a press outside it too. Once a language is chosen, the flag turns like
   a coin. One column holds the nine. By Day and by Night in Clavis's own paper, lavender and gold (clavis.css); when Clavis is still,
   nothing moves. The flags are the family's flat drawings, carried in the page, so they look the same on a Mac, on Windows (which draws no
   flags of its own) and on a tablet. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,UI=LV.ui,W=window,D=document;

/* ---------- the flags, flat, each its own small drawing (the family's, as Ingenium and Phaistos draw them) ---------- */
var F={
  "en-US":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#fff"/><rect y="0.0" width="60" height="3.077" fill="#B22234"/><rect y="6.154" width="60" height="3.077" fill="#B22234"/><rect y="12.308" width="60" height="3.077" fill="#B22234"/><rect y="18.462" width="60" height="3.077" fill="#B22234"/><rect y="24.615" width="60" height="3.077" fill="#B22234"/><rect y="30.769" width="60" height="3.077" fill="#B22234"/><rect y="36.923" width="60" height="3.077" fill="#B22234"/><rect width="24.0" height="21.538" fill="#3C3B6E"/><path d="M1.99 2.16h.01M5.97 2.16h.01M9.95 2.16h.01M13.93 2.16h.01M17.91 2.16h.01M21.88 2.16h.01M3.98 4.32h.01M7.96 4.32h.01M11.94 4.32h.01M15.92 4.32h.01M19.89 4.32h.01M1.99 6.48h.01M5.97 6.48h.01M9.95 6.48h.01M13.93 6.48h.01M17.91 6.48h.01M21.88 6.48h.01M3.98 8.64h.01M7.96 8.64h.01M11.94 8.64h.01M15.92 8.64h.01M19.89 8.64h.01M1.99 10.8h.01M5.97 10.8h.01M9.95 10.8h.01M13.93 10.8h.01M17.91 10.8h.01M21.88 10.8h.01M3.98 12.96h.01M7.96 12.96h.01M11.94 12.96h.01M15.92 12.96h.01M19.89 12.96h.01M1.99 15.12h.01M5.97 15.12h.01M9.95 15.12h.01M13.93 15.12h.01M17.91 15.12h.01M21.88 15.12h.01M3.98 17.28h.01M7.96 17.28h.01M11.94 17.28h.01M15.92 17.28h.01M19.89 17.28h.01M1.99 19.44h.01M5.97 19.44h.01M9.95 19.44h.01M13.93 19.44h.01M17.91 19.44h.01M21.88 19.44h.01" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>',
  en:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><clipPath id="c"><path d="M30,20h30v20zv20h-30zh-30v-20zv-20h30z"/></clipPath><rect width="60" height="40" fill="#012169"/><path d="M0,0L60,40M60,0L0,40" stroke="#fff" stroke-width="8"/><path d="M0,0L60,40M60,0L0,40" clip-path="url(#c)" stroke="#C8102E" stroke-width="5.4"/><path d="M30,0v40M0,20h60" stroke="#fff" stroke-width="13.3"/><path d="M30,0v40M0,20h60" stroke="#C8102E" stroke-width="8"/></svg>',
  fr:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="10" height="20" fill="#0055A4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#EF4135"/></svg>',
  ht:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="30" height="10" fill="#00209F"/><rect y="10" width="30" height="10" fill="#D21034"/><rect x="10.4" y="6.3" width="9.2" height="7.4" fill="#fff"/><path d="M15 8c-1.7 0-2.8.8-3.1 1.6 1.1-.5 2.1-.6 3.1-.3 1-.3 2-.2 3.1.3C17.8 8.8 16.7 8 15 8z" fill="#016A16"/><rect x="14.7" y="9.1" width=".6" height="2.9" fill="#016A16"/><rect x="11.6" y="10.6" width="1.7" height="1.3" fill="#00209F"/><rect x="16.7" y="10.6" width="1.7" height="1.3" fill="#D21034"/><rect x="11.4" y="12" width="7.2" height="1.1" fill="#016A16"/></svg>',
  es:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/><rect x="7.3" y="6.6" width="5" height="1" rx=".4" fill="#AD1519"/><path d="M7.6 7.9h4.4v2.6c0 1.3-1 2.1-2.2 2.1s-2.2-.8-2.2-2.1z" fill="#AD1519"/><path d="M9.8 7.9h2.2v2.6c0 1.3-1 2.1-2.2 2.1z" fill="#C8B100"/></svg>',
  pt:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="30" height="20" fill="#009C3B"/><path d="M15 2.4 27.4 10 15 17.6 2.6 10z" fill="#FFDF00"/><circle cx="15" cy="10" r="4.5" fill="#002776"/><path d="M10.7 9.1c3-.6 6.2-.1 8.8 1.6l-.3.8c-2.5-1.6-5.6-2.1-8.4-1.5z" fill="#fff"/></svg>',
  it:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#CE2B37"/></svg>',
  nl:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#AE1C28"/><rect y="6.67" width="30" height="6.66" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#21468B"/></svg>',
  de:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#000"/><rect y="6.67" width="30" height="6.66" fill="#DD0000"/><rect y="13.33" width="30" height="6.67" fill="#FFCE00"/></svg>'};
var GLOBE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5s1.3-6.1 3.9-8.5z"/></svg>';
var TICK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6"/></svg>';

/* each language's name in the language in use, shown under every row but the chosen one (the family's lists do the same; Lakay's names) */
var IN={
  en:{en:"British English","en-US":"American English",fr:"French",ht:"Haitian Creole",es:"Spanish",pt:"Portuguese",it:"Italian",nl:"Dutch",de:"German"},
  fr:{en:"Anglais britannique","en-US":"Anglais américain",fr:"Français",ht:"Créole haïtien",es:"Espagnol",pt:"Portugais",it:"Italien",nl:"Néerlandais",de:"Allemand"},
  ht:{en:"Angle britanik","en-US":"Angle ameriken",fr:"Fransè",ht:"Kreyòl ayisyen",es:"Panyòl",pt:"Pòtigè",it:"Italyen",nl:"Olandè",de:"Alman"},
  es:{en:"Inglés británico","en-US":"Inglés estadounidense",fr:"Francés",ht:"Criollo haitiano",es:"Español",pt:"Portugués",it:"Italiano",nl:"Neerlandés",de:"Alemán"},
  pt:{en:"Inglês britânico","en-US":"Inglês americano",fr:"Francês",ht:"Crioulo haitiano",es:"Espanhol",pt:"Português",it:"Italiano",nl:"Holandês",de:"Alemão"},
  it:{en:"Inglese britannico","en-US":"Inglese americano",fr:"Francese",ht:"Creolo haitiano",es:"Spagnolo",pt:"Portoghese",it:"Italiano",nl:"Olandese",de:"Tedesco"},
  nl:{en:"Brits-Engels","en-US":"Amerikaans-Engels",fr:"Frans",ht:"Haïtiaans Creools",es:"Spaans",pt:"Portugees",it:"Italiaans",nl:"Nederlands",de:"Duits"},
  de:{en:"Britisches Englisch","en-US":"Amerikanisches Englisch",fr:"Französisch",ht:"Haitianisches Kreolisch",es:"Spanisch",pt:"Portugiesisch",it:"Italienisch",nl:"Niederländisch",de:"Deutsch"}};
/* the language each code is written in, for the page's readers and its letters */
var TAG={en:"en-GB","en-US":"en-US",fr:"fr",ht:"ht",es:"es",pt:"pt-BR",it:"it",nl:"nl",de:"de"};

function still(){try{return !!(LV.still&&LV.still());}catch(e){return false;}}
function own(c){for(var i=0;i<LV.LANGS.length;i++)if(LV.LANGS[i][0]===c)return LV.LANGS[i][1];return c;}
function said(c){var n=own(c);return T("Language: "+n,"Langue : "+n,"Lang: "+n,LV.w("Language: {0}",n));}
function flag(c){var s=D.createElement("span");s.className="cv-flag";s.setAttribute("aria-hidden","true");var svg=F[c];
  if(svg){var im=new Image();im.alt="";im.draggable=false;try{im.decoding="async";}catch(e){}im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);s.appendChild(im);}
  else{s.classList.add("cv-flag-globe");s.innerHTML=GLOBE;}return s;}

/* ---------- a key: the flag of the language in use (at the door and on the top bar, as the family's apps have it), or the flag and the
   language's name (in the Menu and under Display, as Lakay's settings have it); pressed, the list opens beside it ---------- */
var KEYS=[],pop=null,grid=null,seat=null,title=null,say=null,foot=null,from=null,fromId="",shutT=0,chooseT=[],chosenAt=0,LAST={};
UI.langKey=function(id,onLang,cls,named){
  var c=LV.code(),was=LAST[id],turn=!!was&&was!==c&&Date.now()-chosenAt<2000&&!still();
  var n=named?h("span.cv-lk-n",{text:own(turn?was:c),lang:TAG[turn?was:c]||c}):null,f=flag(turn?was:c);
  var k=h("button.key.small.cv-lk"+(named?".cv-lk-named":".cv-lk-flag")+(cls?"."+cls.split(" ").join("."):""),{type:"button",id:id,translate:"no","aria-haspopup":"dialog","aria-expanded":"false",
    "aria-controls":"cvLangPop","aria-label":said(c),"data-tip":said(c)},n?[f,n]:[f]);
  k.__onLang=onLang||null;LAST[id]=c;
  k.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();if(isOpen()&&from===k)close(true);else open(k);});
  k.addEventListener("keydown",function(e){if((e.key==="ArrowDown"||e.key==="ArrowUp")&&!(isOpen()&&from===k)){e.preventDefault();open(k);}});
  /* drawn again just after a language was chosen in the list: the old flag turns edge on and comes round as the new one */
  if(turn){k.classList.add("lp-turn");
    setTimeout(function(){var f2=flag(c);k.replaceChild(f2,f);if(n){n.textContent=own(c);n.lang=TAG[c]||c;}},190);
    setTimeout(function(){k.classList.remove("lp-turn");},460);}
  KEYS=KEYS.filter(function(x){return x.isConnected;});KEYS.push(k);
  return k;};

/* ---------- the list ---------- */
function isOpen(){return !!(pop&&!pop.hidden&&!pop.classList.contains("lp-shut"));}
function words(){title.textContent=T("Language","Langue","Lang");
  say.textContent=T("Clavis’s words in the language you choose","Les mots de Clavis dans la langue que vous choisissez","Mo Clavis yo nan lang ou chwazi a");
  foot.textContent=T("Until you choose one, Clavis uses this device’s own language if Clavis has it, and English if not.","Tant que vous n’en choisissez aucune, Clavis utilise la langue de cet appareil si Clavis l’a, et l’anglais sinon.","Toutotan ou pa chwazi youn, Clavis sèvi ak lang aparèy sa a si Clavis genyen l, sinon angle.");
  pop.setAttribute("lang",LV.tag?LV.tag():LV.code());}
function build(){if(pop&&pop.isConnected)return pop;
  title=h("div.cv-lp-title#cvLangPopT");say=h("p.cv-lp-say");foot=h("p.cv-lp-foot");
  grid=h("div.cv-lp-grid",{role:"listbox","aria-labelledby":"cvLangPopT"});
  pop=h("div#cvLangPop",{role:"dialog","aria-labelledby":"cvLangPopT",translate:"no"},[h("div.cv-lp-head",null,[h("span.cv-lp-globe",{"aria-hidden":"true",html:GLOBE}),title]),say,grid,foot]);
  pop.hidden=true;
  grid.addEventListener("keydown",nav);
  grid.addEventListener("pointerdown",function(e){var r=e.target.closest&&e.target.closest(".cv-lp-row");if(!r||(e.button!=null&&e.button!==0))return;r.classList.add("cv-lp-down");});
  ["pointerup","pointercancel","pointerleave"].forEach(function(nm){grid.addEventListener(nm,function(){[].forEach.call(grid.querySelectorAll(".cv-lp-down"),function(r){r.classList.remove("cv-lp-down");});});});
  D.body.appendChild(pop);return pop;}
/* the name under each row: its name in the language in use; none under the chosen one, nor where the two are the same */
function second(c,cur){if(c===cur)return "";var t=(IN[LV.lang()]||IN.en)[c]||"";return t&&t!==own(c)?t:"";}
function rows(){var cur=LV.code();grid.textContent="";
  seat=h("span.cv-lp-seat",{"aria-hidden":"true"});grid.appendChild(seat);
  LV.LANGS.forEach(function(o,i){var c=o[0];
    var b=h("button.cv-lp-row",{type:"button",role:"option","data-lang":c,lang:TAG[c]||c,translate:"no","aria-selected":c===cur?"true":"false",tabindex:c===cur?"0":"-1"},
      [flag(c),h("span.cv-lp-txt",null,[h("span.cv-lp-n",{text:o[1]}),h("span.cv-lp-e")]),h("span.cv-lp-tick",{"aria-hidden":"true",html:TICK})]);
    b.style.setProperty("--i",String(i));b.__find=[o[1],(IN.en[c]||""),second(c,"")].map(plain);
    b.addEventListener("click",function(){choose(c);});
    grid.appendChild(b);});
  subs();}
/* the second names, in the language in use (again while the list says its words in a newly chosen language) */
function subs(){if(!grid)return;var cur=LV.code(),tag=LV.tag?LV.tag():cur;
  [].forEach.call(grid.querySelectorAll(".cv-lp-row"),function(b){var e=b.querySelector(".cv-lp-e"),t=second(b.getAttribute("data-lang"),cur);
    if(e.textContent!==t)e.textContent=t;e.setAttribute("lang",tag);});}
function plain(s){try{return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}catch(e){return String(s||"").toLowerCase();}}
/* the seat lies under the chosen row; it glides when the choice changes */
function placeSeat(glide){if(!seat)return;var on=grid.querySelector('.cv-lp-row[aria-selected="true"]');if(!on){seat.style.opacity="0";return;}
  if(!glide){var rs=[].slice.call(grid.querySelectorAll(".cv-lp-row"));seat.style.setProperty("--i",String(Math.max(0,rs.indexOf(on))));}
  var q=!glide||still();if(q)seat.style.transition="none";
  seat.style.width=on.offsetWidth+"px";seat.style.height=on.offsetHeight+"px";seat.style.transform="translate("+on.offsetLeft+"px,"+on.offsetTop+"px)";seat.style.opacity="1";
  if(q){void seat.offsetWidth;seat.style.transition="";}}
/* beside the key that opened it: below it when there is room, else above it, never off the window */
function place(k){var r=k.getBoundingClientRect(),vw=W.innerWidth||D.documentElement.clientWidth,vh=W.innerHeight||D.documentElement.clientHeight;
  pop.style.maxHeight="";pop.style.visibility="hidden";pop.hidden=false;pop.classList.remove("lp-open","lp-shut");
  var ph=pop.offsetHeight,w=pop.offsetWidth,below=vh-r.bottom-16,above=r.top-16,up=ph>below&&above>below,room=up?above:below;
  if(ph>room){pop.style.maxHeight=Math.max(180,Math.floor(room))+"px";ph=pop.offsetHeight;}
  var top=up?Math.max(8,r.top-8-ph):Math.min(vh-8-ph,r.bottom+8),left=(r.left+r.width/2>vw/2)?r.right-w:r.left;
  left=Math.max(8,Math.min(vw-8-w,left));
  pop.style.top=Math.round(top)+"px";pop.style.left=Math.round(left)+"px";pop.classList.toggle("lp-up",up);
  pop.style.transformOrigin=Math.round(Math.max(12,Math.min(w-12,r.left+r.width/2-left)))+"px "+(up?"100%":"0");
  pop.style.visibility="";}
function open(k){if(!k)return;build();clearTimeout(shutT);chooseT.forEach(clearTimeout);chooseT=[];
  from=k;fromId=k.id||"";pop.classList.toggle("lp-door",!!(k.closest&&k.closest(".door157")));
  words();rows();place(k);placeSeat(false);
  if(!still()){void pop.offsetWidth;pop.classList.add("lp-open");}
  KEYS.forEach(function(x){x.setAttribute("aria-expanded",x===k?"true":"false");});
  setTimeout(function(){var on=grid.querySelector('[aria-selected="true"]')||grid.querySelector(".cv-lp-row");if(on&&isOpen())try{on.focus({preventScroll:true});}catch(e){on.focus();}
    if(on&&on.scrollIntoView)try{on.scrollIntoView({block:"nearest"});}catch(e){}},40);}
/* back to the key that opened the list, or to the one drawn in its place once the language changed */
function keyNow(){if(from&&from.isConnected)return from;var k=fromId?D.getElementById(fromId):null;return k&&k.isConnected?k:null;}
function close(back){if(!pop||pop.hidden)return;chooseT.forEach(clearTimeout);chooseT=[];
  KEYS=KEYS.filter(function(x){return x.isConnected;});KEYS.forEach(function(x){x.setAttribute("aria-expanded","false");});
  var k=keyNow();if(back&&k)try{k.focus({preventScroll:true});}catch(e){}
  if(still()||pop.classList.contains("lp-shut")){pop.hidden=true;pop.classList.remove("lp-open","lp-shut");return;}
  pop.classList.remove("lp-open");void pop.offsetWidth;pop.classList.add("lp-shut");clearTimeout(shutT);
  shutT=setTimeout(function(){pop.hidden=true;pop.classList.remove("lp-shut");},160);}
/* a choice: the seat glides to it and its tick draws itself; Clavis takes the language; the list says its words in it, and closes */
function apply(c){var k=from,fn=k&&k.__onLang;chosenAt=Date.now();try{if(fn)fn(c);else UI.setLang(c);}catch(e){if(LV.err)LV.err(e,"language");}}
function choose(c){var was=LV.code();if(!isOpen()){if(c!==was)apply(c);return;}
  if(c===was){close(true);return;}
  [].forEach.call(grid.querySelectorAll(".cv-lp-row"),function(r){var on=r.getAttribute("data-lang")===c;r.setAttribute("aria-selected",on?"true":"false");r.tabIndex=on?0:-1;});
  placeSeat(true);
  var q=still();
  chooseT.push(setTimeout(function(){apply(c);if(pop&&!pop.hidden){words();subs();}},q?0:200));
  chooseT.push(setTimeout(function(){close(true);},q?150:640));}
var typed="",typedAt=0;
function nav(e){var rs=[].slice.call(grid.querySelectorAll(".cv-lp-row"));if(!rs.length)return;var i=rs.indexOf(D.activeElement),j=-1;
  if(e.key==="ArrowDown"||e.key==="ArrowRight")j=i<0?0:Math.min(rs.length-1,i+1);else if(e.key==="ArrowUp"||e.key==="ArrowLeft")j=i<0?0:Math.max(0,i-1);
  else if(e.key==="Home")j=0;else if(e.key==="End")j=rs.length-1;
  else if(e.key==="Tab"){e.preventDefault();close(true);return;}
  /* a letter finds a language by its own name first (D: Deutsch), then by its English name or its name in the language in use (G: German,
     so Deutsch too); the same letter again goes on to the next that it finds (D again: Dutch, so Nederlands) */
  else if(e.key&&e.key.length===1&&/\S/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){var now=Date.now();typed=(now-typedAt>800?"":typed)+plain(e.key);typedAt=now;
    var mine=function(r){return r.__find[0].indexOf(typed)===0;},other=function(r){return !mine(r)&&r.__find.slice(1).some(function(f){return !!f&&f.indexOf(typed)===0;});};
    var hits=rs.filter(mine).concat(rs.filter(other)),at=hits.indexOf(rs[i]);
    if(hits.length)j=rs.indexOf(typed.length===1?hits[(at+1)%hits.length]:(at>=0?rs[i]:hits[0]));}
  if(j>=0){e.preventDefault();rs.forEach(function(r,m){r.tabIndex=m===j?0:-1;});rs[j].focus();if(rs[j].scrollIntoView)try{rs[j].scrollIntoView({block:"nearest"});}catch(x){}}}
/* Escape closes the list alone (not the door or the sheet beneath it); a press outside it closes it */
W.addEventListener("keydown",function(e){if(e.key==="Escape"&&isOpen()){e.stopImmediatePropagation();e.stopPropagation();e.preventDefault();close(true);}},true);
D.addEventListener("pointerdown",function(e){if(!isOpen())return;var t=e.target;if(t&&t.closest&&(t.closest("#cvLangPop")||KEYS.some(function(k){return k.contains(t);})))return;close(false);},true);
var moveT=0;
function follow(){if(!isOpen())return;var k=keyNow();if(!k||!k.getClientRects().length){close(false);return;}place(k);placeSeat(false);}
W.addEventListener("resize",function(){if(isOpen())follow();});
/* a sheet or a page scrolled beneath the list: the list keeps beside its key */
D.addEventListener("scroll",function(e){if(!isOpen()||(pop&&pop.contains(e.target)))return;cancelAnimationFrame(moveT);moveT=requestAnimationFrame(follow);},true);
/* the flag and the name of every key follow the language, wherever it is chosen */
if(LV.on)LV.on("settings",function(k){if(k!=="lang")return;var c=LV.code();
  KEYS=KEYS.filter(function(x){return x.isConnected;});
  KEYS.forEach(function(x){var n=x.querySelector(".cv-lk-n"),f=x.querySelector(".cv-flag");if(x.getAttribute("aria-label")!==said(c)){if(n){n.textContent=own(c);n.lang=TAG[c]||c;}if(f)x.replaceChild(flag(c),f);}
    x.setAttribute("aria-label",said(c));x.setAttribute("data-tip",said(c));LAST[x.id]=c;});});
/* for the tests and the tour: open the list beside a key, choose, close; the flags carried */
UI.langList={open:open,close:close,choose:choose,isOpen:isOpen,from:function(){return from;},flags:function(){return Object.keys(F);}};
})();
