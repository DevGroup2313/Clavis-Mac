/* CLAVIS · THE SIDE KEYS ON WINDOWS 10 (build 112), as Ingenium's are (modules/r182.js, 25 October 2026).
   Her words (26 November 2026): "The side button emojis have a very dark and harsh black outline around them on one of my HP laptops
   that still runs on Windows 10, please remove it ... and make the button look better and like proper emojis on this laptop as well ...
   so that ... side emoji buttons retain a consistent look no matter what device it is running on."
   Windows 10 draws its emoji with heavy black outlines; Windows 11 draws Microsoft's Fluent emoji, without them. On Windows 10 (and older),
   and only there, the side keys show Microsoft's own flat Fluent drawings of the same emoji (vendor/emoji, MIT licence), so they look as
   they do on Windows 11; a Mac, an iPhone, an iPad and a tablet keep their own. Which Windows it is comes from the browser's own report
   (navigator.userAgentData, platformVersion: Windows 11 reports 13 and above). Each key keeps its name for screen readers; the picture
   says nothing. ?emoji=pics in the address shows the pictures anywhere, to check them. */
(function(){
"use strict";
var D=document,PIC=window.CV_EMOJI||{};
function norm(t){return String(t||"").replace(/️/g,"").trim();}
/* a key's own glyph becomes its picture; when the page writes a new glyph (the moon becomes the sun), it is drawn again */
function dress(span){var t=norm(span.textContent),src=PIC[t];if(!src)return;
  if(span.__cvEmo===t&&span.querySelector("img.cv-emo"))return;span.__cvEmo=t;span.setAttribute("data-emoji",t);
  var im=new Image();im.alt="";im.className="cv-emo";im.draggable=false;im.src=src;span.textContent="";span.appendChild(im);}
function glyphs(key){var out=[];[].forEach.call(key.querySelectorAll(".fg,span"),function(s){if(!s.children.length&&PIC[norm(s.textContent)])out.push(s);});return out;}
var seen=typeof WeakSet==="function"?new WeakSet():null;
function watch(key){if(!seen||seen.has(key))return;seen.add(key);
  try{new MutationObserver(function(){glyphs(key).forEach(dress);}).observe(key,{childList:true,subtree:true,characterData:true});}catch(e){}}
function all(){[].forEach.call(D.querySelectorAll(".fab"),function(k){glyphs(k).forEach(dress);watch(k);});}
function windowsBefore11(){if(/[?&]emoji=pics\b/.test(location.search))return Promise.resolve(true);
  var ua=navigator.userAgent||"";if(!/Windows NT/.test(ua))return Promise.resolve(false);
  if(!/Windows NT 10\.0/.test(ua))return Promise.resolve(true);
  var d=navigator.userAgentData;if(!d||d.platform!=="Windows"||typeof d.getHighEntropyValues!=="function")return Promise.resolve(false);
  return d.getHighEntropyValues(["platformVersion"]).then(function(h){var major=parseInt(String(h&&h.platformVersion||"").split(".")[0],10);
    return isFinite(major)&&major<13;},function(){return false;});}
window.CvEmojiPics={on:false,_:{dress:dress,windowsBefore11:windowsBefore11}};
windowsBefore11().then(function(yes){if(!yes)return;D.documentElement.classList.add("cv-emoji-pics");window.CvEmojiPics.on=true;all();
  /* the side keys are made again when the language or the dress changes: looked at again now and then */
  setInterval(all,2000);if(window.LV&&LV.on){LV.on("dress",function(){setTimeout(all,0);});LV.on("settings",function(){setTimeout(all,0);});}}).catch(function(){});
})();
