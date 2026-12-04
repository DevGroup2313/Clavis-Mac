/* CLAVIS · THE ROOMS, PART TWO: reading here, a scholarly work on its own page, an author, the library, the history,
   citing, and Display. Display is laid out as Ingenium's Settings are, in rooms with one plain line saying what each
   holds, a box that finds any setting by its words, a key to show them all at once, and a tip under every choice. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,$=LV.$,UI=LV.ui;

/* ---------- reading here ---------- */
UI.reader=function(m,p,g){var v=h("div.view"),r=h("div.reader");v.appendChild(r);m.appendChild(v);
  var top=h("div.top"),art=h("article",{tabindex:"-1"},h("p.muted",{text:T("Opening…","Ouverture…")}));
  r.appendChild(top);r.appendChild(art);r.appendChild(h("div.ruler",{"aria-hidden":"true",id:"ruler"}));
  var id=p.id||(p.wiki?"w:"+(p.lang||LV.wikiLang())+":"+p.wiki:"");
  function show(it,fresh){if(UI.stale(g))return;document.title=it.title+" · Clavis";LV.clear(art);LV.clear(top);
    var kept=LV.lib.has(it.id);
    var acts=h("div",{style:{display:"flex",gap:".4rem","flex-wrap":"wrap"}});top.appendChild(acts);
    if(it.wiki){var kk=UI.key(kept?T("✓ Kept to read offline","✓ Gardé pour lire hors ligne"):T("Keep to read offline","Garder pour lire hors ligne"),function(){
        if(LV.lib.has(it.id)){LV.lib.remove(it.id).then(function(){kk.textContent=T("Keep to read offline","Garder pour lire hors ligne");LV.toast(T("Taken out of your library.","Retiré de votre bibliothèque."));});return;}
        kk.disabled=true;LV.lib.keepArticle(it.wiki.title,it.wiki.lang,"").then(function(){kk.disabled=false;kk.textContent=T("✓ Kept to read offline","✓ Gardé pour lire hors ligne");},function(e){kk.disabled=false;LV.toast(String(e.message||e));});},"small gold");acts.appendChild(kk);}
    if(it.url)acts.appendChild(UI.link(it.src==="wikipedia"?"Wikipedia ↗":T("Original ↗","Original ↗"),it.url,"small"));
    acts.appendChild(UI.key(T("Cite","Citer"),function(){UI.cite([{kind:"web",title:it.title,url:it.url||"",src:it.src,authors:[{name:it.src==="wikipedia"?"Wikipedia contributors":""}].filter(function(a){return a.name;}),venue:it.src==="wikipedia"?"Wikipedia":""}]);},"small"));
    if(LV.lib.has(it.id))acts.appendChild(UI.key(T("Note","Note"),function(){UI.noteFor(it.id);},"small"));
    art.appendChild(h("h1",{text:it.title}));
    art.appendChild(h("div.lv-src",null,[it.src==="wikipedia"?T("From Wikipedia, the free encyclopaedia","De Wikipédia, l’encyclopédie libre"):it.file?T("Your file: ","Votre fichier : ")+it.file.name:LV.host(it.url||""),
      kept?" · "+T("kept ","gardé ")+UI.ago(it.at):fresh?" · "+T("read live","lu en direct"):"",it.vet&&it.vet.label?" · "+it.vet.label:""]));
    if(it.sections&&it.sections.length>3)art.appendChild(h("nav.toc",{"aria-label":T("Contents","Sommaire")},[h("div.eyebrow",{text:T("Contents","Sommaire")})].concat(it.sections.map(function(s){return h("a",{href:"#"+s.a,"data-anchor":s.a,text:s.t});}))));
    var body=h("div.body");art.appendChild(body);
    if(it.html)body.innerHTML=it.html;  /* rebuilt from plain tags by LV.web.clean before it was kept */
    else if(it.plain||it.text){String(it.plain||it.text).split(/\n{2,}/).slice(0,4000).forEach(function(par){if(par.trim())body.appendChild(h("p",{text:par.trim()}));});}
    else{body.appendChild(h("p",{text:it.snippet||""}));if(it.url)body.appendChild(h("p",null,UI.link(T("Open the page ↗","Ouvrir la page ↗"),it.url,"small primary")));}
    if(it.note)art.insertBefore(h("div.answer",null,[h("div.q",{text:T("Your note","Votre note")}),h("p",{style:{margin:".3rem 0 0","white-space":"pre-wrap"},text:it.note})]),body);
    art.focus({preventScroll:true});window.scrollTo(0,0);}
  /* the footnotes and the contents move within the page; a link to another article opens it here */
  art.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(!a)return;var hr=a.getAttribute("href")||"",anc=a.getAttribute("data-anchor")||(/^#w-/.test(hr)?hr.slice(1):"");
    if(anc){e.preventDefault();var t=document.getElementById(anc)||document.getElementById("w-"+anc);if(t)t.scrollIntoView({behavior:LV.still()?"auto":"smooth",block:"start"});}});
  var kept=id&&LV.lib.get(id);
  if(kept)show(kept,false);
  else if(p.wiki){if(!LV.online()){LV.clear(art);art.appendChild(h("div.empty",null,[h("p.big",{text:T("Not kept on this device.","Pas gardé sur cet appareil.")}),h("p",{text:T("With a connection it opens here; press Keep and it will open with none.","Avec une connexion, il s’ouvre ici ; appuyez sur Garder et il s’ouvrira sans.")})]));return;}
    LV.web.article(p.wiki,p.lang).then(function(a){var it={id:"w:"+a.lang+":"+a.wtitle,title:a.title,url:a.url,src:"wikipedia",html:a.html,sections:a.sections,wiki:{lang:a.lang,title:a.wtitle},vet:{trust:"low",label:T("Encyclopaedia (background, not evidence)","Encyclopédie (contexte, pas une preuve)")}};
      LV.hist.add({kind:"open",title:a.title,url:a.url});show(LV.lib.get(it.id)||it,true);},function(e){if(UI.stale(g))return;LV.clear(art);art.appendChild(UI.oops(e));});}
  else{LV.clear(art);art.appendChild(UI.oops(new Error(T("This is not in your library any more.","Ceci n’est plus dans votre bibliothèque."))));}
  /* the reading ruler: a band that follows the line you are on */
  var ruler=$("ruler");if(ruler&&LV.S.ruler){var mv=function(e){ruler.style.top=(e.clientY-ruler.offsetHeight/2)+"px";};art.addEventListener("pointermove",mv);ruler.style.top="40vh";}};

/* ---------- one scholarly work ---------- */
UI.paper=function(m,p,g){var v=h("div.view"),d=h("div.detail");v.appendChild(d);m.appendChild(v);var id=p.id||"";
  d.appendChild(h("div",{style:{"margin-bottom":"1rem"}},UI.key(T("‹ Back to the results","‹ Retour aux résultats"),function(){history.length>1?history.back():LV.go("home");},"small")));
  var holder=h("div");d.appendChild(holder);
  var known=UI.papers.get(id)||(function(){var hit=null;LV.lib.items.forEach(function(it){if(it.paper&&UI.paperId(it.paper)===id)hit=it.paper;});return hit;})();
  if(known)draw(known,false);else holder.appendChild(h("p.muted",{text:T("Opening…","Ouverture…")}));
  if(LV.online())LV.scholar.work(id).then(function(full){if(UI.stale(g))return;if(known){LV.scholar.absorb(full,known);["cites","oa","doaj"].forEach(function(k){if(known[k]&&!full[k])full[k]=known[k];});LV.scholar.vet(full);}
    full.id=known&&known.id||("p:"+LV.scholar.keyOf(full));UI.papers.set(id,full);draw(full,true);},function(e){if(UI.stale(g))return;if(!known){LV.clear(holder);holder.appendChild(UI.oops(e));}});
  else if(!known){LV.clear(holder);holder.appendChild(UI.oops(new Error(T("Not kept on this device, and there is no connection.","Pas gardé sur cet appareil, et pas de connexion."))));}
  function draw(x,full){LV.clear(holder);document.title=x.title+" · Clavis";var kept=LV.lib.has(x.id);
    var authors=h("p.authors",{style:{"font-size":".95rem"}});(x.authors||[]).slice(0,30).forEach(function(a,i){if(i)authors.appendChild(document.createTextNode(", "));
      authors.appendChild(a.oa?h("button",{type:"button",title:a.inst||"",on:{click:function(){LV.go("author",{id:a.oa});}}},a.name):document.createTextNode(a.name));});
    if((x.authors||[]).length>30)authors.appendChild(document.createTextNode(T(" and others"," et d’autres")));
    var where=[x.venue?h("i",{text:x.venue}):null,x.volume?" "+x.volume+(x.issue?"("+x.issue+")":""):null,x.pages?", "+x.pages:null,x.year?" · "+x.year:null,x.publisher&&x.publisher!==x.venue?" · "+x.publisher:null].filter(Boolean);
    var links=h("div",{style:{display:"flex",gap:".45rem","flex-wrap":"wrap",margin:".9rem 0 .2rem"}},[
      x.pdf?UI.link(T("PDF (free to read)","PDF (libre accès)"),x.pdf,"small primary"):x.oaUrl?UI.link(T("Read it free","Lire gratuitement"),x.oaUrl,"small primary"):null,
      x.doi?UI.link("DOI ↗",UI.doiUrl(x.doi),"small"):x.url?UI.link(T("Open ↗","Ouvrir ↗"),x.url,"small"):null,
      UI.libKey(x,"small"),
      x.pmid?UI.link("PubMed ↗","https://pubmed.ncbi.nlm.nih.gov/"+x.pmid+"/","small"):null,x.pmcid?UI.link("Europe PMC ↗","https://europepmc.org/article/PMC/"+x.pmcid,"small"):null,
      UI.key(kept?T("✓ Kept","✓ Gardé"):T("Keep","Garder"),function(){if(LV.lib.has(x.id)){LV.lib.remove(x.id).then(function(){draw(x,full);});}else LV.lib.keep(x,"").then(function(){LV.toast(T("Kept in your library, with its citation.","Gardé dans votre bibliothèque, avec sa citation."));draw(x,full);});},"small gold"),
      kept?UI.key(T("Note","Note"),function(){UI.noteFor(x.id);},"small"):null]);
    holder.appendChild(h("div.card",null,[h("div.eyebrow",{text:LV.scholar.typeName(x.type)}),h("h1",{text:x.title}),authors,h("p.small.muted",{style:{margin:".2rem 0 .6rem"}},where),
      h("div.checks",null,[UI.badge(x.vet.trust,x.vet.label)].concat(x.vet.checks.slice(1).map(function(c){return h("span.badge.plain",{text:c});}))),links]));
    holder.appendChild(h("div.card",null,[h("h2.h2",{text:T("Abstract","Résumé")}),x.abstract?h("p.abs",{text:x.abstract}):h("p.muted",{text:T("No abstract in the open records. The publisher’s page may have one.","Pas de résumé dans les notices ouvertes. La page de l’éditeur en a peut-être un.")}),
      x.topics&&x.topics.length?h("p.small.muted",{text:T("Topics: ","Thèmes : ")+x.topics.join(" · ")}):null]));
    var citeCard=h("div.card");holder.appendChild(citeCard);UI.citeInto(citeCard,[x]);
    if(x.versions&&x.versions.length>1)holder.appendChild(h("div.card",null,[h("h2.h2",{text:T("Where it can be read","Où le lire")}),h("div.list",null,x.versions.map(function(vv){
      return h("div.item",null,[h("div.ico",{text:vv.oa?"🔓":"🔒"}),h("div.body",null,[h("div.t",null,h("a",{href:LV.safeUrl(vv.url),target:"_blank",rel:"noopener noreferrer",text:vv.name||LV.host(vv.url)})),
        h("div.s",{text:[vv.oa?T("free to read","libre accès"):T("may need a subscription","peut demander un abonnement"),vv.version==="publishedVersion"?T("published version","version publiée"):vv.version==="acceptedVersion"?T("accepted manuscript","manuscrit accepté"):vv.version==="submittedVersion"?T("submitted (preprint)","soumis (prépublication)"):""].filter(Boolean).join(" · ")})])]);}))]));
    /* who cites it, what it cites, what is like it */
    if(x.oaid||x.doi){var rooms=h("div.card"),tabs=h("div.tabs",{role:"tablist"}),out=h("div");rooms.appendChild(h("h2.h2",{text:T("Around this work","Autour de ce travail")}));rooms.appendChild(tabs);rooms.appendChild(out);holder.appendChild(rooms);
      var which=[["cited",T("Cited by","Cité par")+(x.cites?" ("+LV.num(x.cites)+")":"")],["refs",T("What it cites","Ce qu’il cite")+(x.refsCount?" ("+LV.num(x.refsCount)+")":"")],["related",T("Related","Apparentés")]].filter(function(w){return x.oaid||w[0]==="cited";});
      var cur=p.v&&which.some(function(w){return w[0]===p.v;})?p.v:which[0][0],pg=1;
      function load(){LV.clear(out);out.appendChild(h("p.muted",{text:T("Asking…","Je demande…")}));
        var pr=!x.oaid?LV.scholar.citedByS2(x.doi,pg):cur==="cited"?LV.scholar.citedBy(x.oaid,pg):cur==="refs"?LV.scholar.refs(x.oaid,pg):LV.scholar.related(x.oaid,pg);
        pr.then(function(r){if(UI.stale(g))return;LV.clear(out);if(!r.items.length){out.appendChild(h("p.muted",{text:T("None in the open records.","Aucun dans les notices ouvertes.")}));return;}
          r.items.forEach(function(y){out.appendChild(UI.paperCard(y,""));});
          out.appendChild(h("nav.pager",null,[UI.key(T("‹ Previous","‹ Précédente"),function(){pg--;load();},"small",{disabled:pg<=1}),h("span",{text:T("Page ","Page ")+pg}),UI.key(T("Next ›","Suivante ›"),function(){pg++;load();},"small",{disabled:r.items.length<10||(r.total!=null&&pg*10>=r.total)})]));},
          function(e){if(UI.stale(g))return;LV.clear(out);out.appendChild(h("p.muted",{text:T("The records did not answer: ","Les notices n’ont pas répondu : ")+(e.message||e)}));});}
      which.forEach(function(w){tabs.appendChild(h("button.tab",{type:"button",role:"tab","aria-selected":w[0]===cur?"true":"false",on:{click:function(){cur=w[0];pg=1;LV.qsa(".tab",tabs).forEach(function(t){t.setAttribute("aria-selected",t===this?"true":"false");},this);load();}}},w[1]));});
      if(LV.online())load();else out.appendChild(h("p.muted",{text:T("With a connection, the works around this one appear here.","Avec une connexion, les travaux autour de celui-ci apparaissent ici.")}));}}};

/* ---------- an author ---------- */
UI.author=function(m,p,g){var v=h("div.view"),d=h("div.detail");v.appendChild(d);m.appendChild(v);
  d.appendChild(h("div",{style:{"margin-bottom":"1rem"}},UI.key(T("‹ Back","‹ Retour"),function(){history.back();},"small")));var holder=h("div",null,h("p.muted",{text:T("Opening…","Ouverture…")}));d.appendChild(holder);
  LV.scholar.author(p.id).then(function(a){if(UI.stale(g))return;LV.clear(holder);document.title=a.name+" · Clavis";var max=Math.max.apply(null,a.years.map(function(y){return y.works_count||0;}).concat([1]));
    holder.appendChild(h("div.card",null,[h("div.eyebrow",{text:T("Author","Auteur")}),h("h1",{text:a.name}),a.inst.length?h("p.authors",{text:a.inst.join(" · ")}):null,
      h("div.grid3",{style:{margin:".9rem 0"}},[[LV.num(a.works),T("works","travaux")],[LV.num(a.cites),T("citations","citations")],[a.h!=null?a.h:"–",T("h-index (h of their works are each cited at least h times)","indice h (h de ses travaux sont chacun cités au moins h fois)")]].map(function(s){return h("div",null,[h("div.stat",{text:String(s[0])}),h("div.small.muted",{text:s[1]})]);})),
      a.years.length?h("div",{role:"img","aria-label":T("Works a year: ","Travaux par an : ")+a.years.map(function(y){return y.year+": "+y.works_count;}).join(", "),style:{display:"flex","align-items":"flex-end",gap:"4px",height:"70px",margin:".4rem 0"}},
        a.years.map(function(y){return h("div",{title:y.year+": "+y.works_count,style:{flex:"1",height:Math.max(3,Math.round((y.works_count||0)/max*66))+"px",background:"var(--accent)",opacity:".75","border-radius":"4px 4px 0 0"}});})):null,
      a.years.length?h("div",{style:{display:"flex","justify-content":"space-between"},class:"small muted"},[h("span",{text:String(a.years[0].year)}),h("span",{text:String(a.years[a.years.length-1].year)})]):null,
      a.topics.length?h("p.small.muted",{text:T("Topics: ","Thèmes : ")+a.topics.join(" · ")}):null,
      h("div",{style:{display:"flex",gap:".4rem","flex-wrap":"wrap"}},[a.orcid?UI.link("ORCID ↗",a.orcid,"small"):null,UI.link("OpenAlex ↗","https://openalex.org/"+a.id,"small ghost")])]));
    var list=h("div.card"),sort=p.s==="new"?"new":"cited",pg=1,out=h("div");holder.appendChild(list);
    list.appendChild(h("div",{style:{display:"flex","justify-content":"space-between","align-items":"center","flex-wrap":"wrap",gap:".5rem"}},[h("h2.h2",{text:T("Their works","Ses travaux")}),
      UI.seg([["cited",T("Most cited","Les plus cités")],["new",T("Newest","Les plus récents")]],sort,function(v){sort=v;pg=1;load();})]));list.appendChild(out);
    function load(){LV.clear(out);out.appendChild(h("p.muted",{text:T("Asking…","Je demande…")}));LV.scholar.byAuthor(a.id,pg,sort).then(function(r){if(UI.stale(g))return;LV.clear(out);r.items.forEach(function(y){out.appendChild(UI.paperCard(y,""));});
      out.appendChild(h("nav.pager",null,[UI.key(T("‹ Previous","‹ Précédente"),function(){pg--;load();},"small",{disabled:pg<=1}),h("span",{text:T("Page ","Page ")+pg}),UI.key(T("Next ›","Suivante ›"),function(){pg++;load();},"small",{disabled:r.items.length<10})]));},
      function(e){LV.clear(out);out.appendChild(h("p.muted",{text:String(e.message||e)}));});}
    load();},function(e){if(UI.stale(g))return;LV.clear(holder);holder.appendChild(UI.oops(e));});};

/* ---------- citing ---------- */
UI.citeStyle=function(){try{return localStorage.getItem("clavis_style")||"apa";}catch(e){return "apa";}};
UI.citeInto=function(box,works){LV.clear(box);var style=UI.citeStyle(),out=h("div.citebox",{"aria-live":"polite"},h("span.muted",{text:T("Shaping the citation…","Mise en forme de la citation…")})),inText=h("p.small.muted");
  var sel=h("select.field",{style:{width:"auto"},"aria-label":T("Citation style","Style de citation"),on:{change:function(){try{localStorage.setItem("clavis_style",sel.value);}catch(e){}style=sel.value;run();}}},
    LV.scholar.STYLES.map(function(s){return h("option",{value:s[0],selected:s[0]===style,text:s[1]});}));
  var text="";function run(){LV.scholar.format(works,style).then(function(r){LV.clear(out);out.innerHTML=r.entries.join("");text=out.innerText.trim();
      inText.textContent=r.cite?(r.note?T("Note: ","Note : "):T("In the text: ","Dans le texte : "))+new DOMParser().parseFromString(r.cite,"text/html").body.textContent:"";},
    function(e){LV.clear(out);out.appendChild(h("span.muted",{text:String(e.message||e)}));});}
  box.appendChild(h("div",{style:{display:"flex","justify-content":"space-between","align-items":"center",gap:".6rem","flex-wrap":"wrap"}},[h("h2.h2",{style:{margin:0},text:works.length>1?T("Citations","Citations"):T("Cite it","Le citer")}),sel]));
  box.appendChild(out);box.appendChild(inText);
  box.appendChild(h("div",{style:{display:"flex",gap:".4rem","flex-wrap":"wrap"}},[UI.key(T("Copy","Copier"),function(){LV.copy(text);},"small primary"),
    UI.key("BibTeX",function(){LV.download("clavis.bib",LV.scholar.bibtex(works),"application/x-bibtex");},"small"),UI.key("RIS",function(){LV.download("clavis.ris",LV.scholar.ris(works),"application/x-research-info-systems");},"small"),
    UI.key("CSL-JSON",function(){LV.download("clavis.json",LV.scholar.cslJSON(works),"application/json");},"small"),
    UI.key(T("⛲ Add to Fontes","⛲ Ajouter à Fontes","⛲ Mete nan Fontes"),function(){LV.fontes&&LV.fontes.add(works);},"small gold",{id:"cite-fontes"}),
    UI.key(T("Open Fontes","Ouvrir Fontes","Louvri Fontes"),function(){UI.closeSheet();LV.fontes&&LV.fontes.open();},"small ghost")]));
  box.appendChild(h("p.tip",{text:T("The same styles as Inkwell, made by the same engine. Add to Fontes puts it in Clavis’s well of sources; BibTeX and RIS open in Inkwell and in any reference manager.","Les mêmes styles qu’Inkwell, produits par le même moteur. Ajouter à Fontes la met dans le puits des sources de Clavis ; BibTeX et RIS s’ouvrent dans Inkwell et dans tout gestionnaire de références.","Menm estil ak Inkwell, fèt ak menm motè a. Mete nan Fontes mete l nan pi sous Clavis la; BibTeX ak RIS louvri nan Inkwell ak nan nenpòt jesyonè referans.")}));
  run();};
UI.cite=function(works){var box=h("div");UI.sheet({title:T("Cite","Citer"),center:true,body:box});UI.citeInto(box,works);};

/* ---------- a note on something kept ---------- */
UI.noteFor=function(id){var it=LV.lib.get(id);if(!it)return;var ta=h("textarea.field",{"aria-label":T("Your note","Votre note")});ta.value=it.note||"";
  var shelf=h("input.field",{list:"lv-shelves",value:it.shelf||"",placeholder:T("A shelf, for example: Thesis chapter 2","Une étagère, par exemple : Thèse chapitre 2"),"aria-label":T("Shelf","Étagère")});
  var dl=h("datalist#lv-shelves",null,LV.lib.shelves().map(function(s){return h("option",{value:s.name});}));
  var s=UI.sheet({title:T("Note and shelf","Note et étagère"),center:true,focus:"textarea",body:[h("p.small.muted",{text:it.title}),ta,h("div",{style:{height:".7rem"}}),shelf,dl,
    h("p.tip",{text:T("Notes and shelves are searched too, with or without a connection.","Les notes et les étagères sont cherchées aussi, avec ou sans connexion.")})],
    foot:[UI.key(T("Save","Enregistrer"),function(){LV.lib.update(id,{note:ta.value.trim(),shelf:shelf.value.trim()}).then(function(){s.close();LV.toast(T("Saved.","Enregistré."));UI.render();});},"primary")]});};

/* ---------- the library ---------- */
UI.library=function(m,p,g){var v=h("div.view");m.appendChild(v);var room=p.room||"all";document.title=T("Your library","Votre bibliothèque")+" · Clavis";
  v.appendChild(h("div.eyebrow",{text:T("Kept on this device","Gardé sur cet appareil")}));v.appendChild(h("h1.h1",{text:T("Your library","Votre bibliothèque")}));
  v.appendChild(h("p.lede",{text:T("Everything here can be read and searched with no connection. It stays on this device unless you export it.","Tout ce qui est ici se lit et se cherche sans connexion. Cela reste sur cet appareil sauf si vous l’exportez.")}));
  var items=LV.lib.items,count=function(f){return items.filter(f).length;};
  var ROOMS=[["all",T("Everything","Tout"),function(){return true;},T("All you keep, newest first.","Tout ce que vous gardez, le plus récent d’abord.")],
    ["pages",T("Articles to read","Articles à lire"),function(i){return i.kind==="page";},T("Whole articles, kept to read here with no connection.","Des articles entiers, gardés pour les lire ici sans connexion.")],
    ["papers",T("Papers","Travaux savants"),function(i){return i.kind==="paper";},T("Scholarly works with their citations. Export them all for Fontes or Inkwell.","Des travaux savants avec leurs citations. Exportez-les tous pour Fontes ou Inkwell.")],
    ["books",T("Books","Livres"),function(i){return i.kind==="book";},T("Books from library catalogues.","Des livres de catalogues de bibliothèques.")],
    ["files",T("Your files","Vos fichiers"),function(i){return i.kind==="file";},T("Your own documents, read into the index: text, Markdown, web pages and PDF.","Vos propres documents, lus dans l’index : texte, Markdown, pages web et PDF.")],
    ["links",T("Links and pictures","Liens et images"),function(i){return i.kind==="link"||i.kind==="image";},T("Pages on other sites: their titles and words are kept, and the link to the page.","Des pages d’autres sites : leurs titres et leurs mots sont gardés, avec le lien.")],
    ["later",T("For later","Pour plus tard"),null,T("Searches and pages put aside, from a result or from your thoughts.","Des recherches et des pages mises de côté, depuis un résultat ou vos pensées.")]];
  var shelves=LV.lib.shelves();shelves.forEach(function(s){ROOMS.push(["shelf:"+s.name,"🏷 "+s.name,function(i){return i.shelf===s.name;},T("Your shelf “","Votre étagère « ")+s.name+T("”."," ».")]);});
  var cur=ROOMS.filter(function(r){return r[0]===room;})[0]||ROOMS[0];
  var tabs=h("div.rooms",{role:"tablist"},ROOMS.map(function(r){var n=r[2]?count(r[2]):LV.later.list.length;return h("button.key.small",{type:"button",role:"tab","aria-selected":r[0]===cur[0]?"true":"false",on:{click:function(){LV.go("library",{room:r[0]},true);}}},r[1]+" · "+n);}));
  LV.qsa(".key",tabs).forEach(function(k){if(k.getAttribute("aria-selected")==="true")k.setAttribute("aria-pressed","true");});tabs.classList.add("seg");
  v.appendChild(tabs);v.appendChild(h("p.roomline",{text:cur[3]}));
  /* adding: files, a topic taken offline */
  var fileIn=h("input",{type:"file",multiple:true,accept:".txt,.md,.markdown,.html,.htm,.pdf,.bib,.ris,.json,text/plain,text/html,application/pdf",hidden:true,on:{change:function(){add(fileIn.files);fileIn.value="";}}});
  var drop=h("div.drop",{tabindex:"0",role:"button","aria-label":T("Add files to your library","Ajouter des fichiers à votre bibliothèque"),on:{click:function(){fileIn.click();},keydown:function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fileIn.click();}},
    dragover:function(e){e.preventDefault();drop.classList.add("over");},dragleave:function(){drop.classList.remove("over");},drop:function(e){e.preventDefault();drop.classList.remove("over");add(e.dataTransfer.files);}}},
    [h("strong",{text:T("Drop files here, or press to choose","Déposez des fichiers ici, ou appuyez pour choisir")}),h("div.small.muted",{text:T("Text, Markdown, web pages and PDF are read into the index. BibTeX and RIS become papers.","Texte, Markdown, pages web et PDF sont lus dans l’index. BibTeX et RIS deviennent des travaux.")})]);
  function add(fl){if(!fl||!fl.length)return;LV.toast(T("Reading ","Lecture de ")+LV.plural(fl.length,"file","files","fichier","fichiers")+"…");
    LV.lib.importFiles(fl,cur[0].indexOf("shelf:")===0?cur[0].slice(6):"").then(function(r){LV.toast(LV.plural(r.done,"file","files","fichier","fichiers")+T(" added."," ajoutés.")+(r.errs.length?" "+r.errs.join("; "):""),6000);UI.render();});}
  var tools=h("div.grid2",{style:{margin:"0 0 1.2rem"}},[h("div",null,[drop,fileIn]),
    h("div.card",null,[h("div.eyebrow",{text:T("Take a topic offline","Emporter un sujet hors ligne")}),h("p.small.muted",{style:{margin:".35rem 0 .6rem"},text:T("Keeps the first articles Wikipedia has on a subject, whole, so you can read and search them with no connection.","Garde les premiers articles de Wikipédia sur un sujet, entiers, pour les lire et les chercher sans connexion.")}),
      UI.key(T("Choose a topic…","Choisir un sujet…"),function(){UI.takeOffline();},"small gold")])]);
  v.appendChild(tools);
  /* finding within */
  var find=h("input.findset",{type:"search",placeholder:T("Find in your library…","Chercher dans votre bibliothèque…"),"aria-label":T("Find in your library","Chercher dans votre bibliothèque"),value:p.f||""});v.appendChild(find);
  var list=h("div.list");v.appendChild(list);
  find.addEventListener("input",LV.debounce(function(){draw();},200));
  /* build 128: the Public sample carries no export or import of a whole library (LV.edAllows, src/edition_app.js), as Carpe Diem's hides its backup */
  var whole=!LV.edAllows||LV.edAllows("backup");
  var bulk=h("div",{style:{display:"flex",gap:".4rem","flex-wrap":"wrap",margin:"1.2rem 0"}},[whole?UI.key(T("Export the library","Exporter la bibliothèque"),function(){LV.download("clavis-library-"+new Date().toISOString().slice(0,10)+".json",LV.lib.exportJSON(),"application/json");try{localStorage.setItem("clavis_lastExport",String(Date.now()));}catch(x){}},"small"):null,
    count(function(i){return i.kind==="paper";})?UI.key(T("Cite every paper","Citer tous les travaux"),function(){UI.cite(items.filter(function(i){return i.kind==="paper";}).map(function(i){return i.paper;}));},"small"):null,
    whole?UI.key(T("Import a library file","Importer un fichier de bibliothèque"),function(){fileIn.click();},"small ghost"):null]);
  function draw(){LV.clear(list);var f=find.value.trim();
    if(cur[0]==="later"){if(!LV.later.list.length)list.appendChild(h("div.empty",null,h("p",{text:T("Nothing put aside. Press Later on a result, or send a thought to “Search it later”.","Rien de côté. Appuyez sur Plus tard sur un résultat, ou envoyez une pensée vers « À chercher plus tard ».")})));
      LV.later.list.forEach(function(l){list.appendChild(h("div.item",null,[h("div.ico",{text:l.url?"🔖":"🔎"}),h("div.body",null,[h("div.t",null,l.url?h("a",{href:l.url,target:"_blank",rel:"noopener noreferrer",text:l.title||l.url}):h("span",{text:l.q})),h("div.s",{text:UI.ago(l.at)}),
        h("div.acts",null,[l.q&&!l.url?UI.key(T("Search it now","Le chercher maintenant"),function(){LV.later.remove(l.id);UI.submit(l.q);},"tiny primary"):null,UI.key(T("Done","Fait"),function(){LV.later.remove(l.id).then(draw);},"tiny")])])]));});return;}
    var pick=function(arr){return arr.filter(function(i){return cur[2](i);});};
    var pr=f?LV.index.search(f,{only:"lib"}).then(function(hs){return pick(hs.map(function(x){return x.item;}));}):Promise.resolve(pick(LV.lib.items));
    pr.then(function(arr){if(!arr.length){list.appendChild(h("div.empty",null,h("p",{text:f?T("Nothing here matches.","Rien ici ne correspond."):T("Nothing here yet.","Rien ici pour l’instant.")})));return;}
      arr.slice(0,300).forEach(function(it){list.appendChild(UI.libItem(it,draw));});if(arr.length>300)list.appendChild(h("p.small.muted",{text:T("The first 300 are shown; find narrows them.","Les 300 premiers sont montrés ; la recherche les affine.")}));});}
  draw();v.appendChild(bulk);
  LV.usage().then(function(u){if(!u||UI.stale(g))return;v.appendChild(h("p.small.muted",{text:T("This device holds ","Cet appareil garde ")+LV.bytes(u.usage)+T(" for Clavis"," pour Clavis")+(u.quota?T(", of about ",", sur environ ")+LV.bytes(u.quota)+T(" it allows."," autorisés."):".")+(LV.memOnly?" "+T("This browser keeps nothing between visits (a private window?).","Ce navigateur ne garde rien entre les visites (une fenêtre privée ?)"):"")}));});};
UI.libItem=function(it,redraw){var ico={page:"📖",paper:"📄",book:"📚",file:"🗂",image:"🖼",link:"🔗"}[it.kind]||"🔗";
  var open=function(){if(it.kind==="paper"&&it.paper){UI.papers.set(UI.paperId(it.paper),it.paper);LV.go("paper",{id:UI.paperId(it.paper)});}else if(it.html||it.text||it.plain)LV.go("read",{id:it.id});else if(it.url)LV.openUrl(it.url);};
  var del=UI.key(T("Remove","Retirer"),function(){if(del.dataset.sure!=="1"){del.dataset.sure="1";del.textContent=T("Remove? Press again","Retirer ? Appuyez encore");setTimeout(function(){if(del.isConnected){del.dataset.sure="";del.textContent=T("Remove","Retirer");}},4000);return;}
    LV.lib.remove(it.id).then(redraw);},"tiny ghost");
  var sub=[it.kind==="paper"&&it.paper?[(it.paper.authors||[]).slice(0,3).map(function(a){return a.name;}).join(", "),it.paper.venue,it.paper.year].filter(Boolean).join(" · "):it.file?it.file.name+" · "+LV.bytes(it.file.size):LV.host(it.url||""),
    T("kept ","gardé ")+UI.ago(it.at),it.shelf?"🏷 "+it.shelf:""].filter(Boolean).join(" · ");
  return h("div.item",null,[h("div.ico",{text:ico}),h("div.body",null,[h("div.t",null,h("a",{href:"#",on:{click:function(e){e.preventDefault();open();}},text:it.title||T("Untitled","Sans titre")})),h("div.s",{text:sub}),
    it.note?h("div.s",{style:{"font-style":"italic"},text:"✎ "+LV.trunc(it.note,160)}):null,
    h("div.acts",null,[UI.key(it.html||it.text||it.plain||it.paper?T("Open","Ouvrir"):T("Open ↗","Ouvrir ↗"),open,"tiny primary"),it.paper?UI.key(T("Cite","Citer"),function(){UI.cite([it.paper]);},"tiny"):null,
      UI.key(T("Note and shelf","Note et étagère"),function(){UI.noteFor(it.id);},"tiny"),del])])]);};
UI.takeOffline=function(){var inp=h("input.field",{type:"search",placeholder:T("A topic, for example: Roman roads","Un sujet, par exemple : voies romaines"),"aria-label":T("Topic","Sujet")});
  var n=10,seg=UI.seg([[5,"5"],[10,"10"],[25,"25"]],n,function(v){n=+v;},T("How many articles","Combien d’articles")),prog=h("p.small.muted",{"aria-live":"polite"});
  var s=UI.sheet({title:T("Take a topic offline","Emporter un sujet hors ligne"),center:true,body:[h("p",{text:T("Clavis keeps the first articles Wikipedia finds for your topic, whole, with their pictures, so they can be read and searched with no connection.","Clavis garde les premiers articles que Wikipédia trouve pour votre sujet, entiers, avec leurs images, pour les lire et les chercher sans connexion.")}),
    inp,h("div",{style:{margin:".8rem 0 .3rem"}},[h("div.small",{text:T("How many articles","Combien d’articles"),style:{"margin-bottom":".35rem","font-weight":"600"}}),seg]),prog],
    foot:[UI.key(T("Take it offline","L’emporter hors ligne"),function(){var q=inp.value.trim();if(!q){inp.focus();return;}if(!LV.online()){prog.textContent=T("There is no connection right now.","Il n’y a pas de connexion pour l’instant.");return;}
      this.disabled=true;LV.lib.takeOffline(q,n,function(i,tot,t){prog.textContent=(i+1)+" / "+tot+" · "+t;}).then(function(r){prog.textContent=T("Kept ","Gardés : ")+r.got+" / "+r.total+(r.failed?T(" (some did not open)"," (certains ne se sont pas ouverts)"):"")+".";
        setTimeout(function(){s.close();LV.go("library",{room:"pages"});},900);},function(e){prog.textContent=String(e.message||e);});},"primary")]});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();s.el.querySelector(".sf .key").click();}});};

/* ---------- history: the trail of this search, and before ---------- */
UI.history=function(m,p,g){var v=h("div.view");m.appendChild(v);document.title=T("History","Historique")+" · Clavis";
  v.appendChild(h("div.eyebrow",{text:T("Only on this device","Seulement sur cet appareil")}));v.appendChild(h("h1.h1",{text:T("How you got here","Comment vous êtes arrivé ici")}));
  v.appendChild(h("p.lede",{text:LV.S.history?T("Each search and each page you opened, in order, so a long search can be retraced. It never leaves this device.","Chaque recherche et chaque page ouverte, dans l’ordre, pour retracer une longue recherche. Cela ne quitte jamais cet appareil.")
    :T("History is paused: nothing new is written down.","L’historique est en pause : rien de nouveau n’est noté.")}));
  v.appendChild(h("div",{style:{display:"flex",gap:".4rem","flex-wrap":"wrap","margin-bottom":"1.2rem"}},[UI.key(LV.S.history?T("Pause history","Mettre l’historique en pause"):T("Keep history again","Reprendre l’historique"),function(){LV.set("history",!LV.S.history);UI.render();},"small"),
    UI.key(T("Clear all history","Effacer tout l’historique"),function(){if(this.dataset.sure!=="1"){this.dataset.sure="1";this.textContent=T("Clear all? Press again","Tout effacer ? Appuyez encore");return;}LV.hist.clear().then(UI.render);},"small ghost"),
    /* build 148: the browser's own clearing (the History by when, and the sites' cookies and cache), as every browser has it */
    LV.tabs&&LV.tabs.clearSheet?UI.key(T("Clear browsing data…","Effacer les données de navigation…","Efase done navigasyon yo…"),function(){LV.tabs.clearSheet();},"small",{id:"hist-clear-data"}):null]));
  var box=h("div");v.appendChild(box);
  LV.hist.all().then(function(all){if(UI.stale(g))return;if(!all.length){box.appendChild(h("div.empty",null,h("p",{text:T("Nothing yet.","Rien pour l’instant.")})));return;}
    /* grouped into sittings: a new one after half an hour away */
    var groups=[],cur=null;all.forEach(function(e){if(!cur||cur.last-e.at>30*6e4){cur={items:[],last:e.at,first:e.at};groups.push(cur);}cur.items.push(e);cur.last=e.at;});
    groups.slice(0,40).forEach(function(gr,i){var start=gr.items[gr.items.length-1].at,intent=LV.support&&LV.support.intentOf(gr.items[0].session);
      var head=i===0&&LV.session&&gr.items[0].session===LV.session.id?T("This search","Cette recherche"):LV.date(start,{weekday:"long",day:"numeric",month:"long"})+", "+LV.time(start);
      var c=h("div.card",{style:{"margin-bottom":"1rem"}},[h("div.eyebrow",{text:head}),intent?h("p.small",{style:{margin:".3rem 0 .5rem"}},[T("You came for: ","Vous étiez venu pour : "),h("b",{text:intent})]):null]);
      var ol=h("ol.trail");gr.items.slice().reverse().forEach(function(e){ol.appendChild(h("li"+(e.kind==="q"?".q":""),null,[h("time",{text:LV.time(e.at)}),
        e.kind==="q"?h("a",{href:"#/search?"+new URLSearchParams({q:e.q,m:e.mode||"everyday",t:e.tab||(e.mode==="scholarly"?"articles":"all"),p:"1"}).toString(),text:"🔎 "+e.q})
        /* build 148: a page visited in a tab wears its site's logo (src/browser.js keeps them) */
        :(e.kind==="page"&&LV.tabs&&LV.tabs.face)?h("a.hist-page",{href:e.url,target:"_blank",rel:"noopener noreferrer",title:e.url},[h("span.hist-fav",null,LV.tabs.face({url:e.url,icon:LV.tabs.iconOf(LV.host(e.url))})),h("span",{text:e.title||e.url}),h("small",{text:" "+LV.host(e.url)})])
        :h("a",{href:e.url,target:"_blank",rel:"noopener noreferrer",text:"↗ "+(e.title||e.url)}),
        " ",h("button.key.tiny.ghost",{type:"button","aria-label":e.kind==="q"?T("Forget this search, every time it was made","Oublier cette recherche, chaque fois qu’elle a été faite","Bliye rechèch sa a, chak fwa li te fèt"):T("Forget this","Oublier ceci","Bliye sa a"),
          on:{click:function(){(e.kind==="q"?LV.hist.forgetSearch(e.q):LV.hist.remove(e.id)).then(UI.render);}}},"×")]));});
      c.appendChild(ol);box.appendChild(c);});});};

/* ---------- About ---------- */
/* build 109: her words (22 November 2026), "The About panel for Clavis is extremely long, looks bland and boring, and looks nothing like the
   other apps' About panel and does not mention its maker and the Offline Project and how it fits with the overall project and research
   design." So it is the family's card: the seal, the name, its date, three short paragraphs, three facts, and the sources and credits
   folded away until asked for. */
/* build 167, her words (as for every app of hers): "What's new": the latest builds, newest first, folded in About */
var NEWS=[
  ["175",T("Home has a new look: Clavis's astrolabe beside the search, turning to each kind of search and with the letters you type; in Display, Look, Home, the welcome door's engraved plate can turn behind the search instead.",
    "L’accueil change d’aspect : l’astrolabe de Clavis à côté de la recherche, qui tourne avec chaque type de recherche et avec les lettres tapées ; dans Affichage, Apparence, Accueil, le tympan gravé de la porte d’accueil peut tourner derrière la recherche à la place.",
    "Akèy la gen yon nouvo aparans: astwolab Clavis la bò kote rechèch la, ki vire ak chak kalite rechèch ak lèt ou tape yo; nan Afichaj, Aparans, Akèy, plak grave pòt akèy la ka vire dèyè rechèch la pito.")],
  ["175",T("Your searches, your desk and what you keep stand on a bookcase under the search. Clear the page lays it away, so only the search and the astrolabe stay; the same key, or Display, brings it back.",
    "Vos recherches, votre bureau et ce que vous gardez se tiennent sur des rayonnages sous la recherche. Dégager la page les range, pour ne garder que la recherche et l’astrolabe ; la même touche, ou Affichage, les ramène.",
    "Rechèch ou yo, biwo ou ak sa ou kenbe kanpe sou yon etajè liv anba rechèch la. Debarase paj la sere l, pou se sèl rechèch la ak astwolab la ki rete; menm touch la, oswa Afichaj, remete l.")],
  ["175",T("Browse opens the web browser's own Home, wherever you press it: its tab on a computer, and the same Home over the page on the iPhone, the iPad and the tablet.",
    "Naviguer ouvre l’accueil du navigateur web, où que vous appuyiez : son onglet sur un ordinateur, et le même accueil par-dessus la page sur l’iPhone, l’iPad et la tablette.",
    "Navige louvri paj akèy navigatè entènèt la, kèlkeswa kote ou peze l: onglè li sou yon òdinatè, ak menm paj akèy la sou paj la sou iPhone, iPad ak tablèt la.")],
  ["175",T("Lighter on your device: Home's moving picture draws at most 30 times a second, only while you use Clavis, and rests after 30 seconds untouched (12 on a touch screen); the site tiles and the pages to pick up on the browser's pages open again.",
    "Plus léger pour votre appareil : l’image animée de l’accueil se dessine au plus 30 fois par seconde, seulement quand vous utilisez Clavis, et s’arrête après 30 secondes sans contact (12 sur un écran tactile) ; les tuiles des sites et les pages à reprendre des pages du navigateur s’ouvrent de nouveau.",
    "Pi lejè pou aparèy ou: imaj k ap bouje sou paj akèy la desine 30 fwa pa segonn pou pi plis, sèlman pandan w ap sèvi ak Clavis, epi li kanpe apre 30 segonn san manyen (12 sou yon ekran tactile); ti kare sit yo ak paj pou kontinye yo sou paj navigatè a louvri ankò.")],
  ["173",T("Opened to open something, a link or a page saved on your computer, Clavis goes straight to its browser and opens it, with no door first; on a Mac, an HTML file opens in Clavis when it is your browser.",
    "Ouvert pour ouvrir quelque chose, un lien ou une page enregistrée sur votre ordinateur, Clavis va droit à son navigateur et l’ouvre, sans passer par la porte ; sur un Mac, un fichier HTML s’ouvre dans Clavis quand il est votre navigateur.",
    "Lè ou louvri Clavis pou louvri yon bagay, yon lyen oswa yon paj ki anrejistre sou òdinatè ou, li ale tou dwat nan navigatè li epi li louvri l, san pòt la anvan; sou yon Mac, yon fichye HTML louvri nan Clavis lè se li ki navigatè ou.")],
  ["173",T("Your display settings stay as you set them, even with two windows of Clavis open; the day or night you choose with the side key holds until your device itself next turns.",
    "Vos réglages d’affichage restent tels que vous les avez choisis, même avec deux fenêtres de Clavis ouvertes ; le jour ou la nuit choisis avec la touche latérale tiennent jusqu’à ce que votre appareil change lui-même.",
    "Reglaj afichaj ou yo rete jan ou mete yo, menm lè de fenèt Clavis louvri; jou oswa lannwit ou chwazi ak touch bò kote a rete jiskaske aparèy ou li menm chanje.")],
  ["173",T("Wisteria is a white page with Wisteria's trim on its cards, keys and tabs; White is white throughout.",
    "Glycine est une page blanche avec la touche de glycine sur ses cartes, ses touches et ses onglets ; Blanc est blanc partout.",
    "Glisin se yon paj blan ak ti koulè glisin sou kat yo, touch yo ak onglè yo; Blan se blan toupatou.")],
  ["173",T("The door: a language choice, cards that say plainly what Clavis does, each with a raised mark, its words in the family's serif, and Open the search engine and Open the web browser.",
    "La porte : un choix de langue, des cartes qui disent simplement ce que fait Clavis, chacune avec une marque en relief, ses mots dans le serif de la famille, et Ouvrir le moteur de recherche et Ouvrir le navigateur web.",
    "Pòt la: yon chwa lang, kat ki di klèman sa Clavis fè, chak ak yon mak ki leve, mo li yo nan sèrif fanmi an, ak Louvri motè rechèch la ak Louvri navigatè entènèt la.")],
  ["173",T("Home has more room; History heads the desk with its own clock; the library's keys sit higher; past searches can be removed from Pick up where you left off, one or several, and a search removed in History leaves Home too.",
    "L’accueil a plus d’espace ; l’Historique ouvre le bureau avec sa propre horloge ; les touches de la bibliothèque sont plus haut ; les recherches passées peuvent être retirées de Reprendre où vous en étiez, une ou plusieurs, et une recherche retirée de l’Historique quitte aussi l’accueil.",
    "Akèy la gen plis espas; Istwa a an tèt biwo a ak pwòp revèy li; touch bibliyotèk la pi wo; ou ka retire ansyen rechèch nan Repran kote ou te kite a, youn oswa plizyè, epi yon rechèch ou retire nan Istwa a kite akèy la tou.")],
  ["173",T("Fontes stands with the apps in the Menu, in its own jewelled stone beside Scriba; the Clavis group reads Guided tour, What's new, Author Studio, About Clavis; copying words shows a small Copied notice.",
    "Fontes rejoint les apps dans le Menu, dans sa propre pierre précieuse à côté de Scriba ; le groupe Clavis se lit Visite guidée, Quoi de neuf, Atelier de l’auteur, À propos de Clavis ; copier des mots affiche un petit avis Copié.",
    "Fontes kanpe ak aplikasyon yo nan Meni a, nan pwòp wòch presye li akote Scriba; gwoup Clavis la li Vizit gide, Sa ki nouvo, Atelye otè a, Apropo Clavis; lè ou kopye mo, yon ti avi Kopye parèt.")],
  ["172",T("On Windows, the side buttons and your notes now float over the website, with no column of their own, and the website keeps running under them. Only a sheet over the whole window, such as Display, still shows a picture of the site while it is open.",
    "Sous Windows, les boutons latéraux et vos notes flottent maintenant sur le site, sans colonne à part, et le site continue de fonctionner dessous. Seul un panneau qui couvre toute la fenêtre, comme Affichage, montre encore une image du site pendant qu’il est ouvert.",
    "Sou Windows, bouton bò kote yo ak nòt ou yo flote sou sit la kounye a, san yon kolòn pou yo, epi sit la kontinye mache anba yo. Se sèlman yon fèy ki kouvri tout fenèt la, tankou Afichaj, ki toujou montre yon foto sit la pandan l louvri.")],
  ["171",T("The date is written in Latin in the family's one spelling, with V for U, as in all the family's apps: II · DECEMBRIS · MMXXVI, and IANVARII, IVNII, IVLII and AVGVSTI.",
    "La date est écrite en latin dans l’orthographe unique de la famille, avec V pour U, comme dans toutes les applications de la famille : II · DECEMBRIS · MMXXVI, et IANVARII, IVNII, IVLII et AVGVSTI.",
    "Dat la ekri an laten ak menm òtograf ak tout aplikasyon fanmi an, ak V olye U : II · DECEMBRIS · MMXXVI, ak IANVARII, IVNII, IVLII ak AVGVSTI.")],
  ["170",T("Schedae's New note is the same amethyst stone as in Ingenium and Carpe Diem. The other main keys, Search among them, are short raised pearl keys with no dot. And the question about your browser now offers Make Clavis my default browser, in the same colour as Pin, Send to Tabula and Delete.",
    "Nouvelle note, dans Schedae, est la même pierre d’améthyste que dans Ingenium et Carpe Diem. Les autres touches principales, Rechercher parmi elles, sont de courtes touches nacrées en relief, sans point. Et la question sur votre navigateur propose maintenant Faire de Clavis mon navigateur par défaut, de la même couleur qu’Épingler, Envoyer à Tabula et Supprimer.",
    "Nouvo nòt, nan Schedae, se menm wòch ametis la tankou nan Ingenium ak Carpe Diem. Lòt kle prensipal yo, Chèche nan mitan yo, se kle kout an relyèf koulè pèl, san pwen. Epi kesyon sou navigatè w la kounye a ofri Fè Clavis navigatè pa defo mwen, nan menm koulè ak Tache, Voye bay Tabula ak Efase.")],
  ["169",T("The browser's Home is calm now: the welcome alone in the middle, four round ways to begin, and only where you left off. The question of making Clavis your browser comes in a popup of its own, with Remind me later, Don't ask again and its ×. And What's new has its own place in the Menu. In Schedae's panel the search has no purple ring, and each note's colour dot is raised like the swatches in its menu.",
    "L’accueil du navigateur est calme désormais : la bienvenue seule au milieu, quatre façons rondes de commencer, et seulement là où vous en étiez. La question de faire de Clavis votre navigateur s’affiche dans une fenêtre à part, avec Me le rappeler plus tard, Ne plus demander et sa croix. Et Quoi de neuf a sa propre place dans le Menu. Dans le panneau de Schedae, la recherche n’a plus d’anneau violet, et la pastille de couleur de chaque note est en relief comme les nuanciers de son menu.",
    "Akèy navigatè a kalm kounye a: byenvini an pou kont li nan mitan, kat fason won pou kòmanse, epi sèlman kote ou te rive a. Kesyon pou fè Clavis navigatè w la parèt nan yon ti fenèt pa l, ak Raple m pita, Pa mande ankò ak kwa li. Epi Sa ki nouvo gen pwòp plas li nan Meni an. Nan panno Schedae a, rechèch la pa gen sèk vyolèt ankò, e ti pwen koulè chak nòt leve tankou echantiyon koulè ki nan meni li.")],
  ["168",T("What's new is here, in About. And a thought that comes back on the screen, or the card asking how your search goes, can be moved anywhere: it stays where you leave it.",
    "Quoi de neuf est ici, dans À propos. Et une pensée qui revient à l’écran, ou la carte qui demande où en est votre recherche, peut être déplacée partout : elle reste là où vous la laissez.",
    "Sa ki nouvo a la a, nan Apropo. Epi yon lide ki tounen sou ekran an, oswa kat ki mande kijan rechèch ou ap mache, ka deplase nenpòt kote: li rete kote ou kite l.")],
  ["167",T("Schedae's filters fold under one small key in its search: a calm card of four raised tiles (When, Which, Paper, Order), one thing at a time. And each note has its own typeface and size, from an Aa key just before B.",
    "Les filtres de Schedae se rangent sous une petite clé dans sa recherche : une carte calme de quatre tuiles en relief (Quand, Lesquelles, Papier, Ordre), une chose à la fois. Et chaque note a sa police et sa taille, avec une clé Aa juste avant B.",
    "Filt Schedae yo sere anba yon ti kle nan rechèch li: yon kat kalm ak kat mozayik ki leve (Kilè, Kiyès, Papye, Lòd), yon bagay alafwa. Epi chak nòt gen fòn ak gwosè pa l, ak yon kle Aa jis anvan B.")],
  ["166",T("The first-run question about making Clavis your browser stays quiet while the app checks itself, so every build passes its checks again.",
    "La question du premier lancement, faire de Clavis votre navigateur, se tait pendant que l’application se vérifie, et chaque version passe de nouveau ses contrôles.",
    "Kesyon premye lansman an, fè Clavis navigatè w, rete an silans pandan aplikasyon an ap verifye tèt li, e chak vèsyon pase tès li yo ankò.")],
  ["165",T("Private windows and tabs that keep nothing; the trackers kept off every page; and the first-run question with Remind me later.",
    "Des fenêtres et des onglets privés qui ne gardent rien ; les traqueurs tenus à l’écart de chaque page ; et la question du premier lancement avec Me le rappeler plus tard.",
    "Fenèt ak onglè prive ki pa kenbe anyen; trakè yo rete lwen chak paj; ak kesyon premye lansman an ak Raple m pita.")],
  ["164",T("Clavis can be your device's own browser: the Mac, Windows and the Fire tablet ask, and links open in Clavis.",
    "Clavis peut être le navigateur de votre appareil : le Mac, Windows et la tablette Fire le demandent, et les liens s’ouvrent dans Clavis.",
    "Clavis ka navigatè aparèy ou: Mac la, Windows ak tablèt Fire la mande, e lyen yo louvri nan Clavis.")],
  ["163",T("The Quiet screen's key is a dove.","La clé de l’écran calme est une colombe.","Kle ekran kalm lan se yon pijon.")]];
/* build 169, her words (1 December 2026): "The 'What's new' button should be placed higher on the About panel, perhaps on the top left side of it
   or maybe it might better be placed on the main Menu panel itself instead of being hidden all the way inside of the About panel": What's new is
   a sheet of its own now, opened from the Menu, among Clavis's own keys (her choice of the two places shown: "I prefer this location") */
UI.whatsNew=function(){UI.sheet({title:T("What's new","Quoi de neuf","Sa ki nouvo"),cls:"cv-news-sheet",
  body:[h("div.cv-news-list",null,NEWS.map(function(x){return h("p",null,[h("b",{text:T("Build ","Version ","Vèsyon ")+x[0]+" · "}),x[1]]);}))]});};
var SPARK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l1.9 5.2 5.2 1.9-5.2 1.9L12 17.7l-1.9-5.2-5.2-1.9 5.2-1.9z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>';
UI.about=function(){var names=function(o){return Object.keys(o).map(function(k){return o[k].name;}).join(", ");};
  var credits=h("div.credits",null,[h("p",null,[h("b",{text:T("Everyday sources: ","Sources du quotidien : ","Sous chak jou: ")}),names(LV.web.sources)+"."]),
    h("p",null,[h("b",{text:T("Scholarly sources: ","Sources savantes : ","Sous akademik: ")}),names(LV.scholar.sources)+"."]),
    h("p",{text:T("WordNet 3.0 (Princeton University) for the dictionary; SCOWL (Kevin Atkinson) for spelling; citeproc-js (Frank Bennett) and the Citation Style Language styles for citations; PDF.js (Mozilla) for reading PDF files; the fonts Cormorant, Cinzel, Inter and Atkinson Hyperlegible (SIL Open Font Licence). Their licences are in the vendor and fonts folders.",
      "WordNet 3.0 (Université de Princeton) pour le dictionnaire ; SCOWL (Kevin Atkinson) pour l’orthographe ; citeproc-js (Frank Bennett) et les styles Citation Style Language pour les citations ; PDF.js (Mozilla) pour lire les PDF ; les polices Cormorant, Cinzel, Inter et Atkinson Hyperlegible (licence SIL Open Font). Leurs licences sont dans les dossiers vendor et fonts.")})]);
  UI.sheet({title:T("About Clavis","À propos de Clavis"),body:[h("div.about109",null,[UI.seal("seal-big"),h("div.nm",{text:"Clavis"}),h("div.dl",{text:"XIX · NOVEMBRIS · MMXXVI"}),
    h("div.motto",{text:T("A key to what you are looking for","Une clé pour ce que vous cherchez","Yon kle pou sa w ap chèche")}),
    h("p.ab",{text:T("Clavis is a search engine for study: the open web and the scholarly record when you are online, and everything you have kept when you are not. Every result says where it came from and what kind of source it is.",
      "Clavis est un moteur de recherche pour l’étude : le web ouvert et les travaux savants quand vous êtes en ligne, et tout ce que vous avez gardé quand vous ne l’êtes pas. Chaque résultat dit d’où il vient et de quel type de source il s’agit.",
      "Clavis se yon motè rechèch pou etid: entènèt ouvè a ak travay akademik yo lè w konekte, ak tout sa w te kenbe lè w pa konekte. Chak rezilta di ki kote li soti ak ki kalite sous li ye.")}),
    h("p.ab",{text:T("It belongs to the Offline Project, with Carpe Diem, The Forge, Ingenium and Inkwell: a family of study tools that run on your own device, keep your work there, and leave the thinking to you.",
      "Il appartient à l’Offline Project, avec Carpe Diem, The Forge, Ingenium et Inkwell : une famille d’outils d’étude qui fonctionnent sur votre propre appareil, y gardent votre travail et vous laissent la réflexion.",
      "Li fè pati Offline Project la, ansanm ak Carpe Diem, The Forge, Ingenium ak Inkwell: yon fanmi zouti pou etid ki mache sou pwòp aparèy ou, ki kenbe travay ou la, epi ki kite reflechi a pou ou.")}),
    h("div.facts",null,[h("span.fact",{text:T("No AI","Aucune IA","Pa gen IA")}),h("span.fact",{text:T("No advertising, no tracking","Ni publicité ni pistage","Pa gen piblisite, pa gen swivi")}),h("span.fact",{text:T("Kept on this device","Gardé sur cet appareil")})]),
    h("details",null,[h("summary",{text:T("Sources and credits","Sources et remerciements","Sous ak remèsiman")}),credits]),
    h("div.sign",{text:T("Designed and built by ","Conçu et réalisé par ")+LV.AUTHOR}),
    h("div.copy",{text:"© "+LV.YEAR+" "+LV.AUTHOR+T(". All rights reserved. Build ",". Tous droits réservés. Version ")+LV.BUILD+(LV.ED?" · "+LV.edName():"")+"."})])]});};

/* ---------- Display, in rooms ---------- */
UI.settings=function(room){var S=LV.S,body=h("div"),rooms=h("div.seg",{role:"tablist",style:{margin:"0 0 .4rem"}}),line=h("p.roomline"),box=h("div"),find=h("input.findset",{type:"search",placeholder:T("Find a setting…","Trouver un réglage…"),"aria-label":T("Find a setting","Trouver un réglage")});
  var all=false;body.appendChild(find);body.appendChild(rooms);body.appendChild(line);body.appendChild(box);
  function opt(ico,label,ctl,tip,words){return {ico:ico,label:label,ctl:ctl,tip:tip,words:LV.fold(label+" "+(tip||"")+" "+(words||""))};}
  function seg(k,opts,after){return function(){return UI.seg(opts,S[k],function(v){var val=v==="true"?true:v==="false"?false:/^\d+$/.test(v)?+v:v;LV.set(k,val);if(after)after(val);},"");};}
  function sw(k,lab,after){return function(){var c=h("input",{type:"checkbox",checked:!!S[k],on:{change:function(){LV.set(k,c.checked);if(after)after(c.checked);}}});return h("label.switch",null,[c,h("span.track",{"aria-hidden":"true"}),lab]);};}
  function rerender(){UI.bar();UI.render();}
  function tintName(k){return ({gilt:T("Gilt","Dorure","Dore"),lapis:T("Lapis","Lapis","Lapis"),lavender:T("Lavender","Lavande","Lavand")})[k]||T("Wisteria","Glycine","Glisin");}
  var R={
    look:{name:T("Look","Apparence"),line:T("How Clavis looks: day or night, raised or flat, and its language.","L’apparence de Clavis : jour ou nuit, en relief ou à plat, et sa langue."),opts:[
      opt("🌗",T("Dress","Ambiance"),seg("dress",[["day",T("☀ Day","☀ Jour","☀ Jou")],["auto",T("◖ Auto","◖ Auto","◖ Oto")],["night",T("☾ Night","☾ Nuit","☾ Lannwit")]]),T("Day is ivory paper and onyx ink. Dusk dims the paper for the evening. Night is deep onyx with gold and light ink. Auto follows this device.","Jour : papier ivoire et encre noire. Crépuscule : le papier s’assombrit pour le soir. Nuit : onyx profond, or et encre claire. Auto suit cet appareil."),"theme dark light mode sombre clair"),
      opt("🎨",T("Day colour","Couleur du jour","Koulè lajounen"),function(){var e=seg("tintDay",[["wisteria",T("Wisteria","Glycine","Glisin")],["lapis",T("Lapis","Lapis","Lapis")],["lavender",T("Lavender","Lavande","Lavand")]],
        /* build 173: the ground's choices follow the day colour (Wisteria's ground is white already), and the key she pressed keeps the focus */
        function(){draw();var k=document.querySelector('#set-tintday .key[aria-pressed="true"]');if(k)k.focus({preventScroll:true});})();e.id="set-tintday";return e;},T("The colour woven through the day. Wisteria, a light lilac with a breath of rose, is Clavis's own: the keys' edges, the tabs, the small capitals and the results' titles are tuned to it. Lapis and Lavender are the other pastels.","La couleur tissée dans le jour. Glycine, un lilas clair avec un souffle de rose, est celle de Clavis : le bord des touches, les onglets, les petites capitales et les titres des résultats s’accordent à elle. Lapis et Lavande sont les autres pastels.","Koulè ki trese nan jou a. Glisin, yon lila klè ak yon ti souf woz, se pa Clavis: bò bouton yo, onglè yo, ti lèt majiskil yo ak tit rezilta yo aliyen sou li. Lapis ak Lavand se lòt pastèl yo."),"colour color couleur pastel blue bleu lavender lavande lilac lilas purple violet"),
      /* build 159, her words (29 November 2026): "I want you to add white display option into the Clavis app's Display settings that will simply remove
         the wisteria tint shading off the app's entire display and just make the background display white instead of light pink everywhere"; build 160:
         "I want the wisteria pink background as an option, as well as the plain white background and then perhaps two combination options of white
         background with wisteria pink cards and buttons and such and vice versa"; build 161: "I also want you to remove the "White, Wisteria cards"
         option from the "Ground and cards section on Clavis' Display panel. That option looks really bad needs to be entirely removed" (one who
         had chosen it is given the plain white ground) */
      opt("⬜",T("Ground and cards","Fond et cartes","Fon ak kat"),function(){var n=tintName(S.tintDay);
          /* build 173, her words (3 December 2026): "The white background with the wisteria cards option still has a pink tint on the screen and
             does really look white, please fix it. I actually want you to use it as the option for wisteria on the display panel since the
             current one looks really pink". The day colour's ground is white now, its cards and keys trimmed in the day colour; White is
             white throughout; the pink ground (and "Wisteria, white cards" on it) is gone. */
          var list=[["tint",n],["white",T("White","Blanc","Blan")]];
          if((S.tintDay||"wisteria")!=="wisteria")list.push(["tint-white",T(n+", white cards",n+", cartes blanches",n+", kat blan")]);
          var e=UI.seg(list,LV.groundOf(S),function(v){LV.set("ground",v);},"");e.id="set-ground";return e;},
        T("Wisteria's day is a white ground with Wisteria's trim on its cards, keys and tabs. Lapis and Lavender lay their colour on the ground, with their cards in it or in white. White is white throughout. The lettering and the gold stay Clavis's own.",
          "Le jour de Glycine est un fond blanc avec la touche de glycine sur ses cartes, ses touches et ses onglets. Lapis et Lavande posent leur couleur sur le fond, avec leurs cartes dans cette couleur ou en blanc. Blanc est blanc partout. Les lettres et l’or restent ceux de Clavis.",
          "Jou Glisin se yon fon blan ak ti koulè glisin sou kat yo, touch yo ak onglè yo. Lapis ak Lavand mete koulè yo sou fon an, ak kat yo nan koulè sa a oswa an blan. Blan se blan toupatou. Lèt yo ak lò a rete pa Clavis."),"white blanc blan background fond ground wisteria pink rose cards cartes kat"),
      /* build 175, her words (4 December 2026): "I want you to build the plate option of the search engine page as an alternate option for the
         app's display"; "I want the option to clear the home page and only have the text box and astrolabe in view without the three cards at
         the bottom". Home changes in place, with no new drawing of the page (src/home175.js). */
      opt("🧭",T("Home","Accueil","Akèy"),seg("homeLook",[["astro",T("The astrolabe","L’astrolabe","Astwolab la")],["plate",T("The plate","Le tympan","Plak la")]]),
        T("Home's picture: Clavis's astrolabe beside the search, or the welcome door's engraved plate turning behind it. Either moves only while you use Clavis, and rests after 30 seconds untouched (12 on a touch screen).",
          "L’image de l’accueil : l’astrolabe de Clavis à côté de la recherche, ou le tympan gravé de la porte d’accueil qui tourne derrière elle. L’un ou l’autre ne bouge que quand vous utilisez Clavis, et s’arrête après 30 secondes sans contact (12 sur un écran tactile).",
          "Imaj paj akèy la: astwolab Clavis la bò kote rechèch la, oswa plak grave pòt akèy la k ap vire dèyè l. Youn oswa lòt bouje sèlman pandan w ap sèvi ak Clavis, epi li kanpe apre 30 segonn san manyen (12 sou yon ekran tactile)."),"home accueil akey astrolabe astwolab plate plaque tympan plak look"),
      opt("📚",T("The bookcase","Les rayonnages","Etajè liv yo"),seg("homeClear",[["false",T("Shown","Montrés","Parèt")],["true",T("Cleared","Rangés","Sere")]]),
        T("Under the search, the bookcase holds your recent searches, your desk and what you keep. Cleared, Home shows only the search and the astrolabe (or the plate); the key under the search does the same.",
          "Sous la recherche, les rayonnages portent vos recherches récentes, votre bureau et ce que vous gardez. Rangés, l’accueil ne montre que la recherche et l’astrolabe (ou le tympan) ; la touche sous la recherche fait de même.",
          "Anba rechèch la, etajè liv yo kenbe dènye rechèch ou yo, biwo ou ak sa ou kenbe. Lè yo sere, paj akèy la montre sèlman rechèch la ak astwolab la (oswa plak la); touch anba rechèch la fè menm bagay la."),"bookcase rayonnages etaje shelf cards cartes kat clear degager debarase sere"),
      opt("🧱",T("Depth","Relief"),seg("depth",[["raised",T("Raised","En relief")],["flat",T("Flat","À plat")]]),T("Raised gives every key and card its small shadow, so the page has depth to hold onto. Flat lays them down with a fine line.","En relief donne à chaque touche et carte sa petite ombre, pour que la page ait de la profondeur. À plat les couche avec un trait fin."),"shadow ombre"),
      opt("🌍",T("Language","Langue"),seg("lang",LV.LANGS,rerender),T("Clavis’s own words. The encyclopaedia’s language is chosen under Search; in Kreyòl it opens in French, which holds far more.","Les mots de Clavis. La langue de l’encyclopédie se choisit sous Recherche ; en kreyòl, elle s’ouvre en français, bien plus fourni."),"english french kreyol creole haitian anglais francais langue lang"),
      ]},
    reading:{name:T("Reading","Lecture"),line:T("The size, spacing and letters of everything you read here.","La taille, l’espacement et les lettres de tout ce que vous lisez ici."),opts:[
      opt("🔠",T("Text size","Taille du texte"),seg("text",[["s",T("Smaller","Plus petit")],["m",T("Standard","Standard")],["l",T("Larger","Plus grand")],["xl",T("Largest","Le plus grand")]]),T("Everything grows or shrinks together, the keys too.","Tout grandit ou rapetisse ensemble, les touches aussi."),"font size zoom police"),
      opt("↕",T("Line spacing","Interligne"),seg("gap",[["normal",T("Standard","Standard")],["roomy",T("Roomy","Aéré")]]),T("Roomy opens the lines and the letters a little, which many find easier to follow.","Aéré ouvre un peu les lignes et les lettres, ce que beaucoup trouvent plus facile à suivre."),"spacing espacement"),
      opt("🔤",T("Reading letters","Lettres de lecture"),seg("font",[["family",T("Family","Famille")],["legible",T("Hyperlegible","Hyperlisible")],["book",T("Book","Livre")]]),T("Hyperlegible is Atkinson Hyperlegible, drawn so that letters like I, l and 1 never look alike. Book is a serif for long reading.","Hyperlisible est l’Atkinson Hyperlegible, dessinée pour que des lettres comme I, l et 1 ne se ressemblent jamais. Livre est un empattement pour les longues lectures."),"dyslexia dyslexie font atkinson"),
      opt("📏",T("Reading ruler","Règle de lecture"),sw("ruler",T("A soft band follows the line you are reading","Une bande douce suit la ligne que vous lisez")),T("In the reader only. It moves with the pointer.","Dans le lecteur seulement. Elle suit le pointeur."),"ruler line focus regle"),
      opt("✂",T("Snippets","Extraits"),seg("snippets",[["full",T("Full","Complets")],["short",T("Two lines","Deux lignes")]]),T("Two lines keeps each result short, so a page of results is quicker to take in.","Deux lignes garde chaque résultat court, pour qu’une page de résultats se lise plus vite."),"summary"),
      opt("🖼",T("Pictures beside results","Images à côté des résultats"),sw("thumbs",T("Show a small picture where a source gives one","Montrer une petite image quand la source en donne une")),T("Turning them off makes the results page quieter.","Les désactiver rend la page de résultats plus calme."),"thumbnail image")]},
    calm:{name:T("Calm and focus","Calme et concentration"),line:T("Fewer things at once, less movement, and help keeping hold of what you came for.","Moins de choses à la fois, moins de mouvement, et de l’aide pour garder ce que vous cherchiez."),opts:[
      opt("🌊",T("Motion","Mouvement"),seg("motion",[["full",T("Full","Complet")],["calm",T("Calm","Calme")],["still",T("Still","Immobile")]]),T("Calm slows every movement; Still stops it altogether. This device’s own “reduce motion” is always followed.","Calme ralentit chaque mouvement ; Immobile l’arrête. Le réglage « réduire les animations » de cet appareil est toujours suivi."),"animation reduce motion"),
      opt("🍃",T("Calm results","Résultats calmes"),sw("calmResults",T("Five results to a page, two lines each, no pictures","Cinq résultats par page, deux lignes chacun, sans images")),T("For the days when a full page is too much.","Pour les jours où une page pleine est de trop."),"quiet low energy"),
      opt("🔢",T("Results to a page","Résultats par page"),seg("perPage",[[5,"5"],[10,"10"],[20,"20"]],function(){LV.search.forget();}),T("Pages are numbered and never scroll on without end.","Les pages sont numérotées et ne défilent jamais sans fin."),"page count"),
      opt("🎯",T("What you came for","Ce que vous cherchiez"),sw("pinQuestion",T("Keep the question you started with in view","Garder en vue la question de départ")),T("Your first search becomes the question at the top of the results; change it, or mark it found.","Votre première recherche devient la question en haut des résultats ; modifiez-la, ou marquez-la trouvée."),"intention goal question"),
      opt("⌛",T("Time check","Point sur le temps"),seg("timeCheck",[[0,T("Off","Non")],[15,"15 min"],[25,"25 min"],[45,"45 min"]]),T("A gentle card after this long of searching, asking whether you found it, with a way to put the rest aside.","Une carte douce après ce temps de recherche, pour demander si vous avez trouvé, avec un moyen de mettre le reste de côté."),"timer rabbit hole clepsydra"),
      opt("🚪",T("The welcome card","La carte d’accueil"),sw("door",T("Open with the welcome card","Ouvrir avec la carte d’accueil")),T("Off opens straight to the search.","Désactivée, l’app s’ouvre directement sur la recherche."),"door welcome")]},
    search:{name:T("Search","Recherche"),line:T("Which sources are asked, and in what language.","Quelles sources sont interrogées, et en quelle langue."),opts:[
      opt("📖",T("Encyclopaedia language","Langue de l’encyclopédie"),function(){var s=h("select.field",{style:{width:"auto"},on:{change:function(){LV.set("wikiLang",s.value);LV.search.forget();}}},[["auto",T("Same as Clavis","Comme Clavis")],["en","English"],["fr","Français"],["ht","Kreyòl"],["de","Deutsch"],["es","Español"],["it","Italiano"],["pt","Português"],["nl","Nederlands"],["pl","Polski"],["sv","Svenska"],["ja","日本語"],["zh","中文"],["ar","العربية"],["ru","Русский"]].map(function(o){return h("option",{value:o[0],selected:S.wikiLang===o[0],text:o[1]});}));return s;},T("Wikipedia, its pictures and its facts come in this language.","Wikipédia, ses images et ses faits viennent dans cette langue."),"wikipedia language langue"),
      opt("🛡",T("Safe search","Recherche sûre"),sw("safe",T("Leave out explicit pictures and pages where a source allows it","Écarter les images et pages explicites quand une source le permet"),function(){LV.search.forget();}),"",T("adult explicit","adulte explicite")),
      opt("🗂",T("Tabs on the results","Onglets des résultats"),function(){var g=h("div.srcs");LV.search.TABS.everyday.filter(function(t){return t.id!=="all"&&t.id!=="library";}).forEach(function(t){var c=h("input",{type:"checkbox",checked:S.tabs.indexOf(t.id)>=0,on:{change:function(){var l=S.tabs.filter(function(x){return x!==t.id;});if(c.checked)l.push(t.id);LV.set("tabs",["all"].concat(l.filter(function(x){return x!=="all";})));}}});g.appendChild(h("label",null,[c,h("span",{text:t.ico+" "+T(t.name[0],t.name[1])})]));});return g;},T("The rest stay under More…, one press away.","Les autres restent sous Plus…, à une pression."),"tabs onglets"),
      opt("💬",T("Questions and answers from","Questions et réponses de"),function(){var s=h("select.field",{style:{width:"auto"},on:{change:function(){LV.set("seSite",s.value);LV.search.forget();}}},Object.keys(LV.web.seSites).map(function(k){return h("option",{value:k,selected:S.seSite===k,text:LV.web.seSites[k]});}));return s;},T("The Stack Exchange community the Q&A tab asks.","La communauté Stack Exchange qu’interroge l’onglet Q&R."),"stack exchange"),
      opt("🌐",T("Everyday sources","Sources du quotidien"),function(){return srcList(LV.web.sources);},T("A source switched off is never asked. Each is a public index that answers your browser directly.","Une source désactivée n’est jamais interrogée. Chacune est un index public qui répond directement à votre navigateur."),"sources marginalia wikipedia openverse"),
      opt("🎓",T("Scholarly sources","Sources savantes"),function(){return srcList(LV.scholar.sources);},"",T("sources openalex crossref pubmed doaj","sources openalex crossref pubmed doaj")),
      opt("🔑",T("Keys of your own (optional)","Vos propres clés (facultatif)"),function(){var mk=h("input.field",{type:"text",value:S.marginaliaKey,placeholder:T("Marginalia key (free by e-mail; “public” is used without one)","Clé Marginalia (gratuite par e-mail ; « public » sinon)"),autocomplete:"off"}),
        ok=h("input.field",{type:"text",value:S.openalexKey,placeholder:T("OpenAlex key (free at openalex.org)","Clé OpenAlex (gratuite sur openalex.org)"),autocomplete:"off"}),em=h("input.field",{type:"email",value:S.mailto,placeholder:T("An e-mail for the scholarly indexes’ polite queue (optional)","Un e-mail pour la file prioritaire des index savants (facultatif)"),autocomplete:"off"});
        [[mk,"marginaliaKey"],[ok,"openalexKey"],[em,"mailto"]].forEach(function(p){p[0].addEventListener("change",function(){LV.set(p[1],p[0].value.trim());LV.search.forget();});});
        return h("div",{style:{display:"grid",gap:".45rem"}},[mk,ok,em]);},T("Each stays on this device and is sent only to its own source. Crossref, OpenAlex and PubMed answer faster when they know an e-mail to write to.","Chacune reste sur cet appareil et n’est envoyée qu’à sa propre source. Crossref, OpenAlex et PubMed répondent plus vite quand ils ont un e-mail."),"api key cle email")]},
    data:{name:T("Your data","Vos données"),line:T("What this device keeps, and how to take it with you or let it go.","Ce que cet appareil garde, et comment l’emporter ou le laisser partir."),opts:[
      opt("🕘",T("History","Historique"),sw("history",T("Write down each search and page, on this device only","Noter chaque recherche et page, sur cet appareil seulement")),T("History is what lets you retrace a long search. Paused, nothing new is written.","L’historique permet de retracer une longue recherche. En pause, rien de nouveau n’est noté."),"history privacy"),
      opt("📦",T("Your library","Votre bibliothèque"),function(){return h("div",{style:{display:"flex",gap:".4rem","flex-wrap":"wrap"}},[(!LV.edAllows||LV.edAllows("backup"))?UI.key(T("Export","Exporter"),function(){LV.download("clavis-library-"+new Date().toISOString().slice(0,10)+".json",LV.lib.exportJSON(),"application/json");try{localStorage.setItem("clavis_lastExport",String(Date.now()));}catch(x){}},"small"):null,
        UI.key(T("Open the library","Ouvrir la bibliothèque"),function(){UI.closeSheet();LV.go("library");},"small")]);},T("The export is one file holding everything you keep, with notes and shelves. Import it on another device from the library.","L’export est un seul fichier avec tout ce que vous gardez, notes et étagères comprises. Importez-le sur un autre appareil depuis la bibliothèque."),"export backup sauvegarde"),
      opt("💾",T("Storage","Stockage"),function(){var p=h("span.small.muted",{text:"…"});LV.usage().then(function(u){p.textContent=u?LV.bytes(u.usage)+(u.quota?" / "+LV.bytes(u.quota):""):"–";});
        return h("div",{style:{display:"flex",gap:".5rem","align-items":"center","flex-wrap":"wrap"}},[p,UI.key(T("Ask to keep it safe","Demander de le protéger"),function(){LV.persist().then(function(ok){LV.toast(ok?T("This browser will keep Clavis’s library even when space runs low.","Ce navigateur gardera la bibliothèque de Clavis même quand l’espace manque."):T("This browser decides for itself; installing Clavis as an app usually helps.","Ce navigateur décide lui-même ; installer Clavis comme app aide en général."));});},"small")]);},
        T("Browsers may clear a site’s storage when space is short, unless asked not to.","Les navigateurs peuvent vider le stockage d’un site quand l’espace manque, sauf si on le leur demande."),"quota persist"),
      opt("🧹",T("Answers kept from searches","Réponses gardées des recherches"),function(){return UI.key(T("Clear them","Les effacer"),function(){LV.db.clear("cache").then(function(){LV.search.forget();LV.index.dirty=true;LV.toast(T("Cleared. Your library is untouched.","Effacées. Votre bibliothèque est intacte."));});},"small");},T("These let a search come back with no connection. Clearing them leaves your library as it is.","Elles permettent à une recherche de revenir sans connexion. Les effacer laisse votre bibliothèque telle quelle."),"cache"),
      opt("🔄",T("Refresh","Actualiser"),function(){return UI.key(T("Refresh the app","Actualiser l’app"),function(){location.reload();},"small");},T("If the app glitches or stops answering. Your library, settings and history are kept.","Si l’app se fige ou ne répond plus. Votre bibliothèque, vos réglages et votre historique sont gardés."),"reload glitch"),
      opt("⚠",T("Start again","Tout recommencer"),function(){var k=UI.key(T("Erase everything on this device","Tout effacer sur cet appareil"),function(){if(k.dataset.sure!=="1"){k.dataset.sure="1";k.textContent=T("Erase everything? Press again","Tout effacer ? Appuyez encore");return;}
        Promise.all(["items","cache","history","later","meta"].map(function(s){return LV.db.clear(s);})).then(function(){try{localStorage.removeItem("clavis_settings");}catch(e){}location.reload();});},"small ghost");return k;},
        T("Your library, history and settings are erased. Export first if you want to keep anything.","Votre bibliothèque, votre historique et vos réglages sont effacés. Exportez d’abord si vous voulez garder quelque chose."),"reset erase delete")]}};
  /* build 146, her words (29 November 2026): "I want the search bar to complete searches on a similar scale to duckduckgo and google, loading search
     results 10 at a time"; and "the refinement of discerning between ad like links and reliable results". The whole web (Brave Search with her
     own key, her own SearXNG, or both, her choice), and what becomes of an ad-like link. */
  /* build 164: Clavis as the device's browser (the app on a Mac or Windows asks the computer, the tablet's app asks the tablet; on an iPhone or
     iPad it is said why not yet; on a web page, where it can be) */
  R.search.opts.unshift(opt("🧭",T("Your browser","Votre navigateur","Navigatè ou"),function(){var box=h("div",{style:{display:"grid",gap:".45rem"}}),st=h("p.small",{text:"…"});box.appendChild(st);
    var home=LV.tabs&&LV.tabs.browserHome?LV.tabs.browserHome():"",tab=home==="tablet";
    if(home==="apple"){st.textContent=T("On an iPhone or iPad, Apple lets an app become the browser only once Apple itself has allowed it, which a copy you sign yourself cannot be: links keep opening in Safari, and the pages you find in Clavis open in Clavis’s own browser.","Sur un iPhone ou un iPad, Apple ne laisse une application devenir le navigateur qu’une fois qu’Apple elle-même l’a permis, ce qu’une copie que vous signez vous-même ne peut pas être : les liens s’ouvrent toujours dans Safari, et les pages trouvées dans Clavis s’ouvrent dans le navigateur de Clavis.","Sou yon iPhone oswa yon iPad, Apple kite yon aplikasyon vin navigatè a sèlman lè Apple li menm pèmèt sa, e yon kopi ou siyen tèt ou pa kapab: lyen yo toujou louvri nan Safari, e paj ou jwenn nan Clavis louvri nan navigatè Clavis la.");return box;}
    if(!home||!LV.tabs.defaultBrowser){st.textContent=T("In the Clavis app on a Mac, a Windows computer or a Fire tablet, Clavis can be your browser: every link opens here.","Dans l’application Clavis sur un Mac, un ordinateur Windows ou une tablette Fire, Clavis peut être votre navigateur : chaque lien s’ouvre ici.","Nan aplikasyon Clavis sou yon Mac, yon òdinatè Windows oswa yon tablèt Fire, Clavis ka navigatè ou: chak lyen louvri isit la.");return box;}
    LV.tabs.defaultBrowser(false).then(function(r){if(!r){st.textContent=tab?T("The tablet did not say which browser opens its links.","La tablette n’a pas dit quel navigateur ouvre ses liens.","Tablèt la pa di ki navigatè louvri lyen li yo."):T("The computer did not say which browser opens its links.","L’ordinateur n’a pas dit quel navigateur ouvre ses liens.","Òdinatè a pa di ki navigatè louvri lyen li yo.");return;}
      if(r.is){st.textContent=tab?T("Clavis is this tablet’s browser: every link opens here.","Clavis est le navigateur de cette tablette : chaque lien s’ouvre ici.","Clavis se navigatè tablèt sa a: chak lyen louvri isit la."):T("Clavis is this computer’s browser: every link opens here.","Clavis est le navigateur de cet ordinateur : chaque lien s’ouvre ici.","Clavis se navigatè òdinatè sa a: chak lyen louvri isit la.");return;}
      st.textContent=tab?T("Another browser opens this tablet’s links.","Un autre navigateur ouvre les liens de cette tablette.","Yon lòt navigatè louvri lyen tablèt sa a."):T("Another browser opens this computer’s links.","Un autre navigateur ouvre les liens de cet ordinateur.","Yon lòt navigatè louvri lyen òdinatè sa a.");
      box.appendChild(UI.key(T("Make Clavis my default browser","Faire de Clavis mon navigateur par défaut","Fè Clavis navigatè pa defo mwen"),function(){LV.tabs.defaultBrowser(true).then(function(a){st.textContent=LV.tabs.saidAsked?LV.tabs.saidAsked(a):"";});},"primary"));});
    return box;},T("Make Clavis the browser that opens every link on this device, from any app.","Faire de Clavis le navigateur qui ouvre chaque lien de cet appareil, depuis n’importe quelle application.","Fè Clavis navigatè ki louvri chak lyen sou aparèy sa a, nan nenpòt aplikasyon."),"default browser safari chrome duckduckgo edge links navigateur par défaut"));
  R.search.opts.unshift(opt("🏷",T("Ad-like links","Liens publicitaires","Lyen piblisite"),seg("adLinks",[["down",T("Labelled and moved down","Signalés et placés après","Make epi mete anba")],["hide",T("Left out","Écartés","Retire")]],function(){LV.search.forget();}),
    T("A link that pays the page that sent you, an ad or affiliate network’s address, a coupon or deal site, or a result that says it is sponsored is labelled with its reason and comes after the others; or it is left out, and the results say how many.","Un lien qui paie la page qui vous envoie, l’adresse d’un réseau publicitaire ou d’affiliation, un site de coupons ou de bonnes affaires, ou un résultat qui se dit sponsorisé est signalé avec sa raison et vient après les autres ; ou il est écarté, et les résultats disent combien.","Yon lyen ki peye paj ki voye w la, adrès yon rezo piblisite oswa afilyasyon, yon sit koupon oswa bon afè, oswa yon rezilta ki di se yon reklam, yo make l ak rezon an e li vini apre lòt yo; oswa yo retire l, e rezilta yo di konbyen."),"ads advert affiliate sponsored coupon"));
  R.search.opts.unshift(opt("🌍",T("The whole web","Tout le web","Tout entènèt la"),function(){
      var bk=h("input.field",{type:"password",id:"set-brave",autocomplete:"off",spellcheck:"false",value:S.braveKey||"",placeholder:T("Your Brave Search key","Votre clé Brave Search","Kle Brave Search ou")}),
        sx=h("input.field",{type:"url",id:"set-searx",autocomplete:"off",spellcheck:"false",value:S.searxUrl||"",placeholder:"http://mac-mini.local:8888"}),
        out=h("p.small.muted",{id:"set-ww-state"});
      function state(){var on=LV.search.wholeWeb();return on.length?T("Connected: ","Connecté : ","Konekte: ")+on.map(LV.search.srcName).join(T(" and "," et "," ak ")):T("Not connected yet: Browse asks the open indexes.","Pas encore connecté : Naviguer interroge les index ouverts.","Poko konekte: Navige mande endèks ouvè yo.");}
      function keep(){LV.S.braveKey=bk.value.trim();LV.S.searxUrl=sx.value.trim();LV.save();LV.search.forget();out.textContent=state();}
      bk.addEventListener("change",keep);sx.addEventListener("change",keep);out.textContent=state();
      var test=UI.key(T("Test","Tester","Teste"),function(){keep();var ids=LV.search.wholeWeb();if(!ids.length)return;out.textContent=T("Asking…","Interrogation…","N ap mande…");
        Promise.all(ids.map(function(id){return LV.web.sources[id].run("astrolabe",{page:1,n:10}).then(function(r){return LV.search.srcName(id)+": "+LV.num((r.items||[]).length)+" "+T("results","résultats","rezilta");},
          function(e){return LV.search.srcName(id)+": "+String(e&&e.message||e).slice(0,90);});})).then(function(l){out.textContent=l.join(" · ");});},"small",{id:"set-ww-test"});
      return h("div.ww-set",null,[h("label.small",{"for":"set-brave",text:T("Brave Search key","Clé Brave Search","Kle Brave Search")}),bk,
        h("label.small",{"for":"set-searx",text:T("The address of your SearXNG","L’adresse de votre SearXNG","Adrès SearXNG ou")}),sx,
        h("div.ww-keys",null,[test,UI.link(T("Get a Brave Search key","Obtenir une clé Brave Search","Jwenn yon kle Brave Search"),"https://brave.com/search/api/","small ghost")]),out]);},
    T("Browse searches the whole web ten results at a time, as Google and DuckDuckGo do, with Brave Search (an independent index of billions of pages, with your own key from Brave) and your own SearXNG (on your Mac mini, it asks Google, Bing, DuckDuckGo and others for you), one or both. The key stays in Clavis’s settings, sealed when Clavis is protected; in the Mac and Windows apps Clavis asks them itself, since neither answers a page directly. SearXNG must have its JSON form turned on.","Naviguer cherche dans tout le web dix résultats à la fois, comme Google et DuckDuckGo, avec Brave Search (un index indépendant de milliards de pages, avec votre propre clé de Brave) et votre propre SearXNG (sur votre Mac mini, il interroge Google, Bing, DuckDuckGo et d’autres pour vous), l’un ou les deux. La clé reste dans les réglages de Clavis, scellée quand Clavis est protégé ; dans les apps pour Mac et Windows, Clavis les interroge lui-même, car aucun ne répond directement à une page. Le format JSON de SearXNG doit être activé.","Navige chèche nan tout entènèt la dis rezilta alafwa, jan Google ak DuckDuckGo fè l, ak Brave Search (yon endèks endepandan plizyè milya paj, ak pwòp kle Brave ba ou) ak pwòp SearXNG pa w (sou Mac mini ou, li mande Google, Bing, DuckDuckGo ak lòt pou ou), youn oswa tou de. Kle a rete nan reglaj Clavis, sele lè Clavis pwoteje; nan aplikasyon Mac ak Windows yo, Clavis mande yo li menm, paske okenn pa reponn yon paj dirèkteman. Fòma JSON SearXNG la dwe aktive."),
    "brave searxng google duckduckgo bing index web whole key"));
  /* build 139: Clavis's own browser, or the device's (her words, 28 November 2026: "I want Clavis to have its own browser") */
  R.search.opts.unshift(opt("💡",T("Suggestions as you type","Suggestions pendant la frappe","Sijesyon pandan w ap tape"),seg("suggestWeb",[["off",T("From this device only","De cet appareil seulement","Sou aparèy sa a sèlman")],["wiki",T("Also from Wikipedia","Aussi de Wikipédia","Ak Wikipedya tou")]]),
    T("Your own searches and your library always suggest. With Wikipedia, each letter you type is also sent to Wikipedia, to suggest its articles.","Vos recherches et votre bibliothèque suggèrent toujours. Avec Wikipédia, chaque lettre tapée est aussi envoyée à Wikipédia, pour suggérer ses articles.","Pwòp rechèch ou ak bibliyotèk ou toujou sijere. Ak Wikipedya, chak lèt ou tape voye bay Wikipedya tou, pou l sijere atik li yo."),"autocomplete suggest"));
  /* build 147: on the Mac and Windows, a tab of this window (with the offer of a window of its own), a new window each time, or the browser */
  if(LV.tabs&&LV.tabs.able())R.search.opts.unshift(opt("🖥",T("Pages you open","Pages que vous ouvrez","Paj ou louvri"),seg("pages",[["clavis",T("In a tab","Dans un onglet","Nan yon onglè")],
      ["window",T("In a new window","Dans une nouvelle fenêtre","Nan yon nouvo fenèt")],["outside",T("In your browser","Dans votre navigateur","Nan navigatè w")]]),
    T("In a tab, a result’s page opens beside Clavis in this window, and Clavis offers to give it a window of its own. In a new window, each page opens in a Clavis window of its own. Either way it keeps Clavis’s bar and side buttons. In your browser, it opens in Safari, Edge, Chrome or the device’s own.",
      "Dans un onglet, la page d’un résultat s’ouvre à côté de Clavis dans cette fenêtre, et Clavis propose de lui donner une fenêtre à elle. Dans une nouvelle fenêtre, chaque page s’ouvre dans une fenêtre de Clavis à elle. Dans les deux cas, elle garde la barre et les boutons latéraux de Clavis. Dans votre navigateur, elle s’ouvre dans Safari, Edge, Chrome ou celui de l’appareil.",
      "Nan yon onglè, paj yon rezilta louvri bò kote Clavis nan fenèt sa a, epi Clavis ofri l yon fenèt pa l. Nan yon nouvo fenèt, chak paj louvri nan yon fenèt Clavis pa l. Kèlkeswa jan an, li kenbe ba Clavis la ak bouton akote yo. Nan navigatè w, li louvri nan Safari, Edge, Chrome oswa pa aparèy la."),
    T("browser safari edge chrome pages links window tabs","navigateur safari edge chrome pages liens fenêtre onglets","navigatè safari edge chrome paj lyen fenèt onglè")));
  /* build 148, her words (29 November 2026): "I also want the browser's night mode to be applied to the website that I am on, so I am not looking at a
     super bright screen on dark mode." By night a page in a tab shows its own dark look when its site has one, and is darkened with care when it has not */
  /* build 151, her words (29 November 2026): "the app still ignores the Day/Night settings": the pages follow Clavis both ways; by Day a
     page that stays dark (its site's own dark choice) is lightened with the same care */
  if(LV.tabs&&LV.tabs.able())R.search.opts.unshift(opt("🌓",T("Pages by Day and Night","Pages de jour et de nuit","Paj yo lajounen ak lannwit"),seg("pageDark",[["auto",T("Follow Clavis","Suivent Clavis","Swiv Clavis")],
      ["site",T("As each site offers","Comme chaque site le propose","Jan chak sit ofri l")],["off",T("As they are","Telles quelles","Jan yo ye a")]]),
    T("Follow Clavis: the pages take Clavis’s Dress, on Auto your device’s Day and Night, and a Day or Night chosen above holds. By Night a page with no dark look of its own is darkened with care; by Day a page that stays dark is lightened with care; pictures and videos keep their true colours. As each site offers: only each site’s own looks. As they are: every page as its site made it. Each site’s logo takes its night look too.",
      "Suivent Clavis : les pages prennent l’Ambiance de Clavis, en Auto le Jour et la Nuit de votre appareil, et un Jour ou une Nuit choisi plus haut est gardé. La nuit, une page sans aspect sombre est assombrie avec soin ; le jour, une page qui reste sombre est éclaircie avec soin ; images et vidéos gardent leurs vraies couleurs. Comme chaque site le propose : seulement les aspects propres à chaque site. Telles quelles : chaque page comme son site l’a faite. Le logo de chaque site prend aussi son aspect de nuit.",
      "Swiv Clavis: paj yo pran Limyè Clavis, sou Oto Jou ak Lannwit aparèy ou, epi yon Jou oswa yon Lannwit ou chwazi pi wo a rete. Lannwit, yon paj ki pa gen aparans nwa pa l vin nwa avèk swen; lajounen, yon paj ki rete nwa vin klè avèk swen; foto ak videyo yo kenbe vrè koulè yo. Jan chak sit ofri l: sèlman aparans pwòp chak sit. Jan yo ye a: chak paj jan sit li fè l la. Logo chak sit pran aparans lannwit li tou."),
    T("night dark day light pages websites browser logos auto device","nuit sombre jour clair pages sites navigateur logos auto appareil","lannwit nwa jou klè paj sit navigatè logo oto aparèy")));
  else if(LV.browser())R.search.opts.unshift(opt("🖥",T("Pages you open","Pages que vous ouvrez","Paj ou louvri"),seg("pages",[["clavis",T("In Clavis","Dans Clavis","Nan Clavis")],
      ["outside",T("In your browser","Dans votre navigateur","Nan navigatè w")]]),
    T("In Clavis, a result’s page opens in Clavis’s own browser, with back, forward, reload, its address, Copy link and a way out to your browser. In your browser, it opens in Safari, Edge, Chrome or the device’s own.",
      "Dans Clavis, la page d’un résultat s’ouvre dans le navigateur de Clavis, avec retour, avance, actualiser, son adresse, Copier le lien et un chemin vers votre navigateur. Dans votre navigateur, elle s’ouvre dans Safari, Edge, Chrome ou celui de l’appareil.",
      "Nan Clavis, paj yon rezilta louvri nan navigatè Clavis la, ak retou, avanse, rechaje, adrès li, Kopye lyen an ak yon chemen pou ale nan navigatè w. Nan navigatè w, li louvri nan Safari, Edge, Chrome oswa pa aparèy la."),
    T("browser safari edge chrome pages links window","navigateur safari edge chrome pages liens fenêtre","navigatè safari edge chrome paj lyen fenèt")));
  /* build 133: your university library, as Google Scholar's library links: "Find it @ Oxford" on every paper, or another library's */
  R.search.opts.splice(1,0,opt("🏛",T("Your university library","Votre bibliothèque universitaire","Bibliyotèk inivèsite w"),function(){var box=h("div",{style:{display:"grid",gap:".45rem"}});
      function draw(){LV.clear(box);var cur=S.libLink||"";
        box.appendChild(UI.seg([["",T("None","Aucune","Okenn")],["oxford",T("University of Oxford","Université d’Oxford","Inivèsite Oxford")],["custom",T("Another library","Une autre bibliothèque","Yon lòt bibliyotèk")]],cur,function(v){LV.set("libLink",v);draw();},T("Your university library","Votre bibliothèque universitaire","Bibliyotèk inivèsite w")));
        if(cur==="custom"){var u=h("input.field",{type:"url",id:"set-liburl",value:S.libLinkUrl||"",placeholder:T("Its OpenURL address (its link resolver), starting https://","Son adresse OpenURL (son résolveur de liens), en https://","Adrès OpenURL li (rezolvè lyen li), ki kòmanse ak https://"),autocomplete:"off",spellcheck:"false"}),
            nm=h("input.field",{type:"text",id:"set-libname",value:S.libLinkName||"",placeholder:T("Its name, for the key (Find it at …)","Son nom, pour la touche (Le trouver à …)","Non li, pou bouton an (Jwenn li nan …)")});
          u.addEventListener("change",function(){var v=u.value.trim();if(v&&!/^https:\/\//i.test(v)){LV.toast(T("The address must start with https://","L’adresse doit commencer par https://","Adrès la dwe kòmanse ak https://"));return;}LV.set("libLinkUrl",v);});
          nm.addEventListener("change",function(){LV.set("libLinkName",nm.value.trim());});box.appendChild(u);box.appendChild(nm);}}
      draw();return box;},
    T("As Google Scholar’s library links: each paper gets a key that opens it in your library’s own search, where you sign in once and read it through your university’s subscriptions. University of Oxford: Find it @ Oxford, into SOLO. Another library: the OpenURL address it gives (Zotero lists many). Nothing is sent until you press the key.","Comme les liens de bibliothèque de Google Scholar : chaque article reçoit une touche qui l’ouvre dans la recherche de votre bibliothèque, où vous vous connectez une fois pour le lire par les abonnements de votre université. Université d’Oxford : Find it @ Oxford, dans SOLO. Une autre bibliothèque : l’adresse OpenURL qu’elle donne (Zotero en liste beaucoup). Rien n’est envoyé avant que vous appuyiez sur la touche.","Tankou lyen bibliyotèk Google Scholar yo: chak atik jwenn yon bouton ki louvri l nan rechèch bibliyotèk ou, kote ou konekte yon fwa pou li l pa abònman inivèsite w. Inivèsite Oxford: Find it @ Oxford, nan SOLO. Yon lòt bibliyotèk: adrès OpenURL li bay (Zotero gen yon pakèt). Anyen pa voye avan ou peze bouton an."),
    "library university oxford solo bodleian openurl link resolver find it institution subscription bibliotheque universite"));
  /* build 131: the Author Studio's door (src/studio.js), Troubleshoot first; an edition carries none */
  /* build 162, her words (30 November 2026): "I also don't want the Author Studio to be hidden and buried inside of the "Your data" section in
     the Display and Settings panel, it should at the very least be one of the tabs on the panel and be placed right after the "Your data" tab and
     before the Every setting at once": a room of its own, after Your data */
  if(LV.studio&&LV.studio.allowed())R.studio={name:T("Author Studio","Atelier de l’auteur","Atelye otè a"),
    line:T("The room behind the rooms: Clavis's words, names and look, its checks and your own parts, every change kept and undoable.","La salle derrière les salles : les mots, les noms et l’allure de Clavis, ses contrôles et vos propres éléments, chaque changement gardé et annulable.","Sal ki dèyè sal yo: mo, non ak aparans Clavis, tès li yo ak pwòp pati pa w, chak chanjman kenbe e ou ka anile l."),
    opts:[opt("🖋️",T("Author Studio","Atelier de l’auteur","Atelye otè a"),function(){return h("div",{style:{display:"flex",gap:".4rem","flex-wrap":"wrap"}},[
      UI.key(T("Open the Author Studio","Ouvrir l’atelier de l’auteur","Louvri Atelye otè a"),function(){UI.closeSheet();LV.studio.open("editor");},"small primary",{id:"set-studio"}),
      UI.key(T("Edit words on the page","Modifier les mots sur la page","Chanje mo sou paj la"),function(){UI.closeSheet();LV.studio.open("words");LV.studio.pick(true);},"small",{id:"set-pick"}),
      UI.key(T("Troubleshoot","Dépannage","Depanaj"),function(){UI.closeSheet();LV.studio.open("trouble");},"small",{id:"set-trouble"})]);},
    T("The room behind the rooms. Every word Clavis says, its names, its Menu, its colour and letters, its checks, and your own pages, sections, scripts and styles are yours to change there; every change is kept, listed and undoable.","La salle derrière les salles. Chaque mot que dit Clavis, ses noms, son Menu, sa couleur et ses lettres, ses contrôles, et vos propres pages, sections, scripts et styles sont à vous d’y changer ; chaque changement est gardé, listé et annulable.","Sal ki dèyè sal yo. Chak mo Clavis di, non li yo, Meni li, koulè li ak lèt li, tès li yo, ak pwòp paj, seksyon, script ak stil pa w, se ou ki ka chanje yo la; chak chanjman kenbe, nan lis, e ou ka anile l."),
    "author studio troubleshoot diagnostics errors words names look rewrite rename atelier auteur depannage erreurs mots noms")]};
  function srcList(map){var g=h("div.srcs");Object.keys(map).forEach(function(k){var s=map[k],c=h("input",{type:"checkbox",checked:S.src[k]!==false,on:{change:function(){S.src[k]=c.checked;LV.save();LV.search.forget();}}});
    g.appendChild(h("label",null,[c,h("span",null,[s.name,h("small",{text:T(s.about[0],s.about[1])})])]));});return g;}
  var keys=Object.keys(R);room=room&&R[room]?room:"look";
  keys.forEach(function(k){rooms.appendChild(h("button.key.small",{type:"button",role:"tab","aria-selected":k===room?"true":"false","aria-pressed":k===room?"true":"false",on:{click:function(){room=k;all=false;find.value="";draw();}}},R[k].name));});
  var allKey=UI.key(T("Every setting at once","Tous les réglages"),function(){all=!all;draw();},"small ghost",{id:"set-all"});rooms.appendChild(allKey);
  function row(o){return h("div.opt",null,[h("div.ol",null,[h("span.e",{"aria-hidden":"true",text:o.ico}),o.label]),o.ctl(),o.tip?h("p.tip",{text:o.tip}):null]);}
  function draw(){LV.clear(box);var f=LV.fold(find.value.trim());LV.qsa('[role="tab"]',rooms).forEach(function(b,i){var on=!f&&!all&&keys[i]===room;b.setAttribute("aria-selected",on?"true":"false");b.setAttribute("aria-pressed",on?"true":"false");});
    allKey.setAttribute("aria-pressed",all?"true":"false");
    if(f){line.textContent=T("Settings that match.","Réglages correspondants.");var n=0;keys.forEach(function(k){R[k].opts.forEach(function(o){if(o.words.indexOf(f)>=0){box.appendChild(row(o));n++;}});});if(!n)box.appendChild(h("p.muted",{text:T("No setting has those words.","Aucun réglage n’a ces mots.")}));return;}
    if(all){line.textContent=T("Every setting, room by room.","Tous les réglages, salle par salle.");keys.forEach(function(k){box.appendChild(h("div.eyebrow",{style:{margin:"1rem 0 .2rem"},text:R[k].name}));R[k].opts.forEach(function(o){box.appendChild(row(o));});});return;}
    line.textContent=R[room].line;R[room].opts.forEach(function(o){box.appendChild(row(o));});}
  find.addEventListener("input",draw);draw();
  UI.sheet({title:T("Display and settings","Affichage et réglages"),body:body,focus:".findset",onClose:function(){if(LV.route().path==="search")UI.render();}});};
})();
