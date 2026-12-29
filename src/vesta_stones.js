/* CLAVIS · VESTA'S STONES (build 179): the head of Vesta, stepping stones across still water.
   Ingenium's own (its modules/r291.js, the stones she approved on 13 November 2026 and asked for again on 18 and 25 November), carried
   part for part and made Clavis's: the same pool, the same five smooth stones resting on the water, the same rings, and the same seven
   answers to a press (a ring, a double ring, a hop, a swirl, a glint, a bloom, and every seventh press the whole path), with no sound of
   Ingenium's own. Its colours are Clavis's. By day an ivory horizon under a soft Wisteria sky with a few clouds, and the stones from
   darkest to lightest: onyx first, then champagne sand, then ivory. By night a clear aubergine sky full of warm stars, champagne and rose
   lights over the far shore, and the stones: light champagne first, aubergine second, slate after. The stone in the light is the step in
   hand (Vesta, Work, Steps); the label says which step it is.
   LIGHT ON THE DEVICE (her rule for every 3D scene in Clavis, as Home's astrolabe keeps it): at most 30 frames a second while the pointer is
   over the pool or the water answers a press, 20 otherwise; painted at a pixel ratio of 1.25 at most and within a fixed budget of pixels
   (less on a touch screen, and less again if the device is slow); only while it is on the screen and Clavis is in use. It is still after
   30 seconds untouched (12 on a touch screen), and at once when Clavis is hidden, left for another window, or covered by the welcome door or
   a site in the browser. Motion: Still, Calm mode in Vesta, and a device that asks for less motion keep it still: one frame is drawn, and
   nothing moves. One canvas serves every visit to Vesta, so leaving and coming back never makes a new one. */
(function(){
"use strict";
var LV=window.LV;if(!LV)return;
var W=window,D=document;
var touch=false;try{touch=!!(W.matchMedia&&matchMedia("(pointer: coarse)").matches)||(navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<900);}catch(e){}
var AFTER=touch?12000:30000,BUDGET=touch?240000:380000;
var W0=520,H0=300,OX=0,host=null,cv=null,gl=null,pr=null,U={},raf=0,ok=false,tried=false,q=touch?0.8:1,lastDraw=0,slowN=0,t0=performance.now(),cur=0,N=5,cnt=5,overI=-1,
    lift=[0,0,0,0,0],dip=[0,0,0,0,0],rips=[],lastRing=-9,input=performance.now(),seen=true,away=false,frames=0,staticDone=false,obs=null;
var CP=[0.12,1.12,5.7],TG=[0.32,0.55,-1.0],FOV=31*Math.PI/180;
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function nrm(a){var l=Math.sqrt(dot(a,a))||1;return [a[0]/l,a[1]/l,a[2]/l];}function crs(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
var CF=nrm(sub(TG,CP)),CR=nrm(crs(CF,[0,1,0])),CU=crs(CR,CF),TAN=Math.tan(FOV/2);
/* the path: x, z, the stone's half length, half width, half height, its turn (Ingenium's, unchanged) */
var S=[[-0.50,1.62,0.35,0.265,0.118,0.35],[0.02,0.36,0.33,0.25,0.112,-0.25],[0.52,-0.96,0.32,0.24,0.108,0.55],[0.94,-2.34,0.31,0.235,0.105,-0.1],[1.24,-3.75,0.30,0.23,0.102,0.4]],REST=0.5;
var VS="attribute vec2 p;varying vec2 v;void main(){v=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}";
var FS=["precision highp float;varying vec2 v;",
"uniform float uT,uN,uAsp,uTan,uOx;uniform vec3 uCP;uniform mat3 uCM;uniform vec4 uS[5];uniform vec4 uS2[5];uniform vec4 uRp[6];uniform vec4 uSw;uniform vec4 uGl;uniform float uCur,uOver;",
"float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}",
"float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);",
"  return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}",
"float hn(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
"float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hn(i),hn(i+vec2(1.0,0.0)),f.x),mix(hn(i+vec2(0.0,1.0)),hn(i+vec2(1.0,1.0)),f.x),f.y);}",
"float fbm(vec2 p){float s=0.0,a=0.5;for(int i=0;i<4;i++){s+=a*vn2(p);p=p*2.03+vec2(1.7,9.2);a*=0.5;}return s;}",
"float hills(float az){float a=az+0.35;return 0.004+0.034*pow(vn2(vec2(a*1.7,1.0)),1.6)+0.016*vn2(vec2(a*4.8,3.0))+0.007*vn2(vec2(a*13.0,5.0))+0.003*vn2(vec2(a*31.0,7.0));}",
/* warm stars, twinkling */
"float stars(vec3 w){vec2 p=vec2(atan(w.x,-w.z)*70.0,asin(clamp(w.y,-1.0,1.0))*70.0);vec2 c=floor(p);vec2 f=fract(p)-0.5;float h=hn(c);if(h<0.84)return 0.0;",
"  vec2 o=vec2(hn(c+3.1),hn(c+7.7))-0.5;float d=length(f-o*0.7);float tw=0.55+0.45*sin(uT*(0.8+h*3.0)+h*40.0);return smoothstep(0.10,0.0,d)*tw*(0.35+0.65*(h-0.84)/0.16);}",
/* the night's lights over the far shore, in champagne and rose (Ingenium's are its own spectrum) */
"vec3 auroraSky(vec3 w){float az=atan(w.x,-w.z);float el=asin(clamp(w.y,-1.0,1.0));vec3 col=vec3(0.0);",
"  for(int L=0;L<3;L++){float fl=float(L);float x=az*(1.3+fl*0.35)+fl*3.1;",
"    float base=0.06+fl*0.035+0.04*sin(x*1.2+uT*0.06+fl)+0.022*sin(x*3.0-uT*0.10+fl*2.0)+0.035*(vn2(vec2(x*0.7,uT*0.04+fl*5.0))-0.5);",
"    float dy=el-base;float ry=vn2(vec2(x*16.0+uT*(0.20+fl*0.07),fl*7.0+uT*0.05));ry=pow(ry,1.6);",
"    float wave=0.5+0.5*sin(x*2.2-uT*0.55+fl*1.7);wave=0.45+0.55*wave*wave;",
"    float edge=smoothstep(-0.010,0.003,dy)*exp(-max(dy,0.0)/(0.075+0.03*fl));float a=edge*(0.30+0.70*ry)*wave*(0.62-fl*0.14);",
"    vec3 c=mix(vec3(0.97,0.82,0.55),vec3(0.88,0.52,0.70),0.5+0.5*sin(x*0.9+uT*0.05+fl*1.3));",
"    c=mix(vec3(1.0,0.93,0.82),c,smoothstep(0.0,0.014,dy));col+=c*a;}",
"  return col;}",
/* the sky: by night aubergine, by day Wisteria overhead and ivory at the horizon */
"vec3 skyBase(float up){vec3 c;if(uN>0.5){c=mix(vec3(0.21,0.11,0.21),vec3(0.035,0.02,0.04),pow(max(up,0.0),0.40));c+=vec3(0.40,0.20,0.34)*exp(-max(up,0.0)*12.0)*0.50;}",
"  else{c=mix(vec3(1.0,0.978,0.945),vec3(0.63,0.56,0.86),smoothstep(0.0,0.26,max(up,0.0)))*1.26;c+=vec3(1.0,0.90,0.78)*exp(-max(up,0.0)*14.0)*0.20;}return c;}",
"vec3 fogC(){return skyBase(0.07);}",
"vec3 sky(vec3 w){float up=w.y;float el=asin(clamp(up,-1.0,1.0));float az=atan(w.x,-w.z);vec3 c=skyBase(up);",
"  if(uN>0.5){c+=auroraSky(w)*1.45;c+=vec3(1.0,0.94,0.84)*stars(w)*smoothstep(0.035,0.12,up)*1.6;}",
"  else{vec3 L=normalize(vec3(-0.5,0.35,-0.8));float s=max(dot(w,L),0.0);c+=vec3(1.0,0.96,0.88)*(pow(s,24.0)*0.5+pow(s,4.0)*0.14);",
"    if(up>0.0){vec2 cp=w.xz/(up+0.10)*0.85+vec2(uT*0.006,0.0);float cl=fbm(cp*0.9);float m=smoothstep(0.46,0.66,cl)*smoothstep(0.0,0.08,up);",
"      float lit=smoothstep(0.46,0.72,cl+0.08*vn2(cp*3.1));vec3 cc=mix(vec3(0.95,0.92,0.98)*1.30,vec3(1.0,0.99,0.97)*1.62,lit);c=mix(c,cc,m*0.95);}}",
"  float hh=hills(az);if(el<hh&&el>-0.03){float k=clamp(el/max(hh,0.001),0.0,1.0);vec3 hc=uN>0.5?mix(vec3(0.16,0.09,0.15),vec3(0.10,0.06,0.10),k):mix(skyBase(0.0)*0.97,vec3(0.80,0.74,0.88)*1.15,0.35+0.4*k);",
"    float hz=smoothstep(hh,hh-0.005,el);c=mix(c,hc,(uN>0.5?0.94:0.85)*hz);}",
"  return c;}",
"float mist(vec3 p){vec2 q=p.xz*vec2(0.85,0.55)+vec2(uT*0.045,uT*0.011);float m=vn(vec3(q,uT*0.02))*0.65+vn(vec3(q*2.3,uT*0.035+5.0))*0.35;return smoothstep(0.36,0.84,m)*exp(-max(p.y,0.0)*10.0);}",
"vec3 mistC(){return mix(vec3(0.99,0.97,0.95),vec3(0.34,0.22,0.32),uN);}",
"vec3 rL(vec3 d,float ang){float c=cos(ang),s=sin(ang);return vec3(c*d.x+s*d.z,d.y,-s*d.x+c*d.z);}",
"vec3 rW(vec3 d,float ang){float c=cos(ang),s=sin(ang);return vec3(c*d.x-s*d.z,d.y,s*d.x+c*d.z);}",
"float hitS(vec3 ro,vec3 rd,vec4 a,vec4 b,out vec3 nW,out vec3 pl){vec3 R=vec3(a.z,b.y,a.w);vec3 o=rL(ro-vec3(a.x,b.x,a.y),b.z)/R,d=rL(rd,b.z)/R;",
"  float A=dot(d,d),B=dot(o,d),C=dot(o,o)-1.0,h=B*B-A*C;if(h<0.0)return 1e9;float t=(-B-sqrt(h))/A;if(t<0.0)return 1e9;vec3 pu=o+d*t;pl=pu*R;",
"  vec3 nl=pu/R;nW=normalize(rW(nl,b.z));return t;}",
"float hitStones(vec3 ro,vec3 rd,out vec3 n,out vec3 pl,out float id){float tb=1e9;id=-1.0;n=vec3(0.0,1.0,0.0);pl=vec3(0.0);",
"  for(int i=0;i<5;i++){vec3 nn,pp;float t=hitS(ro,rd,uS[i],uS2[i],nn,pp);if(t<tb){vec3 pw=ro+rd*t;if(pw.y>-0.02){tb=t;n=nn;pl=pp;id=float(i);}}}return tb;}",
/* each stone: by day onyx, champagne sand and ivory, darkest to lightest; by night light champagne, aubergine, then slate */
"vec3 shadeStone(vec3 p,vec3 n,vec3 pl,float id,vec3 rd,float refl){",
"  float g=vn(pl*9.0+id*7.0)*0.6+vn(pl*23.0+id*3.0)*0.4;n=normalize(n+(vec3(vn(pl*6.0+1.0),vn(pl*6.0+2.0),vn(pl*6.0+3.0))-0.5)*0.22);",
"  float k=id<uCur-0.5?0.0:(abs(id-uCur)<0.5?1.0:2.0);vec3 al;",
"  if(uN>0.5)al=id<0.5?vec3(0.93,0.85,0.68):(id<1.5?vec3(0.44,0.22,0.39):vec3(0.31,0.26,0.33));",
"  else al=id<0.5?vec3(0.16,0.15,0.18):(id<3.5?vec3(0.86,0.76,0.58):vec3(0.97,0.94,0.88));",
"  al*=0.80+0.40*g;al+=vec3(0.035)*step(0.80,vn(pl*88.0+id))-vec3(0.03)*step(0.82,vn(pl*67.0+id*5.0));",
"  float wet=1.0-smoothstep(0.0,0.028,p.y);al*=1.0-0.42*wet;",
"  vec3 L=normalize(vec3(-0.5,0.62,0.35));float di=max(dot(n,L),0.0);vec3 amb=mix(vec3(0.44,0.42,0.46),vec3(0.18,0.12,0.18),uN);float ao=0.50+0.50*smoothstep(-0.65,0.45,n.y);",
"  vec3 c=al*(amb+di*mix(vec3(1.0,0.97,0.92)*1.02,vec3(0.96,0.80,0.80)*0.95,uN))*ao;float rim=pow(1.0-max(dot(-rd,n),0.0),3.0);c+=mix(vec3(0.98,0.94,0.86)*0.22,vec3(0.92,0.68,0.58)*0.50,uN)*rim*smoothstep(-0.2,0.6,n.y);",
"  vec3 r=reflect(rd,n);float fz=0.04+0.96*pow(1.0-max(dot(-rd,n),0.0),5.0);float gl=mix(0.45,0.95,wet);",
"  c+=sky(r)*fz*gl*1.3+pow(max(dot(r,L),0.0),mix(40.0,110.0,wet))*mix(0.45,0.85,wet)*mix(vec3(1.0),vec3(0.98,0.88,0.80),uN);",
"  if(k>0.5&&k<1.5){c+=mix(vec3(0.17,0.13,0.06),vec3(0.26,0.18,0.10),uN)*pow(1.0-max(dot(-rd,n),0.0),2.0)*1.5+mix(vec3(0.20,0.15,0.06),vec3(0.16,0.12,0.05),uN)*smoothstep(0.35,0.95,n.y);}",   /* your step stands in a gold light, as the hint says */
"  return c*refl;}",
/* the water: a slow swell, the lapping round each stone, the rings, the swirl */
"float wh(vec2 p){float h=0.006*sin(p.x*2.1+uT*0.6)+0.005*sin(p.y*2.7-uT*0.5+p.x*0.6)+0.0035*sin((p.x+p.y)*4.3+uT*0.9);",
"  h+=0.0016*sin(dot(p,vec2(9.0,4.0))+uT*1.6)+0.0013*sin(dot(p,vec2(-5.0,8.5))+uT*1.25)+0.0009*sin(dot(p,vec2(13.0,-6.0))+uT*2.1);",
"  for(int i=0;i<5;i++){if(uS2[i].x<-1.0)continue;vec2 c=uS[i].xy;float yk=uS2[i].x/uS2[i].y;float wl=sqrt(max(0.05,1.0-yk*yk));float rr=length((p-c)/vec2(uS[i].z,uS[i].w))/wl;float r=length(p-c);",
"    h+=0.005*sin(r*34.0-uT*2.2+float(i))*exp(-max(0.0,rr-1.0)*1.6)*step(1.0,rr);}",
"  for(int j=0;j<6;j++){vec4 R=uRp[j];float age=uT-R.z;if(age>0.0&&age<6.0){float r=length(p-R.xy);float rad=age*0.55;",
"    h+=R.w*exp(-pow((r-rad)/0.13,2.0))*sin((r-rad)*28.0)*exp(-age*0.5)*smoothstep(0.0,0.3,age);}}",
"  {float age=uT-uSw.z;if(age>0.0&&age<7.0){vec2 d=p-uSw.xy;float r=length(d);h+=uSw.w*exp(-age*0.45)*sin(r*20.0-age*2.6+atan(d.y,d.x)*3.0)*exp(-max(0.0,r-0.32)*1.3)*smoothstep(0.0,0.4,age)*smoothstep(0.2,0.4,r);}}",
"  return h;}",
"vec3 tm(vec3 c){return 1.0-exp(-c*mix(1.75,1.38,uN));}",
"void main(){vec2 sp=(v*2.0-1.0)*vec2(uAsp,1.0)*uTan+vec2(uOx,0.0);vec3 rd=normalize(uCM*vec3(sp,-1.0)),ro=uCP;",
"  vec3 n,pl;float id;float ts=hitStones(ro,rd,n,pl,id);float tw=rd.y<0.0?-ro.y/rd.y:1e9;vec3 col;",
"  if(ts<tw){vec3 p=ro+rd*ts;col=shadeStone(p,n,pl,id,rd,1.0);float dist=ts;col=mix(col,mistC(),mist(p)*mix(0.03,0.16,smoothstep(1.0,5.0,dist)));col=mix(col,fogC(),1.0-exp(-max(0.0,dist-5.0)*0.10));}",
"  else if(tw<1e8){vec3 p=ro+rd*tw;float e=0.012;float hx=wh(p.xz+vec2(e,0.0))-wh(p.xz-vec2(e,0.0)),hz=wh(p.xz+vec2(0.0,e))-wh(p.xz-vec2(0.0,e));",
"    vec3 wn=normalize(vec3(-hx/(2.0*e),1.0,-hz/(2.0*e)));vec3 r=reflect(rd,wn);",
"    vec3 n2,pl2;float id2;float t2=hitStones(p+wn*0.002,r,n2,pl2,id2);vec3 rc=t2<1e8?shadeStone(p+r*t2,n2,pl2,id2,r,0.9):sky(r);float uw=uN*(1.0-smoothstep(0.30,0.50,v.x))*(1.0-smoothstep(0.50,0.72,v.y));rc*=1.0-0.5*uw;",
"    float F=0.02+0.98*pow(1.0-max(dot(-rd,wn),0.0),5.0);vec3 deep=mix(vec3(0.62,0.56,0.70),vec3(0.03,0.02,0.035),uN);",
"    float ao=1.0;for(int i=0;i<5;i++){if(uS2[i].x<-1.0)continue;float yk=uS2[i].x/uS2[i].y;float wl=sqrt(max(0.05,1.0-yk*yk));float rr=length((p.xz-uS[i].xy)/vec2(uS[i].z,uS[i].w));ao*=mix(0.5,1.0,smoothstep(wl,wl+0.5,rr));}",
"    col=mix(deep*ao,rc,clamp(F*2.4+mix(0.42,0.12,uN),0.0,1.0))*mix(1.0,ao,0.5);",
"    vec3 L=normalize(vec3(-0.5,0.35,-0.8));col+=pow(max(dot(r,L),0.0),140.0)*mix(vec3(1.0),vec3(0.98,0.86,0.76),uN)*1.4*(1.0-0.8*uw);",
"    {float age=uT-uGl.z;if(age>0.0&&age<3.0){vec2 d=p.xz-uGl.xy;float rr=length(d);float g=exp(-pow((rr-0.3-age*0.85)/0.05,2.0))*exp(-age*0.9)*(0.55+0.45*sin(atan(d.y,d.x)*18.0+age*3.0));col+=mix(vec3(1.0,0.97,0.90),vec3(0.98,0.86,0.70),uN)*g*0.55;}}",
"    float dist=tw;col=mix(col,mistC(),mist(p)*mix(0.03,0.16,smoothstep(1.0,5.0,dist)));float fog=1.0-exp(-max(0.0,dist-3.0)*0.085);col=mix(col,fogC(),fog);}",
"  else{col=sky(rd);}",
"  col=tm(col);gl_FragColor=vec4(col,1.0);}"].join("\n");
function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
function init(){tried=true;try{gl=cv.getContext("webgl",{premultipliedAlpha:true,alpha:false,antialias:false,powerPreference:"low-power",preserveDrawingBuffer:false})||cv.getContext("experimental-webgl");}catch(e){gl=null;}if(!gl)return false;
  try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));}catch(e){LV.vestaStonesErr=String(e);return false;}
  gl.useProgram(pr);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  ["uT","uN","uAsp","uTan","uOx","uCP","uCM","uCur","uOver","uSw","uGl"].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});U.uS=gl.getUniformLocation(pr,"uS[0]");U.uS2=gl.getUniformLocation(pr,"uS2[0]");U.uRp=gl.getUniformLocation(pr,"uRp[0]");
  gl.uniform3fv(U.uCP,new Float32Array(CP));uniforms();return true;}
function uniforms(){if(!gl)return;gl.uniform1f(U.uAsp,W0/H0);gl.uniform1f(U.uOx,OX);gl.uniform1f(U.uTan,TAN);gl.uniformMatrix3fv(U.uCM,false,new Float32Array([CR[0],CR[1],CR[2],CU[0],CU[1],CU[2],-CF[0],-CF[1],-CF[2]]));}
/* the view: as Ingenium's, it comes a little closer on a wide pool so the stones grow with the landscape; the stones stand a little to the
   right of the pool's middle when the pool is wide (the words stand at its left), in the middle on a phone */
function measure(){if(!host)return false;var w=Math.max(200,host.clientWidth||520),h=Math.max(160,host.clientHeight||300);if(w===W0&&h===H0)return false;W0=w;H0=h;
  var Z=Math.max(1,Math.min(1.55,(W0/H0)/2.6));TAN=Math.tan(FOV/2)/Z;var tg=[TG[0],TG[1]-0.42*(Z-1),TG[2]];CF=nrm(sub(tg,CP));CR=nrm(crs(CF,[0,1,0]));CU=crs(CR,CF);
  OX=W0/H0>1.9?-0.10*(W0/H0)*TAN:-0.24*(W0/H0)*TAN;uniforms();return true;}
function size(){var d=Math.min(Math.min(1.25,Math.max(1,W.devicePixelRatio||1)),Math.sqrt(BUDGET/(W0*H0)))*q;var w=Math.max(1,Math.round(W0*d)),h=Math.max(1,Math.round(H0*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}}
function proj(P){var vv=sub(P,CP),z=dot(vv,CF);var x=(dot(vv,CR)/z-OX)/TAN/(W0/H0),y=dot(vv,CU)/z/TAN;return [(x+1)/2*W0,(1-(y+1)/2)*H0,z];}
function still(){return LV.still();}
function covered(){if(D.getElementById("door")||D.getElementById("cv-webhome"))return true;try{var X=LV.tabs;if(X&&X.able&&X.able()&&X.active&&X.active()!==0)return true;}catch(e){}return false;}
function ring(i,amp,t){rips.push([S[i][0],S[i][1],t,amp]);if(rips.length>6)rips.shift();}
var FL=["ring","double","hop","swirl","glint","bloom"],lastF="",count=0,hop=[-9,-9,-9,-9,-9],SW=[0,0,-99,0],GL=[0,0,-99,0];
function now(){return (performance.now()-t0)/1000;}
/* a soft drop of water, made on the device, for a stone pressed (none in Calm mode) */
var AC=null;function drop(){try{if(D.documentElement.hasAttribute("data-sc-calm"))return;var C=W.AudioContext||W.webkitAudioContext;if(!C)return;AC=AC||new C();if(AC.state==="suspended")AC.resume();
  var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type="sine";o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(330,t+0.16);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.05,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+0.22);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+0.24);}catch(e){}}
function flourish(i){var t=now();count++;var name=count%7===0?"chain":(function(){var c=FL.filter(function(n){return n!==lastF;});return c[Math.floor(Math.random()*c.length)];})();lastF=name;
  if(name==="ring"){dip[i]=0.02;ring(i,0.014,t);}
  else if(name==="double"){dip[i]=0.016;ring(i,0.011,t);setTimeout(function(){ring(i,0.009,now());kick();},300);}
  else if(name==="hop"){hop[i]=t;setTimeout(function(){ring(i,0.016,now());kick();},430);}
  else if(name==="swirl"){dip[i]=0.01;SW=[S[i][0],S[i][1],t,0.009];}
  else if(name==="glint"){GL=[S[i][0],S[i][1],t,1];ring(i,0.007,t);}
  else if(name==="bloom"){dip[i]=0.032;ring(i,0.012,t);setTimeout(function(){ring(i,0.006,now());kick();},180);}
  else{for(var k=0;k<cnt;k++)(function(k){setTimeout(function(){dip[k]=0.018;ring(k,0.010,now());kick();},Math.abs(k-i)*320);})(k);}
  drop();if(host)host.setAttribute("data-flourish",name);input=performance.now();staticDone=false;kick();}
function busy(t){return overI>=0||t-Math.max(SW[2],GL[2],Math.max.apply(null,hop))<3||dip.some(function(x){return x>0.002;})||rips.some(function(R){return t-R[2]<4;});}
function want(){return ok&&!!host&&host.isConnected&&!D.hidden&&!away&&seen&&!covered();}
function draw(t,st){var a=[],b=[],r=[];for(var i=0;i<N;i++){lift[i]+=((i===overI?0.016:0)-lift[i])*0.18;dip[i]*=0.88;var hp=t-hop[i],hl=hp>0&&hp<0.45?0.05*Math.sin(Math.PI*hp/0.45):0;var bob=st?0:Math.sin(t*2*Math.PI/7+i*0.9)*0.004;
    a.push(S[i][0],S[i][1],S[i][2],S[i][3]);b.push(i<cnt?S[i][4]*REST+lift[i]-dip[i]+bob+hl:-9,S[i][4],S[i][5],0);}
  for(var j=0;j<6;j++){var R=rips[j];if(R)r.push(R[0],R[1],R[2],R[3]);else r.push(0,0,-99,0);}
  gl.viewport(0,0,cv.width,cv.height);gl.uniform1f(U.uT,st?2.0:t);gl.uniform1f(U.uN,LV.night()?1:0);gl.uniform1f(U.uCur,cur);gl.uniform1f(U.uOver,overI);
  gl.uniform4fv(U.uS,new Float32Array(a));gl.uniform4fv(U.uS2,new Float32Array(b));gl.uniform4fv(U.uRp,new Float32Array(r));gl.uniform4fv(U.uSw,new Float32Array(SW));gl.uniform4fv(U.uGl,new Float32Array(GL));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);frames++;}
function frame(ts){raf=0;if(!want())return;var t=(ts-t0)/1000,st=still();
  /* still: one frame, then nothing until something changes (the step, Day or Night, the size) */
  if(st){if(!staticDone){draw(t,true);staticDone=true;}return;}
  var active=performance.now()-input<AFTER||busy(t);if(!active){if(!staticDone){draw(t,false);staticDone=true;}return;}
  staticDone=false;var gap=busy(t)?33:50;if(ts-lastDraw<gap*0.9){raf=requestAnimationFrame(frame);return;}
  if(lastDraw){if(ts-lastDraw>gap*2.2)slowN++;else slowN=Math.max(0,slowN-1);if(slowN>10&&q>0.6){q=Math.max(0.6,q*0.85);slowN=0;size();}}lastDraw=ts;
  /* the step in hand sends out a ring every seven seconds */
  if(t-lastRing>7){lastRing=t;ring(Math.max(0,Math.min(cnt-1,cur)),0.013,t);}
  draw(t,false);raf=requestAnimationFrame(frame);}
function kick(){staticDone=false;if(!raf&&want())raf=requestAnimationFrame(frame);}
function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
function hit(p){for(var i=0;i<cnt;i++){var my=S[i][4]*(REST+0.3),c=proj([S[i][0],my,S[i][1]]),e=proj([S[i][0]+S[i][2],my,S[i][1]]),rw=Math.abs(e[0]-c[0])*1.05+6,rh=rw*0.52;
    var u=(p.x-c[0])/rw,vv=(p.y-c[1])/rh;if(u*u+vv*vv<1)return i;}return -1;}
function at(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W0,y:(e.clientY-r.top)/r.height*H0};}
/* the one canvas, made once; listeners on it, so they go wherever it goes */
function make(){cv=D.createElement("canvas");cv.className="vs-cv";cv.setAttribute("aria-hidden","true");
  cv.addEventListener("pointermove",function(e){var i=hit(at(e));if(i!==overI){overI=i;cv.style.cursor=i>=0?"pointer":"default";kick();}});
  cv.addEventListener("pointerleave",function(){overI=-1;kick();});
  cv.addEventListener("pointerdown",function(e){var i=hit(at(e));if(i<0)return;if(e.pointerType!=="mouse"){overI=i;setTimeout(function(){overI=-1;kick();},420);}flourish(i);});
  cv.addEventListener("webglcontextlost",function(e){e.preventDefault();ok=false;stop();});
  cv.addEventListener("webglcontextrestored",function(){ok=init();size();kick();});}
["pointermove","pointerdown","keydown","wheel","touchstart","focusin","scroll","input"].forEach(function(k){W.addEventListener(k,function(){input=performance.now();if(!raf&&host&&host.isConnected)kick();},{capture:true,passive:true});});
D.addEventListener("visibilitychange",function(){if(D.hidden)stop();else kick();});
W.addEventListener("blur",function(){away=true;stop();});W.addEventListener("focus",function(){away=false;kick();});
W.addEventListener("resize",function(){if(host&&host.isConnected&&measure()){size();kick();}});
LV.on("dress",function(){kick();});LV.on("settings",function(k){if(k==="motion")kick();});
try{new MutationObserver(function(){kick();}).observe(D.documentElement,{attributes:true,attributeFilter:["data-sc-calm"]});}catch(e){}
function mount(el){host=el;if(!cv)make();host.appendChild(cv);W0=0;H0=0;measure();if(!tried){ok=init();if(!ok)host.setAttribute("data-nogl","1");}if(!ok){host.setAttribute("data-nogl","1");return;}size();
  if(obs)obs.disconnect();try{obs=new IntersectionObserver(function(es){var e=es[es.length-1];var hh=e.boundingClientRect.height;seen=e.isIntersecting&&!(hh>0&&e.intersectionRect.height<hh*0.3);if(seen)kick();else stop();},{threshold:[0,0.1,0.2,0.3,0.5,1],rootMargin:"-48px 0px 0px 0px"});obs.observe(host);}catch(e){seen=true;}
  input=performance.now();kick();}
LV.vestaStones={mount:mount,kick:kick,
  resize:function(){if(measure())size();kick();},
  setSteps:function(n,c){n=Math.max(1,Math.min(N,n|0));if(n===cnt&&c===cur)return;cnt=n;cur=c;kick();},
  state:function(){return {cnt:cnt,cur:cur,w:W0,h:H0,q:q,ok:ok,running:!!raf,frames:frames,after:AFTER,cw:cv?cv.width:0,ch:cv?cv.height:0};},
  press:function(i){flourish(Math.max(0,Math.min(cnt-1,i|0)));}};
})();
