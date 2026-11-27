/* CLAVIS · AN EDITION'S OWN STORE (build 126). Her words (26 November 2026): "I need a committee demo and public sample demo version of
   Clavis as well for my portfolio and demonstrations for job applications and my doctoral applications as well."
   The Public sample and the Committee demo are Clavis, built from the same sources by tools/editions.py, as Carpe Diem's Public sample
   and Committee demo are Carpe Diem. A browser keeps one store for every page of one address, and every page of one website shares its
   address; so, as Ingenium's other editions do (its build/storage_shim.py), this script runs before any other, in the page and in Fontes's
   frame, and keeps every name the edition stores under a prefix of its own ("clavis-sample:", "clavis-committee:"), in localStorage,
   sessionStorage and IndexedDB. An edition never reads or changes what the full Clavis keeps at the same address, nor what another
   edition keeps, and a storage event from another copy is not passed on as one of its own. The full Clavis does not carry this file. */
(function(){"use strict";var E=window.CV_EDITION;if(!E||!E.prefix)return;var P=String(E.prefix);
function shim(win){
  try{var SP=win.Storage.prototype;
    if(!Object.prototype.hasOwnProperty.call(SP,"__cvEd")){
      var LS=null,SS=null;try{LS=win.localStorage;}catch(e){}try{SS=win.sessionStorage;}catch(e){}
      var g=SP.getItem,s=SP.setItem,r=SP.removeItem,k=SP.key,c=SP.clear,ld=Object.getOwnPropertyDescriptor(SP,"length");
      var ours=function(t){return !!t&&(t===LS||t===SS);};
      var own=function(t){var o=[],n=ld.get.call(t);for(var i=0;i<n;i++){var x=k.call(t,i);if(x!=null&&x.indexOf(P)===0)o.push(x);}return o;};
      SP.getItem=function(n){return ours(this)?g.call(this,P+n):g.call(this,n);};
      SP.setItem=function(n,v){return ours(this)?s.call(this,P+n,v):s.call(this,n,v);};
      SP.removeItem=function(n){return ours(this)?r.call(this,P+n):r.call(this,n);};
      SP.key=function(i){if(!ours(this))return k.call(this,i);var x=own(this)[i];return x==null?null:x.slice(P.length);};
      SP.clear=function(){if(!ours(this))return c.call(this);var t=this;own(t).forEach(function(x){r.call(t,x);});};
      Object.defineProperty(SP,"length",{configurable:true,enumerable:true,get:function(){return ours(this)?own(this).length:ld.get.call(this);}});
      Object.defineProperty(SP,"__cvEd",{value:P});
      var kd=Object.getOwnPropertyDescriptor(win.StorageEvent.prototype,"key");
      if(kd&&kd.get)Object.defineProperty(win.StorageEvent.prototype,"key",{configurable:true,enumerable:true,get:function(){var v=kd.get.call(this);
        if(v==null||!ours(this.storageArea))return v;return v.indexOf(P)===0?v.slice(P.length):"\x00another copy";}});}
  }catch(e){}
  try{var F=win.IDBFactory.prototype;
    if(!Object.prototype.hasOwnProperty.call(F,"__cvEd")){var o=F.open,d=F.deleteDatabase,dbs=F.databases;
      F.open=function(n,v){return v===undefined?o.call(this,P+n):o.call(this,P+n,v);};
      F.deleteDatabase=function(n){return d.call(this,P+n);};
      if(dbs)F.databases=function(){return dbs.call(this).then(function(l){return (l||[]).filter(function(x){return String(x.name).indexOf(P)===0;})
        .map(function(x){return {name:String(x.name).slice(P.length),version:x.version};});});};
      Object.defineProperty(F,"__cvEd",{value:P});}
  }catch(e){}}
window.__cvEdition={key:E.key,prefix:P,shim:shim};
shim(window);
})();
