/* CLAVIS · THE ASTROLABE IN POLISHED GOLD (build 153). Her words (29 November 2026): "Clavis' logo looks really flat everywhere in the app ...
   I want you to use the same recipe as the compass from Ingenium and its other 3D header designs"; "I want it to look like a real 3D gold
   astrolabe ... real and luxurious and animated"; and, choosing among three finishes painted for her: "I just want the astrolabe to shine and
   look like real shinning gold and look sleek and shinny a little bit like real jewerly instead of looking matte and flat ... I think I prefer
   the first choice with the darker gold design", then torn between the polished rich gold and the satin gilt.
   So it is the compass's recipe (Ingenium's modules/r262.js and r290.js): each part drawn as a silhouette, a distance transform giving every
   edge its rounded bevel, the heights softened, every pixel lit from its slope by one light from the top left, and each part above another
   casting its shadow down and to the right. Its gold is the polished jewel: the studio reflected in gold, deepened where less light reaches
   (gold reflected in gold), the satin gilt's warm light beneath, and a jeweller's glint where a curve meets the light; the satin gilt is
   the second choice, in Display. The plate is glazed enamel, ivory by Day and black by Night, its lines inlaid in gold; the hours and their
   marks are cut into the limb. The moving parts (the rete, the rule, the pin) are pictures of their own, painted again where they come to
   rest, so their light always comes from the top left. Drawn once for each size, dress, finish and angle, at the screen's own sharpness. */
(function(){
"use strict";
var LV=window.LV;if(!LV)return;
var D=document;
var TAU=Math.PI*2;
function nrm(x,y,z){var l=Math.sqrt(x*x+y*y+z*z);return [x/l,y/l,z/l];}
/* the light (the Phi's L0, the compass's VCL) and the way away from it in the picture's plane, where the shadows fall */
var L0=nrm(-.5,-.62,.6),LX=.63,LY=.78;
function frameOf(L){var x=-L[2],z=L[0],l=Math.sqrt(x*x+z*z),e1=[x/l,0,z/l],e2=[L[1]*e1[2]-L[2]*e1[1],L[2]*e1[0]-L[0]*e1[2],L[0]*e1[1]-L[1]*e1[0]];return {L:L,e1:e1,e2:e2};}
var F0=frameOf(L0);
function S(a,b,x){var t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
function win(x,y,z,F){var L=F.L;if(x*L[0]+y*L[1]+z*L[2]<.6)return 0;var a=Math.abs(x*F.e1[0]+y*F.e1[1]+z*F.e1[2]),b=Math.abs(x*F.e2[0]+y*F.e2[1]+z*F.e2[2]);
  return (1-S(.17,.215,a))*(1-S(.25,.3,b));}
/* the room (vcEnv, with the Phi's paler floor .62 and softer horizon .46 by day) */
function room(x,y,z,nt,F,o){var up=-y,r,g,b,a,f,hz,hd,cam,cd,k,fs;
  if(nt){a=.22+.2*S(-.2,.85,up);r=a*.92;g=a*.9;b=a*1.22;f=S(0,.7,-up);r-=f*.15;g-=f*.14;b-=f*.18;}
  else{a=.86+.13*S(-.2,.9,up);r=a*.985;g=a*.98;b=a;f=S(-.05,.65,-up)*.62;r-=f*.4;g-=f*.4;b-=f*.36;}
  hz=(1-S(.1,.28,Math.abs(y)))*(1-S(.5,.78,z))*.85;hd=nt?.07:.46;r+=(hd-r)*hz;g+=(hd-g)*hz;b+=(hd*1.12-b)*hz;
  cam=S(.88,.975,z)*.8;cd=nt?.1:.5;r+=(cd-r)*cam;g+=(cd-g)*cam;b+=(cd*1.08-b)*cam;
  k=win(x,y,z,F);r+=k*1.3;g+=k*1.3;b+=k*1.34;
  fs=S(.55,.72,x)*(1-S(.25,.5,Math.abs(y+.1)));r+=fs*(nt?.55:.6);g+=fs*(nt?.53:.6);b+=fs*(nt?.68:.64);
  o[0]=r<0?0:r;o[1]=g<0?0:g;o[2]=b<0?0:b;}
function tone(v){return v<.8?(v<0?0:v):.8+.2*(1-Math.exp(-(v-.8)*5));}
var GOLD=[1,.872,.595],WARM=[1,.975,.92],FINISH="jewel";
function srgb(v){v=v<0?0:v;return v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055;}
/* the satin gilt (her second choice): a museum instrument's gilding, lit softly, a broad gentle sheen, its warm gold never grey */
function satin(nx,ny,nz,L,o){var dl=nx*L[0]+ny*L[1]+nz*L[2],hx=L[0],hy=L[1],hz=L[2]+1,hl=Math.sqrt(hx*hx+hy*hy+hz*hz),nh=(nx*hx+ny*hy+nz*hz)/hl,
    d=.42+.62*Math.max(0,dl),sp=Math.pow(Math.max(0,nh),26)*.62+Math.pow(Math.max(0,nh),160)*.5,top=.1*Math.max(0,-ny);
  o[0]=.86*d+top+sp*1.0;o[1]=.64*d+top*.9+sp*.92;o[2]=.27*d+top*.6+sp*.7;}
/* the studio the polished gold reflects (a large soft light above left, a soft top light, a warm rim at the right, warm dark surroundings,
   never a grey floor), in linear light */
function studio(rx,ry,rz){function lobe(a,b,c,w,k){var l=Math.sqrt(a*a+b*b+c*c),q=(rx*a+ry*b+rz*c)/l;q=q>1?1:q<-1?-1:q;var t=Math.acos(q)/w;return k*Math.exp(-t*t);}
  return .05+.18*Math.max(0,-ry)+lobe(-.5,-.66,.56,.55,3.1)+lobe(.1,-.95,.3,.42,1.2)+lobe(.82,-.25,.5,.25,1.1)+lobe(0,0,1,.9,.35);}
/* the polished jewel (build 153, her words: "I just want the astrolabe to shine and look like real shinning gold and look sleek and shinny a
   little bit like real jewerly instead of looking matte and flat", torn between the polished rich gold and the satin gilt): option 2's
   polish (the studio reflected in gold, deepened where less light reaches), option 1's warm gilt light beneath it, and a jeweller's glint
   where a curve meets the light; the light given (L) so a glint can pass across the gold */
function jewel(nx,ny,nz,R,L,o){var E=studio(R[0],R[1],R[2])*.72,lum=Math.min(1,E/1.4),deep=1+(1-lum),F=[1,.766,.336],f=Math.pow(1-Math.max(0,nz),5),
    dl=nx*L[0]+ny*L[1]+nz*L[2],d=.3+.7*Math.max(0,dl),hx=L[0],hy=L[1],hz=L[2]+1,hl=Math.sqrt(hx*hx+hy*hy+hz*hz),nh=Math.max(0,(nx*hx+ny*hy+nz*hz)/hl),
    gl=Math.pow(nh,180)*.9+Math.pow(nh,40)*.22,SAT=[.86,.62,.26],GL=[1,.96,.82],i,Fi,v;
  for(i=0;i<3;i++){Fi=Math.pow(F[i],deep);Fi=Fi+(1-Fi)*f*.35;v=E*Fi;v=v<1?v:1+(v-1)/(1+(v-1)*1.5);o[i]=Math.min(1,srgb(Math.min(1,v*.9))*.62+SAT[i]*d*.48+gl*GL[i]);}}

/* the colours that are not gold: the plate's enamel, the star in the key's bow, the pearls at the rete's stars */
var FACE={day:[.985,.968,.918],night:[.12,.112,.126]},STAR={day:[.1,.1,.12],night:[.97,.9,.7]},PEARL=[.97,.95,.9];
var CAST={day:"rgba(64,44,12,.5)",night:"rgba(0,0,0,.66)"},CAST2={day:"rgba(64,44,12,.3)",night:"rgba(0,0,0,.4)"};

/* r262's exact distance transform (Felzenszwalb) and its soft blur */
function edt(ins,n){var BIG=1e12,f=new Float64Array(n),d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1),g=new Float32Array(n*n),q,k,s,x,y;
  function one(){k=0;v[0]=0;z[0]=-BIG;z[1]=BIG;for(q=1;q<n;q++){s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);}k++;v[k]=q;z[k]=s;z[k+1]=BIG;}
    k=0;for(q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])*(q-v[k])+f[v[k]];}}
  for(x=0;x<n;x++){for(y=0;y<n;y++)f[y]=ins[y*n+x]?BIG:0;one();for(y=0;y<n;y++)g[y*n+x]=d[y];}
  for(y=0;y<n;y++){for(x=0;x<n;x++)f[x]=g[y*n+x];one();for(x=0;x<n;x++)g[y*n+x]=Math.sqrt(d[x]);}
  return g;}
function blur(a,n){var t=new Float32Array(a.length),o=new Float32Array(a.length),x,y,i;
  for(y=0;y<n;y++)for(x=0;x<n;x++){i=y*n+x;t[i]=(a[x>0?i-1:i]+a[i]+a[x<n-1?i+1:i])/3;}
  for(y=0;y<n;y++)for(x=0;x<n;x++){i=y*n+x;o[i]=(t[y>0?i-n:i]+t[i]+t[y<n-1?i+n:i])/3;}return o;}
function cv(n){var c=D.createElement("canvas");c.width=c.height=n;return c;}
function alphaOf(c){var n=c.width,A=c.getContext("2d").getImageData(0,0,n,n).data,o=new Float32Array(n*n);for(var i=0;i<n*n;i++)o[i]=A[i*4+3]/255;return o;}

/* ---------- the drawing, in the 240-unit square of src/seal_options.js ---------- */
var C=[120,148];
function P(r,deg,cx,cy){var a=deg*Math.PI/180;return [(cx==null?C[0]:cx)+r*Math.cos(a),(cy==null?C[1]:cy)+r*Math.sin(a)];}
function throne(g){g.beginPath();g.moveTo(78,82);g.bezierCurveTo(82,66,95,57,103,52);g.bezierCurveTo(107,43,113,33,120,21);g.bezierCurveTo(127,33,133,43,137,52);
  g.bezierCurveTo(145,57,158,66,162,82);g.closePath();}
/* the pierced tracery: a quatrefoil (its four lobes meeting in one opening) and three arches */
function tracery(g){g.beginPath();[[120,44.5],[116.2,48.3],[123.8,48.3],[120,52.1]].forEach(function(p){g.moveTo(p[0]+3.4,p[1]);g.moveTo((p[0])+(3.4),p[1]);g.arc(p[0],p[1],3.4,0,TAU);});
  g.moveTo(122.2,48.3);g.moveTo((120)+(2.2),48.3);g.arc(120,48.3,2.2,0,TAU);
  function arch(x,y,w,h){g.moveTo(x,y);g.lineTo(x,y-h);g.arc(x+w/2,y-h,w/2,Math.PI,0);g.lineTo(x+w,y);g.closePath();}
  arch(97,74,8.4,6);arch(134.6,74,8.4,6);arch(114,70,12,4);}
var CROCKETS=[[86.5,67],[96,58.5],[106.5,49],[112.5,38],[153.5,67],[144,58.5],[133.5,49],[127.5,38]];
var STARS=[[20,60],[62,64],[100,56],[150,62],[200,58],[238,64],[282,57],[322,63],[350,52]];
var HOURS=["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"];
function rot(g,deg){g.translate(C[0],C[1]);g.rotate(deg*Math.PI/180);g.translate(-C[0],-C[1]);}
function rete(g){var i,a,p,q,m,c1;g.lineCap="round";g.lineJoin="round";
  function ring(cx,cy,r,lw){g.lineWidth=lw;g.beginPath();g.moveTo((cx)+(r),cy);g.arc(cx,cy,r,0,TAU);g.stroke();}
  ring(120,148,70,3.2);ring(120,132,40,3.2);ring(120,132,36,1);
  g.lineWidth=1;for(i=0;i<24;i++){p=P(36,i*15,120,132);q=P(40,i*15,120,132);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();}
  g.lineWidth=2.6;[45,135,225,315].forEach(function(a){p=P(70,a);m=P(40,a,120,132);c1=P(58,a-18,120,146);g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(c1[0],c1[1],m[0],m[1]);g.stroke();});
  g.lineWidth=2;[0,90,180,270].forEach(function(a){p=P(10,a);q=P(68,a);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();});
  STARS.forEach(function(s){p=P(s[1],s[0]);a=s[0]+90;g.save();g.translate(p[0],p[1]);g.rotate(a*Math.PI/180);g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(3.2,-3.2,4.4,-8.4,1,-14.6);g.bezierCurveTo(.4,-9.4,-2.8,-7.2,-5.4,-5.6);g.bezierCurveTo(-3.2,-4,-1.5,-2,0,0);g.closePath();g.fill();g.restore();});
  g.lineWidth=2.2;[[120,141],[120,155],[113,148],[127,148]].forEach(function(c){g.beginPath();g.moveTo((c[0])+(6),c[1]);g.arc(c[0],c[1],6,0,TAU);g.stroke();});}
function keyShape(g){var w=4.4,by=80,br=12,ty=214;g.beginPath();g.moveTo((0)+(br+w*.6),by);g.arc(0,by,br+w*.6,0,TAU);g.moveTo((0)+(br-w*.6),by);g.arc(0,by,br-w*.6,0,TAU,true);g.fill("evenodd");
  function rr(x,y,w2,h2,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w2,h2,r);else g.rect(x,y,w2,h2);g.fill();}
  rr(-w*.95,by+br+w*.25,w*1.9,w*.95,w*.3);rr(-w/2,by+br+w*1.05,w,ty-(by+br+w*1.05),w/2);
  g.beginPath();g.moveTo(w*.45,ty-w*4.2);g.lineTo(w*2.9,ty-w*4.2);g.lineTo(w*2.9,ty-w*3);g.lineTo(w*1.85,ty-w*3);g.lineTo(w*1.85,ty-w*2);g.lineTo(w*2.9,ty-w*2);
  g.lineTo(w*2.9,ty-w*.5);g.lineTo(w*.45,ty-w*.5);g.closePath();g.fill();}
function star4(g,cx,cy,r,w){g.beginPath();for(var i=0;i<8;i++){var a=(-90+i*45)*Math.PI/180,rr=i%2===0?r:w;g[i?"lineTo":"moveTo"](cx+rr*Math.cos(a),cy+rr*Math.sin(a));}g.closePath();}
function mask(n,u,draw){var c=cv(n),g=c.getContext("2d");g.setTransform(u,0,0,u,0,0);g.fillStyle="#000";g.strokeStyle="#000";draw(g);return c;}

/* ---------- relief, as the Phi's (gold_render.py: relief): a rounded edge over a wide bevel, and a gentle swell across the face ---------- */
function relief(sil,n,bw,base,span){var ins=new Uint8Array(n*n),i,d,t,p,sw,H=new Float32Array(n*n);for(i=0;i<n*n;i++)ins[i]=sil[i]>=.5?1:0;d=edt(ins,n);
  for(i=0;i<n*n;i++){if(!ins[i])continue;t=Math.min(1,Math.max(0,d[i]-.35)/bw);p=Math.sqrt(1-(1-t)*(1-t));p=Math.pow(p,.8);sw=Math.pow(Math.min(1,d[i]/(bw*5.5)),.8);
    H[i]=base+span*(.62*p+.38*sw);}return H;}
/* ---------- the painter: each pixel's normal from the relief, then gold, enamel or pearl, as the Phi's and the medallions' ---------- */
var MAT_GOLD=0,MAT_FACE=1,MAT_STAR=2,MAT_PEARL=3;
/* prep: the normals and materials of a part, kept so the window's reflection can be moved across it frame by frame */
function prep(n,H,al,mat,cut,k){var N=n*n,R=new Float32Array(N*3),NZ=new Float32Array(N),dl=new Float32Array(N),edge=new Float32Array(N),i,xx,yy,gx,gy,l,nx,ny,nz,d;
  for(yy=0;yy<n;yy++)for(xx=0;xx<n;xx++){i=yy*n+xx;if(al[i]<=.004)continue;
    gx=(H[xx<n-1?i+1:i]-H[xx>0?i-1:i])*.5*k;gy=(H[yy<n-1?i+n:i]-H[yy>0?i-n:i])*.5*k;l=Math.sqrt(gx*gx+gy*gy+1);nx=-gx/l;ny=-gy/l;nz=1/l;
    d=2*nz;R[i*3]=d*nx;R[i*3+1]=d*ny;R[i*3+2]=d*nz-1;NZ[i]=nz;dl[i]=nx*L0[0]+ny*L0[1]+nz*L0[2];
    var ga=(al[xx<n-1?i+1:i]-al[xx>0?i-1:i])*.5,gb=(al[yy<n-1?i+n:i]-al[yy>0?i-n:i])*.5;edge[i]=Math.min(1,Math.sqrt(ga*ga+gb*gb)*2.2);}
  return {n:n,R:R,NZ:NZ,dl:dl,edge:edge,al:al,mat:mat,cut:cut};}
function paint(Q,nt,F,c){var n=Q.n,N=n*n,x=(c||(c=cv(n))).getContext("2d"),im=x.createImageData(n,n),o=im.data,e=[0,0,0],i,j,m,rx,ry,rz,r,g,b,t,df,fr,kw,base,ink;
  var face=FACE[nt?"night":"day"],star=STAR[nt?"night":"day"];
  for(i=0;i<N;i++){if(Q.al[i]<=.004)continue;m=Q.mat[i];rx=Q.R[i*3];ry=Q.R[i*3+1];rz=Q.R[i*3+2];j=i*4;
    if(m===MAT_GOLD){var nz0=Q.NZ[i],nn=(rz+1)/2,sz=Math.sqrt(Math.max(1e-6,nn)),nx0=rx/(2*sz),ny0=ry/(2*sz);
      if(FINISH==="satin"){satin(nx0,ny0,nz0,F.L,e);r=tone(e[0]);g=tone(e[1]);b=tone(e[2]);}
      else{jewel(nx0,ny0,nz0,[rx,ry,rz],F.L,e);r=e[0];g=e[1];b=e[2];}}
    else{base=m===MAT_FACE?face:m===MAT_STAR?star:PEARL;
      df=nt&&m!==MAT_PEARL?(.62+.5*Math.max(0,Q.dl[i])):(.8+.26*Math.max(0,Q.dl[i]));room(rx,ry,rz,nt&&m!==MAT_PEARL?1:0,F,e);
      if(nt&&m!==MAT_PEARL){e[0]*=1;e[1]*=.95;e[2]*=.84;}else{e[1]*=.985;e[2]*=.95;}
      fr=.035+.5*Math.pow(1-Q.NZ[i],5);kw=win(rx,ry,rz,F);
      t=nt&&m!==MAT_PEARL?[.13,.12,.1]:[.26,.255,.24];
      r=tone(base[0]*df+e[0]*fr+kw*t[0]);g=tone(base[1]*df+e[1]*fr+kw*t[1]);b=tone(base[2]*df+e[2]*fr+kw*t[2]);}
    /* what is cut: its walls in shade, so the hours read at any size (the medallions' engraved edge) */
    ink=Q.cut?Q.cut[i]:0;if(ink>0){var dk=1-(FINISH==="satin"?.68:.5)*ink;r*=dk;g*=dk*(FINISH==="satin"?.92:1);b*=dk*(FINISH==="satin"?.8:1);}
    /* the silhouette's edge a little darker, as the Phi's (logo(): 1 - .25 edge) */
    t=1-.25*Q.edge[i];
    /* build 162, her words (30 November 2026): "The inside of the Clavis logo on Night mode looks black and not translucent with the background
       seeping through": by night the face is smoked glass, about a third of it there, the page's own dark seen through it; its engraved hours
       stay firm, and the gold, the star and the pearl are as solid as ever */
    var A=Q.al[i];if(nt&&m===MAT_FACE)A*=Math.min(1,.34+.6*(ink||0));
    o[j]=Math.min(255,r*t*255+.5);o[j+1]=Math.min(255,g*t*255+.5);o[j+2]=Math.min(255,b*t*255+.5);o[j+3]=A*255;}
  x.putImageData(im,0,0);return c;}
/* a part's shadow, cast down and to the right by how high it stands (Blend's way: the canvas's own shadow of a picture drawn off the page) */
function cast(src,n,u,lift,col){var c=cv(n),x=c.getContext("2d");x.shadowColor=col;x.shadowBlur=Math.max(1,lift*1.2*u);x.shadowOffsetX=n*2+LX*lift*u;x.shadowOffsetY=LY*lift*u;x.drawImage(src,-n*2,0);return c;}

/* ---------- the parts ---------- */
var KN=34;   /* how steeply the relief turns the light (the Phi's 34 at 1024 points) */
function basePrep(n,u){var N=n*n,i,xx,yy,dx,dy,r;
  /* the throne and the ring stand behind the mater; the limb is a polished band in front; the plate lies low inside it */
  var thrC=mask(n,u,function(g){throne(g);g.fill();if(g.roundRect){g.beginPath();g.roundRect(117.2,12.6,5.6,11,1.4);g.fill();}else g.fillRect(117.2,12.6,5.6,11);
      g.globalCompositeOperation="destination-out";tracery(g);g.fill();g.globalCompositeOperation="source-over";}),
    thr=alphaOf(thrC),
    ringA=alphaOf(mask(n,u,function(g){g.beginPath();g.moveTo((120)+(7.6),8);g.arc(120,8,7.6,0,TAU);g.moveTo((120)+(4.4),8);g.arc(120,8,4.4,0,TAU,true);g.fill("evenodd");})),
    limbA=alphaOf(mask(n,u,function(g){g.beginPath();g.moveTo((120)+(90),148);g.arc(120,148,90,0,TAU);g.moveTo((120)+(74.4),148);g.arc(120,148,74.4,0,TAU,true);g.fill("evenodd");})),
    plateA=alphaOf(mask(n,u,function(g){g.beginPath();g.moveTo((120)+(75.2),148);g.arc(120,148,75.2,0,TAU);g.fill();}));
  var bw=3.3*u,Ht=relief(thr,n,bw,.32,.36),Hl=new Float32Array(N),H=new Float32Array(N),al=new Float32Array(N),mat=new Uint8Array(N),cut=new Float32Array(N);
  /* the limb: a polished band rounded right across, as the Phi's ring is (a flat face would take the window's whole reflection at once) */
  for(yy=0;yy<n;yy++)for(xx=0;xx<n;xx++){i=yy*n+xx;if(limbA[i]<=0)continue;dx=(xx+.5)/u-C[0];dy=(yy+.5)/u-C[1];r=Math.sqrt(dx*dx+dy*dy);
    var t=Math.max(-1,Math.min(1,(r-82.2)/7.9));Hl[i]=.42+.58*Math.pow(Math.max(0,1-t*t),.55);}
  for(yy=0;yy<n;yy++)for(xx=0;xx<n;xx++){i=yy*n+xx;var h=0,a=0;
    if(thr[i]>0){h=Ht[i];a=thr[i];}
    /* the ring: a round wire, as the Phi's own ring */
    if(ringA[i]>0){dx=(xx+.5)/u-120;dy=(yy+.5)/u-8;r=Math.sqrt(dx*dx+dy*dy);var q=(r-6)/1.6;var hr=.3+.55*Math.sqrt(Math.max(0,1-q*q));if(hr>h)h=hr;a=Math.max(a,ringA[i]);}
    if(plateA[i]>0){dx=(xx+.5)/u-C[0];dy=(yy+.5)/u-C[1];r=Math.sqrt(dx*dx+dy*dy);
      if(r<74.6){h=.22+.03*(1-r/74.6);mat[i]=MAT_FACE;}a=Math.max(a,plateA[i]);}
    if(limbA[i]>.5||(limbA[i]>0&&plateA[i]<=0)){if(Hl[i]>h||plateA[i]>0){h=Math.max(h,Hl[i]);mat[i]=MAT_GOLD;}a=Math.max(a,limbA[i]);}
    H[i]=h;al[i]=a;}
  /* the crockets: small round knops along the throne's edges */
  CROCKETS.forEach(function(c){var x0=Math.floor((c[0]-2.6)*u),x1=Math.ceil((c[0]+2.6)*u),y0=Math.floor((c[1]-2.6)*u),y1=Math.ceil((c[1]+2.6)*u);
    for(yy=Math.max(0,y0);yy<Math.min(n,y1);yy++)for(xx=Math.max(0,x0);xx<Math.min(n,x1);xx++){var ddx=(xx+.5)/u-c[0],ddy=(yy+.5)/u-c[1],rr=Math.sqrt(ddx*ddx+ddy*ddy)/2.2;
      if(rr<1){i=yy*n+xx;H[i]=Math.max(H[i],.62+.32*Math.sqrt(1-rr*rr));al[i]=Math.max(al[i],Math.min(1,(1-rr)*2.2*u));}}});
  /* cut into the limb: the five-minute marks and the hours; inlaid in the plate: its almucantars and lines, in gold */
  var cutA=alphaOf(mask(n,u,function(g){var i,a,p,q;g.lineCap="butt";g.lineWidth=.8;for(i=0;i<72;i++){a=i*5;p=P(88.2,a);q=P(i%3===0?80.4:83.6,a);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();}
      g.font='700 6.2px "Clavis Cinzel","Cinzel",Georgia,serif';g.textAlign="center";g.textBaseline="middle";
      HOURS.forEach(function(h,i){var a=-90+i*30,p=P(77.9,a);g.save();g.translate(p[0],p[1]);g.rotate(i*30*Math.PI/180);g.fillText(h,0,.35);g.restore();});})),
    inlay=alphaOf(mask(n,u,function(g){var k;g.save();g.beginPath();g.moveTo((120)+(73.6),148);g.arc(120,148,73.6,0,TAU);g.clip();g.lineWidth=.62;
      for(k=0;k<7;k++){g.beginPath();g.moveTo((120)+(68-k*9.6),154-k*6);g.arc(120,154-k*6,68-k*9.6,0,TAU);g.stroke();}
      g.beginPath();g.moveTo(120,70);g.lineTo(120,226);g.moveTo(42,148);g.lineTo(198,148);g.stroke();g.beginPath();g.moveTo((120)+(46),148);g.arc(120,148,46,0,TAU);g.stroke();g.beginPath();g.moveTo((120)+(28),148);g.arc(120,148,28,0,TAU);g.stroke();g.restore();}));
  for(i=0;i<N;i++){if(mat[i]===MAT_GOLD&&cutA[i]>0){H[i]-=.17*cutA[i];cut[i]=cutA[i];}
    else if(mat[i]===MAT_FACE&&inlay[i]>.3){H[i]+=.045*inlay[i];mat[i]=MAT_GOLD;}}
  H=blur(blur(H,n),n);
  return prep(n,H,al,mat,cut,KN*n/1024*(240/240));}
function retePrep(n,u,deg){var silC=mask(n,u,function(g){rot(g,deg);rete(g);}),sil=alphaOf(silC),N=n*n,i;
  var H=relief(sil,n,1.7*u,.3,.6),mat=new Uint8Array(N);
  var pearl=alphaOf(mask(n,u,function(g){rot(g,deg);STARS.forEach(function(s){var p=P(s[1],s[0]);g.beginPath();g.moveTo((p[0])+(1.7),p[1]);g.arc(p[0],p[1],1.7,0,TAU);g.fill();});}));
  for(i=0;i<N;i++)if(pearl[i]>.5){mat[i]=MAT_PEARL;H[i]=Math.max(H[i],.9);}
  /* each pearl a small dome of its own */
  STARS.forEach(function(s){var p=P(s[1],s[0]+deg);var x0=Math.floor((p[0]-2)*u),x1=Math.ceil((p[0]+2)*u),y0=Math.floor((p[1]-2)*u),y1=Math.ceil((p[1]+2)*u),xx,yy;
    for(yy=Math.max(0,y0);yy<Math.min(n,y1);yy++)for(xx=Math.max(0,x0);xx<Math.min(n,x1);xx++){var dx=(xx+.5)/u-p[0],dy=(yy+.5)/u-p[1],rr=Math.sqrt(dx*dx+dy*dy)/1.7;
      if(rr<1){i=yy*n+xx;H[i]=.85+.4*Math.sqrt(1-rr*rr);}}});
  H=blur(H,n);return {Q:prep(n,H,sil,mat,null,KN*n/1024),sil:silC};}
function rulePrep(n,u,deg){var tf=function(g){rot(g,deg);g.translate(120,0);};
  var silC=mask(n,u,function(g){tf(g);keyShape(g);}),sil=alphaOf(silC),N=n*n,i;
  var H=relief(sil,n,1.8*u,.3,.6),mat=new Uint8Array(N);
  var st=alphaOf(mask(n,u,function(g){tf(g);star4(g,0,80,9.6,3.2);g.fill();}));
  for(i=0;i<N;i++)if(st[i]>.02){if(st[i]>.5)mat[i]=MAT_STAR;H[i]=Math.max(H[i]*(1-st[i]),.55+.25*st[i]);sil[i]=Math.max(sil[i],st[i]);}
  H=blur(H,n);var sc=cv(n);sc.getContext("2d").drawImage(silC,0,0);sc.getContext("2d").drawImage(mask(n,u,function(g){tf(g);star4(g,0,80,9.6,3.2);g.fill();}),0,0);
  return {Q:prep(n,H,sil,mat,null,KN*n/1024),sil:sc};}
function pinPrep(n,u){var N=n*n,sil=new Float32Array(N),H=new Float32Array(N),mat=new Uint8Array(N),cut=new Float32Array(N),xx,yy,i,dx,dy,r,q;
  for(yy=0;yy<n;yy++)for(xx=0;xx<n;xx++){i=yy*n+xx;dx=(xx+.5)/u-C[0];dy=(yy+.5)/u-C[1];r=Math.sqrt(dx*dx+dy*dy);if(r>6.6)continue;
    sil[i]=Math.min(1,(6.6-r)*u);q=r/6.6;H[i]=.25+.75*Math.sqrt(Math.max(0,1-q*q));
    if(Math.abs(dx)<1.2&&Math.abs(dy)<5){H[i]-=.22;cut[i]=.8;}}
  H=blur(H,n);var silC=cv(n),g=silC.getContext("2d");g.setTransform(u,0,0,u,0,0);g.beginPath();g.moveTo((C[0])+(6.6),C[1]);g.arc(C[0],C[1],6.6,0,TAU);g.fill();
  return {Q:prep(n,H,sil,mat,cut,KN*n/1024),sil:silC};}

/* ---------- drawn once per size, dress and angle; the window's passage drawn only when it is asked for ---------- */
var CACHE={},ORDER=[];
function keep(k,v){CACHE[k]=v;ORDER.push(k);while(ORDER.length>48){delete CACHE[ORDER.shift()];}return v;}
function size(px){return Math.max(96,Math.min(1024,Math.round(px)));}
/* small pictures are painted larger and brought down, so their edges and lines stay fine */
function work(px){var n=size(px);return n<300?Math.min(600,n*2):n;}
function down(c,px){var n=size(px);if(c.width===n)return c;var o=cv(n),g=o.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(c,0,0,n,n);return o;}
function snapDeg(d){d=((d%360)+360)%360;return Math.round(d*2)/2;}
function prepped(kind,px,deg){var k="q"+kind+size(px)+(deg==null?"":"@"+snapDeg(deg));if(CACHE[k])return CACHE[k];var n=work(px),u=n/240,v;
  if(kind==="b")v={Q:basePrep(n,u)};else if(kind==="r")v=retePrep(n,u,snapDeg(deg));else if(kind==="k")v=rulePrep(n,u,snapDeg(deg));else v=pinPrep(n,u);
  return keep(k,v);}
/* a part lit: at rest (kept), or in a frame of the window's passage (painted for that frame, its shadow the one kept at rest) */
function lit(kind,px,nt,deg,F){var passing=F&&F!==F0,k="l"+kind+size(px)+(nt?"n":"d")+(deg==null?"":"@"+snapDeg(deg));if(!passing&&CACHE[k])return CACHE[k];
  var p=prepped(kind,px,deg),c=down(paint(p.Q,nt,F||F0),px),n=p.Q.n,u=n/240,out={lit:c};
  if(passing){var still=CACHE[k]||lit(kind,px,nt,deg);out.cast=still.cast;return out;}
  if(p.sil){var lift=kind==="r"?2.8:kind==="k"?4.6:1.9;out.cast=down(cast(p.sil,n,u,lift,(kind==="p"?CAST2:CAST)[nt?"night":"day"]),px);}
  return keep(k,out);}
/* the window's passage: the light swung from the left to the right (the Phi's frames: ang from -.55 to .55) */
function swung(t){var a=-.55+1.1*t,F=frameOf(nrm(Math.sin(a)*.78,-.62,Math.cos(a)*.78));F.tag=Math.round(t*100);return F;}
LV.astro={
  base:function(px,nt){return lit("b",px,nt).lit;},
  rete:function(px,nt,deg){return lit("r",px,nt,deg||0);},
  rule:function(px,nt,deg){return lit("k",px,nt,deg==null?-32:deg);},
  pin:function(px,nt){return lit("p",px,nt);},
  /* the whole instrument in one picture: the app's icons, a still frame of the window's passage */
  whole:function(px,nt,reteDeg,ruleDeg,F){var n=size(px),c=cv(n),g=c.getContext("2d"),r=lit("r",px,nt,reteDeg||0,F),k=lit("k",px,nt,ruleDeg==null?-32:ruleDeg,F),p=lit("p",px,nt,null,F);
    g.drawImage(lit("b",px,nt,null,F).lit,0,0);g.drawImage(r.cast,0,0);g.drawImage(r.lit,0,0);g.drawImage(k.cast,0,0);g.drawImage(k.lit,0,0);g.drawImage(p.cast,0,0);g.drawImage(p.lit,0,0);return c;},
  /* frames of the window's reflection passing across the whole instrument (drawn when asked, kept for that size, dress and pose) */
  glisten:function(px,nt,reteDeg,ruleDeg,count){var out=[],i;count=count||14;for(i=0;i<count;i++)out.push(this.whole(px,nt,reteDeg,ruleDeg,swung(i/(count-1))));return out;},
  swung:function(t){return swung(t);},light:{x:LX,y:LY},pivot:[C[0]/240,C[1]/240],clear:function(){CACHE={};ORDER=[];},finish:function(f){f=f==="satin"?"satin":"jewel";if(f!==FINISH){FINISH=f;CACHE={};ORDER=[];}},finishNow:function(){return FINISH;}};
})();
