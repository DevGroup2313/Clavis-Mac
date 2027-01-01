/* CLAVIS · VESTA (build 179): support for long research and heavy work days, one step at a time.
   Her words (29 November 2026): "I also want Ingenium's entire Vesta page with its entire system and function to be built into Clavis
   and reworked to fit the app and Clavis' own ecosystem. I want all mentions of Ingenium and its pages and unimportant data to be
   scrubbed and replaced and reworded for the Clavis app. I think it would be a very important feature for my AuDHD accessibility needs
   and supporting me on long research and heavy work days inside of the app."
   What it is, part for part with Ingenium's Vesta (its modules r121, r235 and r291), made Clavis's:
   - The family's support module, carried whole (shared/support_core.html, as Ingenium keeps it in build/thoughts), drawn by this host:
     Now, Today asks of you, Routines, Steps, Time, the Inbox, Calm and the seven supports, each with its own switch.
   - The head: the words at the left, and her stepping stones across still water at the right (src/vesta_stones.js), the stone in the
     light being the step in hand.
   - The page in four parts under four raised card-tabs, as Ingenium's: Today (Now, what today asks of you, your routines), Work (Steps,
     Time, the Inbox), Calm (Calm, Clear words) and Supports (the switches). Each tab says what stands in its part now; the part is kept.
     A low-energy day's card stands above the parts.
   - Clavis's own in it: the Clepsydra is the timer, Clavis's thoughts panel is the Inbox, the bell's reminders are what today asks of you,
     the question you came with is in Now, the routines are those of a research day, and a research task breaks into the steps of a
     search, a citation or a translation (Clavis's rooms: the search, Fontes, Interpres).
   - Clear words, with no AI (Clavis has none, her rule): a voice that reads aloud (the device's own), and a reader that sets out what a
     message asks of you, its questions, dates, links and amounts, quoted as written, with a place for your own reply. Nothing is guessed,
     nothing pasted is kept, and nothing leaves the device.
   - Calm mode stops every movement (as Still does), stills the Clepsydra's chime and the water's drop, and keeps results short (five to
     a page, two lines each, no pictures). The raised look stays.
   - Every language of Clavis: English and French as the module writes them; Kreyòl from src/i18n/panels.js ("in": "support") and the rules
     below for lines built from a number, a time or a title; Spanish, Portuguese, Italian, Dutch and German from src/i18n/five.json and
     src/i18n/vesta5.js (build 224). A line with no words in the language shown is noted in LV.missing, as LV.T notes it. */
(function(){
"use strict";
var LV=window.LV;if(!LV||!window.SupportCore)return;
var T=LV.T,h=LV.h,$=LV.$,UI=LV.ui,SP=LV.support||{},W=window,D=document;
var K="clavis_vesta",PK="clavis_vesta_part",PN=W.LV_PANELS||{};
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v;}catch(e){return d;}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
/* the store: one object, kept on this device (and sealed by the lock when a profile has one); read again when the lock opens it */
var ST=null;
function store(){if(!ST){var s=get(K,null);ST=s&&typeof s==="object"&&!Array.isArray(s)?s:{};}return ST;}
function save(){if(ST)put(K,ST);}
function reread(){ST=null;try{if(SC)SC.refresh();}catch(e){}paint();}
W.addEventListener("clavis-store",function(e){if(e&&e.detail&&e.detail.key===K)reread();});
W.addEventListener("storage",function(e){if(e.key===K)reread();});
function trunc(t,n){t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n-1).replace(/\s+$/,"")+"…":t;}
function Q(t,n){return T("“","« ","« ")+trunc(t,n||90)+T("”"," »"," »");}

/* ================= THE MODULE'S WORDS IN KREYÒL, AND IN THE FIVE (build 224) ================= */
var RULES=[
  [/^Write in one line what done looks like for (« [\s\S]* »)\|Put what you need for it in front of you\|Do the first small part, for five minutes\|Look at what is left, and choose the next small part\|Stop, and write down where you are$/,
    function(m){return "Ekri nan yon liy kijan "+m[1]+" ap ye lè l fini|Mete devan ou sa ou bezwen pou li|Fè premye ti pati a, pandan senk minit|Gade sa ki rete, epi chwazi pwochen ti pati a|Kanpe, epi ekri kote ou rive";}],
  [/^Step (\d+) of (\d+) in “([\s\S]*)”: $/,function(m){return "Etap "+m[1]+" sou "+m[2]+" nan « "+m[3]+" »: ";}],
  [/^All steps of “([\s\S]*)” are done\.$/,function(m){return "Tout etap ki nan « "+m[1]+" » yo fini.";}],
  [/^(\d+) thoughts wait in the Inbox\.$/,function(m){return m[1]+" panse ap tann nan Bwat la.";}],
  [/^You opened (.+?) at ([^,]+), (.+) ago\.$/,function(m){return "Ou louvri "+m[1]+" a "+m[2]+", sa gen "+m[3]+".";}],
  [/^Step (\d+) of (\d+)$/,function(m){return "Etap "+m[1]+" sou "+m[2];}],
  [/^ · (\d+) done$/,function(m){return " · "+m[1]+" fini";}],
  [/^All (\d+) steps are done\.$/,function(m){return "Tout "+m[1]+" etap yo fini.";}],
  [/^Step (\d+) done$/,function(m){return "Etap "+m[1]+" fini";}],
  [/^(.+) open for (.+)$/,function(m){return m[1]+" louvri depi "+m[2];}],
  [/^And (\d+) more\.$/,function(m){return "Ak "+m[1]+" lòt ankò.";}]];
/* build 224: in Spanish, Portuguese, Italian, Dutch and German a whole line comes from src/i18n/five.json, and a line built from a number, a time
   or a title from its pattern there */
var RULES5=[
  [/^Write in one line what done looks like for [“„]([\s\S]*)[”“]\|Put what you need for it in front of you\|Do the first small part, for five minutes\|Look at what is left, and choose the next small part\|Stop, and write down where you are$/,
    "Write in one line what done looks like for “{0}”|Put what you need for it in front of you|Do the first small part, for five minutes|Look at what is left, and choose the next small part|Stop, and write down where you are"],
  [/^Step (\d+) of (\d+) in “([\s\S]*)”: $/,"Step {0} of {1} in “{2}”: "],[/^All steps of “([\s\S]*)” are done\.$/,"All steps of “{0}” are done."],
  [/^(\d+) thoughts wait in the Inbox\.$/,"{0} thoughts wait in the Inbox."],[/^You opened (.+?) at ([^,]+), (.+) ago\.$/,"You opened {0} at {1}, {2} ago."],
  [/^Step (\d+) of (\d+)$/,"Step {0} of {1}"],[/^ · (\d+) done$/," · {0} done"],[/^All (\d+) steps are done\.$/,"All {0} steps are done."],
  [/^Step (\d+) done$/,"Step {0} done"],[/^(.+) open for (.+)$/,"{0} open for {1}"],[/^And (\d+) more\.$/,"And {0} more."]];
function mT5(en){var w=W.LV_FIVE.word(LV.lang(),en);if(w!=null)return w;
  for(var i=0;i<RULES5.length;i++){var m=RULES5[i][0].exec(en);if(m)return LV.w.apply(LV,[RULES5[i][1]].concat(m.slice(1)));}
  LV.missing[en]=1;return null;}
function mT(en){if(LV.five())return mT5(en);if(LV.lang()!=="ht")return null;var e=PN[en];if(e&&e.ht!=null)return e.ht;
  for(var i=0;i<RULES.length;i++){var m=RULES[i][0].exec(en);if(m)return RULES[i][1](m);}
  var k=LV.HT&&LV.HT[en];if(k!=null)return k;LV.missing[en]=1;return null;}

/* ================= THE STEPS OF A RESEARCH TASK, AND KREYÒL'S DOING WORDS =================
   Each kind: its name, the doing words that start it, the words it may be about, and its steps in English, French and Kreyòl. Clavis's
   three come first (a search, a citation, a translation); then the module's own kinds, found by their Kreyòl doing words, with their
   steps in the three languages from src/i18n/panels.js. A Kreyòl word ends where a space or a mark of punctuation does. */
var E="(?=[\\s,.;:!?]|$)";
function kr(list){return new RegExp("^(?:"+list+")"+E,"i");}
var KINDS=[
  ["search",new RegExp("^(?:search(?: for)?|look up|look for|research|find (?:\\S+ )?(?:sources?|papers?|articles?|references?|books?|evidence|data)|chercher|rechercher|trouver (?:\\S+ )?(?:sources?|articles?|références?|livres?)|chèche|fè rechèch(?: sou)?|jwenn (?:\\S+ )?(?:sous|atik|liv|referans))"+E,"i"),
    /\b(?:sources?|papers|literature|bibliography|evidence|statistics)\b/i,
    "Write the question you are asking, in one line|Choose two or three words to search with: {o:the subject}|Search once in Clavis, in Everyday or Scholarly|Open the three most promising results, and keep what helps in your library|Write in one line what you found, and what is still missing",
    "Écrire la question que vous posez, en une ligne|Choisir deux ou trois mots pour chercher : {o:le sujet}|Chercher une fois dans Clavis, en Au quotidien ou Savant|Ouvrir les trois résultats les plus prometteurs, et garder ce qui aide dans votre bibliothèque|Écrire en une ligne ce que vous avez trouvé, et ce qui manque encore",
    "Ekri kesyon w ap poze a, nan yon liy|Chwazi de oswa twa mo pou chèche: {o:sijè a}|Chèche yon fwa nan Clavis, nan Chak jou oswa Akademik|Louvri twa rezilta ki pi pwomèt yo, epi kenbe sa ki ede nan bibliyotèk ou|Ekri nan yon liy sa ou jwenn, ak sa ki manke toujou"],
  ["cite",new RegExp("^(?:cite|reference|add (?:the )?(?:references|citations|sources|bibliography)|format (?:the )?(?:references|citations|bibliography)|make (?:a |the )?bibliography|citer|faire la bibliographie|site|fè bibliyografi)"+E,"i"),
    /\b(?:bibliography|citations?|footnotes|bibliographie|bibliyografi)\b/i,
    "Open Fontes, the well of sources|Gather the sources for {o:it} in one place|Choose the style the work asks for|Cite the first source, and check it once|Cite the rest one at a time, then export the list",
    "Ouvrir Fontes, le puits des sources|Rassembler les sources pour {o:cela} au même endroit|Choisir le style que demande le travail|Citer la première source, et la vérifier une fois|Citer les autres une à une, puis exporter la liste",
    "Louvri Fontes, pi sous yo|Rasanble sous yo pou {o:sa} nan yon sèl kote|Chwazi estil travay la mande a|Site premye sous la, epi verifye l yon fwa|Site lòt yo youn pa youn, epi ekspòte lis la"],
  ["translate",new RegExp("^(?:translate|traduire|tradui)"+E,"i"),null,
    "Open Interpres, the translator|Put in front of you the text to translate: {o:the text}|Translate the first sentence, and look up one word you are unsure of|Translate the rest, one part at a time|Read it through once in the new language",
    "Ouvrir Interpres, le traducteur|Mettre devant vous le texte à traduire : {o:le texte}|Traduire la première phrase, et vérifier un mot dont vous doutez|Traduire le reste, une partie à la fois|Le relire une fois dans la nouvelle langue",
    "Louvri Interpres, tradiktè a|Mete devan ou tèks pou tradui a: {o:tèks la}|Tradui premye fraz la, epi chèche yon mo ou pa sèten|Tradui rès la, yon pati alafwa|Li l yon fwa nan nouvo lang lan"]];
[["reach","rele|telefone|reponn|kontakte|voye (?:yon )?(?:mesaj|imèl|tèks|lèt)(?: bay)?|ekri (?:bay|a)|envite|remèsye|di mèsi|mande","Find the address or the number for"],
 ["study","etidye|revize|aprann|prepare (?:egzamen|tès|entèvyou|konpozisyon)","Gather your notes for"],
 ["read","li|reli|parkouri","Find {o:what you will read}"],
 ["code","kode|debòge|ranje (?:bug|kòd)","Open the file where the change goes"],
 ["write","ekri|redije|korije|reekri|fini ekri|tape","Open {o:the document}"],
 ["clean","netwaye|ranje|lave|bale|pase fè|pliye|vide|triye|fè (?:asyèt|lesiv)","Choose one small part of {o:the room}"],
 ["cook","kwit|kwizine|fè (?:manje|dine|dejene|soup|gato|pen)|prepare manje","Choose what to make"],
 ["buy","achte|fè makèt|fè komisyon|kòmande|al(?:e)? (?:chèche|achte)","Write a list of what you need: "],
 ["forms","peye|ranpli|aplike|renouvle|enskri|rezève|pran randevou|soumèt|voye dosye","Open the letter, the email or the website"],
 ["event","planifye|òganize|prepare (?:fèt|vwayaj|reyinyon|selebrasyon)","Write in one line what {o:it} is for"],
 ["move","mache|kouri|fè egzèsis|fè espò|naje|detire|al(?:e)? nan jim","Put on your shoes"],
 ["pack","fè valiz|prepare|pare","Write a list of what you need for {o:it}"]].forEach(function(x){
  var key=null;for(var k in PN){if(k.indexOf(x[2])===0&&k.indexOf("|")>0&&PN[k].in==="support"){key=k;break;}}
  if(key)KINDS.push([x[0],kr(x[1]),null,key,PN[key].fr,PN[key].ht]);});
/* a task written in Kreyòl, without "mwen bezwen", "fòk mwen" and the like at its start; "mwen" is "ou" in a step, which speaks to you */
function htClean(t){t=String(t||"").replace(/\s+/g," ").trim().replace(/[.!…]+$/,"");
  for(var k=0;k<3;k++)t=t.replace(/^(?:(?:mwen|m|nou)\s+(?:bezwen|dwe|vle|gen pou|pral|ap)\s+|fò(?:k)?\s+(?:mwen|m|nou)\s+|pa bliye\s+|sonje\s+|eseye\s+)/i,"").trim();
  return t.replace(/\bmwen an\b/gi,"ou a").replace(/\bmwen yo\b/gi,"ou yo").replace(/\bmwen\b/gi,"ou").replace(/(\s)m (?:nan|lan|an|la|a)\b/g,"$1ou a");}

/* ================= THE HOST: CLAVIS'S OWN PARTS, LENT TO THE MODULE ================= */
function clep(){return SP.clep||null;}
var lastCalm=null;
var H={
  app:"clavis",appName:"Clavis",
  lang:function(){return LV.lang();},T:mT,locale:function(){return LV.loc();},kinds:KINDS,
  dateLine:function(d){return LV.date(d,{weekday:"long",day:"numeric",month:"long"});},
  store:store,save:save,
  night:function(){return LV.night();},still:function(){return LV.still();},
  tc:function(){return LV.tc||null;},
  timer:{state:function(){var c=clep();return c?c.state():null;},start:function(n){var c=clep();if(c)c.start(n);},
    toggle:function(){var c=clep();if(c)c.toggle();},stop:function(){var c=clep();if(c)c.stop();},open:function(){var c=clep();if(c)c.open();}},
  timerName:function(){return T("The Clepsydra","La Clepsydre","Klepsid la");},
  toast:function(m,ms){LV.toast(m,ms);},
  quietOpen:function(){if(LV.qs_){if(LV.support&&LV.support.quiet)LV.support.quiet();else LV.qs_.open();}else throw new Error("no quiet screen");},
  accent:"#b8862f",
  cls:{card:"card",btn:"key small",primary:"key small primary",ghost:"key small",seg:"seg",segBtn:"key small",segOn:"",chip:"key tiny",select:"field",title:"h1",lede:"lede"},
  dayWord:{en:"research day",fr:"journée de recherche"},
  noHead:true,
  cards:["now","today","routines","steps","time","inbox","calm","words","supports"],
  taskExample:function(){return T("For example: find three sources for chapter two","Par exemple : trouver trois sources pour le chapitre deux","Pa egzanp: jwenn twa sous pou chapit de");},
  breakNote:function(){return T("Break it down reads the task: each part, its doing word and what it is about, and offers 3 to 6 small steps that name it, made on this device with no AI. Each is yours to rewrite. The first is meant to take less than five minutes.",
    "Découper lit la tâche : chaque partie, son verbe et ce qu’elle concerne, et propose 3 à 6 petites étapes qui la nomment, faites sur cet appareil, sans IA. Chacune est à réécrire. La première doit prendre moins de cinq minutes.",
    "Koupe l li travay la: chak pati, vèb li ak sou kisa li ye, epi li pwopoze 3 a 6 ti etap ki nonmen l, ki fèt sou aparèy sa a, san IA. Ou ka reekri chak youn. Premye a dwe pran mwens pase senk minit.");},
  breakDown:function(title){var t=String(title||"");if(LV.lang()==="ht")t=htClean(t);
    /* build 224: in the five, its own doing words first (src/i18n/vesta5.js); with none of them, the module reads it, and its steps come in the language shown */
    if(LV.five()){var s=LV.vesta5.steps(t,KINDS);if(s)return s;t=LV.vesta5.plain(t);}
    return SupportCore.steps(t);},
  /* the seven switches, in Clavis's words where Clavis does something of its own */
  rows:function(r){var Wd={
      calm:[T("Calm mode","Mode calme","Mòd kalm"),T("No motion and no chime from the Clepsydra, and results kept short: five to a page, two lines each, no pictures. The raised look stays.",
        "Aucun mouvement ni carillon de la Clepsydre, et des résultats courts : cinq par page, deux lignes chacun, sans images. Le relief reste.",
        "Okenn mouvman ni son klòch Klepsid la, ak rezilta ki kout: senk pa paj, de liy chak, san foto. Relyèf la rete.")],
      time:[T("Time you can see","Le temps visible","Tan ou ka wè"),T("The minutes left on the live time while the Clepsydra runs, and a clock with today’s date on this page.",
        "Les minutes restantes sur l’heure en direct pendant que la Clepsydre coule, et une horloge avec la date du jour sur cette page.",
        "Minit ki rete yo sou lè an dirèk la pandan Klepsid la ap koule, ak yon revèy ak dat jodi a sou paj sa a.")],
      focus:[T("Focus room","Salle de concentration","Sal konsantrasyon"),T("A quiet full-screen space with one task, the Clepsydra and a soft sound made on this device.",
        "Un espace plein écran et calme, avec une tâche, la Clepsydre et un son doux fait sur cet appareil.",
        "Yon espas trankil sou tout ekran an, ak yon sèl travay, Klepsid la ak yon son dous ki fèt sou aparèy sa a.")]};
    return r.map(function(x){var w=Wd[x[0]];return w?[x[0],x[1],w[0],w[1]]:x;});},
  /* Now: the question you came with, while the search is still going */
  nowRows:function(){var s=LV.session,out=[];
    if(s&&!s.found&&s.intent&&Date.now()-(s.lastAt||0)<30*6e4)out.push({ico:"🎯",text:T("You came for: ","Vous cherchiez : ","Ou te vin chèche: ")+Q(s.intent),
      acts:[["✓ "+T("Found it","Trouvé","Mwen jwenn li"),function(){if(SP.found)SP.found();SC.refresh();},1],[T("Put the rest aside","Mettre le reste de côté","Mete rès la sou kote"),function(){if(SP.aside)SP.aside();SC.refresh();}]]});
    return out;},
  /* what today asks of you: the bell's reminders, the thoughts that asked to come back, the Clepsydra's sessions */
  todayRows:function(){var out=[];
    try{(SP.bellAll?SP.bellAll():[]).forEach(function(r){if(r.id==="thoughts")return;   /* Now counts the thoughts waiting */
      out.push({ico:"🔔",text:r.title,essential:!!r.high,acts:[r.go?[r.go[0],function(){r.go[1]();SC.refresh();},1]:null,
        ["✓ "+T("Done, clear it","Fait, l’effacer","Fini, efase l"),function(){if(SP.bellMark)SP.bellMark(r.id,{done:r.sig});SC.refresh();}]].filter(Boolean)});});}catch(e){}
    try{var tc=LV.tc,d0=new Date();d0.setHours(0,0,0,0);var end=d0.getTime()+864e5;
      if(tc&&SC.on("inbox"))tc.list().forEach(function(it){if(it&&it.remindAt&&it.remindAt<end&&!it.done)out.push({ico:"⏰",essential:true,
        text:T("A thought you asked to come back to: ","Une pensée que vous vouliez retrouver : ","Yon panse ou te vle tounen sou li: ")+Q(it.t,80),
        acts:[[T("Open it","L’ouvrir","Louvri l"),function(){try{tc.inbox(it.id);}catch(e){}}]]});});}catch(e){}
    try{var c=clep();if(c){var st=c.state();out.push({ico:"⏳",text:SP.clepTodayText?SP.clepTodayText():"",
      acts:st.running?null:[[T("Start one","En lancer une","Kòmanse youn"),function(){c.start(st.focusLen);SC.refresh();}]]});}}catch(e){}
    return out;},
  /* the routines of a research day */
  routines:function(){return [
    {id:"start",when:"start",icon:"🌅",en:"Start of a research day",fr:"Début d’une journée de recherche",ht:"Kòmansman yon jounen rechèch",steps:[
      {en:"Water, and anything you take in the morning",fr:"De l’eau, et ce que vous prenez le matin",ht:"Dlo, ak nenpòt sa ou pran nan maten"},
      {en:"Write the question you are working on, in one line",fr:"Écrire en une ligne la question sur laquelle vous travaillez",ht:"Ekri nan yon liy kesyon w ap travay sou li a"},
      {en:"Look at what waits for later on Home: just look",fr:"Regarder ce qui attend pour plus tard sur l’Accueil : simplement regarder",ht:"Gade sa k ap tann pou pita sou Akèy la: jis gade"},
      {en:"Choose the first small step",fr:"Choisir la première petite étape",ht:"Chwazi premye ti etap la"},
      {en:"Start one Clepsydra session",fr:"Lancer une séance de Clepsydre",ht:"Kòmanse yon seyans Klepsid"}]},
    {id:"end",when:"end",icon:"🌙",en:"End of a research day",fr:"Fin d’une journée de recherche",ht:"Fen yon jounen rechèch",steps:[
      {en:"Keep what you found in your library",fr:"Garder ce que vous avez trouvé dans votre bibliothèque",ht:"Kenbe sa ou jwenn nan bibliyotèk ou"},
      {en:"Write where the search stopped, in one line",fr:"Noter où la recherche s’est arrêtée, en une ligne",ht:"Ekri kote rechèch la rete, nan yon liy"},
      {en:"Empty your head into the Inbox",fr:"Vider sa tête dans la Boîte",ht:"Vide tèt ou nan Bwat la"},
      {en:"Put tomorrow’s first search aside for later",fr:"Mettre de côté la première recherche de demain",ht:"Mete premye rechèch demen an sou kote pou pita"}]}];},
  /* a low-energy day: three small ways in */
  lowActs:function(box,a){box.appendChild(a.btn("⏱ "+a.T("Just start · 2 min","Juste commencer · 2 min"),"primary",function(){SC.justStart();}));
    if(SC.on("focus"))box.appendChild(a.btn("🎧 "+a.T("Open the Focus room","Ouvrir la salle de concentration"),"ghost",function(){SC.openFocus();}));
    box.appendChild(a.btn(a.T("I need quiet","J’ai besoin de calme"),"ghost",function(){SC.quiet();}));},
  /* Calm: what calm mode does in Clavis, then Display's own motion, text, spacing and letters, here too */
  calmRows:function(box){var hh=box.querySelector('[data-sc-key="calm"] .sc-sw-h');
    if(hh)hh.textContent=T("Still and quiet: no motion, no chime from the Clepsydra, and short results: five to a page, two lines each, no pictures. The raised look stays.","Immobile et silencieux : aucun mouvement, aucun carillon de la Clepsydre, et des résultats courts : cinq par page, deux lignes chacun, sans images. Le relief reste.","San mouvman e trankil: okenn son klòch Klepsid la, ak rezilta ki kout: senk pa paj, de liy chak, san foto. Relyèf la rete.");
    [["🌊","motion",T("Motion","Mouvement"),[["full",T("Full","Complet")],["calm",T("Calm","Calme")],["still",T("Still","Immobile")]]],
     ["🔠","text",T("Text size","Taille du texte"),[["s",T("Smaller","Plus petit")],["m",T("Standard","Standard")],["l",T("Larger","Plus grand")],["xl",T("Largest","Le plus grand")]]],
     ["↕","gap",T("Line spacing","Interligne"),[["normal",T("Standard","Standard")],["roomy",T("Roomy","Aéré")]]],
     ["🔤","font",T("Reading letters","Lettres de lecture"),[["family",T("Family","Famille")],["legible",T("Hyperlegible","Hyperlisible")],["book",T("Book","Livre")]]]].forEach(function(r){
      box.appendChild(h("div.sc-sw.vs-sw",{"data-sc-key":"vs-"+r[1]},[h("span.sc-sw-ic",{"aria-hidden":"true",text:r[0]}),h("span.sc-sw-t",null,[h("span.sc-sw-l",{text:r[2]})]),
        UI.seg(r[3],LV.S[r[1]],function(v){LV.set(r[1],v);},r[2])]));});},
  extraCards:{words:function(a){return wordsCard(a);}},
  applyCalm:function(c){if(c===lastCalm)return;var first=lastCalm===null;lastCalm=c;if(!first||c){LV.dress();LV.emit("calm",c);}},
  applyLow:function(){var de=D.documentElement,off=!SC.on("inbox");if(de.hasAttribute("data-vs-inbox-off")!==off)de.toggleAttribute("data-vs-inbox-off",off);}};
var SC=SupportCore.create(H);
/* the Inbox switched off: its side button goes, and Ctrl and the full stop says so rather than open it */
W.addEventListener("keydown",function(e){if(!e.ctrlKey||e.altKey||e.metaKey||!(e.key==="."||e.code==="Period"))return;if(SC.on("inbox"))return;
  e.preventDefault();e.stopImmediatePropagation();LV.toast(T("The Inbox is switched off in Vesta’s supports.","La Boîte est désactivée dans les aides de Vesta.","Bwat la etenn nan sipò Vesta yo."));},true);

/* ================= CLEAR WORDS, WITH NO AI ================= */
function wordsCard(a){var c=a.card("words",T("Clear words","Des mots clairs","Mo klè"),false);
  c.appendChild(h("p.sc-note",{text:T("Reading aids that work on this device, with no AI: a voice that reads aloud, and a reader that sets out what a message asks of you, quoted as written.",
    "Des aides à la lecture qui fonctionnent sur cet appareil, sans IA : une voix qui lit à haute voix, et un lecteur qui expose ce qu’un message vous demande, cité tel qu’il est écrit.",
    "Èd pou li ki mache sou aparèy sa a, san IA: yon vwa ki li fò, ak yon lektè ki montre sa yon mesaj mande w, jan l ekri a.")}));
  c.appendChild(h("div.sc-acts.sc-gap.vs-words-keys",null,[
    UI.key("🔊 "+T("Read aloud","Lire à voix haute","Li fò"),function(){readAloud();},"small",{id:"vs-aloud"}),
    UI.key("📨 "+T("Read a message plainly","Lire un message simplement","Li yon mesaj klèman"),function(){plainSheet("read");},"small",{id:"vs-plain"}),
    UI.key("✍️ "+T("Start a reply","Commencer une réponse","Kòmanse yon repons"),function(){plainSheet("reply");},"small",{id:"vs-reply"})]));
  c.appendChild(h("p.sc-note.vs-private",{text:T("What you paste is read here, is never kept, and never leaves this device.","Ce que vous collez est lu ici, n’est jamais gardé, et ne quitte jamais cet appareil.","Sa ou kole a li isit la, yo pa janm kenbe l, e li pa janm kite aparèy sa a.")}));
  return c;}
/* the device's own voices; Kreyòl, which few devices speak, is read by a French voice when there is one, and the sheet says so */
function voices(){try{return W.speechSynthesis?speechSynthesis.getVoices()||[]:[];}catch(e){return [];}}
function voiceFor(code){var vs=voices(),c=code.toLowerCase(),v=null;
  vs.some(function(x){var l=String(x.lang||"").toLowerCase().replace("_","-");if(l===c||l.indexOf(c+"-")===0||(c.length>2&&l===c)){v=x;return true;}return false;});
  if(!v&&c.length>2)vs.some(function(x){if(String(x.lang||"").toLowerCase().indexOf(c.slice(0,2))===0){v=x;return true;}return false;});return v;}
function readAloud(){var st=store(),can=!!(W.speechSynthesis&&W.SpeechSynthesisUtterance);
  var ta=h("textarea.field.vs-ta",{rows:"7",id:"vs-aloud-text","aria-label":T("The words to read aloud","Les mots à lire à voix haute","Mo pou li fò yo"),placeholder:T("Paste or type what you want to hear","Collez ou tapez ce que vous voulez entendre","Kole oswa tape sa ou vle tande")});
  var def=LV.five()?LV.loc():LV.lang()==="fr"?"fr-FR":LV.lang()==="ht"?"ht":"en-GB",langSel=h("select.field.vs-sel",{id:"vs-aloud-lang","aria-label":T("The voice’s language","La langue de la voix","Lang vwa a")});
  [{v:"en-GB",n:T("English (UK)","Anglais (Royaume-Uni)","Anglè (Wayòm Ini)")},{v:"en-US",n:T("English (US)","Anglais (États-Unis)","Anglè (Etazini)")},{v:"fr-FR",n:"Français"},{v:"ht",n:"Kreyòl"}].concat((W.LV_FIVE?W.LV_FIVE.names:[]).map(function(x){return {v:W.LV_FIVE.loc(x[0]),n:x[1]};})).forEach(function(o){var op=h("option",{value:o.v,text:o.n});if(o.v===(st.wordsLang||def))op.selected=true;langSel.appendChild(op);});
  var note=h("p.vs-note",{id:"vs-aloud-note","aria-live":"polite"});
  function says(){var code=langSel.value,v=can?voiceFor(code==="ht"?"ht":code):null;
    if(!can){note.textContent=T("This device offers no voice to read aloud.","Cet appareil n’offre aucune voix pour lire à voix haute.","Aparèy sa a pa gen okenn vwa pou li fò.");return null;}
    if(!v&&code==="ht"){var f=voiceFor("fr-FR")||voiceFor("fr");note.textContent=f?T("No Kreyòl voice on this device: a French voice reads it, which is close but not the same.","Pas de voix kreyòl sur cet appareil : une voix française le lit, proche mais pas pareille.","Pa gen vwa Kreyòl sou aparèy sa a: se yon vwa franse ki li l, li pre men se pa menm bagay la."):T("This device has no voice for this language yet; your system’s settings can add one.","Cet appareil n’a pas encore de voix pour cette langue ; les réglages de votre système peuvent en ajouter une.","Aparèy sa a poko gen vwa pou lang sa a; reglaj sistèm ou ka ajoute youn.");return f;}
    note.textContent=v?T("Read by the device’s own voice: ","Lu par la voix de l’appareil : ","Se vwa aparèy la ki li l: ")+v.name+".":T("This device has no voice for this language yet; your system’s settings can add one.","Cet appareil n’a pas encore de voix pour cette langue ; les réglages de votre système peuvent en ajouter une.","Aparèy sa a poko gen vwa pou lang sa a; reglaj sistèm ou ka ajoute youn.");return v;}
  langSel.addEventListener("change",function(){st.wordsLang=langSel.value;save();says();});
  try{if(can)speechSynthesis.addEventListener("voiceschanged",says);}catch(e){}
  var rate=String(st.wordsRate||1);
  var speed=UI.seg([["0.8",T("Slower","Plus lent","Pi dousman")],["1",T("Standard","Standard")],["1.2",T("Faster","Plus vite","Pi vit")]],rate,function(v){st.wordsRate=+v;save();},T("Speed","Vitesse","Vitès"));
  var go=UI.key("▶ "+T("Read aloud","Lire à voix haute","Li fò"),function(){if(!can)return;var t=ta.value.trim();if(!t){ta.focus();return;}
      try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t),v=says(),code=langSel.value;u.lang=code==="ht"?(v?v.lang:"fr-FR"):code;if(v)u.voice=v;u.rate=+(st.wordsRate||1);speechSynthesis.speak(u);}catch(e){}},"small primary",{id:"vs-aloud-go"}),
    pause=UI.key("⏸ "+T("Pause","Pause","Poz"),function(){try{if(speechSynthesis.paused)speechSynthesis.resume();else speechSynthesis.pause();}catch(e){}},"small",{id:"vs-aloud-pause"}),
    stop=UI.key("■ "+T("Stop","Arrêter","Kanpe"),function(){try{speechSynthesis.cancel();}catch(e){}},"small",{id:"vs-aloud-stop"});
  if(!can){go.disabled=true;pause.disabled=true;stop.disabled=true;}
  UI.sheet({title:T("Read aloud","Lire à voix haute","Li fò"),center:true,cls:"vs-sheet",body:[ta,
      h("div.vs-row",null,[h("span.vs-lab",{text:T("Speed","Vitesse","Vitès")}),speed]),h("div.vs-row",null,[h("span.vs-lab",{text:T("Language","Langue","Lang")}),langSel]),note,
      h("div.vs-row.vs-acts",null,[go,pause,stop])],
    onClose:function(){try{if(W.speechSynthesis)speechSynthesis.cancel();}catch(e){}}});
  says();setTimeout(function(){try{ta.focus();}catch(e){}},60);}

/* the reader: each sentence as written, sorted by what it holds; nothing is guessed, and the tone and the meaning are left to you */
/* build 224: "am 3. Oktober", "z. B.", "Sra." and the like stay in one sentence */
var DOT=/(?:(?:^|[\s(])\d{1,2}\.(?=[ \t]+(?:Januar|Jänner|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b)|(?:^|[\s(])(?:z\.[ \t]?B\.|d\.[ \t]?h\.|u\.[ \t]?a\.|o\.[ \t]?a\.|p\.[ \t]?ej\.|bzw\.|ca\.|Nr\.|Dr\.|Prof\.|Sr\.|Sra\.|Srta\.|Dra\.|Ud\.|Uds\.|Sig\.|Dott\.|dhr\.|mevr\.|bijv\.|nr\.|art\.|pág\.|núm\.))(?=[ \t])/g;
function sentences(t){return String(t||"").replace(/\r/g,"").replace(DOT,function(m){return m.replace(/\./g,"\u0001");}).replace(/([.!?…])(["'”“»)\]]*)[ \t]+/g,"$1$2\n").replace(/\u0001/g,".").split(/\n+/).map(function(s){return s.replace(/\s+/g," ").trim();}).filter(Boolean);}
var ASK_EN=/\b(?:please|kindly|could you|can you|would you|will you|i need you to|i'd like you to|i would like you to|make sure|be sure to|remember to|don't forget|do not forget|let me know|you need to|you must|you should|is due|are due|deadline)\b/i;
var ASK_FR=/(?:^|[\s(«"'’])(?:merci de|veuillez|pourriez-vous|pouvez-vous|pourrais-tu|peux-tu|n['’]oubliez pas|n['’]oublie pas|il faut que vous|vous devez|je vous prie|prière de|pensez à|faites-moi savoir|tenez-moi au courant|date limite)(?=[\s,.;:!?)»"']|$)/i;
var ASK_HT=/(?:^|[\s(«"'])(?:tanpri|silvouplè|souple|eske ou ka|èske ou ka|ou ta ka|ou kapab|fòk ou|fò ou|ou dwe|pa bliye|sonje pou|fè m konnen|voye ban m(?:wen)?|rele m|reponn mwen|konfime|dat limit)(?=[\s,.;:!?)»"']|$)/i;
var MONTHS="january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|janvye|fevriye|mas|me|jen|jiyè|out|septanm|oktòb|novanm|desanm";
var WHEN=[/\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tonight|tomorrow|next week|this week|end of the day|by noon)\b/i,
  /(?:^|[\s(«"'])(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|aujourd['’]hui|demain|ce soir|la semaine prochaine|cette semaine|lendi|madi|mèkredi|jedi|vandredi|samdi|dimanch|jodi a|demen|aswè a|semèn pwochèn|semèn sa a)(?=[\s,.;:!?)»"']|$)/i,
  new RegExp("\\b\\d{1,2}(?:st|nd|rd|th|er)?\\s+(?:"+MONTHS+")(?=[\\s,.;:!?)]|$)|(?:^|[\\s(])(?:"+MONTHS+")\\s+\\d{1,2}\\b","i"),
  /\b\d{1,2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.)(?=[\s,.;:!?)]|$)/i,/\b\d{1,2}[:h]\d{2}\b/,/\b\d{1,2}\s?h(?=[\s,.;:!?)]|$)/,/\b\d{1,2}è(?=[\s,.;:!?)]|$)/,
  /\b\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?\b/,/\b\d{4}-\d{2}-\d{2}\b/];
var LINK=/\bhttps?:\/\/[^\s<>"'”»)]+|\bwww\.[^\s<>"'”»)]+|[^\s@<>()"'«»]+@[^\s@<>()"'«»]+\.[a-z]{2,}/gi;
var MONEY=/(?:[$€£]\s?\d[\d,.  ]*\d|[$€£]\s?\d|\b\d[\d,.  ]*\s?(?:\$|€|£|usd|eur|gbp|htg|gourdes?|goud|dollars?|dola|euros?|pounds?|%))/gi;
function plainRead(text){var ss=sentences(text),out={q:[],ask:[],when:[],links:[],money:[],words:0,min:1};
  ss.forEach(function(s){var isQ=/\?["'”“»)\]]*$/.test(s);if(isQ)out.q.push(s);
    else if(ASK_EN.test(s)||ASK_FR.test(s)||ASK_HT.test(s)||(LV.vesta5&&LV.vesta5.asks(s)))out.ask.push(s);
    if(WHEN.some(function(re){return re.test(s);})||(LV.vesta5&&LV.vesta5.when(s)))out.when.push(s);});
  var seen={};(String(text||"").match(LINK)||[]).forEach(function(x){x=x.replace(/[.,;:!?]+$/,"");if(!seen[x]){seen[x]=1;out.links.push(x);}});
  seen={};(String(text||"").match(MONEY)||[]).forEach(function(x){x=x.trim().replace(/[.,]+$/,"");if(x&&!seen[x]){seen[x]=1;out.money.push(x);}});
  out.words=String(text||"").split(/\s+/).filter(Boolean).length;out.min=Math.max(1,Math.round(out.words/200));return out;}
function outline(r){var L=[T("Hello,","Bonjour,","Bonjou,"),""];
  r.q.forEach(function(s){L.push(T("On your question ","Sur votre question ","Sou kesyon ou ")+Q(s,80)+T(": "," : ",": "));});
  r.ask.forEach(function(s){L.push(LV.w("About {0}: ",Q(s,80))||T("About ","À propos de ","Konsènan ")+Q(s,80)+T(": "," : ",": "));});
  r.when.forEach(function(s){if(r.q.indexOf(s)<0&&r.ask.indexOf(s)<0)L.push(T("For the date in ","Pour la date dans ","Pou dat ki nan ")+Q(s,80)+T(": "," : ",": "));});
  L.push(T("Anything else you want to say: ","Ce que vous voulez ajouter : ","Lòt bagay ou vle di: "),"",T("Your name","Votre nom","Non ou"));return L.join("\n");}
function plainSheet(mode){
  var ta=h("textarea.field.vs-ta",{rows:"7",id:"vs-plain-text","aria-label":T("The message","Le message","Mesaj la"),placeholder:T("Paste the message here","Collez le message ici","Kole mesaj la isit la")});
  var res=h("div.vs-res",{id:"vs-plain-out","aria-live":"polite"});
  function sec(title,list,quote){var b=h("div.vs-sec");b.appendChild(h("h4",{text:title}));
    if(!list.length)b.appendChild(h("p.vs-none",{text:T("None found.","Aucun trouvé.","Pa jwenn okenn.")}));
    else{var ul=h("ul");list.forEach(function(x){ul.appendChild(h("li",{text:quote?Q(x,400):x}));});b.appendChild(ul);}return b;}
  function read(){var t=ta.value.trim();LV.clear(res);if(!t){ta.focus();return;}var r=plainRead(t);
    res.appendChild(sec(T("Questions it asks","Les questions qu’il pose","Kesyon li poze yo"),r.q,true));
    res.appendChild(sec(T("What it asks you to do","Ce qu’il vous demande de faire","Sa li mande w fè"),r.ask,true));
    res.appendChild(sec(T("Dates and times","Dates et heures","Dat ak lè"),r.when,true));
    res.appendChild(sec(T("Links and e-mail addresses","Liens et adresses e-mail","Lyen ak adrès imèl"),r.links,false));
    res.appendChild(sec(T("Amounts","Montants","Montan"),r.money,false));
    res.appendChild(h("p.vs-len",{text:T(r.words+" words, about "+r.min+" min to read",r.words+" mots, environ "+r.min+" min de lecture",r.words+" mo, anviwon "+r.min+" min pou li",LV.w("{0} words, about {1} min to read",r.words,r.min))}));
    res.appendChild(h("p.vs-note",{text:T("Clavis does not guess the tone or the meaning. Each line above is quoted as written.","Clavis ne devine ni le ton ni le sens. Chaque ligne ci-dessus est citée telle qu’elle est écrite.","Clavis pa devine ton an ni sans lan. Chak liy anlè a site jan l ekri a.")}));}
  function reply(){var t=ta.value.trim();LV.clear(res);if(!t){ta.focus();return;}
    var out=h("textarea.field.vs-ta.vs-outline",{rows:"10",id:"vs-reply-text","aria-label":T("Your reply","Votre réponse","Repons ou")});out.value=outline(plainRead(t));
    res.appendChild(h("p.vs-note",{text:T("Clavis never writes the reply: these are the places for your own words, one for each thing the message asks.","Clavis n’écrit jamais la réponse : ce sont les places pour vos propres mots, une pour chaque chose que le message demande.","Clavis pa janm ekri repons lan: se plas pou pwòp mo pa w, youn pou chak bagay mesaj la mande.")}));
    res.appendChild(out);res.appendChild(h("div.vs-row.vs-acts",null,[UI.key("⧉ "+T("Copy the reply","Copier la réponse","Kopye repons lan"),function(){LV.copy(out.value);},"small",{id:"vs-reply-copy"})]));}
  UI.sheet({title:mode==="reply"?T("Start a reply","Commencer une réponse","Kòmanse yon repons"):T("Read a message plainly","Lire un message simplement","Li yon mesaj klèman"),center:true,cls:"vs-sheet vs-plain",
    body:[ta,h("div.vs-row.vs-acts",null,[UI.key(T("Read it plainly","Le lire simplement","Li l klèman"),read,"small"+(mode==="reply"?"":" primary"),{id:"vs-plain-go"}),
      UI.key(T("Start a reply","Commencer une réponse","Kòmanse yon repons"),reply,"small"+(mode==="reply"?" primary":""),{id:"vs-reply-go"})]),res,
      h("p.vs-note.vs-private",{text:T("What you paste is read here, is never kept, and never leaves this device.","Ce que vous collez est lu ici, n’est jamais gardé, et ne quitte jamais cet appareil.","Sa ou kole a li isit la, yo pa janm kenbe l, e li pa janm kite aparèy sa a.")})]});
  setTimeout(function(){try{ta.focus();}catch(e){}},60);}

/* ================= THE PAGE ================= */
var PARTS=["today","work","calm","supports"];
var ICO={today:'<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  work:'<path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><path d="m3.8 6.4 1.4 1.4 2.4-2.6M3.8 11.9l1.4 1.4 2.4-2.6"/><circle cx="5.4" cy="17.5" r="1.3"/>',
  calm:'<path d="M5 19c0-8 5.5-13.5 14-14-.5 8.5-6 14-14 14z"/><path d="M5 19c3.5-4 6.5-6.5 10-8.5"/>',
  supports:'<rect x="3" y="5" width="18" height="6" rx="3"/><circle cx="16" cy="8" r="1.9"/><rect x="3" y="13" width="18" height="6" rx="3"/><circle cx="8" cy="16" r="1.9"/>',
  chev:'<path d="m9 6 6 6-6 6"/>'};
function svg(k,c){return '<svg class="'+(c||"")+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+ICO[k]+'</svg>';}
function partName(k){return {today:T("Today","Aujourd’hui","Jodi a"),work:T("Work","Travail","Travay"),calm:T("Calm","Calme","Kalm"),supports:T("Supports","Aides","Sipò")}[k];}
function partLine(k){return {today:T("What is in front of you now, what today asks of you, and your routines for starting and ending the research day.","Ce qui est devant vous maintenant, ce que la journée vous demande, et vos routines pour commencer et finir la journée de recherche.","Sa ki devan ou kounye a, sa jodi a mande w, ak woutin ou yo pou kòmanse ak fini jounen rechèch la."),
  work:T("Your task as small steps, time you can see, and the Inbox for the thoughts that come while you search.","Votre tâche en petites étapes, le temps visible, et la Boîte pour les pensées qui viennent pendant que vous cherchez.","Travay ou an ti etap, tan ou ka wè, ak Bwat la pou panse ki vini pandan w ap chèche."),
  calm:T("A quieter screen when things feel like too much, and reading aids that make a message plain, with no AI.","Un écran plus calme quand c’est trop, et des aides à la lecture qui rendent un message clair, sans IA.","Yon ekran pi trankil lè bagay yo twòp, ak èd pou li ki fè yon mesaj klè, san IA."),
  supports:T("Each support has its own switch. Off, it leaves the page and the side buttons alone; on, it is here.","Chaque aide a son propre interrupteur. Désactivée, elle laisse la page et les boutons latéraux tranquilles ; activée, elle est ici.","Chak sipò gen pwòp switch li. Lè l etenn, li kite paj la ak bouton sou kote yo trankil; lè l limen, li la a.")}[k];}
function partNow(){var p=null;try{p=localStorage.getItem(PK);}catch(e){}return PARTS.indexOf(p)>=0?p:"today";}
function nextIdx(t){if(!t)return -1;for(var i=0;i<t.steps.length;i++)if(!t.steps[i].done&&!t.steps[i].skip)return i;for(var j=0;j<t.steps.length;j++)if(!t.steps[j].done)return j;return -1;}
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+("0"+s%60).slice(-2);}
/* what each tab says stands in its part now */
function status(k){
  if(k==="today"){if(SC.lowToday())return T("A low-energy day: only the essentials","Un jour à faible énergie : l’essentiel seulement","Yon jou ki gen ti enèji: sèlman sa ki esansyèl");
    var t=SC.on("tiny")?SC.current():null,i=nextIdx(t);
    if(t&&i>=0)return T("Step "+(i+1)+" of "+t.steps.length+": ","Étape "+(i+1)+" sur "+t.steps.length+" : ","Etap "+(i+1)+" sou "+t.steps.length+": ",LV.w("Step {0} of {1}: ",i+1,t.steps.length))+trunc(t.steps[i].t,70);
    var r=SC.on("routines")?SC.suggestedRoutine():null;if(r)return T("A good moment for: ","Un bon moment pour : ","Yon bon moman pou: ")+SC.rName(r).replace(/^\S+\s/,"");
    if(t&&t.steps.length)return T("Every step of ","Toutes les étapes de ","Tout etap ")+Q(t.title,50)+T(" is done"," sont faites"," yo fini");
    var s=LV.session;if(s&&!s.found&&s.intent)return T("You came for: ","Vous cherchiez : ","Ou te vin chèche: ")+Q(s.intent,60);
    return T("Nothing planned yet","Rien de prévu pour l’instant","Anyen poko planifye");}
  if(k==="work"){var m=H.timer.state(),x=LV.tc,n=x&&SC.on("inbox")?x.list().length:0,line;
    if(m&&m.running)line=(m.phase==="focus"?T("Focus: ","Concentration : ","Konsantrasyon: "):T("Break: ","Pause : ","Poz: "))+mmss(m.remaining)+T(" left"," restantes"," ki rete");
    else if(m&&m.remaining<m.total)line=T("Paused: ","En pause : ","An poz: ")+mmss(m.remaining)+T(" left"," restantes"," ki rete");
    else{var t2=SC.on("tiny")?SC.current():null,i2=nextIdx(t2);line=t2&&i2>=0?T("Next: ","Ensuite : ","Apre sa: ")+trunc(t2.steps[i2].t,60):T("Steps, the Clepsydra and the Inbox","Les étapes, la Clepsydre et la Boîte","Etap yo, Klepsid la ak Bwat la");}
    if(n)line+=n===1?T(" · 1 thought in the Inbox"," · 1 pensée dans la Boîte"," · 1 panse nan Bwat la"):T(" · "+n+" thoughts in the Inbox"," · "+n+" pensées dans la Boîte"," · "+n+" panse nan Bwat la",LV.w(" · {0} thoughts in the Inbox",n));
    return line;}
  if(k==="calm"){var sz={s:T("Smaller","Plus petit"),m:T("Standard","Standard"),l:T("Larger","Plus grand"),xl:T("Largest","Le plus grand")}[LV.S.text]||T("Standard","Standard");
    return (SC.on("calm")?T("Calm mode on","Mode calme activé","Mòd kalm limen"):T("Calm mode off","Mode calme désactivé","Mòd kalm etenn"))+" · "+T("Text: ","Texte : ","Tèks: ")+sz;}
  var on=SC.rows().filter(function(r){return SC.on(r[0]);}).length,all=SC.rows().length;
  return T(on+" of "+all+" on",on+" sur "+all+" activées",on+" sou "+all+" limen",LV.w("{0} of {1} on",on,all));}
/* the head's label and its stones: the step in hand, among at most five stones */
function stepInfo(){var t=SC.on("tiny")?SC.current():null;
  if(!t)return {n:5,c:0,big:T("One step at a time","Une étape à la fois","Yon etap alafwa"),line:""};
  var len=t.steps.length;if(!len)return {n:5,c:0,big:T("Nothing planned yet","Rien de prévu pour l’instant","Anyen poko planifye"),line:t.title};
  var i=nextIdx(t),n=Math.min(5,len);if(i<0)return {n:n,c:n,big:T("Every step done","Toutes les étapes sont faites","Tout etap yo fini"),line:t.title};
  var c=len<=5?i:(i<2?i:(i>len-3?n-(len-i):2));
  return {n:n,c:c,big:T("Step "+(i+1)+" of "+len,"Étape "+(i+1)+" sur "+len,"Etap "+(i+1)+" sou "+len,LV.w("Step {0} of {1}",i+1,len)),line:t.steps[i].t};}
var lastHead="",IV=0,riseT=0;
function paint(){var v=$("vesta");if(!v||!v.isConnected)return;
  PARTS.forEach(function(k){var s=v.querySelector('.vs-tab[data-part="'+k+'"] .vs-tab-s');if(s){var x=status(k);if(s.textContent!==x)s.textContent=x;}});
  var si=stepInfo(),sig=si.n+"|"+si.c+"|"+si.big+"|"+si.line+"|"+LV.lang();if(sig===lastHead)return;lastHead=sig;
  var b=$("vs-label-n"),l=$("vs-label-t"),pool=$("vs-pool");if(b)b.textContent=si.big;if(l)l.textContent=si.line?trunc(si.line,120):"";
  if(pool)pool.setAttribute("aria-label",T("Stepping stones across still water.","Des pierres de gué sur une eau calme.","Wòch pou travèse sou dlo trankil.")+" "+si.big+(si.line?": "+trunc(si.line,120):"")+". "+T("Press a stone and the water answers.","Touchez une pierre et l’eau répond.","Peze yon wòch epi dlo a reponn."));
  if(LV.vestaStones)LV.vestaStones.setSteps(si.n,si.c);}
function setPart(k,focusTab){if(PARTS.indexOf(k)<0)return;var v=$("vesta");try{localStorage.setItem(PK,k);}catch(e){}if(!v)return;
  v.setAttribute("data-part",k);
  LV.qsa(".vs-tab",v).forEach(function(b){var on=b.getAttribute("data-part")===k;b.setAttribute("aria-selected",on?"true":"false");b.tabIndex=on?0:-1;});
  var pn=$("vs-parts");if(pn)pn.setAttribute("aria-labelledby","vs-tab-"+k);
  clearTimeout(riseT);if(!LV.still()){v.setAttribute("data-rise","1");riseT=setTimeout(function(){v.removeAttribute("data-rise");},760);}else v.removeAttribute("data-rise");
  if(focusTab){var t=v.querySelector('.vs-tab[data-part="'+k+'"]');if(t)try{t.focus();}catch(e){}}
  LV.emit("vesta-part",k);paint();}
UI.vesta=function(m,p){var cur=PARTS.indexOf(p&&p.part)>=0?p.part:partNow();try{localStorage.setItem(PK,cur);}catch(e){}
  var v=h("div.view.vs-view",{id:"vesta","data-part":cur});m.appendChild(v);document.title="Vesta · Clavis";lastHead="";
  var sun='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false">'+ICO.today+'</svg>';
  var keys=h("div.vs-keys",null,[UI.key([h("span.vs-ki",{"aria-hidden":"true",html:sun}),h("span",{text:T("Open Today","Ouvrir Aujourd’hui","Louvri Jodi a")})],function(){setPart("today",true);var tb=$("vs-tabs");if(tb)try{tb.scrollIntoView({behavior:LV.still()?"auto":"smooth",block:"start"});}catch(e){}},"small primary",{id:"vs-open-today"}),
    SC.on("routines")?UI.key("🌅 "+T("Your routines","Vos routines","Woutin ou yo"),function(){SC.editRoutines();},"small",{id:"vs-routines"}):null]);
  var hint=h("p.vs-hint",null,[T("Your step is the stone in the light; the ones behind it are done. ","Votre étape est la pierre dans la lumière ; celles d’avant sont faites. ","Etap ou a se wòch ki nan limyè a; sa ki dèyè l yo fini. "),
    h("b",{text:T("Press a stone","Touchez une pierre","Peze yon wòch")}),T(" and the water answers, a little differently each time."," et l’eau répond, un peu autrement chaque fois."," epi dlo a reponn, yon ti jan diferan chak fwa.")]);
  var pool=h("div.vs-pool",{id:"vs-pool",role:"img"},[h("div.vs-label",{"aria-hidden":"true"},[h("b#vs-label-n"),h("span#vs-label-t")])]);
  v.appendChild(h("section.vs-head",{"aria-label":"Vesta"},[h("div.vs-words",null,[
    h("div.eyebrow",{text:T("Vesta · one step at a time","Vesta · une étape à la fois","Vesta · yon etap alafwa")}),h("h1.h1.vs-title",{text:"Vesta"}),
    h("p.lede.vs-lede",{text:T("For long research and heavy work days: one step at a time, time you can see, a calm screen when you need it, and a place for every stray thought.",
      "Pour les longues recherches et les grosses journées de travail : une étape à la fois, le temps visible, un écran calme quand il le faut, et une place pour chaque pensée qui passe.",
      "Pou rechèch ki long ak jounen travay ki chaje: yon etap alafwa, tan ou ka wè, yon ekran kalm lè ou bezwen l, ak yon plas pou chak panse ki pase.")}),keys,hint]),pool]));
  /* a low-energy day's card stands above the parts */
  var low=h("div.vs-low",{id:"vs-low",hidden:true});v.appendChild(low);
  var bar=h("div.vs-tabs",{id:"vs-tabs",role:"tablist","aria-label":T("Vesta’s parts","Les parties de Vesta","Pati Vesta yo")});
  PARTS.forEach(function(k){var on=k===cur;bar.appendChild(h("button.vs-tab",{type:"button",role:"tab",id:"vs-tab-"+k,"data-part":k,"aria-selected":on?"true":"false","aria-controls":"vs-parts",tabindex:on?"0":"-1",title:partLine(k),
    on:{click:function(){setPart(k);}}},[h("span.vs-tab-ic",{"aria-hidden":"true",html:svg(k)}),h("span.vs-tab-n",{text:partName(k)}),h("span.vs-tab-ch",{"aria-hidden":"true",html:svg("chev")}),h("span.vs-tab-s",{text:status(k)})]));});
  bar.addEventListener("keydown",function(e){var i=PARTS.indexOf($("vesta").getAttribute("data-part")),n=-1;
    if(e.key==="ArrowRight"||e.key==="ArrowDown")n=(i+1)%4;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")n=(i+3)%4;else if(e.key==="Home")n=0;else if(e.key==="End")n=3;if(n<0)return;
    e.preventDefault();setPart(PARTS[n],true);});
  v.appendChild(bar);
  var parts=h("div.vs-parts",{id:"vs-parts",role:"tabpanel","aria-labelledby":"vs-tab-"+cur});v.appendChild(parts);
  SC.render(parts);SC.mount({low:low});
  if(LV.vestaStones)LV.vestaStones.mount(pool);
  paint();clearInterval(IV);IV=setInterval(function(){var x=$("vesta");if(!x||!x.isConnected){clearInterval(IV);IV=0;try{SC.mount(null);}catch(e){}return;}if(!D.hidden)paint();},1000);};
LV.on("settings",function(k){if(k==="lang"||k==="text"){lastHead="";paint();}});
LV.vesta={sc:SC,on:function(k){return SC.on(k);},part:partNow,setPart:setPart,open:function(k){LV.go("vesta",k?{part:k}:null);},read:plainRead,outline:outline,kinds:KINDS,htClean:htClean};
})();
