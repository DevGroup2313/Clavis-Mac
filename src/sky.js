/* CLAVIS · THE SKY AND THE DAY, AND THE LIVE TIME ON THE TOP BAR.
   Build 177. Her words (29 November 2026): "I want the live time added as a third button to Clavis' top bar, I think that it would really
   benefit the app", and "I want the Sky page and all of its functions to be added from Carpe Diem to Clavis and Ingenium. I want you to make
   clicking on the live time to open up the Sky page panel instead of the Vesta page on both Ingenium and Clavis and Phaistos".
   - The live time is the third key of the simple bar, between Online and the Menu (beside Online on the full bar). It keeps the time zone
     chosen here (the device's own until one is chosen), changes once a minute, and while the Clepsydra's water runs it carries the minutes
     left, as Ingenium's clock does. Pressed, it opens the sky and the day.
   - The sky and the day is Carpe Diem's Sky page (its openSkyPage, cdSetWeather, SKY_MOODS, CD_VIBES, cdSeasonNow, cdSkyHour,
     CD_SKY_COUNTRIES and CD_SKY_TZ), part for part, in Clavis's sheet, tiles and medallions and in its three languages:
       the seven skies (Sunny, Windy, Gloomy, Rainy, Stormy, Hot, Night), each setting the look as Carpe Diem's does (Sunny and Windy: Day
       with full motion; Gloomy, Rainy and Stormy: calm motion; Hot: Day and calm; Night: Night and calm), and the look from before given
       back when the sky is let go; your own skies, each with its mood (Calm, Bright, Dark, Cosy); a sky removed with its × or a right
       click, and the removed ones restored; the season (Auto, or one chosen), the country (which sets the hemisphere) and the hemisphere;
       the time zone; the shape of today (Carpe Diem's day moods, made Clavis's: Research, Reading, Recovery, Deadline) with your own line
       for each; and the season's line for the sky (Carpe Diem's CD_VIBES until build 220, Clavis's own words since).
   - Two rules of Clavis's own, for calm: a sky never stirs a Clavis that Display holds Still, and a look chosen by hand while a sky is
     worn is kept when the sky is let go. The sky's hold on the look can be switched off, and its lines stay. */
/* Build 220. Her words (29 December 2026), said of the sky panels she approved for Ingenium and Phaistos, and kept here as
   Clavis's own: "The sky buttons should also be coloured, they look too plain as just white", "I hate flat and motionless surfaces with
   light purple shading when I hover", and "Please also make sure that the welcome line at the top actually matches the app and is not
   just using Carpe Diem's greetings."
   - Each sky key wears its own colours, by Day light and clear, by Night its own deep twin, with Clavis's brass hairline round it and
     its champagne-rimmed medallion tinted to match; your own skies wear their mood's colours. Under a mouse a key rises and leans toward
     the pointer, and its light follows the pointer; pressed, it seats. The chosen key takes a ring in its own colour, never a lilac wash.
     Display's Still keeps every key still, and Flat keeps them without shadows.
   - The welcome line and the season's line are Clavis's own: "Your desk is ready", the sky said as Clavis says it ("with rain
     outside"), the four shapes of the day in Clavis's words, and thirty-two season lines about searching and finding. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,$=LV.$,UI=LV.ui;
function SP(){return LV.support||{};}

/* ---------- the skies and their medallions ---------- */
var G={
  sunny:'<circle cx="12" cy="12" r="3.8"/><path d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M5.8 18.2l1.5-1.5M16.7 7.3l1.5-1.5"/>',
  windy:'<path d="M3.5 9h10a2.6 2.6 0 1 0-2.6-2.6"/><path d="M3.5 13h14.2a2.6 2.6 0 1 1-2.6 2.6"/><path d="M3.5 17h6.5"/>',
  gloomy:'<path d="M7.2 18.5h9.6a3.9 3.9 0 0 0 .5-7.8 5.4 5.4 0 0 0-10.4 1.3 3.3 3.3 0 0 0 .3 6.5z"/>',
  rainy:'<path d="M7.2 14.6h9.6a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.6 1.2 3 3 0 0 0-.4 6z"/><path d="M8.6 17.6l-.9 2.2M12.4 17.6l-.9 2.2M16.2 17.6l-.9 2.2"/>',
  stormy:'<path d="M7.2 14.2h9.6a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.6 1.2 3 3 0 0 0-.4 6z"/><path d="M12.8 14.2l-2.1 3.4h2.8l-2 3.6"/>',
  hot:'<path d="M10.2 4.8a1.8 1.8 0 0 1 3.6 0v8.6a3.9 3.9 0 1 1-3.6 0z"/><path d="M12 9.4v5.6"/><path d="M17.6 6.2h2.2M17.6 9.2h1.6M17.6 12.2h2.2"/>',
  night:'<path d="M15.2 4.4a7.6 7.6 0 1 0 4.4 12.9 6.4 6.4 0 0 1-4.4-12.9z"/><path d="M18.4 3.6v2.2M17.3 4.7h2.2"/>',
  clear:'<circle cx="12" cy="12" r="7.4" stroke-dasharray="2.3 2.7"/><circle cx="12" cy="12" r="1.2"/>'};
/* your own skies wear their mood's medallion: a sun, two calm waves, a moon, a lamp */
var MG={bright:G.sunny,dark:G.night,
  calm:'<path d="M3.5 10c2 0 2-1.6 4.2-1.6S9.9 10 12 10s2.1-1.6 4.2-1.6S18.4 10 20.5 10"/><path d="M3.5 14.6c2 0 2-1.6 4.2-1.6s2.2 1.6 4.3 1.6 2.1-1.6 4.2-1.6 2.2 1.6 4.3 1.6"/>',
  cosy:'<path d="M8 4.6h8l2.3 6.6H5.7z"/><path d="M12 11.2v6.6"/><path d="M8.4 19.6h7.2"/>'};
function svg(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+p+'</svg>';}
function medal(p,cls){return h("span.cs-medal"+(cls?"."+cls:""),{"aria-hidden":"true",html:'<i class="cs-glyph">'+svg(p)+'</i>'});}

var IDS=["sunny","windy","gloomy","rainy","stormy","hot","night"];
/* what each sky does to the look, as Carpe Diem's cdSetWeather and SKY_MOODS do it (its light theme is Clavis's Day, its night theme Night) */
var LOOK={sunny:{dress:"day",motion:"full"},windy:{dress:"day",motion:"full"},gloomy:{motion:"calm"},rainy:{motion:"calm"},stormy:{motion:"calm"},
  hot:{dress:"day",motion:"calm"},night:{dress:"night",motion:"calm"}};
var MOODS={bright:{dress:"day",motion:"full"},calm:{motion:"calm"},dark:{dress:"night",motion:"calm"},cosy:{dress:"night",motion:"full"}};
function NAMES(){return {sunny:T("Sunny","Soleil","Solèy"),windy:T("Windy","Vent","Van"),gloomy:T("Gloomy","Maussade","Tan gri"),rainy:T("Rainy","Pluie","Lapli"),
  stormy:T("Stormy","Orage","Loraj"),hot:T("Hot","Chaleur","Chalè"),night:T("Night","Nuit","Lannwit")};}
function moodName(k){return ({calm:T("Calm","Paisible","Kalm"),bright:T("Bright","Lumineux","Klere"),dark:T("Dark","Sombre","Fènwa"),cosy:T("Cosy","Feutré","Dous")})[k]||"";}
function own(){var a=LV.S.skyOwn;return Array.isArray(a)?a.filter(function(o){return o&&typeof o.id==="string"&&typeof o.label==="string"&&o.label;}):[];}
function ownOf(id){var a=own();for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null;}
function hidden(){var a=LV.S.skyHidden;return Array.isArray(a)?a.filter(function(x){return LOOK[x];}):[];}
function lookOf(id){if(!id)return null;if(LOOK[id])return LOOK[id];var o=ownOf(id);return o?(MOODS[o.mood]||MOODS.calm):null;}
function current(){var id=LV.S.sky;return typeof id==="string"&&lookOf(id)?id:"";}
function nameOf(id){if(!id)return "";if(LOOK[id])return NAMES()[id];var o=ownOf(id);return o?o.label:"";}
function glyphOf(id){if(LOOK[id])return G[id];var o=ownOf(id);return o?(MG[o.mood]||MG.calm):G.clear;}
/* a sky's effect in a word or two, in Display's own words (Day, Night; Full, Calm) */
function lookShort(lk){if(!lk)return T("Your own look","Votre réglage","Pwòp aparans ou");var a=[];
  if(lk.dress)a.push(lk.dress==="night"?T("Night","Nuit","Lannwit"):T("Day","Jour","Jou"));
  a.push(lk.motion==="full"?T("Full","Complet","Konplè"):T("Calm","Calme","Kalm"));return a.join(" · ");}
function lookLong(lk){if(!lk)return "";var d=lk.dress==="night"?T("Night","Nuit","Lannwit"):lk.dress==="day"?T("Day","Jour","Jou"):"",
  m=lk.motion==="full"?T("full motion","mouvement complet","tout mouvman"):T("calm motion","mouvement calme","mouvman kalm");
  return T("sets ","règle ","mete ")+(d?d+T(", with ",", avec ",", ak ")+m:m);}

/* ---------- the time and the zone (Carpe Diem's cdSkyHour, made a whole clock) ---------- */
var ZONES=["Europe/London","Europe/Paris","Europe/Berlin","Europe/Moscow","America/New_York","America/Chicago","America/Denver","America/Los_Angeles",
  "America/Port-au-Prince","America/Guadeloupe","America/Martinique","America/Sao_Paulo","Asia/Kolkata","Asia/Shanghai","Asia/Tokyo","Australia/Sydney",
  "Pacific/Auckland","Africa/Johannesburg"];
var OKZ={},FMT={};
function zoneOk(z){if(!z||typeof z!=="string"||z.length>64)return false;if(z in OKZ)return OKZ[z];var ok=false;try{new Intl.DateTimeFormat("en-GB",{timeZone:z}).format(0);ok=true;}catch(e){}return (OKZ[z]=ok);}
function zone(){var z=LV.S.skyTz;return zoneOk(z)?z:"";}
function deviceZone(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){return "";}}
var ALLZ=null;function allZones(){if(ALLZ)return ALLZ;ALLZ=[];try{if(typeof Intl.supportedValuesOf==="function")ALLZ=Intl.supportedValuesOf("timeZone").filter(function(z){return typeof z==="string";});}catch(e){}return ALLZ;}
function fmtFor(z){if(z in FMT)return FMT[z];try{FMT[z]=new Intl.DateTimeFormat("en-GB",{timeZone:z,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"});}catch(e){FMT[z]=null;}return FMT[z];}
function partsIn(z,d){d=d||new Date();var f=z?fmtFor(z):null;
  if(f)try{var o={};f.formatToParts(d).forEach(function(p){o[p.type]=p.value;});var p={y:+o.year,mo:+o.month-1,d:+o.day,hr:(+o.hour)%24,mi:+o.minute};
    if(isFinite(p.y)&&isFinite(p.mo)&&isFinite(p.d)&&isFinite(p.hr)&&isFinite(p.mi))return p;}catch(e){}
  return {y:d.getFullYear(),mo:d.getMonth(),d:d.getDate(),hr:d.getHours(),mi:d.getMinutes()};}
function parts(d){return partsIn(zone(),d);}
function clockDate(p){return new Date(p.y,p.mo,p.d,p.hr,p.mi);}   /* a date whose own hands read the zone's hour */
function two(n){return (n<10?"0":"")+n;}
function hmOf(p){try{return clockDate(p).toLocaleTimeString(LV.loc(),{hour:LV.code()==="en-US"?"numeric":"2-digit",minute:"2-digit"});}catch(e){return two(p.hr)+":"+two(p.mi);}}
function hm(){return hmOf(parts());}
function dayKey(p){p=p||parts();return p.y+"-"+two(p.mo+1)+"-"+two(p.d);}
function zoneCity(z){return String(z||"").split("/").pop().replace(/_/g," ");}
function zoneLabel(z){return String(z||"").replace(/_/g," ");}
function setZone(z){LV.S.skyTz=zoneOk(z)?z:"";LV.save();LV.emit("settings","skyTz");paintBar();}

/* ---------- the season (Carpe Diem's cdSeasonNow) ---------- */
var SEASONS=["spring","summer","autumn","winter"],LATIN={spring:"VER",summer:"AESTAS",autumn:"AVTVMNVS",winter:"HIEMS"};
function season(){var s=LV.S.skySeason;if(SEASONS.indexOf(s)>=0)return s;var m=parts().mo,v=(m===11||m<=1)?"winter":m<=4?"spring":m<=7?"summer":"autumn";
  if(LV.S.skyHemi==="south")v={winter:"summer",summer:"winter",spring:"autumn",autumn:"spring"}[v];return v;}
function seasonName(s){return ({spring:T("Spring","Printemps","Prentan"),summer:T("Summer","Été","Ete"),autumn:T("Autumn","Automne","Otòn"),winter:T("Winter","Hiver","Ivè")})[s]||"";}

/* ---------- the country and its hemisphere (Carpe Diem's CD_SKY_COUNTRIES), with its own hour where it keeps one ---------- */
var COUNTRIES=[["GB","north","Europe/London"],["IE","north","Europe/Dublin"],["FR","north","Europe/Paris"],["HT","north","America/Port-au-Prince"],
  ["GP","north","America/Guadeloupe"],["MQ","north","America/Martinique"],["DE","north","Europe/Berlin"],["ES","north","Europe/Madrid"],["IT","north","Europe/Rome"],
  ["US","north",""],["CA","north",""],["CN","north","Asia/Shanghai"],["JP","north","Asia/Tokyo"],["IN","north","Asia/Kolkata"],["MX","north",""],
  ["EG","north","Africa/Cairo"],["NG","north","Africa/Lagos"],["RU","north",""],["NL","north","Europe/Amsterdam"],["SE","north","Europe/Stockholm"],
  ["GR","north","Europe/Athens"],["AU","south",""],["NZ","south","Pacific/Auckland"],["ZA","south","Africa/Johannesburg"],
  ["AR","south","America/Argentina/Buenos_Aires"],["CL","south","America/Santiago"],["UY","south","America/Montevideo"]];
var CN={GB:["United Kingdom","Royaume-Uni","Wayòm Ini"],IE:["Ireland","Irlande","Ilann"],FR:["France","France","Lafrans"],HT:["Haiti","Haïti","Ayiti"],
  GP:["Guadeloupe","Guadeloupe","Gwadloup"],MQ:["Martinique","Martinique","Matinik"],DE:["Germany","Allemagne","Almay"],ES:["Spain","Espagne","Espay"],
  IT:["Italy","Italie","Itali"],US:["United States","États-Unis","Etazini"],CA:["Canada","Canada","Kanada"],CN:["China","Chine","Lachin"],JP:["Japan","Japon","Japon"],
  IN:["India","Inde","Lend"],MX:["Mexico","Mexique","Meksik"],EG:["Egypt","Égypte","Ejip"],NG:["Nigeria","Nigeria","Nijerya"],RU:["Russia","Russie","Larisi"],
  NL:["Netherlands","Pays-Bas","Peyiba"],SE:["Sweden","Suède","Syèd"],GR:["Greece","Grèce","Lagrès"],AU:["Australia","Australie","Ostrali"],
  NZ:["New Zealand","Nouvelle-Zélande","Nouvèl Zelann"],ZA:["South Africa","Afrique du Sud","Lafrik di Sid"],AR:["Argentina","Argentine","Ajantin"],
  CL:["Chile","Chili","Chili"],UY:["Uruguay","Uruguay","Irigwe"]};
function cname(c){var n=CN[c];return n?T(n[0],n[1],n[2]):"";}
function countryOf(c){for(var i=0;i<COUNTRIES.length;i++)if(COUNTRIES[i][0]===c)return COUNTRIES[i];return null;}
function countries(){var loc=LV.loc();return COUNTRIES.map(function(c){return [c[0],cname(c[0])];}).sort(function(a,b){try{return a[1].localeCompare(b[1],loc);}catch(e){return a[1]<b[1]?-1:1;}});}

/* ---------- the lines: the season's line for the sky, and the line that greets the day, in Clavis's own words (build 220) ---------- */
var VIBES={
  winter:{none:["Winter: short days, and long hours for a patient search.","L’hiver : des jours courts, et de longues heures pour une recherche patiente.","Ivè: jou yo kout, e gen anpil lè pou yon rechèch ak pasyans."],
    sunny:["Clear winter sun. Clear light for clear questions.","Un clair soleil d’hiver. Une lumière claire pour des questions claires.","Yon solèy ivè ki klè. Yon limyè klè pou kesyon ki klè."],
    windy:["A cold, windy winter day. Search close to home, and keep warm.","Un jour d’hiver froid et venteux. Cherchez près de chez vous, et restez au chaud.","Yon jou ivè frèt ak anpil van. Chèche pre lakay ou, epi rete kote ki cho."],
    gloomy:["Grey winter skies. One good question, followed slowly, is enough.","Ciel d’hiver gris. Une bonne question, suivie lentement, suffit.","Syèl ivè gri. Yon sèl bon kesyon, ou swiv dousman, ase."],
    rainy:["Cold winter rain. A good day to search what you have already kept.","Une pluie d’hiver froide. Un bon jour pour chercher dans ce que vous avez déjà gardé.","Yon lapli ivè ki frèt. Yon bon jou pou chèche nan sa ou deja kenbe."],
    stormy:["A winter storm outside. Your notes and your sources wait safely on your desk.","Tempête d’hiver dehors. Vos notes et vos sources vous attendent en sûreté sur votre bureau.","Yon tanpèt ivè deyò a. Nòt ou yo ak sous ou yo ap tann ou san danje sou biwo ou."],
    hot:["Strange warmth for winter. If you wonder why, look it up.","Une douceur étrange pour l’hiver. Si vous vous demandez pourquoi, cherchez.","Yon chalè etranj pou ivè. Si ou vle konnen poukisa, chèche l."],
    night:["Winter nights are long. The quiet hours are made for searching deep.","Les nuits d’hiver sont longues. Les heures calmes sont faites pour chercher en profondeur.","Nwit ivè yo long. Lè trankil yo fèt pou chèche byen fon."]},
  spring:{none:["Spring: longer days, and new questions with them.","Le printemps : des jours plus longs, et de nouvelles questions avec eux.","Prentan: jou yo vin pi long, e nouvo kesyon vini avè yo."],
    sunny:["Spring sunshine. A fresh question deserves a fresh search.","Du soleil de printemps. Une question neuve mérite une recherche neuve.","Solèy prentan. Yon kesyon nèf merite yon rechèch nèf."],
    windy:["A windy spring day. Let the wind carry you from one source to the next.","Un jour de printemps venteux. Laissez le vent vous porter d’une source à l’autre.","Yon jou prentan ak anpil van. Kite van an mennen w soti nan yon sous rive nan yon lòt."],
    gloomy:["A grey spring day. Keep to one thread and follow it steadily.","Un jour de printemps gris. Tenez un seul fil et suivez-le d’un pas égal.","Yon jou prentan gri. Kenbe yon sèl fil epi swiv li pa an pa."],
    rainy:["Soft spring rain. A gentle day for sorting what you have found.","Douce pluie de printemps. Un jour tranquille pour trier ce que vous avez trouvé.","Yon lapli prentan dous. Yon jou trankil pou ranje sa ou jwenn."],
    stormy:["Spring thunder. Let it pass while you gather your sources.","Tonnerre de printemps. Laissez-le passer pendant que vous rassemblez vos sources.","Loraj prentan. Kite l pase pandan w ap rasanble sous ou yo."],
    hot:["Heat comes early this spring. Search in the cool of the morning, and rest at noon.","La chaleur arrive tôt ce printemps. Cherchez à la fraîcheur du matin, et reposez-vous à midi.","Chalè a rive bonè prentan sa a. Chèche nan frechè maten an, epi repoze w a midi."],
    night:["Spring nights are mild. Quiet hours suit a slow, careful search.","Les nuits de printemps sont douces. Les heures calmes conviennent à une recherche lente et soignée.","Nwit prentan yo dous. Lè trankil yo bon pou yon rechèch dousman ak atansyon."]},
  summer:{none:["Summer: long light evenings, and time enough to look things up properly.","L’été : de longues soirées claires, et assez de temps pour bien chercher.","Ete: aswè yo long e klere, e gen ase tan pou chèche byen."],
    sunny:["Full summer sun. Find what you need, then go out into the light.","Plein soleil d’été. Trouvez ce qu’il vous faut, puis sortez dans la lumière.","Gwo solèy ete. Jwenn sa ou bezwen, epi soti nan limyè a."],
    windy:["A breezy summer day. Keep the search light and quick today.","Un jour d’été venté. Gardez aujourd’hui une recherche légère et rapide.","Yon jou ete ak bon ti van. Jodi a, kenbe rechèch la lejè e rapid."],
    gloomy:["A grey summer sky. Quiet hours are still good for finding things.","Un ciel d’été gris. Les heures calmes restent bonnes pour trouver.","Yon syèl ete gri. Lè trankil yo toujou bon pou jwenn bagay."],
    rainy:["A rare summer rain. A good day for a long search at your desk.","Une rare pluie d’été. Un bon jour pour une longue recherche à votre bureau.","Yon lapli ete ki ra. Yon bon jou pou yon long rechèch sou biwo ou."],
    stormy:["A sudden summer storm. Let it end, then look again.","Un orage d’été soudain. Laissez-le finir, puis cherchez de nouveau.","Yon loraj ete sanzatann. Kite l fini, epi chèche ankò."],
    hot:["A very hot summer day. Shade and water first. Keep the long searches for the evening.","Une journée d’été très chaude. L’ombre et l’eau d’abord. Gardez les longues recherches pour le soir.","Yon jou ete ki cho anpil. Lonbraj ak dlo an premye. Kenbe long rechèch yo pou aswè."],
    night:["Summer nights are short. Search while it is cool, and rest when the light returns.","Les nuits d’été sont courtes. Cherchez tant qu’il fait frais, et reposez-vous quand la lumière revient.","Nwit ete yo kout. Chèche pandan l fè fre, epi repoze w lè limyè a tounen."]},
  autumn:{none:["Autumn: a fine season for good questions.","L’automne : une belle saison pour les bonnes questions.","Otòn: yon bèl sezon pou bon kesyon."],
    sunny:["Autumn sunshine. Golden light, and sources worth keeping.","Du soleil d’automne. Une lumière dorée, et des sources à garder.","Solèy otòn. Yon limyè koulè lò, ak sous ki merite kenbe."],
    windy:["Wind in the autumn trees. Clear what you do not need, and keep what you found.","Du vent dans les arbres d’automne. Écartez ce qui ne sert pas, et gardez ce que vous avez trouvé.","Van nan pyebwa otòn yo. Retire sa ou pa bezwen, epi kenbe sa ou jwenn."],
    gloomy:["Grey autumn skies. One question at a time, with tea beside it.","Ciel d’automne gris. Une question à la fois, avec du thé à côté.","Syèl otòn gri. Yon kesyon alafwa, ak yon te bò kote w."],
    rainy:["A rainy autumn day. Fine weather for looking things up at length.","Un jour d’automne pluvieux. Un temps idéal pour chercher longuement.","Yon jou otòn ak lapli. Bon tan pou chèche lontan."],
    stormy:["Autumn storms outside. Sort what you found, one thing at a time.","Tempêtes d’automne dehors. Triez ce que vous avez trouvé, une chose à la fois.","Tanpèt otòn deyò a. Ranje sa ou jwenn, yon bagay alafwa."],
    hot:["Warmth returns late in autumn. Open the window, and follow one curious thread while it lasts.","La chaleur revient tard cet automne. Ouvrez la fenêtre, et suivez une piste curieuse tant qu’elle dure.","Chalè a tounen an reta otòn sa a. Louvri fenèt la, epi swiv yon fil ki enteresan pandan l dire."],
    night:["Autumn dark comes early. The best hours for a long search.","La nuit d’automne tombe tôt. Les meilleures heures pour une longue recherche.","Lannwit otòn rive bonè. Pi bon lè pou yon long rechèch."]}};
function vibe(){var v=VIBES[season()]||VIBES.summer,id=current(),r=(LOOK[id]&&v[id])||v.none;return T(r[0],r[1],r[2]);}
/* the shape of today: Carpe Diem's day moods (proposal, reading, recovery, deadline), made Clavis's; chosen for today, gone at midnight */
var SHAPE_IDS=["research","reading","recovery","deadline"];
function SHAPES(){return [["research",T("Research","Recherche","Rechèch")],["reading",T("Reading","Lecture","Lekti")],["recovery",T("Recovery","Récupération","Repo")],["deadline",T("Deadline","Échéance","Dat limit")]];}
function shapeLine(k){return ({research:T("Today, every question finds its key","Aujourd’hui, chaque question trouve sa clé","Jodi a, chak kesyon jwenn kle li"),
  reading:T("Time to read what you have found","Le moment de lire ce que vous avez trouvé","Lè a rive pou li sa ou jwenn"),
  recovery:T("The search can wait today","La recherche peut attendre aujourd’hui","Rechèch la ka tann jodi a"),
  deadline:T("Today one search comes before the rest","Aujourd’hui, une recherche passe avant les autres","Jodi a, yon rechèch pase anvan lòt yo")})[k]||"";}
function shape(){var s=LV.S.dayShape;return s&&typeof s==="object"&&s.d===dayKey()&&SHAPE_IDS.indexOf(s.v)>=0?s.v:"";}
function ownLine(k){var o=LV.S.dayLines,v=o&&typeof o==="object"?o[k]:"";return typeof v==="string"?v.replace(/\s+/g," ").trim().slice(0,120):"";}
function WITH(id){return ({sunny:T("in bright sunshine","sous un beau soleil","anba yon bèl solèy"),windy:T("with the wind outside","avec le vent dehors","ak van an deyò a"),
  gloomy:T("on a grey day","par un jour gris","nan yon jou gri"),rainy:T("with rain outside","avec la pluie dehors","ak lapli deyò a"),
  stormy:T("with a storm outside","avec l’orage dehors","ak loraj la deyò a"),hot:T("on a hot day","par une journée chaude","nan yon jou cho"),
  night:T("in the quiet of the night","dans le calme de la nuit","nan kalm lannwit lan")})[id]||"";}
function greet(){var k=shape(),base=k?(ownLine(k)||shapeLine(k)):T("Your desk is ready","Votre bureau est prêt","Biwo ou pare");
  var id=current(),w=WITH(id);base=base.replace(/[.\s]+$/,"");return w?base+", "+w:id?base+" · "+nameOf(id):base;}

/* ---------- wearing a sky: the look it sets, and the look given back (Carpe Diem's cdSetWeather and cdWeatherPrev) ---------- */
var APPLYING=false;
/* the look from before, kept part by part: the dress (with its hold) and the motion. A part is kept the first time a sky changes it, and
   dropped when she sets that part herself, so letting the sky go gives back only what a sky took, and never undoes her own choice */
function prevOf(){var p=LV.S.skyPrev;return p&&typeof p==="object"?p:null;}
function wear(id){var S=LV.S,lk=S.skyLook===false?null:lookOf(id),ch={},p=prevOf();
  if(lk){p=p||{};
    if(lk.dress){if(!("dress" in p)){p.dress=S.dress;p.hold=S.dressHold||0;p.holdDark=S.dressHoldDark==null?null:S.dressHoldDark;}
      if(S.dress!==lk.dress){S.dress=lk.dress;ch.dress=1;}S.dressHold=0;S.dressHoldDark=null;}
    if(lk.motion&&S.motion!=="still"){if(!("motion" in p))p.motion=S.motion;if(S.motion!==lk.motion){S.motion=lk.motion;ch.motion=1;}}   /* Still stays still */
    S.skyPrev=("dress" in p||"motion" in p)?p:null;}
  else if(p){S.skyPrev=null;
    if("dress" in p){if(p.dress&&p.dress!==S.dress){S.dress=p.dress;ch.dress=1;}S.dressHold=p.hold||0;S.dressHoldDark=p.holdDark==null?null:p.holdDark;}
    if("motion" in p&&p.motion&&p.motion!==S.motion){S.motion=p.motion;ch.motion=1;}}
  return ch;}
function setSky(id){var S=LV.S;id=typeof id==="string"&&lookOf(id)?id:"";S.sky=id;APPLYING=true;
  try{var ch=wear(id);LV.save();LV.dress();if(ch.dress)LV.emit("settings","dress");if(ch.motion)LV.emit("settings","motion");LV.emit("settings","sky");}
  finally{APPLYING=false;}paintBar();return id;}
/* a part of the look chosen by hand while a sky is worn is hers: letting the sky go then leaves that part as she set it */
LV.on("settings",function(k){if(APPLYING)return;var p=prevOf();
  if(p&&(k==="dress"||k==="motion")){if(k==="dress"){delete p.dress;delete p.hold;delete p.holdDark;}else delete p.motion;
    LV.S.skyPrev=("dress" in p||"motion" in p)?p:null;LV.save();}
  if(k==="sky"||k==="skyTz"||k==="skyOwn"||k==="lang")paintBar();});
function removeSky(id){var S=LV.S;if(LOOK[id]){var hd=hidden().slice();if(hd.indexOf(id)<0)hd.push(id);S.skyHidden=hd;}
  else S.skyOwn=own().filter(function(o){return o.id!==id;});
  if(S.sky===id)setSky("");else LV.save();LV.emit("settings","skyOwn");}
function addOwn(label,mood){label=String(label==null?"":label).replace(/\s+/g," ").trim().slice(0,24);if(!label)return null;var a=own().slice();if(a.length>=24)return null;
  var o={id:"own-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),label:label,mood:MOODS[mood]?mood:"calm"};a.push(o);LV.S.skyOwn=a;LV.save();LV.emit("settings","skyOwn");return o;}

/* ---------- the live time on the top bar ---------- */
function barKey(){var k=UI.key([h("span.bt-g",{"aria-hidden":"true"}),h("span.bt-t"),h("span.bt-left"),h("span.bt-short",{"aria-hidden":"true"})],function(){open();},"small bar-time",{id:"bar-time","aria-haspopup":"dialog"});
  paintBar(k);return k;}
function paintBar(k){k=k||$("bar-time");if(!k)return;var id=current(),t=hm(),sp=SP(),run=!!(sp.clepRunning&&sp.clepRunning()),
    left=run&&sp.timerText?sp.timerText():"",short=run&&sp.timerText?sp.timerText(true):"",phase=run&&sp.clepPhase?sp.clepPhase():"";
  var sig=[LV.lang(),id,id?glyphOf(id).length:0,t,left,short,phase,nameOf(id)].join("|");if(k.__sig===sig)return;k.__sig=sig;
  var g=k.querySelector(".bt-g");if(g){g.innerHTML=id?svg(glyphOf(id)):"";if(id)g.removeAttribute("hidden");else g.setAttribute("hidden","");}
  var a=k.querySelector(".bt-t");if(a)a.textContent=t;
  var l=k.querySelector(".bt-left");if(l){l.textContent=left?"\u00b7 "+left:"";if(left)l.removeAttribute("hidden");else l.setAttribute("hidden","");}
  var s=k.querySelector(".bt-short");if(s){s.textContent=short?"\u00b7 "+short:"";if(short)s.removeAttribute("hidden");else s.setAttribute("hidden","");}
  k.setAttribute("data-run",run?(phase==="focus"?"focus":"break"):"0");
  var name=nameOf(id);
  k.setAttribute("data-tip",T("The time. Press it for the sky and the day.","L’heure. Appuyez pour le ciel et la journée.","Lè a. Peze l pou syèl la ak jounen an.")+(name?" · "+name:"")+(left?" · "+T("Clepsydra: ","Clepsydre : ","Klepsid: ")+left:""));
  k.setAttribute("aria-label",T("The time, ","L’heure, ","Lè a, ")+t+(left?", "+left:"")+(name?", "+name:"")+". "+T("Open the sky and the day","Ouvrir le ciel et la journée","Louvri syèl la ak jounen an"));}
/* once a minute, on the minute; a hidden window wakes it as it comes back */
var tmr=0;function schedule(){clearTimeout(tmr);var n=new Date(),ms=60000-(n.getSeconds()*1000+n.getMilliseconds())+40;tmr=setTimeout(function(){paintBar();if(box&&box.isConnected)face();schedule();},ms);}
document.addEventListener("visibilitychange",function(){if(!document.hidden){paintBar();schedule();}});
schedule();

/* ---------- the sheet: the sky and the day ---------- */
var box=null;
/* build 220: under a mouse a sky key leans toward the pointer and its light follows it, once a frame at most */
var lk=null,lq=null,lf=0;
function still(){return document.documentElement.getAttribute("data-motion")==="still";}
function lean(){lf=0;var k=lk,p=lq;if(!k||!p||!k.isConnected)return;var r=k.getBoundingClientRect();if(!r.width||!r.height)return;
  var x=Math.max(0,Math.min(1,(p.x-r.left)/r.width)),y=Math.max(0,Math.min(1,(p.y-r.top)/r.height));
  k.style.setProperty("--rx",((0.5-y)*9).toFixed(2)+"deg");k.style.setProperty("--ry",((x-0.5)*9).toFixed(2)+"deg");
  k.style.setProperty("--mx",(x*100).toFixed(1)+"%");k.style.setProperty("--my",(y*100).toFixed(1)+"%");}
function unlean(k){if(!k)return;["--rx","--ry","--mx","--my"].forEach(function(v){k.style.removeProperty(v);});}
function leanOn(el){
  el.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse"||still())return;var k=e.target.closest?e.target.closest(".sky-tile"):null;
    if(k!==lk){unlean(lk);lk=k;}if(!k)return;lq={x:e.clientX,y:e.clientY};if(!lf)lf=requestAnimationFrame(lean);});
  el.addEventListener("pointerleave",function(){unlean(lk);lk=null;});}
function motto(){return LV.latinDate(clockDate(parts()))+" · "+LATIN[season()];}
function dateLine(){var d=clockDate(parts()),s="";try{s=LV.date(d,{weekday:"long",day:"numeric",month:"long",year:"numeric"});}catch(e){}
  s=s?s.charAt(0).toUpperCase()+s.slice(1):"";var z=zone()||deviceZone();return s+(z?" · "+zoneCity(z):"");}
function faceEl(){var id=current();
  return h("div.sky-face",{id:"sky-face"},[medal(glyphOf(id),"sky-big"),h("div.sky-fw",null,[h("div.sky-time",{id:"sky-time",text:hm()}),h("div.sky-date",{id:"sky-date",text:dateLine()})]),
    h("p.sky-greet",{id:"sky-greet",text:greet()}),h("p.sky-vibe",{id:"sky-vibe",text:vibe()})]);}
function face(){var set=function(i,v){var e=$(i);if(e&&e.textContent!==v)e.textContent=v;};set("sky-time",hm());set("sky-date",dateLine());set("sky-greet",greet());set("sky-vibe",vibe());set("sky-motto",motto());}
function tile(id,name,line,tip,glyph,on,i,remove,sk){
  var k=UI.key([medal(glyph),h("span.cs-tt",null,[h("b",{text:name}),h("small",{text:line})])],function(){setSky(on&&id?"":id);draw(k.id);},"cs-tile sky-tile",
    {id:"sky-"+(id||"none"),"aria-pressed":on?"true":"false","data-tip":tip,"data-sky":sk||id||"none",style:{"--i":String(i)}});
  if(!remove)return h("div.sky-cell",null,[k]);
  k.addEventListener("contextmenu",function(e){e.preventDefault();removeSky(id);draw("sky-tiles");});
  var x=h("button.sky-x",{type:"button","aria-label":remove+": "+name,"data-tip":remove,
    on:{click:function(e){e.stopPropagation();removeSky(id);draw("sky-tiles");}},html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17"/></svg>'});
  return h("div.sky-cell",null,[k,x]);}
function skiesEl(){var cur=current(),hd=hidden(),names=NAMES(),i=0,cells=[];
  cells.push(tile("",T("No sky","Aucun ciel","Pa gen syèl"),T("Your own look","Votre réglage","Pwòp aparans ou"),T("No sky: Clavis keeps the look you set in Display","Aucun ciel : Clavis garde l’apparence réglée dans Affichage","Pa gen syèl: Clavis kenbe aparans ou regle nan Afichaj"),G.clear,!cur,i++,null,"none"));
  IDS.forEach(function(id){if(hd.indexOf(id)>=0)return;cells.push(tile(id,names[id],lookShort(LOOK[id]),names[id]+": "+lookLong(LOOK[id]),G[id],cur===id,i++,T("Remove this sky","Retirer ce ciel","Retire syèl sa a"),id));});
  own().forEach(function(o){var lk=MOODS[o.mood]||MOODS.calm;cells.push(tile(o.id,o.label,moodName(o.mood)||moodName("calm"),o.label+": "+lookLong(lk),MG[o.mood]||MG.calm,cur===o.id,i++,T("Delete this sky","Supprimer ce ciel","Efase syèl sa a"),MOODS[o.mood]?o.mood:"calm"));});
  var kids=[h("div.cs-gh.sky-gh",null,[h("span",{text:T("The sky","Le ciel","Syèl la")})]),
    h("div.cs-tiles.sky-tiles",{id:"sky-tiles",role:"group","aria-label":T("The sky","Le ciel","Syèl la")},cells),
    h("p.cs-tip",{text:T("Press a sky to wear it, and press it again to let it go. Its × or a right click removes it from the list.","Appuyez sur un ciel pour le porter, et encore pour le quitter. Son × ou un clic droit le retire de la liste.","Peze yon syèl pou mete l, epi peze l ankò pou kite l. × li a oswa yon klik dwat retire l nan lis la.")})];
  if(hd.length)kids.push(h("div.st-keys",null,[UI.key(T("Restore removed skies","Restaurer les ciels retirés","Remete syèl ou te retire yo"),function(){LV.S.skyHidden=[];LV.save();LV.emit("settings","skyOwn");draw("sky-tiles");},"small",{id:"sky-restore"})]));
  return h("section.sky-part",{id:"sky-skies"},kids);}
function ownEl(){var mood="calm";
  var inp=h("input.field",{id:"sky-own-in",type:"text",maxlength:"24",autocomplete:"off",spellcheck:"true",
    placeholder:T("Your own sky (mist, snow…)","Votre propre ciel (brume, neige…)","Pwòp syèl pa w (bwouya, nèj…)"),"aria-label":T("Name your own sky","Nommez votre propre ciel","Bay pwòp syèl ou yon non")});
  var seg=UI.seg([["calm",moodName("calm")],["bright",moodName("bright")],["dark",moodName("dark")],["cosy",moodName("cosy")]],mood,function(v){mood=v;},T("Its mood","Son humeur","Atitid li"));seg.id="sky-own-mood";
  function add(){var o=addOwn(inp.value,mood);if(!o){inp.focus();return;}inp.value="";setSky(o.id);draw("sky-"+o.id);}
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();add();}});
  return h("section.sky-part.cs-pane",{id:"sky-own"},[h("h3.cs-h",{text:T("Your own sky","Votre propre ciel","Pwòp syèl pa w")}),
    h("div.sky-own-row",null,[inp,UI.key(T("Add","Ajouter","Ajoute"),add,"small",{id:"sky-own-add"})]),
    h("div.cs-choice",null,[h("div.cs-ch-l",{text:T("Its mood","Son humeur","Atitid li")}),seg,
      h("p.cs-tip",{text:T("Calm slows the motion. Bright is Day. Dark is Night and calm. Cosy is Night.","Paisible ralentit le mouvement. Lumineux, c’est le Jour. Sombre, la Nuit au calme. Feutré, la Nuit.","Kalm ralanti mouvman an. Klere se Jou. Fènwa se Lannwit ak kalm. Dous se Lannwit.")})])]);}
function seasonTip(){return SEASONS.indexOf(LV.S.skySeason)>=0?T("Chosen by you. Auto would follow the month and the hemisphere.","Choisie par vous. Auto suivrait le mois et l’hémisphère.","Se ou ki chwazi l. Oto ta swiv mwa a ak emisfè a.")
  :T("Auto follows the month and the hemisphere: now, ","Auto suit le mois et l’hémisphère : en ce moment, ","Oto swiv mwa a ak emisfè a: kounye a, ")+seasonName(season())+".";}
function whenEl(){var S=LV.S;
  var sSeg=UI.seg([["auto",T("Auto","Auto","Oto")]].concat(SEASONS.map(function(s){return [s,seasonName(s)];})),SEASONS.indexOf(S.skySeason)>=0?S.skySeason:"auto",
    function(v){LV.S.skySeason=v;LV.save();LV.emit("settings","skySeason");draw("sky-season");},T("The season","La saison","Sezon an"));sSeg.id="sky-season";
  var hSeg=UI.seg([["north",T("Northern","Nord","Nò")],["south",T("Southern","Sud","Sid")]],S.skyHemi==="south"?"south":"north",
    function(v){LV.S.skyHemi=v;LV.save();LV.emit("settings","skyHemi");draw("sky-hemi");},T("The hemisphere","L’hémisphère","Emisfè a"));hSeg.id="sky-hemi";
  var sel=h("select.field.sky-sel",{id:"sky-country"},[h("option",{value:"",text:T("Choose…","Choisir…","Chwazi…")})].concat(countries().map(function(c){return h("option",{value:c[0],text:c[1]});}),[h("option",{value:"other",text:T("Other","Autre","Lòt")})]));
  sel.value=CN[S.skyCountry]||S.skyCountry==="other"?S.skyCountry:"";
  sel.addEventListener("change",function(){var v=sel.value,c=countryOf(v);LV.S.skyCountry=v;if(c)LV.S.skyHemi=c[1];LV.save();LV.emit("settings","skyCountry");draw("sky-country");});
  var c=countryOf(S.skyCountry),use=null;
  if(c&&c[2]&&c[2]!==zone()&&zoneOk(c[2]))use=h("div.st-keys",null,[UI.key(T("Keep the time in ","Prendre l’heure : ","Pran lè ")+cname(c[0])+" ("+hmOf(partsIn(c[2]))+")",function(){setZone(c[2]);draw("sky-tz");},"small",{id:"sky-usezone"})]);
  var dz=deviceZone(),cur=zone(),zs=h("select.field.sky-sel",{id:"sky-tz"},[h("option",{value:"",text:T("This device","Cet appareil","Aparèy sa a")+(dz?" ("+zoneLabel(dz)+")":"")})]);
  var g1=h("optgroup",{label:T("Often chosen","Souvent choisis","Sa moun chwazi souvan")});ZONES.forEach(function(z){if(zoneOk(z))g1.appendChild(h("option",{value:z,text:zoneLabel(z)+" · "+hmOf(partsIn(z))}));});zs.appendChild(g1);
  var rest=allZones().filter(function(z){return ZONES.indexOf(z)<0;});if(cur&&ZONES.indexOf(cur)<0&&rest.indexOf(cur)<0)rest.unshift(cur);
  if(rest.length){var g2=h("optgroup",{label:T("Every time zone","Tous les fuseaux","Tout fizo orè yo")});rest.forEach(function(z){g2.appendChild(h("option",{value:z,text:zoneLabel(z)}));});zs.appendChild(g2);}
  zs.value=cur;zs.addEventListener("change",function(){setZone(zs.value);draw("sky-tz");});
  return h("section.sky-part.cs-pane",{id:"sky-when"},[h("h3.cs-h",{text:T("The season and the place","La saison et le lieu","Sezon an ak kote a")}),
    h("div.cs-choice",null,[h("div.cs-ch-l",{text:T("The season","La saison","Sezon an")}),sSeg,h("p.cs-tip",{id:"sky-season-tip",text:seasonTip()})]),
    h("div.cs-choice",null,[h("label.cs-ch-l",{"for":"sky-country",text:T("The country","Le pays","Peyi a")}),sel,
      h("div.cs-ch-l.sky-sub",{text:T("The hemisphere","L’hémisphère","Emisfè a")}),hSeg,
      h("p.cs-tip",{text:T("The country sets the hemisphere, and the hemisphere turns the Auto season.","Le pays fixe l’hémisphère, et l’hémisphère règle la saison Auto.","Peyi a fikse emisfè a, epi emisfè a regle sezon Oto a.")})]),
    h("div.cs-choice",null,[h("label.cs-ch-l",{"for":"sky-tz",text:T("The time zone","Le fuseau horaire","Fizo orè a")}),zs,use,
      h("p.cs-tip",{text:T("The live time on the top bar keeps this zone.","L’heure en direct de la barre du haut suit ce fuseau.","Lè an dirèk sou ba anlè a swiv fizo sa a.")})])]);}
function shapeEl(){var opts=[["",T("None","Aucune","Okenn")]].concat(SHAPES());
  var seg=UI.seg(opts,shape(),function(v){LV.S.dayShape=v?{d:dayKey(),v:v}:{d:"",v:""};LV.save();LV.emit("settings","dayShape");face();},T("The shape of today","La forme du jour","Fòm jounen an"));seg.id="sky-shape";
  var rows=SHAPES().map(function(s){var inp=h("input.field",{id:"sky-line-"+s[0],type:"text",maxlength:"120",autocomplete:"off",spellcheck:"true",placeholder:shapeLine(s[0]),"aria-label":s[1]});inp.value=ownLine(s[0]);
    inp.addEventListener("input",function(){var o={},cur=LV.S.dayLines,v=inp.value.replace(/\s+/g," ").trim().slice(0,120);if(cur&&typeof cur==="object")for(var k in cur)if(SHAPE_IDS.indexOf(k)>=0&&typeof cur[k]==="string")o[k]=cur[k];
      if(v)o[s[0]]=v;else delete o[s[0]];LV.S.dayLines=o;LV.save();face();});
    return h("label.sky-line",null,[h("span",{text:s[1]}),inp]);});
  return h("section.sky-part.cs-pane",{id:"sky-day"},[h("h3.cs-h",{text:T("The shape of today","La forme du jour","Fòm jounen an")}),
    h("p.cs-l",{text:T("The line that greets you today. It lasts until midnight.","La ligne qui vous accueille aujourd’hui. Elle dure jusqu’à minuit.","Liy ki salye w jodi a. Li dire jiska minwi.")}),seg,
    h("details.sky-lines",{id:"sky-lines"},[h("summary",{text:T("Your own line for each shape of day","Votre propre ligne pour chaque forme de journée","Pwòp liy pa w pou chak fòm jounen")}),
      h("p.cs-tip",{text:T("Leave a line blank to keep the original.","Laissez une ligne vide pour garder l’originale.","Kite yon liy vid pou kenbe orijinal la.")})].concat(rows))]);}
function lookEl(){var c=h("input",{type:"checkbox",id:"sky-look",checked:LV.S.skyLook!==false,on:{change:function(){LV.S.skyLook=c.checked;LV.save();setSky(current());draw("sky-look");}}});
  return h("section.sky-part.cs-pane",{id:"sky-lookp"},[h("label.switch",null,[c,h("span.track",{"aria-hidden":"true"}),T("The sky sets Day or Night and the motion","Le ciel règle le Jour ou la Nuit et le mouvement","Syèl la regle Jou oswa Lannwit ak mouvman an")]),
    h("p.cs-tip",{text:T("Letting the sky go gives back the look you had. A sky never stirs Clavis while Motion is Still, and a look you choose yourself is kept.","Quitter le ciel rend l’apparence d’avant. Un ciel n’anime jamais Clavis quand le Mouvement est Immobile, et l’apparence que vous choisissez vous-même est gardée.","Lè ou kite syèl la, aparans ou te genyen an tounen. Yon syèl pa janm fè Clavis bouje lè Mouvman an Imobil, epi aparans ou chwazi tèt ou rete.")})]);}
function draw(fid){if(!box)return;var sb=box.parentNode,top=sb?sb.scrollTop:0,act=document.activeElement,keep=fid||(act&&box.contains(act)&&act.id)||"";
  if(box.__drawn)box.classList.add("sky-drawn");   /* drawn again after a choice: nothing rises a second time */
  LV.clear(box);
  [h("div.cs-motto",{id:"sky-motto","aria-hidden":"true",text:motto()}),faceEl(),skiesEl(),ownEl(),whenEl(),shapeEl(),lookEl(),
    h("div.st-keys.sky-foot",null,[UI.key(T("Done","Terminé","Fini"),function(){UI.closeSheet();},"primary small",{id:"sky-done"})])].forEach(function(n){box.appendChild(n);});
  if(sb)sb.scrollTop=top;
  if(box.__drawn&&keep){var f=document.getElementById(keep);if(f&&box.contains(f)){try{f.focus({preventScroll:true});}catch(e){}}}
  box.__drawn=true;}
function open(){box=h("div.st-panel.cs.sky-panel",{id:"sky-panel"});leanOn(box);draw();
  UI.sheet({title:T("The sky and the day","Le ciel et la journée","Syèl la ak jounen an"),body:[box],cls:"cs-sheet sky-sheet",focus:".sky-tile[aria-pressed=\"true\"]",onClose:function(){box=null;}});}

LV.sky={open:open,set:setSky,current:current,name:nameOf,look:lookOf,season:season,seasonName:seasonName,vibe:vibe,greet:greet,time:hm,zone:zone,parts:parts,
  shape:shape,remove:removeSky,add:addOwn,ids:IDS.slice(),barKey:barKey,tick:function(){paintBar();}};
})();
