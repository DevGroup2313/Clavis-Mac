/* CLAVIS · BRING IN (build 185). Her words (29 November 2026): "I want to be able to export my data from Google, DuckDuckGo and other
   search engines and web browsers and add it to Clavis so that all of my data is in one place and I can continue working with no issues.
   I want my data to be safely stored and not be at risk of being stolen or lost inside of Clavis and its library. I want everything kept
   on my devices and Clavis' Cloud and have everything encrypted end-to-end and have the most amount of protection and security that I
   can possibly get."
   What she brings, from the files her browsers and Google give her (src/bringin_read.js reads them, on this device, and sends nothing):
   - bookmarks become links in her library, each on a shelf named after its top folder, the whole folder kept with it;
   - a reading list goes to For later;
   - the pages she visited and the searches she made are kept under History › Brought in, in sealed parts of a thousand, to look through,
     search and forget. They are kept apart from the history Clavis writes, so that History stays quick however much is brought.
   Only inside a sign-in: every record is sealed as it is written (src/lock.js, AES-256-GCM). Without one, Clavis asks for a sign-in
   first, so that nothing brought in is ever written in plain; if Clavis locks while it writes, it stops at once and says how far it got.
   Never taken in: passwords, payment cards, addresses, extensions and settings. Clavis names such files and says to delete them, since
   a file a browser exports is not sealed. */
(function(){
"use strict";
var LV=window.LV,RD=window.__cvBringRead;if(!LV||!RD)return;
var T=LV.T,h=LV.h,UI=LV.ui,B=LV.bring={},IDX="bi:index",PART=1000;

function sealed(){var k=window.__cvLock;try{return !!(k&&k.state&&k.state().on);}catch(e){return false;}}
function guest(){var k=window.__cvLock;try{return !k||!k.state||k.state().guest;}catch(e){return true;}}
/* a count with its noun in the language she reads (Kreyòl takes no plural) */
function cnt(n,en1,enN,fr1,frN,ht){var l=LV.lang(),f=LV.w1(n,en1,enN);if(f!=null)return f;return LV.num(n)+" "+(l==="fr"?(n<2?fr1:frN):l==="ht"?ht:(n===1?en1:enN));}
/* one step after another, never all at once */
function loop(n,fn){var i=0;function next(){if(i>=n)return Promise.resolve();var k=i++;return Promise.resolve(fn(k)).then(next);}return next();}
/* a few writes side by side, then the next few */
function batch(list,size,fn){return loop(Math.ceil(list.length/size),function(b){return Promise.all(list.slice(b*size,(b+1)*size).map(fn));});}

var NAMES={google:"Google",chrome:"Chrome",safari:"Safari",firefox:"Firefox",edge:"Edge",ddg:"DuckDuckGo",brave:"Brave",opera:"Opera",vivaldi:"Vivaldi"};
function fromName(f){var l=String(f||"").split(",").filter(Boolean).map(function(k){return NAMES[k]||T("another browser","un autre navigateur","yon lòt navigatè");});
  l=l.filter(function(x,i){return l.indexOf(x)===i;});if(!l.length)return T("Another browser","Un autre navigateur","Yon lòt navigatè");
  return l.length===1?l[0]:l.slice(0,-1).join(", ")+T(" and "," et "," ak ")+l[l.length-1];}

/* ---------- what was brought, and where it lies ---------- */
B.list=function(){if(!sealed())return Promise.resolve([]);return LV.db.get("meta",IDX).then(function(r){return r&&Array.isArray(r.list)?r.list:[];}).catch(function(){return [];});};
/* with nothing left in it, the index itself goes, so that forgetting everything leaves no trace */
function saveIndex(list){if(!sealed())return Promise.reject(new Error("locked"));return list.length?LV.db.put("meta",{id:IDX,at:Date.now(),list:list}):LV.db.del("meta",IDX);}
B.part=function(imp,k,i){return LV.db.get("meta","bi:"+imp+":"+k+":"+i).then(function(r){return r&&Array.isArray(r.list)?r.list:[];}).catch(function(){return [];});};
/* a bookmark she has not touched since it came: the same shelf and title, and no note of hers */
function asCame(it){return it&&it.from&&it.from.sig===(it.shelf||"")+"\n"+(it.title||"")&&!it.note;}

/* keeps what was read: want says which parts; step(done,total) as it goes. Resolves with the record of what was kept. */
B.keep=function(got,want,step){
  if(!sealed())return Promise.reject(new Error("unsealed"));
  want=want||{bookmarks:true,later:true,visits:true,searches:true};
  var imp=LV.uid("bi"),at=Date.now(),list=null,total=0,done=0;
  var rec={imp:imp,at:at,from:String(got.from||"").slice(0,80),done:false,
    files:(got.files||[]).slice(0,200).map(function(f){return {name:String(f.name||"").slice(0,200),what:String(f.what||""),n:+f.n||0};}),
    n:{bookmarks:0,had:0,later:0,visits:0,searches:0},parts:{v:0,s:0}};
  ["bookmarks","later","visits","searches"].forEach(function(k){if(want[k])total+=got[k].length;});
  function tick(k){done+=k;if(step)try{step(done,total);}catch(e){}}
  function guard(){if(!sealed())throw new Error("locked");}
  /* each part is named in the index before it is written, so a part cut short by a lock is still found, and forgotten, with the rest */
  function parts(k,src,row){var n=Math.ceil(src.length/PART);
    return loop(n,function(p){guard();var slice=src.slice(p*PART,(p+1)*PART);rec.parts[k]=p+1;
      return saveIndex(list).then(function(){guard();return LV.db.put("meta",{id:"bi:"+imp+":"+k+":"+p,imp:imp,list:slice.map(row)});})
        .then(function(){rec.n[k==="v"?"visits":"searches"]+=slice.length;tick(slice.length);});});}
  return B.list().then(function(l){list=l.slice();list.unshift(rec);return saveIndex(list);})
    .then(function(){return LV.lib.loaded?null:LV.lib.load();})
    .then(function(){return LV.later.load();})
    .then(function(){if(want.visits)return parts("v",got.visits,function(o){return [o.at,o.url,o.title||"",o.n||0];});})
    .then(function(){if(want.searches)return parts("s",got.searches,function(o){return [o.at,o.q];});})
    .then(function(){if(!want.bookmarks)return;var L=LV.lib,fresh=[];
      got.bookmarks.forEach(function(b){var id="u:"+b.url;if(L.byId.has(id)){rec.n.had++;return;}
        var folder=b.folder||"",top=folder.split(" › ")[0]||"",title=b.title||LV.host(b.url);
        fresh.push({id:id,kind:"link",title:title,url:b.url,src:LV.host(b.url),snippet:"",thumb:"",q:"",vet:null,shelf:top,note:"",text:folder,
          at:b.at||at,edited:at,from:{imp:imp,b:b.src&&b.src.from||"",folder:folder,sig:top+"\n"+title}});});
      tick(rec.n.had);
      return batch(fresh,40,function(it){guard();return LV.db.put("items",it).then(function(){L.items.push(it);L.byId.set(it.id,it);rec.n.bookmarks++;tick(1);});})
        .then(function(){return saveIndex(list);});})
    .then(function(){if(!want.later)return;var LA=LV.later,have=new Set(LA.list.map(function(x){return x.url;}).filter(Boolean)),fresh=[];
      got.later.forEach(function(o){if(have.has(o.url)){tick(1);return;}have.add(o.url);fresh.push({id:LV.uid("l"),url:o.url,title:o.title||LV.host(o.url),at:o.at||at,from:{imp:imp}});});
      return batch(fresh,40,function(x){guard();return LV.db.put("later",x).then(function(){LA.list.push(x);rec.n.later++;tick(1);});});})
    .then(function(){guard();rec.done=true;return saveIndex(list);})
    .then(function(){finish();return rec;},function(e){finish();var err=e instanceof Error?e:new Error(String(e));err.rec=rec;
      /* stopped: the record says how far it got; with nothing kept at all, it is not listed */
      if(list&&!rec.n.visits&&!rec.n.searches&&!rec.n.bookmarks&&!rec.n.later)list=list.filter(function(x){return x!==rec;});
      if(sealed()&&list)return saveIndex(list).then(function(){throw err;},function(){throw err;});throw err;});};
/* the library and Later in order again, and told */
function finish(){var L=LV.lib;L.items.sort(function(a,b){return (b.at||0)-(a.at||0);});LV.index.dirty=true;LV.persist();
  if(LV.later.list)LV.later.list.sort(function(a,b){return (b.at||0)-(a.at||0);});LV.emit("library");LV.emit("later");LV.emit("history");}

/* forgets one bringing-in: its pages and searches, and the bookmarks and things for later still as they came (any she changed stay) */
B.forget=function(imp){if(!sealed())return Promise.reject(new Error("unsealed"));var list,rec;
  return B.list().then(function(l){list=l;rec=l.filter(function(x){return x.imp===imp;})[0];if(!rec)return null;
    var ids=[];for(var i=0;i<(rec.parts.v||0);i++)ids.push("bi:"+imp+":v:"+i);for(i=0;i<(rec.parts.s||0);i++)ids.push("bi:"+imp+":s:"+i);
    return batch(ids,20,function(id){return LV.db.del("meta",id);})
      .then(function(){return LV.lib.loaded?null:LV.lib.load();})
      .then(function(){var L=LV.lib,gone=L.items.filter(function(it){return it.from&&it.from.imp===imp&&asCame(it);}),g=new Set(gone.map(function(it){return it.id;}));
        L.items=L.items.filter(function(it){return !g.has(it.id);});g.forEach(function(id){L.byId.delete(id);});
        return batch(gone,40,function(it){return LV.db.del("items",it.id);});})
      .then(function(){return LV.later.load();})
      .then(function(){var LA=LV.later,gone=LA.list.filter(function(x){return x.from&&x.from.imp===imp;});LA.list=LA.list.filter(function(x){return !(x.from&&x.from.imp===imp);});
        return batch(gone,40,function(x){return LV.db.del("later",x.id);});})
      .then(function(){return saveIndex(list.filter(function(x){return x.imp!==imp;}));})
      .then(function(){finish();return rec;});});};

/* ---------- the ways out of each browser ---------- */
function S(id,name,steps){return {id:id,name:name,steps:steps};}
function SOURCES(){return [
  S("google","Google",[
    T("Open takeout.google.com, signed in to your Google account, and press Deselect all.","Ouvrez takeout.google.com, connecté à votre compte Google, et appuyez sur Tout désélectionner.","Louvri takeout.google.com, konekte nan kont Google ou, epi peze Retire tout seleksyon."),
    T("Tick Chrome (your history, bookmarks and reading list, when Chrome kept them in your account) and My Activity (your searches).","Cochez Chrome (votre historique, vos favoris et votre liste de lecture, quand Chrome les gardait dans votre compte) et Mon activité (vos recherches).","Make Chrome (istwa, favori ak lis lekti ou, lè Chrome te kenbe yo nan kont ou) ak Aktivite mwen (rechèch ou yo)."),
    T("If My Activity offers a choice of format, choose JSON; HTML is read too, with fewer times.","Si Mon activité propose un choix de format, choisissez JSON ; le HTML est lu aussi, avec moins d’heures.","Si Aktivite mwen ofri yon chwa fòma, chwazi JSON; HTML li tou, ak mwens lè."),
    T("Export once, as a .zip. Google writes when it is ready; bring the .zip here as it is.","Exportez une fois, en .zip. Google écrit quand il est prêt ; apportez le .zip ici tel quel.","Ekspòte yon fwa, an .zip. Google ekri lè li pare; pote .zip la isit la jan li ye a.")]),
  S("chrome","Chrome",[
    T("Bookmarks: the ⋮ menu › Bookmarks and lists › Bookmark manager, then ⋮ at its top › Export bookmarks. It saves an .html file.","Favoris : le menu ⋮ › Favoris et listes › Gestionnaire de favoris, puis ⋮ en haut › Exporter les favoris. Cela enregistre un fichier .html.","Favori: meni ⋮ › Favori ak lis › Jesyonè favori, epi ⋮ anlè a › Ekspòte favori yo. Sa anrejistre yon fichye .html."),
    T("Chrome does not write your history to a file itself; Google Takeout does, when Chrome kept it in your account (see Google).","Chrome n’écrit pas lui-même votre historique dans un fichier ; Google Takeout le fait, quand Chrome le gardait dans votre compte (voir Google).","Chrome pa ekri istwa ou nan yon fichye li menm; Google Takeout fè l, lè Chrome te kenbe l nan kont ou (gade Google).")]),
  S("safari","Safari",[
    T("On a Mac, in recent Safari: File › Export Browsing Data to File…, tick Bookmarks and History, and save. It makes a .zip; bring it here as it is.","Sur un Mac, dans un Safari récent : Fichier › Exporter les données de navigation dans un fichier…, cochez Signets et Historique, et enregistrez. Cela fait un .zip ; apportez-le ici tel quel.","Sou yon Mac, nan yon Safari resan: Fichye › Ekspòte done navigasyon nan yon fichye…, make Siyè ak Istwa, epi anrejistre. Sa fè yon .zip; pote l isit la jan li ye a."),
    T("In older Safari: File › Export › Bookmarks… saves an .html file, with your Reading List inside.","Dans un Safari plus ancien : Fichier › Exporter › Signets… enregistre un fichier .html, avec votre liste de lecture dedans.","Nan yon Safari ki pi ansyen: Fichye › Ekspòte › Siyè… anrejistre yon fichye .html, ak lis lekti ou ladan l.")]),
  S("firefox","Firefox",[
    T("Bookmarks › Manage bookmarks (the Library window), then Import and Backup › Export Bookmarks to HTML… An .html file; a .json backup is read too.","Marque-pages › Gérer les marque-pages (la fenêtre Bibliothèque), puis Importation et sauvegarde › Exporter des marque-pages au format HTML… Un fichier .html ; une sauvegarde .json est lue aussi.","Makè paj › Jere makè paj yo (fenèt Bibliyotèk la), epi Enpòte ak sovgade › Ekspòte makè paj an HTML… Yon fichye .html; yon sovgad .json li tou."),
    T("Firefox’s history is not among the files Clavis reads.","L’historique de Firefox ne fait pas partie des fichiers que Clavis lit.","Istwa Firefox pa nan fichye Clavis li yo.")]),
  S("edge","Edge",[
    T("Favourites: the … menu › Favourites, then … › Export favourites. It saves an .html file.","Favoris : le menu … › Favoris, puis … › Exporter les favoris. Cela enregistre un fichier .html.","Favori: meni … › Favori, epi … › Ekspòte favori yo. Sa anrejistre yon fichye .html."),
    T("Edge’s history is not among the files Clavis reads.","L’historique d’Edge ne fait pas partie des fichiers que Clavis lit.","Istwa Edge pa nan fichye Clavis li yo.")]),
  S("ddg","DuckDuckGo",[
    T("The DuckDuckGo browser exports its bookmarks as an .html file: look for Export Bookmarks in its menus (where it sits depends on the device and the version).","Le navigateur DuckDuckGo exporte ses favoris en fichier .html : cherchez Exporter les favoris dans ses menus (l’endroit dépend de l’appareil et de la version).","Navigatè DuckDuckGo a ekspòte favori li yo an fichye .html: chèche Ekspòte favori nan meni li yo (kote li ye depann de aparèy la ak vèsyon an)."),
    T("DuckDuckGo’s search keeps no history of your searches, so there are none to bring.","La recherche DuckDuckGo ne garde aucun historique de vos recherches : il n’y en a donc aucune à apporter.","Rechèch DuckDuckGo pa kenbe okenn istwa rechèch ou yo, kidonk pa gen youn pou pote.")]),
  S("other",T("Another browser","Un autre navigateur","Yon lòt navigatè"),[
    T("Brave, Opera, Vivaldi and almost every other browser export their bookmarks as an .html file from the bookmark manager: look for Export bookmarks.","Brave, Opera, Vivaldi et presque tous les autres navigateurs exportent leurs favoris en fichier .html depuis le gestionnaire de favoris : cherchez Exporter les favoris.","Brave, Opera, Vivaldi ak prèske tout lòt navigatè ekspòte favori yo an fichye .html nan jesyonè favori a: chèche Ekspòte favori."),
    T("A Bookmarks file taken from inside a Chrome-like browser’s profile folder is read too.","Un fichier Bookmarks pris dans le dossier de profil d’un navigateur comme Chrome est lu aussi.","Yon fichye Bookmarks ou pran nan dosye pwofil yon navigatè tankou Chrome li tou.")])];}

/* what each file was found to be, in her words */
function whatSay(f){var n=f.n||0;switch(f.what){
  case "bookmarks":return cnt(n,"bookmark","bookmarks","favori","favoris","favori");
  case "history":return cnt(n,"page visited","pages visited","page visitée","pages visitées","paj vizite");
  case "activity":return cnt(n,"Google record","Google records","entrée Google","entrées Google","antre Google");
  case "readinglist":return T("a reading list","une liste de lecture","yon lis lekti");
  case "index":return T("Takeout’s own index, passed over","l’index de Takeout, laissé de côté","endèks Takeout la, yo kite l sou kote");
  case "passwords":return T("passwords: never taken in. This file is not sealed: delete it once you no longer need it.","des mots de passe : jamais importés. Ce fichier n’est pas scellé : supprimez-le dès que vous n’en avez plus besoin.","modpas: yo pa janm antre. Fichye sa a pa sele: efase l depi ou pa bezwen l ankò.");
  case "cards":return T("payment cards: never taken in. This file is not sealed: delete it.","des cartes de paiement : jamais importées. Ce fichier n’est pas scellé : supprimez-le.","kat peman: yo pa janm antre. Fichye sa a pa sele: efase l.");
  case "autofill":return T("addresses and forms: not taken in","des adresses et formulaires : non importés","adrès ak fòmilè: yo pa antre");
  case "extensions":return T("extensions: not taken in","des extensions : non importées","ekstansyon: yo pa antre");
  case "toolarge":return T("too large to read here","trop grand pour être lu ici","twò gwo pou li isit la");
  case "locked":return T("locked with a password: unzip it first","verrouillé par un mot de passe : décompressez-le d’abord","fèmen ak yon modpas: dekonprese l anvan");
  case "method":case "noinflate":return T("packed in a way Clavis cannot open here: unzip it first, then bring the files","compressé d’une façon que Clavis ne peut ouvrir ici : décompressez-le d’abord, puis apportez les fichiers","konprese yon fason Clavis pa ka louvri isit la: dekonprese l anvan, epi pote fichye yo");
  case "notzip":case "broken":return T("could not be read","n’a pas pu être lu","pa t ka li");
  default:return T("nothing Clavis takes in","rien que Clavis importe","anyen Clavis pran");}}
var WARN={passwords:1,cards:1};

/* ---------- the sheet ---------- */
B.open=function(src){
  var body=h("div.bi"),chosen=src||"",got=null;
  function draw(){LV.clear(body);
    if(!sealed()){body.appendChild(h("div.bi-gate",null,[
      h("p",{text:T("Clavis brings in only inside a sign-in, so that everything brought in is sealed on this device as it is kept, and nothing is ever written in plain.","Clavis n’importe que dans une connexion, pour que tout ce qui est importé soit scellé sur cet appareil à mesure qu’il est gardé, et que rien ne soit jamais écrit en clair.","Clavis pote sèlman anndan yon koneksyon, pou tout sa ki antre sele sou aparèy sa a pandan li kenbe l, epi pou anyen pa janm ekri san sele.")}),
      h("p.small.muted",{text:guest()?T("Protect Clavis with a sign-in first, then come back here.","Protégez d’abord Clavis par une connexion, puis revenez ici.","Pwoteje Clavis ak yon koneksyon anvan, epi tounen isit la."):T("Sign in first, then come back here.","Connectez-vous d’abord, puis revenez ici.","Konekte anvan, epi tounen isit la.")}),
      UI.key(guest()?T("Protect Clavis","Protéger Clavis","Pwoteje Clavis"):T("Sign in","Se connecter","Konekte"),function(){UI.closeSheet();if(LV.status)LV.status.open("protect");},"small gold",{id:"bi-signin"})]));return;}
    if(got)return drawFound();
    body.appendChild(h("p.bi-lede",{text:T("Your bookmarks, history and searches from another browser or from Google, read on this device and sealed as they are kept. Nothing is sent anywhere.","Vos favoris, votre historique et vos recherches d’un autre navigateur ou de Google, lus sur cet appareil et scellés à mesure qu’ils sont gardés. Rien n’est envoyé nulle part.","Favori, istwa ak rechèch ou soti nan yon lòt navigatè oswa nan Google, li sou aparèy sa a epi sele pandan yo kenbe yo. Anyen pa voye okenn kote.")}));
    body.appendChild(h("div.eyebrow",{text:T("1 · Where from","1 · D’où","1 · Ki kote")}));
    var keys=h("div.bi-from",{role:"group","aria-label":T("Where from","D’où","Ki kote")}),how=h("ol.bi-steps");
    SOURCES().forEach(function(s){var k=UI.key(s.name,function(){chosen=chosen===s.id?"":s.id;draw();},"small",{"data-src":s.id,"aria-pressed":chosen===s.id?"true":"false"});keys.appendChild(k);
      if(chosen===s.id)s.steps.forEach(function(t){how.appendChild(h("li",{text:t}));});});
    body.appendChild(keys);if(chosen)body.appendChild(how);
    body.appendChild(h("div.eyebrow",{text:T("2 · The files","2 · Les fichiers","2 · Fichye yo")}));
    var fi=h("input",{type:"file",multiple:true,accept:".zip,.html,.htm,.json,.csv,application/zip,text/html,application/json",hidden:true,id:"bi-file",on:{change:function(){var f=Array.prototype.slice.call(fi.files||[]);fi.value="";read(f);}}});
    var drop=h("div.drop.bi-drop",{tabindex:"0",role:"button",id:"bi-drop","aria-label":T("Choose the files you exported","Choisir les fichiers exportés","Chwazi fichye ou te ekspòte yo"),on:{click:function(){fi.click();},keydown:function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click();}},
      dragover:function(e){e.preventDefault();drop.classList.add("over");},dragleave:function(){drop.classList.remove("over");},drop:function(e){e.preventDefault();drop.classList.remove("over");read(Array.prototype.slice.call(e.dataTransfer&&e.dataTransfer.files||[]));}}},
      [h("strong",{text:T("Drop the files here, or press to choose","Déposez les fichiers ici, ou appuyez pour choisir","Lage fichye yo isit la, oswa peze pou chwazi")}),
       h("div.small.muted",{text:T("A Takeout or Safari .zip as it is, bookmarks (.html or .json), history (.json), My Activity (.json or .html).","Un .zip de Takeout ou de Safari tel quel, des favoris (.html ou .json), un historique (.json), Mon activité (.json ou .html).","Yon .zip Takeout oswa Safari jan li ye a, favori (.html oswa .json), istwa (.json), Aktivite mwen (.json oswa .html).")})]);
    body.appendChild(drop);body.appendChild(fi);
    body.appendChild(h("ul.bi-goes",null,[
      h("li",{text:T("Bookmarks become links in your library, each on a shelf named after its top folder.","Les favoris deviennent des liens dans votre bibliothèque, chacun sur une étagère au nom de son dossier principal.","Favori yo tounen lyen nan bibliyotèk ou, chak sou yon etajè ki pote non premye dosye li.")}),
      h("li",{text:T("A reading list goes to For later.","Une liste de lecture va dans Pour plus tard.","Yon lis lekti ale nan Pou pita.")}),
      h("li",{text:T("Pages visited and searches made go to History, under Brought in.","Les pages visitées et les recherches faites vont dans l’Historique, sous Importé.","Paj ou vizite ak rechèch ou fè ale nan Istwa, anba Sa ki antre.")}),
      h("li",{text:T("Passwords, payment cards, addresses and settings are never taken in.","Les mots de passe, cartes de paiement, adresses et réglages ne sont jamais importés.","Modpas, kat peman, adrès ak reglaj pa janm antre.")})]));}
  function read(files){if(!files.length)return;LV.clear(body);var say=h("p.bi-reading",{role:"status","aria-live":"polite",text:T("Reading…","Lecture…","M ap li…")});body.appendChild(say);
    RD.read(files,chosen,function(name){say.textContent=T("Reading ","Lecture de ","M ap li ")+String(name).split("/").pop()+"…";}).then(function(o){got=o;draw();},function(){got=RD.empty();got.files=[{name:"",what:"broken"}];draw();});}
  function drawFound(){var o=got,total=o.bookmarks.length+o.later.length+o.visits.length+o.searches.length;
    body.appendChild(h("div.eyebrow",{text:T("3 · What was found","3 · Ce qui a été trouvé","3 · Sa yo jwenn")}));
    /* each file that holds something, or that needs a word of warning, by name; the rest (a Takeout .zip can hold thousands of photographs) counted on one line */
    var fl=h("ul.bi-files"),rest=0,shown=0;o.files.forEach(function(f){if(f.what==="other"||(shown>=40&&!WARN[f.what])){rest++;return;}shown++;
      var name=String(f.name||"").split(/[\/›]/).pop().trim()||T("a file","un fichier","yon fichye");
      fl.appendChild(h("li"+(WARN[f.what]?".bi-warn":""),{"data-what":f.what},[h("b",{text:name}),h("span",{text:" · "+whatSay(f)})]));});
    if(rest)fl.appendChild(h("li",{"data-what":"rest"},[h("b",{text:cnt(rest,"other file","other files","autre fichier","autres fichiers","lòt fichye")}),h("span",{text:" · "+T("nothing Clavis takes in","rien que Clavis importe","anyen Clavis pran")})]));
    body.appendChild(fl);
    var ticks={},rows=[["bookmarks",cnt(o.bookmarks.length,"bookmark","bookmarks","favori","favoris","favori"),T("into your library","dans votre bibliothèque","nan bibliyotèk ou")],
      ["later",cnt(o.later.length,"page to read","pages to read","page à lire","pages à lire","paj pou li"),T("into For later","dans Pour plus tard","nan Pou pita")],
      ["visits",cnt(o.visits.length,"page visited","pages visited","page visitée","pages visitées","paj vizite"),T("into History","dans l’Historique","nan Istwa")],
      ["searches",cnt(o.searches.length,"search","searches","recherche","recherches","rechèch"),T("into History","dans l’Historique","nan Istwa")]];
    var tl=h("div.bi-take");rows.forEach(function(r){if(!o[r[0]].length)return;var c=h("input",{type:"checkbox",checked:true,"data-k":r[0]});ticks[r[0]]=c;
      tl.appendChild(h("label.bi-row",null,[c,h("b",{text:r[1]}),h("span.small.muted",{text:" "+r[2]})]));});
    if(total)body.appendChild(tl);
    var left=o.left.notweb+o.left.notime+o.left.dup+(o.left.over||0);
    if(left)body.appendChild(h("p.small.muted.bi-left",{text:T("Left aside: ","Laissés de côté : ","Kite sou kote: ")+[o.left.notweb?cnt(o.left.notweb,"link that is not a web address","links that are not web addresses","lien qui n’est pas une adresse web","liens qui ne sont pas des adresses web","lyen ki pa adrès entènèt"):"",
      o.left.notime?cnt(o.left.notime,"entry with no time that can be read","entries with no time that can be read","entrée sans heure lisible","entrées sans heure lisible","antre san lè yo ka li"):"",
      o.left.dup?cnt(o.left.dup,"repeat","repeats","doublon","doublons","doub"):"",
      /* build 186: what goes past the most Clavis takes in at once is named too, never dropped without a word */
      o.left.over?cnt(o.left.over,"entry past the most Clavis takes in at once","entries past the most Clavis takes in at once","entrée au-delà de ce que Clavis prend en une fois","entrées au-delà de ce que Clavis prend en une fois","antre ki depase limit Clavis pran an yon sèl fwa"):""].filter(Boolean).join(", ")+"."}));
    if(!total){body.appendChild(h("p",{text:T("Nothing in these files is something Clavis brings in.","Rien dans ces fichiers n’est quelque chose que Clavis importe.","Anyen nan fichye sa yo pa yon bagay Clavis pote.")}));
      body.appendChild(UI.key(T("Choose other files","Choisir d’autres fichiers","Chwazi lòt fichye"),function(){got=null;draw();},"small",{id:"bi-again"}));return;}
    var go=UI.key(T("Bring them in","Les importer","Pote yo"),function(){var want={};Object.keys(ticks).forEach(function(k){want[k]=ticks[k].checked;});keep(want);},"gold",{id:"bi-go"});
    body.appendChild(h("div.bi-keys",null,[go,UI.key(T("Choose other files","Choisir d’autres fichiers","Chwazi lòt fichye"),function(){got=null;draw();},"small ghost",{id:"bi-again"})]));}
  function keep(want){LV.clear(body);var say=h("p.bi-reading",{role:"status","aria-live":"polite",text:T("Sealing and keeping…","Scellement et rangement…","M ap sele epi kenbe…")}),bar=h("div.bi-bar",null,[h("i")]);body.appendChild(say);body.appendChild(bar);
    B.keep(got,want,function(d,t){say.textContent=T("Sealing and keeping… ","Scellement et rangement… ","M ap sele epi kenbe… ")+LV.num(d)+" / "+LV.num(t);bar.firstChild.style.width=(t?Math.round(100*d/t):100)+"%";})
      .then(function(rec){done(rec,null);},function(e){done(e&&e.rec,e);});}
  function done(rec,err){LV.clear(body);var n=rec?rec.n:{bookmarks:0,had:0,later:0,visits:0,searches:0};
    var parts=[n.bookmarks?cnt(n.bookmarks,"bookmark","bookmarks","favori","favoris","favori"):"",n.later?cnt(n.later,"page for later","pages for later","page pour plus tard","pages pour plus tard","paj pou pita"):"",
      n.visits?cnt(n.visits,"page visited","pages visited","page visitée","pages visitées","paj vizite"):"",n.searches?cnt(n.searches,"search","searches","recherche","recherches","rechèch"):""].filter(Boolean);
    body.appendChild(h("p.bi-done",{id:"bi-done",text:(err?T("Stopped before the end","Arrêté avant la fin","Li kanpe anvan lafen")+(err.message==="locked"?T(": Clavis locked. ",": Clavis s’est verrouillé. ",": Clavis fèmen. "):". ")+(parts.length?T("Kept and sealed so far: ","Gardé et scellé jusqu’ici : ","Sa ki kenbe epi sele jiskaprezan: ")+parts.join(", ")+".":"")
      :(parts.length?T("Brought in and sealed: ","Importé et scellé : ","Antre epi sele: ")+parts.join(", ")+".":T("Nothing new to bring in.","Rien de nouveau à importer.","Pa gen anyen nouvo pou pote.")))}));
    if(n.had)body.appendChild(h("p.small.muted",{text:T(LV.num(n.had)+(n.had===1?" bookmark was":" bookmarks were")+" already in your library, and left as you had them.",
      LV.num(n.had)+(n.had===1?" favori était":" favoris étaient")+" déjà dans votre bibliothèque, et laissés tels quels.",LV.num(n.had)+" favori te deja nan bibliyotèk ou, epi yo rete jan ou te genyen yo.",
      n.had===1?LV.w("{0} bookmark was already in your library, and left as you had it.",1):LV.w("{0} bookmarks were already in your library, and left as you had them.",LV.num(n.had)))}));
    body.appendChild(h("p.bi-warn.small",{id:"bi-delete",text:T("The files you exported are still on this device, and they are not sealed. Delete them once you are sure everything is here.","Les fichiers exportés sont toujours sur cet appareil, et ils ne sont pas scellés. Supprimez-les dès que vous êtes sûr que tout est ici.","Fichye ou te ekspòte yo toujou sou aparèy sa a, epi yo pa sele. Efase yo depi ou sèten tout bagay isit la.")}));
    body.appendChild(h("div.bi-keys",null,[
      UI.key(T("Make a sealed backup","Faire une sauvegarde scellée","Fè yon sovgad sele"),function(){UI.closeSheet();if(LV.status)LV.status.open("keep");},"small gold",{id:"bi-backup"}),
      n.visits||n.searches?UI.key(T("See them in History","Les voir dans l’Historique","Wè yo nan Istwa"),function(){UI.closeSheet();LV.go("history");},"small",{id:"bi-history"}):null,
      n.bookmarks?UI.key(T("Open the library","Ouvrir la bibliothèque","Louvri bibliyotèk la"),function(){UI.closeSheet();LV.go("library");},"small",{id:"bi-library"}):null]));
    got=null;}
  draw();
  UI.sheet({title:T("Bring in from another browser","Importer depuis un autre navigateur","Pote soti nan yon lòt navigatè"),body:body,cls:"bi-sheet"});};

/* ---------- History › Brought in ---------- */
function counts(r){var n=r.n||{};return [n.visits?cnt(n.visits,"page visited","pages visited","page visitée","pages visitées","paj vizite"):"",n.searches?cnt(n.searches,"search","searches","recherche","recherches","rechèch"):"",
  n.bookmarks?cnt(n.bookmarks,"bookmark","bookmarks","favori","favoris","favori"):"",n.later?cnt(n.later,"page for later","pages for later","page pour plus tard","pages pour plus tard","paj pou pita"):""].filter(Boolean).join(" · ")||T("Nothing kept","Rien de gardé","Anyen pa kenbe");}
B.section=function(box,g){B.list().then(function(list){if(g!=null&&UI.stale&&UI.stale(g))return;LV.clear(box);if(!list.length)return;
  box.appendChild(h("div.eyebrow",{text:T("Brought in from other browsers","Importé d’autres navigateurs","Sa ki antre soti nan lòt navigatè")}));
  box.appendChild(h("p.small.muted",{style:{margin:".25rem 0 .7rem"},text:T("Sealed, and kept apart from the history Clavis writes: Clear all history leaves them. Look through each, or forget it.","Scellé, et gardé à part de l’historique qu’écrit Clavis : Effacer tout l’historique le laisse. Parcourez chacun, ou oubliez-le.","Sele, epi kenbe apa istwa Clavis ekri a: Efase tout istwa a kite yo. Gade chak, oswa bliye l.")}));
  list.forEach(function(r){var fg=UI.key(T("Forget it","L’oublier","Bliye l"),function(){if(fg.dataset.sure!=="1"){fg.dataset.sure="1";fg.textContent=T("Forget all it brought? Press again","Oublier tout ce qu’il a apporté ? Appuyez encore","Bliye tout sa li pote? Peze ankò");return;}
      fg.disabled=true;B.forget(r.imp).then(function(){LV.toast(T("Forgotten. Bookmarks you had changed stay in your library.","Oublié. Les favoris que vous aviez changés restent dans votre bibliothèque.","Bliye. Favori ou te chanje yo rete nan bibliyotèk ou."));B.section(box,null);},function(){fg.disabled=false;});},"small ghost",{"data-forget":r.imp});
    box.appendChild(h("div.card.bi-card",{"data-imp":r.imp},[
      h("div.bi-ch",null,[h("b",{text:T("From ","De ","Soti nan ")+fromName(r.from)}),h("span.small.muted",{text:" · "+LV.date(r.at,{day:"numeric",month:"long",year:"numeric"})})]),
      h("p.small",{style:{margin:".3rem 0 .6rem"},text:counts(r)}),
      r.done?null:h("p.small.bi-warn",{text:T("Stopped before the end; what is here is sealed.","Arrêté avant la fin ; ce qui est ici est scellé.","Li kanpe anvan lafen; sa ki la a sele.")}),
      h("div.bi-keys",null,[(r.parts.v||r.parts.s)?UI.key(T("Look through","Parcourir","Gade ladan"),function(){B.look(r);},"small",{"data-look":r.imp}):null,fg])]));});});};

/* looking through one bringing-in: pages or searches, newest first, a hundred at a time; Find looks through every part */
B.look=function(r){var k=r.parts.v?"v":"s",part=0,off=0,rows=[],body=h("div.bi-look"),tabs=h("div.seg",{role:"tablist"}),find=h("input.findset",{type:"search",id:"bi-find",placeholder:T("Find…","Trouver…","Chèche…"),"aria-label":T("Find","Trouver","Chèche")}),
    list=h("ol.trail.bi-list"),nav=h("div.bi-keys"),say=h("p.small.muted",{role:"status","aria-live":"polite"}),gen=0;
  [["v",cnt(r.n.visits||0,"page visited","pages visited","page visitée","pages visitées","paj vizite")],["s",cnt(r.n.searches||0,"search","searches","recherche","recherches","rechèch")]].forEach(function(t){
    if(!r.parts[t[0]])return;tabs.appendChild(h("button.key.small",{type:"button",role:"tab","data-k":t[0],"aria-selected":t[0]===k?"true":"false","aria-pressed":t[0]===k?"true":"false",on:{click:function(){k=t[0];part=0;off=0;find.value="";
      LV.qsa('[role="tab"]',tabs).forEach(function(b){var on=b.getAttribute("data-k")===k;b.setAttribute("aria-selected",on?"true":"false");b.setAttribute("aria-pressed",on?"true":"false");});show();}}},t[1]));});
  body.appendChild(tabs);body.appendChild(find);body.appendChild(say);body.appendChild(list);body.appendChild(nav);
  function row(x){if(k==="s")return h("li.q",null,[h("time",{text:LV.date(x[0],{day:"numeric",month:"short",year:"numeric"})+", "+LV.time(x[0])}),
      h("a",{href:"#/search?"+new URLSearchParams({q:x[1]}).toString(),text:"🔎 "+x[1],on:{click:function(){UI.closeSheet();}}})]);
    /* the reader keeps only web addresses; the link is checked again here, so that nothing but one is ever a link */
    var web=/^https?:\/\//i.test(String(x[1]||""));
    return h("li",null,[h("time",{text:LV.date(x[0],{day:"numeric",month:"short",year:"numeric"})+", "+LV.time(x[0])}),
      web?h("a",{href:x[1],target:"_blank",rel:"noopener noreferrer",title:x[1]},[h("span",{text:x[2]||x[1]}),h("small",{text:" "+LV.host(x[1])})]):h("span",{text:String(x[2]||x[1]||"")})]);}
  function paint(items,more,less){LV.clear(list);LV.clear(nav);items.forEach(function(x){list.appendChild(row(x));});
    if(less)nav.appendChild(UI.key(T("‹ Newer","‹ Plus récent","‹ Pi resan"),less,"small",{id:"bi-newer"}));
    if(more)nav.appendChild(UI.key(T("Older ›","Plus ancien ›","Pi ansyen ›"),more,"small",{id:"bi-older"}));}
  function show(){var my=++gen,q=LV.fold(find.value.trim()),total=r.parts[k];
    if(!q){B.part(r.imp,k,part).then(function(l){if(my!==gen)return;rows=l;var page=l.slice(off,off+100),last=part>=total-1&&off+100>=l.length;
        say.textContent=LV.num(part*PART+off+1)+"–"+LV.num(part*PART+off+page.length)+T(" of "," sur "," sou ")+LV.num(k==="v"?r.n.visits:r.n.searches);
        paint(page,last?null:function(){off+=100;if(off>=rows.length){part++;off=0;}show();},part===0&&off===0?null:function(){off-=100;if(off<0){part--;off=PART-100;}show();});});return;}
    /* Find: every part in turn, until a hundred are found */
    var found=[],p=0;say.textContent=T("Looking…","Recherche…","M ap chèche…");
    loop(total,function(i){if(my!==gen||found.length>=100)return;return B.part(r.imp,k,i).then(function(l){if(my!==gen)return;p=i+1;
        l.forEach(function(x){if(found.length<100&&LV.fold(k==="s"?x[1]:(x[2]+" "+x[1])).indexOf(q)>=0)found.push(x);});});})
      .then(function(){if(my!==gen)return;say.textContent=found.length?cnt(found.length,"found","found","trouvé","trouvés","jwenn")+(found.length>=100?T(" (the first hundred)"," (les cent premiers)"," (premye san yo)"):""):T("Nothing has those words.","Rien n’a ces mots.","Anyen pa gen mo sa yo.");paint(found,null,null);});}
  var ft=0;find.addEventListener("input",function(){clearTimeout(ft);ft=setTimeout(show,220);});
  show();
  UI.sheet({title:T("From ","De ","Soti nan ")+fromName(r.from),body:body,cls:"bi-sheet",focus:"#bi-find"});};
})();
