/* CLAVIS · ITS LOGO (build 110). Her choice (22 November 2026): "I choose the astrolabe 3D design for the logo of the Clavis app but I
   want this original logo look for Option C - The Catalogue kept as backup for the logo." Before it, of the first round drawn on the
   family's coin plate: "they all look very basic and unimpressive, please do not limit it to the seal design or the coin look ... I want
   each app's logo design and animation to be unique and curated and specifically designed to fit the identity of the app".
   So Clavis's logo is an object, not a plate: the scholar's astrolabe, the instrument for finding one's way, hung from its ring by a
   pierced Gothic throne, with the hours in Roman numerals on its gold limb, an engraved plate, an openwork rete, and the slim gold key
   laid across as its rule. Under the pointer it sways a little on its ring; pressed, it swings, the rete turns a quarter, and the key
   sweeps round and settles on the present hour. The second choice, in Display, Look, Logo: the catalogue cabinet (a library's card
   catalogue, the first search engine; its drawer labelled CLAVIS comes out and its cards riffle up). Each is drawn as layers standing at
   their own depths inside the family's fidget button (src/seal3d.js). Silent; nothing glints at rest. */
(function(){
"use strict";
var LV=window.LV;
var NS=0;
function f(n){return (Math.round(n*100)/100).toString();}
function pol(r,deg,cx,cy){var a=deg*Math.PI/180;return [(cx==null?120:cx)+r*Math.cos(a),(cy==null?120:cy)+r*Math.sin(a)];}
function arcPath(r,a0,a1,sweep){var p0=pol(r,a0),p1=pol(r,a1);return "M"+f(p0[0])+","+f(p0[1])+" A"+r+","+r+" 0 0 "+sweep+" "+f(p1[0])+","+f(p1[1]);}
function star4(cx,cy,r,w,fill,extra){var pts=[];for(var i=0;i<8;i++){var a=(-90+i*45)*Math.PI/180,rr=i%2===0?r:w;pts.push(f(cx+rr*Math.cos(a))+","+f(cy+rr*Math.sin(a)));}
  return '<polygon points="'+pts.join(" ")+'" fill="'+fill+'"'+(extra||"")+'/>';}
function svg(inner){return '<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+inner+'</svg>';}
/* the colours live in CSS (clavis.css, .sopt), so day and night follow the dress without redrawing */
function defs(u){return '<defs>'+
  '<linearGradient id="'+u+'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf0c8"/><stop offset=".38" stop-color="#e6c77c"/><stop offset=".72" stop-color="#c99b47"/><stop offset="1" stop-color="#8b6224"/></linearGradient>'+
  '<linearGradient id="'+u+'gv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a77a2e"/><stop offset=".45" stop-color="#f3dc9a"/><stop offset="1" stop-color="#8b6224"/></linearGradient>'+
  '<radialGradient id="'+u+'gr" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fbf0c8"/><stop offset=".5" stop-color="#d9b25e"/><stop offset="1" stop-color="#8b6224"/></radialGradient>'+
  '<linearGradient id="'+u+'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sb1)"/><stop offset=".55" style="stop-color:var(--sb2)"/><stop offset="1" style="stop-color:var(--sb3)"/></linearGradient>'+
  '<radialGradient id="'+u+'f" cx=".5" cy=".38" r=".7"><stop offset="0" style="stop-color:var(--sf1)"/><stop offset=".7" style="stop-color:var(--sf2)"/><stop offset="1" style="stop-color:var(--sf3)"/></radialGradient>'+
  '<linearGradient id="'+u+'o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d3d47"/><stop offset=".6" stop-color="#1d1d23"/><stop offset="1" stop-color="#0c0c0f"/></linearGradient>'+
  '<path id="'+u+'top" d="'+arcPath(97,198,342,1)+'"/><path id="'+u+'bot" d="'+arcPath(103.5,162,18,0)+'"/>'+
  '</defs>';}
/* the family's plate: a slim onyx bezel, one gilt fillet, a domed face, the double gold ring, the name above and the day it was begun below */
function plate(u,o){o=o||{};var s='<circle cx="120" cy="120" r="117" fill="url(#'+u+'b)"/><circle cx="120" cy="120" r="111" fill="none" stroke="url(#'+u+'g)" stroke-width="1.6"/>'+
  '<circle cx="120" cy="120" r="109" fill="url(#'+u+'f)"/>';
  if(!o.bare)s+='<circle cx="120" cy="120" r="92" fill="none" stroke="url(#'+u+'g)" stroke-width=".9"/><circle cx="120" cy="120" r="89" fill="none" stroke="url(#'+u+'g)" stroke-width=".45"/>'+
    '<text style="font-family:var(--caps);font-weight:600;letter-spacing:5px" font-size="10" fill="var(--sink)"><textPath href="#'+u+'top" startOffset="50%" text-anchor="middle">CLAVIS</textPath></text>'+
    '<text style="font-family:var(--caps);font-weight:600;letter-spacing:1.6px" font-size="5.6" fill="var(--sdate)"><textPath href="#'+u+'bot" startOffset="50%" text-anchor="middle">XIX · NOVEMBRIS · MMXXVI</textPath></text>'+
    star4(pol(99,180)[0],pol(99,180)[1],3.4,1.1,"url(#"+u+"g)")+star4(pol(99,0)[0],pol(99,0)[1],3.4,1.1,"url(#"+u+"g)");
  return s;}
/* the family's key, slim and long: its bow round the star, its collar, its shaft and a two-step bit; drawn on its own axis (x = 0),
   the bow's centre at y = by, the tip at y = ty */
function key(u,by,br,ty,w,starFill){var s='<circle cx="0" cy="'+by+'" r="'+br+'" fill="none" stroke="url(#'+u+'g)" stroke-width="'+f(w*1.15)+'"/>'+
  '<circle cx="0" cy="'+by+'" r="'+f(br-w*.58)+'" fill="none" stroke="#8b6224" stroke-opacity=".45" stroke-width=".6"/>'+
  '<rect x="'+f(-w*.95)+'" y="'+f(by+br+w*.3)+'" width="'+f(w*1.9)+'" height="'+f(w*.9)+'" rx="'+f(w*.3)+'" fill="url(#'+u+'g)"/>'+
  '<rect x="'+f(-w/2)+'" y="'+f(by+br+w*1.1)+'" width="'+w+'" height="'+f(ty-(by+br+w*1.1))+'" rx="'+f(w/2)+'" fill="url(#'+u+'gv)"/>'+
  '<path d="M'+f(w*.45)+','+f(ty-w*4.4)+' h'+f(w*2.6)+' v'+f(w*1.3)+' h'+f(-w*1.1)+' v'+f(w*1)+' h'+f(w*1.1)+' v'+f(w*1.6)+' h'+f(-w*2.6)+' z" fill="url(#'+u+'g)" stroke="#8b6224" stroke-opacity=".5" stroke-width=".4"/>'+
  star4(0,by,br*.78,br*.26,starFill||"var(--sstar)",' stroke="#8b6224" stroke-opacity=".35" stroke-width=".4"')+'<circle cx="0" cy="'+by+'" r="'+f(br*.12)+'" fill="#fffdf6"/>';
  return s;}

function tween(ms,step,done,ease){var t0=0;ease=ease||function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;};
  function fr(now){if(!t0)t0=now;var t=Math.min(1,(now-t0)/ms);step(ease(t),t);if(t<1)requestAnimationFrame(fr);else if(done)done();}requestAnimationFrame(fr);}
function seg(t,a,b){return t<=a?0:t>=b?1:(t-a)/(b-a);}
function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;}
function back(x){var c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);}

var OPTS={};
/* ================= THE SECOND ROUND (her words: "please do not limit it to the seal design or the coin look ... I want each app's logo
   design and animation to be unique and curated and specifically designed to fit the identity of the app"; of the first round, the
   Catalogue and the Astrolabe "look promising and interesting"). No plate and no coin: each is the object itself. ================= */
function woodDefs(u){return '<defs><linearGradient id="'+u+'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34343c"/><stop offset=".5" stop-color="#202026"/><stop offset="1" stop-color="#121216"/></linearGradient>'+
  '<linearGradient id="'+u+'wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c3c45"/><stop offset=".55" stop-color="#26262d"/><stop offset="1" stop-color="#18181d"/></linearGradient>'+
  '<linearGradient id="'+u+'iv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#efe4cb"/></linearGradient></defs>';}
var LBL=[["A · C","D · F","G · I"],["J · L","CLAVIS","P · R"],["S · U","V · X","Y · Z"]];
function drawerFace(u,x,y,w,hh,label,special){var s='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="2.6" fill="url(#'+u+'wd)" stroke="#000" stroke-opacity=".55" stroke-width=".6"/>'+
  '<path d="M'+(x+1.2)+','+(y+hh-1.4)+' V'+(y+1.4)+' H'+(x+w-1.2)+'" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width=".9"/>'+
  '<path d="M'+(x+1.4)+','+(y+hh-1.1)+' H'+(x+w-1.1)+' V'+(y+1.6)+'" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".9"/>';
  var lw=special?30:24,lx=x+(w-lw)/2,ly=y+7;
  s+='<rect x="'+f(lx)+'" y="'+ly+'" width="'+lw+'" height="10" rx="1.3" fill="url(#'+u+'g)" stroke="#5a3d10" stroke-width=".45"/>'+
    '<rect x="'+f(lx+2)+'" y="'+(ly+2)+'" width="'+(lw-4)+'" height="6" rx=".6" fill="url(#'+u+'iv)"/>'+
    '<text x="'+f(x+w/2)+'" y="'+f(ly+6.6)+'" text-anchor="middle" font-size="'+(special?4.4:4.2)+'" letter-spacing="'+(special?.9:.5)+'" style="font-family:var(--caps);font-weight:700" fill="'+(special?"#7c5a17":"#2a2620")+'">'+label+'</text>'+
    '<circle cx="'+f(lx-1.6)+'" cy="'+(ly+5)+'" r=".9" fill="#6b4a14"/><circle cx="'+f(lx+lw+1.6)+'" cy="'+(ly+5)+'" r=".9" fill="#6b4a14"/>';
  if(!special)s+='<path d="M'+f(x+w/2-6)+','+(y+hh-13)+' a6,6 0 0 0 12,0 z" fill="url(#'+u+'g)" stroke="#5a3d10" stroke-width=".45"/><path d="M'+f(x+w/2-4.4)+','+(y+hh-12.4)+' a4.4,4.4 0 0 0 8.8,0" fill="none" stroke="#3d2a08" stroke-opacity=".45" stroke-width=".5"/>';
  return s;}
OPTS.cabinet={name:["The Catalogue Cabinet","Le Meuble à fiches","Kabinè katalòg la"],
  say:["A library's card catalogue in onyx lacquer and brass, the first search engine: nine drawers from A to Z, and in the middle the drawer labelled CLAVIS, whose pull is the key's bow with its star. Pressed, that drawer slides out towards you, its cards riffle up, and the card with the gold star rises highest; under the pointer it eases out a little, as an invitation.",
    "Le fichier d’une bibliothèque, en laque d’onyx et laiton, le premier moteur de recherche : neuf tiroirs de A à Z, et au milieu le tiroir CLAVIS, dont la poignée est l’anneau de la clé avec son étoile. On appuie : ce tiroir sort vers vous, ses fiches se soulèvent et celle à l’étoile d’or monte le plus haut.",
    "Katalòg kat yon bibliyotèk, an lak onis ak kwiv, premye motè rechèch la: nèf tiwa soti A rive Z, e nan mitan an tiwa CLAVIS la, ki gen wonn kle a ak zetwal li kòm manch. Lè w peze, tiwa a glise vin jwenn ou, kat yo leve, e kat ki gen zetwal lò a monte pi wo."],
  noRing:true,
  layers:function(u){var body='';
    body+='<g>';  /* build 126: no soft shadow under the drawing (her words: "remove the blur on the logo") */
    body+='<rect x="30" y="204" width="180" height="11" rx="2.2" fill="url(#'+u+'w)" stroke="url(#'+u+'g)" stroke-width=".9"/>'+
      '<rect x="38" y="214" width="12" height="10" rx="1.4" fill="url(#'+u+'w)" stroke="url(#'+u+'g)" stroke-width=".6"/><rect x="190" y="214" width="12" height="10" rx="1.4" fill="url(#'+u+'w)" stroke="url(#'+u+'g)" stroke-width=".6"/>'+
      '<rect x="36" y="58" width="168" height="148" rx="3" fill="url(#'+u+'w)" stroke="#000" stroke-opacity=".6" stroke-width=".7"/>'+
      '<rect x="39.5" y="61.5" width="161" height="141" rx="2" fill="none" stroke="url(#'+u+'g)" stroke-width=".9"/>'+
      '<rect x="28" y="40" width="184" height="8" rx="2" fill="url(#'+u+'g)" stroke="#6b4a14" stroke-width=".6"/>'+
      '<rect x="32" y="48" width="176" height="12" fill="url(#'+u+'w)"/><line x1="32" y1="48.6" x2="208" y2="48.6" stroke="#000" stroke-opacity=".6" stroke-width="1"/>'+
      '<line x1="32" y1="58.8" x2="208" y2="58.8" stroke="url(#'+u+'g)" stroke-width="1"/>';
    for(var i=0;i<12;i++)body+='<rect x="'+(40+i*14)+'" y="51" width="7" height="5" rx=".8" fill="url(#'+u+'g)" opacity=".85"/>';
    for(var r=0;r<3;r++)for(var c=0;c<3;c++){if(r===1&&c===1)continue;body+=drawerFace(u,44+c*52,68+r*45,48,41,LBL[r][c],false);}
    body+='<rect x="96" y="113" width="48" height="41" rx="2.6" fill="#050507"/>';  /* the opening behind the middle drawer */
    body+='</g>';
    var sh='';
    var cart='<path d="M100,42 V33 A20,20 0 0 1 140,33 V42 Z" fill="url(#'+u+'g)" stroke="#6b4a14" stroke-width=".7"/>'+
      '<path d="M105,41 V34 A15,15 0 0 1 135,34 V41 Z" fill="url(#'+u+'w)"/>'+star4(120,31,8,2.6,"url(#"+u+"g)",' stroke="#6b4a14" stroke-width=".4"')+
      '<circle cx="100" cy="42" r="2.2" fill="url(#'+u+'gr)"/><circle cx="140" cy="42" r="2.2" fill="url(#'+u+'gr)"/>';
    var cards="";for(var k=0;k<6;k++){var cx=100+k*.5,cy=118-k*2.2,gold=k===3,tab=[3,16,28,9,22,33][k];
      cards+='<g class="cb-c cb-c'+k+'"><rect x="'+f(cx)+'" y="'+f(cy)+'" width="40" height="22" rx="1.2" fill="url(#'+u+'iv)" stroke="#8a6424" stroke-opacity=".45" stroke-width=".45"/>'+
        '<path d="M'+f(cx+tab)+','+f(cy+.2)+' l1.6,-4.6 h8 l1.6,4.6 z" fill="'+(gold?"url(#"+u+"g)":"url(#"+u+"iv)")+'" stroke="#8a6424" stroke-opacity=".45" stroke-width=".45"/>'+
        (gold?star4(cx+tab+5.6,cy-2.2,2.6,.9,"#3d2a08"):"")+'<line x1="'+f(cx+3)+'" y1="'+f(cy+4.4)+'" x2="'+f(cx+37)+'" y2="'+f(cy+4.4)+'" stroke="#a5452f" stroke-opacity=".5" stroke-width=".45"/></g>';}
    var drawer='<g class="cb-d">'+
      '<g class="cb-box" transform="translate(0 0) scale(1 0)" style="transform-box:view-box">'+
        '<path d="M96,113 L100,95 H140 L144,113 Z" fill="url(#'+u+'wd)" stroke="#000" stroke-opacity=".6" stroke-width=".5"/>'+
        '<path d="M99,113 L102,98 H138 L141,113 Z" fill="#0b0b0e"/><g class="cb-cards">'+cards+'</g></g>'+
      drawerFace(u,96,113,48,41,"CLAVIS",true)+
      '<rect x="116.4" y="132" width="7.2" height="3.4" rx="1" fill="url(#'+u+'g)"/>'+
      '<circle cx="120" cy="143" r="7.2" fill="none" stroke="url(#'+u+'g)" stroke-width="2.8"/>'+star4(120,143,5.2,1.7,"url(#"+u+"g)",' stroke="#6b4a14" stroke-width=".35"')+
      '</g>';
    return [{z:0,cls:"so-plate",svg:defs(u)+woodDefs(u)+sh+body},{z:9,cls:"so-cart",svg:defs(u)+woodDefs(u)+cart},{z:16,cls:"so-drawer",svg:defs(u)+woodDefs(u)+drawer}];},
  /* how far the middle drawer is out (0 to 1), and how far its box shows */
  out:function(w,e){var d=w.querySelector(".cb-d"),b=w.querySelector(".cb-box");if(d)d.setAttribute("transform","translate(120 133.5) scale("+f(1+.2*e)+") translate(-120 -133.5) translate(0 "+f(7*e)+")");
    if(b)b.setAttribute("transform","translate(0 "+f(113*(1-Math.min(1,e*1.4)))+") scale(1 "+f(Math.min(1,e*1.4))+")");w.__out=e;},
  hover:function(w,on){var self=this,from=w.__out||0,to=on?.22:0;tween(320,function(x){self.out(w,from+(to-from)*x);});},
  press:function(w,done){var self=this,cs=w.querySelectorAll(".cb-c"),from=w.__out||0;
    tween(1900,function(_,t){var e=from+(1-from)*ease(seg(t,0,.22)),back=ease(seg(t,.8,1));self.out(w,e*(1-back)+(w.classList.contains("s3-hover")?.22:0)*back);
      for(var i=0;i<cs.length;i++){var st=.18+i*.06,hgt=i===3?Math.sin(Math.PI*Math.min(1,seg(t,st,st+.5)))*16:Math.sin(Math.PI*seg(t,st,st+.3))*6;cs[i].setAttribute("transform","translate(0 "+f(-hgt)+")");}},
      done,function(x){return x;});}};

/* the astrolabe itself, hung from its ring: the throne with its Gothic tracery, the limb with the hours, the engraved plate, the rete in
   openwork, the key laid across as its rule, and the pin */
OPTS.instrument={name:["The Astrolabe","L’Astrolabe","Astwolab la"],
  /* build 153: painted in gold where the page can paint (src/astro3d.js); the drawing below stays for a page that cannot */
  draw:function(w,ring,turn){if(!LV.astro)return false;var probe=document.createElement("canvas");if(!probe.getContext||!probe.getContext("2d"))return false;var A={};
    AXL.forEach(function(L){var c=document.createElement("canvas");c.className="ax-l ax-"+L[0];c.setAttribute("aria-hidden","true");A[L[0]]=c;(L[1]==="ring"?ring:turn).appendChild(c);});
    w.__ax=A;w.classList.add("sopt-painted");
    /* the hours are painted in the family's capitals: until they are ready the seal is held out of sight (src/seal3d.js), then painted again once */
    if(!FONTED&&document.fonts&&document.fonts.check){try{if(document.fonts.check('700 12px "Clavis Cinzel"'))FONTED=true;}catch(e){}
      if(!FONTED&&document.fonts.load)document.fonts.load('700 12px "Clavis Cinzel"').then(function(){if(!FONTED){FONTED=true;LV.astro.clear();GLINTS={};axAll(true);}}).catch(function(){});}
    if(!axPaint(w))requestAnimationFrame(function(){axPaint(w);});
    try{new ResizeObserver(function(){var n=axPx(w);if(n>=8&&String(n)!==(w.__axKey||"").split(":")[0])axSoon(w);}).observe(w);}catch(e){}
    return true;},
  glint:function(w){axGlint(w);},
  /* the instrument's own flourishes, in the family's rhythm (src/seal3d.js): a weighted swing on its ring, the rete and the rule spun
     against each other, the rete turned a quarter, a lift on its ring, a breath, and the family's own wobble; every seventh press the
     grand one. Its light stays where the window is: nothing turns the instrument upside down or squashes it. */
  order:["swing","spin","quarter","lift","pulse","wobble"],
  flourish:function(name,w,P,d){if(!w.__ax)return false;var self=this,fx=P.fx;
    function by(x){return function(a){return a+x;};}
    switch(name){
      case "swing":self.swing(w,9,2000);setTimeout(function(){axGlint(w);},250);break;
      case "spin":axTurn(w,"rete",by(360*d),1300);axTurn(w,"rule",by(-360*d),1150);break;
      case "quarter":axTurn(w,"rete",by(90*d),1700,"cubic-bezier(.3,.9,.3,1)");self.swing(w,4,1800);break;
      case "lift":if(fx&&fx.animate)fx.animate([{transform:"translateY(0)"},{transform:"translateY(-9%)",offset:.38},{transform:"translateY(1.2%)",offset:.7},{transform:"translateY(-.5%)",offset:.86},{transform:"translateY(0)"}],{duration:1000,easing:"ease-in-out"});setTimeout(function(){axGlint(w);},200);break;
      case "pulse":if(fx&&fx.animate)fx.animate([{transform:"scale(1)"},{transform:"scale(1.07)",offset:.3},{transform:"scale(.985)",offset:.62},{transform:"scale(1)"}],{duration:950,easing:"ease-out"});setTimeout(function(){axGlint(w);},120);break;
      case "grand":self.swing(w,11,2300);axTurn(w,"rete",by(360*d),1500);axTurn(w,"rule",by(-360*d),1150);setTimeout(function(){axGlint(w);},1600);break;
      default:return false;}
    return true;},
  say:["The scholar's instrument for finding one's way, hung from its ring by a Gothic throne: under the pointer it sways a little on its ring; pressed, it swings, its openwork rete turns a quarter, and the key, laid across it as its rule, sweeps round and settles on the present hour.",
    "L’instrument du savant pour trouver son chemin, suspendu à son anneau par un trône gothique : sous le pointeur il se balance un peu ; on appuie, il oscille, son araignée ajourée tourne d’un quart, et la clé, posée dessus comme alidade, fait le tour et s’arrête sur l’heure présente.",
    "Zouti savan an pou jwenn wout li, pandye nan bag li ak yon twòn gotik: anba konsò a li balanse yon ti kras; lè w peze, li balanse, rete a vire yon ka, e kle a, kouche sou li tankou règ, fè yon tou epi li kanpe sou lè a kounye a."],
  noRing:true,pivot:"50% 3.3%",
  layers:function(u){var C=[120,148],ticks="",num="",alm="",rete="";
    for(var i=0;i<72;i++){var a=i*5,lng=i%3===0,p=pol(88,a,C[0],C[1]),q=pol(lng?80.5:83.5,a,C[0],C[1]);ticks+='<line x1="'+f(p[0])+'" y1="'+f(p[1])+'" x2="'+f(q[0])+'" y2="'+f(q[1])+'"/>';}
    ["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"].forEach(function(n,i){var a=-90+i*30,p=pol(78.2,a,C[0],C[1]);num+='<text x="'+f(p[0])+'" y="'+f(p[1]+1.9)+'" transform="rotate('+(i*30)+' '+f(p[0])+' '+f(p[1])+')">'+n+'</text>';});
    for(var k=0;k<7;k++)alm+='<circle cx="120" cy="'+f(154-k*6)+'" r="'+f(68-k*9.6)+'"/>';
    var throne='<path d="M78,82 C82,66 95,57 103,52 C107,43 113,33 120,21 C127,33 133,43 137,52 C145,57 158,66 162,82 Z" fill="url(#'+u+'g)" stroke="#6b4a14" stroke-width=".8"/>'+
      '<path d="M86,80 C90,68 100,61 107,56.5 C110.5,48 115,40 120,31 C125,40 129.5,48 133,56.5 C140,61 150,68 154,80" fill="none" stroke="#fff3cf" stroke-opacity=".55" stroke-width=".8"/>'+
      '<g fill="#2a1d06" fill-opacity=".88"><circle cx="120" cy="44.5" r="3.4"/><circle cx="116.2" cy="48.3" r="3.4"/><circle cx="123.8" cy="48.3" r="3.4"/><circle cx="120" cy="52.1" r="3.4"/>'+
      '<path d="M97,74 v-6 a4.2,4.2 0 0 1 8.4,0 v6 z"/><path d="M134.6,74 v-6 a4.2,4.2 0 0 1 8.4,0 v6 z"/><path d="M114,70 v-4 a6,6 0 0 1 12,0 v4 z"/></g>'+
      '<g fill="url(#'+u+'gr)" stroke="#6b4a14" stroke-width=".35"><circle cx="86.5" cy="67" r="2"/><circle cx="96" cy="58.5" r="2"/><circle cx="106.5" cy="49" r="2"/><circle cx="112.5" cy="38" r="2"/>'+
      '<circle cx="153.5" cy="67" r="2"/><circle cx="144" cy="58.5" r="2"/><circle cx="133.5" cy="49" r="2"/><circle cx="127.5" cy="38" r="2"/></g>'+
      '<rect x="117.4" y="13" width="5.2" height="10" rx="1.4" fill="url(#'+u+'g)" stroke="#6b4a14" stroke-width=".4"/>'+
      '<circle cx="120" cy="8" r="6" fill="none" stroke="url(#'+u+'g)" stroke-width="2.8"/>';
    var mater='<circle cx="120" cy="148" r="91.5" fill="#000" fill-opacity=".18"/><circle cx="120" cy="148" r="90" fill="url(#'+u+'g)" stroke="#6b4a14" stroke-width=".8"/>'+
      '<circle cx="120" cy="148" r="88.6" fill="none" stroke="#fff3cf" stroke-opacity=".5" stroke-width=".7"/>'+
      '<circle cx="120" cy="148" r="74" fill="url(#'+u+'f)" stroke="#6b4a14" stroke-width=".8"/>'+
      '<g stroke="#5a3d10" stroke-width=".65">'+ticks+'</g><g style="font-family:var(--caps);font-weight:700" font-size="5.6" fill="#3d2a08" text-anchor="middle">'+num+'</g>'+
      '<g fill="none" stroke="var(--sdate)" stroke-opacity=".55" stroke-width=".5">'+alm+'<line x1="120" y1="74" x2="120" y2="222"/><line x1="46" y1="148" x2="194" y2="148"/><circle cx="120" cy="148" r="46"/><circle cx="120" cy="148" r="28"/></g>';
    rete='<circle cx="120" cy="148" r="70" fill="none" stroke="url(#'+u+'g)" stroke-width="3"/>'+
      '<circle cx="120" cy="132" r="40" fill="none" stroke="url(#'+u+'g)" stroke-width="3"/><circle cx="120" cy="132" r="36" fill="none" stroke="url(#'+u+'g)" stroke-width=".7"/>';
    for(var z=0;z<24;z++){var p1=pol(36,z*15,120,132),p2=pol(40,z*15,120,132);rete+='<line x1="'+f(p1[0])+'" y1="'+f(p1[1])+'" x2="'+f(p2[0])+'" y2="'+f(p2[1])+'" stroke="url(#'+u+'g)" stroke-width=".8"/>';}
    [45,135,225,315].forEach(function(a){var p=pol(70,a,120,148),m=pol(40,a,120,132),c1=pol(58,a-18,120,146);rete+='<path d="M'+f(p[0])+','+f(p[1])+' Q'+f(c1[0])+','+f(c1[1])+' '+f(m[0])+','+f(m[1])+'" fill="none" stroke="url(#'+u+'g)" stroke-width="2.2"/>';});
    [0,90,180,270].forEach(function(a){var p=pol(10,a,120,148),q=pol(68,a,120,148);rete+='<line x1="'+f(p[0])+'" y1="'+f(p[1])+'" x2="'+f(q[0])+'" y2="'+f(q[1])+'" stroke="url(#'+u+'g)" stroke-width="1.6"/>';});
    [[20,60],[62,64],[100,56],[150,62],[200,58],[238,64],[282,57],[322,63],[350,52]].forEach(function(s){var p=pol(s[1],s[0],120,148),a=s[0]+90;
      rete+='<path d="M'+f(p[0])+','+f(p[1])+' c3,-3 4,-8 1,-14 c-.5,5 -3.5,7 -6,8.5 c2,1.6 3.6,3.6 5,5.5 z" transform="rotate('+a+' '+f(p[0])+' '+f(p[1])+')" fill="url(#'+u+'g)" stroke="#6b4a14" stroke-width=".35"/><circle cx="'+f(p[0])+'" cy="'+f(p[1])+'" r="1.4" fill="#fff6d8" stroke="#6b4a14" stroke-width=".3"/>';});
    rete+='<g fill="none" stroke="url(#'+u+'g)" stroke-width="1.8"><circle cx="120" cy="141" r="6"/><circle cx="120" cy="155" r="6"/><circle cx="113" cy="148" r="6"/><circle cx="127" cy="148" r="6"/></g>';
    return [{z:0,cls:"so-plate",svg:defs(u)+'<g>'+throne+mater+'</g>'},
      {z:10,cls:"so-rete",svg:defs(u)+'<g class="sd-r">'+rete+'</g>'},
      {z:20,cls:"so-rule",svg:defs(u)+'<g class="sd-k" transform="rotate(-32 120 148)"><g transform="translate(120 0)">'+key(u,80,12,214,4)+'</g></g>'},
      {z:28,cls:"so-pin",svg:defs(u)+'<circle cx="120" cy="148" r="6" fill="url(#'+u+'gr)" stroke="#6b4a14" stroke-width=".6"/><rect x="118.6" y="141" width="2.8" height="14" rx="1" fill="url(#'+u+'g)" stroke="#6b4a14" stroke-width=".35"/><circle cx="120" cy="148" r="1.6" fill="#3d2a08"/>'}];},
  swing:function(w,amp,ms,done){var fx=w.querySelector(".s3-fx");if(!fx||!fx.animate){if(done)done();return;}fx.style.transformOrigin=this.pivot;
    var fr=[],n=9;for(var i=0;i<=n;i++){var t=i/n;fr.push({transform:"rotate("+f(amp*Math.exp(-3.2*t)*Math.sin(t*Math.PI*3.2))+"deg)",offset:t});}
    var a=fx.animate(fr,{duration:ms,easing:"linear"});a.onfinish=function(){if(done)done();};},
  /* build 118: under the pointer the family's sway simply pauses (no pendulum of its own); a press plays the family's flourishes
     (src/seal3d.js), after which the rule settles on the hour by the shorter way round */
  settle:function(w){if(w.__ax){axTurn(w,"rule",function(a0){var nw=new Date(),a1=((nw.getHours()%12)+nw.getMinutes()/60)*30;while(a1-a0>180)a1-=360;while(a0-a1>180)a1+=360;return a1;},900,"cubic-bezier(.45,0,.2,1)");return;}
    var k=w.querySelector(".sd-k");if(!k)return;var k0=w.__rule==null?-32:w.__rule;
    var now=new Date(),target=((now.getHours()%12)+now.getMinutes()/60)*30,k1=target;while(k1-k0>180)k1-=360;while(k0-k1>180)k1+=360;
    tween(900,function(_,t){var b=ease(seg(t,0,1));k.setAttribute("transform","rotate("+f(k0+(k1-k0)*b)+" 120 148)");},function(){w.__rule=((k1%360)+360)%360;},function(x){return x;});},
  press:function(w,done){var r=w.querySelector(".sd-r"),k=w.querySelector(".sd-k");var r0=+(w.__rete||0),k0=w.__rule==null?-32:w.__rule;
    var now=new Date(),hr=(now.getHours()%12)+now.getMinutes()/60,target=hr*30;var k1=target-360;while(k1>k0-300)k1-=360;
    this.swing(w,9,2000);
    tween(1900,function(_,t){var a=ease(seg(t,0,.9)),b=back(seg(t,.05,1));if(r)r.setAttribute("transform","rotate("+f(r0+90*a)+" 120 148)");
      if(k)k.setAttribute("transform","rotate("+f(k0+(k1-k0)*b)+" 120 148)");},function(){w.__rete=(r0+90)%360;w.__rule=((k1%360)+360)%360;done();},function(x){return x;});}};
/* ---------- build 153: the astrolabe painted in polished gold (src/astro3d.js), its parts as pictures standing in layers ----------
   Her words (29 November 2026): "I just want the astrolabe to shine and look like real shinning gold and look sleek and shinny a little bit
   like real jewerly instead of looking matte and flat"; then, of the polished gold and the satin gilt, "I am torn between these two
   options": the polished gold is the logo, the satin gilt a second choice in Display. The base (the ring, the throne, the limb with its
   hours, the plate), then for each moving part its shadow and itself (the rete, the rule, the pin), then a glint: the light passing
   across the gold under the pointer and after a press, never at rest. A moving part turns as a picture while it moves; where it comes to
   rest it is painted again, so its light always comes from the top left, and the new picture comes up through the old one, so no shine
   ever jumps. The family's sway and tilt still turn the whole (src/clavis.css, builds 118 and 126); under the pointer the parts also
   glide a little by their depth. */
var AXL=[["base","ring"],["rete-cast","turn"],["rete","turn"],["rule-cast","turn"],["rule","turn"],["pin-cast","turn"],["pin","turn"],["glint","turn"]];
var FONTED=false,GLINTS={};
/* the seal's own size on the screen, in the screen's pixels (its layout box: a press or the pointer's lift never repaints it) */
function axPx(w){var x=w.offsetWidth,y=w.offsetHeight;if(!x&&!y){var r=w.getBoundingClientRect();x=r.width;y=r.height;}return Math.round(Math.max(x,y)*(window.devicePixelRatio||1));}
function axFinish(){return LV.S.gold==="satin"?"satin":"jewel";}
function axRete(w){return w.__rete||0;}
function axRule(w){return w.__rule==null?-32:w.__rule;}
function axPut(c,src){if(!c||!src)return;if(c.width!==src.width||c.height!==src.height){c.width=src.width;c.height=src.height;}var g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);g.drawImage(src,0,0);}
/* paints the seal where its parts rest; only what changed is painted again (the pictures are kept by the renderer) */
function axPaint(w,force){var A=w.__ax;if(!A||!LV.astro)return false;var n=axPx(w);if(n<8)return false;var nt=!!LV.night();LV.astro.finish(axFinish());
  var key=[n,nt?1:0,LV.astro.finishNow(),axRete(w),axRule(w)].join(":");if(!force&&key===w.__axKey)return true;
  var r=LV.astro.rete(n,nt,axRete(w)),k=LV.astro.rule(n,nt,axRule(w)),p=LV.astro.pin(n,nt);
  axPut(A.base,LV.astro.base(n,nt));axPut(A["rete-cast"],r.cast);axPut(A.rete,r.lit);axPut(A["rule-cast"],k.cast);axPut(A.rule,k.lit);axPut(A["pin-cast"],p.cast);axPut(A.pin,p.lit);
  w.__axKey=key;w.setAttribute("data-gold",LV.astro.finishNow());
  /* the glint's frames for this pose, painted once the page has been quiet a moment, so the next pointer finds them ready */
  clearTimeout(w.__axGT);w.__axGT=setTimeout(function(){if(w.isConnected&&w.__axKey===key)axFrames(w);},1500);
  return true;}
function axSoon(w,force){clearTimeout(w.__axT);w.__axT=setTimeout(function(){if(w.isConnected)axPaint(w,force);},60);}
function axAll(force){[].forEach.call(document.querySelectorAll(".seal3d.sopt-painted"),function(w){axSoon(w,force);});}
/* the old picture, turned as it was, laid over the new one and faded, so the light settles instead of jumping */
function axGhost(c,deg){var g=document.createElement("canvas");g.className=c.className+" ax-ghost";g.setAttribute("aria-hidden","true");g.width=c.width;g.height=c.height;
  try{g.getContext("2d").drawImage(c,0,0);}catch(e){return null;}g.style.transform="rotate("+deg+"deg)";c.parentNode.insertBefore(g,c.nextSibling);return g;}
/* a moving part turned while it moves, then painted where it rests; turns asked for while one plays wait their turn */
function axTurn(w,part,to,ms,ease){var Q=w.__axQ=w.__axQ||{rete:[],rule:[]};Q[part].push({to:to,ms:ms,ease:ease});if(!w["__axOn"+part])axNext(w,part);}
function axNext(w,part){var A=w.__ax,job=w.__axQ[part].shift();if(!job){w["__axOn"+part]=false;return;}w["__axOn"+part]=true;
  var from=part==="rete"?axRete(w):axRule(w),to=typeof job.to==="function"?job.to(from):job.to,d=to-from,els=[A[part],A[part+"-cast"]];
  if(!A[part].animate||Math.abs(d)<.25){var z=((to%360)+360)%360;if(part==="rete")w.__rete=z;else w.__rule=z;axPaint(w);axNext(w,part);return;}
  var an=els.map(function(el){return el.animate([{transform:"rotate(0deg)"},{transform:"rotate("+d+"deg)"}],{duration:job.ms,easing:job.ease||"cubic-bezier(.25,.9,.3,1)",fill:"forwards"});});
  an[0].onfinish=function(){var a=((to%360)+360)%360,gh=[];
    if(Math.abs(((d%360)+360)%360)>.25&&Math.abs(((d%360)+360)%360-360)>.25)gh=els.map(function(el){return axGhost(el,d);}).filter(Boolean);
    if(part==="rete")w.__rete=a;else w.__rule=a;axPaint(w);an.forEach(function(x){try{x.cancel();}catch(e){}});
    gh.forEach(function(g){var f=g.animate?g.animate([{opacity:1},{opacity:0}],{duration:320,easing:"ease-out",fill:"forwards"}):null;
      if(f)f.onfinish=function(){g.remove();};else g.remove();});
    axNext(w,part);};}
/* the glint: the light swung from the left to the right across the gold, as the Phi's frames carry it. Its frames are painted one at a
   time while the page is quiet, the first time they are asked for at a size, a dress and a pose, then kept (six poses at most) */
function axGlintKey(w){return w.__axKey||"";}
function axFrames(w){var key=axGlintKey(w),fr=GLINTS[key];if(fr)return fr;var n=axPx(w);if(n<60||!LV.astro||!LV.astro.swung)return null;
  fr=GLINTS[key]=[];fr.ready=false;var nt=!!LV.night(),rete=axRete(w),rule=axRule(w),i=0,N=10;
  (function more(){if(GLINTS[key]!==fr)return;if(i<N){fr.push(LV.astro.whole(n,nt,rete,rule,LV.astro.swung(i/(N-1))));i++;setTimeout(more,16);}else fr.ready=true;})();
  var keys=Object.keys(GLINTS);if(keys.length>6)delete GLINTS[keys[0]];return fr;}
function axGlint(w){var A=w.__ax;if(!A||w.__glinting||!w.isConnected)return;var fr=axFrames(w),key=axGlintKey(w);if(!fr||!fr.ready)return;
  w.__glinting=true;var c=A.glint,f=0;c.classList.add("on");
  (function step(){if(f>=fr.length||axGlintKey(w)!==key){c.classList.remove("on");setTimeout(function(){c.getContext("2d").clearRect(0,0,c.width,c.height);w.__glinting=false;},160);return;}
    axPut(c,fr[f]);f++;setTimeout(step,55);})();}
LV.sealOpts=OPTS;
LV.sealOptOrder=["instrument","cabinet"];
/* draws an option's layers into the seal button made by src/seal3d.js */
LV.dressSeal=function(w,name){var o=OPTS[name];if(!o||!w)return false;var u="so"+(++NS)+"_";w.__u=u;w.__opt=name;w.classList.add("sopt","sopt-"+name);
  var ring=w.querySelector(".s3-ring"),turn=w.querySelector(".s3-turn");if(!ring||!turn)return false;LV.clear(ring);LV.clear(turn);
  if(o.draw&&o.draw(w,ring,turn)){var hp=document.createElement("span");hp.className="s3-heart";turn.appendChild(hp);if(o.noRing)w.classList.add("sopt-free");return true;}
  o.layers(u).forEach(function(L,i){var s=document.createElement("span");s.className="so-l "+L.cls;s.style.setProperty("--z",L.z);s.innerHTML=svg(L.svg);(i===0?ring:turn).appendChild(s);});
  var heart=document.createElement("span");heart.className="s3-heart";turn.appendChild(heart);
  if(o.noRing)w.classList.add("sopt-free");
  if(o.hover){w.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"&&!(LV.still&&LV.still()))o.hover(w,true);});w.addEventListener("pointerleave",function(){if(!(LV.still&&LV.still()))o.hover(w,false);});}
  return true;};
/* day and night, and the gold chosen in Display: the painted seals follow */
LV.on("dress",function(){axAll();});
LV.on("settings",function(k){if(k==="gold"){GLINTS={};axAll();}});
})();
