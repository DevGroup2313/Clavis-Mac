/* CLAVIS · THE LOCK (build 124): Ingenium's sign-in, its sealing and its recovery, in Clavis.
   Her words (26 November 2026): "Clavis should also have Ingenium's sign-in and sign-out system built into the app so that I can have the
   option to protect my searches and my work and sources the same way that I am able to protect my work and encrypt it on Ingenium. Please
   give me full and absolute parity with Ingenium and its security system and implementation. I want a login page and an unlocked guest
   page for users with no profiles on the device and the website"; and "I want the Online button from the top bar of Clavis to be clickable
   and have the same functions and similar drop down panel as the Status button from Ingenium and its sign-in/sign-out system as well as the
   encrypted end-to-end security system and recovery system."
   As Ingenium's r197 does it, with its own constants:
   - a lock record on this device (clavis_lock): version 1, the user name, a random 256-bit data key wrapped twice with AES-GCM, once by a
     key stretched from the password (PBKDF2, SHA-256, at least 600,000 rounds, more on a faster device, as Ingenium calibrates them) and
     once by a key stretched from a ten-word recovery phrase (Ingenium's 512 words, 90 bits); a check value sealed with the data key, so a
     wrong password is known; the phrase itself sealed with the data key, so it can be shown again; the minutes before an idle lock (15);
   - the keys are held only in memory: never written anywhere, gone when the window closes, when it locks, or when it is idle too long;
   - with no profile on the device, Clavis opens at once, unlocked, as a guest, and keeps what it keeps in plain, as it always has;
   - with a profile, the app itself does not run until the sign-in opens it: its code waits in the page (#lv-js) and runs only then.
   What is sealed: every value Clavis keeps under its own names (clavis_..., fontes_..., the thoughts and the side panels' too), except the
   lock record and the few plain marks the page needs before the sign-in (the look of the door, the device's dark or light); each value is
   sealed with AES-GCM under the data key, its name bound in as the additional data, so a value cannot be moved under another name; and the
   library, the history, the waiting list, the cache and the rest of the keep (IndexedDB), record by record, their names replaced by keyed
   hashes, so not even the addresses of what was kept can be read without the key. Sealing a value as it is written is synchronous (Ingenium's
   own AES-GCM in plain JavaScript, so nothing waits and nothing is lost if the window closes at once); opening uses the browser's own. */
(function(){
"use strict";
var W_=window,D=document;
if(W_.__cvLock)return;
var WORDS="actor adobe agate agent alarm album alley anchor angle ankle anvil apple apron arbor arena argon armor arrow ash aspen atlas auburn autumn award axle badge bagel baker bamboo banjo barley barn basil basket baton beak bean beard beaver bell belt bench berry bishop bison blade blanket blaze bloom blossom boat bolt bonnet book booth border bottle bowl box brass bread breeze brick bridge bugle bulb bundle burrow cabin cable cactus cake candle canoe canvas canyon cape carbon card carpet carrot castle cedar cellar chalk chapel cherry chime cider cinder circle citrus clay cloak clock cloud clover coach coast cobalt coin collar comet compass copper coral cord cork cotton cradle crane crate crayon creek crest crown crumb crystal cup curtain cushion cymbal dancer dawn deer delta denim desert dial dinner dolphin dome donkey door dough dragon drawer drum duck dune dust eagle earth easel eclipse eel elbow elder elm ember emerald ermine essay evening ewe fable falcon farm fence fennel fern ferry fiddle field finch flag flame flask fleece flint flock flour flute fog forest fork fossil fox frame freckle fudge gable galaxy garden garlic gate gazelle gem giant ginger glacier glass globe glove goblet goose gourd grain granite grape grass grove guitar gull hammer harbor harp harvest hatch hazel heather hedge helmet heron hill hinge honey hook horizon horn horse hotel hour hummer ice igloo ink inlet iris iron ivory ivy jacket jade jar jasmine jelly jigsaw juniper kayak kernel kettle key kite kitten knot koala label lace ladder ladle lagoon lamp lantern lark latch laurel lava lawn ledger lemon lens lentil letter lever lilac linen lion lizard lobster locket lodge loft lotus lute lynx magnet mango mantle maple marble marsh mask meadow medal melon mesa meteor mint mirror mitten moat monkey moose morning moss moth motor mug mule mural music napkin nectar needle nest net newt nickel night north notch nutmeg oak oar oasis oat octave olive onion opal orange orbit organ oven owl oyster paddle page paint palace panda pansy paper parcel parrot patch pebble pedal pelican pencil penguin pepper petal pewter piano picnic pier pigeon pillow pilot pine pistol plaster plate plum pocket poem pond pony poppy porch potato pouch prairie prism pudding pumpkin puppet puzzle quail quartz quiver rabbit radio raft rain raisin raven reed ribbon rice ring river road robin rocket roof rope rowan ruby rudder rug saddle sage sail salt satin saucer scarf school scroll seal shadow shawl sheep shield ship shore shovel silk skate sketch skirt sled sleeve slipper snail soap sofa spade sparrow spice spider spindle spoon spring spruce stable stair stamp star steel stem stone stool stove straw string summer sun swan sweater sword syrup table tailor tassel teapot temple tent thimble thistle thread thunder ticket tiger timber tin toast tomato torch tower train tray tree tribe trout tulip tunnel turnip turtle twig uncle unicorn valley vase velvet vessel vine volcano voyage wafer wallet walnut walrus wand warren water wave weaver wedge whale wheat wheel whistle willow winter wire wolf wood wool wren yacht yarn yew yogurt zebra zenith zephyr zinc zipper".split(" ");
var LSK="clavis_lock",LOOKK="clavis_look",CHECK="clavis-lock-check v1",MIN_PW=8,N_WORDS=10,GZ_MIN=1024,AL="clavis-lock ";
var TE=new TextEncoder(),TD=new TextDecoder();
function rnd(n){var u=new Uint8Array(n);(W_.crypto||W_.msCrypto).getRandomValues(u);return u;}
function b64e(u8){var s="",CH=0x8000;for(var i=0;i<u8.length;i+=CH)s+=String.fromCharCode.apply(null,u8.subarray(i,i+CH));return btoa(s);}
function b64d(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function seq(list,fn){return list.reduce(function(p,x,i){return p.then(function(){return fn(x,i);});},Promise.resolve());}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c];});}
function S(){try{if(W_.isSecureContext===false)return null;return (W_.crypto&&W_.crypto.subtle)||null;}catch(e){return null;}}
var GZ=typeof W_.CompressionStream==="function"&&typeof W_.DecompressionStream==="function"&&typeof W_.Response==="function";
function gz(u8){return new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer().then(function(b){return new Uint8Array(b);});}
function gunz(u8){return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer().then(function(b){return new Uint8Array(b);});}

/* Ingenium's AES-256-GCM in plain JavaScript (r197), to seal at once as a value is written */
var SBOX=(function(){var s=new Uint8Array(256),p=1,q=1;function rl(x,n){return ((x<<n)|(x>>>(8-n)))&255;}
  do{p=(p^(p<<1)^((p&128)?0x1B:0))&255;q=(q^(q<<1))&255;q=(q^(q<<2))&255;q=(q^(q<<4))&255;if(q&128)q^=0x09;
    s[p]=(q^rl(q,1)^rl(q,2)^rl(q,3)^rl(q,4)^0x63)&255;}while(p!==1);s[0]=0x63;return s;})();
var TE0=new Uint32Array(256),TE1=new Uint32Array(256),TE2=new Uint32Array(256),TE3=new Uint32Array(256);
(function(){for(var i=0;i<256;i++){var s=SBOX[i],s2=((s<<1)^((s&128)?0x1B:0))&255,s3=s2^s,t=((s2<<24)|(s<<16)|(s<<8)|s3)>>>0;
  TE0[i]=t;TE1[i]=((t>>>8)|(t<<24))>>>0;TE2[i]=((t>>>16)|(t<<16))>>>0;TE3[i]=((t>>>24)|(t<<8))>>>0;}})();
function subw(t){return ((SBOX[t>>>24]<<24)|(SBOX[(t>>>16)&255]<<16)|(SBOX[(t>>>8)&255]<<8)|SBOX[t&255])>>>0;}
function expandKey(key){var w=new Uint32Array(60),i,rc=1;for(i=0;i<8;i++)w[i]=((key[4*i]<<24)|(key[4*i+1]<<16)|(key[4*i+2]<<8)|key[4*i+3])>>>0;
  for(i=8;i<60;i++){var t=w[i-1];if(i%8===0){t=subw(((t<<8)|(t>>>24))>>>0)^(rc<<24);rc=((rc<<1)^((rc&128)?0x1B:0))&255;}else if(i%8===4)t=subw(t);w[i]=(w[i-8]^t)>>>0;}return w;}
function encBlock(rk,inb,ip,out,op){
  var s0=(((inb[ip]<<24)|(inb[ip+1]<<16)|(inb[ip+2]<<8)|inb[ip+3])^rk[0])>>>0,s1=(((inb[ip+4]<<24)|(inb[ip+5]<<16)|(inb[ip+6]<<8)|inb[ip+7])^rk[1])>>>0,
      s2=(((inb[ip+8]<<24)|(inb[ip+9]<<16)|(inb[ip+10]<<8)|inb[ip+11])^rk[2])>>>0,s3=(((inb[ip+12]<<24)|(inb[ip+13]<<16)|(inb[ip+14]<<8)|inb[ip+15])^rk[3])>>>0,t0,t1,t2,t3,k=4;
  for(var r=1;r<14;r++){t0=(TE0[s0>>>24]^TE1[(s1>>>16)&255]^TE2[(s2>>>8)&255]^TE3[s3&255]^rk[k])>>>0;t1=(TE0[s1>>>24]^TE1[(s2>>>16)&255]^TE2[(s3>>>8)&255]^TE3[s0&255]^rk[k+1])>>>0;
    t2=(TE0[s2>>>24]^TE1[(s3>>>16)&255]^TE2[(s0>>>8)&255]^TE3[s1&255]^rk[k+2])>>>0;t3=(TE0[s3>>>24]^TE1[(s0>>>16)&255]^TE2[(s1>>>8)&255]^TE3[s2&255]^rk[k+3])>>>0;s0=t0;s1=t1;s2=t2;s3=t3;k+=4;}
  t0=(((SBOX[s0>>>24]<<24)|(SBOX[(s1>>>16)&255]<<16)|(SBOX[(s2>>>8)&255]<<8)|SBOX[s3&255])^rk[56])>>>0;t1=(((SBOX[s1>>>24]<<24)|(SBOX[(s2>>>16)&255]<<16)|(SBOX[(s3>>>8)&255]<<8)|SBOX[s0&255])^rk[57])>>>0;
  t2=(((SBOX[s2>>>24]<<24)|(SBOX[(s3>>>16)&255]<<16)|(SBOX[(s0>>>8)&255]<<8)|SBOX[s1&255])^rk[58])>>>0;t3=(((SBOX[s3>>>24]<<24)|(SBOX[(s0>>>16)&255]<<16)|(SBOX[(s1>>>8)&255]<<8)|SBOX[s2&255])^rk[59])>>>0;
  out[op]=t0>>>24;out[op+1]=(t0>>>16)&255;out[op+2]=(t0>>>8)&255;out[op+3]=t0&255;out[op+4]=t1>>>24;out[op+5]=(t1>>>16)&255;out[op+6]=(t1>>>8)&255;out[op+7]=t1&255;
  out[op+8]=t2>>>24;out[op+9]=(t2>>>16)&255;out[op+10]=(t2>>>8)&255;out[op+11]=t2&255;out[op+12]=t3>>>24;out[op+13]=(t3>>>16)&255;out[op+14]=(t3>>>8)&255;out[op+15]=t3&255;}
function jsGcm(keyBytes){var rk=expandKey(keyBytes),Hb=new Uint8Array(16),Z=new Uint8Array(16);encBlock(rk,Z,0,Hb,0);
  function words(b){return [((b[0]<<24)|(b[1]<<16)|(b[2]<<8)|b[3])>>>0,((b[4]<<24)|(b[5]<<16)|(b[6]<<8)|b[7])>>>0,((b[8]<<24)|(b[9]<<16)|(b[10]<<8)|b[11])>>>0,((b[12]<<24)|(b[13]<<16)|(b[14]<<8)|b[15])>>>0];}
  function shr1(v){var lsb=v[3]&1;v[3]=((v[3]>>>1)|(v[2]<<31))>>>0;v[2]=((v[2]>>>1)|(v[1]<<31))>>>0;v[1]=((v[1]>>>1)|(v[0]<<31))>>>0;v[0]=v[0]>>>1;if(lsb)v[0]=(v[0]^0xE1000000)>>>0;return v;}
  var M=[],R=new Uint32Array(16),i;M[0]=[0,0,0,0];M[8]=words(Hb);M[4]=shr1(M[8].slice());M[2]=shr1(M[4].slice());M[1]=shr1(M[2].slice());
  for(i=3;i<16;i++){if(M[i])continue;var lb=i&-i,a=M[i^lb],b=M[lb];M[i]=[(a[0]^b[0])>>>0,(a[1]^b[1])>>>0,(a[2]^b[2])>>>0,(a[3]^b[3])>>>0];}
  for(i=0;i<16;i++){var v=[0,0,0,i];shr1(v);shr1(v);shr1(v);shr1(v);R[i]=v[0];}
  function mulH(y){var z0=0,z1=0,z2=0,z3=0,j,m,rem,bt;
    for(j=15;j>=0;j--){bt=(y[j>>2]>>>((3-(j&3))*8))&255;
      rem=z3&15;z3=((z3>>>4)|(z2<<28))>>>0;z2=((z2>>>4)|(z1<<28))>>>0;z1=((z1>>>4)|(z0<<28))>>>0;z0=((z0>>>4)^R[rem])>>>0;m=M[bt&15];z0=(z0^m[0])>>>0;z1=(z1^m[1])>>>0;z2=(z2^m[2])>>>0;z3=(z3^m[3])>>>0;
      rem=z3&15;z3=((z3>>>4)|(z2<<28))>>>0;z2=((z2>>>4)|(z1<<28))>>>0;z1=((z1>>>4)|(z0<<28))>>>0;z0=((z0>>>4)^R[rem])>>>0;m=M[bt>>>4];z0=(z0^m[0])>>>0;z1=(z1^m[1])>>>0;z2=(z2^m[2])>>>0;z3=(z3^m[3])>>>0;}
    y[0]=z0;y[1]=z1;y[2]=z2;y[3]=z3;}
  function ghashAdd(y,buf){var n=buf.length,full=n-(n%16),k=0;
    for(;k<full;k+=16){y[0]=(y[0]^(((buf[k]<<24)|(buf[k+1]<<16)|(buf[k+2]<<8)|buf[k+3])>>>0))>>>0;y[1]=(y[1]^(((buf[k+4]<<24)|(buf[k+5]<<16)|(buf[k+6]<<8)|buf[k+7])>>>0))>>>0;
      y[2]=(y[2]^(((buf[k+8]<<24)|(buf[k+9]<<16)|(buf[k+10]<<8)|buf[k+11])>>>0))>>>0;y[3]=(y[3]^(((buf[k+12]<<24)|(buf[k+13]<<16)|(buf[k+14]<<8)|buf[k+15])>>>0))>>>0;mulH(y);}
    if(k<n){var last=new Uint8Array(16);last.set(buf.subarray(k));y[0]=(y[0]^words(last)[0])>>>0;var w=words(last);y[1]=(y[1]^w[1])>>>0;y[2]=(y[2]^w[2])>>>0;y[3]=(y[3]^w[3])>>>0;mulH(y);}}
  function ctr(iv,n){var j=new Uint8Array(16);j.set(iv);j[12]=(n>>>24)&255;j[13]=(n>>>16)&255;j[14]=(n>>>8)&255;j[15]=n&255;return j;}
  function seal(iv,aad,pt){var n=pt.length,out=new Uint8Array(n+16),ks=new Uint8Array(16),c=2,k=0,i;
    for(;k<n;k+=16){encBlock(rk,ctr(iv,c++),0,ks,0);var e=Math.min(16,n-k);for(i=0;i<e;i++)out[k+i]=pt[k+i]^ks[i];}
    var y=[0,0,0,0];ghashAdd(y,aad);ghashAdd(y,out.subarray(0,n));
    var la=aad.length*8,lc=n*8;y[0]=(y[0]^Math.floor(la/4294967296))>>>0;y[1]=(y[1]^(la>>>0))>>>0;y[2]=(y[2]^Math.floor(lc/4294967296))>>>0;y[3]=(y[3]^(lc>>>0))>>>0;mulH(y);
    encBlock(rk,ctr(iv,1),0,ks,0);var tag=new Uint8Array(16);for(i=0;i<4;i++){var v=(y[i]^(((ks[4*i]<<24)|(ks[4*i+1]<<16)|(ks[4*i+2]<<8)|ks[4*i+3])>>>0))>>>0;tag[4*i]=v>>>24;tag[4*i+1]=(v>>>16)&255;tag[4*i+2]=(v>>>8)&255;tag[4*i+3]=v&255;}
    out.set(tag,n);return out;}
  return {seal:seal};}

function kdf(secret,salt,iter){var s=S();return s.importKey("raw",TE.encode(String(secret).normalize("NFC")),"PBKDF2",false,["deriveKey"])
  .then(function(k){return s.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:salt,iterations:iter},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);});}
function importDek(raw){return S().importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]);}
function enc(key,iv,aad,bytes){return S().encrypt({name:"AES-GCM",iv:iv,additionalData:TE.encode(aad),tagLength:128},key,bytes).then(function(b){return new Uint8Array(b);});}
function dec(key,iv,aad,bytes){return S().decrypt({name:"AES-GCM",iv:iv,additionalData:TE.encode(aad),tagLength:128},key,bytes).then(function(b){return new Uint8Array(b);});}
function calibrate(){var salt=rnd(16),t0=Date.now();return kdf("calibration",salt,600000).then(function(){var ms=Math.max(Date.now()-t0,40),it=Math.round(600000*750/ms/10000)*10000;return Math.max(600000,Math.min(2000000,it));});}
function normPhrase(s){return String(s||"").normalize("NFC").toLowerCase().replace(/[^a-z\s]/g," ").trim().split(/\s+/).filter(Boolean).join(" ");}
function sameName(a,b){function n(x){return String(x||"").normalize("NFC").trim().replace(/\s+/g," ").toLowerCase();}return n(a)===n(b);}
function makePhrase(){var w=[],seen={};while(w.length<N_WORDS){var u=new Uint16Array(8);(W_.crypto||W_.msCrypto).getRandomValues(u);for(var i=0;i<u.length&&w.length<N_WORDS;i++){var x=WORDS[u[i]&511];if(!seen[x]){seen[x]=1;w.push(x);}}}return w;}

/* ---------- the words of the door, in the page's own three languages (the app's are not running yet) ---------- */
var LOOK={};try{LOOK=JSON.parse(Storage.prototype.getItem.call(localStorage,LOOKK)||"null")||{};}catch(e){LOOK={};}
if(!LOOK.lang){try{var s0_=JSON.parse(Storage.prototype.getItem.call(localStorage,"clavis_settings")||"{}");if(s0_&&s0_.lang)LOOK.lang=s0_.lang;}catch(e){}}
function lang(){var l=(W_.LV&&W_.LV.lang&&W_.LV.lang())||LOOK.lang||String(navigator.language||"en").slice(0,2);return l==="fr"||l==="ht"?l:"en";}
function T(en,fr,ht){var l=lang();return l==="fr"?fr:l==="ht"?ht:en;}
var CANT=null;function cant(){return T("This browser cannot seal: it gives no web cryptography here. Open Clavis in its app, or in a current browser, to use the sign-in.","Ce navigateur ne peut pas sceller : il n’offre pas ici la cryptographie du web. Ouvrez Clavis dans son application, ou dans un navigateur récent, pour vous connecter.","Navigatè sa a pa ka sele: li pa bay kriptografi entènèt la isit la. Louvri Clavis nan aplikasyon li, oswa nan yon navigatè resan, pou w konekte.");}

/* ---------- the store: Clavis's own values, sealed when a profile exists ---------- */
var LS=null;try{LS=W_.localStorage;}catch(e){}
var SP=W_.Storage&&W_.Storage.prototype,G0=SP&&SP.getItem,S0=SP&&SP.setItem,R0=SP&&SP.removeItem;
function g0(k){try{return G0.call(LS,k);}catch(e){return null;}}
function s0(k,v){S0.call(LS,k,v);}
function r0(k){try{R0.call(LS,k);}catch(e){}}
var PUBLIC={clavis_lock:1,clavis_look:1,clavis_sysdark:1,clavis_topbar:1,clavis_tuck:1,clavis_tour:1,clavis_wisteria120:1,clavis_aubergine122:1,lv_door:1};
function priv(k){k=String(k);return !PUBLIC[k]&&!/\.(sealed|broken)-\d+$/.test(k)&&/^(clavis_|fontes_)/.test(k);}
function isSealed(v){return typeof v==="string"&&/^CV1g?\.[A-Za-z0-9+\/=]+\.[A-Za-z0-9+\/=]*$/.test(v);}
var MEM=new Map(),K={raw:null,key:null,js:null,idk:null},REC=null,RAN=false,BUSY=false;
function okRec(o){return !!(o&&o.v===1&&o.dek&&o.kdf&&o.check&&o.rec);}
function readRec(){try{var r=g0(LSK);if(!r)return null;var o=JSON.parse(r);return okRec(o)?o:null;}catch(e){return null;}}
function writeRec(r){try{s0(LSK,JSON.stringify(r));REC=r;return true;}catch(e){return false;}}
function patchRec(fn){if(!REC)return null;var r=JSON.parse(JSON.stringify(REC));fn(r);return writeRec(r)?r:null;}
REC=readRec();
function on(){return !!(REC&&K.key);}
function sealSync(k,v){var iv=rnd(12),ct=K.js.seal(iv,TE.encode("clavis:"+k),TE.encode(String(v)));return "CV1."+b64e(iv)+"."+b64e(ct);}
function openStr(aad,s){var m=/^CV1(g?)\.([^.]+)\.([^.]*)$/.exec(String(s));if(!m)return Promise.reject(new Error("not sealed"));
  return dec(K.key,b64d(m[2]),aad,b64d(m[3])).then(function(u8){return m[1]?gunz(u8):u8;}).then(function(u8){return TD.decode(u8);});}
function sealAsync(aad,text){var u8=TE.encode(text);
  var p=(GZ&&u8.length>GZ_MIN)?gz(u8).then(function(z){return {b:z,g:"g"};},function(){return {b:u8,g:""};}):Promise.resolve({b:u8,g:""});
  return p.then(function(x){var iv=rnd(12);return enc(K.key,iv,aad,x.b).then(function(ct){return "CV1"+x.g+"."+b64e(iv)+"."+b64e(ct);});});}
/* the look of the door, kept plain: only how it looks and in which language it speaks, never what is searched or kept */
function saveLook(v){try{var s=JSON.parse(v);if(s&&typeof s==="object"){var o={};["dress","lang","tintDay","tintNight","text","gap","font","motion","depth","paper"].forEach(function(k){if(s[k]!=null)o[k]=s[k];});s0(LOOKK,JSON.stringify(o));}}catch(e){}}
/* the window's store (and the store of a frame of the same page, as Fontes's) answers with the open values while signed in */
function shim(win){var sp,ls;try{sp=win.Storage.prototype;ls=win.localStorage;}catch(e){return;}if(!sp||sp.__cv)return;
  var g=sp.getItem,s=sp.setItem,r=sp.removeItem;
  sp.getItem=function(k){if(this===ls&&REC&&priv(k)){k=String(k);if(!K.key)return null;return MEM.has(k)?MEM.get(k):null;}return g.call(this,k);};
  sp.setItem=function(k,v){if(this===ls){k=String(k);if(k==="clavis_settings")saveLook(String(v));
      if(REC&&priv(k)){if(!K.key)return;v=String(v);MEM.set(k,v);return s.call(this,k,sealSync(k,v));}}
    return s.call(this,k,v);};
  sp.removeItem=function(k){if(this===ls&&priv(k))MEM.delete(String(k));return r.call(this,k);};
  try{Object.defineProperty(sp,"__cv",{value:1});}catch(e){}}
if(SP&&LS)shim(W_);
function privKeys(){var out=[];try{for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k&&priv(k))out.push(k);}}catch(e){}return out;}
/* after the sign-in: every sealed value opened into memory, and what was left plain sealed */
function takeStore(){return seq(privKeys(),function(k){var raw=g0(k);if(raw==null)return;
    if(isSealed(raw))return openStr("clavis:"+k,raw).then(function(t){MEM.set(k,t);},function(){try{s0(k+".broken-"+Date.now(),raw);}catch(_){}r0(k);});
    MEM.set(k,raw);try{s0(k,sealSync(k,raw));}catch(e){}});}

/* ---------- the keep (IndexedDB), record by record ---------- */
var STORES=["items","cache","history","later","meta"],RAW=null;
function idKey(raw){var s=S();return s.importKey("raw",raw,{name:"HMAC",hash:"SHA-256"},false,["sign"]).then(function(k){return s.sign("HMAC",k,TE.encode("clavis-db-ids v1"));})
  .then(function(b){return s.importKey("raw",new Uint8Array(b),{name:"HMAC",hash:"SHA-256"},false,["sign"]);});}
function hid(st,id){return S().sign("HMAC",K.idk,TE.encode(st+"\n"+String(id))).then(function(b){return "h:"+b64e(new Uint8Array(b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"").slice(0,32);});}
function sealRec(st,v){return hid(st,v.id).then(function(h){return sealAsync("clavis-db:"+st+":"+h,JSON.stringify(v)).then(function(c){return {id:h,__cv:c};});});}
function openRec(st,r){if(!r||!r.__cv)return Promise.resolve(r);if(!K.key)return Promise.resolve(undefined);
  return openStr("clavis-db:"+st+":"+r.id,r.__cv).then(function(t){return JSON.parse(t);},function(){return undefined;});}
function wrapDb(db){if(!db||db.__cv)return db;RAW=db;
  var w={get:function(st,id){if(!on())return db.get(st,id).then(function(r){return r&&r.__cv?undefined:r;});
      return hid(st,id).then(function(h){return db.get(st,h);}).then(function(r){if(r)return openRec(st,r);return db.get(st,id).then(function(p){return p&&!p.__cv?p:undefined;});});},
    put:function(st,v){if(!on())return db.put(st,v);return sealRec(st,v).then(function(rec){return db.put(st,rec);}).then(function(){return v;});},
    del:function(st,id){if(!on())return db.del(st,id);return hid(st,id).then(function(h){return db.del(st,h);}).then(function(){return db.del(st,id);});},
    all:function(st){return db.all(st).then(function(list){return Promise.all((list||[]).map(function(r){return r&&r.__cv?openRec(st,r):Promise.resolve(r);}));})
      .then(function(out){return out.filter(function(x){return x!=null;});});},
    clear:function(st){return db.clear(st);},count:function(st){return db.count(st);}};
  for(var k in db)if(!(k in w))w[k]=db[k];
  try{Object.defineProperty(w,"__cv",{value:1});}catch(e){}return w;}
/* every record of the keep sealed (on) or opened back to plain (off) */
function walkDb(seal,step){if(!RAW)return Promise.resolve();var done=0;
  return seq(STORES,function(st){return RAW.all(st).then(function(list){list=list||[];
    return seq(list,function(r){if(!r)return;
      if(seal&&!r.__cv)return sealRec(st,r).then(function(rec){return RAW.put(st,rec);}).then(function(){return RAW.del(st,r.id);}).then(function(){if(step)step(++done);});
      if(!seal&&r.__cv)return openRec(st,r).then(function(p){if(!p)return;return RAW.put(st,p).then(function(){return RAW.del(st,r.id);});}).then(function(){if(step)step(++done);});});},function(){});});}
function walkStore(seal){privKeys().forEach(function(k){var raw=g0(k);if(raw==null)return;
  if(seal&&!isSealed(raw)){MEM.set(k,raw);s0(k,sealSync(k,raw));}
  else if(!seal&&MEM.has(k))s0(k,MEM.get(k));});}

/* ---------- the record: made, opened, and its password changed ---------- */
function holdKeys(r){K.raw=r.dekRaw;K.key=r.dek;K.js=jsGcm(r.dekRaw);return idKey(r.dekRaw).then(function(k){K.idk=k;});}
function dropKeys(){K.raw=null;K.key=null;K.js=null;K.idk=null;MEM.clear();}
function makeRecord(user,password,phrase){var dekRaw=rnd(32),salt=rnd(16),rsalt=rnd(16);
  return calibrate().then(function(iter){return Promise.all([kdf(password,salt,iter),kdf(normPhrase(phrase),rsalt,iter)]).then(function(ks){var iv1=rnd(12),iv2=rnd(12);
    return Promise.all([enc(ks[0],iv1,AL+"dek",dekRaw),enc(ks[1],iv2,AL+"recovery",dekRaw),importDek(dekRaw)]).then(function(r){var dek=r[2],iv3=rnd(12),iv4=rnd(12);
      return Promise.all([enc(dek,iv3,AL+"check",TE.encode(CHECK)),enc(dek,iv4,AL+"phrase",TE.encode(normPhrase(phrase)))]).then(function(c){
        return {rec:{v:1,user:String(user||"").slice(0,60),made:Date.now(),changed:Date.now(),idle:15,kdf:{name:"PBKDF2",hash:"SHA-256",iter:iter,salt:b64e(salt)},
          dek:{iv:b64e(iv1),ct:b64e(r[0])},rec:{iter:iter,salt:b64e(rsalt),iv:b64e(iv2),ct:b64e(r[1])},check:{iv:b64e(iv3),ct:b64e(c[0])},phr:{iv:b64e(iv4),ct:b64e(c[1])}},dekRaw:dekRaw,dek:dek};});});});});}
function openWith(rec,secret,which){if(!S())return Promise.reject(new Error("nosubtle"));if(!rec)return Promise.reject(new Error("no lock"));
  var w=which==="rec"?rec.rec:rec.dek,salt=b64d(which==="rec"?rec.rec.salt:rec.kdf.salt),iter=which==="rec"?rec.rec.iter:rec.kdf.iter;
  return kdf(which==="rec"?normPhrase(secret):secret,salt,iter).then(function(k){return dec(k,b64d(w.iv),which==="rec"?AL+"recovery":AL+"dek",b64d(w.ct));})
    .then(function(dekRaw){return importDek(dekRaw).then(function(dek){return dec(dek,b64d(rec.check.iv),AL+"check",b64d(rec.check.ct)).then(function(c){if(TD.decode(c)!==CHECK)throw new Error("check");return {dekRaw:dekRaw,dek:dek};});});});}
function rewrap(pw){var salt=rnd(16),iter=(REC&&REC.kdf&&REC.kdf.iter)||600000;return kdf(pw,salt,iter).then(function(k){var iv=rnd(12);return enc(k,iv,AL+"dek",K.raw).then(function(ct){
  if(!patchRec(function(r){r.kdf={name:"PBKDF2",hash:"SHA-256",iter:iter,salt:b64e(salt)};r.dek={iv:b64e(iv),ct:b64e(ct)};r.changed=Date.now();}))throw new Error(T("This browser's store refused the change.","Le stockage de ce navigateur a refusé le changement.","Depo navigatè sa a refize chanjman an."));});});}

/* ---------- the door ---------- */
var DOOR=null,CARD=null;
function logo(){var i=D.querySelector("#cv-boot .cb-logo img");if(!i)return "";var n=D.documentElement.getAttribute("data-dress")==="night";
  var src=n?(i.getAttribute("data-night")||i.getAttribute("src")):(i.getAttribute("data-day")||i.getAttribute("src"));return src?'<img class="cvl-logo" alt="" src="'+esc(src)+'">':"";}
function door(){if(!DOOR){DOOR=D.createElement("div");DOOR.id="cvLockDoor";DOOR.setAttribute("role","dialog");DOOR.setAttribute("aria-modal","true");
    DOOR.setAttribute("aria-label",T("Clavis: sign in","Clavis : connexion","Clavis: konekte"));CARD=D.createElement("div");CARD.className="cvl-card";DOOR.appendChild(CARD);(D.body||D.documentElement).appendChild(DOOR);}
  DOOR.hidden=false;return CARD;}
function view(html){var c=door();c.innerHTML=html;c.scrollTop=0;setTimeout(function(){var ins=[].slice.call(c.querySelectorAll("input:not([type=hidden])")),f=null;
  for(var i=0;i<ins.length;i++)if(!ins[i].value){f=ins[i];break;}f=f||ins[0]||c.querySelector("button");try{if(f)f.focus();}catch(e){}},40);return c;}
function closeDoor(){if(DOOR){DOOR.hidden=true;CARD.innerHTML="";}}
function say(c,msg,bad){var p=c.querySelector(".cvl-say");if(p){p.textContent=msg||"";p.classList.toggle("cvl-bad",!!bad);}}
function busy(c,on,msg){[].forEach.call(c.querySelectorAll("button,input"),function(b){b.disabled=!!on;});if(msg!=null)say(c,msg,false);}
function keys(html){return '<div class="cvl-keys">'+html+'</div>';}
function key(id,text,cls){return '<button type="button" class="cvl-key'+(cls?" "+cls:"")+'" id="'+id+'">'+esc(text)+'</button>';}
function submit(text){return '<button type="submit" class="cvl-key cvl-main">'+esc(text)+'</button>';}
function field(id,label,type,auto,val){return '<label class="cvl-f"><span>'+esc(label)+'</span><input id="'+id+'" type="'+type+'" autocomplete="'+auto+'" autocapitalize="off" spellcheck="false"'+(val?' value="'+esc(val)+'"':'')+'></label>';}
function pwFields(a,b){return field("cvlPw1",a,"password","new-password")+field("cvlPw2",b,"password","new-password");}
function pwCheck(c){var a=c.querySelector("#cvlPw1").value,b=c.querySelector("#cvlPw2").value;
  if(a.length<MIN_PW){say(c,T("The password needs at least eight characters.","Le mot de passe demande au moins huit caractères.","Modpas la bezwen omwen uit karaktè."),true);return null;}
  if(a!==b){say(c,T("The two passwords are not the same.","Les deux mots de passe ne sont pas les mêmes.","De modpas yo pa menm."),true);return null;}return a;}
function head(sub){return logo()+'<h1 class="cvl-h">Clavis</h1>'+(sub?'<p class="cvl-sub">'+esc(sub)+'</p>':"");}

function signIn(msg){var name=REC&&REC.user?REC.user:"";
  var c=view(head(name?T("Welcome back, "+name+".","Bon retour, "+name+".","Byenveni ankò, "+name+"."):T("Welcome back.","Bon retour.","Byenveni ankò."))
    +'<form id="cvlSign" autocomplete="on">'+field("cvlName",T("Your user name","Votre nom d’utilisateur","Non itilizatè ou"),"text","username",name)
    +field("cvlPw",T("Your password","Votre mot de passe","Modpas ou"),"password","current-password")
    +keys(submit(T("Sign in","Se connecter","Konekte")))+'</form><p class="cvl-say" role="status" aria-live="polite"></p>'
    +'<p class="cvl-note">'+key("cvlForgot",T("Forgot your password?","Mot de passe oublié ?","Ou bliye modpas ou?"),"cvl-link")+'</p>'
    +'<p class="cvl-fine">'+esc(T("Everything Clavis keeps on this device is sealed with your password. Nothing leaves the device.","Tout ce que Clavis garde sur cet appareil est scellé par votre mot de passe. Rien ne quitte l’appareil.","Tout sa Clavis kenbe sou aparèy sa a sele ak modpas ou. Anyen pa kite aparèy la."))+'</p>');
  if(msg)say(c,msg,true);
  c.querySelector("#cvlForgot").onclick=forgot;
  c.querySelector("#cvlSign").onsubmit=function(e){e.preventDefault();if(BUSY)return;var n=c.querySelector("#cvlName").value,pw=c.querySelector("#cvlPw").value;
    if(REC.user&&!sameName(n,REC.user)){say(c,T("That user name is not the one of this copy.","Ce nom d’utilisateur n’est pas celui de cette copie.","Non itilizatè sa a pa pa kopi sa a."),true);return;}
    if(!pw){say(c,T("Type your password.","Tapez votre mot de passe.","Tape modpas ou."),true);return;}
    BUSY=true;busy(c,true,T("Opening…","Ouverture…","N ap louvri…"));
    unlock(pw).then(function(){BUSY=false;},function(){BUSY=false;busy(c,false);var p=c.querySelector("#cvlPw");p.value="";try{p.focus();}catch(_){}
      say(c,T("That password does not open this copy. Try again, or use your recovery phrase.","Ce mot de passe n’ouvre pas cette copie. Réessayez, ou utilisez votre phrase de récupération.","Modpas sa a pa louvri kopi sa a. Eseye ankò, oswa sèvi ak fraz rekiperasyon ou."),true);});};}
function forgot(){var c=view(head(T("Forgot your password?","Mot de passe oublié ?","Ou bliye modpas ou?"))
    +'<p>'+esc(T("Type the ten words of your recovery phrase, in their order, with spaces between them. Capital letters do not matter.","Tapez les dix mots de votre phrase de récupération, dans l’ordre, séparés par des espaces. Les majuscules ne comptent pas.","Tape dis mo fraz rekiperasyon ou yo, nan lòd yo, ak espas ant yo. Lèt majiskil pa konte."))+'</p>'
    +'<form id="cvlFg" autocomplete="off">'+field("cvlPhrase",T("Your recovery phrase","Votre phrase de récupération","Fraz rekiperasyon ou"),"text","off")
    +keys(key("cvlBack",T("Back to the sign-in","Retour à la connexion","Retounen nan koneksyon an"),"cvl-ghost")+submit(T("Open with the phrase","Ouvrir avec la phrase","Louvri ak fraz la")))+'</form>'
    +'<p class="cvl-say" role="status" aria-live="polite"></p><p class="cvl-note">'+key("cvlNeither",T("I have neither the password nor the phrase","Je n’ai ni le mot de passe ni la phrase","Mwen pa gen ni modpas la ni fraz la"),"cvl-link")+'</p>');
  c.querySelector("#cvlBack").onclick=function(){signIn();};c.querySelector("#cvlNeither").onclick=neither;
  c.querySelector("#cvlFg").onsubmit=function(e){e.preventDefault();if(BUSY)return;var ph=c.querySelector("#cvlPhrase").value;
    if(normPhrase(ph).split(" ").length!==N_WORDS){say(c,T("The phrase has ten words.","La phrase a dix mots.","Fraz la gen dis mo."),true);return;}
    BUSY=true;busy(c,true,T("Opening…","Ouverture…","N ap louvri…"));
    openWith(REC,ph,"rec").then(function(r){BUSY=false;return holdKeys(r).then(function(){newPassword();});},function(){BUSY=false;busy(c,false);
      say(c,T("Those words do not open this copy. Check each word and its order.","Ces mots n’ouvrent pas cette copie. Vérifiez chaque mot et son ordre.","Mo sa yo pa louvri kopi sa a. Tcheke chak mo ak lòd yo."),true);});};}
function newPassword(){var c=view(head(T("Choose a new password","Choisissez un nouveau mot de passe","Chwazi yon nouvo modpas"))
    +'<p>'+esc(T("The phrase opened this copy. Choose the password that opens it from now on; the recovery phrase stays the same.","La phrase a ouvert cette copie. Choisissez le mot de passe qui l’ouvrira désormais ; la phrase de récupération reste la même.","Fraz la louvri kopi sa a. Chwazi modpas ki pou louvri l kounye a; fraz rekiperasyon an rete menm."))+'</p>'
    +'<form id="cvlNp" autocomplete="off">'+pwFields(T("A new password (at least eight characters)","Un nouveau mot de passe (au moins huit caractères)","Yon nouvo modpas (omwen uit karaktè)"),T("The same password again","Le même mot de passe encore","Menm modpas la ankò"))
    +keys(submit(T("Set it and open Clavis","L’enregistrer et ouvrir Clavis","Mete l epi louvri Clavis")))+'</form><p class="cvl-say" role="status" aria-live="polite"></p>');
  c.querySelector("#cvlNp").onsubmit=function(e){e.preventDefault();if(BUSY)return;var pw=pwCheck(c);if(!pw)return;BUSY=true;busy(c,true,T("Saving…","Enregistrement…","N ap anrejistre…"));
    rewrap(pw).then(function(){return takeStore();}).then(function(){BUSY=false;afterUnlock();},function(e){BUSY=false;busy(c,false);say(c,String(e&&e.message||e),true);});};}
function neither(){var c=view(head(T("Start again with an empty Clavis?","Recommencer avec un Clavis vide ?","Rekòmanse ak yon Clavis vid?"))
    +'<p>'+esc(T("Without the password or the recovery phrase, what is sealed on this device cannot be opened: not by you, and not by anyone else. Clavis can start again here with nothing kept and no sign-in.","Sans le mot de passe ni la phrase de récupération, ce qui est scellé sur cet appareil ne peut pas être ouvert : ni par vous, ni par personne. Clavis peut recommencer ici, sans rien de gardé et sans connexion.","San modpas la ni fraz rekiperasyon an, sa ki sele sou aparèy sa a pa ka louvri: ni pa ou, ni pa pèsonn. Clavis ka rekòmanse isit la san anyen ki kenbe e san koneksyon."))+'</p>'
    +'<p>'+esc(T("What is sealed is kept aside on this device, unopened.","Ce qui est scellé est mis de côté sur cet appareil, sans être ouvert.","Sa ki sele rete sou kote sou aparèy sa a, san louvri."))+'</p>'
    +keys(key("cvlBack",T("Back","Retour","Retounen"),"cvl-ghost")+key("cvlFresh",T("Start again with an empty Clavis","Recommencer avec un Clavis vide","Rekòmanse ak yon Clavis vid"),"cvl-danger")));
  c.querySelector("#cvlBack").onclick=forgot;c.querySelector("#cvlFresh").onclick=startOver;}
function startOver(){var ts=Date.now();privKeys().forEach(function(k){var raw=g0(k);if(raw!=null&&isSealed(raw)){try{s0(k+".sealed-"+ts,raw);}catch(e){}r0(k);}});
  var rec=g0(LSK);if(rec){try{s0(LSK+".sealed-"+ts,rec);}catch(e){}}r0(LSK);REC=null;dropKeys();try{location.reload();}catch(e){}}
function cantHere(){var c=view(head(T("This copy is protected with a sign-in.","Cette copie est protégée par une connexion.","Kopi sa a pwoteje ak yon koneksyon."))+'<p>'+esc(cant())+'</p>'+keys(key("cvlRe",T("Refresh","Actualiser","Rafrechi"),"")));
  c.querySelector("#cvlRe").onclick=function(){location.reload();};}

function unlock(pw){return openWith(REC,pw,"dek").then(function(r){return holdKeys(r);}).then(function(){return takeStore();}).then(function(){afterUnlock();});}
function afterUnlock(){closeDoor();SIGNED=Date.now();runApp();startIdle();}
var SIGNED=0;

/* ---------- the app runs only once the store can be read ---------- */
function runApp(){if(RAN)return;RAN=true;var n=D.getElementById("lv-js");if(!n)return;var s=D.createElement("script");
  s.textContent=n.textContent+"\n//# sourceURL=clavis-app.js";n.parentNode.removeChild(n);(D.body||D.documentElement).appendChild(s);}
function go(){if(RAN)return;if(!REC){runApp();return;}
  try{if(W_.__cvBoot)W_.__cvBoot.done();}catch(e){}
  if(!S()){cantHere();return;}signIn();}

/* ---------- idle: locked after the minutes chosen (15 unless changed), as Ingenium ---------- */
var ACT=Date.now(),IDLE_T=0,ACT_ON=false;
function startIdle(){if(!ACT_ON){ACT_ON=true;["pointerdown","keydown","wheel","touchstart","mousemove"].forEach(function(ev){try{W_.addEventListener(ev,function(){ACT=Date.now();},{passive:true,capture:true});}catch(e){}});}
  clearInterval(IDLE_T);IDLE_T=setInterval(function(){var m=REC&&REC.idle;if(!m||!on())return;if(Date.now()-ACT>=m*60000)lockNow();},15000);}
function lockNow(){if(!REC)return;dropKeys();setTimeout(function(){try{location.reload();}catch(e){}},250);}

/* ---------- from inside the app: protect, change, show, turn off ---------- */
function progress(title){return view(head(title)+'<div class="cvl-prog"><i></i></div><p class="cvl-say" role="status" aria-live="polite"></p>');}
function prog(c,msg,f){say(c,msg,false);var i=c.querySelector(".cvl-prog i");if(i)i.style.width=Math.round(Math.max(0,Math.min(1,f))*100)+"%";}
function setup(opts){opts=opts||{};if(REC){closeDoor();return;}
  if(!S()){var c0=view(head(T("Protect this copy with a sign-in","Protéger cette copie par une connexion","Pwoteje kopi sa a ak yon koneksyon"))+'<p>'+esc(cant())+'</p>'+keys(key("cvlClose",T("Close","Fermer","Fèmen"),"cvl-ghost")));c0.querySelector("#cvlClose").onclick=closeDoor;return;}
  var c=view(head(T("Protect this copy with a sign-in","Protéger cette copie par une connexion","Pwoteje kopi sa a ak yon koneksyon"))
    +'<p>'+esc(T("From then on Clavis opens to a sign-in, and everything it keeps on this device is sealed with your password: your library, your history, your notes, your sources and your settings. Choose one you will remember: it cannot be reset, only opened again with the recovery phrase you will be given.","Dès lors Clavis s’ouvre sur une connexion, et tout ce qu’il garde sur cet appareil est scellé par votre mot de passe : votre bibliothèque, votre historique, vos notes, vos sources et vos réglages. Choisissez-en un dont vous vous souviendrez : il ne peut pas être réinitialisé, seulement rouvert avec la phrase de récupération qui vous sera donnée.","Apre sa Clavis ap louvri sou yon koneksyon, e tout sa li kenbe sou aparèy sa a ap sele ak modpas ou: bibliyotèk ou, istwa ou, nòt ou, sous ou ak reglaj ou. Chwazi youn ou p ap bliye: yo pa ka reyinisyalize l, se sèlman fraz rekiperasyon yo ba ou a ki ka louvri l ankò."))+'</p>'
    +'<form id="cvlSet" autocomplete="off">'+field("cvlName",T("A user name","Un nom d’utilisateur","Yon non itilizatè"),"text","username","")
    +pwFields(T("A password (at least eight characters)","Un mot de passe (au moins huit caractères)","Yon modpas (omwen uit karaktè)"),T("The same password again","Le même mot de passe encore","Menm modpas la ankò"))
    +keys(key("cvlCancel",T("Cancel","Annuler","Anile"),"cvl-ghost")+submit(T("Next","Suivant","Swivan")))+'</form><p class="cvl-say" role="status" aria-live="polite"></p>');
  c.querySelector("#cvlCancel").onclick=closeDoor;
  c.querySelector("#cvlSet").onsubmit=function(e){e.preventDefault();var user=c.querySelector("#cvlName").value.trim();
    if(!user){say(c,T("Choose a user name.","Choisissez un nom d’utilisateur.","Chwazi yon non itilizatè."),true);return;}var pw=pwCheck(c);if(!pw)return;showPhrase(user,pw,makePhrase());};}
function showPhrase(user,pw,w){var c=view(head(T("Your recovery phrase","Votre phrase de récupération","Fraz rekiperasyon ou"))
    +'<p>'+esc(T("These ten words open Clavis if the password is forgotten. Write them down, in their order, and keep them away from this device. They are shown again only with your password.","Ces dix mots ouvrent Clavis si le mot de passe est oublié. Écrivez-les, dans l’ordre, et gardez-les loin de cet appareil. Ils ne sont montrés de nouveau qu’avec votre mot de passe.","Dis mo sa yo louvri Clavis si w bliye modpas la. Ekri yo, nan lòd yo, epi kenbe yo lwen aparèy sa a. Yo pa montre yo ankò san modpas ou."))+'</p>'
    +'<ol class="cvl-words" id="cvlWords">'+w.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ol>'
    +keys(key("cvlBack",T("Back","Retour","Retounen"),"cvl-ghost")+key("cvlWrote",T("I have written them down","Je les ai écrits","Mwen ekri yo"),"cvl-main")));
  c.querySelector("#cvlBack").onclick=function(){setup();};c.querySelector("#cvlWrote").onclick=function(){confirmPhrase(user,pw,w);};}
function confirmPhrase(user,pw,w){var pick=[];while(pick.length<3){var i=Math.floor(Math.random()*N_WORDS);if(pick.indexOf(i)<0)pick.push(i);}pick.sort(function(a,b){return a-b;});
  var c=view(head(T("Three of the words, to be sure","Trois des mots, pour être sûr","Twa nan mo yo, pou asire"))
    +'<form id="cvlCf" autocomplete="off">'+pick.map(function(i){return field("cvlW"+i,T("Word ","Mot ","Mo ")+(i+1),"text","off");}).join("")
    +keys(key("cvlBack",T("Show the words again","Revoir les mots","Montre mo yo ankò"),"cvl-ghost")+submit(T("Protect Clavis","Protéger Clavis","Pwoteje Clavis")))+'</form><p class="cvl-say" role="status" aria-live="polite"></p>');
  c.querySelector("#cvlBack").onclick=function(){showPhrase(user,pw,w);};
  c.querySelector("#cvlCf").onsubmit=function(e){e.preventDefault();var ok=pick.every(function(i){return normPhrase(c.querySelector("#cvlW"+i).value)===w[i];});
    if(!ok){say(c,T("One of those words is not right. Look at your copy again.","Un de ces mots n’est pas juste. Regardez de nouveau votre copie.","Youn nan mo sa yo pa bon. Gade kopi ou ankò."),true);return;}enable(user,pw,w.join(" "));};}
function enable(user,pw,phrase){var c=progress(T("Sealing Clavis","Clavis est scellé","N ap sele Clavis"));prog(c,T("Making your keys…","Création de vos clés…","N ap fè kle ou yo…"),.06);
  return makeRecord(user,pw,phrase).then(function(r){if(!writeRec(r.rec))throw new Error(T("This browser's store refused the lock record, so nothing was changed.","Le stockage de ce navigateur a refusé l’enregistrement, donc rien n’a changé.","Depo navigatè sa a refize anrejistreman an, kidonk anyen pa chanje."));
      return holdKeys(r);})
    .then(function(){prog(c,T("Sealing your settings, notes and sources…","Scellement de vos réglages, notes et sources…","N ap sele reglaj, nòt ak sous ou yo…"),.3);walkStore(true);
      prog(c,T("Sealing your library and history…","Scellement de votre bibliothèque et de votre historique…","N ap sele bibliyotèk ak istwa ou…"),.45);return walkDb(true,function(n){prog(c,T("Sealing your library and history: ","Scellement de votre bibliothèque et de votre historique : ","N ap sele bibliyotèk ak istwa ou: ")+n,.5);});})
    .then(function(){SIGNED=Date.now();startIdle();prog(c,"",1);
      var d=view(head(T("Clavis is protected","Clavis est protégé","Clavis pwoteje"))+'<p>'+esc(T("From now on Clavis opens to a sign-in, and what it keeps on this device is sealed. It locks itself after 15 minutes left alone; you can change that, lock it at once, or sign out, from Online at the top.","Désormais Clavis s’ouvre sur une connexion, et ce qu’il garde sur cet appareil est scellé. Il se verrouille après 15 minutes sans usage ; vous pouvez changer cela, le verrouiller tout de suite ou vous déconnecter, depuis En ligne en haut.","Kounye a Clavis ap louvri sou yon koneksyon, e sa li kenbe sou aparèy sa a sele. Li fèmen tèt li apre 15 minit san itilize; ou ka chanje sa, fèmen l touswit, oswa dekonekte, nan Sou entènèt anlè a."))+'</p>'
        +keys(key("cvlDone",T("Done","Terminé","Fini"),"cvl-main")));d.querySelector("#cvlDone").onclick=function(){closeDoor();emit();};emit();})
    .catch(function(e){dropKeys();var bad=view(head(T("Protection was not turned on","La protection n’a pas été activée","Pwoteksyon an pa t aktive"))+'<p>'+esc(String(e&&e.message||e))+'</p>'+keys(key("cvlClose",T("Close","Fermer","Fèmen"),"")));
      bad.querySelector("#cvlClose").onclick=closeDoor;});}
function askPassword(title,line,go2,fn){var c=view(head(title)+'<p>'+esc(line)+'</p><form id="cvlAsk" autocomplete="off">'+field("cvlPw",T("Your password","Votre mot de passe","Modpas ou"),"password","current-password")
    +keys(key("cvlCancel",T("Cancel","Annuler","Anile"),"cvl-ghost")+submit(go2))+'</form><p class="cvl-say" role="status" aria-live="polite"></p>');
  c.querySelector("#cvlCancel").onclick=closeDoor;
  c.querySelector("#cvlAsk").onsubmit=function(e){e.preventDefault();if(BUSY)return;var pw=c.querySelector("#cvlPw").value;BUSY=true;busy(c,true,T("Checking…","Vérification…","N ap verifye…"));
    openWith(REC,pw,"dek").then(function(r){BUSY=false;fn(pw,r,c);},function(){BUSY=false;busy(c,false);say(c,T("That is not the password.","Ce n’est pas le mot de passe.","Se pa modpas la."),true);});};}
function changePassword(){askPassword(T("Change the password","Changer le mot de passe","Chanje modpas la"),T("Your present password first.","D’abord votre mot de passe actuel.","Anvan, modpas ou genyen kounye a."),T("Next","Suivant","Swivan"),function(){
  var c=view(head(T("Choose the new password","Choisissez le nouveau mot de passe","Chwazi nouvo modpas la"))+'<p>'+esc(T("Only the lock changes: nothing is sealed again, and the recovery phrase stays as it is.","Seul le verrou change : rien n’est scellé de nouveau, et la phrase de récupération reste la même.","Se kadna a sèlman ki chanje: anyen pa sele ankò, e fraz rekiperasyon an rete menm jan."))+'</p>'
    +'<form id="cvlCp" autocomplete="off">'+pwFields(T("A new password (at least eight characters)","Un nouveau mot de passe (au moins huit caractères)","Yon nouvo modpas (omwen uit karaktè)"),T("The same password again","Le même mot de passe encore","Menm modpas la ankò"))
    +keys(key("cvlCancel",T("Cancel","Annuler","Anile"),"cvl-ghost")+submit(T("Change it","Le changer","Chanje l")))+'</form><p class="cvl-say" role="status" aria-live="polite"></p>');
  c.querySelector("#cvlCancel").onclick=closeDoor;
  c.querySelector("#cvlCp").onsubmit=function(e){e.preventDefault();var pw=pwCheck(c);if(!pw)return;busy(c,true,T("Saving…","Enregistrement…","N ap anrejistre…"));
    rewrap(pw).then(function(){var d=view(head(T("The password is changed","Le mot de passe est changé","Modpas la chanje"))+keys(key("cvlDone",T("Done","Terminé","Fini"),"cvl-main")));d.querySelector("#cvlDone").onclick=closeDoor;emit();},
      function(e){busy(c,false);say(c,String(e&&e.message||e),true);});};});}
function showRecovery(){askPassword(T("Show the recovery phrase","Montrer la phrase de récupération","Montre fraz rekiperasyon an"),T("Your password first; the phrase is shown to no one without it.","D’abord votre mot de passe ; la phrase n’est montrée à personne sans lui.","Anvan, modpas ou; yo pa montre pèsonn fraz la san li."),T("Show it","La montrer","Montre l"),function(pw,r){
  dec(r.dek,b64d(REC.phr.iv),AL+"phrase",b64d(REC.phr.ct)).then(function(u8){var w=TD.decode(u8).split(" ");
    var c=view(head(T("Your recovery phrase","Votre phrase de récupération","Fraz rekiperasyon ou"))+'<p>'+esc(T("The ten words that open this copy if the password is forgotten. Keep them away from this device.","Les dix mots qui ouvrent cette copie si le mot de passe est oublié. Gardez-les loin de cet appareil.","Dis mo ki louvri kopi sa a si w bliye modpas la. Kenbe yo lwen aparèy sa a."))+'</p>'
      +'<ol class="cvl-words">'+w.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ol>'+keys(key("cvlDone",T("Close","Fermer","Fèmen"),"cvl-main")));
    c.querySelector("#cvlDone").onclick=closeDoor;});});}
function disable(){askPassword(T("Turn protection off","Désactiver la protection","Retire pwoteksyon an"),T("Clavis will open without a sign-in again, and what it keeps on this device will be plain again, as for a guest.","Clavis s’ouvrira de nouveau sans connexion, et ce qu’il garde sur cet appareil redeviendra lisible, comme pour un invité.","Clavis ap louvri san koneksyon ankò, e sa li kenbe sou aparèy sa a ap vin klè ankò, tankou pou yon envite."),T("Turn it off","La désactiver","Retire l"),function(){
  var c=progress(T("Opening what is sealed","Ouverture de ce qui est scellé","N ap louvri sa ki sele"));prog(c,T("Opening your library and history…","Ouverture de votre bibliothèque et de votre historique…","N ap louvri bibliyotèk ak istwa ou…"),.2);
  walkDb(false).then(function(){prog(c,T("Opening your settings, notes and sources…","Ouverture de vos réglages, notes et sources…","N ap louvri reglaj, nòt ak sous ou yo…"),.8);walkStore(false);r0(LSK);REC=null;
    K.raw=null;K.key=null;K.js=null;K.idk=null;prog(c,"",1);var d=view(head(T("Protection is off","La protection est désactivée","Pwoteksyon an retire"))+'<p>'+esc(T("Clavis opens without a sign-in, as a guest.","Clavis s’ouvre sans connexion, comme invité.","Clavis ap louvri san koneksyon, tankou yon envite."))+'</p>'+keys(key("cvlDone",T("Done","Terminé","Fini"),"cvl-main")));
    d.querySelector("#cvlDone").onclick=function(){closeDoor();};emit();});});}
function setIdle(min){patchRec(function(r){r.idle=min;});ACT=Date.now();emit();}
var LISTEN=[];function emit(){LISTEN.forEach(function(f){try{f();}catch(e){}});}
/* how it stands, for the Status panel */
function state(){return {guest:!REC,on:on(),user:REC&&REC.user||"",idle:REC?REC.idle:0,iter:REC&&REC.kdf?REC.kdf.iter:0,since:SIGNED,made:REC?REC.made:0,can:!!S()};}

W_.__cvLock={go:go,shim:shim,wrapDb:wrapDb,state:state,setup:setup,lockNow:lockNow,changePassword:changePassword,showRecovery:showRecovery,disable:disable,setIdle:setIdle,
  on:function(f){LISTEN.push(f);},sealed:isSealed,normPhrase:normPhrase,words:function(){return WORDS.slice();}};
})();
