/* CLAVIS · TABS AND WINDOWS (build 147), THE BROWSER MADE WHOLE (build 148)
   Her words (29 November 2026): "I also want the browser to have internal tabs, and provide the same deliverables that any other search
   engine like google (pre 2023) or firefox or duckduckgo ... Clavis must look like a complete browser that can be used like any other web
   browser. When search results are opened they should open in a tab within the same window with a request pop-up offering to open in a
   nwe window instead. Also Clavis needs to have the header bar available in all windows and tabs." And: "The side buttons need to also be
   built into the browser so that they appear in every tab in every window. they must appear and work in every page." Asked how a page
   should live in a tab, she chose native tabs: each tab a real web view inside Clavis's window, with Clavis's top bar, the tab strip and
   the side buttons drawn around it, as Firefox draws its frame.
   Build 148, her review of 147 (29 November 2026): "I don't want to see any scroll bars inside of Clavis' browser ... Clavis' browser does
   not show the apps logo and just gives it its own placeholder ... show the apps logos on the tabs next to the website's name. I also want
   the browser's night mode to be applied to the website that I am on ... I also want to be able to have my sticky notes float and open over
   the website page instead of on the side in a little panel ... as well as adding the side emoji buttons to the websites pages on the
   browser. I also want to be able to see my browser history and clear my cookies and caches. Not to mention that I want top notch security
   and encryption. I also hate how everytime I click to open a new tab on the browser it opens back the search engine home page display,
   they should be kept separate and the browser should have its own new tab page and all of the missing features and functions for the
   browser' pages and its tabs." So, in this build:
   - each tab wears its site's own logo, the one the page itself names (the app fetches it, without the site's cookies), the letter only
     until it comes;
   - a New tab of its own (src/browser.js draws it), never the search's Home: an address goes to the page in that same tab, words are
     searched in Clavis's own tab;
   - a tab can be pinned, duplicated, moved by dragging, closed with the others or those to its right, from its own right-press menu;
   - Find on the page (Ctrl or ⌘ F), Print (Ctrl or ⌘ P), the zoom shown in the address when it is not 100 %;
   - every page visited goes into the History (src/offline.js's, sealed with the library when Clavis is signed in; nothing in a private
     session), with its logo; the tabs open are kept, so pinned tabs come back and the last ones can be reopened from the New tab;
   - night is the page's too: the app tells each tab's web view (sites with a dark look of their own show it; the others are darkened
     with care, pictures kept true), and Display, Search, "Pages by Day and Night" chooses (build 151: by Day a page that stays dark is lightened);
   - on the Mac, Clavis's page lies over the tab's web view and is clear where the page shows (the app passes the pointer through to the
     page wherever Clavis has nothing): the side buttons stand on the page itself, the notes float over it wherever she puts them, and the
     sheets, menus and panels open over the live page. On Windows, where one web view cannot be seen through another, the side buttons
     keep their column and the notes theirs, and the sheets show a still picture of the page, as in build 147.
   The page in a tab is given nothing of Clavis: no bridge, none of its storage, none of its notes. In a web browser, on the tablet, the
   iPhone and the iPad, nothing here runs and a page opens as it did. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,UI=LV.ui;
var X=LV.tabs={},list=[],active=0,shut=[],ready=false,lowered=false,strip=null,hole=null,snap=null,msg=null,offer=null,row=null,addr=null,findbar=null;
var STRIP_H=38,SIDE_W=64,DOCK_W=280,OFFER_MS=10000,FEAT={},nextNew=-1,ICONS={};
/* a window Clavis opened itself does not show the welcome door again */
try{if(/[?&]cvwin=/.test(location.search))sessionStorage.setItem("lv_door","1");}catch(e){}

function api(){try{return window.pywebview&&window.pywebview.api||null;}catch(e){return null;}}
function call(name){var a=api(),args=Array.prototype.slice.call(arguments,1);
  if(!a||typeof a[name]!=="function")return Promise.resolve(null);
  try{return Promise.resolve(a[name].apply(a,args)).catch(function(e){if(LV.err)LV.err(e,"tabs "+name);return null;});}catch(e){return Promise.resolve(null);}}
X.able=function(){return ready;};
X.list=function(){return list.slice();};
X.active=function(){return active;};
X.features=function(){return FEAT;};
function cur(){for(var i=0;i<list.length;i++)if(list[i].id===active)return list[i];return null;}
function byId(id){for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];return null;}
/* a page's own tab (a web view) is shown; the New tab is Clavis's own drawing */
function frame(){return ready&&active>0&&!!cur();}
var HOUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.2L12 4.5l8 6.7M6.4 9.4V19.5h4.2v-5.2h2.8v5.2h4.2V9.4"/></svg>';
/* build 165: the mask of a private window or tab */
var MASK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5c0-1.2 1-2 2.2-1.8L12 9l6.8-1.3c1.2-.2 2.2.6 2.2 1.8v1.2c0 2.6-2 4.6-4.5 4.6-1.7 0-3-.9-3.8-2.3L12 11.8l-.7 1.2c-.8 1.4-2.1 2.3-3.8 2.3C5 15.3 3 13.3 3 10.7z"/><circle cx="7.6" cy="11" r="1.2"/><circle cx="16.4" cy="11" r="1.2"/></svg>';
function isNew(){var t=cur();return ready&&active<0&&!!t&&(t.internal==="newtab"||t.internal==="home");}   /* build 160: the browser's Home is one of its own pages too */
function isHome(){var t=cur();return isNew()&&t.internal==="home";}
X.isHome=isHome;
X.framed=frame;
X.isNew=isNew;
X.floating=function(){return !!FEAT.float;};
/* build 172: Windows cuts Clavis's parts out of the page's own window (FEAT.cut), so they stand over the live page as on the Mac */
function over_live(){return !!(FEAT.float||FEAT.cut);}
X.docked=function(){return document.body.classList.contains("cv-dock");};
function upsert(t){var o=byId(t.id);if(!o){o={id:t.id,url:"",title:"",loading:false,back:false,fwd:false,err:"",pinned:false,icon:"",zoom:1};list.push(o);}
  /* build 155: a tab that goes to another site lets the last site's logo go (it wore it until the new one came) */
  if(t.url!==undefined&&o.url&&LV.host(t.url||"")!==LV.host(o.url)){o.icon="";o.iconNow="";o.iconNowHost="";}
  ["url","title","loading","back","fwd","err","progress","pinned","zoom","internal","private"].forEach(function(k){if(t[k]!==undefined)o[k]=t[k];});
  if(t.icon&&/^data:image\/(png|jpeg|gif|webp|x-icon|vnd\.microsoft\.icon|svg\+xml);base64,[A-Za-z0-9+\/=]+$/.test(t.icon))o.icon=t.icon;return o;}
/* pinned tabs stand first, in the order she gave them */
function ordered(){return list.filter(function(t){return t.pinned;}).concat(list.filter(function(t){return !t.pinned;}));}

/* ---------- the words ---------- */
function W(k){switch(k){
  case "tabs":return T("Tabs","Onglets","Onglè");
  case "clavis":return T("Clavis: your searches, your library and your rooms","Clavis : vos recherches, votre bibliothèque et vos salles","Clavis: rechèch ou yo, bibliyotèk ou ak sal ou yo");
  case "close":return T("Close this tab","Fermer cet onglet","Fèmen onglè sa a");
  case "newtab":return T("New tab (Ctrl or ⌘ T)","Nouvel onglet (Ctrl ou ⌘ T)","Nouvo onglè (Ctrl oswa ⌘ T)");
  case "newwin":return T("New window (Ctrl or ⌘ N)","Nouvelle fenêtre (Ctrl ou ⌘ N)","Nouvo fenèt (Ctrl oswa ⌘ N)");
  case "newpriv":return T("New private window (Ctrl or ⌘ Shift N): nothing of it is kept, no history, no cookies, no cache","Nouvelle fenêtre privée (Ctrl ou ⌘ Maj N) : rien n’en est gardé, ni historique, ni cookies, ni cache","Nouvo fenèt prive (Ctrl oswa ⌘ Shift N): anyen pa kenbe, ni istwa, ni bonbon, ni kach");
  case "privtab":return T("Private tab: nothing of it is kept","Onglet privé : rien n’en est gardé","Onglè prive: anyen pa kenbe");
  case "privwin":return T("Private window","Fenêtre privée","Fenèt prive");
  case "back":return T("Back","Retour","Retou");
  case "fwd":return T("Forward","Avancer","Avanse");
  case "reload":return T("Reload","Actualiser","Rechaje");
  case "stop":return T("Stop loading","Arrêter le chargement","Sispann chaje");
  case "addr":return T("This page’s address: type another, or words to search with Clavis, and press Enter","L’adresse de cette page : tapez-en une autre, ou des mots à chercher avec Clavis, puis Entrée","Adrès paj sa a: tape yon lòt, oswa mo pou chèche ak Clavis, epi peze Antre");
  case "copy":return T("Copy link","Copier le lien","Kopye lyen an");
  case "copied":return T("Link copied","Lien copié","Lyen an kopye");
  case "out":return T("Open in your browser","Ouvrir dans votre navigateur","Louvri l nan navigatè w");
  case "loading":return T("Loading…","Chargement…","N ap chaje…");
  case "insecure":return T("Not secure","Non sécurisé","Pa an sekirite");
  case "insecureTip":return T("This page came without encryption (http): what you type on it can be read on the way.","Cette page arrive sans chiffrement (http) : ce que vous y tapez peut être lu en chemin.","Paj sa a vini san chifreman (http): sa ou tape ladan l ka li sou wout la.");
  case "dock":return T("Notes beside the page","Notes à côté de la page","Nòt bò kote paj la");
  case "dockTip":return T("Show or fold your pinned notes beside the page","Montrer ou replier vos notes épinglées à côté de la page","Montre oswa pliye nòt ou kole yo bò kote paj la");
  case "floatTip":return T("Show or put away your pinned notes over the page","Montrer ou ranger vos notes épinglées sur la page","Montre oswa sere nòt ou kole yo sou paj la");
  case "offer":return T("This page opened in a new tab.","Cette page s’est ouverte dans un nouvel onglet.","Paj sa a louvri nan yon nouvo onglè.");
  case "offerWin":return T("Open it in a new window instead","L’ouvrir plutôt dans une nouvelle fenêtre","Louvri l nan yon nouvo fenèt pito");
  case "offerKeep":return T("Keep it here","La garder ici","Kenbe l isit la");
  case "offerNever":return T("Don’t ask again","Ne plus demander","Pa mande ankò");
  case "failed":return T("This page could not be reached.","Cette page est injoignable.","Paj sa a pa ka jwenn.");
  case "resting":return T("The page rests under Clavis’s panel; it comes back when the panel closes.","La page attend sous le panneau de Clavis ; elle revient quand il se ferme.","Paj la ap tann anba panno Clavis la; l ap tounen lè panno a fèmen.");
  case "reopen":return T("Reopen the tab you closed (Ctrl or ⌘ Shift T)","Rouvrir l’onglet fermé (Ctrl ou ⌘ Maj T)","Relouvri onglè ou te fèmen an (Ctrl oswa ⌘ Shift T)");
  case "newtabTitle":return T("New tab","Nouvel onglet","Nouvo onglè");
  case "homeTitle":return T("Home","Accueil","Akèy");
  case "homeKey":return T("The browser’s Home","L’accueil du navigateur","Akèy navigatè a");
  case "more":return T("More for this page","Plus pour cette page","Plis pou paj sa a");
  case "find":return T("Find on this page","Rechercher dans la page","Chèche nan paj la");
  case "findKey":return T("Find on this page (Ctrl or ⌘ F)","Rechercher dans la page (Ctrl ou ⌘ F)","Chèche nan paj la (Ctrl oswa ⌘ F)");
  case "findPrev":return T("Previous match","Occurrence précédente","Sa ki anvan an");
  case "findNext":return T("Next match","Occurrence suivante","Sa ki vin apre a");
  case "findClose":return T("Close the search on this page","Fermer la recherche dans la page","Fèmen rechèch nan paj la");
  case "findNone":return T("Not on this page","Absent de la page","Pa nan paj la");
  case "print":return T("Print this page (Ctrl or ⌘ P)","Imprimer cette page (Ctrl ou ⌘ P)","Enprime paj sa a (Ctrl oswa ⌘ P)");
  case "zoomIn":return T("Zoom in","Agrandir","Grosi");
  case "zoomOut":return T("Zoom out","Réduire","Rapetise");
  case "zoomReset":return T("Actual size (press to go back to 100 %)","Taille réelle (appuyez pour revenir à 100 %)","Gwosè nòmal (peze pou tounen nan 100 %)");
  case "history":return T("History","Historique","Istwa");
  case "clear":return T("Clear browsing data…","Effacer les données de navigation…","Efase done navigasyon yo…");
  case "pin":return T("Pin this tab","Épingler cet onglet","Kole onglè sa a");
  case "unpin":return T("Unpin this tab","Détacher cet onglet","Dekole onglè sa a");
  case "dup":return T("Duplicate","Dupliquer","Double l");
  case "closeOthers":return T("Close the other tabs","Fermer les autres onglets","Fèmen lòt onglè yo");
  case "closeRight":return T("Close the tabs to the right","Fermer les onglets à droite","Fèmen onglè ki sou bò dwat yo");
  case "toWindow":return T("Move to a new window","Déplacer dans une nouvelle fenêtre","Mete l nan yon nouvo fenèt");
  case "tabMenu":return T("This tab","Cet onglet","Onglè sa a");
  case "addrPh":return T("Search with Clavis or enter a website name","Chercher avec Clavis ou saisir un nom de site","Chèche ak Clavis oswa tape non yon sit");
  case "fav":return T("Add this page to your favourites","Ajouter cette page à vos favoris","Mete paj sa a nan favori ou yo");
  case "unfav":return T("Remove this page from your favourites","Retirer cette page de vos favoris","Retire paj sa a nan favori ou yo");
  case "share":return T("Share this page","Partager cette page","Pataje paj sa a");
  case "mail":return T("Email the link","Envoyer le lien par e-mail","Voye lyen an pa imèl");
  case "later":return T("Add to the reading list","Ajouter à la liste de lecture","Mete l nan lis lekti a");
  case "laterDone":return T("In your reading list","Dans votre liste de lecture","Nan lis lekti ou");
  case "dls":return T("Downloads","Téléchargements","Telechajman");
  case "dlFolder":return T("Show the Downloads folder","Afficher le dossier Téléchargements","Montre dosye Telechajman an");
  case "favbar":return T("Favourites bar","Barre des favoris","Ba favori yo");
  case "switchTo":return T("Switch to this tab","Aller à cet onglet","Ale nan onglè sa a");
  case "searchFor":return T("Search with Clavis","Chercher avec Clavis","Chèche ak Clavis");}
  return k;}

/* ---------- each tab's face: its site's own logo, a letter only until the logo comes ---------- */
var INKS=["#6f4b8b","#4f5d95","#8a5a7d","#5d6f8f","#7d6a9e","#93647a","#566f7a","#7a5c96"];
/* the site's own name: wikipedia for en.wikipedia.org, bbc for bbc.co.uk */
function siteName(host){var p=String(host||"").replace(/^www\d*\./,"").split(".");if(p.length<2)return p[0]||"";p.pop();
  if(p.length>=2&&/^(co|ac|gov|org|com|edu|net|or|ne|go)$/.test(p[p.length-1]))p.pop();return p[p.length-1]||"";}
X.siteName=siteName;
function mono(host){var name=siteName(host),c=(name[0]||"·").toUpperCase(),s=0;for(var i=0;i<name.length;i++)s=(s*31+name.charCodeAt(i))>>>0;
  return h("span.tab-ic",{"aria-hidden":"true",style:{background:INKS[s%INKS.length]},text:c});}
X.mono=mono;
/* the logo kept for a site, by day and by night (build 150), from this session or from the history (src/browser.js keeps them, small,
   sealed with the rest). Her words (29 November 2026): "show the dark mode look of the apps logos on Night mode" */
function pick(p){if(!p)return "";if(typeof p==="string")return p;return (night()&&p.d)?p.d:(p.l||p.d||"");}
X.iconOf=function(host){host=String(host||"").replace(/^www\./,"");return pick(ICONS[host])||(X.storedIcon?X.storedIcon(host):"")||"";};
/* build 152, her words (29 November 2026): "I want for Clavis to show Carpe Diem's night mode seal logo on when the website is on dark mode
   in addition to showing the logo on top near the url area". A tab's logo follows the look its page shows (the app reads it: "look"):
   the site's own night logo when the page is dark, its day logo when it is light; until the page has been read, Clavis's Day and Night. */
function pairFor(host){var p=ICONS[host];if(p&&typeof p==="object")return p;if(typeof p==="string")return {l:p,d:""};
  var st=X.storedPair?X.storedPair(host):null;return st?{l:st.src||"",d:st.dark||""}:null;}
/* build 155, her words (29 November 2026): "Clavis' web browser still does not recognise the websites logos and does not apply the right
   logo day mode look to Carpe Diem's demo website. It also distorts other apps logos and does not show their Day and Night mode looks."
   The tab and the address wear the logo the page itself shows now ("now": the app reads which of its links hold, and reads them again
   when the page changes them, as her demo does with its own Night). Until then, the site's pair by the page's look. No logo is ever
   turned or recoloured: one that would vanish on the strip (a dark logo on a clear ground by night, a white one by day) stands on a small
   plate of the other look. */
function plateFor(src,host){var k=src&&X.toneOf?X.toneOf(src,host):"";return k==="dark"&&night()?"fav-on-light":k==="light"&&!night()?"fav-on-dark":"";}
function tabChoice(t){var host=LV.host(t.url||""),src="";
  if(t.iconNow&&t.iconNowHost===host)src=t.iconNow;
  else{var p=pairFor(host),dark=t.look?t.look==="dark":night();if(p&&(p.l||p.d))src=(dark&&p.d)?p.d:(p.l||p.d);else src=t.icon||"";}
  return {src:src,plate:plateFor(src,host)};}
function tabIcon(t){return tabChoice(t).src;}
function isTab(t){return !!t&&t.id!=null&&byId(t.id)===t;}
function face(t){var host=LV.host(t.url||""),c=isTab(t)?tabChoice(t):{src:t.icon||X.iconOf(host),plate:""},src=c.src;if(!isTab(t))c.plate=plateFor(src,host);
  if(src){var at={src:src,alt:"","aria-hidden":"true",draggable:"false","data-host":host};if(isTab(t))at["data-tab"]=String(t.id);
    var img=h("img.tab-fav"+(c.plate?"."+c.plate:""),at);img.addEventListener("error",function(){if(img.parentNode)img.parentNode.replaceChild(mono(host),img);});return img;}
  return mono(host);}
X.face=face;
/* Day turned to Night, or back: every logo shown takes its other look where it stands (the strip, the address, the favourites, the start
   page, the History), nothing drawn again */
function swapFaces(host){[].forEach.call(document.querySelectorAll("img[data-host]"),function(img){var hh=img.getAttribute("data-host");if(host&&hh!==host)return;
  var tid=img.getAttribute("data-tab"),t=tid!=null?byId(+tid):null,c=t?tabChoice(t):{src:X.iconOf(hh),plate:""};if(!t)c.plate=plateFor(c.src,hh);
  if(c.src&&img.getAttribute("src")!==c.src)img.setAttribute("src",c.src);
  img.classList.toggle("fav-on-dark",c.plate==="fav-on-dark");img.classList.toggle("fav-on-light",c.plate==="fav-on-light");});}
X.swapFaces=swapFaces;
X.setPair=function(host,p){if(!host||!p||!(p.l||p.d))return;ICONS[host]={l:p.l||"",d:p.d||""};swapFaces(host);};
function label(t){if(t.internal==="newtab")return W("newtabTitle");if(t.internal==="home")return W("homeTitle");return (t.title||"").trim()||LV.host(t.url||"")||W("newtabTitle");}
/* Clavis's own tab wears its seal: the page's own icon (no button inside a button) */
function seal(){var l=document.getElementById("lv-icon");return l&&l.href?h("img.tab-seal",{src:l.href,alt:"","aria-hidden":"true"}):h("span.tab-ic.tab-cv",{"aria-hidden":"true",text:"C"});}

/* ---------- the strip ---------- */
function ensure(){if(!strip||!strip.isConnected){strip=h("nav#tabstrip",{role:"tablist","aria-label":W("tabs"),"aria-orientation":"horizontal"});
    var bar=document.getElementById("bar");if(bar&&bar.parentNode)bar.parentNode.insertBefore(strip,bar);else document.body.insertBefore(strip,document.body.firstChild);
    strip.addEventListener("keydown",stripKeys);}
  if(!hole||!hole.isConnected){hole=h("div#tab-hole",{"aria-hidden":"true"},[snap=h("img#tab-snap",{alt:""}),msg=h("div#tab-msg")]);document.body.appendChild(hole);
    try{new ResizeObserver(function(){layout();}).observe(hole);}catch(e){}}}
function tabKey(t){var on=t.id===active,wrap=h("div.ctab"+(t.id===0?".tab-clavis":"")+(on?".on":"")+(t.loading?".loading":"")+(t.err?".err":"")+(t.pinned?".pinned":"")+(t.internal?".tab-newtab":"")+(t.private?".private":""),
    {role:"presentation","data-id":String(t.id)});
  var ic=t.id===0?seal():t.internal==="newtab"?h("span.tab-ic.tab-plus",{"aria-hidden":"true",text:"+"}):t.internal==="home"?h("span.tab-ic.tab-home",{"aria-hidden":"true",html:HOUSE}):t.loading&&!t.icon&&!X.iconOf(LV.host(t.url||""))?h("span.tab-ic.tab-spin",{"aria-hidden":"true"}):face(t);
  var main=h("button.tab-main",{type:"button",role:"tab",id:"ctab-"+t.id,"aria-selected":on?"true":"false",tabIndex:on?0:-1,
    title:t.id===0?W("clavis"):label(t)+(t.url&&!t.internal?" — "+t.url:"")+(t.private?" · "+W("privtab"):"")},
    t.id===0?[ic,h("span.tab-t",{text:"Clavis"})]:[ic,h("span.tab-t",{text:label(t)}),t.loading&&(t.icon||X.iconOf(LV.host(t.url||"")))?h("span.tab-load",{"aria-hidden":"true"}):null]);
  main.addEventListener("click",function(){if(dragged)return;X.show(t.id);});
  wrap.appendChild(main);
  if(t.id!==0){if(!t.pinned){var x=h("button.tab-x",{type:"button","aria-label":W("close")+": "+label(t),title:W("close"),text:"×",tabIndex:-1});
      x.addEventListener("click",function(e){e.stopPropagation();X.close(t.id);});wrap.appendChild(x);}
    wrap.addEventListener("auxclick",function(e){if(e.button===1){e.preventDefault();X.close(t.id);}});
    wrap.addEventListener("contextmenu",function(e){e.preventDefault();X.menu(t.id,e.clientX,e.clientY);});
    main.addEventListener("pointerdown",function(e){dragStart(e,t,wrap);});}
  return wrap;}
/* the chosen tab is cut from the bar's own cloth, whichever tint Display gives it */
function cloth(){var bar=document.getElementById("bar");if(strip&&bar)try{strip.style.setProperty("--bar-face",getComputedStyle(bar).backgroundColor);}catch(e){}}
function render(){if(!ready)return;ensure();LV.clear(strip);strip.setAttribute("aria-label",W("tabs"));cloth();
  strip.appendChild(tabKey({id:0}));ordered().forEach(function(t){strip.appendChild(tabKey(t));});
  var plus=h("button.tab-new",{type:"button","aria-label":W("newtab"),title:W("newtab"),text:"+"});plus.addEventListener("click",function(){X.newTab();});strip.appendChild(plus);
  strip.appendChild(h("span.tab-fill",{"aria-hidden":"true"}));
  if(shut.length){var re=h("button.tab-tool",{type:"button","aria-label":W("reopen"),title:W("reopen"),text:"↺"});re.addEventListener("click",function(){X.reopen();});strip.appendChild(re);}
  var win=h("button.tab-tool.tab-win",{type:"button","aria-label":W("newwin"),title:W("newwin"),text:"⧉"});win.addEventListener("click",function(){X.window("");});strip.appendChild(win);
  /* build 165: a private window (its tabs keep nothing: no history, no cookies, no cache, gone when it closes) */
  if(FEAT.private){var pw=h("button.tab-tool.tab-priv",{type:"button","aria-label":W("newpriv"),title:W("newpriv"),html:MASK});pw.addEventListener("click",function(){X.privateWindow("");});strip.appendChild(pw);}
  if(X.privateWin)strip.insertBefore(h("span.tab-privwin",{title:W("newpriv"),html:MASK+"<b>"+W("privwin")+"</b>"}),strip.firstChild);
  var on=strip.querySelector(".ctab.on");if(on&&on.scrollIntoView)try{on.scrollIntoView({block:"nearest",inline:"nearest"});}catch(e){}
  mode();keepSoon();}
/* the arrow keys walk the tabs, Enter or the space bar opens one, Delete closes it; the menu key opens a tab's own menu */
function stripKeys(e){var keys=[].slice.call(strip.querySelectorAll(".tab-main")),i=keys.indexOf(document.activeElement);if(i<0)return;
  if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();var j=(i+(e.key==="ArrowRight"?1:-1)+keys.length)%keys.length;keys[j].focus();}
  else if(e.key==="Home"){e.preventDefault();keys[0].focus();}else if(e.key==="End"){e.preventDefault();keys[keys.length-1].focus();}
  else if(e.key==="Delete"||e.key==="Backspace"){var id=+keys[i].parentNode.getAttribute("data-id");if(id){e.preventDefault();X.close(id);}}
  else if(e.key==="ContextMenu"||(e.shiftKey&&e.key==="F10")){var d=+keys[i].parentNode.getAttribute("data-id");if(d){e.preventDefault();var r=keys[i].getBoundingClientRect();X.menu(d,r.left+12,r.bottom);}}}

/* ---------- a tab moved by dragging it along the strip (the pinned ones among themselves) ---------- */
var drag=null,dragged=false;
function dragStart(e,t,wrap){if(e.button!==0)return;drag={t:t,wrap:wrap,x0:e.clientX,y0:e.clientY,on:false,id:e.pointerId};dragged=false;
  document.addEventListener("pointermove",dragMove,true);document.addEventListener("pointerup",dragEnd,true);document.addEventListener("pointercancel",dragEnd,true);}
function dragMove(e){if(!drag)return;if(!drag.on){if(Math.abs(e.clientX-drag.x0)<6)return;drag.on=true;dragged=true;drag.wrap.classList.add("dragging");}
  var sibs=[].slice.call(strip.querySelectorAll(".ctab:not(.tab-clavis)")).filter(function(w){return w!==drag.wrap&&w.classList.contains("pinned")===!!drag.t.pinned;});
  for(var i=0;i<sibs.length;i++){var r=sibs[i].getBoundingClientRect();
    if(e.clientX<r.left+r.width/2){if(drag.wrap.nextSibling!==sibs[i])strip.insertBefore(drag.wrap,sibs[i]);return;}}
  var last=sibs[sibs.length-1];if(last&&last.nextSibling!==drag.wrap&&e.clientX>last.getBoundingClientRect().right-4)strip.insertBefore(drag.wrap,last.nextSibling);}
function dragEnd(){document.removeEventListener("pointermove",dragMove,true);document.removeEventListener("pointerup",dragEnd,true);document.removeEventListener("pointercancel",dragEnd,true);
  if(!drag)return;var was=drag;drag=null;if(!was.on){dragged=false;return;}was.wrap.classList.remove("dragging");
  var ids=[].slice.call(strip.querySelectorAll(".ctab:not(.tab-clavis)")).map(function(w){return +w.getAttribute("data-id");});
  list.sort(function(a,b){return ids.indexOf(a.id)-ids.indexOf(b.id);});render();setTimeout(function(){dragged=false;},0);}

/* ---------- a tab's own menu (its right press) ---------- */
var menuEl=null;
function closeMenu(){if(menuEl){menuEl.remove();menuEl=null;document.removeEventListener("pointerdown",menuOutside,true);document.removeEventListener("keydown",menuKeys,true);}}
function menuOutside(e){if(menuEl&&!menuEl.contains(e.target))closeMenu();}
function menuKeys(e){if(!menuEl)return;var items=[].slice.call(menuEl.querySelectorAll("button:not([disabled])")),i=items.indexOf(document.activeElement);
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeMenu();}
  else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();var j=(i+(e.key==="ArrowDown"?1:-1)+items.length)%items.length;if(items[j])items[j].focus();}}
X.menu=function(id,x,y){var t=byId(id);if(!t)return;closeMenu();
  var web=!t.internal&&!!t.url,order=ordered(),at=order.indexOf(t),right=order.slice(at+1).filter(function(o){return !o.pinned;});
  var item=function(text,fn,off){var b=h("button.cv-tm-i",{type:"button",role:"menuitem",text:text});if(off)b.disabled=true;b.addEventListener("click",function(){closeMenu();fn();});return b;};
  menuEl=h("div.cv-tabmenu",{role:"menu","aria-label":W("tabMenu")+": "+label(t)},[
    item(W("reload"),function(){call("tabs_go",t.id,"reload");},!web),
    item(W("dup"),function(){X.open(t.url,{});},!web),
    item(t.pinned?W("unpin"):W("pin"),function(){t.pinned=!t.pinned;render();}),
    h("hr.cv-tm-sep"),
    item(W("copy"),function(){X.copy(t.id);},!web),
    item(W("toWindow"),function(){var u=t.url;X.close(t.id);X.window(u);},!web),
    h("hr.cv-tm-sep"),
    item(W("close"),function(){X.close(t.id,true);}),
    item(W("closeOthers"),function(){list.filter(function(o){return o.id!==t.id&&!o.pinned;}).forEach(function(o){X.close(o.id,true);});},list.filter(function(o){return o.id!==t.id&&!o.pinned;}).length===0),
    item(W("closeRight"),function(){right.forEach(function(o){X.close(o.id,true);});},!right.length),
    item(W("reopen").replace(/ \(.*\)$/,""),function(){X.reopen();},!shut.length)]);
  document.body.appendChild(menuEl);var r=menuEl.getBoundingClientRect(),vw=innerWidth,vh=innerHeight;
  menuEl.style.left=Math.max(6,Math.min(x,vw-r.width-6))+"px";menuEl.style.top=Math.max(6,Math.min(y,vh-r.height-6))+"px";
  setTimeout(function(){document.addEventListener("pointerdown",menuOutside,true);document.addEventListener("keydown",menuKeys,true);var f=menuEl&&menuEl.querySelector("button:not([disabled])");if(f)f.focus();},0);};

/* ---------- the frame: Clavis's page, the New tab, or a page's tab ---------- */
function mode(){var f=frame(),n=isNew(),b=document.body,fl=!!FEAT.float,ct=!fl&&!!FEAT.cut;b.classList.toggle("cv-frame",f);b.classList.toggle("cv-newtab",n);
  b.classList.toggle("cv-site-on",f||n);b.classList.toggle("cv-favbar-on",(f||n)&&LV.S.favBar!==false);
  document.documentElement.classList.toggle("cv-tabs",ready);
  /* build 158, her words: "keep both the search engine look and the web browser look separate, I don't want to see tabs on top of the page near the
     header when I click to open the search engine": the strip stands only in the browser (a page's tab or the New tab); on Clavis's own pages a
     Web key in the bar brings the open pages back */
  document.documentElement.classList.toggle("cv-engine",ready&&!f&&!n);webKey();
  b.classList.toggle("cv-float",f&&(fl||ct));b.classList.toggle("cv-cut",f&&ct);document.documentElement.classList.toggle("cv-clear",f&&fl);
  var pinned=!!document.querySelector("#sticky-pins .sticky-note");b.classList.toggle("cv-dock",f&&!fl&&!ct&&pinned&&LV.S.tabDock!=="shut");
  b.classList.toggle("cv-notes-away",f&&(fl||ct)&&LV.S.tabDock==="shut");
  if(n&&X.drawNew)X.drawNew();
  siteRow();favBar();if(f)watch();else{unwatch();if(lowered)setLowered(false);if(findbar)closeFind();}
  /* build 183: the bar is the browser's only once the classes above are set, so the chosen tab takes its cloth now; render() read it
     while Home's masthead, with no ground of its own, still stood (the tab was left with none by Night or by Day) */
  cloth();layout();}
/* the page's row in the bar: made once, then brought up to date in place, so an address being typed is never swept away */
var R={};
function siteRow(){var bar=document.getElementById("bar");if(!bar)return;
  if(!row||!row.isConnected){row=h("div.cv-site",{role:"group","aria-label":T("This page","Cette page","Paj sa a")});
    var brand=bar.querySelector(".brandrow")||bar.querySelector(".brand");if(brand&&brand.nextSibling)bar.insertBefore(row,brand.nextSibling);else bar.appendChild(row);
    var k=function(txt,lab,fn,cls){return UI.key(txt,fn,"small cv-sk "+(cls||""),{"aria-label":lab,title:lab});};
    R.back=k("‹",W("back"),function(){X.go("back");},"cv-back");R.fwd=k("›",W("fwd"),function(){X.go("forward");},"cv-fwd");
    R.reload=k("↻",W("reload"),function(){X.go(R.reload.getAttribute("data-stop")?"stop":"reload");},"cv-reload");
    R.home=k("",W("homeKey"),function(){X.home();},"cv-homekey");R.home.innerHTML=HOUSE;   /* build 160: the browser's Home, as every browser has */
    R.wrap=h("div.cv-addrwrap");R.fav=h("span.cv-addr-fav",{"aria-hidden":"true"});R.insecure=h("span.cv-insecure",{text:W("insecure"),title:W("insecureTip")});
    addr=R.addr=h("input.cv-addr",{type:"text",spellcheck:"false",autocomplete:"off","aria-label":W("addr"),title:W("addr")});
    addr.addEventListener("focus",function(){try{addr.select();}catch(e){}});
    addr.addEventListener("keydown",function(e){e.stopPropagation();if(e.key==="Enter"){e.preventDefault();if(sug&&sug.pick())return;closeSuggest();X.address(addr.value);}
      else if(e.key==="Escape"){e.preventDefault();if(sug){closeSuggest();return;}addr.value=(cur()||{}).url||"";addr.blur();}});
    addr.addEventListener("blur",function(){var t=cur();if(t)addr.value=t.url||"";});
    R.zoom=h("button.cv-zoom",{type:"button",title:W("zoomReset"),"aria-label":W("zoomReset"),hidden:true});R.zoom.addEventListener("click",function(){X.zoom("zoom0");});
    /* build 148: the star keeps the page among her favourites, as every browser's does */
    R.star=h("button.cv-star",{type:"button","aria-pressed":"false",title:W("fav"),"aria-label":W("fav"),html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>'});
    R.star.addEventListener("click",function(){var t=cur();if(t&&t.url&&X.favs){X.favs.toggle(t.url,t.title);siteRow();favBar();}});
    R.prog=h("span.cv-prog",{"aria-hidden":"true"});[R.fav,R.insecure,addr,R.zoom,R.star,R.prog].forEach(function(e){R.wrap.appendChild(e);});
    addr.addEventListener("input",function(){suggest(addr.value);});
    addr.addEventListener("keydown",suggestKeys,true);
    addr.addEventListener("blur",function(){setTimeout(closeSuggest,160);});
    R.dl=k("",W("dls"),function(){var r=R.dl.getBoundingClientRect();X.downloadsMenu(r.right,r.bottom+4);},"cv-dlkey");
    R.dl.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/></svg><b class="cv-dl-n"></b>';R.dl.hidden=true;
    R.share=k("",W("share"),function(){var r=R.share.getBoundingClientRect();X.shareMenu(r.right,r.bottom+4);},"cv-sharekey");
    R.share.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4l4 4M7 11H6a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 18 11h-1"/></svg>';
    R.dock=k(T("Notes","Notes","Nòt"),W("dockTip"),function(){LV.S.tabDock=LV.S.tabDock==="shut"?"open":"shut";LV.save();mode();},"cv-dockkey");
    R.more=k("⋯",W("more"),function(){var r=R.more.getBoundingClientRect();X.moreMenu(r.right,r.bottom+4);},"cv-more");
    [R.back,R.fwd,R.reload,R.home,R.wrap,R.dl,R.share,R.dock,R.more].forEach(function(e){row.appendChild(e);});}
  var t=cur();if(!t||!(frame()||isNew()))return;
  var dis=function(b,off){b.disabled=!!off;if(off)b.setAttribute("aria-disabled","true");else b.removeAttribute("aria-disabled");};
  var dn=X.downloads.length;R.dl.hidden=!dn;var busy=X.downloads.filter(function(d){return d.state==="start";}).length;
  R.dl.classList.toggle("busy",!!busy);R.dl.querySelector(".cv-dl-n").textContent=busy?String(busy):"";
  R.home.setAttribute("aria-pressed",isHome()?"true":"false");
  if(isNew()){dis(R.back,true);dis(R.fwd,true);R.reload.hidden=true;R.share.hidden=true;R.dock.hidden=true;R.star.hidden=true;R.zoom.hidden=true;R.insecure.hidden=true;R.fav.hidden=true;R.prog.hidden=true;
    addr.placeholder=W("addrPh");if(document.activeElement!==addr)addr.value="";return;}
  R.reload.hidden=false;R.share.hidden=false;R.star.hidden=!X.favs;addr.placeholder=W("addrPh");
  if(X.favs){var on=X.favs.has(t.url);R.star.setAttribute("aria-pressed",on?"true":"false");R.star.title=on?W("unfav"):W("fav");R.star.setAttribute("aria-label",R.star.title);}
  dis(R.back,!t.back);dis(R.fwd,!t.fwd);
  if(t.loading){R.reload.textContent="×";R.reload.setAttribute("data-stop","1");R.reload.setAttribute("aria-label",W("stop"));R.reload.title=W("stop");}
  else{R.reload.textContent="↻";R.reload.removeAttribute("data-stop");R.reload.setAttribute("aria-label",W("reload"));R.reload.title=W("reload");}
  R.insecure.hidden=!/^http:\/\//i.test(t.url||"");
  LV.clear(R.fav);var fc=tabChoice(t),fsrc=fc.src;if(fsrc)R.fav.appendChild(h("img"+(fc.plate?"."+fc.plate:""),{src:fsrc,alt:"","data-host":LV.host(t.url||""),"data-tab":String(t.id)}));R.fav.hidden=!fsrc||!R.insecure.hidden;
  if(document.activeElement!==addr)addr.value=t.url||"";
  var z=Math.round((t.zoom||1)*100);R.zoom.hidden=z===100;R.zoom.textContent=z+" %";
  var p=t.loading&&t.progress>0&&t.progress<1?Math.round(t.progress*100):0;R.prog.style.width=p+"%";R.prog.hidden=!p;
  var n=document.querySelectorAll("#sticky-pins .sticky-note").length;R.dock.hidden=!n;R.dock.textContent=T("Notes","Notes","Nòt")+" · "+n;
  R.dock.title=over_live()?W("floatTip"):W("dockTip");
  R.dock.setAttribute("aria-pressed",LV.S.tabDock==="shut"?"false":"true");R.dock.setAttribute("aria-label",(over_live()?W("floatTip"):W("dock"))+" ("+n+")");}
/* the ⋯ key: find, print, zoom, history, clearing */
X.moreMenu=function(x,y){var t=cur();if(!t)return;closeMenu();
  var item=function(text,fn,off,kbd){var b=h("button.cv-tm-i",{type:"button",role:"menuitem"},[h("span",{text:text}),kbd?h("kbd",{text:kbd}):null]);if(off)b.disabled=true;b.addEventListener("click",function(){closeMenu();fn();});return b;};
  var mac=X.platform==="darwin",m=mac?"⌘":LV.lang()==="de"?"Strg ":"Ctrl ";
  menuEl=h("div.cv-tabmenu.cv-more-menu",{role:"menu","aria-label":W("more")},[
    item(W("find"),function(){X.find();},false,m+"F"),
    item(T("Print…","Imprimer…","Enprime…"),function(){X.print();},!FEAT.print,m+"P"),
    h("hr.cv-tm-sep"),
    item(W("zoomIn"),function(){X.zoom("zoomin");},!FEAT.zoom,m+"+"),
    item(W("zoomOut"),function(){X.zoom("zoomout");},!FEAT.zoom,m+"−"),
    item(T("Actual size","Taille réelle","Gwosè nòmal"),function(){X.zoom("zoom0");},!FEAT.zoom,m+"0"),
    h("hr.cv-tm-sep"),
    item(T("New private window","Nouvelle fenêtre privée","Nouvo fenèt prive"),function(){X.privateWindow("");},!FEAT.private,mac?"⇧⌘N":LV.w("Ctrl Shift N")||"Ctrl Shift N"),
    h("hr.cv-tm-sep"),
    item(W("history"),function(){X.show(0);LV.go("history");},false,m+(mac?"Y":"H")),
    item(W("clear"),function(){if(X.clearSheet)X.clearSheet();},!X.clearSheet,mac?"⇧⌘⌫":LV.w("Ctrl Shift Del")||"Ctrl Shift Del")]);
  document.body.appendChild(menuEl);var r=menuEl.getBoundingClientRect();menuEl.style.left=Math.max(6,Math.min(x-r.width,innerWidth-r.width-6))+"px";menuEl.style.top=Math.max(6,Math.min(y,innerHeight-r.height-6))+"px";
  setTimeout(function(){document.addEventListener("pointerdown",menuOutside,true);document.addEventListener("keydown",menuKeys,true);var f=menuEl&&menuEl.querySelector("button:not([disabled])");if(f)f.focus();},0);};

/* ---------- the hole: where the app lays the page's own web view ---------- */
var lay=0,lastSent="";
function layout(){if(lay)return;lay=requestAnimationFrame(function(){lay=0;if(!ready||!hole)return;
  var bar=document.getElementById("bar"),top=bar?Math.round(bar.getBoundingClientRect().bottom):STRIP_H+56;
  /* the offer's and the search bar's own places, not where their arrival's motion has them this instant */
  if(offer&&offer.isConnected)top=Math.round((parseFloat(offer.style.top)||top)+offer.offsetHeight);
  if(favbar&&favbar.isConnected&&!favbar.hidden&&document.body.classList.contains("cv-favbar-on")){favbar.style.top=top+"px";top+=favbar.offsetHeight;}
  if(findbar&&findbar.isConnected){findbar.style.top=top+"px";top+=findbar.offsetHeight;}
  var right=over_live()?0:SIDE_W+(document.body.classList.contains("cv-dock")?DOCK_W:0);
  hole.style.top=top+"px";hole.style.right=right+"px";document.documentElement.style.setProperty("--hole-top",top+"px");
  if(!frame()){lastSent="";return;}
  var r=hole.getBoundingClientRect(),rect={x:Math.round(r.left),y:Math.round(r.top),w:Math.max(0,Math.round(r.width)),h:Math.max(0,Math.round(r.height)),dpr:window.devicePixelRatio||1};
  var key=JSON.stringify(rect);if(key!==lastSent){lastSent=key;call("tabs_layout",rect);}solidSoon();});}
X.layout=layout;
function webKey(){var bar=document.getElementById("bar");if(!bar)return;var k=document.getElementById("cv-webkey");if(!ready){if(k)k.remove();return;}
  var sites=list.filter(function(t){return t.id!==0;}),n=sites.length,txt=n?T("Web · ","Web · ","Web · ")+n:T("Web","Web","Web");
  if(!k||!k.isConnected){k=UI.key(txt,function(){var s=list.filter(function(t){return t.id!==0;}),last=s[s.length-1];if(last)X.show(last.id);else X.home();},"small",{id:"cv-webkey"});
    var menu=document.getElementById("bar-menu");if(menu&&menu.parentNode)menu.parentNode.insertBefore(k,menu);else bar.appendChild(k);}
  else if(k.textContent!==txt)k.textContent=txt;
  k.title=n?T("Back to your open pages","Revenir à vos pages ouvertes","Tounen nan paj ou louvri yo"):T("Open a new tab","Ouvrir un nouvel onglet","Louvri yon nouvo onglè");}
window.addEventListener("resize",layout);

/* ---------- Clavis over the page ----------
   On the Mac (FEAT.float) Clavis's page lies over the tab's web view, clear where the page shows: the app is told where Clavis has
   something to press (the side buttons, the notes, a menu, a sheet), and passes the pointer through to the page everywhere else. On
   Windows, a still picture of the page stands in while a sheet, a menu or a panel is open, as in build 147. */
var ALLOW={"cv-boot":1,"bar":1,"main":1,"fabs":1,"sticky-pins":1,"cv-tip":1,"tabstrip":1,"tab-hole":1,"tab-offer":1,"tab-find":1,"lv-toast":1,"cv-newtab":1,"cv-favbar":1};
function over(){if(!hole||over_live())return false;var hr=hole.getBoundingClientRect();if(hr.width<4||hr.height<4)return false;
  var kids=document.body.children;
  for(var i=0;i<kids.length;i++){var e=kids[i],tg=e.tagName;
    if(tg==="SCRIPT"||tg==="STYLE"||tg==="NOSCRIPT"||tg==="LINK"||tg==="TEMPLATE"||ALLOW[e.id]||(e.classList&&e.classList.contains("skip")))continue;
    if(hits(e,hr))return true;}
  var inner=document.querySelectorAll("#bar .dd-list,#bar [role=menu],#bar [role=listbox],#fabs .fab-panel,#fabs [role=dialog],#sticky-pins .sticky-card-menu-back");
  for(var j=0;j<inner.length;j++)if(hits(inner[j],hr))return true;
  return false;}
/* a sheet or a veil that is still fading in counts already; a part at rest and clear (the toast between its words) does not */
function shown(e){try{if(!e.getClientRects().length)return false;var s=getComputedStyle(e);if(s.display==="none"||s.visibility==="hidden"||s.pointerEvents==="none"&&!e.children.length)return false;
  if(parseFloat(s.opacity)<0.05&&!(e.getAnimations&&e.getAnimations().length))return false;return true;}catch(x){return false;}}
function hits(e,hr){if(!shown(e))return false;var r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.right>hr.left+2&&r.left<hr.right-2&&r.bottom>hr.top+2&&r.top<hr.bottom-2;}
/* what Clavis has to press over the page, for the app: rectangles in the page's own pixels; modal when a veil covers it all */
function solids(){var out=[],modal=false;if(!hole)return {rects:out,modal:false};var hr=hole.getBoundingClientRect(),vw=innerWidth,vh=innerHeight;
  function add(e){if(!hits(e,hr))return;var r=e.getBoundingClientRect();if(r.left<=hr.left+2&&r.top<=hr.top+2&&r.right>=hr.right-2&&r.bottom>=hr.bottom-2)modal=true;
    out.push([Math.floor(r.left),Math.floor(r.top),Math.ceil(r.width),Math.ceil(r.height),corner(e,r)]);}
  /* build 155, her words (29 November 2026): "the side emoji buttons do not work AT ALL on the browser's websites. The buttons just appear on
     the page and basically do nothing when I click on them. Schedae's panel does not open and the sticky notes do not float over the page".
     The side column (.fabs) and its inner column (.fab-col) let the pointer through, and only the buttons themselves take it; the list
     took .fab-col whole or not at all, and as it lets the pointer through, not at all: only the tuck key was told to the app, so every
     side button's press fell through to the page beneath. Now every part that takes the pointer is told, however deep its wrapper. */
  function take(e,depth){var st;try{st=getComputedStyle(e);}catch(x){return;}if(st.display==="none")return;
    if(st.pointerEvents!=="none"&&st.visibility!=="hidden"){add(e);return;}if(depth>8)return;for(var j=0;j<e.children.length;j++)take(e.children[j],depth+1);}
  var kids=document.body.children;
  for(var i=0;i<kids.length;i++){var e=kids[i],tg=e.tagName;if(tg==="SCRIPT"||tg==="STYLE"||tg==="NOSCRIPT"||tg==="LINK"||tg==="TEMPLATE")continue;
    if(e.id==="fabs"||e.id==="sticky-pins"){for(var j=0;j<e.children.length;j++)take(e.children[j],1);continue;}
    if(ALLOW[e.id]||(e.classList&&e.classList.contains("skip")))continue;
    take(e,0);}
  if(modal)out=[[0,0,vw,vh]];return {rects:out.slice(0,64),modal:modal};}
/* build 172: the radius of a part's corners, so Windows cuts a round button round (in the page's pixels; none for a square part). A small
   key with no plate of its own (a side button is its emoji alone) is cut round about its emoji, since a window cannot be cut to an emoji's
   outline: on Windows it shows on a round plate of Clavis's own ground, the live page all around it */
function corner(e,r){try{var st=getComputedStyle(e),c=st.borderTopLeftRadius||"0",v=parseFloat(c)||0;if(/%/.test(c))v=Math.min(r.width,r.height)*v/100;
  if(v<1&&r.width<=72&&r.height<=72&&/rgba\(0, 0, 0, 0\)|transparent/.test(st.backgroundColor))v=Math.min(r.width,r.height)/2;
  return Math.round(Math.max(0,Math.min(v,r.width/2,r.height/2)));}catch(x){return 0;}}
var solidT=0,lastSolid="";
/* build 172: on Windows (FEAT.cut) only a sheet over it all (modal) still sets the page aside under its still picture; a note, a side
   button, a menu or a panel is cut out of the page's window instead, and the page keeps running around it */
function solidSoon(){if(!over_live()||!frame()||solidT)return;solidT=requestAnimationFrame(function(){solidT=0;if(!frame())return;var s=solids(),k=JSON.stringify(s);
  if(k!==lastSolid){lastSolid=k;call("tabs_solid",s);}if(!FEAT.float)setLowered(!!s.modal);});}
X.solids=solids;
var mo=null,pend=0,later=0,tick=0;
function check(){if(over_live()){solidSoon();clearTimeout(later);later=setTimeout(solidSoon,260);return;}
  if(!pend)pend=requestAnimationFrame(function(){pend=0;if(frame())setLowered(over());});
  /* and again once a fade has run its course, since a fade changes nothing a watcher sees */
  clearTimeout(later);later=setTimeout(function(){if(frame())setLowered(over());later=setTimeout(function(){if(frame())setLowered(over());},450);},260);}
function watch(){if(mo)return;mo=new MutationObserver(check);mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style","hidden","open","aria-hidden"]});check();
  tick=setInterval(function(){if(over_live())solidSoon();else if(lowered&&frame())setLowered(over());},700);lastSolid="";}
function unwatch(){if(mo){mo.disconnect();mo=null;}clearInterval(tick);clearTimeout(later);if(over_live()&&lastSolid!=="")call("tabs_solid",{rects:[],modal:false});lastSolid="";}
function setLowered(on){if(on===lowered)return;lowered=on;if(!hole)return;
  if(on){hole.classList.add("lowered");msg.textContent="";var t=cur();if(t){msg.appendChild(h("b",{text:label(t)}));msg.appendChild(h("span",{text:W("resting")}));}call("tabs_lower",true);}
  else{call("tabs_lower",false).then(function(){setTimeout(function(){if(!lowered){hole.classList.remove("lowered");snap.removeAttribute("src");}},80);});}}
X.lowered=function(){return lowered;};

/* ---------- what the page asks ---------- */
X.open=function(url,o){o=o||{};url=LV.safeUrl(url)||(o.file&&/^file:\/\/\//i.test(String(url||""))?String(url):"");if(!url||!ready)return Promise.resolve(null);
  /* build 208: a private tab when asked for (Travel's fare sites), where this app can keep nothing of one */
  var priv=!!o.private&&!!FEAT.private;
  return call("tabs_open",url,o.active!==false,priv).then(function(id){if(!id)return null;var t=upsert({id:id,url:url,loading:true,private:priv||undefined});if(o.pinned)t.pinned=true;
    if(o.replace&&byId(o.replace)){var old=byId(o.replace);list.splice(list.indexOf(t),1);list.splice(list.indexOf(old),1,t);t.pinned=old.pinned;}
    else if(o.after!=null&&byId(o.after)){list.splice(list.indexOf(t),1);list.splice(list.indexOf(byId(o.after))+1,0,t);}
    if(o.active!==false)active=id;render();if(o.offer&&LV.S.tabOffer!==false)showOffer(id,url);return id;});};
X.show=function(id){id=+id||0;if(id&&!byId(id))return;if(id===active&&ready){if(!id)focusSearch(false);else if(isNew()&&X.focusNew)X.focusNew();return;}closeMenu();hideOffer(true);active=id;render();
  call("tabs_show",id>0?id:0);
  if(!id)setTimeout(function(){var q=document.getElementById("q");if(q&&document.activeElement===document.body)q.focus({preventScroll:true});},0);
  else if(id<0)setTimeout(X.focusAddr,30);};
X.close=function(id,quiet){var t=byId(id);if(!t)return;var order=ordered(),i=order.indexOf(t);list.splice(list.indexOf(t),1);
  if(!t.internal){shut.push({url:t.url,title:t.title,pinned:t.pinned});if(shut.length>25)shut.shift();}
  if(offer&&+offer.getAttribute("data-id")===id)hideOffer(true);
  var next=active;if(active===id){var rest=ordered(),n=rest[i]||rest[i-1];next=n?n.id:0;active=next;}
  if(!t.internal)call("tabs_close",id,next>0?next:0);else if(active===next)call("tabs_show",next>0?next:0);
  render();};
X.closedList=function(){return shut.slice();};
/* build 164: a link the computer handed Clavis (it is the browser now: platforms/desktop/app.py hand_link) opens in a new tab, at once
   when the tabs are ready, else as soon as they are */
var handed=[];
/* build 173: a page saved on this computer that the computer handed Clavis comes as a file:// address (the app has already judged it:
   platforms/desktop/app.py handed_file); and whatever is handed, Clavis goes straight to it, past the door. Her words (3 December 2026): "I
   want for Clavis to open straight to its web browser when I click to open something there instead of opening up to the introduction door,
   it should be wired in to go straight through and go right to the web browser page and open whatever it is that is supposed to open" */
function handedUrl(u){u=String(u||"");return LV.safeUrl(u)||(/^file:\/\/\//i.test(u)&&u.length<8192?u:"");}
X.straight=function(){LV.straightIn=true;try{if(UI.doorShut)UI.doorShut(true);}catch(e){}};
X.handed=function(u){u=handedUrl(u);if(!u)return false;X.straight();if(ready){X.open(u,{file:true});return true;}handed.push(u);return true;};
LV.on("tabsready",function(){handed.splice(0).forEach(function(u){X.open(u,{file:true});});});
/* build 164: whether Clavis opens this computer's links, and the computer asked to make it so (the app's default_browser) */
X.defaultBrowser=function(make){var n=null;try{n=window.CarpeNative;}catch(e){}
  /* the tablet's app answers through its own bridge (platforms/android/MainActivity.java: defaultBrowser) */
  if(n&&typeof n.defaultBrowser==="function"){try{var r=JSON.parse(n.defaultBrowser(!!make)||"null");return Promise.resolve(r&&r.ok?r:null);}catch(e){return Promise.resolve(null);}}
  return call("default_browser",!!make).then(function(r){return r&&r.ok?r:null;});};
/* where Clavis can be the browser: "desktop" (the app on a Mac or Windows), "tablet" (the app on a Fire tablet or Android), "apple" (the app
   on an iPhone or iPad, where Apple must first allow it), or "" (a web page) */
X.browserHome=function(){var n=null,a=api();try{n=window.CarpeNative;}catch(e){}
  if(n&&typeof n.defaultBrowser==="function")return "tablet";if(a&&typeof a.default_browser==="function")return "desktop";
  try{if(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.shellBrowse)return "apple";}catch(e){}return "";};
X.reopen=function(){var s=shut.pop();if(s&&s.url)X.open(s.url,{pinned:s.pinned});else render();};
X.go=function(what){var t=cur();if(!t||!frame())return;if(what==="reload"||what==="stop"||what==="back"||what==="forward")call("tabs_go",t.id,what);};
X.address=function(v,from){v=String(v||"").trim();if(!v)return;var t=byId(from||active),a=UI.asAddress?UI.asAddress(v):"";
  if(a&&t&&t.internal){X.open(a,{replace:t.id});return;}
  if(a&&t&&t.id>0){upsert({id:t.id,url:a,loading:true,err:""});call("tabs_load",t.id,a);render();if(addr)addr.blur();return;}
  if(a){X.open(a,{});return;}
  if(t&&t.internal)X.close(t.id,true);
  X.show(0);LV.go("search",{q:v,m:LV.S.mode==="browse"?"everyday":(LV.S.mode||"everyday")});};
X.copy=function(id){var t=id?byId(id):cur();if(!t||!t.url)return;call("write_clipboard",t.url).then(function(ok){LV.toast(ok===false?T("The link could not be copied.","Le lien n’a pas pu être copié.","Lyen an pa t ka kopye."):W("copied"));});};
/* build 148: a New tab of its own, never the search's Home (her words: "they should be kept separate") */
/* build 160, her words (29 November 2026): "give Clavis' web browser its own Home page instead of using the "New tab" page. I want both the web
   browser Home page and the "New tab" page. When I click to open the web browser, it should open to its own Home page the same way when I click to
   open the search engine it opens to the search engine's Home page". One Home tab: shown again if it is open, else opened (src/browser.js draws it) */
/* build 175: with no tabs (the iPhone, the iPad, the Fire tablet, the web) the same Home is drawn over the page (src/browser.js X.homeHere) */
X.home=function(){if(!ready){if(X.homeHere){X.homeHere();return;}LV.set("mode","browse");if(UI.bar)UI.bar();LV.go("home");return;}
  var h0=list.filter(function(t){return t.internal==="home";})[0];if(h0){X.show(h0.id);return;}
  var t=upsert({id:nextNew--,internal:"home",title:W("homeTitle")});active=t.id;closeMenu();hideOffer(true);render();call("tabs_show",0);};
X.newTab=function(){if(!ready){LV.go("home");setTimeout(function(){focusSearch(true);},60);return;}
  var t=upsert({id:nextNew--,internal:"newtab",title:W("newtabTitle")});active=t.id;closeMenu();hideOffer(true);render();call("tabs_show",0);setTimeout(X.focusAddr,40);};
/* the bar's address, ready: on the New tab for words or a website's name, on a page's tab with its address chosen */
X.focusAddr=function(){if(!row||!row.isConnected)siteRow();if(addr&&addr.offsetParent){addr.focus();try{addr.select();}catch(e){}}};
X.window=function(url){hideOffer(true);return call("tabs_window",url?LV.safeUrl(url)||"":"");};
/* build 165: a private window: the app opens Clavis again, its tabs in memory only (the Mac's own store, Windows's InPrivate) */
X.privateWindow=function(url){hideOffer(true);if(!FEAT.private)return Promise.resolve(false);return call("tabs_window",url?LV.safeUrl(url)||"":"",true);};
X.cycle=function(d){var ids=[0].concat(ordered().map(function(t){return t.id;})),i=ids.indexOf(active);X.show(ids[(i+d+ids.length)%ids.length]);};
X.nth=function(n){var ids=[0].concat(ordered().map(function(t){return t.id;}));X.show(n>=9?ids[ids.length-1]:ids[Math.min(n-1,ids.length-1)]);};
X.zoom=function(how){var t=cur();if(t&&frame())call("tabs_zoom",t.id,how).then(function(z){if(typeof z==="number"&&z>0){t.zoom=z;siteRow();}});};
X.print=function(){var t=cur();if(t&&frame())call("tabs_print",t.id);};
function focusSearch(select){var q=document.getElementById("q");if(q){q.focus();if(select)try{q.select();}catch(e){}}}

/* ---------- build 148: the favourites bar, under Clavis's bar (as every browser's): each favourite with its logo; a right press removes it ---------- */
var favbar=null;
function favBar(){var on=document.body.classList.contains("cv-favbar-on")&&X.favs;if(!on){if(favbar){favbar.remove();favbar=null;}document.body.classList.remove("cv-favbar-empty");return;}
  var list=X.favs.list();if(!favbar||!favbar.isConnected){favbar=h("nav#cv-favbar",{"aria-label":W("favbar")});var bar=document.getElementById("bar");
    if(bar&&bar.parentNode)bar.parentNode.insertBefore(favbar,bar.nextSibling);else document.body.appendChild(favbar);}
  var sig=JSON.stringify(list.map(function(f){return [f.url,f.title,!!X.iconOf(LV.host(f.url))];}));if(favbar.__sig===sig)return;favbar.__sig=sig;LV.clear(favbar);
  /* with no favourite yet, the bar does not stand (nothing empty is shown); the start page says how to keep one */
  favbar.hidden=!list.length;document.body.classList.toggle("cv-favbar-empty",!list.length);if(!list.length)return;
  list.forEach(function(f){var a=h("a.fb-i",{href:f.url,title:(f.title||"")+" — "+f.url},[h("span.fb-ic",null,face({url:f.url})),h("span.fb-t",{text:LV.trunc(f.title||siteName(LV.host(f.url))||f.url,28)})]);
    a.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();var t=cur();if(isNew())X.open(f.url,{replace:active});else if(t&&t.id>0){upsert({id:t.id,url:f.url,loading:true,err:""});call("tabs_load",t.id,f.url);render();}else X.open(f.url,{});});
    a.addEventListener("auxclick",function(e){if(e.button===1){e.preventDefault();X.open(f.url,{active:false});}});
    a.addEventListener("contextmenu",function(e){e.preventDefault();X.favMenu(f,e.clientX,e.clientY);});favbar.appendChild(a);});}
X.favBar=function(){if(favbar)favbar.__sig="";favBar();layout();};
X.favMenu=function(f,x,y){closeMenu();var item=function(text,fn){var b=h("button.cv-tm-i",{type:"button",role:"menuitem",text:text});b.addEventListener("click",function(){closeMenu();fn();});return b;};
  menuEl=h("div.cv-tabmenu",{role:"menu"},[item(T("Open in a new tab","Ouvrir dans un nouvel onglet","Louvri l nan yon nouvo onglè"),function(){X.open(f.url,{});}),
    item(W("copy"),function(){call("write_clipboard",f.url).then(function(){LV.toast(W("copied"));});}),h("hr.cv-tm-sep"),
    item(T("Remove from your favourites","Retirer de vos favoris","Retire l nan favori ou yo"),function(){X.favs.remove(f.url);favBar();siteRow();})]);
  place(x,y);};
function place(x,y){document.body.appendChild(menuEl);var r=menuEl.getBoundingClientRect();menuEl.style.left=Math.max(6,Math.min(x,innerWidth-r.width-6))+"px";menuEl.style.top=Math.max(6,Math.min(y,innerHeight-r.height-6))+"px";
  setTimeout(function(){document.addEventListener("pointerdown",menuOutside,true);document.addEventListener("keydown",menuKeys,true);var f=menuEl&&menuEl.querySelector("button:not([disabled])");if(f)f.focus();},0);}
/* ---------- Share: the link copied or sent, the reading list, the device's own browser ---------- */
X.shareMenu=function(x,y){var t=cur();if(!t||!t.url)return;closeMenu();var item=function(text,fn){var b=h("button.cv-tm-i",{type:"button",role:"menuitem",text:text});b.addEventListener("click",function(){closeMenu();fn();});return b;};
  var inLater=(LV.later&&LV.later.list||[]).some(function(l){return l.url===t.url;});
  menuEl=h("div.cv-tabmenu.cv-share-menu",{role:"menu","aria-label":W("share")},[item(W("copy"),function(){X.copy();}),
    item(W("mail"),function(){call("open_url","mailto:?subject="+encodeURIComponent(t.title||LV.host(t.url))+"&body="+encodeURIComponent(t.url));}),
    item(inLater?W("laterDone"):W("later"),function(){if(!inLater&&LV.later){LV.later.add({url:t.url,title:t.title||LV.host(t.url),from:"tab"});LV.toast(W("laterDone"));}}),
    h("hr.cv-tm-sep"),item(W("out"),function(){call("open_url",t.url);})]);
  var r0;place(x,y);r0=menuEl.getBoundingClientRect();menuEl.style.left=Math.max(6,Math.min(x-r0.width,innerWidth-r0.width-6))+"px";};
/* ---------- the downloads: each file a page offers, saved in Downloads, listed here as it goes ---------- */
X.downloads=[];
X.downloadsMenu=function(x,y){closeMenu();var rows=X.downloads.slice().reverse().slice(0,12).map(function(d){
    return h("div.cv-dl-row",null,[h("b",{text:d.name}),h("small",{text:d.state==="done"?T("Saved in Downloads","Enregistré dans Téléchargements","Anrejistre nan Telechajman"):d.state==="failed"?T("Did not finish","Inachevé","Pa t fini"):T("Downloading…","Téléchargement…","N ap telechaje…")})]);});
  var b=h("button.cv-tm-i",{type:"button",role:"menuitem",text:W("dlFolder")});b.addEventListener("click",function(){closeMenu();call("tabs_downloads_folder");});
  menuEl=h("div.cv-tabmenu.cv-dl-menu",{role:"menu","aria-label":W("dls")},rows.concat([h("hr.cv-tm-sep"),b]));var r0;place(x,y);r0=menuEl.getBoundingClientRect();menuEl.style.left=Math.max(6,Math.min(x-r0.width,innerWidth-r0.width-6))+"px";};
/* ---------- the address's suggestions: open tabs, favourites, the History, and a search with Clavis ---------- */
var sug=null,sugT=0;
function closeSuggest(){if(sug){sug.el.remove();sug=null;}}
function suggest(v){clearTimeout(sugT);sugT=setTimeout(function(){draw(v);},90);}
function draw(v){v=String(v||"").trim();if(!v||!addr||document.activeElement!==addr){closeSuggest();return;}var q=LV.fold?LV.fold(v):v.toLowerCase(),out=[],seen={};
  function add(kind,url,title,act){if(!url||seen[url]||out.length>=8)return;seen[url]=1;out.push({kind:kind,url:url,title:title||LV.host(url),act:act});}
  function hit(u,t){return (LV.fold?LV.fold((t||"")+" "+u):((t||"")+" "+u).toLowerCase()).indexOf(q)>=0;}
  var a=UI.asAddress?UI.asAddress(v):"";
  list.forEach(function(t){if(t.id>0&&t.id!==active&&t.url&&hit(t.url,t.title))add("tab",t.url,t.title,function(){X.show(t.id);});});
  (X.favs?X.favs.list():[]).forEach(function(f){if(hit(f.url,f.title))add("fav",f.url,f.title);});
  var finish=function(hist){(hist||[]).forEach(function(e){if((e.kind==="page"||e.kind==="open")&&e.url&&hit(e.url,e.title))add("page",e.url,e.title);});
    var rows=[{kind:"search",title:W("searchFor")+": "+v,act:function(){closeSuggest();var t=cur();if(t&&t.internal)X.close(t.id,true);X.show(0);LV.go("search",{q:v,m:LV.S.mode==="browse"?"everyday":(LV.S.mode||"everyday")});}}];
    if(a)rows.unshift({kind:"go",url:a,title:a});rows=rows.concat(out);
    if(!addr||document.activeElement!==addr)return;closeSuggest();
    var el=h("div#cv-suggest",{role:"listbox","aria-label":T("Suggestions","Suggestions","Sijesyon")});var at=0,keys=[];
    rows.forEach(function(r,i){var ic=r.kind==="search"?h("span.sg-ic.sg-lens",{"aria-hidden":"true",text:"⌕"}):face({url:r.url}),
        b=h("button.sg-i",{type:"button",role:"option","data-kind":r.kind},[h("span.sg-ico",null,ic),h("span.sg-t",{text:r.kind==="tab"?W("switchTo")+": "+r.title:r.title}),r.url&&r.kind!=="go"?h("small",{text:LV.host(r.url)}):null]);
      var go=r.act||function(){closeSuggest();X.address(r.url);};b.addEventListener("mousedown",function(e){e.preventDefault();});b.addEventListener("click",go);keys.push({b:b,go:go});el.appendChild(b);});
    var ar=addr.closest(".cv-addrwrap").getBoundingClientRect();el.style.left=Math.round(ar.left)+"px";el.style.top=Math.round(ar.bottom+6)+"px";el.style.width=Math.round(Math.max(ar.width,420))+"px";
    document.body.appendChild(el);
    sug={el:el,at:-1,keys:keys,move:function(d){this.at=(this.at+d+keys.length+1)%(keys.length+1)-0;if(this.at>=keys.length)this.at=-1;keys.forEach(function(k,i){k.b.classList.toggle("on",i===sug.at);k.b.setAttribute("aria-selected",i===sug.at?"true":"false");});},
      pick:function(){if(this.at<0)return false;var k=keys[this.at];k.go();return true;}};};
  if(LV.hist)LV.hist.all().then(finish,function(){finish([]);});else finish([]);}
function suggestKeys(e){if(!sug)return;if(e.key==="ArrowDown"){e.preventDefault();sug.move(1);}else if(e.key==="ArrowUp"){e.preventDefault();sug.move(-1);}}

/* ---------- Find on this page ---------- */
var findIn=null,findN=null,findQ="";
function closeFind(){if(!findbar)return;findbar.remove();findbar=null;var t=cur();if(t&&frame())call("tabs_find",t.id,"",false);layout();}
X.find=function(){if(!frame())return;if(findbar&&findbar.isConnected){findIn.focus();findIn.select();return;}
  findIn=h("input.cv-find-in",{type:"search",spellcheck:"false",autocomplete:"off","aria-label":W("find"),placeholder:W("find")});
  findN=h("span.cv-find-n",{"aria-live":"polite"});
  var run=function(back){var t=cur(),q=findIn.value;if(!t)return;findQ=q;if(!q){findN.textContent="";call("tabs_find",t.id,"",false);return;}
    call("tabs_find",t.id,q,!!back).then(function(r){if(findQ!==q||!findN)return;if(!r){findN.textContent="";return;}
      findN.textContent=r.count?(r.count>1?r.count+" "+T("on the page","dans la page","nan paj la"):T("1 on the page","1 dans la page","1 nan paj la")):W("findNone");findbar.classList.toggle("none",!r.count);});};
  var deb=LV.debounce(function(){run(false);},180);
  findIn.addEventListener("input",deb);
  findIn.addEventListener("keydown",function(e){e.stopPropagation();if(e.key==="Enter"){e.preventDefault();run(e.shiftKey);}else if(e.key==="Escape"){e.preventDefault();closeFind();}});
  var k=function(txt,lab,fn){return UI.key(txt,fn,"small cv-sk",{"aria-label":lab,title:lab});};
  findbar=h("div#tab-find",{role:"search","aria-label":W("find")},[h("span.cv-find-l",{"aria-hidden":"true",text:"⌕"}),findIn,findN,
    k("‹",W("findPrev"),function(){run(true);}),k("›",W("findNext"),function(){run(false);}),k("×",W("findClose"),closeFind)]);
  var bar=document.getElementById("bar");if(bar&&bar.parentNode)bar.parentNode.insertBefore(findbar,bar.nextSibling);else document.body.appendChild(findbar);
  layout();setTimeout(function(){findIn.focus();},20);};

/* ---------- the offer: this tab, or a window of its own ---------- */
var offerWait=0;
function showOffer(id,url){hideOffer(true);
  offer=h("div#tab-offer",{role:"alertdialog","aria-label":W("offer"),"data-id":String(id)},[h("span.to-t",{text:W("offer")})]);
  /* build 208: a private tab goes to a private window */
  var go=UI.key(W("offerWin"),function(){var p=!!(byId(id)||{}).private;hideOffer(true);X.close(id);if(p)X.privateWindow(url);else X.window(url);},"small gold",{id:"tab-offer-win"});
  var keep=UI.key(W("offerKeep"),function(){hideOffer(true);},"small",{id:"tab-offer-keep"});
  var never=h("button.to-never",{type:"button",id:"tab-offer-never",text:W("offerNever")});never.addEventListener("click",function(){LV.S.tabOffer=false;LV.save();hideOffer(true);});
  offer.appendChild(go);offer.appendChild(keep);offer.appendChild(never);
  offer.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();hideOffer(true);}});
  var bar=document.getElementById("bar");if(bar&&bar.parentNode)bar.parentNode.insertBefore(offer,bar.nextSibling);else document.body.appendChild(offer);
  offer.style.top=(bar?Math.round(bar.getBoundingClientRect().bottom):96)+"px";
  clearTimeout(offerWait);offerWait=setTimeout(function(){hideOffer(false);},OFFER_MS);layout();}
function hideOffer(now){clearTimeout(offerWait);if(!offer)return;var o=offer;offer=null;
  if(now||LV.S.motion==="still")o.remove();else{o.classList.add("leaving");setTimeout(function(){o.remove();},220);}layout();}
X.offer=function(){return offer;};

/* ---------- the history: every page a tab finishes showing, once (src/offline.js keeps it; nothing in a private session) ---------- */
var seenAt={};
function visited(t){if(!t||t.internal||t.loading||t.err||!/^https?:\/\//i.test(t.url||""))return;var u=t.url,now=Date.now();
  if(seenAt[u]&&now-seenAt[u]<30*60e3){if(t.title&&seenAt[u+"#t"]!==t.title&&LV.hist&&LV.hist.retitle){seenAt[u+"#t"]=t.title;LV.hist.retitle(u,t.title);}return;}
  if(!t.title&&!t.__waited){t.__waited=1;setTimeout(function(){t.__waited=2;visited(t);},1500);return;}
  seenAt[u]=now;seenAt[u+"#t"]=t.title||"";if(LV.hist)LV.hist.add({kind:"page",url:u,title:t.title||LV.host(u),host:LV.host(u)});LV.emit("pagevisit",{url:u,title:t.title,host:LV.host(u)});}
X.visited=visited;

/* ---------- the open tabs, kept (sealed with the library), so pinned tabs come back and the last ones can be reopened ---------- */
X.lastSession=null;
var keepT=0,restored=false;function keepSoon(){if(!ready||!restored)return;clearTimeout(keepT);keepT=setTimeout(function(){if(LV.privateSession||!LV.db)return;
  var tabs=ordered().filter(function(t){return t.id>0&&/^https?:\/\//i.test(t.url||"");}).map(function(t){return {url:t.url,title:t.title||"",pinned:!!t.pinned};});
  LV.db.put("meta",{id:"tabs-session-w"+(X.win||1),at:Date.now(),tabs:tabs}).catch(function(){});},700);}
function restore(){if(!LV.db||X.win>1)return Promise.resolve();return LV.db.get("meta","tabs-session-w1").then(function(s){
  if(!s||!Array.isArray(s.tabs))return;X.lastSession={at:s.at,tabs:s.tabs.filter(function(t){return t&&LV.safeUrl(t.url);}).slice(0,40)};
  /* pinned tabs come back by themselves, quietly, as in every browser */
  X.lastSession.tabs.filter(function(t){return t.pinned;}).forEach(function(t){X.open(t.url,{active:false,pinned:true});});}).catch(function(){});}
X.reopenLast=function(){var s=X.lastSession;if(!s)return;var open={};list.forEach(function(t){open[t.url]=1;});
  s.tabs.filter(function(t){return !t.pinned&&!open[t.url];}).forEach(function(t,i){X.open(t.url,{active:i===0});});X.lastSession=null;if(X.drawNew)X.drawNew();};

/* ---------- night is the page's too: the app is told, each time it changes ---------- */
function night(){return document.documentElement.getAttribute("data-dress")==="night";}
var lastTheme="";
X.theme=function(){if(!ready)return;var o={night:night(),pages:LV.S.pageDark||"auto",lang:LV.lang()},k=JSON.stringify(o);if(k===lastTheme)return;lastTheme=k;call("tabs_theme",o);};
X.clearSite=function(o){return call("tabs_clear",o||{});};

/* ---------- what the app tells ---------- */
X.native=function(ev){if(!ev||typeof ev!=="object")return;
  switch(ev.t){
    case "tab":var was=byId(ev.id)&&byId(ev.id).loading;var t=upsert(ev);if(ev.id===active){mode();}renderSoon();if(was&&!t.loading||ev.loading===false)visited(t);break;
    case "new":upsert(ev);if(ev.active)active=ev.id;render();break;
    case "close":var c=byId(ev.id);if(c){list.splice(list.indexOf(c),1);shut.push({url:c.url,title:c.title,pinned:c.pinned});if(active===ev.id)active=ev.active||0;render();}break;
    case "show":if(ev.id===0||byId(ev.id)){active=ev.id;render();}break;
    case "snap":if(lowered&&snap&&ev.id===active&&typeof ev.src==="string"&&/^data:image\/(jpeg|png);base64,/.test(ev.src))snap.src=ev.src;break;
    case "icon":var o=byId(ev.id);if(o&&(isPic(ev.src)||isPic(ev.now))){var dk=isPic(ev.dark)?ev.dark:"",nw=isPic(ev.now)?ev.now:"",host=LV.host(o.url||ev.url||"");
        upsert({id:ev.id,icon:isPic(ev.src)?ev.src:nw});o.iconNow=nw;o.iconNowHost=host;o.iconNowDark=!!ev.nowDark;
        /* build 155: a site that names its own pair keeps it; one that changes its one logo with its own Night (her demo) is learnt look by look */
        if(host){var pr=(ICONS[host]&&typeof ICONS[host]==="object")?ICONS[host]:{l:"",d:""},np;
          if(dk)np={l:isPic(ev.src)?ev.src:pr.l,d:dk};else if(nw)np=ev.nowDark?{l:pr.l||"",d:nw}:{l:nw,d:pr.d||""};else np={l:ev.src,d:""};
          if(np.d===np.l)np.d="";ICONS[host]=np;LV.emit("tabicon",{host:host,src:np.l||np.d,dark:np.l?np.d:""});}
        renderSoon();if(ev.id===active)siteRow();}break;
    case "look":var lk=byId(ev.id);if(lk&&(ev.look==="dark"||ev.look==="light")&&lk.look!==ev.look){lk.look=ev.look;swapFaces(LV.host(lk.url||""));}break;
    case "zoom":var zt=byId(ev.id);if(zt&&typeof ev.z==="number"){zt.zoom=ev.z;if(ev.id===active)siteRow();}break;
    case "download":if(ev.name){var dd=X.downloads.filter(function(d){return d.name===ev.name;})[0];if(!dd){dd={name:ev.name,at:Date.now()};X.downloads.push(dd);}dd.state=ev.state||"start";if(X.downloads.length>40)X.downloads.shift();siteRow();}
      if(ev.name)LV.toast(ev.state==="done"?T("Downloaded: ","Téléchargé : ","Telechaje: ")+ev.name+(ev.where?" ("+ev.where+")":""):ev.state==="failed"?T("The download did not finish: ","Le téléchargement n’a pas abouti : ","Telechajman an pa t fini: ")+ev.name:T("Downloading ","Téléchargement de ","N ap telechaje ")+ev.name+"…");break;
    case "key":keyCmd(ev.cmd);break;
    case "state":sync(ev);break;}};
var rs=0;function renderSoon(){if(rs)return;rs=setTimeout(function(){rs=0;render();},60);}
/* a logo the app sends is a picture written out (build 150: the night one too), never an address to go and fetch */
function isPic(v){return typeof v==="string"&&v.length<600000&&/^data:image\/(png|jpeg|gif|webp|x-icon|vnd\.microsoft\.icon|svg\+xml);base64,[A-Za-z0-9+\/=]+$/.test(v);}
function sync(s){var keep=list.filter(function(t){return t.internal;});list=[];(s.tabs||[]).forEach(function(t){upsert(t);});keep.forEach(function(t){list.push(t);});
  active=byId(s.active)?s.active:0;render();}

/* ---------- the keys, as a browser's ---------- */
function keyCmd(c){switch(c){
  case "newtab":X.newTab();break;case "close":if(active)X.close(active);break;case "next":X.cycle(1);break;case "prev":X.cycle(-1);break;
  case "reopen":X.reopen();break;case "newwin":X.window("");break;case "newpriv":X.privateWindow("");break;case "reload":if(frame())X.go("reload");break;
  case "back":if(frame())X.go("back");else history.back();break;case "forward":if(frame())X.go("forward");else history.forward();break;
  case "addr":if((frame()||isNew())&&addr)X.focusAddr();else focusSearch(true);break;
  case "find":if(frame())X.find();break;case "print":if(frame())X.print();break;
  case "zoomin":case "zoomout":case "zoom0":X.zoom(c);break;
  case "history":X.show(0);LV.go("history");break;case "clear":if(X.clearSheet)X.clearSheet();break;
  default:var m=/^nth([1-9])$/.exec(c||"");if(m)X.nth(+m[1]);}}
X.key=keyCmd;
document.addEventListener("keydown",function(e){if(!ready)return;var mod=e.metaKey||e.ctrlKey,k=(e.key||"").toLowerCase(),c="";
  if(e.ctrlKey&&k==="tab")c=e.shiftKey?"prev":"next";
  else if(mod&&e.shiftKey&&(k==="backspace"||k==="delete"))c="clear";
  else if(mod&&!e.altKey){if(k==="t")c=e.shiftKey?"reopen":"newtab";else if(k==="w"&&active)c="close";else if(k==="n")c=e.shiftKey?"newpriv":"newwin";else if(k==="l")c="addr";
    else if(k==="r"||k==="f5")c=frame()?"reload":"noop";else if(k==="["&&frame())c="back";else if(k==="]"&&frame())c="forward";else if(/^[1-9]$/.test(k))c="nth"+k;
    else if(k==="f"&&frame())c="find";else if(k==="p"&&frame())c="print";else if((k==="y"&&e.metaKey)||(k==="h"&&e.ctrlKey&&!e.metaKey))c="history";}
  else if(e.altKey&&frame()&&(k==="arrowleft"||k==="arrowright"))c=k==="arrowleft"?"back":"forward";
  else if(k==="f5"&&frame())c="reload";
  if(!c)return;e.preventDefault();e.stopPropagation();if(c!=="noop")keyCmd(c);},true);

/* ---------- start: the app says whether it has tabs, what it can do, and what it already holds ---------- */
function hello(){if(ready)return;var a=api();if(!a||typeof a.tabs_hello!=="function")return;
  call("tabs_hello").then(function(s){if(!s||!s.ok||ready)return;ready=true;if(s.waiting)X.straight();X.platform=s.platform||"";X.win=s.win||1;X.title0=document.title;FEAT=s.features||{};
    /* build 165: a private window: nothing searched or visited in it is kept, and it says so */
    X.privateWin=!!s.private;if(X.privateWin){LV.privateSession=true;document.documentElement.setAttribute("data-private","1");document.documentElement.setAttribute("data-private-win","1");try{if(UI.net)UI.net();}catch(e){}}
    document.documentElement.classList.toggle("cv-floatable",over_live());sync(s);X.theme();
    /* a fresh start brings the pinned tabs back; a page reloaded keeps the tabs the app still holds */
    ((s.tabs||[]).length?Promise.resolve():restore()).then(function(){restored=true;keepSoon();if(s.open)X.open(s.open,{offer:false});});LV.emit("tabsready");});}
window.addEventListener("pywebviewready",hello);
if(document.readyState==="complete")setTimeout(hello,0);else window.addEventListener("load",function(){setTimeout(hello,0);});
/* the bar is drawn afresh at each change of language or settings: the page's row goes back into it */
var bar0=UI.bar;UI.bar=function(){var r=bar0.apply(this,arguments);row=null;if(ready){siteRow();layout();webKey();}return r;};
/* a pinned note added, folded or removed changes what stands over or beside the page */
LV.on("settings",function(k){if(!ready)return;if(k==="tabDock"||k==="lang"||k==="dress")mode();if(k==="dress"||k==="pageDark"||k==="lang")setTimeout(X.theme,60);});
try{new MutationObserver(function(){if(ready){setTimeout(cloth,40);setTimeout(X.theme,60);}swapFaces();}).observe(document.documentElement,{attributes:true,attributeFilter:["data-dress","data-tint-day","data-tint-night"]});}catch(e){}
var pinsSeen=0;setInterval(function(){if(!ready)return;if(frame()&&(!row||!row.isConnected)){row=null;siteRow();layout();}
  var n=document.querySelectorAll("#sticky-pins .sticky-note").length;if(n!==pinsSeen){pinsSeen=n;mode();}},700);
/* the page leaves (a reload, the sign-in's lock): the app shows Clavis alone until it is back */
window.addEventListener("pagehide",function(){if(ready&&active)call("tabs_show",0);});
})();
