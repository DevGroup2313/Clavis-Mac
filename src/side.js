/* CLAVIS · THE SIDE BUTTONS' ROOMS, AS CARPE DIEM HAS THEM.
   🔔 Notifications & reminders: what waits for you in Clavis (the searches put aside for later, the thoughts in the
   Inbox, a library this browser may clear, a library with no recent copy), each with "Done, clear it", "Snooze 3d" and
   "Snooze 1w", and Desktop alerts that give one summary while the app is open. A cleared reminder comes back only when
   what it counts has grown.
   ⏳ The Clepsydra: Carpe Diem's and Ingenium's focus clock (sprints of focus with short and long breaks, a chime, the
   next sprint starting by itself, a live countdown on the hourglass) and its Custodia, the watch that offers a rest
   after a long stretch of work. Build 140 carries Ingenium's own, part for part; the time check of a search lives in
   Display and in src/support.js. */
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
  if(n)out.push({id:"later",sig:n,title:T(n===1?"One search waits for later":n+" searches wait for later",n===1?"Une recherche attend pour plus tard":n+" recherches attendent pour plus tard",n===1?"Yon rechèch ap tann pou pita":n+" rechèch ap tann pou pita",n===1?LV.w("One search waits for later"):LV.w("{0} searches wait for later",n)),
    body:T("They wait on the home page. Search them now, or let them go.","Elles attendent sur la page d’accueil. Cherchez-les maintenant, ou laissez-les partir."),
    go:[T("Show them","Les voir"),function(){LV.go("home");}]});
  n=thoughts();
  if(n)out.push({id:"thoughts",sig:n,title:T(n===1?"One thought waits in the Inbox":n+" thoughts wait in the Inbox",n===1?"Une pensée attend dans la Boîte":n+" pensées attendent dans la Boîte",n===1?"Yon panse ap tann nan Bwat la":n+" panse ap tann nan Bwat la",n===1?LV.w("One thought waits in the Inbox"):LV.w("{0} thoughts wait in the Inbox",n)),
    body:T("Send each one where it belongs, or let it go.","Envoyez chacune à sa place, ou laissez-la partir."),
    go:[T("Open the Inbox","Ouvrir la Boîte"),function(){try{LV.tc&&LV.tc.open();}catch(e){}}]});
  n=(LV.lib.items||[]).length;
  if(n&&persisted===false&&!inApp())out.push({id:"persist",sig:1,high:true,title:T("This browser may clear your library when space runs low","Ce navigateur peut vider votre bibliothèque quand l’espace manque"),
    body:T("Ask it to keep Clavis’s library safe. Installing Clavis as an app also helps.","Demandez-lui de protéger la bibliothèque de Clavis. Installer Clavis comme app aide aussi."),
    go:[T("Ask to keep it safe","Demander de le protéger"),function(){try{navigator.storage.persist().then(function(p){persisted=!!p;LV.toast(p?T("This browser will keep Clavis’s library even when space runs low.","Ce navigateur gardera la bibliothèque de Clavis même quand l’espace manque."):T("This browser decides for itself; installing Clavis as an app usually helps.","Ce navigateur décide lui-même ; installer Clavis comme app aide en général."));SP.bell(true);});}catch(e){}}]});
  var last=get("clavis_lastExport",0);
  if(n>=10&&Date.now()-last>30*DAY&&(!LV.edAllows||LV.edAllows("backup")))out.push({id:"backup",sig:Math.floor(n/10),title:T("Your library holds "+n+" things and no recent copy","Votre bibliothèque garde "+n+" éléments et aucune copie récente","Bibliyotèk ou kenbe "+n+" bagay e pa gen yon kopi resan",LV.w("Your library holds {0} things and no recent copy",n)),
    body:T("Export it to one file, to keep safe or to carry to another device.","Exportez-la en un fichier, pour la garder ou l’emporter sur un autre appareil."),
    go:[T("Export the library","Exporter la bibliothèque"),function(){LV.download("clavis-library-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify({clavis:1,items:LV.lib.items},null,1),"application/json");SP.bell(true);}]});
  var st=get(BK,{});
  return out.filter(function(r){var s=st[r.id];if(!s)return true;if(s.until&&Date.now()<s.until)return false;if(s.done!=null&&s.done>=r.sig)return false;return true;});}
SP.bellCount=function(){try{return all().length;}catch(e){return 0;}};
/* build 179: Vesta's Today asks of you lists these reminders and clears them as the bell does */
SP.bellAll=function(){try{return all();}catch(e){return [];}};
SP.bellMark=function(id,v){mark(id,v);};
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
  UI.sheet({title:T("Notifications & reminders","Notifications et rappels"),center:true,body:[h("p.bell-n",{text:T(list.length+" active",list.length+" actif"+(list.length>1?"s":""),list.length+" aktif",list.length===1?LV.w("one active"):LV.w("{0} active",list.length))}),body]});
  SP.bellBadge();};
/* Desktop alerts: one summary, once a session, when something waits */
setTimeout(function(){try{SP.bellBadge();var n=SP.bellCount();if(!n||!LV.S.bellDesk||!window.Notification||Notification.permission!=="granted")return;
  if(sessionStorage.getItem("clavis_bell_told"))return;sessionStorage.setItem("clavis_bell_told","1");
  new Notification("Clavis",{body:T(n===1?"One reminder waits.":n+" reminders wait.",n===1?"Un rappel attend.":n+" rappels attendent.",n===1?"Yon rapèl ap tann.":n+" rapèl ap tann.",n===1?LV.w("One reminder waits."):LV.w("{0} reminders wait.",n))});}catch(e){}},6000);
["later","library"].forEach(function(ev){LV.on(ev,function(){SP.bellBadge();});});
window.addEventListener("storage",function(e){if(e.key==="clavis_thoughts")SP.bellBadge();});

/* ================= ⏳ THE CLEPSYDRA, in full parity with Ingenium's and Carpe Diem's =================
   Her words (28 November 2026): "The Clepsydra inside of the Clavis app is all wrong, it does not behave like the one from Carpe Diem and
   Ingenium and I want full and absolute parity". This is Ingenium's own Clepsydra (its pomo and its Custodia, which follow Carpe Diem's
   instruments in look and behaviour), carried part for part, in Clavis's colours and in its three languages:
   - the card: Clepsydra and its close key; "Work in focused sprints, with breaks between."; the ring with the time and the phase; the
     set's dots; Start (Pause while the water runs), Reset and Skip; the focus sessions today; Settings (Focus 1 to 90 minutes, Short break 1
     to 30, Long break 1 to 60, Sessions before a long break 1 to 8; Chime, Auto-start next, Live countdown on the hourglass); Custodia, the
     watch (Guard my focus stretches; Speak after this many minutes, 5 to 240).
   - Start closes the card: the water runs and the hourglass carries it. Pressing the hourglass while the water runs stills it (Reset);
     pressed while still, it opens the card.
   - The hourglass: still, it turns over now and then; running, a fine gold ring round it empties as the phase runs, with the minutes and
     seconds in a small bubble at its heart (Live countdown on), or a gold dot at its shoulder (Live countdown off).
   - A phase that ends chimes twice (660 and 880 Hz) unless Chime is off; a focus sprint counts towards today and towards the set; after
     the set a long break, else a short one; after a long break the set starts again; the next phase starts by itself (Auto-start next)
     or waits. Skip moves on without counting the sprint towards today.
   - Custodia counts the seconds of running water (a gap of five minutes starts the count again, and so does a finished, skipped or reset
     sprint); at the chosen minutes it offers "A pause, earned", with a word for the body, Short break or Long break, and, once each,
     "Ten more minutes, then ask again" and "Two minutes to finish the thought". */
function S(k,d){var v=LV.S[k];return v==null?d:v;}
function clamp(v,lo,hi,d){v=Math.round(+v);if(!isFinite(v))v=d;return Math.max(lo,Math.min(hi,v));}
function cfg(){return {focusLen:clamp(S("clepFocus",25),1,90,25),shortLen:clamp(S("clepShort",5),1,30,5),longLen:clamp(S("clepLong",15),1,60,15),
  perSet:clamp(S("clepEvery",4),1,8,4),sound:S("clepChime",true)!==false,autostart:S("clepAuto",true)!==false,fabLive:S("clepLive",true)!==false,
  guard:S("clepGuard",true)!==false,limit:clamp(S("clepGuardMin",50),5,240,50)};}
function phaseLen(p){var c=cfg();return (p==="focus"?c.focusLen:(p==="long"?c.longLen:c.shortLen))*60;}
function fmt(s){s=Math.max(0,s|0);var m=Math.floor(s/60),ss=s%60;return m+":"+(ss<10?"0":"")+ss;}
function phaseLabel(){return pomo.phase==="focus"?T("Focus","Concentration","Konsantrasyon"):(pomo.phase==="long"?T("Long break","Longue pause"):T("Short break","Courte pause"));}
var pomo={running:false,phase:"focus",remaining:phaseLen("focus"),done:0,timer:null,endsAt:0};
/* today's sprints, kept on the device */
var TK="clavis_clep_today";
function today(){var t=new Date().toDateString(),o=get(TK,null);if(!o||o.d!==t){o={d:t,n:0};put(TK,o);}return o;}
function todayText(){var n=today().n;if(!n)return T("No focus session yet today","Aucune séance de concentration pour l’instant aujourd’hui","Poko gen seyans konsantrasyon jodi a");return T(n+" focus session"+(n===1?"":"s")+" today",n+" séance"+(n>1?"s":"")+" de concentration aujourd’hui",n+" seyans konsantrasyon jodi a",n===1?LV.w("one focus session today"):LV.w("{0} focus sessions today",n));}
/* the chime: two soft notes, as Ingenium's */
var AC=null;function ac(){if(AC)return AC;try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();}catch(e){return null;}return AC;}
try{["pointerdown","keydown","touchstart"].forEach(function(ev){window.addEventListener(ev,function(){var a=AC;if(a&&a.state==="suspended"){try{a.resume();}catch(e){}}},{passive:true});});}catch(e){}
function chime(){if(!cfg().sound||document.documentElement.hasAttribute("data-sc-calm"))return;  /* Ingenium keeps the chime quiet in its calm mode */
  try{var a=ac();if(!a)return;if(a.state==="suspended"){try{a.resume();}catch(e){}}
  [660,880].forEach(function(f,i){var o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.value=f;o.connect(g);g.connect(a.destination);var t=a.currentTime+i*0.18;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+0.34);o.start(t);o.stop(t+0.36);});}catch(e){}}
/* the card's live parts */
var RING=565.48;
function render(){
  var t=$("clep-time");if(t)t.textContent=fmt(pomo.remaining);
  var ph=$("clep-phase");if(ph)ph.textContent=phaseLabel();
  var fg=$("clep-ring-fg");if(fg){var total=phaseLen(pomo.phase)||1;fg.setAttribute("stroke-dashoffset",String(RING*(1-pomo.remaining/total)));fg.setAttribute("data-phase",pomo.phase);}
  var tg=$("clep-go");if(tg)tg.textContent=pomo.running?T("Pause","Pause","Poz"):T("Start","Démarrer","Kòmanse");
  var dd=$("clep-dots");if(dd){LV.clear(dd);for(var i=0;i<cfg().perSet;i++)dd.appendChild(h("span"+(i<pomo.done?".done":""),{"aria-hidden":"true"}));}
  var td=$("clep-today");if(td)td.textContent=todayText();}
/* the hourglass at the foot of the side keys */
SP.clepPill=function(){var fab=$("fab-clock");if(!fab)return;
  var title=pomo.running?T("Clepsydra: "+fmt(pomo.remaining)+" left. Tap to still the water.","Clepsydre : "+fmt(pomo.remaining)+" restantes. Touchez pour arrêter l’eau.","Klepsid: "+fmt(pomo.remaining)+" ki rete. Peze pou kanpe dlo a.",LV.w("Clepsydra: {0} left. Tap to still the water.",fmt(pomo.remaining)))
    :T("Clepsydra: the focus clock","Clepsydre : le minuteur de concentration","Klepsid: revèy konsantrasyon an");
  fab.title=title;fab.setAttribute("aria-label",title);
  var mode=pomo.running?(cfg().fabLive?"live":"dot"):"idle";
  fab.classList.remove("clep-idle","clep-live","clep-dot");fab.classList.add("clep-"+mode);
  LV.qsa(".horo-ring,.horo-num,.horo-dot",fab).forEach(function(n){n.remove();});
  if(mode==="live"){var total=phaseLen(pomo.phase)||1;
    fab.appendChild(h("span.horo-ring",{"aria-hidden":"true",html:'<svg width="30" height="30" viewBox="0 0 46 46"><circle class="track" cx="23" cy="23" r="20" fill="none" stroke-width="3"></circle><circle class="prog" cx="23" cy="23" r="20" fill="none" stroke-width="3" stroke-linecap="round" transform="rotate(-90 23 23)" stroke-dasharray="125.66" stroke-dashoffset="'+(125.66*(1-pomo.remaining/total)).toFixed(2)+'"></circle></svg>'}));
    fab.appendChild(h("span.horo-num",{"aria-hidden":"true",text:fmt(pomo.remaining)}));}
  else if(mode==="dot")fab.appendChild(h("span.horo-dot",{"aria-hidden":"true"}));
  if(LV.sky&&LV.sky.tick)LV.sky.tick();   /* build 177: the live time on the top bar carries the water's minutes */
  if(LV.presence&&LV.presence.clepTick)LV.presence.clepTick();};   /* build 181: and so does the status bar in the Status panel */
/* build 177: the minutes left, for the live time on the top bar, as Ingenium's clock carries them (" · 12 min left", " · break, 4 min");
   short, for a narrow window ("12 min") */
SP.timerText=function(short){if(!pomo.running)return "";if(LV.vesta&&!LV.vesta.on("time"))return "";   /* build 179: Vesta's Time you can see, switched off */var m=Math.max(1,Math.ceil(pomo.remaining/60));if(short)return m+" min";
  if(pomo.phase==="focus")return T(m+" min left",m+" min "+(m===1?"restante":"restantes"),m+" min ki rete",m===1?LV.w("one min left"):LV.w("{0} min left",m));
  return T("break, "+m+" min","pause, "+m+" min","poz, "+m+" min",LV.w("break, {0} min",m));};
SP.clepPhase=function(){return pomo.phase;};
/* the water's run */
function advance(auto){chime();
  if(pomo.phase==="focus"){pomo.done++;var o=today();o.n++;put(TK,o);custodiaReset();pomo.phase=(pomo.done>=cfg().perSet)?"long":"short";}
  else{if(pomo.phase==="long")pomo.done=0;pomo.phase="focus";}
  pomo.remaining=phaseLen(pomo.phase);pomo.endsAt=Date.now()+pomo.remaining*1000;
  if(!(cfg().autostart&&auto))stop();
  render();SP.clepPill();}
function tick(){custodiaTick();pomo.remaining=Math.max(0,Math.ceil((pomo.endsAt-Date.now())/1000));if(pomo.remaining<=0){advance(true);return;}render();SP.clepPill();}
/* build 181: a focus sprint marks In a session while the water runs, and gives the status back when it stops (src/presence.js, as Ingenium's
   pomoPresenceEnter and pomoPresenceLeave) */
function start(){if(pomo.running)return;pomo.running=true;cw.fresh=true;pomo.endsAt=Date.now()+pomo.remaining*1000;if(pomo.timer)clearInterval(pomo.timer);pomo.timer=setInterval(tick,1000);
  try{if(LV.presence)LV.presence.clepStarted(pomo.phase);}catch(e){}render();SP.clepPill();}
function stop(){var was=pomo.running;pomo.running=false;if(pomo.timer){clearInterval(pomo.timer);pomo.timer=null;}try{if(was&&LV.presence)LV.presence.clepStopped();}catch(e){}render();SP.clepPill();}
function toggleRun(){if(pomo.running)stop();else start();}
function reset(){stop();pomo.phase="focus";pomo.done=0;custodiaReset();pomo.remaining=phaseLen("focus");render();SP.clepPill();}
function skip(){
  if(pomo.phase==="focus"){pomo.done++;custodiaReset();pomo.phase=(pomo.done>=cfg().perSet)?"long":"short";}
  else{if(pomo.phase==="long")pomo.done=0;pomo.phase="focus";}
  pomo.remaining=phaseLen(pomo.phase);pomo.endsAt=Date.now()+pomo.remaining*1000;render();SP.clepPill();}
SP.clepRunning=function(){return pomo.running;};
SP.clepReset=reset;
/* build 179: the Clepsydra as Vesta's timer (the family's support module asks a timer for its state, a start, a pause, a stop and its card) */
SP.clep={state:function(){return {running:pomo.running,phase:pomo.phase==="focus"?"focus":"break",remaining:pomo.remaining,total:phaseLen(pomo.phase),focusLen:cfg().focusLen};},
  start:function(n){n=clamp(n,1,90,cfg().focusLen);if(n!==cfg().focusLen)LV.set("clepFocus",n);reset();start();},toggle:toggleRun,stop:reset,open:function(){SP.clockSheet();},
  /* build 181: the status steers the water (Ingenium's pomoSyncToPresence): a phase to run, or none to still it where it stands */
  pause:function(){stop();},sync:function(target){if(!target){if(pomo.running)stop();return;}if(pomo.phase!==target){pomo.phase=target;pomo.remaining=phaseLen(target);pomo.endsAt=Date.now()+pomo.remaining*1000;}start();render();SP.clepPill();},
  guardReset:function(){custodiaReset();}};
SP.clepTodayText=function(){return todayText();};
/* build 177: a length changed anywhere (the card, or a page of settings) reaches still water at once, as the card's own field does */
LV.on("settings",function(k){if(!pomo.running&&(k==="clepFocus"||k==="clepShort"||k==="clepLong")){pomo.remaining=phaseLen(pomo.phase);render();SP.clepPill();}});
/* the hourglass pressed: still running water, or open the card */
SP.clockPress=function(){if(pomo.running)reset();else SP.clockSheet();};

/* Custodia, the watch */
var cw={acc:0,lastMs:0,snoozed:false,extended:false,open:false,count:0,fresh:false};
function custodiaReset(){cw.acc=0;cw.snoozed=false;cw.extended=false;}
/* Ingenium counts one second a tick; a window laid aside can tick slowly, so the seconds are read from the clock, and the
   first tick after the water starts again counts one, so a pause never counts as focus. A gap of more than five minutes
   is a rest, and the count starts again, as in Ingenium. */
function custodiaTick(){var c=cfg();if(!c.guard)return;var now=Date.now(),step=1;
  if(cw.lastMs){var gap=now-cw.lastMs;if(gap>5*60000)custodiaReset();else if(!cw.fresh)step=Math.max(1,Math.round(gap/1000));}
  cw.fresh=false;cw.lastMs=now;cw.acc+=step;
  if(cw.acc>=c.limit*60&&!cw.open)custodiaPrompt();}
function custodiaMsg(){
  var M=[
    ["🧘",T("A long stretch of honest focus. Stand, roll the shoulders, and let the spine remember it is not furniture.","Un long moment de vraie concentration. Levez-vous, roulez les épaules, et rappelez à votre dos qu’il n’est pas un meuble.","Yon bon bout tan konsantrasyon toutbon. Leve kanpe, woule zepòl ou, epi fè do ou sonje li pa yon mèb.")],
    ["💧",T("The work will hold. Fetch a glass of water; hydration is scholarship maintenance.","Le travail tiendra. Allez chercher un verre d’eau ; boire, c’est entretenir l’esprit d’étude.","Travay la ap tann ou. Al pran yon vè dlo; bwè dlo se swen lespri etid la.")],
    ["👀",T("Give your eyes twenty seconds on something far away. They keep their own ledger.","Accordez à vos yeux vingt secondes sur quelque chose de lointain. Ils tiennent leurs propres comptes.","Bay je ou ven segonn sou yon bagay ki byen lwen. Yo kenbe pwòp kont pa yo.")],
    ["🍞",T("Minds run on meals as surely as on method. Eat something real before the next stretch.","L’esprit vit de repas autant que de méthode. Mangez quelque chose de vrai avant le prochain moment.","Lespri a bezwen manje osi byen ke metòd. Manje yon bon bagay anvan pwochen moman an.")],
    ["🚶",T("You have earned a pause. Walk to a window and back; thought travels better on moving legs.","Vous avez mérité une pause. Marchez jusqu’à une fenêtre et revenez ; la pensée voyage mieux sur des jambes en mouvement.","Ou merite yon poz. Mache rive bò yon fenèt epi tounen; panse yo mache pi byen lè janm yo ap mache.")],
    ["💧",T("Pause the page, not the progress. Water first; the paragraph will wait faithfully.","Mettez la page en pause, pas le progrès. De l’eau d’abord ; le paragraphe attendra fidèlement.","Kanpe paj la, pa pwogrè a. Dlo anvan; paragraf la ap tann ou fidèlman.")],
    ["🌅",T("Blink, look far, breathe once slowly. The screen has no claim on the horizon.","Clignez des yeux, regardez au loin, respirez une fois lentement. L’écran n’a aucun droit sur l’horizon.","Bat je ou, gade byen lwen, respire yon fwa dousman. Ekran an pa gen dwa sou orizon an.")],
    ["🍲",T("It is the body that carries the scholar. A proper bite now buys a clearer hour.","C’est le corps qui porte l’étudiant. Une vraie bouchée maintenant vaut une heure plus claire.","Se kò a ki pote moun k ap etidye a. Yon bon ti manje kounye a ba ou yon lè pi klè.")]];
  var hh=new Date().getHours();
  if(hh>=11&&hh<14&&(cw.count%2===1))return (cw.count%4===1)?M[3]:M[7];
  return M[(cw.count+new Date().getDate())%M.length];}
function custodiaTakeBreak(kind){pomo.phase=kind;pomo.remaining=phaseLen(kind);custodiaReset();custodiaClose();if(!pomo.running)start();else pomo.endsAt=Date.now()+pomo.remaining*1000;render();SP.clepPill();}
function custodiaClose(){cw.open=false;var n=$("clep-guard");if(n)n.remove();}
function custodiaPrompt(){if(cw.open)return;cw.open=true;cw.count++;var m=custodiaMsg(),c=cfg();
  var back=h("div.cust-back#clep-guard",{on:{click:function(e){if(e.target===back)custodiaClose();}}});
  var card=h("section.cust-card",{role:"dialog","aria-modal":"true","aria-labelledby":"clep-guard-t"},[
    h("div.cust-e",{"aria-hidden":"true",text:m[0]}),
    h("h3#clep-guard-t",{text:T("A pause, earned","Une pause bien méritée","Yon poz ou merite")}),
    h("p.cust-b",{text:m[1]}),
    h("div.cust-acts",null,[UI.key(T("Short break · ","Courte pause · ","Ti poz · ")+Math.round(phaseLen("short")/60)+" min",function(){custodiaTakeBreak("short");},"small primary"),
      UI.key(T("Long break · ","Longue pause · ","Gwo poz · ")+Math.round(phaseLen("long")/60)+" min",function(){custodiaTakeBreak("long");},"small primary")])]);
  var row2=h("div.cust-acts");
  if(!cw.snoozed)row2.appendChild(UI.key(T("Ten more minutes, then ask again","Dix minutes de plus, puis redemandez","Dis minit ankò, epi mande m ankò"),function(){cw.snoozed=true;cw.acc=Math.max(0,c.limit*60-600);custodiaClose();},"small ghost"));
  if(!cw.extended)row2.appendChild(UI.key(T("Two minutes to finish the thought","Deux minutes pour finir l’idée","De minit pou fini lide a"),function(){cw.extended=true;cw.acc=c.limit*60-120;custodiaClose();},"small ghost"));
  if(row2.childNodes.length)card.appendChild(row2);
  card.appendChild(h("p.cust-f",{text:T("Custodia watches the clock so you can forget it.","Custodia surveille l’heure pour que vous puissiez l’oublier.","Custodia ap veye lè a pou ou ka bliye l.")}));
  card.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();custodiaClose();}});
  back.appendChild(card);document.body.appendChild(back);
  setTimeout(function(){var k=card.querySelector(".key");if(k)try{k.focus({preventScroll:true});}catch(x){}},30);}

/* the card, as Ingenium's: the settings rows */
function num(key,label,d,min,max){var i=h("input.clep-num",{type:"number",min:String(min),max:String(max),value:String(clamp(S(key,d),min,max,d)),"aria-label":label,
  on:{change:function(){var v=clamp(i.value,min,max,clamp(S(key,d),min,max,d));i.value=String(v);LV.set(key,v);if(key==="clepGuardMin")custodiaReset();if(!pomo.running)pomo.remaining=phaseLen(pomo.phase);render();SP.clepPill();}}});
  return h("label.clep-row",null,[h("span.pr-label",{text:label}),i]);}
function tgl(key,label,d,after){var b=h("button.clep-tgl",{type:"button"});
  function paint(){var on=S(key,d)!==false;b.textContent=on?T("On","Oui"):T("Off","Non");b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");}
  paint();b.addEventListener("click",function(){LV.set(key,!(S(key,d)!==false));paint();SP.clepPill();if(after)after();});
  return h("div.clep-row",null,[h("span.pr-label",{text:label}),b]);}
SP.clockSheet=function(){today();
  var ring=h("div.clep-ringwrap",{html:'<svg viewBox="0 0 200 200" width="188" height="188" aria-hidden="true"><circle class="clep-track" cx="100" cy="100" r="90" fill="none" stroke-width="9"></circle>'
    +'<circle id="clep-ring-fg" class="clep-arc" cx="100" cy="100" r="90" fill="none" stroke-width="9" stroke-linecap="round" transform="rotate(-90 100 100)" stroke-dasharray="'+RING+'" stroke-dashoffset="0"></circle>'
    +'<text id="clep-time" x="100" y="98" text-anchor="middle" dominant-baseline="central" class="clep-t"></text><text id="clep-phase" x="100" y="134" text-anchor="middle" class="clep-ph"></text></svg>'});
  var sheet=null;
  var go=UI.key(pomo.running?T("Pause","Pause","Poz"):T("Start","Démarrer","Kòmanse"),function(){toggleRun();if(pomo.running&&sheet)sheet.close();},"primary clep-flex",{id:"clep-go"});
  var body=[h("p.clep-tag",{text:T("Work in focused sprints, with breaks between.","Travaillez par séances concentrées, avec des pauses entre elles.","Travay pa ti moman konsantrasyon, ak poz ant yo.")}),ring,
    h("div.clep-dots#clep-dots"),
    h("div.clep-ctl",null,[go,UI.key(T("Reset","Réinitialiser","Rekòmanse"),reset,"",{id:"clep-reset"}),UI.key(T("Skip","Passer","Sote"),skip,"",{id:"clep-skip"})]),
    h("p.clep-today#clep-today"),
    h("div.clep-rule"),
    h("div.clep-set-head",{text:T("Settings","Réglages")}),
    num("clepFocus",T("Focus","Concentration","Konsantrasyon"),25,1,90),num("clepShort",T("Short break","Courte pause"),5,1,30),num("clepLong",T("Long break","Longue pause"),15,1,60),
    num("clepEvery",T("Sessions before a long break","Séances avant une longue pause","Seyans anvan yon gwo poz"),4,1,8),
    tgl("clepChime",T("Chime","Carillon","Ti son"),true,function(){if(cfg().sound)chime();}),tgl("clepAuto",T("Auto-start next","Enchaîner la suivante","Kòmanse pwochen an otomatikman"),true),
    tgl("clepLive",T("Live countdown on the hourglass","Décompte en direct sur le sablier","Kont a rebou an dirèk sou sablye a"),true),
    h("div.clep-rule"),
    h("div.clep-set-head",{text:T("Custodia · the watch","Custodia · la veille","Custodia · siveyans lan")}),
    tgl("clepGuard",T("Guard my focus stretches","Veiller sur mes longues séances","Veye lè m travay twò lontan"),true,function(){if(!cfg().guard)custodiaReset();}),
    num("clepGuardMin",T("Speak after this many minutes","Parler après tant de minutes","Pale apre kantite minit sa a"),50,5,240)];
  sheet=UI.sheet({title:T("Clepsydra","Clepsydre","Klepsid"),center:true,cls:"clep-card",body:body,focus:"#clep-go"});
  render();};
SP.clepPill();
})();
