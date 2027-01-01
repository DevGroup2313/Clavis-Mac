/* CLAVIS · FIVE MORE LANGUAGES: Spanish, Portuguese, Italian, Dutch and German (build 223), at the owner's word (25 December 2026):
   "Clavis needs to also be translated into the 8 languages of Ingenium, Phaistos and Lakay as well."
   Every line Clavis says is kept with its five translations in one file, src/i18n/five.json, keyed by the English line, so each can be
   read and put right in one place; English, French and Kreyòl stay where they are. tools/build.py writes the lines into the page as six
   plain lists (the English, then one for each language, in the same order), and a list is read only when its language is chosen: in
   English, French and Kreyòl nothing here is unpacked, and nothing waits. This part runs first, before the door (src/lock.js), so the
   door speaks the five languages too.
   A line built from a number, a name or a date holds {0}, {1}… where the values stand, since each language puts them in its own place; a
   counted word that is not simply written after its number holds {n} ("vor {n} Tagen", three days ago). */
(function(W){
"use strict";
if(W.LV_FIVE)return;
var ALL=[["es","Español","es-ES"],["pt","Português","pt-BR"],["it","Italiano","it-IT"],["nl","Nederlands","nl-NL"],["de","Deutsch","de-DE"]],BY={},AT=null,LISTS={};
ALL.forEach(function(x){BY[x[0]]=x;});
function is(l){return typeof l==="string"&&Object.prototype.hasOwnProperty.call(BY,l);}
function read(id){var n=document.getElementById(id);if(!n)return null;try{return JSON.parse(n.textContent);}catch(e){return null;}}
function list(l){if(LISTS[l])return LISTS[l];
  if(!AT){var en=read("lv-five-en");if(!en)return null;AT=new Map();en.forEach(function(s,i){AT.set(s,i);});}
  var a=read("lv-five-"+l);if(a)LISTS[l]=a;return a;}
/* the line in that language, or null where there is none; 0 in a list means it is written as in English */
function word(l,en){if(!is(l)||en==null)return null;var a=list(l);if(!a)return null;var i=AT.get(String(en));if(i===undefined)return null;var w=a[i];return w===0?String(en):w==null?null:w;}
function fill(s,vals){return String(s).replace(/\{(\d)\}/g,function(m,k){return vals[k]==null?m:String(vals[k]);});}
W.LV_FIVE={ids:ALL.map(function(x){return x[0];}),names:ALL.map(function(x){return [x[0],x[1]];}),is:is,
  name:function(l){return is(l)?BY[l][1]:"";},loc:function(l){return is(l)?BY[l][2]:"";},word:word,fill:fill,
  /* the language a device asks for, when it is one of the five ("pt-PT" and "pt-BR" are both Portuguese here) */
  of:function(tag){var l=String(tag||"").slice(0,2).toLowerCase();return is(l)?l:"";}};
})(window);
