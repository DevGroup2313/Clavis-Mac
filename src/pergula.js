/* CLAVIS · PERGULA, THE HEAD OF CUSTODIA (build 188)
   Her words (6 December 2026): "I also truly hate the Custodia page 3D design, I want you to redo it because you are just copying Ingenium's
   design and just adding Clavis' logo in it which is really lazy and below my standards. I want you to actually redesign it and provide me
   with different options for me to choose from." Four were drawn for her on the real page, none a dial or an orbit: Catena, the keeper's
   chain; Arca, the casket of locks; Charta, the sealed charter; Pergula, the golden wisteria. Her choice, the same day: "I choose the 4th
   option - Pergula please build it into the add and continue working on my list of requests."
   Pergula (Latin: an arbour). A gilded arbour, its arch and posts in champagne gold, hung with wisteria, the colour Clavis wears by day. Each
   key Clavis keeps hangs on a gold thread under its own raceme: in full flower when the key has a way back, in bud when it has none yet; a
   key not in use hangs bare, in pewter. Each key's bow is its own: the sign-in a quatrefoil pierced with a padlock, the backup phrases a
   round seal pierced with an envelope, keys of your own an eight-point rosette. More wisteria hangs behind; the racemes sway, each in its own
   time, and now and then a petal falls. No leaves: every stem is gold. A key is chosen by pressing it, or with the arrow keys; the chosen key
   turns once on its thread and glows. A mouse over the arbour leans it a little.
   Only transforms and opacity move. Nothing moves while the arbour is out of sight; the page's rest (html.cv-rest: 40 seconds without input,
   the window in the background or hidden) pauses it as it pauses every ornament; Motion: Still and the device's reduced motion keep it still.
   Every shape is drawn here from numbers: nothing is fetched, and no word from outside is written into a drawing.
   LV.pergula(keys, cur, pick): keys are [{k, name, line, st}], st "ok" (a way back), "no" (none yet) or "idle" (nothing to keep yet); cur is
   the key chosen, or null; pick(k) is called when a key is pressed. It gives {el, sig, cur, set(k, quiet)}: set chooses a key (quiet: without
   its turn). LV.pergula.sig(keys) names the keys, their states and the language: the arbour is drawn again when it changes. */
(function(){
"use strict";
var LV=window.LV;if(!LV)return;
var D=document,NS="http://www.w3.org/2000/svg";
function T(en,fr,ht){return LV.T(en,fr,ht);}
function still(){try{return !!(LV.still&&LV.still());}catch(e){return false;}}
function f(n){return String(Math.round(n*100)/100);}
function rnd(seed){var s=(seed>>>0)||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function mk(tag,cls,at){var e=D.createElement(tag);if(cls)e.className=cls;if(at)for(var k in at)if(at[k]!=null)e.setAttribute(k,at[k]);return e;}
/* a drawing, from the fixed shapes below and numbers only */
function svg(vb,inner){var w=D.createElement("div");w.innerHTML='<svg xmlns="'+NS+'" viewBox="'+vb+'" aria-hidden="true" focusable="false">'+inner+'</svg>';return w.firstChild;}

/* ---------- the materials: champagne gold, pewter for a key not in use, the wisteria's florets from bud to full flower ---------- */
function stops(a){return a.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!=null?' stop-opacity="'+s[2]+'"':'')+'/>';}).join("");}
var DEFS='<svg xmlns="'+NS+'" id="pg-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>'+
  '<linearGradient id="pg-gold" x1="0" y1="0" x2="1" y2="1">'+stops([[0,"#fff6dc"],[.24,"#efd595"],[.5,"#c99a45"],[.72,"#9c7431"],[.88,"#dcb96c"],[1,"#f7e5b0"]])+'</linearGradient>'+
  '<linearGradient id="pg-goldh" x1="0" y1="0" x2="1" y2="0">'+stops([[0,"#8d6829"],[.28,"#e6c983"],[.5,"#fff2cf"],[.72,"#cfa452"],[1,"#87612a"]])+'</linearGradient>'+
  '<linearGradient id="pg-goldv" x1="0" y1="0" x2="0" y2="1">'+stops([[0,"#fbeec6"],[.4,"#dbb565"],[.75,"#a47a32"],[1,"#e2c37c"]])+'</linearGradient>'+
  /* a key: one gradient across the whole key, in the key's own units, so that its parts join with no seam */
  '<linearGradient id="pg-kg" gradientUnits="userSpaceOnUse" x1="-16" y1="8" x2="16" y2="96">'+stops([[0,"#fff5d6"],[.2,"#ecd08e"],[.45,"#c69744"],[.62,"#9a7230"],[.8,"#dfbd73"],[1,"#b88a3e"]])+'</linearGradient>'+
  '<linearGradient id="pg-kp" gradientUnits="userSpaceOnUse" x1="-16" y1="8" x2="16" y2="96">'+stops([[0,"#fbfafc"],[.3,"#d9d5de"],[.55,"#a49dac"],[.8,"#d5d1da"],[1,"#9a93a3"]])+'</linearGradient>'+
  '<linearGradient id="pg-pewterh" x1="0" y1="0" x2="1" y2="0">'+stops([[0,"#8f8898"],[.3,"#d6d1db"],[.5,"#fbfafc"],[.72,"#bdb7c4"],[1,"#857e8e"]])+'</linearGradient>'+
  '<radialGradient id="pg-fl1" cx=".4" cy=".35" r=".7">'+stops([[0,"#fbf5fd"],[.6,"#e2cdee"],[1,"#b996cf"]])+'</radialGradient>'+
  '<radialGradient id="pg-fl2" cx=".4" cy=".35" r=".7">'+stops([[0,"#f1e5f8"],[.6,"#c9a8de"],[1,"#9b74b8"]])+'</radialGradient>'+
  '<radialGradient id="pg-fl3" cx=".4" cy=".35" r=".7">'+stops([[0,"#e3d0ef"],[.6,"#a985c4"],[1,"#76509a"]])+'</radialGradient>'+
  '<radialGradient id="pg-fl4" cx=".4" cy=".35" r=".7">'+stops([[0,"#c7aedd"],[.6,"#835fa6"],[1,"#553676"]])+'</radialGradient>'+
  '<radialGradient id="pg-shade" cx=".5" cy=".5" r=".5">'+stops([[0,"#3c1e34",.24],[1,"#3c1e34",0]])+'</radialGradient>'+
  '</defs></svg>';
function defs(){if(!D.getElementById("pg-defs")&&D.body){var w=D.createElement("div");w.innerHTML=DEFS;D.body.appendChild(w.firstChild);}}

/* ---------- the keys Clavis keeps, drawn as keys: each bow its own; the ring at (0,0), the tip at (0,92) ---------- */
function star(cx,cy,ro,ri,n){var p="";for(var i=0;i<n*2;i++){var a=Math.PI*i/n-Math.PI/2,r=i%2?ri:ro;p+=(i?"L":"M")+f(cx+r*Math.cos(a))+" "+f(cy+r*Math.sin(a));}return p+"Z";}
function quatre(cx,cy,r){return "M"+f(cx-r)+" "+f(cy-r)+"A"+r+" "+r+" 0 0 1 "+f(cx+r)+" "+f(cy-r)+"A"+r+" "+r+" 0 0 1 "+f(cx+r)+" "+f(cy+r)+
  "A"+r+" "+r+" 0 0 1 "+f(cx-r)+" "+f(cy+r)+"A"+r+" "+r+" 0 0 1 "+f(cx-r)+" "+f(cy-r)+"Z";}
function bow(k,g,flat){
  if(k==="signin")return '<path fill="'+g+'" d="'+quatre(0,30,7)+'"/>'+(flat?"":
    '<path class="pg-en" d="'+quatre(0,30,5.2)+'"/><path class="pg-hs" d="M-2.5 29.4v-2.3a2.5 2.5 0 0 1 5 0v2.3"/><rect class="pg-h" x="-3.8" y="29.2" width="7.6" height="5.8" rx="1.2"/>');
  if(k==="backup")return '<circle fill="'+g+'" cx="0" cy="30" r="13"/>'+(flat?"":
    '<circle class="pg-en" cx="0" cy="30" r="10"/><rect class="pg-hs" x="-5.6" y="26.3" width="11.2" height="7.8" rx="1"/><path class="pg-hs" d="M-5.2 26.9 0 31l5.2-4.1"/>');
  return '<path fill="'+g+'" d="'+star(0,30,13.8,8.8,8)+'"/>'+(flat?"":'<circle class="pg-en" cx="0" cy="30" r="7"/><circle class="pg-h" cx="0" cy="30" r="3.3"/>');}
function keyShape(k,g,gh,flat){
  return '<circle cx="0" cy="6.6" r="5.4" fill="none" stroke="'+g+'" stroke-width="2.4"/><rect x="-1.5" y="11" width="3" height="6" rx="1" fill="'+g+'"/>'+bow(k,g,flat)+
    '<rect x="-4.6" y="44" width="9.2" height="3.2" rx="1.3" fill="'+g+'"/><rect x="-3.7" y="47.9" width="7.4" height="2.4" rx="1" fill="'+g+'"/>'+
    '<rect x="-2.3" y="49.6" width="4.6" height="39" rx="2.2" fill="'+gh+'"/>'+
    '<path d="M2 71.5h12.4v4.2h-3.6v3.4h3.6v5.4h-5.2v3.2H2z" fill="'+g+'"/><circle cx="0" cy="89.6" r="2.8" fill="'+g+'"/>';}
/* a key with no way back yet keeps its gold, its piercing in garnet */
function keyArt(k,st){var idle=st==="idle",g=idle?"url(#pg-kp)":"url(#pg-kg)",gh=idle?"url(#pg-pewterh)":"url(#pg-goldh)";
  return '<g transform="translate(1.3 1.7)" opacity=".16">'+keyShape(k,"#3a1d33","#3a1d33",true)+'</g>'+(st==="no"?'<g class="pg-no">'+keyShape(k,g,gh,false)+'</g>':keyShape(k,g,gh,false));}

/* ---------- the arbour: its arch two curves, the wisteria hung from the inner one ---------- */
function bez(p,t){var u=1-t;return [u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]];}
var OUT=[[22,76,36,34,84,20,128,20],[128,20,172,20,220,34,234,76]],INN=[[36,78,49,46,90,34,128,34],[128,34,166,34,207,46,220,78]];
function arcY(x){var best=34,bd=1e9;INN.forEach(function(p){for(var t=0;t<=1.0001;t+=.01){var q=bez(p,t),d=Math.abs(q[0]-x);if(d<bd){bd=d;best=q[1];}}});return best;}
/* a raceme of wisteria, its florets palest at the top: "bloom" in full flower, "bud" closed and short, "deco" for the wisteria behind */
function raceme(len,kind,seed){
  var r=rnd(seed),s='<path d="M0 0C.6 '+f(len*.3)+' -1.2 '+f(len*.62)+' .4 '+f(len)+'" fill="none" stroke="#b49663" stroke-width=".9" stroke-opacity=".8"/>';
  var rows=kind==="bud"?7:Math.round(len/2.3),out=[];
  for(var j=0;j<rows;j++){
    var t=j/(rows-1),y=2+t*len,w=(kind==="bud"?3:9.5)*(1-t)+1.6,size=(kind==="bud"?1.5:3.4)*(1-t*.62)+.9,per=t<.8?2:1;
    for(var q=0;q<per;q++){
      var x=(r()-.5)*2*w*(.55+.45*r()),yy=y+(r()-.5)*2.2,rx=size*(.85+r()*.3),ry=rx*.78,
        tone=kind==="bud"?(t<.5?2:3):(t<.25?1:t<.5?2:t<.78?3:4);
      out.push({y:yy,s:'<ellipse cx="'+f(x)+'" cy="'+f(yy)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="url(#pg-fl'+tone+')"/>'});}}
  out.sort(function(a,b){return a.y-b.y;});
  return s+out.map(function(o){return o.s;}).join("");}
function arbour(){var bal="";
  [0,1].forEach(function(h){[.14,.28,.42,.56,.7,.84].forEach(function(t){var a=bez(OUT[h],t),b=bez(INN[h],t);bal+='<path d="M'+f(a[0])+" "+f(a[1]+2)+"L"+f(b[0])+" "+f(b[1]-1)+'"/>';});});
  return '<ellipse class="pg-shade" cx="128" cy="248" rx="104" ry="6" fill="url(#pg-shade)"/>'+
    '<g fill="url(#pg-goldh)"><rect x="26.5" y="74" width="7" height="168"/><rect x="222.5" y="74" width="7" height="168"/></g>'+
    '<g fill="url(#pg-gold)"><rect x="23" y="70" width="14" height="5" rx="1.5"/><rect x="219" y="70" width="14" height="5" rx="1.5"/><rect x="22" y="240" width="16" height="6" rx="1.5"/><rect x="218" y="240" width="16" height="6" rx="1.5"/></g>'+
    '<g fill="none" stroke="url(#pg-goldh)" stroke-width="1.5" stroke-linecap="round">'+bal+'</g>'+
    '<path d="M22 76C36 34 84 20 128 20s92 14 106 56" fill="none" stroke="url(#pg-goldv)" stroke-width="6.4" stroke-linecap="round"/>'+
    '<path d="M36 78C49 46 90 34 128 34s79 12 92 44" fill="none" stroke="url(#pg-gold)" stroke-width="2.6" stroke-linecap="round"/>'+
    '<path d="M128 4.6l1.7 4.2h-3.4z" fill="url(#pg-gold)"/><circle cx="128" cy="12.8" r="4.6" fill="url(#pg-gold)"/>'+
    '<g fill="none" stroke="url(#pg-gold)" stroke-width="1.2" stroke-linecap="round"><path d="M30 92c-6 4-8 10-5 15M226 92c6 4 8 10 5 15"/></g>';}
function spread(n,sp,max){var s=n>1?Math.min(sp,max/(n-1)):0,out=[];for(var i=0;i<n;i++)out.push(128+(i-(n-1)/2)*s);return out;}
/* a hanging thing, in the arbour's 256 units: it swings from its top */
function hangBox(cx,top,w,h,z,dur,delay,cls){var o=mk("div","pg-hang"+(cls?" "+cls:""));
  o.style.left=f((cx-w/2)/2.56)+"%";o.style.top=f(top/2.56)+"%";o.style.width=f(w/2.56)+"%";o.style.height=f(h/2.56)+"%";o.style.setProperty("--z",String(z));
  var sw=mk("div","pg-swing");sw.style.animationDuration=f(dur)+"s";sw.style.animationDelay="-"+f(delay)+"s";o.appendChild(sw);return {o:o,sw:sw};}

/* nothing moves while the arbour is out of sight (one watcher for the page; an arbour taken away is let go) */
var IO=null;
function watch(box){if(!window.IntersectionObserver)return;
  if(!IO)IO=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.target.isConnected){IO.unobserve(e.target);return;}e.target.classList.toggle("pg-rest",!e.isIntersecting);});});
  IO.observe(box);}
function okOf(st){return st==="ok"?"1":st==="no"?"0":"-";}
function sig(keys){return LV.lang()+"|"+keys.map(function(x){return x.k+":"+x.st;}).join(" ");}

LV.pergula=function(keys,cur,pick){defs();
  var wrap=mk("div","cu-pg",{id:"cu-pgwrap"}),
    box=mk("div","pg-stage",{id:"cu-arbor",role:"group","aria-label":T("Pergula, the golden wisteria: a key for each key Clavis keeps","Pergula, la glycine dorée : une clé pour chaque clé que garde Clavis","Pergula, glisin an lò a: yon kle pou chak kle Clavis kenbe")}),
    scene=mk("div","pg-scene"),lab=mk("div","cu-lab",{id:"cu-lab","aria-live":"polite"});
  box.appendChild(scene);wrap.appendChild(box);wrap.appendChild(lab);
  /* the wisteria behind */
  [[46,46,11],[66,64,12],[102,40,13],[154,42,14],[190,62,15],[210,48,16]].forEach(function(d,i){
    var hb=hangBox(d[0],arcY(d[0]),28,d[1]+6,-12,5.6+i*.53,i*1.3,"pg-deco");hb.sw.appendChild(svg("-14 0 28 "+(d[1]+6),raceme(d[1],"deco",d[2])));scene.appendChild(hb.o);});
  /* the arbour */
  var ar=mk("div","pg-layer");ar.style.setProperty("--z","0");ar.appendChild(svg("0 0 256 256",arbour()));scene.appendChild(ar);
  /* a key for each key, under its own raceme */
  var xs=spread(keys.length,48,136);
  var btns=keys.map(function(x,i){
    var y0=arcY(xs[i])+1,len=x.st==="ok"?62:x.st==="no"?24:0,ring=x.st==="ok"?64:70,H=ring+76;
    var art='<path d="M0 0V'+ring+'" stroke="url(#pg-goldh)" stroke-width="1" fill="none"/>'+(len?raceme(len,x.st==="ok"?"bloom":"bud",31+i):"")+
      '<g transform="translate(0 '+ring+') scale(.78)">'+keyArt(x.k,x.st)+'</g>';
    var hb=hangBox(xs[i],y0,44,H,[12,22,16,20,14][i%5],5.8+i*.45,i*1.6);
    var b=mk("button","pg-key",{type:"button",id:"cu-pk-"+x.k,"data-k":x.k,"data-ok":okOf(x.st),"aria-pressed":"false","aria-label":x.name+": "+x.line,"data-tip":x.name});
    var t=mk("span","pg-turn");t.appendChild(svg("-22 0 44 "+H,art));b.appendChild(t);
    b.addEventListener("click",function(e){e.stopPropagation();pick(x.k);});
    hb.sw.appendChild(b);scene.appendChild(hb.o);return b;});
  /* now and then a petal falls */
  [[92,92,10.5,0,18],[146,84,12.5,4.2,-14],[176,96,14,8.6,12]].forEach(function(p){
    var e=mk("span","pg-petal");e.style.left=f(p[0]/2.56)+"%";e.style.top=f(p[1]/2.56)+"%";e.style.animationDuration=p[2]+"s";e.style.animationDelay="-"+p[3]+"s";
    e.style.setProperty("--dx",String(p[4]));e.appendChild(svg("-4 -3 8 6",'<ellipse rx="3.2" ry="2" fill="url(#pg-fl2)"/>'));scene.appendChild(e);});
  /* a mouse leans the arbour a little; a finger does not */
  box.addEventListener("pointermove",function(e){if(e.pointerType==="touch"||still())return;
    var r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    scene.style.transform="rotateX("+f(-y*9)+"deg) rotateY("+f(x*14)+"deg)";});
  box.addEventListener("pointerleave",function(){scene.style.transform="";});
  function setLab(x){while(lab.firstChild)lab.removeChild(lab.firstChild);var b=mk("b"),s=mk("small");
    if(!x){b.textContent=T("Press a key","Touchez une clé","Peze yon kle");s.textContent=T("for its ways back","pour ses chemins de retour","pou wè chemen pou tounen li yo");}
    else{b.textContent=x.name;s.textContent=x.line;s.setAttribute("data-ok",okOf(x.st));}
    lab.appendChild(b);lab.appendChild(s);}
  var api={el:wrap,sig:sig(keys),cur:null,set:function(k,quiet){api.cur=k;var x=null,xb=null;
    btns.forEach(function(b,i){var on=keys[i].k===k;b.setAttribute("aria-pressed",on?"true":"false");if(on){x=keys[i];xb=b;}});
    setLab(x);
    /* the chosen key turns once on its thread */
    if(!quiet&&xb&&!still()){xb.classList.remove("spin");void xb.offsetWidth;xb.classList.add("spin");clearTimeout(xb._pgT);xb._pgT=setTimeout(function(){xb.classList.remove("spin");},1000);}}};
  box.addEventListener("keydown",function(e){var i=keys.map(function(x){return x.k;}).indexOf(api.cur),n=-1;
    if(e.key==="ArrowRight"||e.key==="ArrowDown")n=(i+1)%keys.length;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")n=i<0?keys.length-1:(i+keys.length-1)%keys.length;
    if(n<0)return;e.preventDefault();pick(keys[n].k);var nb=D.getElementById("cu-pk-"+keys[n].k);if(nb)nb.focus();});
  api.set(cur,true);watch(box);
  return api;};
LV.pergula.sig=sig;
})();
