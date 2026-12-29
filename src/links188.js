/* CLAVIS · HER LINK RULE (build 188)
   Her words (6 December 2026): "I also want you to underline "Why" and "Fold" dark purple text and make them animated upon hover just
   like the ones from the "Terms and Conditions", that way they all have the same animated and clickable as the rest of the app. Please make
   the fix and adopt this as a rule just like it is done in Ingenium for Clavis so that I don't have to keep making that request and I can
   have full and exact parity throughout the app."
   THE RULE, kept from now on. Every word that can be pressed and is drawn as words alone (no fill, no border and no shadow of its own),
   in colour or already underlined, carries the line of the Terms' "Read it in full" (build 178): underlined in its own colour at 55%,
   1.5px thick, 3px below the letters; under the pointer or the keyboard's focus the line steps down to 5px and thickens to 2px, with the
   app's spring. Its colour never changes (her word on the Terms, 4 December 2026: "I don't want the line to change colours when I hover over
   it"). With Still, or the system's reduced motion, the line steps at once, without its spring, as the Terms' line does.
   As Ingenium's rule (its builds 7.53 and 7.56, module r343): a list in the stylesheet for the words that are parts of a key and not keys of
   their own (the Studio's Why and Fold and its Read and Fold, What's new's Read more and Fold), and this sweep, which looks at every key as it
   is drawn, before the page is painted, and at every key again when the dress changes, so that a key added later has its line too.
   Left as they are, on purpose: keys with a face (raised keys, chips, segments, tabs), lists to choose from, menus and their rows, the code
   editor, Clavis's name and date at the top, the keys whose word is a part with its own line (.cv-ulk), and words in grey ink with no line
   (rows, not links). The links inside an article in the reader take the same line from the stylesheet (an article may hold thousands).
   LV.links: {again(), isWordKey(e)}. */
(function(){
"use strict";
var LV=window.LV;if(!LV||LV.links)return;
var D=document;
/* never a word key: lists to choose from, menus, strips and chips, the code editor, Clavis's name, a key whose part has its own line */
var AROUND='[role="tablist"],[role="menu"],[role="menubar"],[role="listbox"],[role="radiogroup"],.seg,.chips,.cm-editor,.brand,.reader article,[contenteditable="true"]';
var SELF='[role="tab"],[role="option"],[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"],[role="switch"],[role="checkbox"],[aria-pressed],[aria-selected],[aria-current],.cv-ulk';
var KEYS='a[href],button,summary,[role="button"],[role="link"]';
function hsl(c){var m=String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);if(!m)return null;var r=m[1]/255,g=m[2]/255,b=m[3]/255,a=m[4]==null?1:+m[4];
  var mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2;if(mx!==mn){var d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}
  return {h:h,s:s,l:l,a:a};}
/* in colour: Clavis's plum and wisteria by Day and by Night, its gold ink; not its grey inks */
function coloured(c){var x=hsl(c);return !!x&&x.a>=0.6&&x.s>=0.25&&x.l>=0.15&&x.l<=0.9;}
function faced(cs){var bg=hsl(cs.backgroundColor);if(bg&&bg.a>=0.08)return true;if(cs.backgroundImage&&cs.backgroundImage!=="none")return true;
  if(cs.boxShadow&&cs.boxShadow!=="none"&&!/^(rgba\(0, 0, 0, 0\)[^,]*,?\s*)+$/.test(cs.boxShadow))return true;
  var sides=["Top","Right","Bottom","Left"];for(var i=0;i<4;i++){var s=sides[i];if(parseFloat(cs["border"+s+"Width"])>0.4&&cs["border"+s+"Style"]!=="none"){var bc=hsl(cs["border"+s+"Color"]);if(bc&&bc.a>0.12)return true;}}
  return false;}
function pseudoFaced(e){var ps=["::before","::after"];for(var i=0;i<2;i++){var q=getComputedStyle(e,ps[i]);if(q.content&&q.content!=="none"&&q.content!=="normal"&&faced(q))return true;}return false;}
function kidFaced(e){var k=e.firstElementChild,n=0;while(k&&n<8){if(faced(getComputedStyle(k)))return true;k=k.nextElementSibling;n++;}return false;}
/* a word key: words (not a mark alone), text no larger than a heading's, underlined already ("line") or in colour ("colour"), and nothing
   drawn around them. Why a key has its line is kept, so that looking again (by Night, say) does not take the rule's line for the key's own. */
var WHY=new WeakMap();
function wordKey(e){if(e.closest(AROUND)||e.matches(SELF))return false;
  var t=(e.textContent||"").replace(/\s+/g," ").trim();if(!t||!/[A-Za-z\u00c0-\u024f]{2}/.test(t)||t.length>200)return false;
  var cs=getComputedStyle(e);if(cs.display==="contents"||cs.display==="none")return false;if(parseFloat(cs.fontSize)>19)return false;
  var own=e.classList.contains("cv-ul")?WHY.get(e)==="line":/underline/.test(cs.textDecorationLine);
  if(!own&&(t.length>60||!coloured(cs.color)))return false;
  if(faced(cs)||pseudoFaced(e)||kidFaced(e))return false;
  return own?"line":"colour";}
var SEEN=new WeakSet();
function look(e,again){if(!again&&SEEN.has(e))return;SEEN.add(e);
  try{var why=wordKey(e);if(why)WHY.set(e,why);if(!!why!==e.classList.contains("cv-ul"))e.classList.toggle("cv-ul",!!why);}catch(x){}}
function sweep(root,again){if(!root||root.nodeType!==1)return;if(root.matches(KEYS))look(root,again);
  var l=root.querySelectorAll(KEYS);for(var i=0;i<l.length;i++)look(l[i],again);}
/* each key is looked at once, as it is drawn: the watcher answers before the page is painted, so no key shows bare first */
var mo=new MutationObserver(function(recs){for(var i=0;i<recs.length;i++){var a=recs[i].addedNodes;for(var j=0;j<a.length;j++)if(a[j].nodeType===1)sweep(a[j],false);}});
/* by Night the colours are lighter, and a face may come or go: every key is looked at again when the dress or the day's tint changes */
function again(){SEEN=new WeakSet();if(D.body)sweep(D.body,true);}
var mo2=new MutationObserver(function(){again();});
function start(){if(!D.body){D.addEventListener("DOMContentLoaded",start,{once:true});return;}
  sweep(D.body,false);mo.observe(D.body,{childList:true,subtree:true});
  mo2.observe(D.documentElement,{attributes:true,attributeFilter:["data-dress","data-tint-day","data-tint-night","data-paper","data-ground"]});}
start();
LV.links={again:again,isWordKey:function(e){try{return !!wordKey(e);}catch(x){return false;}}};
})();
