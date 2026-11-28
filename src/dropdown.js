/* CLAVIS · ITS OWN LISTS. Every list in Clavis (the language, More…, the scholarly filters, the citation style, the
   encyclopaedia's language, the tour's chapters, and Fontes's own lists) opens as Clavis's own menu: a sheet of the
   app's paper with a gilt hairline, the chosen line marked in gold with a tick, in the day, dusk and night dresses,
   instead of the system's popup (which on a Mac paints its own blue). The list itself stays in the page, unseen, so
   that everything that reads or sets it, and the tests, find it as before; the key shown in its place opens the menu.
   Arrow keys, Home and End, Enter, Escape and the first letters of a line work in the menu as in any list.
   Self-contained, so that Clavis can lay it into a window of its own (the Fontes frame) as well as its page. */
(function(){
"use strict";
var HOST=window;
var CSS=''
+'.dd{position:relative;display:inline-flex;vertical-align:middle;max-width:100%}'
+'.dd-native{position:absolute !important;inset:0;width:100% !important;height:100% !important;opacity:0 !important;pointer-events:none !important;margin:0 !important;z-index:-1}'
+'.dd-btn{display:inline-flex;align-items:center;gap:.5rem;max-width:100%;min-height:2rem;padding:.26rem .8rem .26rem .95rem;border-radius:999px;cursor:pointer;font:600 .82rem/1.2 var(--sans);color:var(--ink);text-align:left;white-space:nowrap;border:1px solid var(--key-line);background:var(--key-face);box-shadow:0 1.5px 0 var(--key-lip),var(--key-drop),var(--key-in);transition:border-color .15s ease,box-shadow .15s ease}'
+'.dd-btn:hover{border-color:var(--q-rim,rgba(184,134,47,.55));box-shadow:0 1.5px 0 var(--key-lip),var(--key-drop-hi),var(--key-in)}'
+'html[data-dress="night"] .dd-btn:hover{border-color:var(--q-rim,rgba(227,189,105,.45))}'
+'.dd-btn:active{transform:translateY(1px);box-shadow:0 .5px 0 var(--key-lip),var(--key-in)}'
+'.dd-btn:focus-visible{outline:2px solid var(--t-ink,var(--gold));outline-offset:2px}'
+'.dd-btn:disabled{opacity:.5;cursor:default}'
+'.dd-btn.dd-on{border-color:var(--t-ink,var(--gold))}'
+'.dd-lab{overflow:hidden;text-overflow:ellipsis;min-width:0}'
+'.dd-ch{display:inline-flex;flex:none;color:var(--ink-3);transition:transform .18s ease}'
+'.dd-btn.dd-on .dd-ch{transform:rotate(180deg);color:var(--gold-ink)}'
+'html[data-dress="night"] .dd-btn.dd-on .dd-ch{color:var(--gold)}'
+'.dd-btn.dd-langsel{min-height:1.875rem;padding:.2rem .7rem .2rem .85rem;font-size:.78rem}'
+'.tabs .dd-btn{min-height:2rem;max-width:11rem;font-size:.8rem;color:var(--ink-2)}'
+'.dd-btn.dd-field{font-weight:500;font-size:.85rem}'
+'.dd-menu{position:fixed;z-index:400;max-width:min(360px,calc(100vw - 16px));overflow-y:auto;overscroll-behavior:contain;padding:6px;box-sizing:border-box;border-radius:14px;outline:none;background:linear-gradient(180deg,var(--paper),var(--paper-2));border:1px solid var(--hair-2);box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 0 0 1px rgba(184,134,47,.10),0 2px 0 rgba(var(--fam),.08),0 8px 18px rgba(var(--fam),.14),0 22px 44px rgba(var(--fam),.14);scrollbar-width:none;-ms-overflow-style:none;transform-origin:top left;animation:ddIn calc(.14s * var(--dur)) cubic-bezier(.34,1.3,.64,1) both}'
+'.dd-menu::-webkit-scrollbar{display:none}'
+'.dd-menu.dd-up{transform-origin:bottom left}'
+'.dd-menu[data-night="1"]{box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 0 0 1px var(--n-rim3,rgba(227,189,105,.10)),0 8px 20px rgba(0,0,0,.5),0 24px 48px rgba(0,0,0,.4)}'
+'@keyframes ddIn{from{opacity:0;transform:scale(.94) translateY(-4px)}to{opacity:1;transform:none}}'
+'.dd-opt{display:flex;align-items:center;gap:.45rem;min-height:2rem;padding:.3rem .75rem .3rem .45rem;border-radius:9px;cursor:pointer;font:500 .88rem/1.25 var(--sans);color:var(--ink);white-space:nowrap}'
+'.dd-opt.dd-act{background:linear-gradient(180deg,var(--act-a,rgba(184,134,47,.14)),var(--act-b,rgba(184,134,47,.06)))}'
+'html[data-dress="night"] .dd-opt.dd-act{background:linear-gradient(180deg,var(--act-a,rgba(227,189,105,.16)),var(--act-b,rgba(227,189,105,.06)))}'
+'.dd-opt[aria-selected="true"]{color:var(--gold-ink);font-weight:650}'
+'html[data-dress="night"] .dd-opt[aria-selected="true"]{color:var(--gold)}'
+'.dd-opt[aria-disabled="true"]{opacity:.42;cursor:default}'
+'.dd-tick{flex:none;width:1rem;text-align:center;font-size:.8rem}'
+'.dd-group{padding:.45rem .75rem .2rem;font:600 .68rem/1 var(--serif);letter-spacing:.2em;text-transform:uppercase;color:var(--gold-ink)}'
+'html[data-dress="night"] .dd-group{color:var(--gold)}'
+'html[data-motion="still"] .dd-menu{animation:none}';
var CHEV='<svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" focusable="false"><path d="M2.2 4.3 6 8.1l3.8-3.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function night(){try{return !!(HOST.LV&&HOST.LV.night&&HOST.LV.night());}catch(e){return false;}}
function install(W){
  var D=W.document;if(!D||D.__cdDd)return;D.__cdDd=1;
  var SP=W.HTMLSelectElement.prototype,DESC=Object.getOwnPropertyDescriptor(SP,"value"),IDX=Object.getOwnPropertyDescriptor(SP,"selectedIndex");
  function style(){if(D.getElementById("cd-dd-css"))return;var st=D.createElement("style");st.id="cd-dd-css";st.textContent=CSS;(D.head||D.documentElement).appendChild(st);}
  function el(tag,cls,attrs,text){var n=D.createElement(tag);if(cls)n.className=cls;if(attrs)for(var k in attrs)if(attrs[k]!=null)n.setAttribute(k,attrs[k]);if(text!=null)n.textContent=text;return n;}
  var open=null;
  function labelOf(sel){var o=sel.options[sel.selectedIndex];return o?(o.label||o.textContent||""):"";}
  function enhance(sel){
    if(sel.__dd||sel.multiple||sel.size>1||(sel.closest&&sel.closest("[data-native-select]")))return;sel.__dd=1;style();
    var wrap=el("span","dd"),btn=el("button","dd-btn",{type:"button","aria-haspopup":"listbox","aria-expanded":"false"});
    /* the key wears the list's own classes (a field, the language list, a filter), so it sits where the list sat */
    String(sel.className||"").split(/\s+/).forEach(function(c){if(c)btn.classList.add("dd-"+c);});
    if(sel.id)btn.id=sel.id+"-dd";
    var lab=el("span","dd-lab"),ch=el("span","dd-ch");ch.innerHTML=CHEV;btn.appendChild(lab);btn.appendChild(ch);
    var cs=sel.getAttribute("style");if(cs)btn.setAttribute("style",cs);
    function name(){var a=sel.getAttribute("aria-label")||sel.getAttribute("title")||"";
      if(!a&&sel.id){var l=D.querySelector('label[for="'+sel.id+'"]');if(!l&&sel.parentNode&&sel.parentNode.parentNode){l=sel.parentNode.parentNode.querySelector("label");}if(l)a=(l.textContent||"").trim();}
      btn.setAttribute("aria-label",(a?a+": ":"")+labelOf(sel));if(sel.title)btn.title=sel.title;}
    function paint(){lab.textContent=labelOf(sel);name();btn.disabled=!!sel.disabled;}
    sel.__ddPaint=paint;
    try{Object.defineProperty(sel,"value",{configurable:true,get:function(){return DESC.get.call(this);},set:function(v){DESC.set.call(this,v);paint();}});
      Object.defineProperty(sel,"selectedIndex",{configurable:true,get:function(){return IDX.get.call(this);},set:function(v){IDX.set.call(this,v);paint();}});}catch(e){}
    sel.addEventListener("change",paint);sel.addEventListener("input",paint);
    new W.MutationObserver(paint).observe(sel,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["selected","disabled","label","aria-label","title"]});
    sel.parentNode.insertBefore(wrap,sel);wrap.appendChild(sel);wrap.appendChild(btn);
    sel.classList.add("dd-native");sel.tabIndex=-1;sel.setAttribute("aria-hidden","true");
    btn.addEventListener("click",function(e){e.preventDefault();if(open&&open.sel===sel)close(true);else show(sel,btn);});
    btn.addEventListener("keydown",function(e){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();show(sel,btn);}});
    paint();}
  function close(focus){if(!open)return;var o=open;open=null;o.menu.remove();o.btn.setAttribute("aria-expanded","false");o.btn.classList.remove("dd-on");if(focus)try{o.btn.focus({preventScroll:true});}catch(e){}}
  function choose(sel,i){if(i<0||i>=sel.options.length||sel.options[i].disabled)return;var was=IDX.get.call(sel);IDX.set.call(sel,i);
    if(sel.__ddPaint)sel.__ddPaint();if(was!==i){sel.dispatchEvent(new W.Event("input",{bubbles:true}));sel.dispatchEvent(new W.Event("change",{bubbles:true}));}}
  function show(sel,btn){close(false);if(sel.disabled)return;style();
    var menu=el("div","dd-menu",{role:"listbox","aria-label":sel.getAttribute("aria-label")||"",tabindex:"-1"}),rows=[];
    Array.prototype.forEach.call(sel.children,function(k){
      if(k.tagName==="OPTGROUP"){menu.appendChild(el("div","dd-group",{role:"presentation"},k.label||""));Array.prototype.forEach.call(k.children,add);}
      else if(k.tagName==="OPTION")add(k);});
    function add(o){var i=Array.prototype.indexOf.call(sel.options,o),on=i===IDX.get.call(sel);
      var r=el("div","dd-opt",{role:"option",id:"dd-o-"+i,"aria-selected":on?"true":"false","aria-disabled":o.disabled?"true":null,"data-i":String(i)});
      r.appendChild(el("span","dd-tick",{"aria-hidden":"true"},on?"✓":""));r.appendChild(el("span","dd-t",null,o.label||o.textContent||""));
      r.addEventListener("mousedown",function(e){e.preventDefault();});
      r.addEventListener("click",function(e){e.stopPropagation();if(o.disabled)return;close(true);choose(sel,i);});
      r.addEventListener("mousemove",function(){act(rows.indexOf(r));});
      rows.push(r);menu.appendChild(r);}
    if(night())menu.setAttribute("data-night","1");
    D.body.appendChild(menu);
    var b=btn.getBoundingClientRect(),vw=W.innerWidth,vh=W.innerHeight;
    menu.style.minWidth=Math.max(b.width,140)+"px";
    var mh=Math.min(menu.scrollHeight,Math.max(160,Math.round(vh*.5)));menu.style.maxHeight=mh+"px";
    var below=vh-b.bottom-10,above=b.top-10,up=below<mh&&above>below;
    var w=menu.offsetWidth;menu.style.left=Math.max(8,Math.min(b.left,vw-w-8))+"px";
    if(up){menu.style.top=Math.max(8,b.top-6-Math.min(mh,above))+"px";menu.classList.add("dd-up");}else menu.style.top=Math.min(vh-8-Math.min(mh,below),b.bottom+6)+"px";
    open={sel:sel,btn:btn,menu:menu,rows:rows,at:-1,typed:"",tt:0};
    btn.setAttribute("aria-expanded","true");btn.classList.add("dd-on");
    var cur=-1;rows.forEach(function(r,k){if(r.getAttribute("aria-selected")==="true")cur=k;});act(cur<0?0:cur,true);
    menu.focus({preventScroll:true});
    menu.addEventListener("keydown",keys);
    menu.addEventListener("blur",function(){setTimeout(function(){if(open&&open.menu===menu&&!menu.contains(D.activeElement))close(false);},0);});}
  function act(i,center){if(!open||i<0||i>=open.rows.length)return;open.rows.forEach(function(r,k){r.classList.toggle("dd-act",k===i);});open.at=i;
    var r=open.rows[i];open.menu.setAttribute("aria-activedescendant",r.id);
    var m=open.menu;if(center)m.scrollTop=Math.max(0,r.offsetTop-m.clientHeight/2+r.offsetHeight/2);
    else if(r.offsetTop<m.scrollTop)m.scrollTop=r.offsetTop;else if(r.offsetTop+r.offsetHeight>m.scrollTop+m.clientHeight)m.scrollTop=r.offsetTop+r.offsetHeight-m.clientHeight;}
  function step(d){if(!open)return;var n=open.rows.length,i=open.at;for(var k=0;k<n;k++){i=(i+d+n)%n;if(open.rows[i].getAttribute("aria-disabled")!=="true")break;}act(i);}
  function keys(e){if(!open)return;var k=e.key;
    if(k==="ArrowDown"){e.preventDefault();step(1);}
    else if(k==="ArrowUp"){e.preventDefault();step(-1);}
    else if(k==="Home"){e.preventDefault();act(0);}
    else if(k==="End"){e.preventDefault();act(open.rows.length-1);}
    else if(k==="Enter"||k===" "){e.preventDefault();var s=open.sel,i=+open.rows[open.at].getAttribute("data-i");close(true);choose(s,i);}
    else if(k==="Escape"){e.preventDefault();e.stopPropagation();close(true);}
    else if(k==="Tab"){close(false);}
    else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){clearTimeout(open.tt);open.typed+=k.toLowerCase();var o=open;o.tt=setTimeout(function(){o.typed="";},700);
      var hit=-1;o.rows.some(function(r,j){if((r.textContent||"").replace(/^✓/,"").trim().toLowerCase().indexOf(o.typed)===0){hit=j;return true;}return false;});if(hit>=0)act(hit);}}
  D.addEventListener("pointerdown",function(e){if(open&&!open.menu.contains(e.target)&&!open.btn.contains(e.target))close(false);},true);
  W.addEventListener("resize",function(){close(false);});
  W.addEventListener("scroll",function(e){if(open&&!open.menu.contains(e.target))close(false);},true);
  function scan(root){if(!root||!root.querySelectorAll)return;if(root.tagName==="SELECT")enhance(root);Array.prototype.forEach.call(root.querySelectorAll("select"),enhance);}
  new W.MutationObserver(function(ms){ms.forEach(function(m){Array.prototype.forEach.call(m.addedNodes,function(n){if(n.nodeType===1)scan(n);});});}).observe(D.documentElement,{childList:true,subtree:true});
  if(D.body)scan(D.body);else D.addEventListener("DOMContentLoaded",function(){scan(D.body);});
  W.__cdDdClose=close;}
install(window);
if(window.LV)window.LV.dropdown={install:install,close:function(f){if(window.__cdDdClose)window.__cdDdClose(f);}};
})();
