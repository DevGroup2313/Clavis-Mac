/* CLAVIS · THE SUPPORTS. The family's own, carried whole: the 💭 thoughts panel (a thought caught without leaving the
   search, sent later to "Search it now" or "Search it later") and Ingenium's quiet screen. And Clavis's own, for a mind
   that follows one link to the next: the question you came with kept in view, the Clepsydra counting the minutes of a
   search, a gentle time check that asks whether you found it and offers to put the rest aside, and a chaptered tour. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,$=LV.$,UI=LV.ui,SP=LV.support={};

/* ---------- a search session: the question you came with, and its minutes ---------- */
var SK="clavis_session",SMAP="clavis_sessions";
function loadS(){try{var s=JSON.parse(localStorage.getItem(SK)||"null");if(s&&Date.now()-s.lastAt<30*6e4)return s;}catch(e){}return null;}
function saveS(){try{if(LV.session)localStorage.setItem(SK,JSON.stringify(LV.session));}catch(e){}}
function remember(){try{var m=JSON.parse(localStorage.getItem(SMAP)||"{}")||{};if(LV.session&&LV.session.intent)m[LV.session.id]=LV.session.intent;
  var ks=Object.keys(m);if(ks.length>80)ks.slice(0,ks.length-80).forEach(function(k){delete m[k];});localStorage.setItem(SMAP,JSON.stringify(m));}catch(e){}}
LV.session=loadS();
SP.intentOf=function(id){try{return (JSON.parse(localStorage.getItem(SMAP)||"{}")||{})[id]||"";}catch(e){return "";}};
SP.searched=function(q){var now=Date.now();if(!LV.session||now-LV.session.lastAt>30*6e4||LV.session.found)LV.session={id:LV.uid("s"),start:now,lastAt:now,active:0,intent:q,found:false,checks:0};
  LV.session.lastAt=now;saveS();remember();clock();};
SP.inSearch=function(){if(LV.session){LV.session.lastAt=Date.now();saveS();}};
SP.intentLine=function(q){if(!LV.S.pinQuestion||!LV.session||LV.session.found)return h("span",{hidden:true});var s=LV.session;
  var inp=h("input",{type:"text",value:s.intent||q,"aria-label":T("What you came for","Ce que vous cherchiez"),on:{change:function(){s.intent=inp.value.trim()||q;saveS();remember();}}});
  return h("div.intent",{id:"intent"},[h("span",{"aria-hidden":"true",text:"🎯"}),h("b",{text:T("You came for:","Vous cherchiez :")}),inp,
    UI.key(T("✓ Found it","✓ Trouvé"),function(){SP.found();},"tiny",{id:"intent-found"})]);};
SP.found=function(){if(!LV.session)return;LV.session.found=true;saveS();var i=$("intent");if(i)i.remove();clock();
  LV.toast(T("Found. Well searched.","Trouvé. Bien cherché."));LV.hist.add({kind:"found",title:LV.session.intent});hideNudge();};
SP.aside=function(){var q=(LV.session&&LV.session.intent)||(LV.route().p.q)||"";if(q)LV.later.add({q:q,from:"aside"});if(LV.session){LV.session.found=true;saveS();}hideNudge();clock();
  LV.toast(T("Put aside. It waits for you on the home page.","Mis de côté. Il vous attend sur la page d’accueil."));LV.go("home");};

/* the Clepsydra: minutes of searching, counted only while the page is in front of you */
var TICK=30000;
setInterval(function(){var s=LV.session;if(!s||s.found||document.hidden)return;if(Date.now()-s.lastAt>30*6e4)return;s.active=(s.active||0)+TICK;saveS();clock();check();},TICK);
function mins(){return LV.session&&!LV.session.found?Math.floor((LV.session.active||0)/6e4):0;}
/* build 140: the hourglass carries only the Clepsydra, as in Carpe Diem and Ingenium (its ring and its countdown are drawn by SP.clepPill
   in src/side.js); the minutes of a search are still counted here for the time check that Display offers */
function clock(){if(SP.clepPill)SP.clepPill();}
SP.mins=mins;SP.clockRefresh=clock;
SP.restart=function(){LV.session=null;try{localStorage.removeItem(SK);}catch(e){}clock();};
function check(){var every=+LV.S.timeCheck||0,s=LV.session;if(!every||!s||s.found)return;var m=mins();if(m>=every*((s.checks||0)+1)&&!$("nudge")&&!(QS&&QS.isOpen())){s.checks=(s.checks||0)+1;saveS();nudge(m);}}
function hideNudge(){var n=$("nudge");if(n)n.remove();}
function nudge(m){var s=LV.session,n=h("section.nudge#nudge",{role:"dialog","aria-labelledby":"nudge-t","aria-describedby":"nudge-d"},[
  h("h3#nudge-t",{text:LV.plural(m,"minute","minutes","minute","minutes")+T(" of searching"," de recherche")}),
  h("p#nudge-d",null,[T("You came for: ","Vous cherchiez : "),h("b",{text:s.intent||"…"}),T(". Did you find it?",". L’avez-vous trouvé ?")]),
  h("div.acts",null,[UI.key(T("Yes, found it","Oui, trouvé"),function(){SP.found();},"small primary"),UI.key(T("Still looking","Je cherche encore"),function(){hideNudge();},"small"),
    UI.key(T("Put the rest aside","Mettre le reste de côté"),function(){SP.aside();},"small gold"),UI.key(T("A quiet minute","Une minute au calme"),function(){hideNudge();SP.quiet();},"small ghost")])]);
  n.addEventListener("keydown",function(e){if(e.key==="Escape")hideNudge();});document.body.appendChild(n);}
/* the Clepsydra's card (the focus clock and Custodia, as Ingenium's) is drawn in side.js */

/* ---------- the thoughts panel (shared), in Clavis's onyx and gold ---------- */
var TCK="clavis_thoughts",box=(function(){try{var a=JSON.parse(localStorage.getItem(TCK)||"[]");return Array.isArray(a)?a:[];}catch(e){return [];}})();
var TC=null,QS=null;
function PLACES(){return [
  {key:"search",label:T("🔎 Search it now","🔎 Le chercher maintenant"),word:T("a search","une recherche"),run:function(it){UI.submit(it.t);}},
  {key:"later",label:T("🕘 Search it later","🕘 À chercher plus tard"),word:T("the list for later","la liste pour plus tard"),run:function(it){LV.later.add({q:it.t.slice(0,300),from:"thought"});LV.toast(T("It waits on the home page, for later.","Elle attend sur la page d’accueil, pour plus tard."));}}];}
var QL={day:{bg:"#efe9dc",ink:"#2a2620",orbA:"rgba(248,231,176,.7)",orbB:"rgba(184,134,47,.26)",orbC:"rgba(184,134,47,.05)",glow:"rgba(184,134,47,.14)",keyInk:"#2a2620",keyRim:"rgba(42,38,32,.30)",keyHover:"rgba(42,38,32,.06)",focus:"#8a6424",serif:"'Clavis Cormorant',Georgia,serif"},
  wday:{bg:"#fbf6f8",ink:"#2a2226",orbA:"rgba(244,232,206,.75)",orbB:"rgba(190,156,92,.26)",orbC:"rgba(190,156,92,.05)",glow:"rgba(190,156,92,.14)",keyInk:"#2a2226",keyRim:"rgba(74,44,62,.26)",keyHover:"rgba(74,44,62,.06)",focus:"#7a416f",serif:"'Clavis Cormorant',Georgia,serif"},
  night:{bg:"#0b0b0d",ink:"#e8dfc8",orbA:"rgba(240,211,145,.45)",orbB:"rgba(227,189,105,.22)",orbC:"rgba(227,189,105,.05)",glow:"rgba(227,189,105,.12)",keyInk:"#e8dfc8",keyRim:"rgba(232,223,200,.28)",keyHover:"rgba(232,223,200,.08)",focus:"#e8dfc8",serif:"'Clavis Cormorant',Georgia,serif"},
  anight:{bg:"#120e15",ink:"#f1ebf2",orbA:"rgba(240,226,196,.42)",orbB:"rgba(226,205,160,.22)",orbC:"rgba(226,205,160,.05)",glow:"rgba(226,205,160,.12)",keyInk:"#f1ebf2",keyRim:"rgba(220,200,232,.26)",keyHover:"rgba(220,200,232,.08)",focus:"#e4d2ee",serif:"'Clavis Cormorant',Georgia,serif"}};
SP.init=function(){
  if(window.ThoughtCloud)try{TC=ThoughtCloud.create({app:"clavis",prefix:"clavis_tc_",lang:function(){return LV.lang();},fab:function(){return $("fab-thought");},
    list:function(){return box;},save:function(){try{localStorage.setItem(TCK,JSON.stringify(box));}catch(e){}},toast:function(m){LV.toast(LV.panelsLang?LV.panelsLang.say(m):m);},night:LV.night,
    /* build 224: its times and dates in the five as they write them, and the words that place a thought in the language shown; for Kreyòl the day
       comes first and the hours run to 24, and src/panels_lang.js puts the names of the days and months in Kreyòl */
    locale:function(){return LV.five()?LV.loc():LV.lang()==="ht"?"en-GB":null;},words:function(){var S=LV.vesta5&&LV.vesta5.spheres;return S&&S[LV.lang()]||null;},
    calm:function(){return LV.S.motion!=="full";},quiet:function(){return !!(QS&&QS.isOpen())||!!$("door");},places:PLACES,
    placeholder:function(){return T("A thought, a tangent, something to look up later: let it go","Une pensée, une digression, quelque chose à chercher plus tard : laissez-la aller");},hotkey:true});}catch(e){console.error(e);}
  if(window.QuietScreen)try{var CQ=window.CV_QUIET||null;
    QS=QuietScreen.create({id:"lvQuiet",night:LV.night,still:LV.still,tc:function(){return TC;},
    /* build 126: on the Wisteria day the quiet screen stands on the day's white, not tan, and on the Aubergine night on aubergine; build 128:
       its breathing circle is her Champagne gold (27 November 2026: "Day: Champagne gold · Night: Champagne").
       build 188: version 3 of the screen (shared/quiet_screen.html, Ingenium's): a paper lantern on the water, its light breathing, and across
       the water a city rendered in 3D, Velaris first under the starlit night (the list of the others on its key); its colours are each of
       Clavis's four grounds (shared/quiet_v3/palettes.js), the lantern her Champagne gold */
    look:{get day(){return qlook((LV.S.tintDay||"wisteria")==="wisteria"?"clavisWisteria":"clavisTan",QL.wday);},
      get night(){return qlook((LV.S.tintNight||"aubergine")==="aubergine"?"clavisAubergine":"clavisBlack",QL.anight);}},
    world:"starlit",places:CQ?CQ.places:null,place:"city",
    hold:{toast:function(){return $("lv-toast");},replay:function(t){LV.toast(t);},after:function(){check();}}});}catch(e){console.error(e);}
  LV.tc=TC;LV.qs_=QS;fabs();clock();};
/* build 188: the screen's colours from palettes.js, in Clavis's type */
function qlook(name,fallback){var CQ=window.CV_QUIET,L=CQ&&CQ.looks&&CQ.looks[name];if(!L)return fallback;var o={};for(var k in L)if(L.hasOwnProperty(k))o[k]=L[k];
  o.serif="'Clavis Cormorant',Georgia,serif";return o;}
/* build 188: its words in Clavis's language, set each time it opens; once built, its keys are given the language chosen since */
function qwords(){try{var CQ=window.CV_QUIET,c=LV.lang(),w=CQ&&CQ.words&&(CQ.words[c]||CQ.words.en);if(!w||!QS||!QS.words)return;
  for(var k in w)if(w.hasOwnProperty(k))QS.words[k]=w[k];
  var r=$("lvQuiet");if(!r||r.__qlang===c)return;r.__qlang=c;r.setAttribute("aria-label",w.name);
  var big=r.querySelector(".qsc-big");if(big)big.textContent=w.big;var bk=$("lvQuiet-back");if(bk)bk.textContent=w.back;
  var ct=$("lvQuiet-catch");if(ct)ct.textContent=w.thought;var sk=$("lvQuiet-sound");
  if(sk){var tn=null;for(var i=sk.childNodes.length-1;i>=0;i--)if(sk.childNodes[i].nodeType===3){tn=sk.childNodes[i];break;}if(tn)tn.nodeValue=String(w.sound).replace(/^\S+\s+/,"");}}catch(e){}}
SP.quiet=function(){if(QS){qwords();QS.open();}};

/* ---------- the side buttons, as Carpe Diem has them ---------- */
/* Bare glyphs down the right edge, with no ring, no circle and no blur: 🔔 notifications and reminders, 🕊️ the quiet
   screen, 💭 the thoughts panel, 🌙 day or night, ⏳ the Clepsydra (the focus clock, as Ingenium's and Carpe Diem's),
   🗒️ Schedae (the sticky notes). Carpe Diem's measures: 48 px keys, 36 px glyphs, the lowest 52 px above the foot of
   the window and each 56 px above the last; the bell rings when something waits, the hourglass and the notepad turn
   now and then, and a red count sits on a key that has something for you. The small chevron above them lays them away
   to the right and brings them back, remembered. Only the glyphs move: a button never moves under a reaching hand. */
function glyph(t){return h("span.fg",{"aria-hidden":"true",text:t});}
function fab(id,g,label,fn,extra){var b=h("button.fab#"+id,{type:"button","aria-label":label,title:label,on:fn?{click:fn}:null},[glyph(g)].concat(extra||[]));return b;}
function fabs(){var f=$("fabs");LV.clear(f);var tucked=false;try{tucked=localStorage.getItem("clavis_tuck")==="1";}catch(e){}
  f.classList.toggle("tucked",tucked);
  f.appendChild(h("button.fab-tuck#fab-tuck",{type:"button","aria-label":tucked?T("Show the side buttons","Montrer les boutons","Montre bouton yo"):T("Tuck the side buttons away","Ranger les boutons","Sere bouton yo"),
    title:tucked?T("Show the side buttons","Montrer les boutons","Montre bouton yo"):T("Tuck the side buttons away","Ranger les boutons","Sere bouton yo"),"aria-expanded":tucked?"false":"true",
    on:{click:function(){tucked=!tucked;try{localStorage.setItem("clavis_tuck",tucked?"1":"0");}catch(e){}fabs();var t=$("fab-tuck");if(t)t.focus();}}},tucked?"‹":"›"));
  var col=h("div.fab-col",{"aria-hidden":tucked?"true":null});if(tucked)col.inert=true;f.appendChild(col);
  col.appendChild(fab("fab-bell","🔔",T("Notifications & reminders","Notifications et rappels"),function(){SP.bell&&SP.bell();},[h("span.fab-n#fab-bell-n",{"aria-hidden":"true"})]));
  col.appendChild(fab("fab-quiet","🕊️",T("Quiet screen","Écran calme"),SP.quiet));
  col.appendChild(fab("fab-thought","💭",T("Catch a thought (Ctrl and full stop)","Noter une pensée (Ctrl et point)")));
  col.appendChild(fab("fab-dress",LV.night()?"☀️":"🌙",LV.night()?T("Day","Jour"):T("Night","Nuit"),function(){if(LV.flipDress)LV.flipDress();else LV.set("dress",LV.night()?"day":"night");}));  /* build 126: Auto is kept (LV.flipDress) */
  /* build 140: pressed while the water runs, the hourglass stills it (Reset); pressed while still, it opens the card, as in Ingenium */
  col.appendChild(fab("fab-clock","⏳",T("Clepsydra: the focus clock","Clepsydre : le minuteur de concentration","Klepsid: revèy konsantrasyon an"),function(){if(SP.clockPress)SP.clockPress();else SP.clockSheet();}));
  col.appendChild(fab("fab-notes","🗒️",T("Schedae: sticky notes","Schedae : notes autocollantes","Schedae: ti nòt"),function(){LV.schedae&&LV.schedae.toggle();},[h("span.fab-n#fab-notes-n",{"aria-hidden":"true"})]));
  /* build 137, her words (28 November 2026): "please remove the mic emoji from the side emoji buttons and put Scriba where it actually belongs
     with the other apps": Scriba stands with Tabula, Abacus and Imago, in the Menu's Apps and on the Desk (src/desk.js), and the side column
     keeps only its own keys */
  var th=$("fab-thought");if(th)th.title=T("Catch a thought · Ctrl+.","Noter une pensée · Ctrl+.");
  if(TC)try{TC.wireFab();TC.badge();}catch(e){}clock();SP.bellBadge&&SP.bellBadge();LV.schedae&&LV.schedae.badge&&LV.schedae.badge();}
LV.on("dress",function(){var d=$("fab-dress");if(d){var g=d.querySelector(".fg");if(g)g.textContent=LV.night()?"☀️":"🌙";var l=LV.night()?T("Day","Jour"):T("Night","Nuit");d.setAttribute("aria-label",l);d.title=l;}});
LV.on("settings",function(k){if(k==="lang"&&$("fabs"))fabs();});

/* ---------- the guided tour, in chapters ---------- */
var TOUR=[
  {ch:["Searching","Chercher"],sel:"#q",t:["The search box","La boîte de recherche"],b:["Type what you are looking for and press Search. Press / from anywhere to come back here. Suggestions come only from your own earlier searches and your library.","Tapez ce que vous cherchez et appuyez sur Chercher. Appuyez sur / de partout pour revenir ici. Les suggestions viennent seulement de vos recherches et de votre bibliothèque."]},
  {ch:["Searching","Chercher"],sel:".bar .mode",t:["Everyday or Scholarly","Au quotidien ou Savant"],b:["Everyday searches the open web, the encyclopaedia, pictures, books, places and more. Scholarly searches the journals and the scholarly record, with filters and citations.","Au quotidien cherche le web ouvert, l’encyclopédie, les images, les livres, les lieux et plus. Savant cherche dans les revues et les travaux savants, avec filtres et citations."]},
  {ch:["Searching","Chercher"],sel:"#net",t:["Online and offline","En ligne et hors ligne"],b:["Online, Clavis asks public sources, none of them run by AI. Offline, it searches what this device keeps: your library, and the results you have already seen. Press it for the Status panel: your status at the desk, the Clepsydra and Custodia, and who is using Clavis.","En ligne, Clavis interroge des sources publiques, aucune animée par une IA. Hors ligne, elle cherche dans ce que cet appareil garde : votre bibliothèque, et les résultats déjà vus. Appuyez dessus pour le panneau Statut : votre statut au bureau, la Clepsydre et Custodia, et qui utilise Clavis."]},   /* build 181: what the key opens */
  {ch:["Results","Résultats"],sel:null,t:["Every result is labelled","Chaque résultat est étiqueté"],b:["Each result says where it came from and what kind of source it is: “Encyclopaedia (background, not evidence)”, “Preprint: not peer-reviewed”, “peer review confirmed”. Ten to a page, with numbered pages: nothing scrolls on without end.","Chaque résultat dit d’où il vient et de quel type de source il s’agit : « Encyclopédie (contexte, pas une preuve) », « Prépublication : non évaluée », « évaluation confirmée ». Dix par page, numérotées : rien ne défile sans fin."]},
  {ch:["Results","Résultats"],sel:null,t:["Keep, Later, Read here","Garder, Plus tard, Lire ici"],b:["Keep puts a result in your library, searchable with no connection; a Wikipedia article is kept whole. Later puts it aside on the home page. Read here opens an article inside Clavis, calm and without adverts.","Garder met un résultat dans votre bibliothèque, cherchable sans connexion ; un article de Wikipédia est gardé entier. Plus tard le met de côté sur l’accueil. Lire ici ouvre un article dans Clavis, au calme et sans publicité."]},
  {ch:["Results","Résultats"],sel:null,t:["Cite it","Le citer"],b:["In Scholarly, Cite gives the reference in APA, MLA, Chicago, Harvard, IEEE and more, made by the same engine and styles as Inkwell, and exports BibTeX and RIS for Fontes.","En mode Savant, Citer donne la référence en APA, MLA, Chicago, Harvard, IEEE et d’autres, faite par le même moteur et les mêmes styles qu’Inkwell, et exporte BibTeX et RIS pour Fontes."]},
  /* build 142: Interpres, the translator (src/interpres.js) */
  {ch:["Results","Résultats"],sel:"#bar-interpres, #bar-menu",t:["Interpres, the translator","Interpres, le traducteur"],b:["Translate a word or a sentence. Every answer comes from a dictionary or from people, with no AI, and says who wrote it. You can ask in the search box too: “house in French”.","Traduisez un mot ou une phrase. Chaque réponse vient d’un dictionnaire ou de personnes, sans IA, et dit qui l’a écrite. Vous pouvez aussi demander dans la boîte de recherche : « maison en anglais »."]},
  {ch:["Keeping","Garder"],sel:"#bar-library, #bar-menu",t:["Your library","Votre bibliothèque"],b:["Everything you keep, on shelves you name, with your notes. Add your own files (text, PDF, BibTeX), or take a whole topic offline in one press.","Tout ce que vous gardez, sur des étagères que vous nommez, avec vos notes. Ajoutez vos fichiers (texte, PDF, BibTeX), ou emportez tout un sujet hors ligne en une pression."]},
  {ch:["Keeping","Garder"],sel:"#bar-fontes, #bar-menu",t:["Fontes, the well of sources","Fontes, le puits des sources"],b:["The family’s well of sources, inside Clavis. Add to Fontes (in Cite) puts a paper or a book in it; Fontes formats, sorts, tags and exports them.","Le puits des sources de la famille, dans Clavis. Ajouter à Fontes (dans Citer) y met un article ou un livre ; Fontes les met en forme, les trie, les étiquette et les exporte."]},
  {ch:["Keeping","Garder"],sel:"#bar-history, #bar-menu",t:["How you got here","Comment vous êtes arrivé ici"],b:["History keeps the trail of a search, step by step, only on this device. It can be paused or cleared at any time.","L’historique garde la piste d’une recherche, pas à pas, seulement sur cet appareil. Il se met en pause ou s’efface à tout moment."]},
  {ch:["Calm","Calme"],sel:"#fab-thought",t:["💭 Catch a thought","💭 Noter une pensée"],b:["A thought arrives mid-search? Catch it here (or press Ctrl and the full stop) and carry on. Later, send it to “Search it now” or “Search it later”.","Une pensée arrive en pleine recherche ? Notez-la ici (ou Ctrl et point) et continuez. Ensuite, envoyez-la vers « Le chercher maintenant » ou « À chercher plus tard »."]},
  {ch:["Calm","Calme"],sel:"#fab-clock",t:["⏳ The Clepsydra","⏳ La Clepsydre"],b:["A focus clock, as Carpe Diem and Ingenium have it: sprints of focus with short and long breaks, and Custodia, a watch that offers a rest after a long stretch. Start it and the hourglass counts down; press the hourglass while the water runs to still it.","Un minuteur de concentration, comme ceux de Carpe Diem et d’Ingenium : des séances de concentration avec de courtes et de longues pauses, et Custodia, une veille qui propose un repos après un long moment. Lancez-le et le sablier décompte ; touchez le sablier pendant que l’eau coule pour l’arrêter."]},
  {ch:["Calm","Calme"],sel:"#fab-bell",t:["🔔 Notifications and reminders","🔔 Notifications et rappels"],b:["What waits for you in Clavis: searches put aside for later, thoughts in the Inbox, a library with no recent copy. Clear each one, or snooze it for three days or a week.","Ce qui vous attend dans Clavis : les recherches mises de côté, les pensées dans la Boîte, une bibliothèque sans copie récente. Effacez chacun, ou reportez-le de trois jours ou d’une semaine."]},
  {ch:["Calm","Calme"],sel:"#fab-notes",t:["🗒️ Schedae, sticky notes","🗒️ Schedae, les notes autocollantes"],b:["Carpe Diem’s sticky notes: a note floats over every page until you unpin it, in six papers by day and by night. Keep its words in your library, or copy them anywhere.","Les notes autocollantes de Carpe Diem : une note flotte sur chaque page jusqu’à ce que vous la détachiez, en six papiers de jour comme de nuit. Gardez ses mots dans votre bibliothèque, ou copiez-les n’importe où."]},
  {ch:["Calm","Calme"],sel:"#fab-quiet",t:["🕊️ Quiet screen","🕊️ Écran calme"],b:["When it is all too much: one still screen, a slow breathing circle, and one way back.","Quand tout est de trop : un écran immobile, un cercle qui respire lentement, et un seul chemin de retour."]},
  /* build 177: the live time, and the sky and the day it opens (src/sky.js) */
  {ch:["Calm","Calme"],sel:"#bar-time",t:["The time and the sky","L’heure et le ciel"],b:["The live time. Press it for the sky and the day: a sky sets Day or Night and the motion, and the season, the place and the shape of today give the day its line.","L’heure en direct. Appuyez dessus pour le ciel et la journée : un ciel règle le Jour ou la Nuit et le mouvement, et la saison, le lieu et la forme du jour donnent sa ligne à la journée."]},
  {ch:["Calm","Calme"],sel:"#bar-menu",t:["Vesta, one step at a time","Vesta, une étape à la fois"],b:["Vesta, in the Menu, is for long research days: the task in hand cut into small steps, the Clepsydra, the Inbox for stray thoughts, a calm mode and reading aids for heavy text. All of it stays on this device, with no AI.","Vesta, dans le Menu, est faite pour les longues journées de recherche : la tâche en cours découpée en petites étapes, la Clepsydre, la Boîte pour les pensées qui passent, un mode calme et des aides de lecture pour les textes lourds. Tout reste sur cet appareil, sans IA."]},
  {ch:["Calm","Calme"],sel:"#bar-display, #bar-menu",t:["Display","Affichage"],b:["Day, Night or Auto; text size and spacing; the Hyperlegible letters; calm results, less motion, a reading ruler. Each choice has a tip beneath it, and a box finds any setting by its words.","Jour, Nuit ou Auto ; taille et espacement du texte ; les lettres Hyperlisibles ; résultats calmes, moins de mouvement, une règle de lecture. Chaque choix a un conseil, et une boîte trouve tout réglage par ses mots."]},
  {ch:["Calm","Calme"],sel:"#bar-guide, #bar-menu",t:["Come back any time","Revenez quand vous voulez"],b:["The Guide opens this tour again. That is all: the door is open.","Le Guide rouvre cette visite. C’est tout : la porte est ouverte."]}];
var tourAt=-1,ring=null,card=null;
LV.tour={start:function(i){UI.closeSheet();var d=$("door");if(d)d.remove();if(LV.route().path!=="home"){LV.go("home");setTimeout(function(){LV.tour.show(i||0);},250);}else LV.tour.show(i||0);},
  show:function(i){tourAt=i;var c=TOUR[i];if(!c)return LV.tour.end(true);if(!ring){ring=h("div.tour-ring",{"aria-hidden":"true"});document.body.appendChild(ring);}if(card)card.remove();
    var target=null;if(c.sel)c.sel.split(",").some(function(s){var n=document.querySelector(s.trim());if(n&&n.offsetParent!==null){target=n;return true;}return false;});
    var chs=[];TOUR.forEach(function(x,k){var nm=T(x.ch[0],x.ch[1]);if(!chs.some(function(c2){return c2[0]===nm;}))chs.push([nm,k]);});
    var sel=h("select.field",{style:{width:"auto","font-size":".75rem",padding:".2rem .5rem"},"aria-label":T("Chapters","Chapitres"),on:{change:function(){LV.tour.show(+sel.value);}}},chs.map(function(c2){return h("option",{value:c2[1],selected:T(c.ch[0],c.ch[1])===c2[0],text:c2[0]});}));
    card=h("section.tour-card",{role:"dialog","aria-labelledby":"tour-t","aria-describedby":"tour-b"},[h("div.eyebrow",null,[T("Guided tour · ","Visite guidée · ")+(i+1)+" / "+TOUR.length,sel]),h("h3#tour-t",{text:T(c.t[0],c.t[1])}),h("p#tour-b",{text:T(c.b[0],c.b[1])}),
      h("div.acts",null,[h("div",{style:{display:"flex",gap:".35rem"}},[UI.key(T("End","Terminer"),function(){LV.tour.end();},"small ghost"),i?UI.key(T("‹ Back","‹ Retour"),function(){LV.tour.show(i-1);},"small"):null]),
        h("div.dots",{"aria-hidden":"true"},TOUR.map(function(x,k){return h("i"+(k===i?".on":""));})),UI.key(i===TOUR.length-1?T("Finish","Terminer"):T("Next ›","Suivant ›"),function(){LV.tour.show(i+1);},"small primary",{id:"tour-next"})])]);
    document.body.appendChild(card);card.addEventListener("keydown",function(e){if(e.key==="Escape")LV.tour.end();if(e.key==="ArrowRight")LV.tour.show(i+1);if(e.key==="ArrowLeft"&&i)LV.tour.show(i-1);});
    function place(){var vw=window.innerWidth,vh=window.innerHeight,cw=card.offsetWidth,ch=card.offsetHeight;
      if(target){var r=target.getBoundingClientRect();ring.style.display="block";ring.style.left=(r.left-6)+"px";ring.style.top=(r.top-6)+"px";ring.style.width=(r.width+12)+"px";ring.style.height=(r.height+12)+"px";
        var top=r.bottom+14,left=Math.min(Math.max(12,r.left+r.width/2-cw/2),vw-cw-12);if(top+ch>vh-12)top=Math.max(12,r.top-ch-14);if(r.left>vw*.7&&r.top>vh*.4){top=Math.max(12,Math.min(r.top-ch/2,vh-ch-12));left=Math.max(12,r.left-cw-18);}
        card.style.left=left+"px";card.style.top=top+"px";}
      else{ring.style.display="block";ring.style.left=(vw/2)+"px";ring.style.top=(vh/2)+"px";ring.style.width="0px";ring.style.height="0px";card.style.left=Math.max(12,(vw-cw)/2)+"px";card.style.top=Math.max(12,(vh-ch)/2)+"px";}}
    if(target&&target.scrollIntoView)target.scrollIntoView({block:"nearest"});place();setTimeout(function(){$("tour-next").focus();},40);LV.tour.place=place;},
  end:function(done){if(card)card.remove();if(ring)ring.remove();card=ring=null;tourAt=-1;try{localStorage.setItem("clavis_tour",done?"done":"seen");}catch(e){}var q=$("q");if(q)q.focus();}};
window.addEventListener("resize",function(){if(tourAt>=0&&LV.tour.place)LV.tour.place();});
})();

/* build 168, her words (30 November 2026, for all her apps): "I also want you to give the Thoughts bubble popups the same treatment, so that a
   "thought" reminder that pops up on the screen can also be draggable and moveable and not be limited to the little corner that it pops up at.
   I want to be able to drag and move them around all of my apps at my leisure." As Ingenium's (8.20): every thought that comes back on the
   screen, and the card that asks how the search is going, held anywhere but on a key, follows the pointer or the finger, lifts while it
   moves, stays inside the window, and is laid down where she leaves it; the next card of its kind comes where she last laid one. */
(function(){"use strict";
var KEY="clavis_float_pos";
function all(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){return {};}}
function keep(k,x,y){try{var p=all();p[k]={x:Math.round(x),y:Math.round(y)};localStorage.setItem(KEY,JSON.stringify(p));}catch(e){}}
function kindOf(el){return el.classList.contains("tc-nudge")?"thought":"nudge";}
function clamp(el,x,y){var r=el.getBoundingClientRect(),W=window.innerWidth||800,H=window.innerHeight||600;
  return [Math.max(6,Math.min(x,W-Math.min(r.width,W-12)-6)),Math.max(6,Math.min(y,H-Math.min(r.height,H-12)-6))];}
function lay(el,x,y){var p=clamp(el,x,y);el.style.position="fixed";el.style.left=p[0]+"px";el.style.top=p[1]+"px";el.style.right="auto";el.style.bottom="auto";
  el.style.margin="0";el.style.transform="none";el.classList.add("cv-moved");return p;}
function arm(el){if(!el||el.__cvMove)return;el.__cvMove=1;el.classList.add("cv-draggable");
  var p=all()[kindOf(el)];if(p)requestAnimationFrame(function(){try{lay(el,p.x,p.y);}catch(e){}});
  el.addEventListener("pointerdown",function(e){if(e.button!=null&&e.button!==0)return;
    if(e.target&&e.target.closest&&e.target.closest("button,a,input,textarea,select,[contenteditable='true'],[role='button']"))return;
    var r=el.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top,sx=e.clientX,sy=e.clientY,moved=false,last=null,id=e.pointerId;
    function move(ev){if(ev.pointerId!==id)return;
      if(!moved){if(Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)<5)return;moved=true;lay(el,r.left,r.top);el.classList.add("cv-dragging");try{el.setPointerCapture(id);}catch(x){}}
      ev.preventDefault();last=lay(el,ev.clientX-dx,ev.clientY-dy);}
    function up(ev){if(ev.pointerId!==id)return;window.removeEventListener("pointermove",move,true);window.removeEventListener("pointerup",up,true);window.removeEventListener("pointercancel",up,true);
      if(moved){el.classList.remove("cv-dragging");if(last)keep(kindOf(el),last[0],last[1]);}}
    window.addEventListener("pointermove",move,true);window.addEventListener("pointerup",up,true);window.addEventListener("pointercancel",up,true);});}
function scan(root){if(!root||root.nodeType!==1)return;var S=".tc-el.tc-nudge,section.nudge#nudge";
  if(root.matches&&root.matches(S))arm(root);if(root.querySelectorAll)[].forEach.call(root.querySelectorAll(S),arm);}
function start(){try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++)scan(a[j]);}}).observe(document.body,{childList:true,subtree:true});}catch(e){}
  scan(document.body);
  window.addEventListener("resize",function(){[].forEach.call(document.querySelectorAll(".cv-moved"),function(el){var r=el.getBoundingClientRect();lay(el,r.left,r.top);});});}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
window.ClavisFloatMove={arm:arm,positions:all};
})();
