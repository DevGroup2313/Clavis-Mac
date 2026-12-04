/* CLAVIS · THE BROWSER'S OWN PAGES (build 148): the New tab, the sites' logos kept, and Clear browsing data
   Her words (29 November 2026): "I also hate how everytime I click to open a new tab on the browser it opens back the search engine home
   page display, they should be kept separate and the browser should have its own new tab page"; "Clavis' browser does not show the apps
   logo ... show the apps logos on the tabs next to the website's name"; "I also want to be able to see my browser history and clear my
   cookies and caches. Not to mention that I want top notch security and encryption."
   - The New tab: Clavis's seal and the day, one box (an address opens the page in this same tab; words are searched in Clavis's own tab),
     the sites she visits most with their own logos (each can be put away), the pages visited lately, the tabs closed, and the tabs open
     last time. It is drawn by Clavis itself, so nothing on it is ever sent anywhere.
   - The sites' logos: each tab's logo (src/tabs.js) is kept small (32 pixels) for the strip, the New tab and the History, in Clavis's own
     keep: sealed with the library when Clavis is signed in, like the History itself.
   - Clear browsing data: the History (searches and pages) for the last hour, today, the last seven days or everything; the sites'
     cookies and data (she is signed out of them); the pictures and files the sites left in the cache. Clavis's own library, notes and
     settings are never touched: the app clears only what the sites keep (platforms/desktop/app.py, tabs_clear). */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,UI=LV.ui,X=LV.tabs;if(!X)return;

/* ---------- the sites' logos, kept small and sealed, by day and by night (build 150) ----------
   Her words (29 November 2026): "show the dark mode look of the apps logos on Night mode". A site's own night logo comes first (the app
   finds it: platforms/desktop/app.py, fetch_icon). A logo with none is read here, drawn at 32 pixels: a dark logo on a clear ground
   would vanish on the strip by night, so its night look has its lightness turned over, its colours kept (black turns white, navy a
   light blue), and a grey logo on a white plate likewise; a colourful logo is the site's own and stays as it is. By day, a white logo
   on a clear ground takes the turned look, so it never vanishes on the Ivory either. */
var FAV=null,favDirty=false,MAXFAV=300;
function loadFav(){if(FAV)return Promise.resolve(FAV);return (LV.db?LV.db.get("meta","favicons"):Promise.resolve(null)).then(function(r){FAV=(r&&r.map&&typeof r.map==="object")?r.map:{};return FAV;}).catch(function(){FAV={};return FAV;});}
var saveFav=LV.debounce(function(){if(!favDirty||!FAV||LV.privateSession||!LV.db)return;favDirty=false;
  var keys=Object.keys(FAV);if(keys.length>MAXFAV){keys.sort(function(a,b){return (FAV[a].at||0)-(FAV[b].at||0);}).slice(0,keys.length-MAXFAV).forEach(function(k){delete FAV[k];});}
  LV.db.put("meta",{id:"favicons",at:Date.now(),map:FAV}).catch(function(){});},1200);
X.storedIcon=function(host){var o=FAV&&FAV[host];if(!o)return "";return (LV.night()&&o.dark)?o.dark:(o.src||"");};
X.storedPair=function(host){var o=FAV&&FAV[host];return o?{src:o.src||"",dark:o.dark||""}:null;};   /* build 152: both looks, for a tab that follows its page */
/* how light the strip is by day (Ivory) and by night, as the eye reads light (WCAG's relative luminance) */
var DAY_G=0.86,NIGHT_G=0.03;
function lumOf(r,g,b){function c(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);}return 0.2126*c(r)+0.7152*c(g)+0.0722*c(b);}
function contrast(a,b){return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);}
/* a logo drawn again at 32 pixels: small to keep, never the site's own file as it came; and its pixels, to read */
function raster(src){return new Promise(function(res){if(!src)return res(null);var img=new Image();img.onload=function(){try{var c=document.createElement("canvas");c.width=c.height=32;var g=c.getContext("2d");
      var w=img.naturalWidth||32,hh=img.naturalHeight||32,k=Math.min(32/w,32/hh),dw=Math.max(1,Math.round(w*k)),dh=Math.max(1,Math.round(hh*k));
      g.imageSmoothingQuality="high";g.drawImage(img,(32-dw)/2,(32-dh)/2,dw,dh);var out=c.toDataURL("image/png"),px=null;try{px=g.getImageData(0,0,32,32);}catch(e){px=null;}
      res({url:out.length<9000?out:"",px:px});}catch(e){res({url:src.length<6000?src:"",px:null});}};
    img.onerror=function(){res(null);};img.src=src;});}
/* what a logo is: how much of it is clear, how light its ink, how coloured, and whether it stands on a white plate */
function readLogo(px){var d=px.data,n=0,clear=0,ink=0,wsum=0,sat=0,rim=0,rimWhite=0;
  for(var y=0;y<32;y++)for(var x=0;x<32;x++){var i=(y*32+x)*4,a=d[i+3]/255,L=lumOf(d[i],d[i+1],d[i+2]);n++;
    if(a<0.2)clear++;else{var mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);ink+=L*a;wsum+=a;sat+=(mx?(mx-mn)/mx:0)*a;}
    if(x===0||y===0||x===31||y===31){rim++;if(a>0.9&&L>0.8)rimWhite++;}}
  return {clear:clear/n,ink:wsum?ink/wsum:0,sat:wsum?sat/wsum:0,plate:rim?rimWhite/rim:0};}
function vanishesByNight(r){return (r.clear>=0.12&&contrast(r.ink,NIGHT_G)<2.4)||(r.clear<0.12&&r.plate>=0.85&&r.sat<0.2);}
function vanishesByDay(r){return r.clear>=0.12&&contrast(r.ink,DAY_G)<1.7;}
/* build 155, her words (29 November 2026): "It also distorts other apps logos and does not show their Day and Night mode looks." A logo
   is never turned or recoloured any more (build 150 turned the lightness of a logo it judged would vanish, which made her apps' seals
   their own negatives): a site's logos are kept as the site made them, its night logo only where the site gives one or shows one, and a
   logo that would vanish on the strip stands on a small plate instead (X.toneOf, src/tabs.js plateFor) */
function pairOf(src,dark){return Promise.all([raster(src),dark?raster(dark):Promise.resolve(null)]).then(function(r){var a=r[0],b=r[1];if(!a||!a.url)return null;
  var nite=b&&b.url?b.url:"";return {l:a.url,d:nite&&nite!==a.url?nite:""};});}
/* whether a logo would vanish on the strip: "dark" (by night), "light" (by day), or "" (it shows on both); read once, then kept */
var TONE={},TONES=0;
X.toneOf=function(src,host){if(!src)return "";var k=TONE[src];if(k!==undefined)return k===1?"":k;if(TONES>600){TONE={};TONES=0;}TONE[src]=1;TONES++;
  raster(src).then(function(r){var t="";if(r&&r.px){var lk=readLogo(r.px);t=vanishesByNight(lk)?"dark":vanishesByDay(lk)?"light":"";}TONE[src]=t;if(t&&X.swapFaces)X.swapFaces(host||undefined);})
    .catch(function(){TONE[src]="";});return "";};
X.pairOf=pairOf;
LV.on("tabicon",function(e){if(!e||!e.host||!e.src)return;var host=e.host;loadFav().then(function(){return pairOf(e.src,e.dark||"");}).then(function(p){if(!p)return;
  if(X.setPair)X.setPair(host,p);var o=FAV[host];if(o&&o.v===3&&o.src===p.l&&(o.dark||"")===p.d){o.at=Date.now();return;}
  FAV[host]={src:p.l,dark:p.d,at:Date.now(),v:3};favDirty=true;saveFav();}).catch(function(){});});
/* the logos kept before build 155 are kept as their sites made them: a night look made by turning (builds 150 to 154) is let go, and the
   site's own comes back the next time its page is open; each is seen to once, quietly, one after another */
function upgradeFav(){var keys=Object.keys(FAV||{}).filter(function(k){return FAV[k]&&FAV[k].src&&FAV[k].v!==3;});if(!keys.length)return;var i=0;
  (function next(){if(i>=keys.length){if(X.swapFaces)X.swapFaces();return;}var k=keys[i++],o=FAV[k];
    if(o.v===2){FAV[k]={src:o.src,dark:"",at:o.at||Date.now(),v:3};favDirty=true;saveFav();setTimeout(next,1);return;}
    pairOf(o.src,"").then(function(p){if(p&&FAV[k]===o){FAV[k]={src:p.l,dark:p.d,at:o.at||Date.now(),v:3};favDirty=true;saveFav();}}).catch(function(){}).then(function(){setTimeout(next,15);});})();}
LV.on("tabsready",function(){loadFav().then(function(){if(X.isNew&&X.isNew()&&X.drawNew)X.drawNew();setTimeout(upgradeFav,1500);});});

/* ---------- build 148: her favourites, kept sealed with the library (the star in the address, the favourites bar, the start page) ---------- */
var FV=null,fvT=0;
function loadFavs(){if(FV)return Promise.resolve(FV);return (LV.db?LV.db.get("meta","favourites"):Promise.resolve(null)).then(function(r){FV=(r&&Array.isArray(r.list))?r.list:[];return FV;}).catch(function(){FV=[];return FV;});}
function saveFavs(){clearTimeout(fvT);fvT=setTimeout(function(){if(!FV||!LV.db)return;LV.db.put("meta",{id:"favourites",at:Date.now(),list:FV}).catch(function(){});},300);}
function norm(u){return String(u||"").replace(/#.*$/,"").replace(/\/$/,"");}
X.favs={list:function(){return (FV||[]).slice();},has:function(u){var n=norm(u);return (FV||[]).some(function(f){return norm(f.url)===n;});},
  add:function(u,t){u=LV.safeUrl(u);if(!u||!FV||X.favs.has(u))return;FV.push({url:u,title:String(t||LV.host(u)).slice(0,140),at:Date.now()});saveFavs();LV.emit("favourites");},
  remove:function(u){var n=norm(u);FV=(FV||[]).filter(function(f){return norm(f.url)!==n;});saveFavs();LV.emit("favourites");},
  toggle:function(u,t){if(X.favs.has(u)){X.favs.remove(u);LV.toast(T("Removed from your favourites.","Retiré de vos favoris.","Retire nan favori ou yo."));}
    else{X.favs.add(u,t);LV.toast(T("Added to your favourites.","Ajouté à vos favoris.","Mete nan favori ou yo."));}},
  move:function(from,to){if(!FV||from===to||from<0||to<0||from>=FV.length||to>=FV.length)return;var f=FV.splice(from,1)[0];FV.splice(to,0,f);saveFavs();LV.emit("favourites");}};
LV.on("tabsready",function(){loadFavs().then(function(){if(X.favBar)X.favBar();if(X.isNew&&X.isNew())X.drawNew();});});
LV.on("favourites",function(){if(X.favBar)X.favBar();if(X.isNew&&X.isNew())X.drawNew();});

/* ---------- build 148: what the privacy summary can truly say: the tracking marks Clavis cut from the addresses it opened, counted day by day ---------- */
var PV=null,pvT=0;
function loadPriv(){if(PV)return Promise.resolve(PV);return (LV.db?LV.db.get("meta","privacy"):Promise.resolve(null)).then(function(r){PV=(r&&r.days&&typeof r.days==="object")?r.days:{};return PV;}).catch(function(){PV={};return PV;});}
function day(t){var d=new Date(t||Date.now());return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}
if(LV.cleanUrl){var c0=LV.cleanUrl;LV.cleanUrl=function(u){var out=c0.apply(this,arguments);try{if(out&&u&&String(out)!==String(u).trim()&&!LV.privateSession){var k=day();
  loadPriv().then(function(){PV[k]=(PV[k]||0)+1;var ks=Object.keys(PV);if(ks.length>40)ks.slice(0,ks.length-40).forEach(function(x){delete PV[x];});clearTimeout(pvT);
    pvT=setTimeout(function(){if(LV.db)LV.db.put("meta",{id:"privacy",days:PV}).catch(function(){});},800);});}}catch(e){}return out;};}
function cut30(){var n=0,since=Date.now()-30*864e5;Object.keys(PV||{}).forEach(function(k){var p=k.split("-");if(new Date(+p[0],+p[1]-1,+p[2]).getTime()>=since-864e5)n+=PV[k]||0;});return n;}

/* ---------- the New tab: the start page (her words: "Why is the text box to type the website in the middle of the screen? Other browsers
   don't look like that"). The address stays in Clavis's bar, ready; the page holds what a browser's start page holds, in Clavis's own way:
   her favourites, the sites she visits most, the reading list, a privacy summary that says only what is true, and the tabs closed.
   Customise chooses what it shows, and whether the favourites bar stands under the address. ---------- */
var view=null,drawT=0,editing=false;
function W(k){switch(k){
  case "start":return T("Start page","Page de démarrage","Paj kòmansman");
  case "favs":return T("Favourites","Favoris","Favori");
  case "noFavs":return T("Press ☆ in the address of any page to keep it here.","Appuyez sur ☆ dans l’adresse d’une page pour la garder ici.","Peze ☆ nan adrès nenpòt paj pou kenbe l isit la.");
  case "edit":return T("Edit","Modifier","Modifye");
  case "done":return T("Done","Terminé","Fini");
  case "freq":return T("Frequently visited","Visités souvent","Vizite souvan");
  case "noFreq":return T("The sites you visit most will gather here, each with its own logo.","Les sites que vous visitez le plus se réuniront ici, chacun avec son logo.","Sit ou vizite plis yo ap rasanble isit la, chak ak pwòp logo li.");
  case "hide":return T("Put this site away","Retirer ce site","Retire sit sa a");
  case "read":return T("Reading list","Liste de lecture","Lis lekti");
  case "noRead":return T("Share ⇪, then Add to the reading list, keeps a page here to read later.","Partager ⇪, puis Ajouter à la liste de lecture, garde une page ici pour plus tard.","Pataje ⇪, epi Mete l nan lis lekti a, kenbe yon paj isit la pou pita.");
  case "priv":return T("Privacy","Confidentialité","Vi prive");
  case "closed":return T("Closed tabs","Onglets fermés","Onglè ki fèmen");
  case "noClosed":return T("No tab closed yet.","Aucun onglet fermé pour l’instant.","Pa gen onglè ki fèmen pou kounye a.");
  case "last":return T("From last time","De la dernière fois","Sot dènye fwa a");
  case "reopenAll":return T("Reopen them","Les rouvrir","Relouvri yo");
  case "all":return T("All the history","Tout l’historique","Tout istwa a");
  case "custom":return T("Customise","Personnaliser","Pèsonalize");
  case "homeTitle":return T("The browser’s Home","L’accueil du navigateur","Akèy navigatè a");}
  return k;}
function nameOf(host){var n=X.siteName(host)||host;return n.charAt(0).toUpperCase()+n.slice(1);}
/* a site's own name: the part its pages' titles share ("World news | The Guardian" and "Education | The Guardian": The Guardian); with one
   page alone, the part after its separator; else the name in its address (Wikipedia) */
var SEP=/\s+[|\-–—·:]\s+/;
function siteLabel(titles,host){titles=(titles||[]).map(function(t){return String(t||"").trim();}).filter(function(t){return t&&!/^[^\s]+\.[a-z]{2,}$/i.test(t);});
  var count={};titles.forEach(function(t){var seen={};t.split(SEP).forEach(function(p){p=p.trim();if(p.length<2||p.length>30||seen[p])return;seen[p]=1;count[p]=(count[p]||0)+1;});});
  var best="",n=0;Object.keys(count).forEach(function(k){if(count[k]>n){n=count[k];best=k;}});
  if(titles.length>1&&n>=2)return best;
  if(titles.length===1){var parts=titles[0].split(SEP);if(parts.length>1){var last=parts[parts.length-1].trim();if(last.length>=2&&last.length<=24)return last;}}
  return nameOf(host);}
/* build 175: a site's tile or a row of the History opens its page here: in the tab in use when it is one of the browser's own pages (the
   New tab, the Home), else in a new tab beside it; where the app has no tabs, as every link in Clavis opens. (It was called and never written,
   so a tile or a row opened nothing.) */
function openHere(u){u=LV.safeUrl(u);if(!u)return;
  if(X.able()){var id=X.active(),c=X.list().filter(function(t){return t.id===id;})[0];X.open(u,c&&c.internal?{replace:c.id}:{});return;}
  if(X.homeShut)X.homeShut(true);LV.hist.add({kind:"open",title:u,url:u});LV.openUrl(u);}
function tile(url,title,big,onRemove){var host=LV.host(url);var t=h("a.nt-tile"+(big?".big":""),{href:url,title:(Array.isArray(title)?host:(title||host))+" — "+url},[h("span.nt-plate",null,X.face({url:url,icon:X.iconOf(host)})),
    h("span.nt-name",{text:big?LV.trunc(title||nameOf(host),30):(Array.isArray(title)?siteLabel(title,host):siteLabel([title],host))})]);
  t.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();if(editing&&big)return;openHere(url);});
  var w=h("div.nt-tilewrap",null,[t]);
  if(onRemove){var x=h("button.nt-x",{type:"button","aria-label":W("hide")+": "+(title||host),title:W("hide"),text:"×"});x.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();onRemove();});w.appendChild(x);}
  return w;}
function row(e){var host=LV.host(e.url||"");var a=h("a.nt-row",{href:e.url,title:e.url},[h("span.nt-ico",null,X.face({url:e.url,icon:X.iconOf(host)})),
    h("span.nt-rt",null,[h("b",{text:LV.trunc(e.title||host||e.url,80)}),h("small",{text:host+(e.at?" · "+(UI.ago?UI.ago(e.at):""):"")})])]);
  a.addEventListener("click",function(ev){ev.preventDefault();ev.stopPropagation();openHere(e.url);});return a;}
function freq(all){var hid={},by={},since=Date.now()-90*864e5,favd={};(LV.S.ntHide||[]).forEach(function(x){hid[x]=1;});X.favs.list().forEach(function(f){favd[LV.host(f.url)]=1;});
  all.forEach(function(e){if((e.kind!=="page"&&e.kind!=="open")||!e.url||e.at<since)return;var host=LV.host(e.url);if(!host||hid[host]||favd[host])return;
    var o=by[host]||(by[host]={host:host,n:0,url:e.url,title:e.title,at:0,titles:[]});o.n++;if(o.titles.length<20&&e.title)o.titles.push(e.title);if(e.at>o.at){o.at=e.at;o.url=e.url;o.title=e.title;}});
  return Object.keys(by).map(function(k){return by[k];}).sort(function(a,b){return b.n-a.n||b.at-a.at;}).slice(0,12);}
function shows(k){var s=LV.S.ntShow||{};return s[k]!==false;}
X.drawNew=function(){if(drawT)return;drawT=requestAnimationFrame(function(){drawT=0;draw();});};
function section(k,title,extra){var s=h("section.nt-sec.nt-s-"+k,null,[h("div.nt-sh",null,[h("h2.nt-h2",{text:title}),extra||null])]);return s;}
function draw(){if(!X.isNew||!X.isNew())return;
  if(!view||!view.isConnected){view=h("section#cv-newtab",{"aria-label":W("start")});document.body.appendChild(view);}
  var y=view.scrollTop;LV.clear(view);var wrap=h("div.nt-wrap");view.appendChild(wrap);
  var home=!!(X.isHome&&X.isHome());view.classList.toggle("is-home",home);view.setAttribute("aria-label",home?W("homeTitle"):W("start"));if(home){drawHome(wrap,y);return;}
  var cust=h("button.nt-link.nt-custom",{type:"button",text:W("custom")});cust.addEventListener("click",function(){customise(cust);});
  wrap.appendChild(h("div.nt-head",null,[UI.seal?h("span.nt-seal",null,UI.seal("seal-mini")):null,h("div.nt-day",{text:LV.latinDate(new Date())}),h("span.nt-fill"),cust]));
  var favs=X.favs.list();
  if(shows("fav")){var ed=favs.length?h("button.nt-link",{type:"button",text:editing?W("done"):W("edit"),on:{click:function(){editing=!editing;draw();}}}):null;
    var fs=section("fav",W("favs"),ed),fg=h("div.nt-grid.big");fs.appendChild(fg);wrap.appendChild(fs);
    if(favs.length)favs.forEach(function(f){fg.appendChild(tile(f.url,f.title,true,editing?function(){X.favs.remove(f.url);}:null));});
    else fs.appendChild(h("p.nt-none",{text:W("noFavs")}));
    if(editing)fg.classList.add("editing");}
  var fqs=shows("freq")?section("freq",W("freq")):null,fqg=h("div.nt-grid");if(fqs){fqs.appendChild(fqg);wrap.appendChild(fqs);}
  var cols=h("div.nt-cols");wrap.appendChild(cols);
  if(shows("read")){var rs=section("read",W("read"));cols.appendChild(rs);var rl=(LV.later&&LV.later.list||[]).filter(function(l){return l.url;}).slice(0,6);
    if(rl.length)rl.forEach(function(l){var r=row({url:l.url,title:l.title,at:l.at}),x=h("button.nt-x.row",{type:"button","aria-label":T("Remove from the reading list","Retirer de la liste de lecture","Retire l nan lis lekti a"),text:"×"});
      x.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();LV.later.remove(l.id).then(draw);});rs.appendChild(h("div.nt-rowwrap",null,[r,x]));});
    else rs.appendChild(h("p.nt-none",{text:W("noRead")}));}
  if(shows("closed")){var cs=section("closed",W("closed"));cols.appendChild(cs);var shut=(X.closedList?X.closedList():[]).slice(-5).reverse();
    if(shut.length)shut.forEach(function(s){cs.appendChild(row(s));});else cs.appendChild(h("p.nt-none",{text:W("noClosed")}));
    var ls=X.lastSession,open={};X.list().forEach(function(t){open[t.url]=1;});var left=ls?ls.tabs.filter(function(t){return !t.pinned&&!open[t.url];}):[];
    if(left.length)cs.appendChild(h("div.nt-last",null,[h("span",{text:W("last")+": "+left.length+" "+(left.length===1?T("tab","onglet","onglè"):T("tabs","onglets","onglè"))}),UI.key(W("reopenAll"),function(){X.reopenLast();},"small")]));}
  var pv=shows("priv")?section("priv",W("priv")):null,pg=h("div.nt-pgrid");if(pv){pv.appendChild(pg);wrap.appendChild(pv);}
  wrap.appendChild(h("p.nt-foot",null,[h("button.nt-link",{type:"button",text:W("all"),on:{click:function(){X.show(0);LV.go("history");}}})," · ",
    h("button.nt-link",{type:"button",text:T("Clear browsing data…","Effacer les données de navigation…","Efase done navigasyon yo…"),on:{click:function(){X.clearSheet();}}})]));
  Promise.all([LV.hist?LV.hist.all():Promise.resolve([]),loadPriv()]).then(function(r){if(!view.isConnected)return;var all=r[0]||[];
    if(fqs){var f=freq(all);if(f.length)f.forEach(function(s){fqg.appendChild(tile(s.url,s.titles,false,function(){var hid=(LV.S.ntHide||[]).slice();if(hid.indexOf(s.host)<0)hid.push(s.host);LV.S.ntHide=hid.slice(-200);LV.save();draw();}));});
      else fqs.appendChild(h("p.nt-none",{text:W("noFreq")}));}
    if(pv){var since=Date.now()-30*864e5,sites={},pages=0;all.forEach(function(e){if(e.kind==="page"&&e.at>=since&&e.url){pages++;sites[LV.host(e.url)]=1;}});
      var signed=!!(window.__cvLock&&window.__cvLock.sealed&&window.__cvLock.sealed());
      var card=function(n,t,s){var c=h("div.nt-pc",{tabindex:"0",role:"button",title:T("Clear browsing data","Effacer les données de navigation","Efase done navigasyon yo")},[h("b",{text:String(n)}),h("span",{text:t}),s?h("small",{text:s}):null]);c.addEventListener("click",function(){if(X.clearSheet)X.clearSheet();});c.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();if(X.clearSheet)X.clearSheet();}});return c;};   /* build 159: each card presses */
      var plat=X.platform==="darwin"?T("WebKit’s protection: cookies from one site cannot follow you onto another.","La protection de WebKit : les cookies d’un site ne vous suivent pas sur un autre.","Pwoteksyon WebKit: bonbon yon sit pa ka swiv ou sou yon lòt."):T("Strict tracking prevention, as Edge has it, in every tab.","La prévention stricte du pistage, comme dans Edge, dans chaque onglet.","Prevansyon swivi strik, jan Edge genyen l, nan chak onglè.");
      pg.appendChild(card(cut30(),T("tracking marks cut from addresses Clavis opened","marques de pistage retirées des adresses ouvertes par Clavis","mak swivi yo retire nan adrès Clavis louvri"),T("Last 30 days","30 derniers jours","30 dènye jou yo")));
      pg.appendChild(card(Object.keys(sites).length,T("sites visited, kept only here","sites visités, gardés seulement ici","sit vizite, kenbe sèlman isit la"),pages+" "+(pages===1?T("page","page","paj"):T("pages","pages","paj"))));
      pg.appendChild(h("div.nt-pc.wide",null,[h("b.shield",{"aria-hidden":"true",html:'<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5.5c0 4.4-3 7.9-7 9.5-4-1.6-7-5.1-7-9.5V6z"/></svg>'}),
        h("span",{text:plat}),h("small",{text:signed?T("Your History and favourites are sealed with your library.","Votre historique et vos favoris sont scellés avec votre bibliothèque.","Istwa ak favori ou yo sele ak bibliyotèk ou."):T("Your History and favourites stay on this device.","Votre historique et vos favoris restent sur cet appareil.","Istwa ak favori ou yo rete sou aparèy sa a.")})]));}
    view.scrollTop=y;});}
/* ---------- build 160: the browser's own Home, apart from the New tab. Her words (29 November 2026): "give Clavis' web browser its own Home page
   instead of using the "New tab" page. I want both". The browser opens to it (the door, Home's Browse, the Web key, the ⌂ key in the bar); a New
   tab (+, Ctrl T) is still the start page above. It holds where to go from here, where she left off, her favourites and her reading list. ---------- */
/* ---------- build 164: the offer to make Clavis the device's browser ----------
   On the browser's Home in the app on a Mac or Windows, and on the search's Home in the tablet's app, until Clavis is the browser or she says
   not now. The device asks her itself: the Mac its own confirmation, Windows its Default apps, the tablet its own question (Android 10 and
   later) or its Default apps. */
function defWords(tab){return tab?{t:T("Make Clavis this tablet’s browser","Faire de Clavis le navigateur de cette tablette","Fè Clavis navigatè tablèt sa a"),
    s:T("Every link you open, from any app, will open here, in Clavis’s own browser.","Chaque lien que vous ouvrez, depuis n’importe quelle application, s’ouvrira ici, dans le navigateur de Clavis.","Chak lyen ou louvri, nan nenpòt aplikasyon, ap louvri isit la, nan navigatè Clavis la.")}
  :{t:T("Make Clavis this computer’s browser","Faire de Clavis le navigateur de cet ordinateur","Fè Clavis navigatè òdinatè sa a"),
    s:T("Every link you open, from any app, will open here, in a tab of its own.","Chaque lien que vous ouvrez, depuis n’importe quelle application, s’ouvrira ici, dans son propre onglet.","Chak lyen ou louvri, nan nenpòt aplikasyon, ap louvri isit la, nan pwòp onglè li.")};}
X.saidAsked=function(a){
  if(!a)return T("The device could not be asked.","L’appareil n’a pas pu être sollicité.","Yo pa t ka mande aparèy la.");
  if(a.platform==="android")return a.via==="role"?T("Your tablet is asking you to confirm.","Votre tablette vous demande de confirmer.","Tablèt ou a ap mande w konfime."):
    a.via==="settings"?T("Your tablet has opened its Default apps: choose Clavis as your browser app.","Votre tablette a ouvert ses Applications par défaut : choisissez Clavis comme navigateur.","Tablèt ou a louvri Aplikasyon pa defo li yo: chwazi Clavis kòm navigatè ou."):
    T("The tablet could not be asked.","La tablette n’a pas pu être sollicitée.","Yo pa t ka mande tablèt la.");
  return a.platform==="windows"?T("Windows has opened its Default apps: choose Clavis as your web browser.","Windows a ouvert ses Applications par défaut : choisissez Clavis comme navigateur web.","Windows louvri Aplikasyon pa defo li yo: chwazi Clavis kòm navigatè entènèt ou."):
    T("Your Mac is asking you to confirm.","Votre Mac vous demande de confirmer.","Mac ou a ap mande w konfime.");};
X.defaultCard=function(){var slot=h("div.nh-defslot");
  X.defaultBrowser(false).then(function(r){if(!r||r.is||!slot.isConnected)return;
    var w=defWords(r.platform==="android"),said=h("p.nh-def-said");
    slot.appendChild(h("div.nh-def",{role:"region","aria-label":w.t},[
      h("span.nh-ic",{"aria-hidden":"true",html:ICO.find}),
      h("div.nh-def-w",null,[h("b",{text:w.t}),h("span",{text:w.s}),said]),
      h("div.nh-def-k",null,[UI.key(T("Make Clavis my default browser","Faire de Clavis mon navigateur par défaut","Fè Clavis navigatè pa defo mwen"),function(){X.defaultBrowser(true).then(function(a){said.textContent=X.saidAsked(a);});},"primary"),
        UI.key(T("Remind me later","Me le rappeler plus tard","Raple m pita"),function(){X.askLater();slot.remove();},"ghost"),
        UI.key(T("Don’t ask again","Ne plus demander","Pa mande ankò"),function(){LV.S.defBrowserAsk="no";LV.save();slot.remove();},"ghost")])]));});
  return slot;};
/* build 165, her words (30 November 2026): a first-run question, with "Remind me later". The first time the app opens on a computer or the
   tablet (and again once a reminder's three days have passed), Clavis asks once, in a sheet of its own, until it is the browser or she says
   not to ask again. In a web page, where nothing can be made the browser, it never asks. */
function askWait(){var v=LV.S.defBrowserAsk;return v==="no"||(typeof v==="number"&&Date.now()<v);}
X.askWait=askWait;
X.askLater=function(){LV.S.defBrowserAsk=Date.now()+3*864e5;LV.save();};
var asked=false;
X.firstAsk=function(){if(asked||askWait()||!X.defaultBrowser||!X.browserHome||!X.browserHome()||X.browserHome()==="apple")return;asked=true;
  X.defaultBrowser(false).then(function(r){if(!r||r.is||r.testing)return;X.askPop(r);});};
/* build 169, her words (1 December 2026): "The 'Make Clavis my browser' prompt is supposed to show up on my screen as a popup that I can 'x' out of
   or click to be reminded later or not be asked again the way that every other web browser does it but customised to the Clavis app. Right now
   it is just another card on an already very busy 'Home' page." A popup of Clavis's own, under the bar on the right, as a browser asks: the
   astrolabe, the question, one line, Make Clavis my browser, Remind me later (three days), Don't ask again, and its round × (until the app
   opens again). It never covers the page with a veil, and Esc closes it. */
var XSVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
X.askPop=function(r){var w=defWords(r&&r.platform==="android"),said=h("p.cv-ask-said"),old=document.getElementById("cv-ask");if(old)old.remove();
  var pop=h("div.cv-ask",{id:"cv-ask",role:"dialog","aria-modal":"false","aria-labelledby":"cv-ask-t"},[
    UI.key([h("span.sh-xi",{"aria-hidden":"true",html:XSVG})],function(){close();},"sh-x cv-ask-x",{"aria-label":T("Close","Fermer","Fèmen")}),
    h("div.cv-ask-top",null,[UI.seal?h("span.cv-ask-seal",null,UI.seal("seal-mini")):null,h("div.cv-ask-w",null,[h("b",{id:"cv-ask-t",text:w.t}),h("span",{text:w.s})])]),said,
    h("div.cv-ask-k",null,[UI.key(T("Make Clavis my default browser","Faire de Clavis mon navigateur par défaut","Fè Clavis navigatè pa defo mwen"),function(){X.defaultBrowser(true).then(function(a){said.textContent=X.saidAsked(a);LV.S.defBrowserAsk="no";LV.save();setTimeout(close,2600);});},"small cv-ask-go",{id:"cv-ask-yes"}),
      UI.key(T("Remind me later","Me le rappeler plus tard","Raple m pita"),function(){X.askLater();close();},"small ghost",{id:"cv-ask-later"}),
      UI.key(T("Don’t ask again","Ne plus demander","Pa mande ankò"),function(){LV.S.defBrowserAsk="no";LV.save();close();},"small ghost",{id:"cv-ask-never"})])]);
  function esc(e){if(e.key==="Escape")close();}
  function close(){document.removeEventListener("keydown",esc);pop.classList.remove("in");setTimeout(function(){pop.remove();},280);}
  document.addEventListener("keydown",esc);document.body.appendChild(pop);requestAnimationFrame(function(){requestAnimationFrame(function(){pop.classList.add("in");});});return pop;};
/* asked once the app is ready: on a computer when its tabs are, on the tablet a moment after the start */
LV.on("tabsready",function(){setTimeout(X.firstAsk,2500);});
setTimeout(function(){try{if(window.CarpeNative&&typeof window.CarpeNative.defaultBrowser==="function")X.firstAsk();}catch(e){}},6000);
/* once the device says Clavis is its browser (the tablet tells the page when she comes back from its question), the offer goes */
LV.on("defaultbrowser",function(){if(!document.querySelector(".nh-defslot"))return;X.defaultBrowser(false).then(function(r){if(r&&r.is)[].forEach.call(document.querySelectorAll(".nh-defslot"),function(e){e.remove();});});});
var ICO={tab:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M12 9.2v5.6M9.2 12h5.6"/></svg>',
  find:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.6 14.6L19.5 19.5"/></svg>',
  hist:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5"/><path d="M12 7.8V12l3 2"/></svg>',
  shield:'<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5.5c0 4.4-3 7.9-7 9.5-4-1.6-7-5.1-7-9.5V6z"/></svg>'};
function door(ico,title,say,go,id){var c=h("div.nh-door",{role:"button",tabindex:"0",id:id,title:title},[h("span.nh-ic",{"aria-hidden":"true",html:ICO[ico]}),h("b",{text:title}),h("span",{text:say})]);
  c.addEventListener("click",go);c.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});return c;}
function greet(){var hr=new Date().getHours();return hr<5?T("Good night","Bonne nuit","Bòn nwit"):hr<12?T("Good morning","Bonjour","Bonjou"):hr<18?T("Good afternoon","Bon après-midi","Bon apremidi"):T("Good evening","Bonsoir","Bonswa");}
function way(ico,title,go,id){var c=h("div.nh-way",{role:"button",tabindex:"0",id:id,title:title},[h("span.nh-way-medal",{"aria-hidden":"true",html:ICO[ico]}),h("span.nh-way-t",{text:title})]);
  c.addEventListener("click",go);c.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});return c;}
/* build 169, her words (1 December 2026): "I think the Home page for Clavis' web browser looks more like a "New tab" page than it does a Home page,
   it looks way too cluttered and busy and the welcome message is buried in information on the very busy page. I want you to redesign the Home
   page for Clavis' web browser, its too much all at once." Home is a calm hall now: the welcome first and alone, in the middle (the astrolabe,
   the day in Latin, the greeting, one line); four small ways to begin under it, round keys of their own; and, a little below, only where she
   left off, a few pages in one slim card. The favourites, the reading list and the rest are the New tab's. The offer to make Clavis the
   browser is no longer a card here: it is a popup of its own (X.askPop). */
function drawHome(wrap,y,box,here){box=box||view;
  var hall=h("div.nh-hall");wrap.appendChild(hall);
  hall.appendChild(h("div.nh-hero",null,[UI.seal?h("span.nh-seal.nh-seal-hero",null,UI.seal("seal-mini")):null,
    h("div.nt-day",{text:LV.latinDate(new Date())}),h("h1.nh-title",{text:greet()}),
    h("p.nh-sub",{text:T("Type an address or words in the bar above, or begin here.","Tapez une adresse ou des mots dans la barre ci‑dessus, ou commencez ici.","Tape yon adrès oswa kèk mo nan ba anwo a, oswa kòmanse isit la.")})]));
  /* (drawn over the page, where there are no tabs, there is no new tab to open: three ways) */
  var back=function(){if(here){if(X.homeShut)X.homeShut(true);}else X.show(0);};
  hall.appendChild(h("div.nh-ways",null,[
    here?null:way("tab",T("A new tab","Un nouvel onglet","Yon nouvo onglè"),function(){X.newTab();},"nh-new"),
    way("find",T("The search engine","Le moteur de recherche","Motè rechèch la"),function(){LV.set("mode","everyday");back();LV.go("home");},"nh-find"),
    way("hist",T("History","Historique","Istwa"),function(){back();LV.go("history");},"nh-hist"),
    way("shield",T("Clear browsing data","Effacer les données","Efase done yo"),function(){X.clearSheet();},"nh-clear")]));
  var ps=h("section.nh-pick",null,[h("h2.nh-pick-h",{text:T("Pick up where you left off","Reprendre où vous en étiez","Kontinye kote ou te rive a")})]);hall.appendChild(ps);
  var ls=here?null:X.lastSession,open={};X.list().forEach(function(t){open[t.url]=1;});var left=ls?ls.tabs.filter(function(t){return !t.pinned&&!open[t.url];}):[];
  if(left.length)ps.appendChild(h("div.nt-last",null,[h("span",{text:W("last")+": "+left.length+" "+(left.length===1?T("tab","onglet","onglè"):T("tabs","onglets","onglè"))}),UI.key(W("reopenAll"),function(){X.reopenLast();},"small")]));
  (LV.hist?LV.hist.all():Promise.resolve([])).then(function(all){if(!box||!box.isConnected)return;var seen={},n=0;
    (all||[]).slice().sort(function(a,b){return (b.at||0)-(a.at||0);}).forEach(function(e){if(n>=4||e.kind!=="page"||!e.url||seen[e.url])return;seen[e.url]=1;n++;ps.appendChild(row(e));});
    if(!n&&!left.length)ps.appendChild(h("p.nt-none",{text:T("The pages you open will wait here, the latest first.","Les pages que vous ouvrez attendront ici, les plus récentes d’abord.","Paj ou louvri yo ap tann isit la, dènye yo an premye.")}));
    box.scrollTop=y;});}
/* build 175, her words (4 December 2026): "I want clicking on the "Browse" button on the search engine page to open up the web browser home page
   instead of just changing the text of the search box". Where the app has tabs, Browse opens the browser's Home tab (src/tabs.js X.home).
   Where it has none (the iPhone, the iPad, the Fire tablet, the web), the same Home is drawn over the page: a slim strip with the search's
   own tab to go back, the address (an address opens the page; words search the whole web), and the hall the tab shows. Escape, the search's
   tab or "The search engine" bring the search back. */
var HOUSE='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 11.2L12 4.5l8 6.7M6.4 9.4V19.5h4.2v-5.2h2.8v5.2h4.2V9.4"/></svg>';
X.homeHere=function(){var D=document,old=D.getElementById("cv-webhome");if(old){var i0=old.querySelector("input");if(i0)i0.focus();return;}
  var box=h("section#cv-webhome",{role:"region","aria-label":W("homeTitle")});
  function esc(e){if(e.key==="Escape"&&!D.querySelector(".sheet")){e.preventDefault();shut();}}
  function shut(quiet){if(!box.isConnected)return;box.remove();D.documentElement.classList.remove("cv-webhome-on");D.removeEventListener("keydown",esc,true);
    if(X.homeShut===shut)X.homeShut=null;if(!quiet){var q=D.getElementById("q");if(q)try{q.focus({preventScroll:true});}catch(e){}}}
  X.homeShut=shut;
  var clv=h("button.wh-tab.wh-clv",{type:"button",role:"tab","aria-selected":"false",title:T("Back to the search engine","Retour au moteur de recherche","Retounen nan motè rechèch la")},
    [UI.seal?UI.seal("seal-mini"):null,h("span",{text:"Clavis"})]);
  clv.addEventListener("click",function(){shut();});
  var here=h("div.wh-tab.on",{role:"tab","aria-selected":"true"},[h("span.wh-ic",{"aria-hidden":"true",html:HOUSE}),h("span",{text:T("Home","Accueil","Akèy")})]);
  var inp=h("input",{type:"text",id:"wh-addr","aria-label":T("Address or words","Adresse ou mots","Adrès oswa mo"),
    placeholder:T("Type an address, or words to search the whole web","Tapez une adresse, ou des mots pour chercher dans tout le web","Tape yon adrès, oswa kèk mo pou chèche nan tout entènèt la"),
    enterkeyhint:"go",spellcheck:"false",autocomplete:"off",autocapitalize:"off"});
  var form=h("form.wh-addr",{role:"search",autocomplete:"off"},[inp]);
  form.addEventListener("submit",function(e){e.preventDefault();var v=inp.value.trim();if(!v)return;shut(true);
    /* an address opens the page and leaves Home's own kind of search as it was; words search the whole web (Browse) */
    var addr=UI.asAddress?UI.asAddress(v):null;if(addr){LV.hist.add({kind:"open",title:addr,url:addr});LV.openUrl(addr);return;}
    LV.set("mode","browse");if(UI.bar)UI.bar();UI.submit(v);});
  box.appendChild(h("div.wh-strip",{role:"tablist","aria-label":T("The browser","Le navigateur","Navigatè a")},[clv,here]));
  box.appendChild(h("div.wh-row",null,[form]));
  var wrap=h("div.nt-wrap");box.appendChild(wrap);
  D.body.appendChild(box);D.documentElement.classList.add("cv-webhome-on");
  drawHome(wrap,0,box,true);
  D.addEventListener("keydown",esc,true);
  setTimeout(function(){if(box.isConnected&&window.matchMedia&&matchMedia("(min-width:721px)").matches)inp.focus();},60);};
function customise(anchor){var items=[["fav",W("favs")],["freq",W("freq")],["read",W("read")],["priv",W("priv")],["closed",W("closed")]];
  var box=h("div.cv-tabmenu.nt-cust",{role:"dialog","aria-label":W("custom")});
  items.forEach(function(it){var c=h("input",{type:"checkbox"});c.checked=shows(it[0]);c.addEventListener("change",function(){var s=Object.assign({},LV.S.ntShow||{});s[it[0]]=c.checked;LV.S.ntShow=s;LV.save();draw();});
    box.appendChild(h("label.nt-ck",null,[c,h("span",{text:it[1]})]));});
  var fb=h("input",{type:"checkbox"});fb.checked=LV.S.favBar!==false;fb.addEventListener("change",function(){LV.S.favBar=fb.checked;LV.save();document.body.classList.toggle("cv-favbar-on",fb.checked);if(X.favBar)X.favBar();});
  box.appendChild(h("hr.cv-tm-sep"));box.appendChild(h("label.nt-ck",null,[fb,h("span",{text:T("The favourites bar under the address","La barre des favoris sous l’adresse","Ba favori yo anba adrès la")})]));
  document.body.appendChild(box);var r=anchor.getBoundingClientRect(),b=box.getBoundingClientRect();box.style.left=Math.max(6,Math.min(r.right-b.width,innerWidth-b.width-6))+"px";box.style.top=Math.round(r.bottom+6)+"px";
  setTimeout(function(){function out(e){if(!box.contains(e.target)&&e.target!==anchor){box.remove();document.removeEventListener("pointerdown",out,true);}}document.addEventListener("pointerdown",out,true);},0);}
X.focusNew=function(){if(X.focusAddr)X.focusAddr();};
LV.on("history",function(){if(X.isNew&&X.isNew())X.drawNew();});
LV.on("later",function(){if(X.isNew&&X.isNew())X.drawNew();});
LV.on("settings",function(k){if((k==="lang"||k==="dress")&&X.isNew&&X.isNew())X.drawNew();});

/* ---------- Clear browsing data ---------- */
X.clearSheet=function(){var inApp=X.able(),range="hour";
  var c=function(id,on,label,sub){var i=h("input",{type:"checkbox",id:id});i.checked=on;return h("label.cb-row",{"for":id},[i,h("span",null,[h("b",{text:label}),sub?h("small",{text:sub}):null])]);};
  var hist=c("cb-hist",true,T("The History: searches and pages","L’historique : recherches et pages","Istwa a: rechèch ak paj"),T("From the time you choose below.","Depuis le moment choisi ci-dessous.","Depi lè ou chwazi anba a."));
  var seg=UI.seg([["hour",T("The last hour","La dernière heure","Dènye inè a")],["day",T("Today","Aujourd’hui","Jodi a")],["week",T("The last 7 days","Les 7 derniers jours","7 dènye jou yo")],["all",T("Everything","Tout","Tout")]],range,function(v){range=v;},T("From when","Depuis quand","Depi kilè"));
  var ck=inApp?c("cb-cookies",false,T("Cookies and site data","Cookies et données des sites","Bonbon ak done sit yo"),T("Every site you have visited. You will be signed out of most of them.","Tous les sites visités. Vous serez déconnecté de la plupart.","Tout sit ou te vizite. Y ap dekonekte w nan pifò ladan yo.")):null;
  var ca=inApp?c("cb-cache",true,T("Cached pictures and files","Images et fichiers en cache","Foto ak fichye nan kach"),T("Pages may take a moment longer the first time.","Les pages peuvent mettre un peu plus de temps la première fois.","Paj yo ka pran yon ti tan anplis premye fwa a.")):null;
  var note=h("p.small",{text:T("Your library, your notes, your thoughts and your settings are never touched.","Votre bibliothèque, vos notes, vos pensées et vos réglages ne sont jamais touchés.","Bibliyotèk ou, nòt ou, panse ou ak paramèt ou pa janm touche.")});
  var s=UI.sheet({title:T("Clear browsing data","Effacer les données de navigation","Efase done navigasyon yo"),cls:"cv-clear-sheet",
    body:[hist,h("div.cb-range",null,seg),ck,ca,note],
    foot:[UI.key(T("Cancel","Annuler","Anile"),function(){s.close();},"small ghost"),
      UI.key(T("Clear","Effacer","Efase"),function(){var hk=document.getElementById("cb-hist").checked,kk=ck&&document.getElementById("cb-cookies").checked,cc=ca&&document.getElementById("cb-cache").checked;
        var since=range==="all"?0:Date.now()-(range==="hour"?36e5:range==="day"?864e5:7*864e5);if(range==="day"){var d=new Date();d.setHours(0,0,0,0);since=d.getTime();}
        var jobs=[];
        if(hk&&LV.hist){if(!since)jobs.push(LV.hist.clear());else jobs.push(LV.hist.all().then(function(a){return Promise.all((a||[]).filter(function(e){return e.at>=since;}).map(function(e){return LV.db.del("history",e.id);}));}).then(function(){LV.emit("history");}));
          if(!since&&FAV){FAV={};favDirty=true;saveFav();}}
        if(kk||cc)jobs.push(X.clearSite({cookies:!!kk,cache:!!cc}));
        Promise.all(jobs).then(function(){s.close();LV.toast(T("Cleared.","Effacé.","Efase."));if(X.isNew&&X.isNew())X.drawNew();if(LV.route().path==="history"&&UI.render)UI.render();},
          function(){s.close();LV.toast(T("Not everything could be cleared.","Tout n’a pas pu être effacé.","Pa t ka efase tout bagay."));});},"small gold",{id:"cb-go"})]});};
})();
