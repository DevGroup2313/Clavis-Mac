/* CLAVIS · AT THE DESK (build 181): the family's status, its Time report, the Clepsydra and Custodia, and the sign-in, inside the Online
   key's Status panel, as Ingenium's "At the desk" key on its top bar holds them.
   Her words (29 November 2026): "I also want the the full "At the desk" status bar and panel added into the Online-Status panel on Clavis'
   top bar along with Custodia snd Clepsydra's entire system from both Carpe Diem and Ingenium." and "The sign-in/sign-out settings and
   function should also be wired into the Online panel on the top bar buttonto match Ingenium's top bar "At the desk" button. I want full
   and complete parity with Ingenium please."
   Carried part for part from Ingenium's page (PRESENCE, presenceAccrue, setPresence, pomoSyncToPresence, pomoPresenceEnter and Leave,
   openPresenceMenu, openPresenceReport) and from Carpe Diem's (the same, with its French), in Clavis's colours and its three languages:
   - Five statuses, each with its line: At the desk (Here and open to the day), Stepped away (A short pause; back soon), Deep in study
     (Focused; best left undisturbed), In a session (In a class or a meeting), Out of session (Done for the day). Each wears a dot in
     Clavis's own colours, never green or red: Wisteria, champagne, garnet, a deeper garnet, and a graphite ring for Out of session.
   - The status bar: first in the Status panel, the status with its dot and its time today, and the Clepsydra's minutes while the water
     runs; pressed, it shows the whole of this part. The Online key wears the status's dot at its corner, and says the status aloud.
   - The time in each status is gathered quietly on this device while Clavis is open, minute by minute (a gap of more than five minutes,
     a closed or sleeping window, is not counted), for the Time report: today and the last seven days, a bar for each status and the
     tracked total. It is kept under clavis_presence for 120 days, so a sign-in seals it with everything else.
   - Sync with Clepsydra: Deep in study runs Focus and Stepped away a short break; At the desk and Out of session stop the clock. Without
     it, At the desk and Out of session still stop running water, as in Ingenium. A focus sprint marks In a session while it runs and
     gives the status back when it stops (and when Clavis opens again after closing in the middle of one).
   - The Clepsydra and Custodia, the watch, as the Clepsydra's own card has them (src/side.js); and the sign-in: Who is using Clavis,
     Lock Clavis and Sign out (src/lock.js), and Manage the sign-in, which is the Protection part. Without a sign-in, Sign out says that
     nothing can be sealed and offers the sign-in first; it never pretends (Ingenium's r344). */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,UI=LV.ui;
var K="clavis_presence",GAP=5*60*1000,KEEP_DAYS=120,IDS=["available","away","busy","meeting","ooo"];
function load(){try{var o=JSON.parse(localStorage.getItem(K)||"null");return o&&typeof o==="object"&&!Array.isArray(o)?o:{};}catch(e){return {};}}
var P=load();if(!P.log||typeof P.log!=="object"||Array.isArray(P.log))P.log={};
function save(){try{localStorage.setItem(K,JSON.stringify(P));}catch(e){}}
function LIST(){return [
  {id:"available",name:T("At the desk","À mon bureau","Sou biwo a"),tip:T("Here and open to the day","Ici, ouvert à la journée","Isit la, louvri pou jounen an")},
  {id:"away",name:T("Stepped away","Absent un moment","Soti yon ti moman"),tip:T("A short pause; back soon","Une courte pause ; de retour bientôt","Yon ti poz; m ap tounen talè")},
  {id:"busy",name:T("Deep in study","En pleine étude","Plonje nan etid"),tip:T("Focused; best left undisturbed","Concentré ; à ne pas déranger","Konsantre; pito pa deranje m")},
  {id:"meeting",name:T("In a session","En séance","Nan yon seyans"),tip:T("In a class or a meeting","En cours ou en réunion","Nan yon kou oswa yon reyinyon")},
  {id:"ooo",name:T("Out of session","Hors séance","Andeyò seyans"),tip:T("Done for the day","Fini pour aujourd’hui","Fini pou jodi a")}];}
function cur(){return IDS.indexOf(P.id)>=0?P.id:"available";}
function def(id){var l=LIST();for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return l[0];}
function dayKey(off){var d=new Date();if(off)d.setDate(d.getDate()-off);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function prune(){var ks=Object.keys(P.log).sort();while(ks.length>KEEP_DAYS)delete P.log[ks.shift()];}
/* Ingenium's presenceAccrue: the seconds since the last count go to the status held, unless the gap says Clavis was closed or asleep */
function accrue(){var now=Date.now();if(!P.since){P.since=now;return;}var gap=now-P.since;
  if(gap>GAP||gap<0){P.since=now;return;}if(gap<1000)return;
  var k=dayKey(),d=P.log[k]||(P.log[k]={});d[cur()]=(d[cur()]||0)+Math.round(gap/1000);P.since=now;prune();}
function live(id){if(cur()!==id||!P.since)return 0;var s=(Date.now()-P.since)/1000;return s>0&&s<GAP/1000?s:0;}
function today(id){return ((P.log[dayKey()]||{})[id]||0)+live(id);}
function week(){var w={};IDS.forEach(function(id){var n=0;for(var i=0;i<7;i++)n+=(P.log[dayKey(i)]||{})[id]||0;w[id]=n+live(id);});return w;}
/* Ingenium's presFmtDur ("1h 05m", "12m 03s", "45s"), in words every language here reads alike */
function dur(sec){sec=Math.max(0,Math.round(sec||0));var hh=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;
  if(hh>0)return hh+" h "+String(m).padStart(2,"0")+" min";if(m>0)return m+" min "+String(s).padStart(2,"0")+" s";return s+" s";}

/* ---------- the status, and the Clepsydra it steers ---------- */
var driving=false;
function clep(){var s=LV.support;return s&&s.clep||null;}
function running(){var c=clep();try{return !!(c&&c.state().running);}catch(e){return false;}}
/* Ingenium's setPresence */
function set(id){if(IDS.indexOf(id)<0)return;accrue();P.id=id;P.since=Date.now();if(!driving)P.byClock=false;save();paint();
  if(!driving&&P.sync)sync(id);
  if(!driving&&!P.sync&&(id==="available"||id==="ooo")&&running())clep().pause();
  LV.emit("presence",id);}
/* Ingenium's pomoSyncToPresence: Deep in study and In a session run Focus, Stepped away a short break; the others stop the clock */
function sync(id){var c=clep();if(c&&c.sync)c.sync(id==="busy"||id==="meeting"?"focus":id==="away"?"short":null);}
/* Ingenium's pomoPresenceEnter and Leave: a focus sprint marks In a session, and gives the status back when the water stops */
function clepStarted(phase){if(phase!=="focus"||cur()==="meeting")return;P.prev=cur();driving=true;try{set("meeting");P.byClock=true;save();}finally{driving=false;}}
function clepStopped(){if(cur()!=="meeting")return;var back=P.prev||"available";driving=true;try{set(back);}finally{driving=false;P.prev=null;P.byClock=false;save();}}

/* ---------- what shows it: the Online key's dot, and the status bar in the Status panel ---------- */
function name(){return def(cur()).name;}
function line(){return dur(today(cur()))+" "+T("today","aujourd’hui","jodi a");}
function clockLine(st){if(!st)return "";var m=Math.max(1,Math.ceil(st.remaining/60));
  if(st.running)return (st.phase==="focus"?T("Focus","Concentration","Konsantrasyon"):T("Break","Pause","Poz"))+" · "+T(m+" min left",m+" min "+(m===1?"restante":"restantes"),m+" min ki rete",m===1?LV.w("one min left"):LV.w("{0} min left",m));
  return T("Still","À l’arrêt","Kanpe")+" · "+(st.phase==="focus"?T("Focus","Concentration","Konsantrasyon"):T("Break","Pause","Poz"))+" "+fmt(st.remaining);}
function fmt(s){s=Math.max(0,s|0);var m=Math.floor(s/60),ss=s%60;return m+":"+(ss<10?"0":"")+ss;}
function dot(id,cls){return h("span.pd-dot"+(cls?"."+cls:""),{"aria-hidden":"true","data-pres":id});}
function badge(){return h("i.net-pres",{"aria-hidden":"true","data-pres":cur()});}
function paint(){var n=document.getElementById("net");if(n){var b=n.querySelector(".net-pres");if(!b){b=badge();n.appendChild(b);}b.setAttribute("data-pres",cur());}
  var bar=document.getElementById("cs-t-desk");if(bar)fillBar(bar);
  if(LV.status&&LV.status.redraw)LV.status.redraw();}
function fillBar(b){var d=def(cur()),c=clep(),st=null;try{st=c?c.state():null;}catch(e){}
  LV.clear(b);b.setAttribute("data-pres",d.id);
  /* a space between the parts (not drawn in the bar's row), so its words never run together where they are read as text */
  [dot(d.id,"big"),h("span.pd-bt",null,[h("b",{text:d.name})," ",h("small",{id:"pd-bar-line",text:line()})]),
    st&&st.running?h("span.pd-clock",{id:"pd-bar-clock",text:clockLine(st)}):null,h("span.pd-chev",{"aria-hidden":"true",text:"▾"})].forEach(function(n){if(n){if(b.childNodes.length)b.appendChild(document.createTextNode(" "));b.appendChild(n);}});
  b.setAttribute("aria-label",T("Your status: ","Votre statut : ","Estati ou: ")+d.name+", "+line()+(st&&st.running?", "+clockLine(st):""));}
function bar(on,press){var b=UI.key([],press,"pd-bar",{id:"cs-t-desk","aria-pressed":on?"true":"false","aria-controls":"cs-pane","data-part":"desk",
  "data-tip":T("Your status: change it, link it to the Clepsydra, see the time report, or lock and sign out","Votre statut : le changer, le lier à la Clepsydre, voir le rapport du temps, ou verrouiller et se déconnecter","Estati ou: chanje l, mare l ak Klepsid la, gade rapò tan an, oswa fèmen epi dekonekte")});
  fillBar(b);return b;}
/* the Clepsydra's every second reaches the bar and the panel's line while they show, and nothing else */
function clepTick(){var c=clep(),st=null;try{st=c?c.state():null;}catch(e){}if(!st)return;
  var k=document.getElementById("pd-bar-clock"),b=document.getElementById("cs-t-desk");
  if(b&&(!!k)!==!!st.running)fillBar(b);else if(k)k.textContent=clockLine(st);
  var l=document.getElementById("pd-clep-line");if(l)l.textContent=clockLine(st);}

/* ---------- the part in the Status panel ---------- */
var VIEW="list",ARMED=false;
function pane(x){if(VIEW==="report")return report(x);accrue();save();
  var d=def(cur()),out=x.head(T("Your status","Votre statut","Estati ou"),T("Time in each status is gathered quietly for the Time report.","Le temps de chaque statut est compté discrètement pour le rapport du temps.","Tan ou pase nan chak estati konte an silans pou rapò tan an."));
  var list=h("div.pd-list",{role:"group","aria-label":T("Your status","Votre statut","Estati ou"),on:{keydown:rove}});
  LIST().forEach(function(s){var on=s.id===d.id;
    list.appendChild(h("button.pd-row",{type:"button",id:"pd-"+s.id,"aria-pressed":on?"true":"false","data-pres":s.id,on:{click:function(){set(s.id);x.repaint("#pd-"+s.id);}}},
      [dot(s.id),h("span.pd-col",null,[h("b",{text:s.name}),h("small",{text:s.tip})]),h("span.pd-tick",{"aria-hidden":"true",text:on?"✓":""})]));});
  out.push(list);
  out.push(x.choice("pd-sync",T("Sync with Clepsydra","Synchroniser avec la Clepsydre","Senkronize ak Klepsid la"),[["0",T("Off","Non","Non")],["1",T("On","Oui","Wi")]],P.sync?"1":"0",
    function(v){P.sync=v==="1";save();if(P.sync)sync(cur());x.repaint("#pd-sync .key[data-v='"+v+"']");},
    T("Deep in study runs Focus and Stepped away a short break. At the desk and Out of session stop the clock.","En pleine étude lance la concentration, et Absent un moment une courte pause. À mon bureau et Hors séance arrêtent l’horloge.","Plonje nan etid lanse konsantrasyon, e Soti yon ti moman yon ti poz. Sou biwo a ak Andeyò seyans kanpe revèy la.")));
  out.push(x.keys([UI.key("⏱ "+T("Time report (day and week)","Rapport du temps (jour et semaine)","Rapò tan (jou ak semèn)"),function(){VIEW="report";x.repaint("#pd-back");},"small",{id:"pd-report"})]));
  /* the Clepsydra, as its card has it */
  var c=clep(),st=null;try{st=c?c.state():null;}catch(e){}
  if(st){out.push(h("div.cs-gh",{text:T("The Clepsydra","La Clepsydre","Klepsid la")}));
    out.push(h("p.cs-note",{id:"pd-clep-line",text:clockLine(st)}),h("p.cs-tip",{id:"pd-clep-today",text:LV.support.clepTodayText?LV.support.clepTodayText():""}));
    out.push(x.keys([UI.key(st.running?T("Pause","Pause","Poz"):T("Start","Démarrer","Kòmanse"),function(){c.toggle();x.repaint("#pd-clep-go");},"small primary",{id:"pd-clep-go"}),
      UI.key(T("Reset","Réinitialiser","Rekòmanse"),function(){c.stop();x.repaint("#pd-clep-reset");},"small",{id:"pd-clep-reset"}),
      UI.key(T("Open the Clepsydra…","Ouvrir la Clepsydre…","Louvri Klepsid la…"),function(){c.open();},"small ghost",{id:"pd-clep-open"})]));
    /* Custodia, the watch */
    out.push(h("div.cs-gh",{text:T("Custodia · the watch","Custodia · la veille","Custodia · siveyans lan")}));
    out.push(x.choice("pd-guard",T("Guard my focus stretches","Veiller sur mes longues séances","Veye lè m travay twò lontan"),[["0",T("Off","Non","Non")],["1",T("On","Oui","Wi")]],LV.S.clepGuard!==false?"1":"0",
      function(v){LV.set("clepGuard",v==="1");if(c.guardReset)c.guardReset();},
      T("After a long unbroken stretch of focus, Custodia offers a pause: a short or a long break, or a few minutes more to finish the thought. It never locks you out.","Après une longue séance sans interruption, Custodia propose une pause : courte ou longue, ou quelques minutes de plus pour finir l’idée. Elle ne vous enferme jamais dehors.","Apre yon bon bout tan konsantrasyon san kanpe, Custodia ofri yon poz: yon ti poz oswa yon gwo poz, oswa kèk minit ankò pou fini lide a. Li pa janm fèmen pòt la sou ou.")));
    var mins=h("input.field.pd-num",{id:"pd-guard-min",type:"number",min:"5",max:"240",inputmode:"numeric",value:String(Math.max(5,Math.min(240,Math.round(+LV.S.clepGuardMin||50)))),
      "aria-label":T("Speak after this many minutes","Parler après tant de minutes","Pale apre kantite minit sa a")});
    mins.addEventListener("change",function(){var v=Math.round(+mins.value);if(!isFinite(v))v=50;v=Math.max(5,Math.min(240,v));mins.value=String(v);LV.set("clepGuardMin",v);if(c.guardReset)c.guardReset();});
    out.push(h("label.pd-min",{"for":"pd-guard-min"},[h("span",{text:T("Speak after this many minutes","Parler après tant de minutes","Pale apre kantite minit sa a")}),mins]));
    out.push(h("p.cs-tip",{text:T("Custodia watches the clock so you can forget it.","Custodia surveille l’heure pour que vous puissiez l’oublier.","Custodia ap veye lè a pou ou ka bliye l.")}));}
  /* who is using Clavis: the sign-in, Lock Clavis and Sign out */
  var s=LV.status.state(),l=window.__cvLock||null;
  out.push(h("div.cs-gh",{text:T("Who is using Clavis","Qui utilise Clavis","Kiyès k ap sèvi ak Clavis")}));
  if(!s.guest){
    out.push(h("div.pd-who",{id:"pd-who"},[h("span.pd-mk",{"aria-hidden":"true",text:String(s.user||"?").charAt(0).toUpperCase()})," ",h("b",{text:s.user||""})," ",h("small",{text:T("In use","En cours","Ap sèvi")})]));
    out.push(x.keys([UI.key(T("Lock Clavis","Verrouiller Clavis","Fèmen Clavis"),function(){if(l)l.lockNow("lock");},"small primary",{id:"pd-lock"}),
      UI.key(T("Sign out","Se déconnecter","Dekonekte"),function(){if(l)l.lockNow("out");},"small",{id:"pd-out"}),
      UI.key(T("Manage the sign-in…","Gérer la connexion…","Jere koneksyon an…"),function(){x.go("protect");},"small ghost",{id:"pd-manage"})]));
    out.push(h("p.cs-tip",{text:T("Lock Clavis seals everything here and asks for your password to open it again. Sign out does the same and leaves your profile: Clavis starts again at its door, signed out.","Verrouiller Clavis scelle tout ici et demande votre mot de passe pour rouvrir. Se déconnecter fait de même et quitte votre profil : Clavis recommence à sa porte, déconnecté.","Fèmen Clavis sele tout bagay isit la e li mande modpas ou pou louvri l ankò. Dekonekte fè menm bagay la e li kite pwofil ou: Clavis rekòmanse devan pòt li, dekonekte.")}));}
  else{
    out.push(h("div.pd-who.guest",{id:"pd-who"},[h("span.pd-mk",{"aria-hidden":"true",text:"·"})," ",h("b",{text:T("Guest","Invité","Envite")})," ",h("small",{text:T("No sign-in: nothing kept here is sealed","Sans connexion : rien de ce qui est gardé ici n’est scellé","San koneksyon: anyen ki kenbe isit la pa sele")})]));
    out.push(x.keys([UI.key(T("Protect this copy with a sign-in…","Protéger cette copie par une connexion…","Pwoteje kopi sa a ak yon koneksyon…"),function(){if(l)l.setup();},"small primary",{id:"pd-protect",disabled:!s.can}),
      UI.key(T("Sign out","Se déconnecter","Dekonekte"),function(){ARMED=true;x.repaint("#pd-out");},"small",{id:"pd-out","aria-expanded":ARMED?"true":"false"})]));
    if(ARMED)out.push(h("p.cs-note",{id:"pd-out-note",role:"status",text:T("Without a sign-in there is nothing to seal, so Clavis cannot sign you out. Protect this copy with a sign-in first; Sign out then seals everything until you sign in again.","Sans connexion il n’y a rien à sceller : Clavis ne peut donc pas vous déconnecter. Protégez d’abord cette copie par une connexion ; Se déconnecter scellera alors tout jusqu’à votre retour.","San koneksyon pa gen anyen pou sele, kidonk Clavis pa ka dekonekte w. Pwoteje kopi sa a ak yon koneksyon anvan; apre sa Dekonekte ap sele tout bagay jiskaske ou konekte ankò.")}));}
  return out;}
/* the arrows move between the statuses (Home and End to the first and the last); a press or Enter chooses */
function rove(e){var k=e.key;if(["ArrowDown","ArrowUp","ArrowRight","ArrowLeft","Home","End"].indexOf(k)<0)return;
  var rows=LV.qsa(".pd-row",e.currentTarget),i=rows.indexOf(document.activeElement);if(i<0)return;e.preventDefault();
  var j=k==="Home"?0:k==="End"?rows.length-1:(i+(k==="ArrowDown"||k==="ArrowRight"?1:-1)+rows.length)%rows.length;try{rows[j].focus({preventScroll:true});}catch(x){}}
/* Ingenium's openPresenceReport: today and the last seven days, a bar for each status, the tracked total */
function report(x){accrue();save();
  var out=x.head("⏱ "+T("Time at the desk","Le temps à mon bureau","Tan sou biwo a"),T("Counted on this device while the app is open.","Compté sur cet appareil pendant que l’application est ouverte.","Konte sou aparèy sa a pandan aplikasyon an louvri."));
  function section(id,title,tot){var grand=0;IDS.forEach(function(k){grand+=tot[k]||0;});
    var rows=LIST().map(function(s){var v=tot[s.id]||0;return h("div.pd-rrow",{"data-pres":s.id},[dot(s.id),h("span.pd-rn",{text:s.name}),
      h("span.pd-rbar",{"aria-hidden":"true"},h("i",{style:{width:(grand?Math.round(v/grand*100):0)+"%"}})),h("span.pd-rv",{text:dur(v)})]);});
    return h("section.pd-rsec",{id:id,"aria-label":title},[h("div.cs-gh",{text:title})].concat(rows,[h("p.pd-total",{text:T("Tracked total: ","Total suivi : ","Total swiv: ")+dur(grand)})]));}
  var td={};IDS.forEach(function(k){td[k]=today(k);});
  out.push(section("pd-r-today",T("Today","Aujourd’hui","Jodi a"),td),section("pd-r-week",T("Last 7 days","Les 7 derniers jours","7 dènye jou yo"),week()));
  out.push(x.keys([UI.key(T("Back to your status","Retour à votre statut","Tounen nan estati ou"),function(){VIEW="list";x.repaint("#pd-report");},"small",{id:"pd-back"})]));
  return out;}

/* the count goes on minute by minute while Clavis is open, and is written down when the window is laid aside or closed */
setInterval(function(){accrue();save();var b=document.getElementById("pd-bar-line");if(b)b.textContent=line();},60000);
document.addEventListener("visibilitychange",function(){accrue();save();});
window.addEventListener("pagehide",function(){accrue();save();});
accrue();save();
/* a sprint that was running when Clavis closed has stopped: the status it took is given back */
setTimeout(function(){if(P.byClock&&cur()==="meeting"&&!running())clepStopped();},0);
LV.presence={current:cur,name:name,list:LIST,set:set,badge:badge,bar:bar,pane:pane,line:line,today:today,week:week,dur:dur,accrue:accrue,
  clepStarted:clepStarted,clepStopped:clepStopped,clepTick:clepTick,reset:function(){VIEW="list";ARMED=false;},
  sync:function(){return !!P.sync;},setSync:function(on){P.sync=!!on;save();if(P.sync)sync(cur());}};
})();
