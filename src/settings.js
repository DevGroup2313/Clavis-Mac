/* CLAVIS · SETTINGS, A PAGE OF ITS OWN (build 182)
   Her words (29 November 2026): "Also, please give Clavis its own Custodia and Settings page I want full parity with Ingenium's pages and all
   of their functions but repurposed and customised for the Clavis app".
   Ingenium's Settings page (its modules r173, r234 and r278: the rooms, the sections that end the long scroll, one console and one card
   anatomy), drawn in Clavis's own surfaces:
   - one console at the top: Find a setting, with Every setting at once beside it; the room keys; under them the room's line, or, in Search
     and in Your data, the section keys and the line of the section chosen; the room and the section chosen last are kept on this device;
   - every card: its title with a small drawn icon, then each setting as a row: its name and what it does on the left, its control on the
     right; a long control (a list of sources, a form) lies under its name, and its card takes the whole width;
   - the chosen room, section and choice are raised in the day's own tint inside a fine champagne ring, as Vesta's tabs are (build 179, her
     words: "I don't like the black selector for the page"), never in the dark key face;
   - nothing is copied: the rows are the very rows of the Display and settings panel (UI.settingsRooms, src/ui2.js), so a setting changed
     here is the same setting there, and Find a setting finds the same words;
   - Your data gains two rows of its own here: the sealed backups and the sign-in, each one press from the Status panel's part that holds it.
   The panel stays for a quick change (the top bar's Display key and the Menu's first key); the Menu's rooms now hold this page.
   Nothing here leaves the device. */
(function(){
"use strict";
var LV=window.LV;if(!LV||!LV.ui)return;
var T=LV.T,h=LV.h,UI=LV.ui;
var RK="clavis_setRoom",SK="clavis_setSect_";
function get(k){try{return localStorage.getItem(k)||"";}catch(e){return "";}}
function put(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function nz(s){return String(s||"").replace(/️/g,"");}
function $(id){return document.getElementById(id);}

/* the icons, drawn in one hand (24 by 24, a 1.7 line) */
var I={
  look:'<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor" stroke="none"/>',
  reading:'<path d="M3.5 5.8c2.9-.9 5.7-.6 8.5 1v12.4c-2.8-1.6-5.6-1.9-8.5-1z"/><path d="M20.5 5.8c-2.9-.9-5.7-.6-8.5 1v12.4c2.8-1.6 5.6-1.9 8.5-1z"/>',
  calm:'<path d="M5 19c0-8.3 5.2-13.2 14.2-14.2C18.4 13.7 13.4 19 5 19z"/><path d="M5 19c3.1-3.6 6.2-6.4 9.6-8.6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.2 5.2"/>',
  data:'<rect x="3.6" y="4.2" width="16.8" height="4.6" rx="1.2"/><path d="M5.2 8.8v9.6a1.4 1.4 0 0 0 1.4 1.4h10.8a1.4 1.4 0 0 0 1.4-1.4V8.8"/><path d="M9.8 12.6h4.4"/>',
  pen:'<path d="M14.6 5.2l4.2 4.2L9 19.2H4.8V15z"/><path d="M12.6 7.2l4.2 4.2"/><path d="M13.6 19.2h5.8"/>',
  studio:'<path d="M12 3.2c2.9 2.2 4.3 4.6 4.3 7.2L12 19.6l-4.3-9.2c0-2.6 1.4-5 4.3-7.2z"/><path d="M12 11.2v8.4"/><circle cx="12" cy="10" r="1"/><path d="M8.5 20.8h7"/>',
  sliders:'<path d="M4 7.5h9.5M17.5 7.5H20M4 16.5h3.5M11.5 16.5H20"/><circle cx="15.5" cy="7.5" r="2"/><circle cx="9.5" cy="16.5" r="2"/>',
  home:'<path d="M3.8 11.2 12 4.3l8.2 6.9"/><path d="M5.9 9.6V19.7h12.2V9.6"/><path d="M10.2 19.7v-5.2h3.6v5.2"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5s1.2-6.2 3.6-8.5z"/>',
  letters:'<path d="M3.8 18 8.3 6l4.5 12M5.4 14h5.8"/><path d="M15 18v-5.2a2.6 2.6 0 0 1 5.2 0V18M15 15.2h5.2"/>',
  ruler:'<rect x="2.8" y="8.2" width="18.4" height="7.6" rx="1.2"/><path d="M6.6 8.2v2.6M10.4 8.2v3.6M14.2 8.2v2.6M18 8.2v3.6"/>',
  list:'<path d="M8.6 6.5h11M8.6 12h11M8.6 17.5h11"/><circle cx="4.8" cy="6.5" r=".9"/><circle cx="4.8" cy="12" r=".9"/><circle cx="4.8" cy="17.5" r=".9"/>',
  waves:'<path d="M3 9c2-1.6 3.9-1.6 5.8 0s3.9 1.6 5.8 0 4-1.6 6.4 0"/><path d="M3 15c2-1.6 3.9-1.6 5.8 0s3.9 1.6 5.8 0 4-1.6 6.4 0"/>',
  hourglass:'<path d="M7 3.5h10M7 20.5h10"/><path d="M8 3.5c0 4.4 4 5.4 4 8.5s-4 4.1-4 8.5M16 3.5c0 4.4-4 5.4-4 8.5s4 4.1 4 8.5"/>',
  window:'<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 8.8h18"/><path d="M6 6.7h.01M8.2 6.7h.01"/>',
  book:'<path d="M5.5 4.5h10.8a2 2 0 0 1 2 2v13H7.5a2 2 0 0 1-2-2z"/><path d="M5.5 17.5a2 2 0 0 1 2-2h10.8"/><path d="M9 8.5h6"/>',
  tabs:'<path d="M3.5 8.5h17v11h-17z"/><path d="M3.5 8.5V5.2h5.2l1.3 3.3M10 8.5V5.2h5.2l1.3 3.3"/>',
  stack:'<path d="m12 3.8 8.5 4.4-8.5 4.4-8.5-4.4z"/><path d="m3.5 12.2 8.5 4.4 8.5-4.4"/><path d="m3.5 16 8.5 4.4 8.5-4.4"/>',
  uni:'<path d="M3.5 9.2 12 4.2l8.5 5"/><path d="M5.5 9.8v7.6M9.8 9.8v7.6M14.2 9.8v7.6M18.5 9.8v7.6"/><path d="M3.5 19.8h17"/>',
  key:'<circle cx="8" cy="15.5" r="3.6"/><path d="m10.6 13 8.4-8.4M16.2 7.4l2.4 2.4M14 9.6l1.8 1.8"/>',
  clock:'<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M3.6 3.9v3.8h3.8"/><path d="M12 7.8V12l2.9 1.9"/>',
  books:'<path d="M4.8 4.6h3.4v14.8H4.8z"/><path d="M9.7 4.6h3.4v14.8H9.7z"/><path d="m14.7 5.5 3.2-.8 3.4 14-3.2.8z"/><path d="M4.8 8.2h3.4M9.7 8.2h3.4"/>',
  seal:'<rect x="3.2" y="5.5" width="17.6" height="13" rx="1.6"/><path d="m3.8 6.4 8.2 6.4 8.2-6.4"/><circle cx="12" cy="15.4" r="1.8"/>',
  disk:'<ellipse cx="12" cy="6.2" rx="7.8" ry="2.6"/><path d="M4.2 6.2v11.6c0 1.4 3.5 2.6 7.8 2.6s7.8-1.2 7.8-2.6V6.2"/><path d="M4.2 12c0 1.4 3.5 2.6 7.8 2.6s7.8-1.2 7.8-2.6"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/><path d="M12 14.4v2.4"/>',
  reset:'<path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.3"/><path d="M4.2 4.2v3.9h3.9"/>',
  more:'<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
  bring:'<path d="M12 3.6v10.2"/><path d="m7.9 9.9 4.1 4.1 4.1-4.1"/><path d="M4 14.6v3.5a1.7 1.7 0 0 0 1.7 1.7h12.6a1.7 1.7 0 0 0 1.7-1.7v-3.5"/>',
  find:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.2 5.2"/>',
  all:'<rect x="4" y="4" width="6.6" height="6.6" rx="1.4"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.4"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.4"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.4"/>'};
function ico(k,size){return '<svg viewBox="0 0 24 24" width="'+(size||16)+'" height="'+(size||16)+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(I[k]||I.more)+'</svg>';}

/* which card holds which row: each row is known by the icon it carries in the panel (one icon to a row in each room, in every language) */
function plan(){return {
  look:{cards:[
    {id:"daynight",ic:"look",name:T("Day and night","Jour et nuit","Jou ak lannwit"),has:["🌗","🎨","⬜","🧱"]},
    {id:"home",ic:"home",name:T("Home","Accueil","Akèy"),has:["🧭","📚","🔖"]},
    {id:"lang",ic:"globe",name:T("Language","Langue","Lang"),has:["🌍"]}]},
  reading:{cards:[
    {id:"text",ic:"letters",name:T("The text","Le texte","Tèks la"),has:["🔠","↕","🔤"]},
    {id:"reader",ic:"ruler",name:T("In the reader","Dans le lecteur","Nan lektè a"),has:["📏"]},
    {id:"results",ic:"list",name:T("The results","Les résultats","Rezilta yo"),has:["✂","🖼"]}]},
  /* build 184: autocorrect's room */
  writing:{cards:[
    {id:"autocorrect",ic:"pen",name:T("Autocorrect","Correction automatique","Koreksyon otomatik"),has:["✍","🔎"]},
    {id:"spelling",ic:"letters",name:T("English spelling","Orthographe anglaise","Fason pou ekri angle"),has:["🔡"]},
    {id:"tongues",ic:"globe",name:T("Your languages","Vos langues","Lang ou yo"),has:["🗣"],wide:["🗣"]},
    {id:"words",ic:"book",name:T("Your words","Vos mots","Mo pa w yo"),has:["📒"],wide:["📒"]}]},
  calm:{cards:[
    {id:"motion",ic:"waves",name:T("Movement","Mouvement","Mouvman"),has:["🌊"]},
    {id:"fewer",ic:"calm",name:T("Fewer things at once","Moins de choses à la fois","Mwens bagay alafwa"),has:["🍃","🔢"]},
    {id:"hold",ic:"hourglass",name:T("Keeping hold","Garder le fil","Kenbe fil la"),has:["🎯","⌛","🚪"]}]},
  search:{sections:[
    {id:"web",ic:"globe",name:T("The whole web","Tout le web","Tout entènèt la"),
      line:T("How Browse reaches the whole web, what it does with ad-like links, and where the pages you open go.","Comment Naviguer atteint tout le web, ce qu’il fait des liens publicitaires, et où vont les pages que vous ouvrez.","Kijan Navige rive sou tout entènèt la, sa li fè ak lyen piblisite yo, ak ki kote paj ou louvri yo ale."),
      cards:[{id:"reach",ic:"globe",name:T("Reaching the web","Atteindre le web","Rive sou entènèt la"),has:["🌍","💡","🏷"],wide:["🌍"]},
        {id:"browser",ic:"window",name:T("Your browser","Votre navigateur","Navigatè ou"),has:["🧭","🖥","🌓"],wide:["🧭"]}]},
    {id:"sources",ic:"stack",name:T("Sources","Sources","Sous yo"),
      line:T("Which sources are asked, in what language, and which tabs stand on the results.","Quelles sources sont interrogées, en quelle langue, et quels onglets se tiennent sur les résultats.","Ki sous yo mande, nan ki lang, ak ki onglè ki kanpe sou rezilta yo."),
      cards:[{id:"ask",ic:"book",name:T("What is asked","Ce qui est demandé","Sa yo mande"),has:["📖","🛡","💬"]},
        {id:"tabs",ic:"tabs",name:T("Tabs on the results","Onglets des résultats","Onglè sou rezilta yo"),has:["🗂"],wide:["🗂"]},
        {id:"every",ic:"stack",name:T("Every source","Chaque source","Chak sous"),has:["🌐","🎓"],wide:["🌐","🎓"]}]},
    {id:"scholarly",ic:"uni",name:T("Scholarly","Savant","Akademik"),
      line:T("Your university library, and the keys of your own that help the scholarly indexes answer.","Votre bibliothèque universitaire, et vos propres clés qui aident les index savants à répondre.","Bibliyotèk inivèsite ou, ak pwòp kle pa w ki ede endèks akademik yo reponn."),
      cards:[{id:"uni",ic:"uni",name:T("Your university library","Votre bibliothèque universitaire","Bibliyotèk inivèsite ou"),has:["🏛"],wide:["🏛"]},
        {id:"keys",ic:"key",name:T("Keys of your own","Vos propres clés","Pwòp kle pa w"),has:["🔑"],wide:["🔑"]}]}]},
  data:{sections:[
    {id:"kept",ic:"clock",name:T("What is kept","Ce qui est gardé","Sa ki kenbe"),
      line:T("What this device writes down as you search, and the answers it keeps so a search can come back with no connection.","Ce que cet appareil note pendant vos recherches, et les réponses qu’il garde pour qu’une recherche revienne sans connexion.","Sa aparèy sa a ekri pandan w ap chèche, ak repons li kenbe pou yon rechèch ka tounen san koneksyon."),
      cards:[{id:"history",ic:"clock",name:T("History and answers","Historique et réponses","Istwa ak repons"),has:["🕘","🧹"]}]},
    {id:"move",ic:"books",name:T("Back up and move","Sauvegarder et déménager","Sove epi deplase"),
      line:T("Your library as one file to carry to another device, sealed backups of everything Clavis keeps, and what you bring in from other browsers.","Votre bibliothèque en un fichier à porter sur un autre appareil, des sauvegardes scellées de tout ce que garde Clavis, et ce que vous importez d’autres navigateurs.","Bibliyotèk ou nan yon sèl fichye pou pote sou yon lòt aparèy, sovgad sele tout sa Clavis kenbe, ak sa ou pote soti nan lòt navigatè."),
      cards:[{id:"library",ic:"books",name:T("Your library","Votre bibliothèque","Bibliyotèk ou"),has:["📦"]},
        {id:"sealed",ic:"seal",name:T("Sealed backups","Sauvegardes scellées","Sovgad sele"),has:["✉"]},
        /* build 185 (src/bringin.js) */
        {id:"bring",ic:"bring",name:T("Bring in from another browser","Importer depuis un autre navigateur","Pote soti nan yon lòt navigatè"),has:["📥"],full:true}]},
    {id:"room",ic:"disk",name:T("Storage","Stockage","Depo"),
      line:T("How much room Clavis takes here, and a way to start the app afresh if it glitches.","La place que prend Clavis ici, et un moyen de relancer l’app si elle se fige.","Konbyen plas Clavis pran isit la, ak yon fason pou rekòmanse app la si li bloke."),
      cards:[{id:"storage",ic:"disk",name:T("Storage","Stockage","Depo"),has:["💾","🔄"]}]},
    {id:"signin",ic:"lock",name:T("Sign-in and reset","Connexion et remise à zéro","Koneksyon ak rekòmanse"),
      line:T("Who is using Clavis on this device, how it is sealed, and how to erase everything and begin again.","Qui utilise Clavis sur cet appareil, comment il est scellé, et comment tout effacer pour recommencer.","Kiyès k ap sèvi ak Clavis sou aparèy sa a, kijan li sele, ak kijan pou efase tout bagay pou rekòmanse."),
      cards:[{id:"lock",ic:"lock",name:T("Your sign-in","Votre connexion","Koneksyon ou"),has:["🔐"]},
        {id:"reset",ic:"reset",name:T("Start again","Tout recommencer","Rekòmanse tout"),has:["⚠"]}]}]},
  studio:{cards:[{id:"studio",ic:"studio",name:T("Author Studio","Atelier de l’auteur","Atelye otè a"),has:["🖋"]}]}};}
var RI={look:"look",reading:"reading",writing:"pen",calm:"calm",search:"search",data:"data",studio:"studio"};

/* the two rows this page adds to Your data */
function extras(R){if(!R.data)return;
  function o(ico,label,ctl,tip,words){return {ico:ico,label:label,ctl:ctl,tip:tip,words:LV.fold(label+" "+(tip||"")+" "+(words||""))};}
  R.data.opts.push(o("✉",T("Sealed backups","Sauvegardes scellées","Sovgad sele"),function(){var last=+(get("clavis_lastBackup")||0);
      return h("div.sp-keys",null,[h("span.small.muted",{id:"sp-backup-when",text:last?T("The last one was made ","La dernière a été faite ","Dènye a te fèt ")+UI.when(last)+".":T("None has been made on this device yet.","Aucune n’a encore été faite sur cet appareil.","Poko gen youn ki fèt sou aparèy sa a.")}),
        UI.key(T("Make or open one","En faire ou en ouvrir une","Fè youn oswa louvri youn"),function(){if(LV.status)LV.status.open("keep");},"small",{id:"sp-backup"})]);},
    T("Everything Clavis keeps, in one file sealed end to end (AES-256-GCM) under ten words or a phrase of your own. It can travel by any road and opens only where the words are known. Backups are made and opened in the Status panel.",
      "Tout ce que garde Clavis, en un fichier scellé de bout en bout (AES-256-GCM) sous dix mots ou une phrase à vous. Il peut voyager par n’importe quelle route et ne s’ouvre que là où les mots sont connus. Les sauvegardes se font et s’ouvrent dans le panneau Statut.",
      "Tout sa Clavis kenbe, nan yon sèl fichye sele de bout an bout (AES-256-GCM) anba dis mo oswa yon fraz pa w. Li ka vwayaje sou nenpòt wout epi li louvri sèlman kote moun konnen mo yo. Sovgad yo fèt epi yo louvri nan panno Estati a."),
    "backup sealed encrypted file move another device phrase words sauvegarde scellee chiffree fichier sovgad sele chifre"));
  R.data.opts.push(o("🔐",T("Your sign-in","Votre connexion","Koneksyon ou"),function(){var l=window.__cvLock,s=l&&l.state?l.state():{guest:true};
      var say=s.guest?T("No sign-in yet: Clavis opens as a guest and keeps what it keeps in plain.","Pas encore de connexion : Clavis s’ouvre en invité et garde ce qu’il garde en clair.","Poko gen koneksyon: Clavis louvri tankou yon envite epi li kenbe sa li kenbe san sele."):
        T("Signed in as ","Connecté en tant que ","Konekte kòm ")+(s.user||"")+T(". Everything Clavis keeps is sealed.",". Tout ce que garde Clavis est scellé.",". Tout sa Clavis kenbe sele.");
      return h("div.sp-keys",null,[h("span.small.muted",{id:"sp-signin-says",text:say}),
        UI.key(s.guest?T("Protect Clavis","Protéger Clavis","Pwoteje Clavis"):T("Open the sign-in","Ouvrir la connexion","Louvri koneksyon an"),function(){if(LV.status)LV.status.open("protect");},"small",{id:"sp-signin"}),
        /* build 183: every key and its ways back (src/custodia.js) */
        UI.key("Custodia",function(){LV.go("custodia",{key:"signin"});},"small ghost",{id:"sp-custodia"})]);},
    T("A password and ten recovery words seal everything Clavis keeps on this device (AES-256-GCM). Clavis locks itself when left idle. The sign-in lives in the Status panel, under the Online key.",
      "Un mot de passe et dix mots de secours scellent tout ce que Clavis garde sur cet appareil (AES-256-GCM). Clavis se verrouille quand on le laisse inactif. La connexion se trouve dans le panneau Statut, sous la touche En ligne.",
      "Yon modpas ak dis mo pou rekipere sele tout sa Clavis kenbe sou aparèy sa a (AES-256-GCM). Clavis fèmen tèt li lè yo kite l san itilize. Koneksyon an nan panno Estati a, anba bouton Konekte a."),
    "sign in password lock seal encrypt recovery words protect guest connexion mot de passe verrouiller koneksyon modpas custodia keys ways back cles chemins kle"));}

/* the cards of a room (of one section, or of them all), each with the rows that belong to it; a row no card names comes last, in More */
function cardsOf(R,P,k,sec){var r=R[k],p=P[k]||{};if(!r)return [];
  var secs=p.sections||[{id:"",cards:p.cards||[]}],named={},out=[];
  secs.forEach(function(s){(s.cards||[]).forEach(function(c){(c.has||[]).forEach(function(x){named[nz(x)]=1;});});});
  secs.forEach(function(s){if(sec!==true&&sec&&s.id!==sec)return;
    (s.cards||[]).forEach(function(c){var rows=[];(c.has||[]).forEach(function(x){r.opts.forEach(function(o){if(nz(o.ico)===nz(x))rows.push(o);});});
      if(rows.length)out.push({c:c,rows:rows,sec:s});});});
  var rest=r.opts.filter(function(o){return !named[nz(o.ico)];});
  var last=secs[secs.length-1];
  if(rest.length&&(sec===true||!sec||sec===last.id))out.push({c:{id:"more-"+k,ic:"more",name:T("More","Plus","Plis")},rows:rest,sec:last});
  return out;}

UI.settingsPage=function(m,p){p=p||{};
  var R=UI.settingsRooms(function(){paint();}),P=plan();extras(R);
  var keys=Object.keys(R),room=keys.indexOf(p.room)>=0?p.room:keys.indexOf(get(RK))>=0?get(RK):"look",all=false;
  if(p.sec&&P[room]&&P[room].sections&&P[room].sections.some(function(s){return s.id===p.sec;}))put(SK+room,p.sec);
  var v=h("div.view.sp-view",{id:"settings-page","data-room":room});m.appendChild(v);document.title=T("Settings","Réglages","Reglaj")+" · Clavis";
  v.appendChild(h("section.sp-head",{"aria-labelledby":"sp-title"},[
    h("span.sp-medal",{"aria-hidden":"true",html:ico("sliders",26)}),
    h("div.sp-words",null,[h("div.eyebrow",{text:T("Clavis · every setting","Clavis · chaque réglage","Clavis · chak reglaj")}),h("h1.h1.sp-title",{id:"sp-title",text:T("Settings","Réglages","Reglaj")}),
      h("p.lede.sp-lede",{text:T("Every setting Clavis has, room by room. Each is kept on this device, and sealed with the rest when Clavis is protected.",
        "Chaque réglage de Clavis, salle par salle. Chacun est gardé sur cet appareil, et scellé avec le reste quand Clavis est protégé.",
        "Chak reglaj Clavis genyen, sal pa sal. Chak rete sou aparèy sa a, epi li sele ak rès la lè Clavis pwoteje.")})])]));
  /* the console */
  var find=h("input.findset.sp-find",{type:"search",id:"sp-find",autocomplete:"off",spellcheck:"false",placeholder:T("Find a setting…","Trouver un réglage…","Jwenn yon reglaj…"),"aria-label":T("Find a setting","Trouver un réglage","Jwenn yon reglaj")});
  var allKey=UI.key([h("span.sp-ki",{"aria-hidden":"true",html:ico("all",15)}),h("span",{text:T("Every setting at once","Tous les réglages","Tout reglaj yo ansanm")})],function(){all=!all;if(all)find.value="";paint(true);},"small sp-all",{id:"sp-all","aria-pressed":"false"});
  var rk=h("div.sp-rooms",{role:"tablist",id:"sp-rooms","aria-label":T("The rooms of Settings","Les salles des réglages","Sal reglaj yo")});
  keys.forEach(function(k){rk.appendChild(h("button.sp-room",{type:"button",role:"tab",id:"sp-room-"+k,"data-room":k,"aria-selected":"false","aria-controls":"sp-cards",tabindex:"-1",
    on:{click:function(){room=k;all=false;find.value="";put(RK,k);paint(true);}}},[h("span.sp-ki",{"aria-hidden":"true",html:ico(RI[k]||"more",15)}),h("span",{text:R[k].name})]));});
  rk.addEventListener("keydown",function(e){var i=keys.indexOf(room),n=-1;if(e.key==="ArrowRight"||e.key==="ArrowDown")n=(i+1)%keys.length;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")n=(i+keys.length-1)%keys.length;
    else if(e.key==="Home")n=0;else if(e.key==="End")n=keys.length-1;if(n<0)return;e.preventDefault();room=keys[n];all=false;find.value="";put(RK,room);paint(true);var b=$("sp-room-"+room);if(b)b.focus();});
  var tier=h("div.sp-tier",{id:"sp-tier"});
  v.appendChild(h("section.sp-console",{id:"sp-console","aria-label":T("Find a setting, and the rooms","Trouver un réglage, et les salles","Jwenn yon reglaj, ak sal yo")},[
    h("div.sp-findrow",null,[h("label.sp-findbox",null,[h("span.sp-fi",{"aria-hidden":"true",html:ico("find",16)}),find]),allKey]),rk,tier]));
  var box=h("div.sp-cards",{id:"sp-cards",role:"tabpanel"});v.appendChild(box);

  function secOf(k){var s=P[k]&&P[k].sections;if(!s)return "";var w=get(SK+k);return s.some(function(x){return x.id===w;})?w:s[0].id;}
  function row(o,wide){var c;try{c=o.ctl();}catch(e){c=h("span.small.muted",{text:String(e&&e.message||e)});}
    return h("div.sp-row"+(wide?".wide":""),{"data-ico":nz(o.ico)},[h("div.sp-name",null,[h("b",{text:o.label}),o.tip?h("small",{text:o.tip}):null]),h("div.sp-ctl",null,[c])]);}
  function card(x){var wide=(x.c.wide||[]).map(nz),el=h("section.sp-card",{id:"sp-card-"+x.c.id,"data-card":x.c.id},[h("h2.sp-ch",null,[h("span.sp-ci",{"aria-hidden":"true",html:ico(x.c.ic,15)}),h("span",{text:x.c.name})])]);
    /* a card is the full width when a row needs it (its control under its name), or when it asks to be (full), its rows then laid out as any other */
    var any=!!x.c.full;x.rows.forEach(function(o){var w=wide.indexOf(nz(o.ico))>=0;if(w)any=true;el.appendChild(row(o,w));});if(any)el.classList.add("wide");return el;}
  function grid(list){var g=h("div.sp-grid");list.forEach(function(x){g.appendChild(card(x));});return g;}
  function paint(scroll){if(!v.isConnected)return;LV.clear(box);LV.clear(tier);
    var f=LV.fold(find.value.trim());v.setAttribute("data-room",room);v.classList.toggle("sp-every",all&&!f);v.classList.toggle("sp-finding",!!f);
    keys.forEach(function(k){var b=$("sp-room-"+k);if(!b)return;var on=!f&&!all&&k===room;b.setAttribute("aria-selected",on?"true":"false");b.tabIndex=k===room?0:-1;});
    allKey.setAttribute("aria-pressed",all&&!f?"true":"false");
    if(f){var n=0;keys.forEach(function(k){var list=cardsOf(R,P,k,true).map(function(x){return {c:x.c,rows:x.rows.filter(function(o){return o.words.indexOf(f)>=0;})};}).filter(function(x){return x.rows.length;});
        if(!list.length)return;list.forEach(function(x){n+=x.rows.length;});box.appendChild(h("div.eyebrow.sp-roomname",{text:R[k].name}));box.appendChild(grid(list));});
      tier.appendChild(h("p.sp-says",{id:"sp-says",text:n?T("Settings that match: ","Réglages qui correspondent : ","Reglaj ki koresponn: ")+LV.num(n)+".":T("No setting has those words.","Aucun réglage n’a ces mots.","Pa gen reglaj ki gen mo sa yo.")}));return;}
    if(all){tier.appendChild(h("p.sp-says",{id:"sp-says",text:T("Every setting, room by room.","Tous les réglages, salle par salle.","Tout reglaj yo, sal pa sal.")}));
      keys.forEach(function(k){box.appendChild(h("div.eyebrow.sp-roomname",{text:R[k].name}));var secs=P[k]&&P[k].sections;
        if(secs)secs.forEach(function(s,i){var list=cardsOf(R,P,k,s.id);if(!list.length)return;box.appendChild(h("div.sp-secname",{text:s.name}));box.appendChild(grid(list));});
        else box.appendChild(grid(cardsOf(R,P,k,"")));});return;}
    var secs=P[room]&&P[room].sections,sec=secOf(room);
    if(secs){var sb=h("div.sp-sects",{role:"tablist",id:"sp-sects","aria-label":R[room].name});
      secs.forEach(function(s){sb.appendChild(h("button.sp-sect",{type:"button",role:"tab",id:"sp-sect-"+s.id,"data-sec":s.id,"aria-selected":s.id===sec?"true":"false",tabindex:s.id===sec?"0":"-1",
        on:{click:function(){put(SK+room,s.id);paint();}}},[h("span.sp-ki",{"aria-hidden":"true",html:ico(s.ic,14)}),h("span",{text:s.name})]));});
      sb.addEventListener("keydown",function(e){var ids=secs.map(function(s){return s.id;}),i=ids.indexOf(secOf(room)),n=-1;
        if(e.key==="ArrowRight")n=(i+1)%ids.length;else if(e.key==="ArrowLeft")n=(i+ids.length-1)%ids.length;if(n<0)return;e.preventDefault();put(SK+room,ids[n]);paint();var b=$("sp-sect-"+ids[n]);if(b)b.focus();});
      tier.appendChild(sb);var cur=secs.filter(function(s){return s.id===sec;})[0];tier.appendChild(h("p.sp-says",{id:"sp-says",text:cur.line}));box.appendChild(grid(cardsOf(R,P,room,sec)));}
    else{tier.appendChild(h("p.sp-says",{id:"sp-says",text:R[room].line}));box.appendChild(grid(cardsOf(R,P,room,"")));}
    box.setAttribute("aria-labelledby","sp-room-"+room);
    if(scroll){var c=$("sp-console");if(c&&c.getBoundingClientRect().top<0)try{c.scrollIntoView({block:"start",behavior:LV.still&&LV.still()?"auto":"smooth"});}catch(e){}}}
  find.addEventListener("input",function(){if(find.value)all=false;paint();});
  paint();
  /* the Menu's Display and settings, pressed on this page, opens the room asked for here rather than a second copy of it */
  UI.settingsHere=function(r){if(!v.isConnected)return false;if(r&&R[r]){room=r;put(RK,r);}all=false;find.value="";paint(true);try{find.focus({preventScroll:true});}catch(e){}return true;};};

/* the page's name in the trail and the tab, and its way in from anywhere */
LV.settingsPage={open:function(room,sec){LV.go("settings",{room:room||null,sec:sec||null});},plan:plan};
})();
