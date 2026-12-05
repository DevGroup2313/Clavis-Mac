/* CLAVIS · BRING IN, the reading part (build 185; src/bringin.js keeps what it reads, sealed). Reads what she exported from Google, Chrome, Safari, Firefox, Edge, DuckDuckGo or
   another browser, on this device, and says what it found. Nothing is sent anywhere, and nothing in the files is ever run or shown as
   a page: a title is only ever text, and a link is kept only when it is a web address (http or https).
   What it reads, and where each format is described:
   - bookmarks in the shared "Netscape" format (an .html file), as Chrome, Edge, Brave, Opera, Vivaldi, Firefox, Safari and DuckDuckGo
     export them, and as Google Takeout gives Chrome's (Google's schema reference for Chrome: "exported in Netscape Bookmarks File
     Format"); Safari's Reading List, when it is inside them, goes to Later;
   - Chrome's own Bookmarks file (JSON, "roots": the bar, other and mobile), and Firefox's bookmarks backup (.json);
   - browsing history from Google Takeout (Chrome's history: "Browser History", each with url, title and time_usec, "the UNIX timestamp of
     the visit in microseconds", per Google's schema reference) and from Safari's export (History.json: a "metadata" part whose data_type
     is "history", then "history", each with url, title, time_usec and visit_count, as Chromium's importer reads it);
   - Google searches from Google Takeout's My Activity (JSON: header, title, titleUrl, time; a search is a titleUrl on google's /search
     with its words in q); the HTML form of My Activity is read for its searches too, with their times when they can be read;
   - Chrome's Reading List from Google Takeout (an .html file of links) goes to Later;
   - a .zip of any of these (Google Takeout's, Safari's), read in place: only its index, then only the files Clavis can use.
   What it does not take in, and says so: passwords (a .csv of them is plain text: Clavis reads no more than its first kilobyte, and
   looks only at its first line, to know it for what it is, and says to delete it; build 186 put this sentence right), payment cards (recognised from the first lines, never read further), autofill, extensions,
   settings, and anything else.
   Guards: a file inside a .zip is unpacked as a stream and stopped once it passes 400 MB, so a .zip made to swell cannot fill the memory;
   a text larger than 300 MB is left; folders nest at most 64 deep; a title is at most 300 letters, a link 2,048. At most 200,000
   bookmarks, 2,000,000 visits, 1,000,000 searches and 20,000 for later are taken at once (visits and searches newest first); since
   build 186 what goes past these is counted in left.over, and Bring in names it under "Left aside". */
(function(root){
"use strict";
var R={};
var MAXENTRY=400*1024*1024;          /* a file inside a .zip larger than this, once unpacked, is left (it would not fit in memory) */
var MAXTEXT=300*1024*1024;           /* the largest text read at once */
var CAP={bookmarks:200000,visits:2000000,searches:1000000,later:20000};
var FLOOR=Date.UTC(1991,7,6),UTF=new TextDecoder("utf-8");   /* no web page was visited before the first one (6 August 1991) */

/* ---------- words and links, made safe ---------- */
var ENT={amp:"&",lt:"<",gt:">",quot:"\"",apos:"'",nbsp:" "};
function unent(s){return String(s||"").replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi,function(m,e){
  if(e.charAt(0)==="#"){var n=e.charAt(1).toLowerCase()==="x"?parseInt(e.slice(2),16):parseInt(e.slice(1),10);
    return n>0&&n<0x110000&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):"";}
  var k=ENT[e.toLowerCase()];return k!=null?k:m;});}
/* a title: no tags, no control characters, one line, at most 300 letters */
function title(s){s=unent(String(s||"").replace(/<[^>]*>/g,"")).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g," ").replace(/\s+/g," ").trim();
  return s.length>300?s.slice(0,299)+"…":s;}
/* a link: only a web address (http or https), at most 2,048 letters, never with a name or password written into it */
function link(u){u=unent(String(u||"")).trim();if(!u||u.length>2048)return null;var x;try{x=new URL(u);}catch(e){return null;}
  if(x.protocol!=="http:"&&x.protocol!=="https:")return null;if(!x.hostname)return null;
  x.username="";x.password="";return x.href;}
function host(u){try{return new URL(u).hostname.replace(/^www\./,"");}catch(e){return "";}}
/* a time: milliseconds since 1970, or null when it cannot be right (before the web, or more than a day ahead) */
function when(ms){ms=+ms;if(!isFinite(ms))return null;var now=Date.now();return ms>=FLOOR&&ms<=now+864e5?Math.round(ms):null;}
/* a number that may be seconds, milliseconds or microseconds since 1970 */
function epoch(n){n=+n;if(!isFinite(n)||n<=0)return null;return when(n>1e14?n/1000:n>1e11?n:n*1000);}
/* Chrome's own files count microseconds from 1 January 1601 */
function webkit(n){n=+n;if(!isFinite(n)||n<=0)return null;return when(n/1000-11644473600000);}
function text(u8){var t=UTF.decode(u8);return t.charCodeAt(0)===0xfeff?t.slice(1):t;}
function attr(s,name){var m=new RegExp("\\b"+name+"\\s*=\\s*(\"([^\"]*)\"|'([^']*)'|([^\\s>]+))","i").exec(s);return m?(m[2]!=null?m[2]:m[3]!=null?m[3]:m[4]):null;}

/* ---------- a .zip, read in place ---------- */
function u16(d,o){return d.getUint16(o,true);}
function u32(d,o){return d.getUint32(o,true);}
function u64(d,o){return d.getUint32(o+4,true)*4294967296+d.getUint32(o,true);}
function cp437(b){var s="";for(var i=0;i<b.length;i++)s+=b[i]<128?String.fromCharCode(b[i]):"?";return s;}
R.inflates=function(){try{new DecompressionStream("deflate-raw");return true;}catch(e){return false;}};
/* its index: each file's name, size and where it lies */
R.zipIndex=function(blob){var tail=Math.min(blob.size,65535+22+20);
  return blob.slice(blob.size-tail).arrayBuffer().then(function(buf){var d=new DataView(buf),eo=-1,i;
    for(i=buf.byteLength-22;i>=0;i--)if(u32(d,i)===0x06054b50&&i+22+u16(d,i+20)<=buf.byteLength){eo=i;break;}
    if(eo<0)throw new Error("notzip");
    var cd={n:u16(d,eo+10),size:u32(d,eo+12),off:u32(d,eo+16)};
    if((cd.n===0xffff||cd.size===0xffffffff||cd.off===0xffffffff)&&eo>=20&&u32(d,eo-20)===0x07064b50){var at=u64(d,eo-20+8);
      return blob.slice(at,at+56).arrayBuffer().then(function(b){var e=new DataView(b);if(b.byteLength<56||u32(e,0)!==0x06064b50)throw new Error("notzip");
        return {n:u64(e,32),size:u64(e,40),off:u64(e,48)};});}
    return cd;})
  .then(function(cd){if(cd.size>128*1024*1024||cd.off+cd.size>blob.size)throw new Error("notzip");
    return blob.slice(cd.off,cd.off+cd.size).arrayBuffer().then(function(b){var d=new DataView(b),o=0,out=[];
      while(o+46<=b.byteLength&&u32(d,o)===0x02014b50){var fl=u16(d,o+8),me=u16(d,o+10),cs=u32(d,o+20),us=u32(d,o+24),nl=u16(d,o+28),el=u16(d,o+30),cl=u16(d,o+32),lh=u32(d,o+42);
        var nb=new Uint8Array(b,o+46,Math.min(nl,b.byteLength-o-46)),name=fl&0x800?UTF.decode(nb):(/[\x80-\xff]/.test(String.fromCharCode.apply(null,nb))?cp437(nb):UTF.decode(nb));
        var x=o+46+nl,xe=Math.min(x+el,b.byteLength);
        while(x+4<=xe){var id=u16(d,x),sz=u16(d,x+2);
          if(id===1){var q=x+4;if(us===0xffffffff&&q+8<=xe){us=u64(d,q);q+=8;}if(cs===0xffffffff&&q+8<=xe){cs=u64(d,q);q+=8;}if(lh===0xffffffff&&q+8<=xe){lh=u64(d,q);q+=8;}}
          x+=4+sz;}
        if(!/\/$/.test(name))out.push({name:name,method:me,flags:fl,csize:cs,usize:us,lho:lh});
        o+=46+nl+el+cl;}
      return out;});});};
/* one file from it, unpacked */
R.zipRead=function(blob,e,cap){if(e.flags&1)return Promise.reject(new Error("locked"));if(!cap&&e.usize>MAXENTRY)return Promise.reject(new Error("toolarge"));
  return blob.slice(e.lho,e.lho+30).arrayBuffer().then(function(b){var d=new DataView(b);if(b.byteLength<30||u32(d,0)!==0x04034b50)throw new Error("broken");
    var start=e.lho+30+u16(d,26)+u16(d,28),part=blob.slice(start,start+e.csize);
    if(e.method===0)return (cap?part.slice(0,cap):part).arrayBuffer().then(function(a){return new Uint8Array(a);});
    if(e.method!==8)throw new Error("method");
    if(!R.inflates())throw new Error("noinflate");
    return inflate(part,cap||MAXENTRY,!!cap);});};
/* unpacked as a stream, counted as it comes: past the limit it stops (or, for a first look, it stops there and keeps what it has) */
function inflate(part,limit,head){var rd=part.stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(),bufs=[],n=0;
  function pump(){return rd.read().then(function(r){if(r.done)return;bufs.push(r.value);n+=r.value.byteLength;
    if(n>=limit){try{rd.cancel();}catch(e){}if(!head)throw new Error("toolarge");return;}return pump();});}
  return pump().then(function(){var out=new Uint8Array(Math.min(n,limit)),o=0;for(var i=0;i<bufs.length&&o<out.length;i++){var b=bufs[i].subarray(0,out.length-o);out.set(b,o);o+=b.byteLength;}return out;});}

/* ---------- what each file holds ---------- */
/* bookmarks in the shared format: folders (H3) open lists (DL); a link (A) sits in the list it is in */
function netscape(t,out,src){var re=/<h3\b([^>]*)>([\s\S]*?)<\/h3>|<a\b([^>]*)>([\s\S]*?)<\/a>|<(\/?)dl\b[^>]*>/gi,m,path=[],pend=null,n=0;
  while((m=re.exec(t))){
    if(m[2]!=null){var isRoot=/\b(personal_toolbar_folder|unfiled_bookmarks_folder)\s*=/i.test(m[1]);
      pend={name:isRoot?"":(title(m[2])||""),rl:/com\.apple\.ReadingList/i.test(attr(m[1],"id")||"")};continue;}
    if(m[4]!=null){var u=link(attr(m[3],"href")),inRL=path.some(function(p){return p.rl;});n++;
      if(!u){out.left.notweb++;continue;}
      var o={url:u,title:title(m[4])||host(u),at:epoch(attr(m[3],"add_date")),src:src};
      if(inRL||src.rl){o.folder="";out.later.push(o);}else{o.folder=path.map(function(p){return p.name;}).filter(Boolean).join(" › ");out.bookmarks.push(o);}
      continue;}
    if(m[5]==="/"){path.pop();}else{path.push(pend||{name:"",rl:false});pend=null;}}
  return n;}
/* Chrome's own Bookmarks file */
function chromeBookmarks(j,out,src){var n=0;
  function walk(node,path,depth){if(!node||typeof node!=="object"||depth>64)return;
    if(node.type==="url"){n++;var u=link(node.url);if(!u){out.left.notweb++;return;}
      out.bookmarks.push({url:u,title:title(node.name)||host(u),at:webkit(node.date_added),folder:path.filter(Boolean).join(" › "),src:src});return;}
    if(Array.isArray(node.children))node.children.forEach(function(c){walk(c,path.concat([title(node.name)]),depth+1);});}
  /* the roots (the bar, Other bookmarks, Mobile bookmarks) are the browser's, not folders of hers */
  Object.keys(j.roots||{}).forEach(function(k){var r=j.roots[k];if(r&&typeof r==="object"&&Array.isArray(r.children))r.children.forEach(function(c){walk(c,[],1);});});return n;}
/* Firefox's bookmarks backup */
function firefoxBookmarks(j,out,src){var n=0;
  function walk(node,path,depth){if(!node||typeof node!=="object"||depth>64)return;
    if(node.type==="text/x-moz-place"&&node.uri){if(/^place:/i.test(node.uri))return;n++;var u=link(node.uri);if(!u){out.left.notweb++;return;}
      out.bookmarks.push({url:u,title:title(node.title)||host(u),at:epoch(node.dateAdded),folder:path.filter(Boolean).join(" › "),src:src});return;}
    if(Array.isArray(node.children))node.children.forEach(function(c){walk(c,node.root?path:path.concat([title(node.title)]),depth+1);});}
  walk(j,[],0);return n;}
/* visits: Takeout's Chrome history, or Safari's */
function visits(list,out,src){var n=0;for(var i=0;i<list.length;i++){var r=list[i];if(!r||typeof r!=="object")continue;n++;
    var u=link(r.url);if(!u){out.left.notweb++;continue;}var at=epoch(r.time_usec);if(at==null){out.left.notime++;continue;}
    out.visits.push({url:u,title:title(r.title)||"",at:at,n:+r.visit_count>1?Math.min(+r.visit_count,1e6):0,src:src});}
  return n;}
/* a Google search's words, from its address */
function googleQ(u){var x;try{x=new URL(u);}catch(e){return null;}
  if(!/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/i.test(x.hostname)||x.pathname!=="/search")return null;
  var q=(x.searchParams.get("q")||"").replace(/[\u0000-\u001f\u007f]+/g," ").replace(/\s+/g," ").trim();return q&&q.length<=500?q:null;}
/* where a Google result led (google.com/url?q=...) */
function googleTo(u){var x;try{x=new URL(u);}catch(e){return null;}
  if(!/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/i.test(x.hostname)||x.pathname!=="/url")return null;return link(x.searchParams.get("q")||x.searchParams.get("url")||"");}
/* My Activity in JSON */
function activity(list,out,src){var n=0;for(var i=0;i<list.length;i++){var r=list[i];if(!r||typeof r!=="object")continue;n++;
    var at=when(Date.parse(r.time)),q=r.titleUrl?googleQ(r.titleUrl):null;
    if(q){if(at==null){out.left.notime++;continue;}out.searches.push({q:q,at:at,src:src});continue;}
    var to=r.titleUrl?googleTo(r.titleUrl):null;
    if(to&&at!=null){out.visits.push({url:to,title:title(String(r.title||"").replace(/^Visited\s+/,""))||"",at:at,n:0,src:src});continue;}
    out.left.other++;}
  return n;}
/* My Activity in HTML: each search is a link to Google's /search; its time, when it can be read, follows it */
function activityHtml(t,out,src){var re=/<a\b[^>]*href\s*=\s*"([^"]+)"[^>]*>[\s\S]*?<\/a>([\s\S]{0,400}?)<\/div>/gi,m,n=0;
  while((m=re.exec(t))){var q=googleQ(unent(m[1]));if(!q)continue;n++;
    var lines=unent(m[2].replace(/<br\s*\/?>/gi,"\n").replace(/<[^>]*>/g,"")).split("\n").map(function(s){return s.trim();}).filter(function(s){return /\d{4}/.test(s);});
    var at=null;for(var i=0;i<lines.length&&at==null;i++)at=when(Date.parse(lines[i].replace(/\u202f/g," ").replace(/\s+(GMT|UTC)?[+-]?\d{0,2}:?\d{0,2}$/,"")));
    if(at==null){out.left.notime++;continue;}out.searches.push({q:q,at:at,src:src});}
  return n;}

/* ---------- each file: what it is, then what it holds ---------- */
var TAKEOUT_INDEX=/(^|\/)archive_browser\.html$/i;
/* files that hold nothing to bring and may hold what is private (addresses, cards, settings): known by their names and never read */
var SKIP=/^(autofill|addresses|payment ?cards?|credit ?cards?|device information|extensions?|settings|os settings|search engines|themes|dictionary|sync|apps|tabs|typed ?urls)[^\/]*\.json$/i;
/* what a file's own content says of where it came from wins; the browser she chose names the rest */
R.readOne=function(name,u8,out,hint){var src={file:name,from:""};readIn(name,u8,out,src);if(!src.from)src.from=hint||"";};
function readIn(name,u8,out,src){var lname=String(name||"").toLowerCase(),base=lname.split("/").pop();
  if(u8.length>MAXTEXT){out.files.push({name:name,what:"toolarge"});return;}
  if(TAKEOUT_INDEX.test(lname)){out.files.push({name:name,what:"index"});return;}
  if(/\.(png|jpe?g|gif|webp|ico|svg|pdf|mp[34]|mov|webm|wav|ogg)$/.test(base)){out.files.push({name:name,what:"other"});return;}
  /* a .csv is given here only by its first kilobyte: its first line says whether it holds passwords */
  if(/\.csv$/.test(base)){var first=text(u8.subarray(0,1024)).split(/\r?\n/)[0];out.files.push({name:name,what:/password/i.test(first)||/password|login/i.test(base)?"passwords":"other"});return;}
  if(SKIP.test(base)){out.files.push({name:name,what:/autofill/i.test(base)?"autofill":/extension/i.test(base)?"extensions":/card|payment/i.test(base)?"cards":"other"});return;}
  var head=text(u8.subarray(0,4096)).replace(/^\s+/,"");
  if(/"data_type"\s*:\s*"(payment_cards|extensions|passwords)"/i.test(head)){var dt0=/payment_cards/i.test(head)?"cards":/passwords/i.test(head)?"passwords":"extensions";out.files.push({name:name,what:dt0});return;}
  var t=text(u8);head=t.slice(0,4096).replace(/^\s+/,"");
  if(head.charAt(0)==="{"||head.charAt(0)==="["){var j;try{j=JSON.parse(t);}catch(e){out.files.push({name:name,what:"broken"});return;}
    var n=0,what="other";
    if(j&&!Array.isArray(j)&&Array.isArray(j["Browser History"])){src.from=src.from||"chrome";n=visits(j["Browser History"],out,src);what="history";}
    else if(j&&!Array.isArray(j)&&j.metadata&&typeof j.metadata==="object"){var dt=String(j.metadata.data_type||"").toLowerCase();
      if(/safari/i.test(j.metadata.browser_name||""))src.from=src.from||"safari";
      if(dt==="history"&&Array.isArray(j.history)){n=visits(j.history,out,src);what="history";}
      else what=dt==="payment_cards"?"cards":dt==="extensions"?"extensions":"other";}
    else if(j&&!Array.isArray(j)&&j.roots&&typeof j.roots==="object"){src.from=src.from||"chrome";n=chromeBookmarks(j,out,src);what="bookmarks";}
    else if(j&&!Array.isArray(j)&&(j.type==="text/x-moz-place-container"||j.root==="placesRoot")){src.from=src.from||"firefox";n=firefoxBookmarks(j,out,src);what="bookmarks";}
    else if(Array.isArray(j)&&j.length&&j.some(function(r){return r&&typeof r==="object"&&"header" in r&&"time" in r;})){src.from=src.from||"google";n=activity(j,out,src);what="activity";}
    out.files.push({name:name,what:what,n:n});return;}
  if(/^<!doctype netscape-bookmark-file-1>/i.test(head)||(/<dl\b/i.test(t.slice(0,200000))&&/<dt\b[^>]*>\s*<(a|h3)\b/i.test(t.slice(0,200000)))){
    var rl=/reading.?list/i.test(base);src.rl=rl;var k=netscape(t,out,src);out.files.push({name:name,what:rl?"readinglist":"bookmarks",n:k});return;}
  if(/<html|<!doctype html|<div\b/i.test(head)&&/google\.[a-z.]+\/search\?/i.test(t)){src.from=src.from||"google";var a=activityHtml(t,out,src);out.files.push({name:name,what:"activity",n:a});return;}
  out.files.push({name:name,what:"other"});}

/* ---------- everything she brought: files, and .zips opened in place ---------- */
R.empty=function(){return {bookmarks:[],visits:[],searches:[],later:[],files:[],left:{notweb:0,notime:0,other:0,dup:0,over:0},from:""};};
var USEFUL=/\.(html?|json|csv)$/i;
R.read=function(files,hint,step){var out=R.empty(),list=Array.prototype.slice.call(files||[]),i=0;
  function next(){if(i>=list.length)return Promise.resolve(finish(out));var f=list[i++],name=f.name||"file";if(step)step(name);
    if(/\.zip$/i.test(name)||f.type==="application/zip"){
      return R.zipIndex(f).then(function(ix){var j=0;
        function each(){if(j>=ix.length)return Promise.resolve();var e=ix[j++];
          if(!USEFUL.test(e.name)||/(^|\/)(__macosx|\.)/i.test(e.name)){if(!/\/\.|__macosx/i.test(e.name))out.files.push({name:name+" › "+e.name,what:"other"});return each();}
          if(step)step(e.name);
          return R.zipRead(f,e,/\.csv$/i.test(e.name)?1024:0).then(function(u8){R.readOne(e.name,u8,out,hint);},function(er){out.files.push({name:name+" › "+e.name,what:er&&er.message||"broken"});}).then(each);}
        return each();},function(er){out.files.push({name:name,what:er&&er.message||"notzip"});}).then(next);}
    if(!USEFUL.test(name)){out.files.push({name:name,what:"other"});return next();}
    if(f.size>MAXTEXT){out.files.push({name:name,what:"toolarge"});return next();}
    return (/\.csv$/i.test(name)?f.slice(0,1024):f).arrayBuffer().then(function(a){R.readOne(name,new Uint8Array(a),out,hint);},function(){out.files.push({name:name,what:"broken"});}).then(next);}
  return next();};
/* the same link, visit or search found twice counts once; newest first; within the caps, and what goes past them is counted (build 186) */
function finish(out){var seen=new Set(),b=[];
  function cap(a,n){if(a.length<=n)return a;out.left.over+=a.length-n;return a.slice(0,n);}
  out.bookmarks.forEach(function(o){if(seen.has(o.url)){out.left.dup++;return;}seen.add(o.url);b.push(o);});out.bookmarks=cap(b,CAP.bookmarks);
  seen=new Set();var l=[];out.later.forEach(function(o){if(seen.has(o.url)){out.left.dup++;return;}seen.add(o.url);l.push(o);});out.later=cap(l,CAP.later);
  seen=new Set();var v=[];out.visits.forEach(function(o){var k=o.at+" "+o.url;if(seen.has(k)){out.left.dup++;return;}seen.add(k);v.push(o);});
  out.visits=cap(v.sort(function(x,y){return y.at-x.at;}),CAP.visits);
  seen=new Set();var s=[];out.searches.forEach(function(o){var k=o.at+" "+o.q;if(seen.has(k)){out.left.dup++;return;}seen.add(k);s.push(o);});
  out.searches=cap(s.sort(function(x,y){return y.at-x.at;}),CAP.searches);
  var froms={};[out.bookmarks,out.visits,out.searches,out.later].forEach(function(a){a.forEach(function(o){if(o.src&&o.src.from)froms[o.src.from]=1;});});
  out.from=Object.keys(froms).join(",");
  return out;}
R._={unent:unent,title:title,link:link,epoch:epoch,webkit:webkit,googleQ:googleQ,googleTo:googleTo,CAP:CAP,limit:function(n){var o=MAXENTRY;MAXENTRY=n;return o;}};
root.__cvBringRead=R;
})(typeof window!=="undefined"?window:globalThis);
