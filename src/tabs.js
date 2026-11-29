/* CLAVIS · TABS AND WINDOWS (build 147)
   Her words (29 November 2026): "I also want the browser to have internal tabs, and provide the same deliverables that any other search
   engine like google (pre 2023) or firefox or duckduckgo ... Clavis must look like a complete browser that can be used like any other web
   browser. When search results are opened they should open in a tab within the same window with a request pop-up offering to open in a
   nwe window instead. Also Clavis needs to have the header bar available in all windows and tabs." And: "The side buttons need to also be
   built into the browser so that they appear in every tab in every window. they must appear and work in every page." Asked how a page
   should live in a tab, she chose native tabs: each tab a real web view inside Clavis's window, with Clavis's top bar, the tab strip and
   the side buttons drawn around it, as Firefox draws its frame.
   In the Mac and Windows apps (window.pywebview.api.tabs_hello), this page is the frame. The tab strip stands above the bar, Clavis
   itself first. A page's tab keeps the bar, with a row of its own (back, forward, reload, the address, Copy link, the computer's
   browser), the side buttons at the right and, between them, the hole the app fills with the page's own web view
   (platforms/desktop/app.py, TabHost). The page in a tab is given nothing of Clavis: no bridge, none of its storage, none of its notes.
   When Clavis lays a sheet, a menu or a panel over the page, the app shows a still picture of the page in the hole (tabs_lower) and
   the live page again once it closes. Pinned notes stand beside the page in a column of their own, so the page stays live while she
   writes. In a web browser, on the tablet, the iPhone and the iPad, nothing here runs and a page opens as it did. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,UI=LV.ui;
var X=LV.tabs={},list=[],active=0,shut=[],ready=false,lowered=false,strip=null,hole=null,snap=null,msg=null,offer=null,row=null,addr=null;
var STRIP_H=38,SIDE_W=64,DOCK_W=280,OFFER_MS=10000;
/* a window Clavis opened itself does not show the welcome door again */
try{if(/[?&]cvwin=/.test(location.search))sessionStorage.setItem("lv_door","1");}catch(e){}

function api(){try{return window.pywebview&&window.pywebview.api||null;}catch(e){return null;}}
function call(name){var a=api(),args=Array.prototype.slice.call(arguments,1);
  if(!a||typeof a[name]!=="function")return Promise.resolve(null);
  try{return Promise.resolve(a[name].apply(a,args)).catch(function(e){if(LV.err)LV.err(e,"tabs "+name);return null;});}catch(e){return Promise.resolve(null);}}
X.able=function(){return ready;};
X.list=function(){return list.slice();};
X.active=function(){return active;};
function cur(){for(var i=0;i<list.length;i++)if(list[i].id===active)return list[i];return null;}
function byId(id){for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];return null;}
function frame(){return ready&&active!==0&&!!cur();}
X.framed=frame;
X.docked=function(){return document.body.classList.contains("cv-dock");};
function upsert(t){var o=byId(t.id);if(!o){o={id:t.id,url:"",title:"",loading:false,back:false,fwd:false,err:""};list.push(o);}
  ["url","title","loading","back","fwd","err","progress"].forEach(function(k){if(t[k]!==undefined)o[k]=t[k];});return o;}

/* ---------- the words ---------- */
function W(k){switch(k){
  case "tabs":return T("Tabs","Onglets","Onglè");
  case "clavis":return T("Clavis: your searches, your library and your rooms","Clavis : vos recherches, votre bibliothèque et vos salles","Clavis: rechèch ou yo, bibliyotèk ou ak sal ou yo");
  case "close":return T("Close this tab","Fermer cet onglet","Fèmen onglè sa a");
  case "newtab":return T("New search (Ctrl or ⌘ T)","Nouvelle recherche (Ctrl ou ⌘ T)","Nouvo rechèch (Ctrl oswa ⌘ T)");
  case "newwin":return T("New window (Ctrl or ⌘ N)","Nouvelle fenêtre (Ctrl ou ⌘ N)","Nouvo fenèt (Ctrl oswa ⌘ N)");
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
  case "offer":return T("This page opened in a new tab.","Cette page s’est ouverte dans un nouvel onglet.","Paj sa a louvri nan yon nouvo onglè.");
  case "offerWin":return T("Open it in a new window instead","L’ouvrir plutôt dans une nouvelle fenêtre","Louvri l nan yon nouvo fenèt pito");
  case "offerKeep":return T("Keep it here","La garder ici","Kenbe l isit la");
  case "offerNever":return T("Don’t ask again","Ne plus demander","Pa mande ankò");
  case "failed":return T("This page could not be reached.","Cette page est injoignable.","Paj sa a pa ka jwenn.");
  case "resting":return T("The page rests under Clavis’s panel; it comes back when the panel closes.","La page attend sous le panneau de Clavis ; elle revient quand il se ferme.","Paj la ap tann anba panno Clavis la; l ap tounen lè panno a fèmen.");
  case "reopen":return T("Reopen the tab you closed (Ctrl or ⌘ Shift T)","Rouvrir l’onglet fermé (Ctrl ou ⌘ Maj T)","Relouvri onglè ou te fèmen an (Ctrl oswa ⌘ Shift T)");
  case "newtabTitle":return T("New tab","Nouvel onglet","Nouvo onglè");}
  return k;}

/* ---------- a host's monogram: no picture is fetched from the site for it ---------- */
var INKS=["#6f4b8b","#4f5d95","#8a5a7d","#5d6f8f","#7d6a9e","#93647a","#566f7a","#7a5c96"];
/* the site's own name: wikipedia for en.wikipedia.org, bbc for bbc.co.uk */
function siteName(host){var p=String(host||"").replace(/^www\d*\./,"").split(".");if(p.length<2)return p[0]||"";p.pop();
  if(p.length>=2&&/^(co|ac|gov|org|com|edu|net|or|ne|go)$/.test(p[p.length-1]))p.pop();return p[p.length-1]||"";}
function mono(t){var host=siteName(LV.host(t.url||"")),c=(host[0]||"·").toUpperCase(),s=0;for(var i=0;i<host.length;i++)s=(s*31+host.charCodeAt(i))>>>0;
  return h("span.tab-ic",{"aria-hidden":"true",style:{background:INKS[s%INKS.length]},text:c});}
function label(t){return (t.title||"").trim()||LV.host(t.url||"")||W("newtabTitle");}
/* Clavis's own tab wears its seal: the page's own icon (no button inside a button) */
function seal(){var l=document.getElementById("lv-icon");return l&&l.href?h("img.tab-seal",{src:l.href,alt:"","aria-hidden":"true"}):h("span.tab-ic.tab-cv",{"aria-hidden":"true",text:"C"});}

/* ---------- the strip ---------- */
function ensure(){if(!strip||!strip.isConnected){strip=h("nav#tabstrip",{role:"tablist","aria-label":W("tabs"),"aria-orientation":"horizontal"});
    var bar=document.getElementById("bar");if(bar&&bar.parentNode)bar.parentNode.insertBefore(strip,bar);else document.body.insertBefore(strip,document.body.firstChild);
    strip.addEventListener("keydown",stripKeys);}
  if(!hole||!hole.isConnected){hole=h("div#tab-hole",{"aria-hidden":"true"},[snap=h("img#tab-snap",{alt:""}),msg=h("div#tab-msg")]);document.body.appendChild(hole);
    try{new ResizeObserver(function(){layout();}).observe(hole);}catch(e){}}}
function tabKey(t,i){var on=t.id===active,wrap=h("div.ctab"+(t.id===0?".tab-clavis":"")+(on?".on":"")+(t.loading?".loading":"")+(t.err?".err":""),{role:"presentation","data-id":String(t.id)});
  var main=h("button.tab-main",{type:"button",role:"tab",id:"ctab-"+t.id,"aria-selected":on?"true":"false",tabIndex:on?0:-1,
    title:t.id===0?W("clavis"):label(t)+(t.url?" — "+t.url:"")},
    t.id===0?[seal(),h("span.tab-t",{text:"Clavis"})]:[t.loading?h("span.tab-ic.tab-spin",{"aria-hidden":"true"}):mono(t),h("span.tab-t",{text:label(t)})]);
  main.addEventListener("click",function(){X.show(t.id);});
  wrap.appendChild(main);
  if(t.id!==0){var x=h("button.tab-x",{type:"button","aria-label":W("close")+": "+label(t),title:W("close"),text:"×",tabIndex:-1});
    x.addEventListener("click",function(e){e.stopPropagation();X.close(t.id);});wrap.appendChild(x);
    wrap.addEventListener("auxclick",function(e){if(e.button===1){e.preventDefault();X.close(t.id);}});}
  return wrap;}
/* the chosen tab is cut from the bar's own cloth, whichever tint Display gives it */
function face(){var bar=document.getElementById("bar");if(strip&&bar)try{strip.style.setProperty("--bar-face",getComputedStyle(bar).backgroundColor);}catch(e){}}
function render(){if(!ready)return;ensure();LV.clear(strip);strip.setAttribute("aria-label",W("tabs"));face();
  strip.appendChild(tabKey({id:0},0));list.forEach(function(t,i){strip.appendChild(tabKey(t,i+1));});
  var plus=h("button.tab-new",{type:"button","aria-label":W("newtab"),title:W("newtab"),text:"+"});plus.addEventListener("click",function(){X.newTab();});strip.appendChild(plus);
  strip.appendChild(h("span.tab-fill",{"aria-hidden":"true"}));
  if(shut.length){var re=h("button.tab-tool",{type:"button","aria-label":W("reopen"),title:W("reopen"),text:"↺"});re.addEventListener("click",function(){X.reopen();});strip.appendChild(re);}
  var win=h("button.tab-tool.tab-win",{type:"button","aria-label":W("newwin"),title:W("newwin"),text:"⧉"});win.addEventListener("click",function(){X.window("");});strip.appendChild(win);
  var on=strip.querySelector(".ctab.on");if(on&&on.scrollIntoView)try{on.scrollIntoView({block:"nearest",inline:"nearest"});}catch(e){}
  mode();}
/* the arrow keys walk the tabs, Enter or the space bar opens one, Delete closes it */
function stripKeys(e){var keys=[].slice.call(strip.querySelectorAll(".tab-main")),i=keys.indexOf(document.activeElement);if(i<0)return;
  if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();var j=(i+(e.key==="ArrowRight"?1:-1)+keys.length)%keys.length;keys[j].focus();}
  else if(e.key==="Home"){e.preventDefault();keys[0].focus();}else if(e.key==="End"){e.preventDefault();keys[keys.length-1].focus();}
  else if(e.key==="Delete"||e.key==="Backspace"){var id=+keys[i].parentNode.getAttribute("data-id");if(id){e.preventDefault();X.close(id);}}}

/* ---------- the frame: Clavis's page, or a page's tab ---------- */
function mode(){var f=frame(),b=document.body;b.classList.toggle("cv-frame",f);document.documentElement.classList.toggle("cv-tabs",ready);
  var pinned=!!document.querySelector("#sticky-pins .sticky-note");b.classList.toggle("cv-dock",f&&pinned&&LV.S.tabDock!=="shut");
  siteRow();if(f)watch();else{unwatch();if(lowered)setLowered(false);}
  layout();}
/* the page's row in the bar: made once, then brought up to date in place, so an address being typed is never swept away */
var R={};
function siteRow(){var bar=document.getElementById("bar");if(!bar)return;
  if(!row||!row.isConnected){row=h("div.cv-site",{role:"group","aria-label":T("This page","Cette page","Paj sa a")});
    var brand=bar.querySelector(".brandrow")||bar.querySelector(".brand");if(brand&&brand.nextSibling)bar.insertBefore(row,brand.nextSibling);else bar.appendChild(row);
    var k=function(txt,lab,fn,cls){return UI.key(txt,fn,"small cv-sk "+(cls||""),{"aria-label":lab,title:lab});};
    R.back=k("‹",W("back"),function(){X.go("back");},"cv-back");R.fwd=k("›",W("fwd"),function(){X.go("forward");},"cv-fwd");
    R.reload=k("↻",W("reload"),function(){X.go(R.reload.getAttribute("data-stop")?"stop":"reload");},"cv-reload");
    R.wrap=h("div.cv-addrwrap");R.insecure=h("span.cv-insecure",{text:W("insecure"),title:W("insecureTip")});
    addr=R.addr=h("input.cv-addr",{type:"text",spellcheck:"false",autocomplete:"off","aria-label":W("addr"),title:W("addr")});
    addr.addEventListener("focus",function(){try{addr.select();}catch(e){}});
    addr.addEventListener("keydown",function(e){e.stopPropagation();if(e.key==="Enter"){e.preventDefault();X.address(addr.value);}else if(e.key==="Escape"){e.preventDefault();addr.value=(cur()||{}).url||"";addr.blur();}});
    addr.addEventListener("blur",function(){var t=cur();if(t)addr.value=t.url||"";});
    R.prog=h("span.cv-prog",{"aria-hidden":"true"});R.wrap.appendChild(R.insecure);R.wrap.appendChild(addr);R.wrap.appendChild(R.prog);
    R.copy=k(T("Copy link","Copier le lien","Kopye lyen an"),W("copy"),function(){X.copy();},"cv-copy");
    R.out=k(T("Browser ↗","Navigateur ↗","Navigatè ↗"),W("out"),function(){var t=cur();if(t&&t.url)call("open_url",t.url);},"cv-out");
    R.dock=k(T("Notes","Notes","Nòt"),W("dockTip"),function(){LV.S.tabDock=LV.S.tabDock==="shut"?"open":"shut";LV.save();mode();},"cv-dockkey");
    [R.back,R.fwd,R.reload,R.wrap,R.copy,R.out,R.dock].forEach(function(e){row.appendChild(e);});}
  var t=cur();if(!frame()||!t)return;
  var dis=function(b,off){b.disabled=!!off;if(off)b.setAttribute("aria-disabled","true");else b.removeAttribute("aria-disabled");};
  dis(R.back,!t.back);dis(R.fwd,!t.fwd);
  if(t.loading){R.reload.textContent="×";R.reload.setAttribute("data-stop","1");R.reload.setAttribute("aria-label",W("stop"));R.reload.title=W("stop");}
  else{R.reload.textContent="↻";R.reload.removeAttribute("data-stop");R.reload.setAttribute("aria-label",W("reload"));R.reload.title=W("reload");}
  R.insecure.hidden=!/^http:\/\//i.test(t.url||"");
  if(document.activeElement!==addr)addr.value=t.url||"";
  var p=t.loading&&t.progress>0&&t.progress<1?Math.round(t.progress*100):0;R.prog.style.width=p+"%";R.prog.hidden=!p;
  var n=document.querySelectorAll("#sticky-pins .sticky-note").length;R.dock.hidden=!n;R.dock.textContent=T("Notes","Notes","Nòt")+" · "+n;
  R.dock.setAttribute("aria-pressed",LV.S.tabDock==="shut"?"false":"true");R.dock.setAttribute("aria-label",W("dock")+" ("+n+")");}

/* ---------- the hole: where the app lays the page's own web view ---------- */
var lay=0,lastSent="";
function layout(){if(lay)return;lay=requestAnimationFrame(function(){lay=0;if(!ready||!hole)return;
  var bar=document.getElementById("bar"),top=bar?Math.round(bar.getBoundingClientRect().bottom):STRIP_H+56;
  /* the offer's own place, not where its arrival's motion has it this instant */
  if(offer&&offer.isConnected)top=Math.round((parseFloat(offer.style.top)||top)+offer.offsetHeight);
  var right=SIDE_W+(document.body.classList.contains("cv-dock")?DOCK_W:0);
  hole.style.top=top+"px";hole.style.right=right+"px";document.documentElement.style.setProperty("--hole-top",top+"px");
  if(!frame()){lastSent="";return;}
  var r=hole.getBoundingClientRect(),rect={x:Math.round(r.left),y:Math.round(r.top),w:Math.max(0,Math.round(r.width)),h:Math.max(0,Math.round(r.height)),dpr:window.devicePixelRatio||1};
  var key=JSON.stringify(rect);if(key===lastSent)return;lastSent=key;call("tabs_layout",rect);});}
X.layout=layout;
window.addEventListener("resize",layout);

/* ---------- Clavis over the page: a still picture of it while a sheet, a menu or a panel is open ---------- */
var ALLOW={"cv-boot":1,"bar":1,"main":1,"fabs":1,"sticky-pins":1,"cv-tip":1,"tabstrip":1,"tab-hole":1,"tab-offer":1};
function over(){if(!hole)return false;var hr=hole.getBoundingClientRect();if(hr.width<4||hr.height<4)return false;
  var kids=document.body.children;
  for(var i=0;i<kids.length;i++){var e=kids[i],tg=e.tagName;
    if(tg==="SCRIPT"||tg==="STYLE"||tg==="NOSCRIPT"||tg==="LINK"||tg==="TEMPLATE"||ALLOW[e.id]||(e.classList&&e.classList.contains("skip")))continue;
    if(hits(e,hr))return true;}
  var inner=document.querySelectorAll("#bar .dd-list,#bar [role=menu],#bar [role=listbox],#fabs .fab-panel,#fabs [role=dialog],#sticky-pins .sticky-card-menu-back");
  for(var j=0;j<inner.length;j++)if(hits(inner[j],hr))return true;
  return false;}
/* a sheet or a veil that is still fading in counts already; a part at rest and clear (the toast between its words) does not */
function hits(e,hr){try{if(!e.getClientRects().length)return false;var s=getComputedStyle(e);if(s.display==="none"||s.visibility==="hidden")return false;
  if(parseFloat(s.opacity)<0.05&&!(e.getAnimations&&e.getAnimations().length))return false;
  var r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.right>hr.left+2&&r.left<hr.right-2&&r.bottom>hr.top+2&&r.top<hr.bottom-2;}catch(x){return false;}}
var mo=null,pend=0,later=0,tick=0;
function check(){if(!pend)pend=requestAnimationFrame(function(){pend=0;if(frame())setLowered(over());});
  /* and again once a fade has run its course, since a fade changes nothing a watcher sees */
  clearTimeout(later);later=setTimeout(function(){if(frame())setLowered(over());later=setTimeout(function(){if(frame())setLowered(over());},450);},260);}
function watch(){if(mo)return;mo=new MutationObserver(check);mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style","hidden","open","aria-hidden"]});check();
  tick=setInterval(function(){if(lowered&&frame())setLowered(over());},700);}
function unwatch(){if(mo){mo.disconnect();mo=null;}clearInterval(tick);clearTimeout(later);}
function setLowered(on){if(on===lowered)return;lowered=on;if(!hole)return;
  if(on){hole.classList.add("lowered");msg.textContent="";var t=cur();if(t){msg.appendChild(h("b",{text:label(t)}));msg.appendChild(h("span",{text:W("resting")}));}call("tabs_lower",true);}
  else{call("tabs_lower",false).then(function(){setTimeout(function(){if(!lowered){hole.classList.remove("lowered");snap.removeAttribute("src");}},80);});}}
X.lowered=function(){return lowered;};

/* ---------- what the page asks ---------- */
X.open=function(url,o){o=o||{};url=LV.safeUrl(url);if(!url||!ready)return Promise.resolve(null);
  return call("tabs_open",url,o.active!==false).then(function(id){if(!id)return null;upsert({id:id,url:url,loading:true});
    if(o.active!==false)active=id;render();if(o.offer&&LV.S.tabOffer!==false)showOffer(id,url);return id;});};
X.show=function(id){id=+id||0;if(id&&!byId(id))return;if(id===active&&ready){if(!id)focusSearch(false);return;}hideOffer(true);active=id;render();call("tabs_show",id);
  if(!id)setTimeout(function(){var q=document.getElementById("q");if(q&&document.activeElement===document.body)q.focus({preventScroll:true});},0);};
X.close=function(id){var t=byId(id);if(!t)return;var i=list.indexOf(t);list.splice(i,1);shut.push({url:t.url,title:t.title});if(shut.length>20)shut.shift();
  if(offer&&+offer.getAttribute("data-id")===id)hideOffer(true);
  if(active===id){var next=list[i]||list[i-1];active=next?next.id:0;call("tabs_close",id,active);}else call("tabs_close",id,active);render();};
X.reopen=function(){var s=shut.pop();if(s&&s.url)X.open(s.url);else render();};
X.go=function(what){var t=cur();if(!t)return;if(what==="reload"||what==="stop"||what==="back"||what==="forward")call("tabs_go",t.id,what);};
X.address=function(v){v=String(v||"").trim();if(!v)return;var t=cur(),a=UI.asAddress?UI.asAddress(v):"";
  if(a&&t){upsert({id:t.id,url:a,loading:true,err:""});call("tabs_load",t.id,a);render();if(addr)addr.blur();return;}
  X.show(0);LV.go("search",{q:v,m:LV.S.mode||"everyday"});};
X.copy=function(){var t=cur();if(!t||!t.url)return;call("write_clipboard",t.url).then(function(ok){LV.toast(ok===false?T("The link could not be copied.","Le lien n’a pas pu être copié.","Lyen an pa t ka kopye."):W("copied"));});};
X.newTab=function(){X.show(0);LV.go("home");setTimeout(function(){focusSearch(true);},60);};
X.window=function(url){hideOffer(true);return call("tabs_window",url?LV.safeUrl(url)||"":"");};
X.cycle=function(d){var ids=[0].concat(list.map(function(t){return t.id;})),i=ids.indexOf(active);X.show(ids[(i+d+ids.length)%ids.length]);};
X.nth=function(n){var ids=[0].concat(list.map(function(t){return t.id;}));X.show(n>=9?ids[ids.length-1]:ids[Math.min(n-1,ids.length-1)]);};
function focusSearch(select){var q=document.getElementById("q");if(q){q.focus();if(select)try{q.select();}catch(e){}}}

/* ---------- the offer: this tab, or a window of its own ---------- */
var offerWait=0;
function showOffer(id,url){hideOffer(true);
  offer=h("div#tab-offer",{role:"alertdialog","aria-label":W("offer"),"data-id":String(id)},[h("span.to-t",{text:W("offer")})]);
  var go=UI.key(W("offerWin"),function(){hideOffer(true);X.close(id);X.window(url);},"small gold",{id:"tab-offer-win"});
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

/* ---------- what the app tells ---------- */
X.native=function(ev){if(!ev||typeof ev!=="object")return;
  switch(ev.t){
    case "tab":upsert(ev);if(ev.id===active){mode();}renderSoon();break;
    case "new":upsert(ev);if(ev.active)active=ev.id;render();break;
    case "close":var t=byId(ev.id);if(t){list.splice(list.indexOf(t),1);shut.push({url:t.url,title:t.title});if(active===ev.id)active=ev.active||0;render();}break;
    case "show":if(ev.id===0||byId(ev.id)){active=ev.id;render();}break;
    case "snap":if(lowered&&snap&&ev.id===active&&typeof ev.src==="string"&&/^data:image\/(jpeg|png);base64,/.test(ev.src))snap.src=ev.src;break;
    case "key":keyCmd(ev.cmd);break;
    case "state":sync(ev);break;}};
var rs=0;function renderSoon(){if(rs)return;rs=setTimeout(function(){rs=0;render();},60);}
function sync(s){list=[];(s.tabs||[]).forEach(function(t){upsert(t);});active=byId(s.active)?s.active:0;render();}

/* ---------- the keys, as a browser's ---------- */
function keyCmd(c){switch(c){
  case "newtab":X.newTab();break;case "close":if(active)X.close(active);break;case "next":X.cycle(1);break;case "prev":X.cycle(-1);break;
  case "reopen":X.reopen();break;case "newwin":X.window("");break;case "reload":if(active)X.go("reload");break;
  case "back":if(active)X.go("back");else history.back();break;case "forward":if(active)X.go("forward");else history.forward();break;
  case "addr":if(active&&addr){addr.focus();try{addr.select();}catch(e){}}else focusSearch(true);break;
  default:var m=/^nth([1-9])$/.exec(c||"");if(m)X.nth(+m[1]);}}
X.key=keyCmd;
document.addEventListener("keydown",function(e){if(!ready)return;var mod=e.metaKey||e.ctrlKey,k=(e.key||"").toLowerCase(),c="";
  if(e.ctrlKey&&k==="tab")c=e.shiftKey?"prev":"next";
  else if(mod&&!e.altKey){if(k==="t")c=e.shiftKey?"reopen":"newtab";else if(k==="w"&&active)c="close";else if(k==="n")c="newwin";else if(k==="l")c="addr";
    else if(k==="r"||k==="f5")c=active?"reload":"noop";else if(k==="["&&active)c="back";else if(k==="]"&&active)c="forward";else if(/^[1-9]$/.test(k))c="nth"+k;}
  else if(e.altKey&&active&&(k==="arrowleft"||k==="arrowright"))c=k==="arrowleft"?"back":"forward";
  else if(k==="f5"&&active)c="reload";
  if(!c)return;e.preventDefault();e.stopPropagation();if(c!=="noop")keyCmd(c);},true);

/* ---------- start: the app says whether it has tabs, and what it already holds ---------- */
function hello(){if(ready)return;var a=api();if(!a||typeof a.tabs_hello!=="function")return;
  call("tabs_hello").then(function(s){if(!s||!s.ok||ready)return;ready=true;X.platform=s.platform||"";X.win=s.win||1;X.title0=document.title;sync(s);
    if(s.open)X.open(s.open,{offer:false});});}
window.addEventListener("pywebviewready",hello);
if(document.readyState==="complete")setTimeout(hello,0);else window.addEventListener("load",function(){setTimeout(hello,0);});
/* the bar is drawn afresh at each change of language or settings: the page's row goes back into it */
var bar0=UI.bar;UI.bar=function(){var r=bar0.apply(this,arguments);row=null;if(ready){siteRow();layout();}return r;};
/* a pinned note added, folded or removed changes the column beside the page */
LV.on("settings",function(k){if(ready&&(k==="tabDock"||k==="lang"||k==="dress"))mode();});
try{new MutationObserver(function(){if(ready)setTimeout(face,40);}).observe(document.documentElement,{attributes:true,attributeFilter:["data-dress","data-tint-day","data-tint-night"]});}catch(e){}
var pinsSeen=0;setInterval(function(){if(!ready||!frame())return;if(!row||!row.isConnected){row=null;siteRow();layout();}
  var n=document.querySelectorAll("#sticky-pins .sticky-note").length;if(n!==pinsSeen){pinsSeen=n;mode();}},700);
/* the page leaves (a reload, the sign-in's lock): the app shows Clavis alone until it is back */
window.addEventListener("pagehide",function(){if(ready&&active)call("tabs_show",0);});
})();
