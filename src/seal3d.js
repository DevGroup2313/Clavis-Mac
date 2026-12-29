/* CLAVIS · THE SEAL, IN LAYERS. The seal is four pictures stacked in depth (the plate with its name and date, the rays,
   the gold key, and the star set in the key's bow), drawn by tools/clavis_seal.py and carried inside the page. Its layers stand
   at their own depths, so the seal tilts towards the pointer with the key and its star above the plate; with Motion at Full it
   arrives with a spring, sways when left alone, turns its rays slowly and lets the key float. Calm slows it; Still, and a device
   that asks for less motion, keep it still.
   Build 108. Her words (22 November 2026): "The logo on the top left corner of Clavis' Home page and the app's main logo do not
   look the same at all ... please make the logo buttons into real clickable 3D buttons that is animated when I hover and click on
   them. I want them to basically be digital fidget spinner buttons like all of my other apps animated logo buttons." So:
   - The bar wears the same layered seal as Home, at its own size, never the bold mark: one long slim key everywhere.
   - Every seal is the family's fidget button, as Ingenium's seal key is (R175's flourishes, played as r290 plays them): under a
     mouse it lifts, its light comes up behind it; pressed, it sinks; let go, it knocks and ripples; each press plays one of the
     flourishes (a spin, a pulse, a hop, a wobble, a twirl or a heartbeat, never the same twice running, and every seventh press
     the grand one), with its gold light. In a spin the key and its star turn one way and the plate with its name the other.
   - It makes no sound (her words: "that sound fits exactly nowhere").
   - No light sweeps across it and nothing glints on it at rest: her words, "remove the weird glow that flickers across the
     button from the Introduction door". The light comes only when it is touched.
   The seal in the bar is a button of its own beside the name, so pressing it plays and never leaves the page; the name goes home. */
(function(){
"use strict";
var LV=window.LV,UI=LV.ui,h=LV.h;
var LAYERS=(window.LV_SEALS&&LV_SEALS.layers)||["plate","rays","key","star"];
function src(part){var S=window.LV_SEALS||{},d=LV.night()?S.night:S.day;return (d&&d[part])||"";}
function still(){return LV.S.motion==="still"||(LV.S.motion!=="full"&&window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);}
function layer(k){return h("img.s3-l.s3-"+k,{src:src(k),alt:"",draggable:"false",decoding:"sync"});}
/* build 118. Her words (27 November 2026): "The logo has a weird animation on the introduction door, it has a weird blur on it and
   gradually layers on and it looks bad, please remove this animation and do it properly." The seal no longer springs in (the 3D layers
   were flattened and blurred while it grew), the door no longer rises in under it, and the loading page no longer fades its own logo
   over it. Its four pictures are decoded first and shown together, so it never builds up layer by layer: a seal is held out of sight
   only until its layers are ready (once per look, day or night; a moment at most), then stands whole. */
var READY={};
/* build 126. Her words (27 November 2026): "Clavis' logo still layers on on both the introduction door and the app's header. I want you to fix
   that and also remove the blur on the logo, it is still there on the app." The astrolabe is drawn, not pictured: its four parts now lie in
   one plane with no soft shadows (src/clavis.css, build 126), so the page paints it in one piece, sharp. It is held out of sight only
   while the typeface of its hours is made ready (the first time, a moment at most), so its numerals never change under the eye; the
   wait for pictures is kept for a seal drawn from pictures. */
function whole(w){var imgs=[].slice.call(w.querySelectorAll("img.s3-l"));
  var key=imgs.length?imgs.map(function(i){return i.src.length+":"+i.src.slice(-24);}).join("|"):"drawn:"+(w.__opt||"");
  if(READY[key])return;
  var waits=imgs.map(function(i){return i.decode?i.decode().catch(function(){}):Promise.resolve();});
  if(!imgs.length&&document.fonts&&document.fonts.load){try{waits.push(document.fonts.load('700 12px "Clavis Cinzel"').catch(function(){}));}catch(e){}}
  if(!waits.length){READY[key]=true;return;}
  if(document.fonts&&document.fonts.check){try{if(!imgs.length&&document.fonts.check('700 12px "Clavis Cinzel"')){READY[key]=true;return;}}catch(e){}}
  w.classList.add("s3-wait");
  var done=false;function show(){if(done)return;done=true;READY[key]=true;w.classList.remove("s3-wait");}
  Promise.all(waits).then(show,show);setTimeout(show,700);}

/* the flourishes, as Ingenium's Home seal plays them (R175, r290's SFL): the same frames, the same timings, the same easings; the
   ring is Clavis's plate with its name and its rays, the star is the key with its star, the heart is the star in the key's bow */
function an(el,fr,o){if(!el||!el.animate)return null;try{return el.animate(fr,o);}catch(e){return null;}}
function ripple(P,delay){return an(P.ripple,[{opacity:.6,transform:"scale(.86)"},{opacity:0,transform:"scale(1.55)"}],{duration:950,delay:delay||0,easing:"ease-out"});}
var FL={
  spin:function(P,d){return [an(P.turn,[{transform:"rotate(0deg)"},{transform:"rotate("+(d*360)+"deg)"}],{duration:1150,easing:"cubic-bezier(.25,.9,.3,1)"}),
    an(P.ring,[{transform:"rotate(0deg)"},{transform:"rotate("+(-d*360)+"deg)"}],{duration:1300,easing:"cubic-bezier(.3,.8,.3,1)"}),
    an(P.heart,[{transform:"scale(1)"},{transform:"scale(1.14)",offset:.35},{transform:"scale(1)"}],{duration:900,easing:"ease-in-out"})];},
  pulse:function(P){return [an(P.ring,[{transform:"scale(1)"},{transform:"scale(1.13)",offset:.28},{transform:"scale(.97)",offset:.6},{transform:"scale(1.03)",offset:.8},{transform:"scale(1)"}],{duration:950,easing:"ease-out"}),
    ripple(P,0),ripple(P,220)];},
  hop:function(P){return [an(P.fx,[{transform:"translateY(0) scale(1,1)"},{transform:"translateY(3%) scale(1.06,.92)",offset:.12},{transform:"translateY(-18%) scale(.97,1.04)",offset:.42},
      {transform:"translateY(0) scale(1.05,.94)",offset:.7},{transform:"translateY(-3%) scale(1,1)",offset:.85},{transform:"translateY(0) scale(1,1)"}],{duration:900,easing:"ease-in-out"})];},
  wobble:function(P,d){return [an(P.fx,[{transform:"perspective(260px) rotateY(0deg)"},{transform:"perspective(260px) rotateY("+(d*30)+"deg)",offset:.2},{transform:"perspective(260px) rotateY("+(-d*20)+"deg)",offset:.45},
      {transform:"perspective(260px) rotateY("+(d*11)+"deg)",offset:.68},{transform:"perspective(260px) rotateY("+(-d*4)+"deg)",offset:.86},{transform:"perspective(260px) rotateY(0deg)"}],{duration:1250,easing:"ease-in-out"})];},
  twirl:function(P,d){return [an(P.fx,[{transform:"rotate(0deg) scale(1)"},{transform:"rotate("+(d*180)+"deg) scale(.9)",offset:.45},{transform:"rotate("+(d*360)+"deg) scale(1.04)",offset:.8},{transform:"rotate("+(d*360)+"deg) scale(1)"}],{duration:1100,easing:"cubic-bezier(.2,.8,.25,1)"}),
    an(P.turn,[{transform:"rotate(0deg)"},{transform:"rotate("+(-d*180)+"deg)"}],{duration:1100,easing:"cubic-bezier(.2,.8,.25,1)"})];},
  beat:function(P){return [an(P.heart,[{transform:"scale(1)"},{transform:"scale(1.3)",offset:.14},{transform:"scale(1.04)",offset:.3},{transform:"scale(1.24)",offset:.46},{transform:"scale(1)",offset:.7},{transform:"scale(1)"}],{duration:1100,easing:"ease-in-out"}),
    an(P.ring,[{transform:"scale(1)"},{transform:"scale(1.04)",offset:.14},{transform:"scale(1)",offset:.3},{transform:"scale(1.03)",offset:.46},{transform:"scale(1)"}],{duration:1100,easing:"ease-in-out"})];},
  grand:function(P,d){return FL.spin(P,d).concat(FL.hop(P),[an(P.ripple,[{opacity:.65,transform:"scale(.86)"},{opacity:0,transform:"scale(1.7)"}],{duration:1100,easing:"ease-out"})]);}};
var ORDER=["spin","pulse","hop","wobble","twirl","beat"];
function parts(w){return {fx:w.querySelector(".s3-fx"),ring:w.querySelector(".s3-ring"),turn:w.querySelector(".s3-turn"),heart:w.querySelector(".s3-heart"),
  glow:w.querySelector(".s3-glow"),ripple:w.querySelector(".s3-stamp")};}
function glow(P,strong){an(P.glow,[{opacity:0,transform:"scale(.82)"},{opacity:strong?1:.85,transform:"scale(1.04)",offset:.3},{opacity:0,transform:"scale(1.12)"}],{duration:still()?700:1000,easing:"ease-out"});}

/* the button: it lifts under a mouse, sinks while pressed, knocks and ripples when let go, and each press plays a flourish */
function wire(w){var busy=false,again=false,last="",count=0;
  function play(){var P=parts(w);if(still()){glow(P,false);return;}busy=true;count++;
    var O=w.__opt&&LV.sealOpts&&LV.sealOpts[w.__opt];
    /* build 118: her words (27 November 2026), "I want the logo to have the same signature sway and animation of all of the apps from the
       Offline Project": the astrolabe plays the family's flourishes too, then its rule settles quietly on the hour */
    if(O&&O.settle)setTimeout(function(){try{O.settle(w);}catch(e){}},1250);
    /* build 153: the painted astrolabe plays its own flourishes in the family's rhythm (src/seal_options.js), so its light stays true */
    var own=!!(O&&O.order&&O.flourish&&w.__ax),order=own?O.order:ORDER,dir=Math.random()<.5?-1:1;
    var name=count%7===0?"grand":(function(){var c=order.filter(function(n){return n!==last;});return c[Math.floor(Math.random()*c.length)];})();
    last=name;w.setAttribute("data-flourish",name);try{if(!(own&&O.flourish(name,w,P,dir)))FL[name](P,dir);}catch(e){}
    glow(P,name==="beat"||name==="grand");if(name!=="pulse"&&name!=="grand")ripple(P,0);
    setTimeout(function(){busy=false;if(w.getAttribute("data-flourish")===name)w.removeAttribute("data-flourish");if(again){again=false;play();}},name==="wobble"||name==="grand"?1300:1150);}
  w.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"&&!still()){w.classList.add("s3-hover");
    var O=w.__opt&&LV.sealOpts&&LV.sealOpts[w.__opt];if(O&&O.glint&&w.__ax)O.glint(w);}});   /* build 153: the light passes across the gold */
  w.addEventListener("pointerleave",function(){w.classList.remove("s3-hover","s3-down");});
  w.addEventListener("pointerdown",function(e){if(e.button>0)return;if(!still()){w.classList.remove("s3-knock");w.classList.add("s3-down");}});
  ["pointerup","pointercancel"].forEach(function(t){w.addEventListener(t,function(e){var was=w.classList.contains("s3-down");w.classList.remove("s3-down");
    if(e.pointerType!=="mouse")w.classList.remove("s3-hover");
    if(was&&t==="pointerup"&&!still()){void w.offsetWidth;w.classList.add("s3-knock");clearTimeout(w.__kn);w.__kn=setTimeout(function(){w.classList.remove("s3-knock");},600);}});});
  w.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&!still()){w.classList.add("s3-down");setTimeout(function(){w.classList.remove("s3-down");},140);}});
  w.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();if(busy){again=true;glow(parts(w),false);return;}play();});}

UI.seal=function(cls){cls=cls||"seal-mini";
  var w=h("button.seal3d."+cls,{type:"button","data-seal":"auto","aria-label":"Clavis"});
  var ring=h("span.s3-ring",null,[layer("plate"),layer("rays")]);
  var heart=h("span.s3-heart",null,[layer("star")]);
  var turn=h("span.s3-turn",null,[layer("key"),heart]);
  /* build 118: the family's idle layer between the tilt and the drawing, as Ingenium's seal (r104's .isl-idle) and Carpe Diem's carry it:
     the signature sway (src/clavis.css, cvSway) turns the seal there, so the tilt stays free to follow the pointer */
  var idle=h("span.s3-idle",null,[h("span.s3-cast",{"aria-hidden":"true"}),ring,turn]);
  var tilt=h("span.s3-tilt",null,[idle]);
  w.appendChild(h("span.s3-glow",{"aria-hidden":"true"}));w.appendChild(h("span.s3-fx",null,tilt));w.appendChild(h("span.s3-stamp",{"aria-hidden":"true"}));
  /* build 110 preview: the seal can wear one of the options in src/seal_options.js, chosen in Display (build 126: drawn before it is
     shown, so the pictures it replaces are never waited for) */
  /* build 154, her words (29 November 2026): "I am fully committed to the astrolabe design for the logo": the astrolabe alone, whatever an
     earlier build kept as the choice */
  if(LV.dressSeal)LV.dressSeal(w,"instrument");
  whole(w);
  /* the tilt follows the pointer anywhere over the card or page the seal stands on, never more than 12 degrees */
  var raf=0,tx=0,ty=0;
  function move(e){if(still()||e.pointerType==="touch")return;var r=w.getBoundingClientRect();if(!r.width)return;
    tx=LV.clamp((e.clientX-(r.left+r.width/2))/(r.width/2),-1.5,1.5);ty=LV.clamp((e.clientY-(r.top+r.height/2))/(r.height/2),-1.5,1.5);if(!raf)raf=requestAnimationFrame(apply);}
  function apply(){raf=0;w.style.setProperty("--ry",(tx*8).toFixed(2)+"deg");w.style.setProperty("--rx",(-ty*8).toFixed(2)+"deg");
    w.style.setProperty("--px",tx.toFixed(3));w.style.setProperty("--py",ty.toFixed(3));w.classList.add("s3-live");}   /* build 153: the painted parts glide by depth */
  function leave(){w.classList.remove("s3-live");["--rx","--ry","--px","--py"].forEach(function(k){w.style.removeProperty(k);});}
  setTimeout(function(){var zone=w.closest(".door-card,.home,.sheet")||w;zone.addEventListener("pointermove",move);zone.addEventListener("pointerleave",leave);},0);
  wire(w);
  return w;};
/* build 108: a card leans a little toward the pointer, as the family's cards do (Home's two); clavis.css lifts it */
UI.lean=function(c){if(!c||c.__lean)return c;c.__lean=1;
  function flat(){return document.documentElement.getAttribute("data-depth")==="flat";}
  c.addEventListener("pointermove",function(e){if(still()||flat()||e.pointerType==="touch")return;var r=c.getBoundingClientRect();if(!r.width)return;
    var x=LV.clamp((e.clientX-r.left)/r.width-.5,-.5,.5),y=LV.clamp((e.clientY-r.top)/r.height-.5,-.5,.5);
    c.classList.add("lean-live");c.style.setProperty("--ty",(x*4).toFixed(2)+"deg");c.style.setProperty("--tx",(-y*4).toFixed(2)+"deg");});
  c.addEventListener("pointerleave",function(){c.classList.remove("lean-live");c.style.removeProperty("--tx");c.style.removeProperty("--ty");});
  return c;};
/* day and night: each picture follows */
LV.on("dress",function(){LV.qsa('[data-seal="auto"]').forEach(function(s){if(s.__opt)return;
  LV.qsa("img.s3-l",s).forEach(function(im){var m=/\bs3-l s3-([a-z]+)/.exec(im.className);if(m)im.src=src(m[1]);});});});
})();
