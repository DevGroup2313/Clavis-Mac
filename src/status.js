/* CLAVIS · STATUS (build 124): the "Online" key opens Ingenium's Status panel.
   Her words (26 November 2026): "I want the "Online" button from the top bar of Clavis to be clickable and have the same functions and similar
   drop down panel as the "Status" button from Ingenium and its sign-in/sign-out system as well as the encrypted end-to-end security system and
   recovery system." The panel says, in plain words: whether this device is online and what Clavis sends when it is; who is signed in (or that
   this is a guest, with no profile on this device); whether what Clavis keeps is sealed, and how; and it holds the keys: protect this copy
   with a sign-in, lock now, sign out, change the password, show the recovery phrase, how soon it locks itself, and turn protection off.
   The lock itself is src/lock.js, which runs before the app. */
(function(){
"use strict";
var LV=window.LV,UI=LV.ui,h=LV.h,T=LV.T;
function L(){return window.__cvLock||null;}
function st(){var l=L();return l?l.state():{guest:true,on:false,user:"",idle:0,iter:0,since:0,can:false};}
var IDLES=[[5,T("5 minutes","5 minutes","5 minit")],[15,T("15 minutes","15 minutes","15 minit")],[30,T("30 minutes","30 minutes","30 minit")],[60,T("1 hour","1 heure","1 èdtan")],[0,T("Never","Jamais","Janm")]];
function clock(ms){if(!ms)return "";try{return new Date(ms).toLocaleTimeString(LV.loc(),{hour:"2-digit",minute:"2-digit"});}catch(e){return "";}}
function row(icon,title,line,extra){return h("section.st-row",null,[h("div.st-i",{"aria-hidden":"true",text:icon}),h("div.st-b",null,[h("h3.st-h",{text:title}),h("p.st-l",{text:line})].concat(extra||[]))]);}
function body(){var s=st(),online=LV.online(),l=L(),out=[];
  out.push(row(online?"◉":"○",online?T("Online","En ligne","Sou entènèt"):T("Offline","Hors ligne","San entènèt"),
    online?T("This device has a connection. Clavis asks only the sources you choose, only when you search, and sends nothing about you.","Cet appareil est connecté. Clavis n’interroge que les sources que vous choisissez, seulement quand vous cherchez, et n’envoie rien sur vous.","Aparèy sa a gen koneksyon. Clavis mande sèlman sous ou chwazi yo, sèlman lè w ap chèche, e li pa voye anyen sou ou.")
      :T("This device has no connection. Everything you keep still opens and can be searched here.","Cet appareil n’est pas connecté. Tout ce que vous gardez s’ouvre encore et peut être cherché ici.","Aparèy sa a pa gen koneksyon. Tout sa ou kenbe toujou louvri e ou ka chèche yo isit la.")));
  if(s.guest){
    out.push(row("◇",T("Guest","Invité","Envite"),T("No profile on this device: Clavis opens without a sign-in, and what it keeps here is not sealed.","Aucun profil sur cet appareil : Clavis s’ouvre sans connexion, et ce qu’il garde ici n’est pas scellé.","Pa gen pwofil sou aparèy sa a: Clavis louvri san koneksyon, e sa li kenbe isit la pa sele."),
      [h("div.st-keys",null,[UI.key(T("Protect this copy with a sign-in…","Protéger cette copie par une connexion…","Pwoteje kopi sa a ak yon koneksyon…"),function(){if(l)l.setup();},"small primary",{id:"st-protect"})])]));
    out.push(row("○",T("Protection: off","Protection : désactivée","Pwoteksyon: pa aktive"),T("With a sign-in, your library, history, notes, sources and settings are sealed on this device with AES-256-GCM, opened only by your password or your ten-word recovery phrase, as Ingenium seals its desk.","Avec une connexion, votre bibliothèque, votre historique, vos notes, vos sources et vos réglages sont scellés sur cet appareil avec AES-256-GCM, ouverts seulement par votre mot de passe ou votre phrase de récupération de dix mots, comme Ingenium scelle son bureau.","Avèk yon koneksyon, bibliyotèk, istwa, nòt, sous ak reglaj ou yo sele sou aparèy sa a ak AES-256-GCM, louvri sèlman ak modpas ou oswa fraz rekiperasyon dis mo ou, jan Ingenium sele biwo li.")));
  }else{
    out.push(row("◆",T("Signed in as ","Connecté en tant que ","Konekte kòm ")+s.user,(s.since?T("Since ","Depuis ","Depi ")+clock(s.since)+". ":"")+T("Clavis locks itself after the time chosen below with nothing done; it opens again with your password.","Clavis se verrouille après le temps choisi ci-dessous sans activité ; il s’ouvre de nouveau avec votre mot de passe.","Clavis fèmen tèt li apre tan ou chwazi anba a si anyen pa fèt; li louvri ankò ak modpas ou."),
      [h("div.st-keys",null,[UI.key(T("Lock now","Verrouiller maintenant","Fèmen kounye a"),function(){if(l)l.lockNow();},"small primary",{id:"st-lock"}),
        UI.key(T("Sign out","Se déconnecter","Dekonekte"),function(){if(l)l.lockNow();},"small",{id:"st-signout"})])]));
    var sel=h("select.field",{id:"st-idle","aria-label":T("Lock after","Verrouiller après","Fèmen apre")},IDLES.map(function(x){return h("option",{value:String(x[0]),selected:x[0]===s.idle,text:x[1]});}));
    sel.addEventListener("change",function(){if(l)l.setIdle(+sel.value);});
    out.push(row("◈",T("Protection: on","Protection : activée","Pwoteksyon: aktive"),T("Sealed with AES-256-GCM under a 256-bit key held only in memory; your password is stretched with PBKDF2-SHA-256 (","Scellé avec AES-256-GCM sous une clé de 256 bits gardée seulement en mémoire ; votre mot de passe est étiré avec PBKDF2-SHA-256 (","Sele ak AES-256-GCM anba yon kle 256 bit ki rete sèlman nan memwa; modpas ou etire ak PBKDF2-SHA-256 (")+(s.iter||0).toLocaleString(LV.loc())+T(" rounds); a ten-word recovery phrase opens it too. Your library, history, notes, sources and settings are sealed on this device."," tours) ; une phrase de récupération de dix mots l’ouvre aussi. Votre bibliothèque, votre historique, vos notes, vos sources et vos réglages sont scellés sur cet appareil."," tou); yon fraz rekiperasyon dis mo louvri l tou. Bibliyotèk, istwa, nòt, sous ak reglaj ou yo sele sou aparèy sa a."),
      [h("label.st-idle",null,[h("span",{text:T("Lock after","Verrouiller après","Fèmen apre")}),sel]),
       h("div.st-keys",null,[UI.key(T("Change the password…","Changer le mot de passe…","Chanje modpas la…"),function(){if(l)l.changePassword();},"small",{id:"st-change"}),
        UI.key(T("Show the recovery phrase…","Montrer la phrase de récupération…","Montre fraz rekiperasyon an…"),function(){if(l)l.showRecovery();},"small",{id:"st-phrase"}),
        UI.key(T("Turn protection off…","Désactiver la protection…","Retire pwoteksyon an…"),function(){if(l)l.disable();},"small ghost",{id:"st-off"})])]));}
  if(!s.can)out.push(h("p.small.muted",{text:T("This browser gives no web cryptography here, so a sign-in cannot be set up in it.","Ce navigateur n’offre pas ici la cryptographie du web, donc une connexion ne peut pas y être créée.","Navigatè sa a pa bay kriptografi entènèt la isit la, kidonk yo pa ka kreye yon koneksyon ladan l.")}));
  return out;}
var box=null;
function open(){box=h("div.st-panel",{id:"st-panel"},body());UI.sheet({title:T("Status","Statut","Estati"),body:[box]});}
function redraw(){if(box&&box.isConnected){LV.clear(box);body().forEach(function(n){box.appendChild(n);});}
  var n=document.getElementById("net");if(n){var s=st();n.setAttribute("data-lock",s.on?"1":"0");n.setAttribute("data-tip",s.on?T("Status: signed in as ","Statut : connecté en tant que ","Estati: konekte kòm ")+s.user:T("Status: guest, nothing sealed","Statut : invité, rien de scellé","Estati: envite, anyen pa sele"));}}
if(L())L().on(redraw);
window.addEventListener("online",redraw);window.addEventListener("offline",redraw);
LV.status={open:open,redraw:redraw,state:st};
})();
