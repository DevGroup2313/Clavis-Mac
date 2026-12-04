/* CLAVIS · THE BOOKCASE ON HOME (build 175)
   Her words (3 and 4 December 2026): "I really like that shelf idea. I want to run with it and redesign the cards as a live 3D bookshelf
   exactly like the one from Carpe Diem's Library page ... using that as reference but repurposed to better with Clavis and its colour
   palette and visuals"; "I want the books on the shelf too look more real and be more defined and have more depth"; "the bookshelf is too
   loong, I liked the original size I just wanted the books and the shelf to be refined, not have a the full replica of Carpe Diem's library".
   Home's three cards are the three bays of one case: Pick up where you left off, On your desk, Kept on this device. The case is the first
   preview's (its frieze, carved sides, rosettes, boards and plinth, and by night a candle's light that goes where the pointer goes), and the
   volumes in it are Carpe Diem's own (Carpe-Diem-Gift, carpe_diem.html: buildSpine, buildCover, fitSpineTitles, giltVariant, spineHeight,
   spineWidth, the volume's card), set at four-fifths of their size. The leathers are Clavis's colours, with no red and no green; the gilt
   marks are Clavis's own; pale bindings carry their titles in bronze by day, as gold reads on vellum. Two faults of Carpe Diem's own
   Library are mended here only: a plain cover's title no longer shrinks at every fitting (coverNeed), and a cover is never squeezed on a
   phone (its shelf scrolls). The case moves only through Home's one scene loop (src/home175.js): at most 30 frames a second, and still
   when untouched. */
(function(){
"use strict";
var LV=window.LV,T=LV.T;if(!LV)return;
LV.shelf=(()=>{
  const D=document,HTML=D.documentElement,W=window;
  /* ---------- the carving (Carpe Diem's own paths: frieze, side, rosette, board), coloured for the dress ---------- */
  const PAL={day:{sh:"#5b3a63",so:.32,sf:.18,g:"#a97b2a",go:.95,p:"#f8f0fb",pe:"#7a5a82",peo:.62,hi:"#ffffff",hio:.95},
    night:{sh:"#050205",so:.72,sf:.46,g:"#d6b46a",go:.44,p:"#c9aedb",pe:"#050205",peo:.64,hi:"#f7f0fb",hio:.62}};
  const svgUrl=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
  const bead=(x,y,r,c)=>"<circle cx='"+x+"' cy='"+y+"' r='"+r+"' fill='"+c.p+"' stroke='"+c.pe+"' stroke-opacity='"+c.peo+"' stroke-width='0.6'/><circle cx='"+(x-r*.33).toFixed(2)+"' cy='"+(y-r*.33).toFixed(2)+"' r='"+(r*.38).toFixed(2)+"' fill='"+c.hi+"' fill-opacity='"+c.hio+"'/>";
  function two(c,paths){/* each path twice: the carving's shadow, then its gilt edge (as Carpe Diem draws it) */
    let a="<g transform='translate(0.5,0.6)'>",b="<g transform='translate(-0.4,-0.5)'>";
    paths.forEach(p=>{const tr=p.tr?" transform='"+p.tr+"'":"";
      a+="<path d='"+p.d+"'"+tr+" fill='"+(p.leaf?c.sh:"none")+"'"+(p.leaf?" fill-opacity='"+c.sf+"'":"")+" stroke='"+c.sh+"' stroke-opacity='"+c.so+"' stroke-width='"+p.w[0]+"'/>";
      b+="<path d='"+p.d+"'"+tr+" fill='none' stroke='"+c.g+"' stroke-opacity='"+c.go+"' stroke-width='"+p.w[1]+"'/>";});
    return a+"</g>"+b+"</g>";}
  function ornaments(c){
    const frieze="<svg xmlns='http://www.w3.org/2000/svg' width='24' height='30' stroke-linejoin='round'>"+two(c,[{d:"M0,5H24",w:[1,.8]},{d:"M0,25H24",w:[1,.8]},{d:"M0,15H24",w:[1.1,.8]},
      {d:"M5,15q2,-5.4 6.1,-4.4q-3.4,2 -6.1,4.4z",w:[.7,.6],leaf:1},{d:"M15,15q2,5.4 6.1,4.4q-3.4,-2 -6.1,-4.4z",w:[.7,.6],leaf:1}])+"<g>"+bead(13,13,1.2,c)+bead(11.9,15,1.2,c)+bead(14.1,15,1.2,c)+"</g></svg>";
    const side="<svg xmlns='http://www.w3.org/2000/svg' width='18' height='24' stroke-linejoin='round'>"+two(c,[{d:"M9,0V24",w:[1.2,.9]},
      {d:"M0,0q1.7,-4.5 5,-3.6q-2.8,1.7 -5,3.6z",tr:"translate(9,6)",w:[.75,.65],leaf:1},{d:"M0,0q1.7,-4.5 5,-3.6q-2.8,1.7 -5,3.6z",tr:"translate(9,18) scale(-1,1)",w:[.75,.65],leaf:1}])+"<g>"+bead(9,12,1.2,c)+"</g></svg>";
    const pet=[];for(let k=0;k<8;k++)pet.push({d:"M10,9Q11.5,6.3 10,3Q8.5,6.3 10,9Z",tr:"rotate("+k*45+" 10 10)",w:[.5,.5],leaf:1});
    pet.push({d:"M12.6,10A2.6,2.6 0 1 1 7.4,10A2.6,2.6 0 1 1 12.6,10Z",w:[.8,.7]});
    const ros="<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' stroke-linejoin='round'>"+two(c,pet)+"<g>"+bead(10,10,2,c)+"</g></svg>";
    const board="<svg xmlns='http://www.w3.org/2000/svg' width='12' height='14' stroke-linejoin='round'>"+two(c,[{d:"M0,7H12",w:[1.3,1]},
      {d:"M3,7Q4.2,3.8 6.6,4.4Q4.6,5.6 3,7Z",w:[.7,.6],leaf:1},{d:"M9,7Q10.2,10.2 11.6,9.6Q10,8.4 9,7Z",w:[.7,.6],leaf:1}])+"</svg>";
    return {frieze:svgUrl(frieze),side:svgUrl(side),ros:svgUrl(ros),board:svgUrl(board)};}
  /* ---------- the grain: drawn once for each dress on a small canvas (in place of Carpe Diem's noise filters, which the browser
     would recompute) ---------- */
  function grain(w,h,vert,seed,col,amax,figures,light){const c=D.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    const n=vert?w:h,len=vert?h:w;for(let i=0;i<n;i++){const a=Math.pow(r(),2.4)*amax;if(a<.003)continue;g.fillStyle="rgba("+col+","+a.toFixed(3)+")";if(vert)g.fillRect(i,0,1,h);else g.fillRect(0,i,w,1);}
    if(light){for(let i=0;i<n;i+=1){const a=Math.pow(r(),6)*light;if(a<.004)continue;g.fillStyle="rgba(255,236,200,"+a.toFixed(3)+")";if(vert)g.fillRect(i,0,1,h);else g.fillRect(0,i,w,1);}}
    g.lineWidth=1;for(let k=0;k<figures;k++){g.strokeStyle="rgba("+col+","+(amax*(.5+r()*.6)).toFixed(3)+")";g.beginPath();const p=r()*n,amp=.8+r()*2.6,f=.006+r()*.02,ph=r()*6;
      for(let t=0;t<=len;t+=3){const o=p+Math.sin(t*f+ph)*amp;if(vert){if(t)g.lineTo(o,t);else g.moveTo(o,t);}else{if(t)g.lineTo(t,o);else g.moveTo(t,o);}}g.stroke();}
    return 'url("'+c.toDataURL("image/png")+'")';}
  function leather(seed,amax){const n=96,c=D.createElement("canvas");c.width=n;c.height=n;const g=c.getContext("2d"),im=g.createImageData(n,n);let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<n*n;i++){const v=r(),j=i*4;if(v<.5){im.data[j]=0;im.data[j+1]=0;im.data[j+2]=0;im.data[j+3]=Math.round(Math.pow(r(),1.6)*amax*255);}else{im.data[j]=255;im.data[j+1]=245;im.data[j+2]=230;im.data[j+3]=Math.round(Math.pow(r(),2.2)*amax*.6*255);}}
    g.putImageData(im,0,0);return 'url("'+c.toDataURL("image/png")+'")';}
  const DRESS={};
  function dress(){const nt=HTML.getAttribute("data-dress")==="night",k=nt?"night":"day";
    if(!DRESS[k]){const o=ornaments(PAL[k]);
      o.v=nt?grain(160,240,true,12,"0,0,0",.2,10,.045):grain(160,240,true,12,"92,58,104",.035,6,0);
      o.h=nt?grain(700,32,false,9,"0,0,0",.24,5,.04):grain(700,32,false,9,"92,58,104",.04,3,0);
      o.l=leather(5,nt?.11:.07);DRESS[k]=o;}
    const o=DRESS[k],st=HTML.style;st.setProperty("--orn-frieze",o.frieze);st.setProperty("--orn-side",o.side);st.setProperty("--orn-ros",o.ros);st.setProperty("--orn-board",o.board);
    st.setProperty("--grain-v",o.v);st.setProperty("--grain-h",o.h);st.setProperty("--grain-l",o.l);}

  /* ---------- the gilt tools on the spines: Clavis's own marks (the rete's star, the laurel, the hours, the well, the rose, the key) ---------- */
  const SV=(vb,inner,fill)=>'<svg viewBox="'+vb+'" width="13" height="13" fill="'+(fill?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:0 auto">'+inner+'</svg>';
  const MOT={
    star:SV("0 0 20 20",'<path d="M10 1.8l1.9 6.3 6.3 1.9-6.3 1.9-1.9 6.3-1.9-6.3-6.3-1.9 6.3-1.9z" fill="currentColor" stroke="none"/>'),
    laurel:SV("0 0 20 20",'<path d="M10 17.5c-4.2-1.3-6.6-4.6-6.4-9.4M10 17.5c4.2-1.3 6.6-4.6 6.4-9.4"/><path d="M4.6 12.6l-2-.4M4.1 9.6l-1.8-1M6.5 15l-1.6.9M15.4 12.6l2-.4M15.9 9.6l1.8-1M13.5 15l1.6.9" stroke-width="1.7"/><circle cx="10" cy="5" r="1.6" fill="currentColor" stroke="none"/>'),
    hours:SV("0 0 20 20",'<circle cx="10" cy="10" r="7.6"/><path d="M10 5.4V10l3 1.8"/><path d="M10 2.4v1.2M17.6 10h-1.2M10 17.6v-1.2M2.4 10h1.2" stroke-width="1.2"/>'),
    fontes:SV("0 0 24 24",'<path d="M5 19h14"/><path d="M8.2 19c0-2.9 1.5-4.9 3.8-6.2 2.3 1.3 3.8 3.3 3.8 6.2"/><path d="M12 12.8V5"/><path d="M9.5 7.5C10.1 6.4 11 5.5 12 5c1 .5 1.9 1.4 2.5 2.5"/>'),
    rose:SV("0 0 20 20",'<circle cx="10" cy="10" r="7.4" stroke-width="1.1"/><path d="M10 2.2l1.5 6.3 6.3 1.5-6.3 1.5-1.5 6.3-1.5-6.3-6.3-1.5 6.3-1.5z" fill="currentColor" stroke="none"/>'),
    quote:SV("0 0 20 20",'<path d="M8.4 5.6L4.6 10l3.8 4.4M15.4 5.6L11.6 10l3.8 4.4" stroke-width="1.8"/>'),
    key:SV("0 0 20 20",'<circle cx="5.6" cy="10" r="3.4"/><path d="M9 10h9M15.4 10v3M18 10v2.2"/>'),
    mark:SV("0 0 20 20",'<path d="M6 3h8v14l-4-3.4L6 17z"/>'),
    plus:SV("0 0 20 20",'<path d="M10 4v12M4 10h12" stroke-width="1.9"/>'),
    dia:SV("0 0 10 10",'<path d="M5 .8L9.2 5 5 9.2.8 5z" fill="currentColor" stroke="none"/>')};
  const CONN=new Set(["of","the","and","a","an","or","to","in","la","le","les","et","du","de","des","un","une","sur","au"]);   /* Carpe Diem's */
  function hash(s,m){let h=0;s=s||"";for(let i=0;i<s.length;i++)h=(h*m+s.charCodeAt(i))>>>0;return h;}
  /* Clavis's leathers in Carpe Diem's manner (src/shelf css): the pale ones carry bronze titles by day */
  const TONES=["lthr-wisteria","lthr-vellum","lthr-plum","lthr-periwinkle","lthr-heather","lthr-lavender","lthr-ink","lthr-dove","lthr-aubergine","lthr-mist","lthr-sand","lthr-navy"];
  const PALE={"lthr-vellum":1,"lthr-lavender":1,"lthr-dove":1,"lthr-mist":1,"lthr-sand":1};
  /* the first preview's tones, named again as leathers */
  const OLD={"t-wis":"lthr-wisteria","t-lav":"lthr-lavender","t-per":"lthr-periwinkle","t-mist":"lthr-mist","t-dove":"lthr-dove","t-hea":"lthr-heather","t-sand":"lthr-sand","t-vel":"lthr-vellum","t-plum":"lthr-plum","t-ink":"lthr-ink","t-aub":"lthr-aubergine"};
  const el=(tag,cls,attrs,kids)=>{const e=D.createElement(tag);if(cls)e.className=cls;if(attrs)for(const k in attrs){if(k==="text")e.textContent=attrs[k];else if(k==="html")e.innerHTML=attrs[k];else e.setAttribute(k,attrs[k]);}
    (kids||[]).forEach(k=>{if(k)e.appendChild(k);});return e;};

  /* ---------- Carpe Diem's own measures and gilt (verbatim, less its own bespoke volumes) ---------- */
  function spineHeight(str){return 186+(hash(str,17)%54);}
  function spineWidth(str){return 47+(hash(str,13)%16);}
  function giltVariant(str) {
    let h = 0; const s = str || "";
    for (let i = 0; i < s.length; i++) { h = (h * 11 + s.charCodeAt(i)) >>> 0; }
    return ["gilt-bright","gilt-antique",""][h % 3];
  }
  function checkSVG(px) {
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="M5 12.5 L10 17.5 L19 6.5"/></svg>';
  }
  function coverStyle(str) {
    let h = 0; const s = str || "";
    for (let i = 0; i < s.length; i++) { h = (h * 19 + s.charCodeAt(i)) >>> 0; }
    return ["cv-double","cv-single","cv-banded"][h % 3];
  }

  function cornerSVG(px) {
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true" style="display:block"><path d="M5 0.7 L9.3 5 L5 9.3 L0.7 5 Z"/></svg>';
  }
  /* Clavis: how tall a cover's words stand. Carpe Diem measures scrollHeight, which equals the cover's own height whenever the
     words fit, so its check always read as "too tall" and shrank every plain cover's title (to 9.2px in one pass, 6px in two). */
  function coverNeed(inner) {
    const cs = getComputedStyle(inner); let h = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    for (const k of inner.children) { const kc = getComputedStyle(k); if (kc.position === "absolute") continue;
      h += k.offsetHeight + parseFloat(kc.marginTop) + parseFloat(kc.marginBottom); }
    return h;
  }
  function fitSpineTitles(container) {
    if (!container) return;
    // Batched fit: read every spine, then write every spine, correcting in lockstep rounds. Same
    // result as the old per-spine loop, but a handful of reflows instead of one per spine per step,
    // which is what made the Library freeze on open. A spine's fit depends only on its own fixed box,
    // never on its neighbours, so reordering the reads and writes cannot change any single result.
    (function () {
      var work = [];
      container.querySelectorAll(".sp-title-stack").forEach(function (stack) {
        var aw = stack.clientWidth, ah = stack.clientHeight;
        if (!aw || !ah) return;
        var fs = parseFloat(getComputedStyle(stack).fontSize) || 9;
        var sw = stack.scrollWidth, sh = stack.scrollHeight;
        if (sw <= aw + 1 && sh <= ah + 1) return;
        var scale = Math.min(aw / (sw || aw), ah / (sh || ah));
        fs = Math.max(2.6, fs * scale * 0.98);
        work.push({ el: stack, aw: aw, ah: ah, fs: fs });
      });
      work.forEach(function (w) { w.el.style.fontSize = w.fs.toFixed(2) + "px"; });
      var active = work;
      for (var r = 0; r < 8 && active.length; r++) {
        active.forEach(function (w) { w.ow = w.el.scrollWidth; w.oh = w.el.scrollHeight; });
        var next = [];
        active.forEach(function (w) { if ((w.ow > w.aw + 1 || w.oh > w.ah + 1) && w.fs > 2.6) { w.fs -= 0.3; next.push(w); } });
        next.forEach(function (w) { w.el.style.fontSize = w.fs.toFixed(2) + "px"; });
        active = next;
      }
    })();
    (function () {
      var work = [];
      container.querySelectorAll(".sp-author2").forEach(function (a) {
        var aw = a.clientWidth;
        if (!aw) return;
        var fs = parseFloat(getComputedStyle(a).fontSize) || 7;
        var sw = a.scrollWidth;
        if (sw <= aw + 1) return;
        fs = Math.max(2.6, fs * (aw / (sw || aw)) * 0.98);
        work.push({ el: a, aw: aw, fs: fs });
      });
      work.forEach(function (w) { w.el.style.fontSize = w.fs.toFixed(2) + "px"; });
      var active = work;
      for (var r = 0; r < 6 && active.length; r++) {
        active.forEach(function (w) { w.ow = w.el.scrollWidth; });
        var next = [];
        active.forEach(function (w) { if (w.ow > w.aw + 1 && w.fs > 2.6) { w.fs -= 0.3; next.push(w); } });
        next.forEach(function (w) { w.el.style.fontSize = w.fs.toFixed(2) + "px"; });
        active = next;
      }
    })();
    (function () {
      var work = [];
      container.querySelectorAll(".book-cover").forEach(function (cov) {
        var inner = cov.querySelector(".cov-inner");
        var title = cov.querySelector(".cov-title");
        if (!inner || !title || !inner.clientHeight) return;
        var fs = parseFloat(getComputedStyle(title).fontSize) || 13;
        var avail = inner.clientHeight - 8, sh = coverNeed(inner);   /* Clavis: the words' own height (see coverNeed) */
        if (sh <= avail) return;
        fs = Math.max(6, fs * (avail / (sh || avail)) * 0.98);
        work.push({ inner: inner, title: title, fs: fs });
      });
      work.forEach(function (w) { w.title.style.fontSize = w.fs.toFixed(1) + "px"; });
      var active = work;
      for (var r = 0; r < 6 && active.length; r++) {
        active.forEach(function (w) { w.sh = coverNeed(w.inner); w.ch = w.inner.clientHeight; });
        var next = [];
        active.forEach(function (w) { if (w.sh > w.ch - 8 && w.fs > 6) { w.fs -= 0.5; next.push(w); } });
        next.forEach(function (w) { w.title.style.fontSize = w.fs.toFixed(1) + "px"; });
        active = next;
      }
    })();
  }
  function fit(container) {
    requestAnimationFrame(() => {
      fitSpineTitles(container);
      setTimeout(() => fitSpineTitles(container), 350);
      if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { if (container.isConnected) fitSpineTitles(container); });
    });
  }

  /* ---------- the volume's card (Carpe Diem's showSpinePreview): over the volume, or under it when there is no room. It is placed by the
     volume's holder, which is not scaled, so it sits true in every browser ---------- */
  function ensureCard(){let p=D.getElementById("lib-preview");if(!p){p=el("div",null,{id:"lib-preview","aria-hidden":"true"});D.body.appendChild(p);}return p;}
  function tip(b,on){const holder=b&&b.closest?b.closest(".bk"):null;
    if(!on||!holder||!holder._o||!holder._o.tip){const p=D.getElementById("lib-preview");if(p){p.classList.remove("show");p.style.display="none";}return;}
    const o=holder._o,t=o.tip,p=ensureCard();p.innerHTML="";
    p.appendChild(el("div","libp-motif",{html:MOT[o.motif||"star"]}));p.appendChild(el("div","libp-title",{text:t.t}));
    if(t.s)p.appendChild(el("div","libp-author",{text:t.s}));if(t.a)p.appendChild(el("div","libp-note",{text:t.a}));
    p.style.display="block";p.classList.remove("below");
    const r=holder.getBoundingClientRect(),pw=p.offsetWidth,ph=p.offsetHeight;
    let left=r.left+r.width/2-pw/2;left=Math.max(8,Math.min(innerWidth-pw-8,left));
    let top=r.top-ph-11-10;if(top<8){top=r.bottom+11;p.classList.add("below");}
    p.style.left=left+"px";p.style.top=top+"px";requestAnimationFrame(()=>p.classList.add("show"));}

  /* ---------- a volume: Carpe Diem's spine (bands, the mark's panel, the title stacked word by word, the line under it, the tail) or its
     cover, in a holder that keeps the keys (the card, the remove key, the tick for Choose, a slip for what waits) ---------- */
  function spine(o,tone){
    const gilt=giltVariant(o.title),k=.8;
    const h=o.h?Math.round(o.h/k):spineHeight(o.title),w=o.w?Math.round(o.w/k):spineWidth(o.title);
    const s=el("div",["book-spine","spd-bands",gilt,tone,PALE[tone]?"pale":"",o.blank?"blank":""].filter(Boolean).join(" "),{role:"button",tabindex:"0","aria-label":o.label||o.title});
    s.style.height=h+"px";s.style.width=w+"px";
    const band=()=>el("div","sp-band");
    s.appendChild(band());
    const top=el("div","sp-panel sp-p-motif",null,[el("div","spine-motif sp-orn-top",null,[el("span","bk-mot",{html:MOT[o.motif||"star"]}),el("span","bk-check",{html:checkSVG(13)})])]);
    s.appendChild(top);s.appendChild(band());
    const stack=el("div","sp-title-stack");
    String(o.spine||o.title).split(/\s+/).filter(Boolean).forEach(wd=>stack.appendChild(el("div","sp-word"+(CONN.has(wd.toLowerCase())?" conn":""),{text:wd})));
    s.appendChild(el("div","sp-panel sp-p-title",null,[stack]));s.appendChild(band());
    if(o.sub){s.appendChild(el("div","sp-panel sp-p-author",null,[el("div","sp-author2",{text:o.sub})]));s.appendChild(band());}
    s.appendChild(el("div","sp-panel sp-p-end",null,[el("div","spine-motif sp-orn-bot",{html:MOT.dia})]));
    return s;}
  function cover(o,tone){
    const cs=o.coverStyle||coverStyle(o.title),gilt=giltVariant(o.title);
    const c=el("div",["book-cover",cs,gilt,tone].join(" "),{role:"button",tabindex:"0","aria-label":o.label||o.title});
    c.appendChild(el("div","cov-frame"));c.appendChild(el("div","cov-frame2"));
    [{top:"6px",left:"6px"},{top:"6px",right:"6px"},{bottom:"6px",left:"6px"},{bottom:"6px",right:"6px"}].forEach(pos=>{const e=el("div","cov-corner",{html:cornerSVG(9)});for(const p in pos)e.style[p]=pos[p];c.appendChild(e);});
    const inner=el("div","cov-inner",null,[el("div","cov-motif-top",{html:MOT[o.motif||"key"]}),el("div","cov-title",{text:o.title}),el("div","cov-rule"),
      o.big!=null?el("div","cov-big",{text:String(o.big)}):null,o.sub?el("div","cov-author",{text:o.sub}):null]);
    c.appendChild(inner);
    return c;}
  function book(o){
    const tone=OLD[o.tone]||o.tone||TONES[hash(o.title,31)%TONES.length];
    const b=el("div","bk"+(o.cover?" cover":"")+(o.cls?" "+o.cls:""));
    const face=o.cover?cover(o,tone):spine(o,tone);face.classList.add("bk-face");if(o.id)face.id=o.id;
    b.appendChild(face);if(o.slip)b.appendChild(el("span","bk-slip",{"aria-hidden":"true"}));
    b._o=o;
    face.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")tip(face,true);});face.addEventListener("pointerleave",()=>tip(face,false));
    face.addEventListener("focus",()=>{if(face.matches(":focus-visible"))tip(face,true);});face.addEventListener("blur",()=>tip(face,false));
    face.addEventListener("click",()=>{tip(face,false);const sh=b.closest(".bc-bay");if(sh&&sh.classList.contains("choosing")&&o.pick){o.pick(b);return;}if(o.go)o.go(b);});
    face.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();face.click();}});
    if(o.remove){const x=el("button","bk-x",{type:"button","aria-label":o.removeLabel||T("Remove","Retirer","Retire"),title:o.removeLabel||T("Remove","Retirer","Retire"),text:"\u00d7"});
      x.addEventListener("click",e=>{e.stopPropagation();tip(face,false);o.remove(b);});b.appendChild(x);}
    if(o.pick)face.setAttribute("aria-pressed","false");
    return b;}
  /* Choose: a chosen volume comes forward and its mark becomes Carpe Diem's gilt tick */
  function picked(b,on){if(!b)return;b.classList.toggle("picked",!!on);const f=b.querySelector(".bk-face");if(f&&b._o&&b._o.pick)f.setAttribute("aria-pressed",on?"true":"false");}
  /* ---------- the case ---------- */
  function build(root,shelves){root.innerHTML="";dress();
    root.appendChild(el("div","bc-frieze",{"aria-hidden":"true"}));
    ["tl","tr","bl","br"].forEach(k=>root.appendChild(el("span","bc-ros "+k,{"aria-hidden":"true"})));
    const bays=el("div","bc-bays");root.appendChild(bays);
    shelves.forEach((s,i)=>{if(i)bays.appendChild(el("span","bc-side",{"aria-hidden":"true"}));
      const bay=el("section","bc-bay",{"data-card":s.id,"aria-label":s.label});if(s.domId)bay.id=s.domId;
      const lab=el("div","bc-lab",null,[el("h2","bc-label",null,[el("span","ix",{text:s.numeral+" ·"}),D.createTextNode(" "+s.label)])]);
      if(s.tools)lab.appendChild(s.tools);bay.appendChild(lab);
      const row=el("div","bc-books");bay.appendChild(row);
      if(s.books.length)s.books.forEach(o=>row.appendChild(book(o)));else row.appendChild(el("p","bc-empty",{text:s.empty||""}));
      bay.appendChild(el("div","bc-board",{"aria-hidden":"true"}));bays.appendChild(bay);
      /* a shelf longer than its bay scrolls with the wheel too, its bar hidden */
      row.addEventListener("wheel",e=>{if(row.scrollWidth<=row.clientWidth+2||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;row.scrollLeft+=e.deltaY;e.preventDefault();},{passive:false});});
    root.appendChild(el("div","bc-plinth",{"aria-hidden":"true"}));
    const lamp=el("div","bc-lamp",{"aria-hidden":"true"});root.appendChild(lamp);
    S.el=root;S.lamp=lamp;S.rows=[...root.querySelectorAll(".bc-books")].map(r=>({el:r,x:50,tx:50}));
    fit(root);
    return root;}

  /* ---------- live: the case leans a little toward the pointer, the eye moves with it over each shelf, and by night a candle's light
     goes where it goes. Drawn only by the page's one scene loop (at most 30 frames a second, still when untouched). ---------- */
  const S={el:null,lamp:null,rows:[],over:false,cur:{rx:0,ry:0,lx:0,ly:0,lo:0},tgt:{rx:0,ry:0,lx:0,ly:0,lo:0}};
  function move(e,still){if(!S.el||e.pointerType==="touch")return;const r=S.el.getBoundingClientRect();if(!r.width)return;
    const inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;S.over=inside;
    if(!inside){leave();return;}
    const nx=(e.clientX-(r.left+r.width/2))/(r.width/2),ny=(e.clientY-(r.top+r.height/2))/(r.height/2);
    /* the case itself stays square: a lean would blur the volumes' small gilt titles while it moved; the volumes rise instead */
    S.tgt.lx=e.clientX-r.left;S.tgt.ly=e.clientY-r.top;S.tgt.lo=1;
    S.rows.forEach(w=>{const b=w.el.getBoundingClientRect();if(!b.width)return;const px=(e.clientX-b.left)/b.width;w.tx=still?50:Math.max(18,Math.min(82,50+(px-.5)*40));});}
  function leave(){S.over=false;S.tgt.rx=S.tgt.ry=0;S.tgt.lo=0;S.rows.forEach(w=>w.tx=50);}
  function frame(t,dt){if(!S.el)return;const k=dt?1-Math.exp(-dt*8):1,c=S.cur,g=S.tgt;for(const p in c)c[p]+=(g[p]-c[p])*k;
    if(!S.over&&Math.abs(g.lx-c.lx)>200){c.lx=g.lx;c.ly=g.ly;}
    S.el.style.transform=(Math.abs(c.rx)<.002&&Math.abs(c.ry)<.002)?"":"perspective(2400px) rotateX("+c.rx.toFixed(3)+"deg) rotateY("+c.ry.toFixed(3)+"deg)";
    if(S.lamp){S.lamp.style.transform="translate("+c.lx.toFixed(1)+"px,"+c.ly.toFixed(1)+"px)";S.lamp.style.opacity=c.lo.toFixed(3);}
    S.rows.forEach(w=>{w.x+=(w.tx-w.x)*k;w.el.style.setProperty("--ex",w.x.toFixed(2)+"%");});}
  function idle(){const c=S.cur,g=S.tgt;return !S.over&&Math.abs(c.rx-g.rx)<.003&&Math.abs(c.ry-g.ry)<.003&&c.lo<.01&&S.rows.every(w=>Math.abs(w.x-w.tx)<.05);}
  return {build,book,picked,fit,dress,tip,MOT,TONES,hash,el,scene:{name:"shelf",get el(){return S.el;},frame,move,leave,idle,over:()=>S.over}};
})();
})();
