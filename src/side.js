/* CLAVIS · THE SIDE BUTTONS' ROOMS, AS CARPE DIEM HAS THEM.
   🔔 Notifications & reminders: what waits for you in Clavis (the searches put aside for later, the thoughts in the
   Inbox, a library this browser may clear, a library with no recent copy), each with "Done, clear it", "Snooze 3d" and
   "Snooze 1w", and Desktop alerts that give one summary while the app is open. A cleared reminder comes back only when
   what it counts has grown.
   ⏳ The Clepsydra: Carpe Diem's focus clock (sprints of focus with short and long breaks, a chime, the next sprint
   starting by itself, a live countdown under the button) and its Custodia, the break guard that offers a rest after a
   long stretch of work; with Clavis's own water clock beside it, the minutes of this search and its time check. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,$=LV.$,UI=LV.ui,SP=LV.support;
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v;}catch(e){return d;}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var DAY=864e5;

/* ================= 🔔 NOTIFICATIONS & REMINDERS ================= */
var BK="clavis_bell",persisted=null;
try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(function(p){persisted=!!p;SP.bellBadge();}).catch(function(){});}catch(e){}  /* 106: refused in a window that cannot keep storage */
/* the library's last copy: noted whenever the library is exported */
var dl=LV.download;if(dl&&!dl.__bell)LV.download=function(name){if(/^clavis-library-/.test(String(name)))put("clavis_lastExport",Date.now());return dl.apply(this,arguments);};
/* inside the installed apps (Mac, Windows, tablet, iPhone and iPad) the library lives in the app's own storage, which
   the system does not clear to make room: the reminder about a browser clearing it belongs to a browser alone */
function inApp(){try{return !!(window.pywebview||window.CarpeNative||(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.shellClipboard));}catch(e){return false;}}
function thoughts(){var a=get("clavis_thoughts",[]);return Array.isArray(a)?a.filter(function(t){return t&&!t.done;}).length:0;}
function all(){var out=[],n;
  n=(LV.later.list||[]).length;
  if(n)out.push({id:"later",sig:n,title:T(n===1?"One search waits for later":n+" searches wait for later",n===1?"Une recherche attend pour plus tard":n+" recherches attendent pour plus tard",n===1?"Yon rechèch ap tann pou pita":n+" rechèch ap tann pou pita"),
    body:T("They wait on the home page. Search them now, or let them go.","Elles attendent sur la page d’accueil. Cherchez-les maintenant, ou laissez-les partir."),
    go:[T("Show them","Les voir"),function(){LV.go("home");}]});
  n=thoughts();
  if(n)out.push({id:"thoughts",sig:n,title:T(n===1?"One thought waits in the Inbox":n+" thoughts wait in the Inbox",n===1?"Une pensée attend dans la Boîte":n+" pensées attendent dans la Boîte",n===1?"Yon panse ap tann nan Bwat la":n+" panse ap tann nan Bwat la"),
    body:T("Send each one where it belongs, or let it go.","Envoyez chacune à sa place, ou laissez-la partir."),
    go:[T("Open the Inbox","Ouvrir la Boîte"),function(){try{LV.tc&&LV.tc.open();}catch(e){}}]});
  n=(LV.lib.items||[]).length;
  if(n&&persisted===false&&!inApp())out.push({id:"persist",sig:1,high:true,title:T("This browser may clear your library when space runs low","Ce navigateur peut vider votre bibliothèque quand l’espace manque"),
    body:T("Ask it to keep Clavis’s library safe. Installing Clavis as an app also helps.","Demandez-lui de protéger la bibliothèque de Clavis. Installer Clavis comme app aide aussi."),
    go:[T("Ask to keep it safe","Demander de le protéger"),function(){try{navigator.storage.persist().then(function(p){persisted=!!p;LV.toast(p?T("This browser will keep Clavis’s library even when space runs low.","Ce navigateur gardera la bibliothèque de Clavis même quand l’espace manque."):T("This browser decides for itself; installing Clavis as an app usually helps.","Ce navigateur décide lui-même ; installer Clavis comme app aide en général."));SP.bell(true);});}catch(e){}}]});
  var last=get("clavis_lastExport",0);
  if(n>=10&&Date.now()-last>30*DAY&&(!LV.edAllows||LV.edAllows("backup")))out.push({id:"backup",sig:Math.floor(n/10),title:T("Your library holds "+n+" things and no recent copy","Votre bibliothèque garde "+n+" éléments et aucune copie récente","Bibliyotèk ou kenbe "+n+" bagay e pa gen yon kopi resan"),
    body:T("Export it to one file, to keep safe or to carry to another device.","Exportez-la en un fichier, pour la garder ou l’emporter sur un autre appareil."),
    go:[T("Export the library","Exporter la bibliothèque"),function(){LV.download("clavis-library-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify({clavis:1,items:LV.lib.items},null,1),"application/json");SP.bell(true);}]});
  var st=get(BK,{});
  return out.filter(function(r){var s=st[r.id];if(!s)return true;if(s.until&&Date.now()<s.until)return false;if(s.done!=null&&s.done>=r.sig)return false;return true;});}
SP.bellCount=function(){try{return all().length;}catch(e){return 0;}};
SP.bellBadge=function(){var b=$("fab-bell-n");if(!b)return;var n=SP.bellCount();b.textContent=n?String(n):"";var f=$("fab-bell");if(f)f.classList.toggle("ringing",n>0);};
function mark(id,v){var st=get(BK,{});st[id]=v;put(BK,st);SP.bellBadge();}
SP.bell=function(reopen){var list=all(),body=h("div.bell");
  if(!list.length)body.appendChild(h("p.bell-none",{text:T("Nothing pending. You are clear.","Rien en attente. Vous êtes à jour.")}));
  list.forEach(function(r){body.appendChild(h("div.bell-card"+(r.high?".high":""),null,[h("div.bell-row",null,[h("span.bell-g",{"aria-hidden":"true",text:"🔔"}),h("div",null,[h("b",{text:r.title}),h("p",{text:r.body})])]),
    h("div.bell-acts",null,[r.go?UI.key(r.go[0],function(){UI.closeSheet();r.go[1]();},"tiny primary"):null,
      UI.key(T("✓ Done, clear it","✓ Fait, l’effacer"),function(){mark(r.id,{done:r.sig});SP.bell(true);},"tiny"),
      UI.key(T("Snooze 3d","Reporter 3 j"),function(){mark(r.id,{until:Date.now()+3*DAY});SP.bell(true);},"tiny"),
      UI.key(T("Snooze 1w","Reporter 1 sem."),function(){mark(r.id,{until:Date.now()+7*DAY});SP.bell(true);},"tiny")])]));});
  var desk=!!LV.S.bellDesk;
  body.appendChild(h("div.bell-desk",null,[h("div",null,[h("b",{text:T("Desktop alerts","Alertes du bureau")}),h("p",{text:T("A one-off summary when reminders wait, shown while the app is open.","Un résumé unique quand des rappels attendent, montré tant que l’app est ouverte.")})]),
    UI.key(desk?T("On","Oui"):T("Off","Non"),function(){var on=!LV.S.bellDesk;LV.set("bellDesk",on);if(on&&window.Notification&&Notification.permission==="default")try{Notification.requestPermission();}catch(e){}SP.bell(true);},"small"+(desk?" primary":""),{"aria-pressed":desk?"true":"false",id:"bell-desk"})]));
  UI.sheet({title:T("Notifications & reminders","Notifications et rappels"),center:true,body:[h("p.bell-n",{text:T(list.length+" active",list.length+" actif"+(list.length>1?"s":""),list.length+" aktif")}),body]});
  SP.bellBadge();};
/* Desktop alerts: one summary, once a session, when something waits */
setTimeout(function(){try{SP.bellBadge();var n=SP.bellCount();if(!n||!LV.S.bellDesk||!window.Notification||Notification.permission!=="granted")return;
  if(sessionStorage.getItem("clavis_bell_told"))return;sessionStorage.setItem("clavis_bell_told","1");
  new Notification("Clavis",{body:T(n===1?"One reminder waits.":n+" reminders wait.",n===1?"Un rappel attend.":n+" rappels attendent.",n===1?"Yon rapèl ap tann.":n+" rapèl ap tann.")});}catch(e){}},6000);
["later","library"].forEach(function(ev){LV.on(ev,function(){SP.bellBadge();});});
window.addEventListener("storage",function(e){if(e.key==="clavis_thoughts")SP.bellBadge();});

/* ================= ⏳ THE CLEPSYDRA ================= */
var CK="clavis_clep";
function S(k,d){var v=LV.S[k];return v==null?d:v;}
function cfg(){return {focus:+S("clepFocus",25),short:+S("clepShort",5),long:+S("clepLong",15),every:+S("clepEvery",4),chime:S("clepChime",true)!==false,auto:S("clepAuto",true)!==false,
  live:S("clepLive",true)!==false,guard:S("clepGuard",true)!==false,guardMin:+S("clepGuardMin",50)};}
function today(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}
function st(){var s=get(CK,null)||{phase:"focus",running:false,endsAt:0,left:0,cycle:0,day:today(),n:0};if(s.day!==today()){s.day=today();s.n=0;}return s;}
function len(ph){var c=cfg();return (ph==="focus"?c.focus:ph==="short"?c.short:c.long)*6e4;}
function left(s){return s.running?Math.max(0,s.endsAt-Date.now()):(s.left||len(s.phase));}
function name(ph){return ph==="focus"?T("Focus","Concentration","Konsantrasyon"):ph==="short"?T("Short break","Courte pause"):T("Long break","Longue pause");}
function chime(){try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return;var a=new A(),t=a.currentTime;[523.25,659.25,783.99].forEach(function(f,i){var o=a.createOscillator(),g=a.createGain();
  o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.22);g.gain.linearRampToValueAtTime(.16,t+i*.22+.03);g.gain.exponentialRampToValueAtTime(.001,t+i*.22+1.1);o.connect(g);g.connect(a.destination);o.start(t+i*.22);o.stop(t+i*.22+1.2);});
  setTimeout(function(){try{a.close();}catch(e){}},2200);}catch(e){}}
function end(s){var c=cfg(),was=s.phase;
  if(was==="focus"){s.n++;s.cycle++;s.phase=s.cycle%Math.max(1,c.every)===0?"long":"short";active=0;}else s.phase="focus";
  s.left=len(s.phase);s.running=c.auto;s.endsAt=c.auto?Date.now()+s.left:0;put(CK,s);
  if(c.chime)chime();
  LV.toast(was==="focus"?T("Focus done: time for a "+(s.phase==="long"?"long":"short")+" break.","Concentration terminée : place à une "+(s.phase==="long"?"longue":"courte")+" pause.","Konsantrasyon fini: lè pou yon "+(s.phase==="long"?"gwo":"ti")+" poz."):T("Break over: back to focus.","Pause terminée : retour à la concentration.","Poz la fini: tounen nan konsantrasyon."));}
function tick(){var s=st();if(s.running&&Date.now()>=s.endsAt){end(s);}paint();SP.clockRefresh&&SP.clockRefresh();}
SP.timerText=function(){var s=st(),c=cfg();if(!s.running||!c.live)return "";var m=Math.ceil(left(s)/6e4);return m+"′";};
function fmt(ms){var s=Math.ceil(ms/1000),m=Math.floor(s/60);s%=60;return (m<10?"0":"")+m+":"+(s<10?"0":"")+s;}
var ring=null;
function paint(){if(!ring||!ring.isConnected){ring=null;return;}var s=st(),l=left(s),f=1-l/len(s.phase);
  ring.querySelector(".clep-t").textContent=fmt(l);ring.querySelector(".clep-ph").textContent=name(s.phase);
  ring.querySelector(".clep-arc").style.strokeDashoffset=String(565.5*(1-Math.max(0,Math.min(1,f))));ring.setAttribute("data-phase",s.phase);
  var go=$("clep-go");if(go)go.textContent=s.running?T("Pause","Pause","Poz"):T("Start","Démarrer","Kòmanse");
  var d=$("clep-dots");if(d){LV.clear(d);for(var i=0;i<Math.max(1,cfg().every);i++)d.appendChild(h("i"+(i<s.cycle%Math.max(1,cfg().every)?".on":"")));}
  var n=$("clep-n");if(n)n.textContent=T(s.n+" focus session"+(s.n===1?"":"s")+" today",s.n+" séance"+(s.n>1?"s":"")+" de concentration aujourd’hui",s.n+" seyans konsantrasyon jodi a");}
setInterval(tick,1000);
/* Custodia, the break guard: minutes of work counted while Clavis is in front of you and in use; idle five minutes and
   the count starts again. At the chosen stretch it offers a rest, once, and asks again twenty minutes later. */
var active=0,lastUse=Date.now(),hiddenAt=0;
["pointerdown","keydown","wheel","touchstart"].forEach(function(ev){window.addEventListener(ev,function(){lastUse=Date.now();},{passive:true,capture:true});});
document.addEventListener("visibilitychange",function(){if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>5*6e4)active=0;});
setInterval(function(){var c=cfg(),s=st();if(document.hidden||Date.now()-lastUse>5*6e4){if(Date.now()-lastUse>5*6e4)active=0;return;}
  if(s.running&&s.phase!=="focus"){active=0;return;}active+=3e4;
  if(c.guard&&active>=c.guardMin*6e4&&!$("clep-guard")&&!$("nudge")&&!$("door")){active=c.guardMin*6e4-20*6e4;guard(c.guardMin);}},3e4);
function guard(m){var n=h("section.nudge#clep-guard",{role:"dialog","aria-labelledby":"clep-guard-t"},[h("h3#clep-guard-t",{text:T("You have been at it for "+m+" minutes","Vous travaillez depuis "+m+" minutes","Sa fè "+m+" minit w ap travay")}),
  h("p",{text:T("Rest your eyes for five minutes? Your place will be here when you come back.","Reposer vos yeux cinq minutes ? Tout restera là à votre retour.","Repoze je ou senk minit? Tout ap la lè ou tounen.")}),
  h("div.acts",null,[UI.key(T("Take a short break","Faire une courte pause","Fè yon ti poz"),function(){n.remove();var s=st();s.phase="short";s.left=len("short");s.running=true;s.endsAt=Date.now()+s.left;put(CK,s);active=0;SP.clockSheet();},"small primary"),
    UI.key(T("Not now","Pas maintenant"),function(){n.remove();},"small")])]);
  n.addEventListener("keydown",function(e){if(e.key==="Escape")n.remove();});document.body.appendChild(n);}
function num(k,label,d,min,max){var i=h("input.field.clep-num",{type:"number",min:String(min),max:String(max),value:String(S(k,d)),"aria-label":label,
  on:{change:function(){var v=Math.max(min,Math.min(max,Math.round(+i.value||d)));i.value=String(v);LV.set(k,v);var s=st();if(!s.running){s.left=len(s.phase);put(CK,s);}paint();}}});
  return h("label.clep-row",null,[h("span",{text:label}),i]);}
function sw(k,label,d){var on=S(k,d)!==false;var b=UI.key(on?T("On","Oui"):T("Off","Non"),function(){var v=!(S(k,d)!==false);LV.set(k,v);b.textContent=v?T("On","Oui"):T("Off","Non");b.setAttribute("aria-pressed",v?"true":"false");b.classList.toggle("primary",v);},"small"+(on?" primary":""),{"aria-pressed":on?"true":"false"});
  return h("div.clep-row",null,[h("span",{text:label}),b]);}
SP.clockSheet=function(){var s0=LV.session,on=s0&&!s0.found;
  ring=h("div.clep-ring",null,[h("span",{html:'<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="clep-track" cx="100" cy="100" r="90"/><circle class="clep-arc" cx="100" cy="100" r="90" transform="rotate(-90 100 100)"/></svg>'}),
    h("div.clep-c",null,[h("div.clep-t"),h("div.clep-ph")])]);
  var body=[h("p.muted",{text:T("Work in focused sprints, with breaks between.","Travaillez par séances concentrées, avec des pauses entre elles.","Travay pa ti moman konsantrasyon, ak poz ant yo.")}),ring,h("div.clep-dots#clep-dots",{"aria-hidden":"true"}),
    h("div.clep-acts",null,[UI.key(T("Start","Démarrer","Kòmanse"),function(){var s=st();if(s.running){s.left=Math.max(0,s.endsAt-Date.now());s.running=false;}else{s.running=true;s.endsAt=Date.now()+left(s);}put(CK,s);paint();SP.clockRefresh&&SP.clockRefresh();},"primary",{id:"clep-go"}),
      UI.key(T("Reset","Réinitialiser","Rekòmanse"),function(){var s=st();s.running=false;s.left=len(s.phase);put(CK,s);paint();SP.clockRefresh&&SP.clockRefresh();}),
      UI.key(T("Skip","Passer","Sote"),function(){var s=st();end(s);var t=st();if(!cfg().auto){t.running=false;put(CK,t);}paint();})]),
    h("p.clep-n#clep-n"),
    h("div.eyebrow.clep-h",{text:T("Settings","Réglages")}),
    num("clepFocus",T("Focus","Concentration","Konsantrasyon"),25,1,180),num("clepShort",T("Short break","Courte pause"),5,1,60),num("clepLong",T("Long break","Longue pause"),15,1,90),
    num("clepEvery",T("Sessions before a long break","Séances avant une longue pause","Seyans anvan yon gwo poz"),4,1,12),
    sw("clepChime",T("Chime","Carillon","Ti son"),true),sw("clepAuto",T("Auto-start next","Enchaîner la suivante","Kòmanse pwochen an otomatikman"),true),sw("clepLive",T("Live countdown","Décompte en direct","Kont a rebou an dirèk"),true),
    h("div.eyebrow.clep-h",{text:T("Custodia · break guard","Custodia · garde des pauses","Custodia · gad poz")}),
    sw("clepGuard",T("Guard my focus stretches","Veiller sur mes longues séances","Veye lè m travay twò lontan"),true),
    num("clepGuardMin",T("Break prompt after (minutes of focus)","Proposer une pause après (minutes de concentration)","Pwopoze yon poz apre (minit konsantrasyon)"),50,10,240),
    h("div.eyebrow.clep-h",{text:T("This search","Cette recherche")}),
    on?h("div.answer",null,[h("div.big",{text:LV.plural(SP.mins?SP.mins():0,"minute","minutes","minute","minutes")}),h("p",{style:{margin:".4rem 0 0"}},[T("You came for: ","Vous cherchiez : "),h("b",{text:s0.intent||"…"})])])
      :h("p.muted",{text:T("No search under way. The clock starts with your next search.","Aucune recherche en cours. L’horloge démarre à votre prochaine recherche.")}),
    h("div.opt",null,[h("div.ol",null,[h("span.e",{text:"⏳"}),T("Time check","Point sur le temps")]),UI.seg([[0,T("Off","Non")],[15,"15 min"],[25,"25 min"],[45,"45 min"]],LV.S.timeCheck,function(v){LV.set("timeCheck",+v);}),
      h("p.tip",{text:T("A gentle card after this long, asking whether you found it.","Une carte douce après ce temps, pour demander si vous avez trouvé.")})])];
  UI.sheet({title:T("The Clepsydra","La Clepsydre"),center:true,body:body,
    foot:on?[UI.key(T("Found it","Trouvé"),function(){UI.closeSheet();SP.found();},"primary"),UI.key(T("Put the rest aside","Mettre le reste de côté"),function(){UI.closeSheet();SP.aside();},"gold"),
      UI.key(T("Start afresh","Recommencer"),function(){SP.restart();UI.closeSheet();LV.go("home");})]:null});
  paint();};
})();
