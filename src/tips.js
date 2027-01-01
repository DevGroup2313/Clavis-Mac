/* CLAVIS · POINTER TIPS (build 112). Her words (26 November 2026): "Clavis is also missing the pointer tips that say the names of the buttons
   and the functions for the entire app as well as the pointer tips names for the colour swatches for the sticky notes."
   The apps' web views do not always show a page's own tips (a Mac's window, a tablet never), so Clavis draws its own, in its own dress: a
   small card that rises beside a key after a short pause under the pointer, or when the key is reached with the keyboard, saying its name
   and what it does; it goes at once when the pointer leaves, a key is pressed, or the page scrolls. Where a key says nothing more than its
   own name, the tip says what it does (one dictionary below, in English, French and Kreyòl, found by the key's own words in any of the
   three); where a key already carries words of its own (data-tip, title, or the name of a key that shows only a symbol), those are shown.
   Nothing is shown on a touch screen, where a tip would only get in the way of the finger. */
(function(){
"use strict";
var LV=window.LV,T=LV.T;
/* what each key does, by its name: [the name in English, in French], [what it does in English, French, Kreyòl] */
var TIPS=[
  [["Read here","Lire ici"],["Read the page here, cleaned of advertising and scripts","Lire la page ici, débarrassée des publicités et des scripts","Li paj la isit la, san piblisite ak san script"]],
  [["Keep","Garder"],["Keep this in your library on this device, searchable with no connection","Garder ceci dans votre bibliothèque sur cet appareil, cherchable sans connexion","Kenbe sa nan bibliyotèk ou sou aparèy sa a, ou ka chèche l san koneksyon"]],
  [["✓ Kept","✓ Gardé"],["Kept in your library; press to take it out","Gardé dans votre bibliothèque ; appuyez pour le retirer","Li kenbe nan bibliyotèk ou; peze pou retire l"]],
  [["Later","Plus tard"],["Put this aside: it waits for you on Home","Mettre ceci de côté : il vous attend sur l’accueil","Mete sa sou kote: l ap tann ou sou paj akèy la"]],
  [["Old copy","Copie ancienne"],["Open the Internet Archive's saved copy of this page","Ouvrir la copie de cette page gardée par l’Internet Archive","Louvri kopi paj sa a Internet Archive kenbe"]],
  [["Cite","Citer"],["Make a citation in the style you choose, or send the work to Fontes","Faire une citation dans le style choisi, ou envoyer l’œuvre dans Fontes","Fè yon sitasyon nan stil ou chwazi a, oswa voye travay la nan Fontes"]],
  [["PDF","PDF"],["Open the free full text (PDF)","Ouvrir le texte intégral gratuit (PDF)","Louvri tout tèks la gratis (PDF)"]],
  [["Read it free","Lire gratuitement"],["Open a free, lawful full text of this work","Ouvrir un texte intégral gratuit et légal de cette œuvre","Louvri yon tèks konplè gratis e legal travay sa a"]],
  [["DOI","DOI"],["Open the work at its permanent address (its DOI)","Ouvrir l’œuvre à son adresse permanente (son DOI)","Louvri travay la nan adrès pèmanan li (DOI li)"]],
  [["Open","Ouvrir"],["Open it","L’ouvrir","Louvri l"]],
  [["Who cites it","Qui le cite"],["List the works that cite this one","Lister les œuvres qui citent celle-ci","Fè lis travay ki site sa a"]],
  [["Found it","Trouvé"],["Mark what you came for as found","Marquer ce que vous cherchiez comme trouvé","Make sa w te vin chèche a kòm jwenn"]],
  [["Search","Chercher"],["Search (or press Enter)","Chercher (ou appuyez sur Entrée)","Chèche (oswa peze Antre)"]],
  [["Library","Bibliothèque"],["Your library: everything kept on this device","Votre bibliothèque : tout ce qui est gardé sur cet appareil","Bibliyotèk ou: tout sa ki kenbe sou aparèy sa a"]],
  [["History","Historique"],["Every search and page, in order; it can be paused in Display","Chaque recherche et chaque page, dans l’ordre ; il peut être mis en pause dans Affichage","Chak rechèch ak chak paj, nan lòd; ou ka mete l an poz nan Afichaj"]],
  [["Display","Affichage"],["Day, night and Auto, text size, spacing, motion, sources and every setting","Jour, nuit et Auto, taille du texte, espacement, mouvement, sources et tous les réglages","Jou, lannwit ak Oto, gwosè tèks, espas, mouvman, sous ak tout reglaj"]],
  [["Guide","Guide"],["A guided tour of Clavis, card by card","Une visite guidée de Clavis, carte par carte","Yon vizit gide Clavis, kat pa kat"]],
  [["About","À propos"],["About Clavis: what it is, its sources and its maker","À propos de Clavis : ce qu’il est, ses sources et son auteur","Sou Clavis: sa li ye, sous li yo ak moun ki fè l"]],
  [["Fontes","Fontes"],["Fontes, the well of your sources: gather, sort and cite them","Fontes, le puits de vos sources : les rassembler, les trier et les citer","Fontes, pi sous ou yo: rasanble yo, triye yo epi site yo"]],
  [["Menu","Menu"],["Every room and setting","Toutes les pièces et tous les réglages","Tout chanm ak tout reglaj"]],
  [["Apply","Appliquer"],["Apply the years","Appliquer les années","Aplike ane yo"]],
  [["Why these results?","Pourquoi ces résultats ?"],["Which sources answered, and how the results were put in order","Quelles sources ont répondu, et comment les résultats ont été classés","Ki sous ki reponn, ak kijan rezilta yo ranje"]],
  [["All","Tout"],["Everything at once: the web, the encyclopaedia and what you keep","Tout à la fois : le web, l’encyclopédie et ce que vous gardez","Tout ansanm: entènèt la, ansiklopedi a ak sa ou kenbe"]],
  [["Web","Web"],["The open web, from an independent index with no advertising","Le web ouvert, depuis un index indépendant sans publicité","Entènèt la, nan yon endèks endepandan san piblisite"]],
  [["Images","Images"],["Pictures free to use, with their licence and their maker","Des images libres d’usage, avec leur licence et leur auteur","Foto ou ka itilize, ak lisans yo ak moun ki fè yo"]],
  [["Books","Livres"],["Books, from Open Library and the Internet Archive","Des livres, depuis Open Library et l’Internet Archive","Liv, nan Open Library ak Internet Archive"]],
  [["Places","Lieux"],["Places, on OpenStreetMap","Des lieux, sur OpenStreetMap","Kote, sou OpenStreetMap"]],
  [["Your library","Votre bibliothèque"],["Search only what you keep on this device","Chercher seulement dans ce que vous gardez sur cet appareil","Chèche sèlman nan sa ou kenbe sou aparèy sa a"]],
  [["Articles","Articles"],["Papers from the scholarly record, joined from six sources and vetted","Des articles de la recherche, réunis depuis six sources et vérifiés","Atik rechèch yo, rasanble nan sis sous epi verifye"]],
  [["Scholarly books","Livres savants"],["Scholarly books and chapters","Des livres et des chapitres savants","Liv ak chapit akademik"]],
  [["Authors","Auteurs"],["Scholars, their works and who cites them","Des chercheurs, leurs travaux et qui les cite","Chèchè, travay yo ak moun ki site yo"]],
  [["Open the library","Ouvrir la bibliothèque"],["Everything kept on this device","Tout ce qui est gardé sur cet appareil","Tout sa ki kenbe sou aparèy sa a"]]];
var BY={};
function key(s){return String(s||"").replace(/[←-⇿⌀-⟿⬀-⯿️]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g,"").replace(/\s+/g," ").trim().toLowerCase();}
TIPS.forEach(function(t){var en=t[0][0],fr=t[0][1],ht=LV.HT&&LV.HT[en];var F=window.LV_FIVE;[en,fr,ht].concat(F&&F.ids?F.ids.map(function(l){return F.word(l,en);}):[]).forEach(function(n){if(n)BY[key(n)]=t[1];});});
function tipFor(el){
  var own=el.getAttribute("data-tip");if(own)return own;
  var ti=el.getAttribute("title");if(ti){el.setAttribute("data-tip",ti);el.removeAttribute("title");return ti;}
  /* build 136: inside the Author Studio only a key's own tip shows (the studio names its rooms itself, as Ingenium's does) */
  var words=key(el.textContent),t=words&&!(el.closest&&el.closest("#cv-studio,#cv-st-pop,#cv-st-ask,#cv-st-pickbar"))&&BY[words];if(t)return T(t[0],t[1],t[2]);
  var al=el.getAttribute("aria-label");if(al&&!words)return al;   /* a key that shows only a symbol says its name */
  return "";}
var bubble=null,timer=0,shownFor=null;
function hide(){clearTimeout(timer);timer=0;shownFor=null;if(bubble){bubble.classList.remove("cv-tip-on");}}
function place(el){var r=el.getBoundingClientRect(),b=bubble.getBoundingClientRect(),gap=8,vw=document.documentElement.clientWidth;
  var top=r.top-b.height-gap,below=top<6;if(below)top=r.bottom+gap;
  var left=Math.max(8,Math.min(vw-b.width-8,r.left+r.width/2-b.width/2));
  /* build 173: pinned to the window (position fixed), so a tip can never widen the page */
  bubble.style.top=Math.round(top)+"px";bubble.style.left=Math.round(left)+"px";bubble.classList.toggle("cv-tip-below",below);}
function show(el){var t=tipFor(el);if(!t||!el.isConnected)return;
  if(!bubble){bubble=document.createElement("div");bubble.className="cv-tip";bubble.setAttribute("role","tooltip");bubble.id="cv-tip";document.body.appendChild(bubble);}
  bubble.textContent=t;bubble.classList.add("cv-tip-on");shownFor=el;place(el);}
function target(n){return n&&n.closest?n.closest('button,a.key,[role="tab"],[data-tip],.sn-dot,.sn-rowdot,.fab,.net,select,.dtab,.seal3d'):null;}
document.addEventListener("pointerover",function(e){if(e.pointerType==="touch")return;var el=target(e.target);if(!el||el===shownFor)return;hide();
  timer=setTimeout(function(){show(el);},450);},true);
document.addEventListener("pointerout",function(e){var el=target(e.target);if(!el)return;var to=e.relatedTarget;if(to&&el.contains(to))return;hide();},true);
document.addEventListener("focusin",function(e){var el=target(e.target);if(!el)return;try{if(!el.matches(":focus-visible"))return;}catch(_){}hide();timer=setTimeout(function(){show(el);},450);});
document.addEventListener("focusout",hide);
["pointerdown","keydown","wheel"].forEach(function(t){document.addEventListener(t,hide,true);});
window.addEventListener("scroll",hide,true);window.addEventListener("blur",hide);
/* build 173: a tip goes when the window changes size (left where it stood, it could reach past a narrowed window and widen the page) */
window.addEventListener("resize",hide);
LV.tips={tipFor:tipFor,show:show,hide:hide};
})();
