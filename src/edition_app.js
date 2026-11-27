/* CLAVIS · THE EDITIONS IN THE APP (build 128). Her words (26 November 2026): "I need a committee demo and public sample demo version of Clavis
   as well for my portfolio and demonstrations for job applications and my doctoral applications as well."
   What the Public sample and the Committee demo add to Clavis, as Carpe Diem's two demonstrations add to Carpe Diem: a mark at the foot of
   the screen that names the copy, and opens its terms; the terms themselves, which a committee reads and accepts once, at its first opening,
   and which close the copy for good after the date it was lent until, if it has one; a first visit that finds a small sample shelf of five
   classic papers (their records as Crossref holds them, checked on 27 November 2026), each with a note that shows what to try; and, in the
   Public sample, no export or import of a whole library (a committee keeps them, to take its visit away). Each edition keeps its own store
   (src/edition.js). The full Clavis has none of this: here it stops at once. */
(function(){
"use strict";
var LV=window.LV,E=LV.ED;
LV.edAllows=function(what){if(!E)return true;if(what==="backup")return E.key!=="sample";if(what==="studio")return false;/* build 131: the Author Studio is hers alone, as in Ingenium */return true;};
if(!E)return;
var T=LV.T,h=LV.h,$=LV.$;
var COMMITTEE=E.key==="committee";
function who(){return E.who?T(E.who.en,E.who.fr,E.who.ht):"";}
function longDate(iso){try{return LV.date(new Date(iso+"T12:00:00"),{day:"numeric",month:"long",year:"numeric"});}catch(e){return iso;}}
var ENDED=!!(E.until&&Date.now()>new Date(E.until+"T23:59:59").getTime());
var TERMS_KEY="clavis_ed_terms";

/* ---------- the mark at the foot of the screen ---------- */
function markText(){return COMMITTEE?T("Evaluation copy","Copie d’évaluation","Kopi pou evalyasyon")+(who()?T(" · for "," · pour "," · pou ")+who():"")+(E.copy?" · "+E.copy:"")
  :T("Public sample · © 2026 Yannie D. Forest · All rights reserved","Échantillon public · © 2026 Yannie D. Forest · Tous droits réservés","Echantiyon piblik · © 2026 Yannie D. Forest · Tout dwa rezève");}
function mark(){if($("cv-ed-mark"))return;
  var m=h("button.cv-ed-mark",{id:"cv-ed-mark",type:"button","data-tip":T("The terms of this copy","Les conditions de cette copie","Kondisyon kopi sa a"),on:{click:function(){terms(false);}}},markText());
  document.body.appendChild(m);
  LV.on("settings",function(k){if(k==="lang")m.textContent=markText();});}

/* ---------- the terms ---------- */
function terms(first){var old=$("cv-ed-terms");if(old)old.remove();
  var lines=[];
  if(ENDED)lines.push(h("p",{text:T("Its permission ended on ","Son autorisation a pris fin le ","Otorizasyon li te fini ")+longDate(E.until)+T(". To ask for further access, please write to the author.",". Pour demander un nouvel accès, veuillez écrire à l’auteur.",". Pou mande plis aksè, tanpri ekri otè a.")}));
  else{
    lines.push(h("p",{text:T("Clavis is the sole original work of Yannie D. Forest, who holds every right to it. © 2026 Yannie D. Forest. All rights reserved.",
      "Clavis est l’œuvre originale de Yannie D. Forest, seule titulaire de tous les droits. © 2026 Yannie D. Forest. Tous droits réservés.",
      "Clavis se travay orijinal Yannie D. Forest sèlman, li menm ki gen tout dwa sou li. © 2026 Yannie D. Forest. Tout dwa rezève.")}));
    lines.push(h("p",{text:COMMITTEE?T("This copy may be opened and tried by the panel it is lent to, for one purpose: to assess Clavis. No other licence is granted.",
        "Cette copie peut être ouverte et essayée par le comité auquel elle est prêtée, dans un seul but : évaluer Clavis. Aucune autre licence n’est accordée.",
        "Komite yo prete kopi sa a ka louvri l epi eseye l pou yon sèl rezon: pou evalye Clavis. Pa gen okenn lòt lisans.")
      :T("This sample may be tried here, for one purpose: to see what Clavis does. No other licence is granted.",
        "Cet échantillon peut être essayé ici, dans un seul but : voir ce que fait Clavis. Aucune autre licence n’est accordée.",
        "Ou ka eseye echantiyon sa a isit la pou yon sèl rezon: pou wè sa Clavis fè. Pa gen okenn lòt lisans.")}));
    lines.push(h("ul",null,[
      h("li",{text:T("Do not copy, share, publish or pass on this copy, or any part of it.","Ne copiez, ne partagez, ne publiez ni ne transmettez cette copie, ni aucune de ses parties.","Pa kopye, pa pataje, pa pibliye ni pa pase kopi sa a bay lòt moun, ni okenn pati ladan l.")}),
      h("li",{text:T("Do not change it, take it apart, study its code to reuse it, or use it to make any other work.","Ne la modifiez pas, ne la démontez pas, n’étudiez pas son code pour le réutiliser, et ne vous en servez pas pour créer une autre œuvre.","Pa chanje l, pa demonte l, pa etidye kòd li pou reyitilize l, ni pa sèvi avè l pou fè okenn lòt travay.")}),
      h("li",{text:T("The permission ends whenever the author says so","L’autorisation prend fin dès que l’auteur le dit","Otorizasyon an fini nenpòt lè otè a di sa")+(E.until?T(", and in any case on ",", et en tout cas le ",", e kanmenm ")+longDate(E.until):"")+"."})]));
    lines.push(h("p.cv-ed-small",{text:T("What you search, keep or write here stays on this device: Clavis sends nothing about you anywhere, and asks the public sources only what you search for. Copies are marked, so each can be traced to the one it was lent to.",
      "Ce que vous cherchez, gardez ou écrivez ici reste sur cet appareil : Clavis n’envoie rien sur vous nulle part, et ne demande aux sources publiques que ce que vous cherchez. Les copies sont marquées, si bien que chacune peut être rattachée à qui elle a été prêtée.",
      "Sa ou chèche, sa ou kenbe oswa sa ou ekri isit la rete sou aparèy sa a: Clavis pa voye anyen sou ou okenn kote, e li mande sous piblik yo sèlman sa w ap chèche. Kopi yo make, konsa yo ka konnen pou ki moun chak kopi te prete.")}));}
  var title=ENDED?T("This evaluation copy has ended","Cette copie d’évaluation a pris fin","Kopi pou evalyasyon sa a fini"):COMMITTEE?T("An evaluation copy of Clavis","Une copie d’évaluation de Clavis","Yon kopi Clavis pou evalyasyon"):T("Clavis, public sample","Clavis, échantillon public","Clavis, echantiyon piblik");
  var sub=COMMITTEE?(who()?T("Lent to ","Prêtée à ","Prete bay ")+who()+T(" for evaluation"," pour évaluation"," pou evalyasyon"):T("Lent to a committee for evaluation","Prêtée à un comité pour évaluation","Prete bay yon komite pou evalyasyon"))+(E.copy?" · "+E.copy:"")
    :T("A public sample of Clavis","Un échantillon public de Clavis","Yon echantiyon piblik Clavis");
  var key=null;
  if(!ENDED)key=LV.ui.key(first?T("I understand","Je comprends","Mwen konprann"):T("Close","Fermer","Fèmen"),function(){if(first){try{localStorage.setItem(TERMS_KEY,String(Date.now()));}catch(e){}}w.remove();},"primary",{id:"cv-ed-ok"});
  var card=h("div.cv-ed-card",{role:"dialog","aria-modal":"true","aria-labelledby":"cv-ed-t"},[h("h2",{id:"cv-ed-t",text:title}),h("p.cv-ed-sub",{text:sub})].concat(lines,[key?h("div.cv-ed-keys",null,key):null]));
  var w=h("div.cv-ed-wrap"+(ENDED?".cv-ed-ended":""),{id:"cv-ed-terms"},card);
  if(!first&&!ENDED)w.addEventListener("click",function(e){if(e.target===w)w.remove();});
  w.addEventListener("keydown",function(e){if(e.key==="Escape"&&!first&&!ENDED){e.preventDefault();w.remove();}});
  document.body.appendChild(w);setTimeout(function(){if(key)key.focus();},30);}

/* ---------- the first visit: the sample shelf ---------- */
/* five classic papers, their records as Crossref holds them (checked 27 November 2026): metadata only, made into library items by Clavis's
   own code, exactly as if they had been found and kept */
var SAMPLE=[
 {DOI:"10.1126/science.122.3159.108",title:["Citation Indexes for Science"],author:[{given:"Eugene",family:"Garfield"}],issued:{"date-parts":[[1955,7,15]]},
  "container-title":["Science"],type:"journal-article",ISSN:["0036-8075"],volume:"122",issue:"3159",page:"108-111",publisher:"American Association for the Advancement of Science (AAAS)",
  note:["A sample note: the idea behind citation counts. Press Cite to see this paper in APA, MLA, Chicago, Harvard or IEEE.",
    "Une note d’exemple : l’idée derrière le décompte des citations. Appuyez sur Citer pour voir ce travail en APA, MLA, Chicago, Harvard ou IEEE.",
    "Yon nòt egzanp: lide ki dèyè konte sitasyon yo. Peze Site pou wè travay sa a an APA, MLA, Chicago, Harvard oswa IEEE."]},
 {DOI:"10.1016/S0169-7552(98)00110-X",title:["The anatomy of a large-scale hypertextual Web search engine"],author:[{given:"Sergey",family:"Brin"},{given:"Lawrence",family:"Page"}],issued:{"date-parts":[[1998,4]]},
  "container-title":["Computer Networks and ISDN Systems"],type:"journal-article",ISSN:["0169-7552"],volume:"30",issue:"1-7",page:"107-117",publisher:"Elsevier BV",
  note:["A sample note: what you keep can be searched with no connection. Try searching your library for “hypertextual”.",
    "Une note d’exemple : ce que vous gardez se cherche sans connexion. Cherchez « hypertextual » dans votre bibliothèque.",
    "Yon nòt egzanp: sa ou kenbe ka chèche san koneksyon. Eseye chèche « hypertextual » nan bibliyotèk ou."]},
 {DOI:"10.1002/j.1538-7305.1948.tb01338.x",title:["A Mathematical Theory of Communication"],author:[{given:"C. E.",family:"Shannon"}],issued:{"date-parts":[[1948,7]]},
  "container-title":["Bell System Technical Journal"],type:"journal-article",ISSN:["0005-8580"],volume:"27",issue:"3",page:"379-423",publisher:"Institute of Electrical and Electronics Engineers (IEEE)",
  note:["A sample note: from Cite, add a paper to Fontes, and export BibTeX or RIS for your reference manager.",
    "Une note d’exemple : depuis Citer, ajoutez un travail à Fontes, et exportez du BibTeX ou du RIS pour votre gestionnaire de références.",
    "Yon nòt egzanp: depi Site, ajoute yon travay nan Fontes, epi ekspòte BibTeX oswa RIS pou jesyonè referans ou."]},
 {DOI:"10.1126/science.162.3859.1243",title:["The Tragedy of the Commons"],author:[{given:"Garrett",family:"Hardin"}],issued:{"date-parts":[[1968,12,13]]},
  "container-title":["Science"],type:"journal-article",ISSN:["0036-8075"],volume:"162",issue:"3859",page:"1243-1248",publisher:"American Association for the Advancement of Science (AAAS)",
  note:["A sample note: move a paper to a shelf of your own, write your notes here, or remove it. Nothing on this shelf is fixed.",
    "Une note d’exemple : rangez un travail sur une étagère à vous, écrivez vos notes ici, ou retirez-le. Rien sur cette étagère n’est figé.",
    "Yon nòt egzanp: mete yon travay sou yon etajè pa w, ekri nòt ou isit la, oswa retire l. Anyen sou etajè sa a pa fiks."]},
 {DOI:"10.1086/225469",title:["The Strength of Weak Ties"],author:[{given:"Mark S.",family:"Granovetter"}],issued:{"date-parts":[[1973,5]]},
  "container-title":["American Journal of Sociology"],type:"journal-article",ISSN:["0002-9602"],volume:"78",issue:"6",page:"1360-1380",publisher:"University of Chicago Press",
  note:["A sample note: these five papers are a sample, kept only on this device. Search for anything to add your own.",
    "Une note d’exemple : ces cinq travaux sont un exemple, gardé seulement sur cet appareil. Cherchez ce que vous voulez pour ajouter les vôtres.",
    "Yon nòt egzanp: senk travay sa yo se yon egzanp, ki kenbe sèlman sou aparèy sa a. Chèche nenpòt bagay pou ajoute pa w."]}];
var SEEDED="clavis_ed_seeded",seeding=false;
function seed(){if(seeding)return;seeding=true;var done=null;try{done=localStorage.getItem(SEEDED);}catch(e){return;}if(done)return;
  if(LV.lib.items.length){try{localStorage.setItem(SEEDED,"1");}catch(e){}return;}
  var S=LV.scholar,shelf=T("Sample shelf","Étagère d’exemple","Etajè egzanp"),at=Date.now();
  var jobs=SAMPLE.map(function(w,i){var x=S.fromCrossref(w);x.id="p:doi:"+x.doi;x.srcs=["crossref"];if(S.vet)S.vet(x);
    var it=LV.lib.fromResult(x,"");it.shelf=shelf;it.note=T(w.note[0],w.note[1],w.note[2]);it.at=at-i*60000;it.sample=1;return LV.lib.put(it);});
  Promise.all(jobs).then(function(){try{localStorage.setItem(SEEDED,"1");}catch(e){}},function(){});}
LV.on("library",function(){if(LV.lib.loaded)seed();});

/* ---------- the edition's place in the page ---------- */
function start(){mark();
  var seen=null;try{seen=localStorage.getItem(TERMS_KEY);}catch(e){}
  if(ENDED)terms(false);else if(COMMITTEE&&!seen)terms(true);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
