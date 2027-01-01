/* CLAVIS · HOME (build 175): the astrolabe beside the search, or the door's engraved plate behind it, and under it the bookcase.
   Her words (3 and 4 December 2026): "I choose this design, please build it into the app"; "I want you to build the plate option of the
   search engine page as an alternate option for the app's display, please build it into the app and also make sure that the new 3D designs do
   not overheat my devices"; "I want the option to clear the home page and only have the text box and astrolabe in view without the three
   cards at the bottom"; "I want clicking on the "Browse" button on the search engine page to open up the web browser home page instead of
   just changing the text of the search box"; "I approve of the previews, please commit and push it everywhere".
   - The astrolabe is Clavis's own, painted by its own code (src/astro3d.js), its parts standing in layers as src/seal_options.js stacks
     them; each kind of search turns its rule to its own place, the letters typed turn the rete, and a press plays the seal's spin and glint.
   - The plate (Display, Look: Home) is the welcome door's engraving in three layers at their depths, the rete turning over the plate.
   - The bookcase (src/shelf175.js) holds what the three cards held: Pick up where you left off, On your desk, Kept on this device.
   - Clear the page lays the bookcase away, so only the search and the astrolabe (or the plate) stand on Home; the same key, or Display,
     brings it back, and Clavis remembers which.
   - Browse opens the web browser's own Home: its tab where the app has tabs, and where it has none (the tablet, the iPhone, the web) the
     same Home drawn over the page, with a way back to the search engine (src/browser.js X.homeHere).
   LIGHT ON THE DEVICE (her rule for every 3D scene): one scene moves at a time (the astrolabe or the plate, or the bookcase while the
   pointer is over it), at most 30 frames a second, painted at a pixel ratio of 1.25 at most, only while it is on the screen and Clavis is
   in use; it is still after 30 seconds untouched (12 on a touch screen), and at once when Clavis is hidden, left for another window, or
   covered by the welcome door or a site in the browser. Motion: Still (and a device that asks for less motion) keeps it still. */
(function(){
"use strict";
const LV=window.LV;if(!LV||!LV.ui)return;
const T=LV.T,h=LV.h,UI=LV.ui,W=window,D=document,HTML=D.documentElement,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const RATIO=()=>Math.min(1.25,W.devicePixelRatio||1);
const night=()=>LV.night();
const STILL=()=>LV.still();
const CALM=()=>!LV.still()&&LV.S.motion==="calm";
function bez(x1,y1,x2,y2){const A=(a,b)=>1-3*b+3*a,B=(a,b)=>3*b-6*a,C=a=>3*a;const at=(t,a,b)=>((A(a,b)*t+B(a,b))*t+C(a))*t,sl=(t,a,b)=>3*A(a,b)*t*t+2*B(a,b)*t+C(a);
  return x=>{if(x<=0)return 0;if(x>=1)return 1;let t=x;for(let i=0;i<8;i++){const s=sl(t,x1,x2);if(Math.abs(s)<1e-6)break;t-=(at(t,x1,x2)-x)/s;}return at(t,y1,y2);};}
const EASE_TURN=bez(.25,.9,.3,1);

/* ---------- rest: the family's rule (Ingenium's source/build/modules/r324.js: its touch test and its times) ---------- */
let touch=false;try{touch=!!(W.matchMedia&&matchMedia("(pointer: coarse)").matches)||(navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<900);}catch(e){}
const AFTER=touch?12000:30000;
const G={scene:null,raf:0,last:0,input:performance.now(),seen:true,away:false,frames:0,cost:0};
let DOOR=null;   /* build 176: the welcome door's own astrolabe, while the door stands (LV.doorScene) */
/* the page is covered: the welcome door, the browser's own Home drawn over the page, or a site shown in the browser's tab
   (build 176: while the door stands, its own astrolabe is the one scene that moves, and Home's waits behind it) */
function hidden(){if(D.getElementById("door")||D.getElementById("cv-webhome"))return true;
  try{const X=LV.tabs;if(X&&X.able&&X.able()&&X.active&&X.active()!==0)return true;}catch(e){}return false;}
function covered(){if(DOOR&&G.scene===DOOR){const dr=D.getElementById("door");return !(dr&&dr.contains(DOOR.el));}return hidden();}
function want(){const s=G.scene;return !!s&&!!s.el&&s.el.isConnected&&!STILL()&&!D.hidden&&!G.away&&G.seen&&(performance.now()-G.input)<AFTER&&!covered();}
function live(on){if(HTML.classList.contains("cv-hero-live")!==on)HTML.classList.toggle("cv-hero-live",on);}
function tick(t){G.raf=0;if(!want()){live(false);return;}G.raf=requestAnimationFrame(tick);if(t-G.last<33)return;
  const dt=Math.min(.1,(t-G.last)/1000);G.last=t;G.frames++;const a=performance.now();
  try{G.scene.frame(t,dt);}catch(e){stop();if(LV.err)LV.err(e,"home scene");return;}
  G.cost=G.cost*.9+(performance.now()-a)*.1;
  if(cur&&G.scene===LV.shelf.scene&&LV.shelf.scene.idle())activate(cur.hero);}
function stop(){if(G.raf){cancelAnimationFrame(G.raf);G.raf=0;}live(false);}
function run(){if(!G.raf&&want()){G.last=performance.now()-40;G.raf=requestAnimationFrame(tick);live(true);}}
function wake(){G.input=performance.now();run();}
["pointermove","pointerdown","keydown","wheel","touchstart","focusin","scroll","input"].forEach(k=>W.addEventListener(k,wake,{capture:true,passive:true}));
D.addEventListener("visibilitychange",()=>{if(D.hidden)stop();else wake();});
W.addEventListener("blur",()=>{G.away=true;stop();});W.addEventListener("focus",()=>{G.away=false;wake();});
let seenObs=null;try{seenObs=new IntersectionObserver(es=>{es.forEach(e=>{G.seen=e.isIntersecting;});if(G.seen)wake();else stop();},{threshold:0});}catch(e){}
function activate(s){if(!s||G.scene===s)return;if(DOOR&&s!==DOOR&&DOOR.el.isConnected)return;stop();G.scene=s;if(seenObs){seenObs.disconnect();G.seen=true;if(s.el)seenObs.observe(s.el);}run();}
/* for the tests and the Author Studio's Check: what moves, how often, and at what cost */
LV.homeScene=function(){return {running:!!G.raf,frames:G.frames,after:AFTER,scene:G.scene&&G.scene.name,cost:+G.cost.toFixed(3),covered:hidden()};};   /* (covered: Home itself, under the door or a site) */

/* ---------- the door's engraved plate (src/ui.js UI.doorPlate, its lines exactly), in its three parts ---------- */
function plateParts(){const c=500;let limb="",grid="",rete="";
  limb+='<circle cx="500" cy="500" r="470" stroke-width="2.2"/><circle cx="500" cy="500" r="452" stroke-width=".8"/>';
  for(let i=0;i<72;i++){const a=i*5*Math.PI/180,r1=i%6===0?420:436;limb+='<line x1="'+(c+r1*Math.cos(a)).toFixed(1)+'" y1="'+(c+r1*Math.sin(a)).toFixed(1)+'" x2="'+(c+452*Math.cos(a)).toFixed(1)+'" y2="'+(c+452*Math.sin(a)).toFixed(1)+'" stroke-width="'+(i%6===0?1.4:.7)+'"/>';}
  [380,300,215].forEach((r,i)=>{grid+='<circle cx="500" cy="500" r="'+r+'" stroke-width="'+(i===0?1.2:.8)+'"/>';});
  for(let k=0;k<9;k++){const rr=330-k*34,cy=560-k*30;grid+='<circle cx="500" cy="'+cy+'" r="'+rr+'" stroke-width=".7" stroke-dasharray="'+(k%2?"3 7":"none")+'"/>';}
  grid+='<line x1="30" y1="500" x2="970" y2="500" stroke-width=".8"/><line x1="500" y1="30" x2="500" y2="970" stroke-width=".8"/>';
  rete+='<circle cx="500" cy="430" r="262" stroke-width="1.6"/><circle cx="500" cy="430" r="250" stroke-width=".6"/>';
  [[28,330],[74,300],[121,350],[166,280],[214,342],[259,300],[305,356],[350,312]].forEach(s=>{const a=s[0]*Math.PI/180,x=c+s[1]*Math.cos(a),y=c+s[1]*Math.sin(a);
    rete+='<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+' l-9 -18 l9 6 l9 -6 z" fill="currentColor" stroke="none" transform="rotate('+(s[0]+90)+' '+x.toFixed(1)+' '+y.toFixed(1)+')"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.4" fill="currentColor" stroke="none"/>';});
  return {limb,grid,rete,whole:limb+grid+rete};}
const svgOf=inner=>'<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor">'+inner+'</g></svg>';
let PP=null;const parts=()=>PP||(PP=plateParts());

/* ======================================================================================
   I · THE PLATE. The door's engraving in three layers at their depths: the plate's own lines furthest, the limb with its hours, and the
   rete above, which turns over the plate as an astrolabe's does. It leans toward the pointer (four degrees at most), a light passes across
   the gold where the pointer is, and the rete answers: each kind of search turns it to its own place, each letter typed turns it a little,
   and a search turns it once round.
   ====================================================================================== */
function makePlate(el,tilt,form){
  const P0=parts();
  tilt.innerHTML='<div class="p-lay p-grid"><div class="p-base">'+svgOf(P0.grid)+'</div></div>'+
    '<div class="p-lay p-limb"><div class="p-base">'+svgOf(P0.limb)+'</div><div class="p-lit">'+svgOf(P0.limb)+'</div></div>'+
    '<div class="p-lay p-rete"><div class="p-rot"><div class="p-base">'+svgOf(P0.rete)+'</div><div class="p-lit">'+svgOf(P0.rete)+'</div></div></div>';
  const rot=tilt.querySelector(".p-rot"),lits=tilt.querySelectorAll(".p-lit"),litL=lits[0],litR=lits[1];
  const at={rx:0,ry:0},tgt={rx:0,ry:0},light={x:.34,y:.3},lt={x:.34,y:.3};
  let theta=0,drift=0,turn=null;const MODE={everyday:0,scholarly:120,browse:240};let base=0,P=880;
  function place(){if(!form||!el.isConnected)return;P=el.offsetWidth||880;const y=form.offsetTop+form.offsetHeight/2;el.style.setProperty("--pt",(y-P/2).toFixed(1)+"px");
    const lr=Math.round(P*.24)+"px";litL.style.setProperty("--lr",lr);litR.style.setProperty("--lr",lr);}
  function turnTo(to,ms){if(STILL()||!cur||cur.hero!==me){theta=to;turn=null;if(el.isConnected)frame(performance.now(),0);return;}turn={from:theta,to,t0:performance.now(),ms};wake();}
  function frame(t,dt){
    const k=dt?1-Math.exp(-dt*4):1,kl=dt?1-Math.exp(-dt*7):1;at.rx+=(tgt.rx-at.rx)*k;at.ry+=(tgt.ry-at.ry)*k;light.x+=(lt.x-light.x)*kl;light.y+=(lt.y-light.y)*kl;
    if(!STILL()&&!CALM())drift+=dt*.5;
    if(turn){const u=(t-turn.t0)/turn.ms;if(u>=1){theta=turn.to;turn=null;}else theta=turn.from+(turn.to-turn.from)*EASE_TURN(u);}
    const ang=theta+drift;
    tilt.style.transform="rotateX("+at.rx.toFixed(3)+"deg) rotateY("+at.ry.toFixed(3)+"deg)";
    rot.style.transform="rotate("+ang.toFixed(3)+"deg)";
    const lx=light.x*P,ly=light.y*P;litL.style.setProperty("--lx",lx.toFixed(1)+"px");litL.style.setProperty("--ly",ly.toFixed(1)+"px");
    const a=-ang*Math.PI/180,dx=lx-P/2,dy=ly-P/2;litR.style.setProperty("--lx",(P/2+dx*Math.cos(a)-dy*Math.sin(a)).toFixed(1)+"px");litR.style.setProperty("--ly",(P/2+dx*Math.sin(a)+dy*Math.cos(a)).toFixed(1)+"px");}
  function move(e){if(e.pointerType==="touch")return;const r=el.getBoundingClientRect();if(!r.width)return;
    const nx=clamp((e.clientX-(r.left+r.width/2))/(innerWidth/2),-1,1),ny=clamp((e.clientY-(r.top+r.height/2))/(innerHeight/2),-1,1);
    if(!STILL()){tgt.ry=nx*4;tgt.rx=-ny*3;}lt.x=clamp((e.clientX-r.left)/r.width,0,1);lt.y=clamp((e.clientY-r.top)/r.height,0,1);}
  const me={name:"plate",el,frame,move,place,paint(){},
    mode(m){base=MODE[m]||0;let to=base+Math.round((theta-base)/360)*360;if(to<theta-180)to+=360;turnTo(to,1400);},
    nudge(n){turnTo((turn?turn.to:theta)+3*n,520);},
    spin(){turnTo((turn?turn.to:theta)+360,1700);},
    leave(){tgt.rx=tgt.ry=0;}};
  return me;}

/* ======================================================================================
   II · THE ASTROLABE. Clavis's own seal, painted by its own code (src/astro3d.js), its parts as pictures standing in layers as
   src/seal_options.js stacks them: the base, then each moving part's shadow and itself, then the glint. The tilt (8 degrees for the
   pointer at its edge) and the glide by depth are the seal's own (src/seal3d.js), the sway on its ring is the seal's (soSway, gentler at
   this size). A part turns as a picture while it moves and is painted again where it rests, so its light always comes from the top left
   (src/seal_options.js, axTurn).
   ====================================================================================== */
let FONTED=false;
function fontsReady(then){if(FONTED){then();return;}let done=false;const go=()=>{if(done)return;done=true;FONTED=true;then();};
  try{if(D.fonts&&D.fonts.load){D.fonts.load('700 12px "Clavis Cinzel"').then(go,go);setTimeout(go,3000);}else go();}catch(e){go();}}
function makeAstro(el,halo,tilt,sway,mode,own){
  const A={};halo.innerHTML=svgOf(parts().whole);
  ["base","rete-cast","rete","rule-cast","rule","pin-cast","pin","glint"].forEach(k=>{const c=D.createElement("canvas");c.className="ax-l ax-"+k;c.setAttribute("aria-hidden","true");sway.appendChild(c);A[k]=c;});
  const GLIDE=[["rete-cast",.22],["rete",.6],["rule-cast",.42],["rule",1.1],["pin-cast",.55],["pin",1.35]];
  const RULE={everyday:-32,scholarly:18,browse:-32};
  const pose={rete:0,rule:RULE[mode]==null?-32:RULE[mode]};let key="",frames=null,gT=0,glint=null,lastGlint=0,typed=0,typeT=0;
  const at={rx:0,ry:0,px:0,py:0},tgt={rx:0,ry:0,px:0,py:0},t0=performance.now();let swing=null;const turns=[];
  let S=300;const size=()=>{S=el.offsetWidth||S;return Math.round(S*RATIO());};
  function put(c,src){if(!c||!src)return;if(c.width!==src.width||c.height!==src.height){c.width=src.width;c.height=src.height;}const g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);g.drawImage(src,0,0);}
  function paint(force){if(!FONTED||!LV.astro||!el.isConnected||!el.offsetWidth)return false;const n=size();if(n<8)return false;
    LV.astro.finish(LV.S.gold==="satin"?"satin":"jewel");const nt=night(),k=n+":"+(nt?1:0)+":"+LV.astro.finishNow()+":"+pose.rete+":"+pose.rule;if(!force&&k===key)return true;
    const r=LV.astro.rete(n,nt,pose.rete),q=LV.astro.rule(n,nt,pose.rule),p=LV.astro.pin(n,nt);
    put(A.base,LV.astro.base(n,nt));put(A["rete-cast"],r.cast);put(A.rete,r.lit);put(A["rule-cast"],q.cast);put(A.rule,q.lit);put(A["pin-cast"],p.cast);put(A.pin,p.lit);
    key=k;frames=null;clearTimeout(gT);gT=setTimeout(prep,1500);return true;}
  /* the glint's frames, painted one at a time while the page is quiet (src/seal_options.js, axFrames) */
  function prep(){if(!el.isConnected||STILL())return;const k=key,n=size(),nt=night(),out=[];let i=0;out.ready=false;frames=out;
    (function more(){if(frames!==out||key!==k||!el.isConnected)return;if(i<10){out.push(LV.astro.whole(n,nt,pose.rete,pose.rule,LV.astro.swung(i/9)));i++;setTimeout(more,16);}else out.ready=true;})();}
  function glintNow(t){if(STILL()||glint||!frames||!frames.ready||!isHero())return;glint={i:0,next:t};A.glint.classList.add("on");activate(me);wake();}
  /* the old picture, turned as it was, laid over the new one and faded, so the light settles instead of jumping (axGhost) */
  function ghost(c,deg){const g=D.createElement("canvas");g.className=c.className+" ax-ghost";g.width=c.width;g.height=c.height;try{g.getContext("2d").drawImage(c,0,0);}catch(e){return null;}
    g.style.transform="rotate("+deg+"deg)";g.style.translate=c.style.translate;c.parentNode.insertBefore(g,c.nextSibling);return g;}
  const isHero=()=>own?el.isConnected:(!!cur&&cur.hero===me);   /* (own: the door's astrolabe, the one scene while the door stands) */
  function turnPart(p,by,ms,repaint){if(STILL()||!isHero()){if(repaint){pose[p]=Math.round(((pose[p]+by)%360+360)%360*2)/2;if(pose[p]>180)pose[p]-=360;paint();}return;}
    turns.push({p,by,t0:performance.now(),ms,repaint});activate(me);wake();}
  /* (a part turned while the plate is in use is set where it rests, and painted when the astrolabe comes back) */
  function settle(p,by){const els=[A[p],A[p+"-cast"]],gh=els.map(c=>ghost(c,by)).filter(Boolean);
    pose[p]=Math.round(((pose[p]+by)%360+360)%360*2)/2;if(pose[p]>180)pose[p]-=360;paint();
    gh.forEach(g=>{const f=g.animate?g.animate([{opacity:1},{opacity:0}],{duration:320,easing:"ease-out",fill:"forwards"}):null;if(f)f.onfinish=()=>g.remove();else g.remove();});}
  function press(){const t=performance.now();if(!STILL()){swing={t0:t,amp:CALM()?3.5:7,ms:2000};turnPart("rete",360,1300,false);turnPart("rule",-360,1150,false);}
    setTimeout(()=>glintNow(performance.now()),STILL()?0:1500);if(isHero())activate(me);wake();}
  el.addEventListener("click",press);
  el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();press();}});
  el.addEventListener("pointerenter",e=>{if(e.pointerType!=="mouse")return;const t=performance.now();if(t-lastGlint>4000){lastGlint=t;glintNow(t);}});
  function frame(t,dt){
    const k=dt?1-Math.exp(-dt*12):1;at.rx+=(tgt.rx-at.rx)*k;at.ry+=(tgt.ry-at.ry)*k;at.px+=(tgt.px-at.px)*k;at.py+=(tgt.py-at.py)*k;
    let sw=STILL()?0:(CALM()?1.1:2.2)*Math.sin((t-t0)/(CALM()?10000:6400)*TAU);
    if(swing){const u=(t-swing.t0)/swing.ms;if(u>=1)swing=null;else sw+=swing.amp*Math.exp(-3.2*u)*Math.sin(u*Math.PI*3.2);}
    tilt.style.transform="perspective("+Math.round(S*3.45)+"px) rotateX("+at.rx.toFixed(2)+"deg) rotateY("+at.ry.toFixed(2)+"deg)";
    sway.style.transform="rotate("+sw.toFixed(2)+"deg)";
    for(const gl of GLIDE)A[gl[0]].style.translate=(at.px*gl[1]).toFixed(3)+"% "+(at.py*gl[1]).toFixed(3)+"%";
    const rot={rete:0,rule:0},done=[];
    for(let i=turns.length-1;i>=0;i--){const j=turns[i],v=(t-j.t0)/j.ms;if(v>=1){turns.splice(i,1);if(j.repaint)done.push(j);}else rot[j.p]+=j.by*EASE_TURN(v);}
    done.forEach(j=>settle(j.p,j.by));
    ["rete","rule"].forEach(p=>{const v=rot[p]?"rotate("+rot[p].toFixed(2)+"deg)":"none";A[p].style.transform=v;A[p+"-cast"].style.transform=v;});
    if(glint&&t>=glint.next){if(frames&&glint.i<frames.length){put(A.glint,frames[glint.i]);glint.i++;glint.next=t+55;}
      else{A.glint.classList.remove("on");glint=null;setTimeout(()=>{if(!glint){const c=A.glint;c.getContext("2d").clearRect(0,0,c.width,c.height);}},180);}}}
  function move(e){if(e.pointerType==="touch")return;const r=el.getBoundingClientRect();if(!r.width)return;
    const tx=clamp((e.clientX-(r.left+r.width/2))/(r.width/2),-1,1),ty=clamp((e.clientY-(r.top+r.height/2))/(r.height/2),-1,1);
    if(!STILL()){tgt.ry=tx*8;tgt.rx=-ty*8;tgt.px=tx;tgt.py=ty;}}
  const me={name:"astro",el,frame,move,paint,press,
    mode(m){const to=RULE[m]==null?-32:RULE[m];let by=to-pose.rule-turns.filter(j=>j.p==="rule"&&j.repaint).reduce((s,j)=>s+j.by,0);by=((by+540)%360)-180;if(Math.abs(by)>.4)turnPart("rule",by,900,true);},
    nudge(n){typed+=n;clearTimeout(typeT);typeT=setTimeout(()=>{if(typed){const by=clamp(typed*4,-90,90);typed=0;turnPart("rete",by,520,true);}},140);},
    spin:press,place(){},
    leave(){tgt.rx=tgt.ry=tgt.px=tgt.py=0;}};
  fontsReady(()=>{if(!paint(true))requestAnimationFrame(()=>paint(true));});
  return me;}

/* ======================================================================================
   THE WELCOME DOOR'S ASTROLABE (build 176). Her choice of three live designs (4 December 2026), I, Beside: Home's own astrolabe stands beside
   the door's words as it stands beside the search, made by the same code (makeAstro) and dressed by the same rules (.h175 .inst and its
   parts), and it keeps Home's rule for light: while the door stands it is the one scene that moves, at most 30 frames a second, still after
   30 seconds untouched (12 on a touch screen) and at once when Clavis is hidden. The seal above the name stays the logo, drawn by its own
   code (src/seal3d.js). Opened onto Home, Home's own astrolabe (or its plate) turns once round.
   ====================================================================================== */
LV.doorScene=function(){
  const lab=T("Clavis’s astrolabe: press to turn it","L’astrolabe de Clavis : appuyez pour le faire tourner","Astwolab Clavis la: peze pou fè l vire");
  const halo=h("div.i-halo",{"aria-hidden":"true"}),sway=h("div.i-sway"),tiltA=h("div.i-tilt",null,[sway]);
  const inst=h("div.inst",{role:"button",tabindex:"0","aria-label":lab,"data-tip":lab},[halo,tiltA]);
  const box=h("div.door-art.h175",{"data-look":"astro"},[inst]);
  const me=makeAstro(inst,halo,tiltA,sway,LV.S.mode==="scholarly"?"scholarly":"everyday",true);me.name="door";DOOR=me;
  requestAnimationFrame(()=>{if(!inst.isConnected||DOOR!==me)return;me.paint(true);G.scene=null;activate(me);});
  return box;};
/* the door gone: Home's own scene takes its turn again */
LV.doorScene.gone=function(){const was=!!DOOR&&G.scene===DOOR;DOOR=null;if(was){stop();G.scene=null;}if(cur&&cur.view.isConnected)activate(cur.hero);wake();};
/* opened onto Home: its astrolabe (or its plate) turns once round, as a key turns in a lock */
LV.homeSpin=function(){if(!cur||!cur.view.isConnected||!cur.hero)return;try{cur.hero.spin();}catch(e){}};

/* ---------- the day of a past search, as a spine says it ---------- */
function dayWord(at){if(!at)return "";const d=new Date(at),n=new Date(),day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),diff=Math.round((day(n)-day(d))/864e5);
  if(diff<=0)return T("Today","Aujourd’hui","Jodi a");if(diff===1)return T("Yesterday","Hier","Yè");
  return LV.date(d,{day:"numeric",month:"long",year:diff>300?"numeric":undefined});}

/* ---------- Home ---------- */
let cur=null;   /* the Home on the page: its view, its two scenes and the one in use */
const PH={everyday:()=>[T("What are you looking for?","Que cherchez-vous ?","Kisa w ap chèche?"),T("Search the web, or what you keep…","Cherchez sur le web, ou dans ce que vous gardez…","Chèche sou entènèt la, oswa nan sa ou kenbe…")],
  scholarly:()=>[T("What does the scholarship say?","Que dit la recherche ?","Kisa rechèch yo di?"),T("Search articles, books and authors…","Cherchez des articles, des livres, des auteurs…","Chèche atik, liv ak otè…")]};
function modeKeys(mode,onPick){
  const L=[["everyday",T("Everyday","Au quotidien","Chak jou"),"I",T("Everyday: the open web, encyclopaedias, pictures, books, places and news","Au quotidien : le web, les encyclopédies, les images, les livres, les lieux et l’actualité","Chak jou: entènèt la, ansiklopedi, foto, liv, kote ak nouvèl")],
    ["scholarly",T("Scholarly","Savant","Akademik"),"II",T("Scholarly: papers, books and theses from the scholarly record, vetted and citable","Savant : articles, livres et thèses de la recherche, vérifiés et citables","Akademik: atik, liv ak tèz rechèch yo, verifye epi ou ka site yo")],
    ["browse",T("Browse","Naviguer","Navige"),"III",T("Browse: the web browser’s own Home, to open a page or search the whole web","Naviguer : l’accueil du navigateur web, pour ouvrir une page ou chercher dans tout le web","Navige: paj akèy navigatè entènèt la, pou louvri yon paj oswa chèche nan tout entènèt la")]];
  const g=h("div.seg.modes",{role:"group","aria-label":T("Kind of search","Type de recherche","Kalite rechèch")});
  L.forEach(x=>g.appendChild(UI.key([h("span.ix",{"aria-hidden":"true",text:x[2]}),x[1]],()=>onPick(x[0]),"small",
    {id:"dtab-"+x[0],"data-mode":x[0],"aria-pressed":x[0]!=="browse"&&mode===x[0]?"true":"false","data-tip":x[3]})));
  return g;}
/* Browse: the browser's own Home, never only a change of words in the box */
UI.browseHome=function(){const X=LV.tabs;if(X&&X.able&&X.able()&&X.home){X.home();return;}if(X&&X.homeHere){X.homeHere();return;}LV.go("home");};
function hint(){const s=LV.online()?T("Press / to search from anywhere. Nothing you keep leaves this device.","Appuyez sur / pour chercher de partout. Rien de ce que vous gardez ne quitte cet appareil.","Peze / pou chèche kèlkeswa kote ou ye. Anyen ou kenbe pa kite aparèy sa a.")
    :T("No connection: Clavis searches what this device keeps.","Pas de connexion : Clavis cherche dans ce que cet appareil garde.","Pa gen koneksyon: Clavis chèche nan sa aparèy sa a kenbe.");
  const p=h("p.qhint"),i=s.indexOf(" / ");if(i<0){p.textContent=s;return p;}
  p.appendChild(D.createTextNode(s.slice(0,i+1)));p.appendChild(h("kbd",{text:"/"}));p.appendChild(D.createTextNode(s.slice(i+2)));return p;}

UI.home=function(m){
  /* Home's search is Everyday or Scholarly; Browse is the browser itself */
  if(LV.S.mode!=="everyday"&&LV.S.mode!=="scholarly"){LV.S.mode="everyday";LV.save();}
  let mode=LV.S.mode;const look=LV.S.homeLook==="plate"?"plate":"astro";
  const v=h("div.view.home.h175",{"data-look":look});if(LV.S.homeClear)v.setAttribute("data-cards","clear");m.appendChild(v);
  HTML.classList.add("cv-home");
  /* the hero: the plate behind the search, or the astrolabe beside it */
  const tiltP=h("div.p-tilt"),plateEl=h("div.plate3d",{"aria-hidden":"true"},[tiltP]);
  const halo=h("div.i-halo",{"aria-hidden":"true"}),sway=h("div.i-sway"),tiltA=h("div.i-tilt",null,[sway]);
  const inst=h("div.inst",{role:"button",tabindex:"0","aria-label":T("Clavis’s astrolabe: press to turn it","L’astrolabe de Clavis : appuyez pour le faire tourner","Astwolab Clavis la: peze pou fè l vire"),
    "data-tip":T("Clavis’s astrolabe: press to turn it","L’astrolabe de Clavis : appuyez pour le faire tourner","Astwolab Clavis la: peze pou fè l vire")},[halo,tiltA]);
  const q=h("h1.hq",{text:PH[mode]()[0]});
  const form=UI.form("",{id:"q"}),input=form.querySelector("input");
  const modes=modeKeys(mode,pick);
  const hero=h("section.hero",{id:"hero","aria-label":T("The search","La recherche","Rechèch la")},[plateEl,inst,q,h("div.h-strap",null,[modes]),form,hint()]);
  v.appendChild(hero);
  /* the fold: the key that clears the page, or brings the bookcase back */
  const foldT=h("span.fold-t"),foldK=UI.key([h("span.fold-ico",{"aria-hidden":"true",html:'<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.5 7.8 6 4.3l3.5 3.5"/></svg>'}),foldT],
    ()=>LV.set("homeClear",!LV.S.homeClear),"small fold-k",{id:"home-clear","aria-controls":"cards-wrap"});
  v.appendChild(h("div.fold-line",null,[foldK]));
  const bcase=h("section.bcase",{id:"bcase","aria-label":T("On this device","Sur cet appareil","Sou aparèy sa a")}),wrap=h("div.cards-wrap",{id:"cards-wrap"},[bcase]);
  v.appendChild(wrap);
  const me={view:v,hero:null,plate:null,astro:null,mode};
  me.plate=makePlate(plateEl,tiltP,form);me.astro=makeAstro(inst,halo,tiltA,sway,mode);me.hero=look==="plate"?me.plate:me.astro;
  if(cur&&cur!==me&&cur.view)cur.view.__gone=true;cur=me;G.scene=null;
  function show(m2){mode=m2;me.mode=m2;
    LV.qsa("[data-mode]",modes).forEach(k=>k.setAttribute("aria-pressed",k.getAttribute("data-mode")===m2?"true":"false"));
    q.textContent=PH[m2]()[0];if(input)input.placeholder=PH[m2]()[1];me.plate.mode(m2);me.astro.mode(m2);}
  function pick(m2){if(m2==="browse"){UI.browseHome();return;}if(m2===LV.S.mode)return;show(m2);LV.set("mode",m2);}
  /* Everyday or Scholarly chosen elsewhere (the browser's Home, the bar) while Home is shown: its question and keys follow */
  me.syncMode=m2=>{if(PH[m2]&&m2!==me.mode)show(m2);};
  if(input)input.addEventListener("input",e=>{const n=e.inputType&&e.inputType.indexOf("delete")===0?-1:1;me.hero.nudge(n);});
  form.addEventListener("submit",()=>{try{me.hero.spin();}catch(e){}},true);
  /* Clear the page: only the search and the astrolabe (or the plate) in view; the bookcase comes back with the same key. Remembered. */
  function clear(on,anim){on=!!on;if(me.cleared===on&&anim)return;me.cleared=on;
    foldK.setAttribute("aria-expanded",String(!on));foldT.textContent=on?T("Show the bookcase","Montrer les rayonnages","Montre etajè liv yo"):T("Clear the page","Dégager la page","Debarase paj la");
    foldK.setAttribute("data-tip",on?T("Bring back the bookcase: your searches, your desk and what you keep","Ramener les rayonnages : vos recherches, votre bureau et ce que vous gardez","Remete etajè liv yo: rechèch ou yo, biwo ou ak sa ou kenbe")
      :T("Lay the bookcase away, so only the search and the astrolabe stay","Ranger les rayonnages, pour ne garder que la recherche et l’astrolabe","Sere etajè liv yo, pou se sèl rechèch la ak astwolab la ki rete"));
    const done=()=>{if(on)v.setAttribute("data-cards","clear");else v.removeAttribute("data-cards");wrap.hidden=on;if(!on)LV.shelf.fit(bcase);me.plate.place();wake();};
    if(!anim||STILL()){done();return;}
    if(on){v.setAttribute("data-cards","leaving");setTimeout(()=>{if(me.cleared)done();},330);}
    else{wrap.hidden=false;LV.shelf.fit(bcase);v.setAttribute("data-cards","leaving");me.plate.place();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!me.cleared){v.removeAttribute("data-cards");wake();}}));}}
  me.clear=clear;
  /* the look, changed in Display: the other scene takes the hero's place, with no new drawing of the page */
  me.setLook=function(lk){lk=lk==="plate"?"plate":"astro";v.setAttribute("data-look",lk);me.hero=lk==="plate"?me.plate:me.astro;
    requestAnimationFrame(()=>{if(!v.isConnected)return;me.plate.place();me.astro.paint(true);G.scene=null;activate(me.hero);});};
  clear(!!LV.S.homeClear,false);
  me.shelves=()=>shelves(me,bcase);me.shelves();
  /* drawn once it stands in the page: the plate under the box, the astrolabe at its size */
  requestAnimationFrame(()=>{if(!v.isConnected)return;me.plate.place();me.astro.paint(true);activate(me.hero);});
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(()=>{if(v.isConnected)me.plate.place();});
  setTimeout(()=>{const qq=D.getElementById("q");if(qq&&!D.getElementById("door")&&W.matchMedia("(min-width:721px)").matches)qq.focus({preventScroll:true});},60);};

/* ---------- the bookcase: the three cards are its three bays, every key kept ---------- */
function shelves(me,bcase){
  const hidden=(()=>{try{return (LV.studio&&LV.studio.hidden)?LV.studio.hidden():[];}catch(e){return [];}})();
  const picked=new Set();let choosing=false,toolBox=null,recent=[];
  function forget(list){LV.qsa('[data-card="recent"] .bk',bcase).forEach(b=>{if(b._o&&list.indexOf(b._o.title)>=0)b.classList.add("going");});
    Promise.all(list.map(x=>LV.hist.forgetSearch(x))).then(()=>{LV.toast(list.length>1?T("Searches removed.","Recherches retirées.","Rechèch yo retire."):T("Search removed.","Recherche retirée.","Rechèch la retire."));
      setTimeout(()=>{if(me.view.isConnected)me.shelves();},STILL()?0:340);});}
  function tools(){if(!recent.length)return null;const box=h("div.bc-tools");
    const ch=UI.key(choosing?T("Done","Terminé","Fini"):T("Choose","Choisir","Chwazi"),null,"small",{id:"home-choose"}),rm=UI.key(T("Remove","Retirer","Retire"),null,"small",{id:"home-remove"});
    const count=()=>{rm.disabled=!picked.size;rm.textContent=picked.size?T("Remove "+picked.size,"Retirer "+picked.size,"Retire "+picked.size,LV.w("Remove {0}",picked.size)):T("Remove","Retirer","Retire");};count();
    ch.addEventListener("click",()=>{choosing=!choosing;if(!choosing)picked.clear();const bay=bcase.querySelector('[data-card="recent"]');if(bay)bay.classList.toggle("choosing",choosing);
      if(bay)bay.querySelectorAll(".bk").forEach(b=>LV.shelf.picked(b,!!(choosing&&b._o&&picked.has(b._o.title))));ch.textContent=choosing?T("Done","Terminé","Fini"):T("Choose","Choisir","Chwazi");count();});
    rm.addEventListener("click",()=>{if(picked.size)forget([...picked]);});
    box._count=count;box.appendChild(ch);box.appendChild(rm);return box;}
  function draw(){
    const desk=[["History",T("History","Historique","Istwa"),"hours",T("Every search","Chaque recherche","Chak rechèch"),T("Every search and page, in order","Chaque recherche et chaque page, dans l’ordre","Chak rechèch ak chak paj, nan lòd"),()=>LV.go("history"),"home-history"],
      ["Fontes","Fontes","fontes",T("Sources","Sources","Sous"),T("Fontes: the well of sources","Fontes : le puits des sources","Fontes: pi sous yo"),()=>{if(LV.fontes&&LV.fontes.open)LV.fontes.open();},"home-fontes"],
      ["Travel",T("Travel","Voyages","Vwayaj"),"rose",T("Fares","Tarifs","Pri"),T("Flights, trains and fares: compare, book with the airline, and see when fares are lowest","Vols, trains et tarifs : comparer, réserver auprès de la compagnie et voir quand les tarifs sont les plus bas","Vòl, tren ak pri: konpare, rezève ak konpayi a epi wè ki lè pri yo pi ba"),()=>LV.go("travel"),"home-travel"],
      ["Interpres","Interpres","quote",T("No AI","Sans IA","San IA"),T("Translate words and sentences, from dictionaries and people, with no AI","Traduire mots et phrases, d’après les dictionnaires et les gens, sans IA","Tradui mo ak fraz, dapre diksyonè ak moun, san IA"),()=>LV.go("interpres"),"home-interpres"]]
      .map(d=>({title:d[1],key:d[0],motif:d[2],sub:d[3],tone:"t-plum",h:180,w:50,id:d[6],label:d[1]+": "+d[4],tip:{t:d[1],s:d[4],a:T("Open","Ouvrir","Louvri")},go:d[5]}));
    const wait=(LV.later.list||[]).slice(0,4).map(l=>({title:String(l.q||l.title||l.url||""),motif:"mark",sub:T("Waiting","En attente","Ap tann"),tone:"t-vel",slip:true,
      label:T("Waiting for you: ","Ce qui vous attend : ","Sa k ap tann ou: ")+(l.q||l.title||l.url)+(l.q?T(". Search it now",". Le chercher maintenant",". Chèche l kounye a"):T(". Open the page",". Ouvrir la page",". Louvri paj la")),
      tip:{t:String(l.q||l.title||l.url||""),s:T("Waiting for you","Ce qui vous attend","Sa k ap tann ou"),a:l.q?T("Search it now","Le chercher maintenant","Chèche l kounye a"):T("Open the page you kept for later","Ouvrir la page gardée pour plus tard","Louvri paj ou te kenbe pou pita")},
      go:()=>{if(l.q){LV.later.remove(l.id);UI.submit(l.q);}else if(l.url)LV.openUrl(l.url);}}));
    const items=LV.lib.items||[],n=items.length;
    const kept=[{cover:true,title:T("The Library","La Bibliothèque","Bibliyotèk la"),big:LV.num(n),sub:n===1?T("page kept","page gardée","paj kenbe"):T("pages kept","pages gardées","paj kenbe"),tone:"t-aub",motif:"key",id:"home-library",
        label:T("The library: ","La bibliothèque : ","Bibliyotèk la: ")+LV.num(n)+" "+(n===1?T("page kept on this device","page gardée sur cet appareil","paj kenbe sou aparèy sa a"):T("pages kept on this device","pages gardées sur cet appareil","paj kenbe sou aparèy sa a"))+T(". Open the library",". Ouvrir la bibliothèque",". Louvri bibliyotèk la"),
        tip:{t:T("The library","La bibliothèque","Bibliyotèk la"),s:n?LV.num(n)+T(" pages, papers, books and files to search with no connection"," pages, articles, livres et fichiers à chercher sans connexion"," paj, atik, liv ak fichye pou chèche san koneksyon"):T("Press Keep on any result and it stays here, searchable offline.","Appuyez sur Garder sur un résultat et il reste ici, cherchable hors ligne.","Peze Kenbe sou nenpòt rezilta epi l ap rete la a, ou ka chèche l san koneksyon."),
          a:T("Open the library","Ouvrir la bibliothèque","Louvri bibliyotèk la")},go:()=>LV.go("library")}]
      .concat(items.slice(0,2).map(it=>{const host=it.url?LV.host(it.url):"";return {title:String(it.title||host||T("A page kept","Une page gardée","Yon paj kenbe")),sub:host||T("Kept","Gardé","Kenbe"),motif:"key",
        label:T("Kept: ","Gardé : ","Kenbe: ")+(it.title||host)+T(". Read it",". Le lire",". Li l"),tip:{t:String(it.title||host),s:T("Kept","Gardé","Kenbe")+(host?" · "+host:""),a:T("Read it with no connection","Le lire sans connexion","Li l san koneksyon")},
        go:()=>{if(it.html||it.text||it.plain)LV.go("read",{id:it.id});else if(it.url)LV.openUrl(it.url);}};}))
      .concat([{title:T("Take a topic offline","Emporter un sujet hors ligne","Pran yon sijè san koneksyon"),motif:"plus",tone:"t-vel",blank:true,h:170,w:46,id:"home-offline",label:T("Take a topic offline","Emporter un sujet hors ligne","Pran yon sijè san koneksyon"),
        tip:{t:T("Take a topic offline","Emporter un sujet hors ligne","Pran yon sijè san koneksyon"),s:T("Keep the first encyclopaedia articles on a subject, to read with no connection","Garder les premiers articles d’encyclopédie sur un sujet, à lire sans connexion","Kenbe premye atik ansiklopedi sou yon sijè, pou li san koneksyon"),a:T("Choose a subject","Choisir un sujet","Chwazi yon sijè")},
        go:()=>UI.takeOffline()}]);
    const vols=recent.map(e=>{const sch=e.mode==="scholarly",when=dayWord(e.at);return {title:e.q,sub:when,motif:sch?"laurel":"star",
      label:e.q+(sch?T(", scholarly",", savant",", akademik"):"")+(when?", "+when.toLowerCase():"")+T(": search again"," : chercher à nouveau",": chèche ankò"),
      tip:{t:e.q,s:(sch?T("Scholarly","Savant","Akademik")+" · ":"")+when,a:sch?T("Search the scholarly record again for this","Chercher à nouveau ceci dans la recherche savante","Chèche sa ankò nan rechèch akademik"):T("Search for this again","Chercher ceci à nouveau","Chèche sa ankò")},
      go:()=>{LV.set("mode",sch?"scholarly":"everyday");UI.bar();UI.submit(e.q);},
      remove:()=>forget([e.q]),removeLabel:T("Remove this search","Retirer cette recherche","Retire rechèch sa a"),
      pick:b=>{if(picked.has(e.q))picked.delete(e.q);else picked.add(e.q);LV.shelf.picked(b,picked.has(e.q));if(toolBox)toolBox._count();}};});
    toolBox=tools();
    const bays=[{id:"recent",domId:"home-last",numeral:"I",label:T("Pick up where you left off","Reprendre où vous en étiez","Kontinye kote ou te rive a"),tools:toolBox,books:vols,
        empty:LV.S.history===false?T("History is paused in Display, so no search is kept.","L’historique est en pause dans Affichage : aucune recherche n’est gardée.","Istwa a an poz nan Afichaj, kidonk okenn rechèch pa kenbe."):T("Your recent searches appear here (History can be paused in Display).","Vos recherches récentes apparaissent ici (l’historique peut être mis en pause dans Affichage).","Dènye rechèch ou yo parèt isit la (ou ka mete Istwa a an poz nan Afichaj).")},
      {id:"desk",numeral:"II",label:T("On your desk","Sur votre bureau","Sou biwo ou"),books:wait.concat(desk)},
      {id:"kept",numeral:"III",label:T("Kept on this device","Gardé sur cet appareil","Kenbe sou aparèy sa a"),books:kept}].filter(b=>hidden.indexOf(b.id)<0);
    const ROMAN=["I","II","III"];bays.forEach((b,i)=>{b.numeral=ROMAN[i];});
    LV.shelf.build(bcase,bays);}
  const gen=(me.shelfGen=(me.shelfGen||0)+1);
  draw();
  /* the past searches come from History, each search once, the latest first */
  LV.hist.all().then(hs=>{if(!me.view.isConnected||me.shelfGen!==gen)return;const seen={},qs=[];(hs||[]).forEach(e=>{if(e.kind==="q"&&e.q&&!seen[e.q]&&qs.length<5){seen[e.q]=1;qs.push(e);}});
    if(!qs.length)return;recent=qs;draw();}).catch(()=>{});}

/* ---------- the page's own keys, once for every Home ---------- */
W.addEventListener("pointermove",e=>{
  if(DOOR){if(DOOR.el.isConnected){DOOR.move(e);return;}DOOR=null;if(cur&&cur.view.isConnected)activate(cur.hero);}   /* (the door's astrolabe, while it stands) */
  if(!cur||!cur.view.isConnected)return;const SH=LV.shelf.scene;SH.move(e,STILL());if(SH.over())activate(SH);else if(G.scene!==SH)cur.hero.move(e);},{passive:true});
HTML.addEventListener("pointerleave",()=>{if(DOOR)DOOR.leave();if(!cur)return;cur.plate.leave();cur.astro.leave();LV.shelf.scene.leave();});
let rsT=0;W.addEventListener("resize",()=>{clearTimeout(rsT);rsT=setTimeout(()=>{if(DOOR&&DOOR.el.isConnected)DOOR.paint();if(!cur||!cur.view.isConnected)return;cur.plate.place();cur.astro.paint();},120);});
/* the masthead takes its ground only once the page runs under it */
let scr=null;const onScroll=()=>{const on=(W.scrollY||D.documentElement.scrollTop||0)>2;if(on!==scr){scr=on;HTML.classList.toggle("cv-scrolled",on);}};W.addEventListener("scroll",onScroll,{passive:true});onScroll();
/* another page: Home's marks go, and its scene stops */
LV.on("rendered",r=>{const home=r&&r.path==="home";HTML.classList.toggle("cv-home",home);
  if(!home){if(!(DOOR&&G.scene===DOOR&&DOOR.el.isConnected)){stop();G.scene=null;}cur=null;}onScroll();});   /* (the door's astrolabe goes on while the door stands) */
/* the day and the night, and the gold's finish: the astrolabe painted again, the bookcase dressed again */
function redress(){if(DOOR&&DOOR.el.isConnected)DOOR.paint(true);if(!cur||!cur.view.isConnected)return;LV.shelf.dress();cur.astro.paint(true);}
LV.on("dress",()=>setTimeout(redress,0));
LV.on("settings",k=>{if(k==="dress"||k==="gold"||k==="tintDay"||k==="ground")setTimeout(redress,0);
  if(k==="motion"){if(STILL())stop();else wake();}
  if(!cur||!cur.view.isConnected)return;
  if(k==="mode")cur.syncMode(LV.S.mode);
  else if(k==="homeLook")cur.setLook(LV.S.homeLook);
  else if(k==="homeClear")cur.clear(!!LV.S.homeClear,true);});
/* a search removed elsewhere, a page kept or let go: the bookcase follows (the bookcase alone, so words being typed are never lost) */
let rdT=0;function redraw(){clearTimeout(rdT);rdT=setTimeout(()=>{if(cur&&cur.view.isConnected&&!D.querySelector(".bc-bay.choosing"))cur.shelves();},250);}
LV.on("library",redraw);LV.on("later",redraw);LV.on("history",redraw);LV.on("homecards",redraw);
})();
