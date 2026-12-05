/* CLAVIS · OPENING. The dress first (so the page never flashes the wrong colours), then the bar, the keep on this
   device, the room the address names, and the welcome card. The keeper (sw.js) is asked to hold the app so it opens with
   no connection. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,UI=LV.ui;
LV.dress();UI.bar();LV.support.init();
/* one render for each change of address, however many events announce it */
var pending=false;LV.on("route",function(){if(pending)return;pending=true;(window.requestAnimationFrame||setTimeout)(function(){pending=false;UI.render();});});
LV.on("library",function(){var b=document.getElementById("bar-library");if(b)b.setAttribute("title",LV.plural(LV.lib.items.length,"thing kept","things kept","élément gardé","éléments gardés"));});
/* build 112: the loading page (src/boot.html) lifts once the first room and the welcome card are drawn */
function ready(){window.__cvReady=true;try{LV.tellPages();}catch(e){}try{if(window.__cvBoot)window.__cvBoot.done();}catch(e){}
  /* build 178: Clavis's terms, asked once, when nothing else stands at the front (src/terms.js) */
  try{if(LV.terms)LV.terms.ask();}catch(e){console.error(e);}}
if(window.__cvBoot)window.__cvBoot.mark(4);
/* build 173: in the app, Clavis first asks whether the computer handed it something to open (a link, a page saved on this computer); if
   so it goes straight to the browser and opens it, and the door is not drawn (src/tabs.js X.straight) */
function door(){var a=window.pywebview&&window.pywebview.api;
  function ask(b){return Promise.resolve(b.links_waiting()).then(function(n){if(n>0&&LV.tabs&&LV.tabs.straight)LV.tabs.straight();else if(n>0)LV.straightIn=true;},function(){});}
  if(a&&typeof a.links_waiting==="function")return ask(a).then(function(){UI.door();});
  if(window.pywebview)return new Promise(function(res){var t=setTimeout(res,1200);window.addEventListener("pywebviewready",function(){clearTimeout(t);var b=window.pywebview&&window.pywebview.api;
    if(b&&typeof b.links_waiting==="function")ask(b).then(res);else res();},{once:true});}).then(function(){UI.door();});
  UI.door();return Promise.resolve();}
LV.db.ready().then(function(){return Promise.all([LV.lib.load(),LV.later.load()]);}).then(function(){UI.render();return door().then(ready,ready);}).then(function(){LV.cache.prune();},function(e){console.error(e);UI.render();UI.door();ready();});
/* the connection coming and going */
function net(){LV.search.forget();UI.net();LV.toast(LV.online()?T("Back online.","De nouveau en ligne."):T("No connection: Clavis searches what this device keeps.","Pas de connexion : Clavis cherche dans ce que cet appareil garde."));}
window.addEventListener("online",net);window.addEventListener("offline",net);
/* "/" from anywhere goes to the search box; Esc puts away the time check */
document.addEventListener("keydown",function(e){var t=e.target,typing=t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable);
  if(e.key==="/"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){var q=document.getElementById("q");if(q){e.preventDefault();q.focus();q.select();}}
  if(e.key==="Escape"){var n=document.getElementById("nudge");if(n)n.remove();}});
/* build 186: nothing dropped where Clavis takes nothing can take the window away from its page */
LV.guardDrops(document);
/* the keeper: the app itself, and the files it reads later, kept for opening with no connection. Build 186: asked for by the website's copy
   alone, the one it is made for (never at the desktop apps' own address, where the app serves its page itself and answers nothing else).
   The app's scripts start after the page has loaded (they wait for the lock), so the keeper is asked for at once when the load has passed.
   Before, it waited for a load that had already happened, and the website's offline keep was never set up */
if("serviceWorker" in navigator&&LV.websiteCopy()&&!/[?&]nosw\b/.test(location.search)){var keep=function(){navigator.serviceWorker.register("sw.js").catch(function(){});};
  if(document.readyState==="complete")keep();else window.addEventListener("load",keep,{once:true});}
})();
