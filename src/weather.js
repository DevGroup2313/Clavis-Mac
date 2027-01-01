/* CLAVIS · THE WEATHER (build 116). Her words (26 November 2026): "I want Clavis to have a live weather section for different countries and
   regions the same way Google does."
   A search that asks for the weather ("weather in Paris", "Tokyo forecast", "météo Lyon", "tan Pòtoprens", or "weather" alone for the place
   last asked about) shows a card above the results: the place and its local time, the temperature now with the sky and how it feels, the
   humidity, the wind and the rain; the next twenty-four hours; the week ahead with each day's highest and lowest and its chance of rain;
   sunrise and sunset. °C or °F (and km/h or mph) as chosen, first by the device's own habit. A name that several places share (Paris,
   France and Paris, Texas) offers the others in one row; places kept are offered in another, to switch between in one press.
   The forecast comes from Open-Meteo (open-meteo.com: the national weather services' models, free, no account, credited on the card);
   the places from its own gazetteer. Nothing about the person is sent: only the place's name, or its coordinates. The last forecasts are
   kept on the device, so the card still shows with no connection, saying how old it is. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h;
var GEO="https://geocoding-api.open-meteo.com/v1/search",API="https://api.open-meteo.com/v1/forecast";
/* the World Meteorological Organization's weather codes, as Open-Meteo gives them */
var CODES={0:["☀️","Clear sky","Ciel dégagé","Syèl klè"],1:["🌤️","Mainly clear","Plutôt dégagé","Prèske klè"],2:["⛅","Partly cloudy","Partiellement nuageux","Yon ti kras nwaj"],
  3:["☁️","Overcast","Couvert","Syèl la kouvri"],45:["🌫️","Fog","Brouillard","Bwouya"],48:["🌫️","Freezing fog","Brouillard givrant","Bwouya glase"],
  51:["🌦️","Light drizzle","Bruine légère","Ti lapli fen"],53:["🌦️","Drizzle","Bruine","Lapli fen"],55:["🌧️","Heavy drizzle","Forte bruine","Gwo lapli fen"],
  56:["🌧️","Freezing drizzle","Bruine verglaçante","Lapli fen glase"],57:["🌧️","Heavy freezing drizzle","Forte bruine verglaçante","Gwo lapli fen glase"],
  61:["🌧️","Light rain","Pluie légère","Ti lapli"],63:["🌧️","Rain","Pluie","Lapli"],65:["🌧️","Heavy rain","Forte pluie","Gwo lapli"],
  66:["🌧️","Freezing rain","Pluie verglaçante","Lapli glase"],67:["🌧️","Heavy freezing rain","Forte pluie verglaçante","Gwo lapli glase"],
  71:["🌨️","Light snow","Neige légère","Ti nèj"],73:["🌨️","Snow","Neige","Nèj"],75:["❄️","Heavy snow","Forte neige","Gwo nèj"],77:["🌨️","Snow grains","Grains de neige","Grenn nèj"],
  80:["🌦️","Light showers","Averses légères","Ti averse"],81:["🌧️","Showers","Averses","Averse"],82:["⛈️","Violent showers","Averses violentes","Gwo averse"],
  85:["🌨️","Snow showers","Averses de neige","Averse nèj"],86:["❄️","Heavy snow showers","Fortes averses de neige","Gwo averse nèj"],
  95:["⛈️","Thunderstorm","Orage","Loraj"],96:["⛈️","Thunderstorm with hail","Orage avec grêle","Loraj ak lagrèl"],99:["⛈️","Thunderstorm with heavy hail","Orage avec forte grêle","Loraj ak gwo lagrèl"]};
function sky(code,isDay){var c=CODES[code]||CODES[3];var ico=c[0];if(isDay===0&&(code===0||code===1))ico=code===0?"🌙":"🌙";return {ico:ico,say:T(c[1],c[2],c[3])};}
var HT_DAYS=["dimanch","lendi","madi","mèkredi","jedi","vandredi","samdi"];
function dayName(iso,short){var d=new Date(iso+"T12:00:00");if(isNaN(d))return iso;if(LV.lang()==="ht"){var n=HT_DAYS[d.getDay()];return short?n.slice(0,3):n;}
  return d.toLocaleDateString(LV.loc(),{weekday:short?"short":"long"});}
function hhmm(iso){var m=/T(\d\d):(\d\d)/.exec(iso||"");return m?m[1]+":"+m[2]:"";}
/* °C or °F: as chosen in the card, else the device's own habit (the United States and a few others count in °F) */
function units(){var u=LV.S.tempUnit;if(u==="c"||u==="f")return u;var l=String(navigator.language||"").toLowerCase();return /-(us|lr|mm|bs|bz|ky|pw|fm|mh)$/.test(l)?"f":"c";}
var DIRS=["N","NE","E","SE","S","SW","W","NW"],DIRS_FR=["N","NE","E","SE","S","SO","O","NO"];
/* build 224: each language's own letters: O is west in Spanish and Italian as in French, and east in Dutch and German */
var DIRS5={es:DIRS_FR,it:DIRS_FR,pt:["N","NE","L","SE","S","SO","O","NO"],nl:["N","NO","O","ZO","Z","ZW","W","NW"],de:["N","NO","O","SO","S","SW","W","NW"]};
function compass(deg){if(deg==null||isNaN(deg))return "";var i=Math.round(((deg%360)+360)%360/45)%8,l=LV.lang();return (l==="en"?DIRS:DIRS5[l]||DIRS_FR)[i];}

/* which searches ask for the weather, and of where */
var PAT=[/^(?:what(?:'s| is) the )?(?:weather|forecast|temperature)(?: like)?(?:\s+(?:in|for|at|of))?\s+(.+?)\??$/i,/^(.+?)\s+(?:weather|forecast|temperature)\??$/i,
  /^(?:la\s+)?(?:météo|meteo|prévisions?|previsions?|temps qu'il fait|température)(?:\s+(?:à|a|en|au|aux|de|du|des|pour|sur))?\s+(.+?)\??$/i,/^(.+?)\s+(?:météo|meteo)\??$/i,
  /^(?:tan(?:\s+ki\s+fè)?|meteyo|tanperati)(?:\s+(?:nan|an|pou|lan|la|o|nan zòn))?\s+(.+?)\??$/i];
var BARE=/^(?:the\s+)?(?:weather|forecast|météo|meteo|la météo|tan|meteyo|weather today|today's weather)\??$/i;
function intent(q){var s=String(q||"").trim();if(!s||s.length>90)return null;if(BARE.test(s))return {place:null};
  /* build 224: asked in Spanish, Portuguese, Italian, Dutch or German (src/i18n/ask5.js) */
  var five=LV.ask5&&LV.ask5.weather(s);if(five)return five;
  for(var i=0;i<PAT.length;i++){var m=PAT[i].exec(s);if(m){var p=m[1].replace(/^(?:the|la|le|les)\s+/i,"").replace(/\s+(?:today|tomorrow|this week|now|aujourd'hui|demain|jodi a|demen)$/i,"").trim();
    if(p&&p.length<=60&&!/^(?:report|forecast|app|apps|api|radar)$/i.test(p))return {place:p};}}
  return null;}

/* kept on the device: the last forecasts (up to eight places), and the places she keeps */
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
function kept(){return store("clavis_wx_places")||[];}
function keep(pl){var list=kept().filter(function(p){return p.id!==pl.id;});list.unshift(pl);store("clavis_wx_places",list.slice(0,12));}
function unkeep(id){store("clavis_wx_places",kept().filter(function(p){return p.id!==id;}));}
function remember(pl,data){var c=store("clavis_wx_cache")||{};c[pl.id]={pl:pl,data:data,at:Date.now(),u:units()};var ids=Object.keys(c).sort(function(a,b){return c[b].at-c[a].at;});
  ids.slice(8).forEach(function(i){delete c[i];});store("clavis_wx_cache",c);store("clavis_wx_last",pl);}
function cached(pl){var c=store("clavis_wx_cache")||{};var e=pl&&c[pl.id];return e&&e.u===units()?e:null;}

function geocode(name){var lang=LV.lang()==="ht"?"fr":LV.lang();
  return LV.fetch(GEO+"?name="+encodeURIComponent(name)+"&count=6&language="+lang+"&format=json",{name:"Open-Meteo"}).then(function(j){
    return ((j&&j.results)||[]).map(function(r){return {id:String(r.id),name:r.name,admin:r.admin1||"",country:r.country||r.country_code||"",cc:r.country_code||"",lat:r.latitude,lon:r.longitude,tz:r.timezone||"",pop:r.population||0};});});}
function forecast(pl){var u=units();
  var url=API+"?latitude="+pl.lat+"&longitude="+pl.lon+"&timezone=auto&forecast_days=8"+
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m"+
    "&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max"+
    (u==="f"?"&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch":"");
  return LV.fetch(url,{name:"Open-Meteo"});}

/* the card */
function deg(v){return v==null||isNaN(v)?"–":Math.round(v)+"°";}
function card(pl,data,o){o=o||{};var UI=LV.ui;var u=units(),c=data.current||{},d=data.daily||{},hr=data.hourly||{};var s=sky(c.weather_code,c.is_day);
  var box=h("section.answer.wx",{"aria-label":T("The weather in ","La météo à ","Tan an nan ")+pl.name});
  var where=[pl.admin&&pl.admin!==pl.name?pl.admin:"",pl.country].filter(Boolean).join(", ");
  var head=h("div.wx-head",null,[h("div",null,[h("div.wx-place",{text:pl.name}),h("div.small.muted",{text:[where,c.time?T("local time ","heure locale ","lè lokal ")+hhmm(c.time):""].filter(Boolean).join(" · ")})]),
    h("div.wx-units",{role:"group","aria-label":T("Units","Unités","Inite")},[["c","°C"],["f","°F"]].map(function(x){return h("button.dtab.wx-u",{type:"button","aria-pressed":u===x[0]?"true":"false",
      "data-tip":x[0]==="c"?T("Degrees Celsius, km/h and mm","Degrés Celsius, km/h et mm","Degre Sèlsiyis, km/h ak mm"):T("Degrees Fahrenheit, mph and inches","Degrés Fahrenheit, mph et pouces","Degre Farennayt, mph ak pous"),
      on:{click:function(){if(units()===x[0])return;LV.set("tempUnit",x[0]);if(o.redraw)o.redraw();}}},x[1]);}))]);
  box.appendChild(head);
  var now=h("div.wx-now",null,[h("div.wx-ico",{"aria-hidden":"true",text:s.ico}),h("div.wx-temp",{text:deg(c.temperature_2m)}),
    h("div.wx-say",null,[h("div.wx-sky",{text:s.say}),h("div.small.muted",{text:T("Feels like ","Ressenti ","Sanble ")+deg(c.apparent_temperature)})]),
    h("dl.wx-facts",null,[h("dt",{text:T("Humidity","Humidité","Imidite")}),h("dd",{text:c.relative_humidity_2m!=null?Math.round(c.relative_humidity_2m)+"%":"–"}),
      h("dt",{text:T("Wind","Vent","Van")}),h("dd",{text:c.wind_speed_10m!=null?Math.round(c.wind_speed_10m)+" "+(u==="f"?"mph":"km/h")+" "+compass(c.wind_direction_10m):"–"}),
      h("dt",{text:T("Rain now","Pluie","Lapli")}),h("dd",{text:c.precipitation!=null?(Math.round(c.precipitation*10)/10)+" "+(u==="f"?"in":"mm"):"–"}),
      d.uv_index_max&&d.uv_index_max[0]!=null?h("dt",{text:T("UV today","UV aujourd’hui","UV jodi a")}):null,d.uv_index_max&&d.uv_index_max[0]!=null?h("dd",{text:String(Math.round(d.uv_index_max[0]))}):null])]);
  box.appendChild(now);
  /* the next twenty-four hours, from the hour it is there now */
  if(hr.time&&hr.time.length){var start=0,nowH=(c.time||"").slice(0,13);for(var i=0;i<hr.time.length;i++){if(hr.time[i].slice(0,13)>=nowH){start=i;break;}}
    var strip=h("div.wx-hours",{"aria-label":T("The next 24 hours","Les prochaines 24 heures","24 è k ap vini yo")});
    for(var k=start;k<Math.min(hr.time.length,start+24);k+=2){var hs=sky(hr.weather_code[k],hr.is_day?hr.is_day[k]:1);
      strip.appendChild(h("div.wx-h",null,[h("div.small.muted",{text:k===start?T("Now","Maint.","Kounye a"):hhmm(hr.time[k])}),h("div.wx-hi",{"aria-hidden":"true",text:hs.ico,title:hs.say}),h("div.wx-ht",{text:deg(hr.temperature_2m[k])}),
        hr.precipitation_probability&&hr.precipitation_probability[k]!=null?h("div.wx-hp",{text:hr.precipitation_probability[k]+"%"}):null]));}
    box.appendChild(strip);}
  /* the week ahead */
  if(d.time&&d.time.length){var lo=Math.min.apply(null,d.temperature_2m_min),hi=Math.max.apply(null,d.temperature_2m_max),span=Math.max(1,hi-lo);
    var week=h("div.wx-week");d.time.forEach(function(t,i){var ds=sky(d.weather_code[i],1),a=d.temperature_2m_min[i],b=d.temperature_2m_max[i];
      week.appendChild(h("div.wx-d",null,[h("div.wx-dn",{text:i===0?T("Today","Aujourd’hui","Jodi a"):dayName(t,true)}),h("div.wx-di",{"aria-hidden":"true",text:ds.ico,title:ds.say}),
        h("div.wx-dp",{text:d.precipitation_probability_max&&d.precipitation_probability_max[i]!=null?"💧 "+d.precipitation_probability_max[i]+"%":""}),
        h("div.wx-dlo",{text:deg(a)}),h("div.wx-bar",{"aria-hidden":"true"},h("i",{style:{left:((a-lo)/span*100).toFixed(1)+"%",right:((hi-b)/span*100).toFixed(1)+"%"}})),h("div.wx-dhi",{text:deg(b)})]));});
    box.appendChild(week);
    if(d.sunrise&&d.sunset)box.appendChild(h("div.small.muted.wx-sun",{text:"☀ "+T("Sunrise ","Lever ","Solèy leve ")+hhmm(d.sunrise[0])+" · "+T("sunset ","coucher ","solèy kouche ")+hhmm(d.sunset[0])}));}
  /* other places that share the name, and the places kept */
  if(o.others&&o.others.length>1){box.appendChild(h("div.wx-row",null,[h("span.small.muted",{text:T("Another place of this name? ","Un autre lieu de ce nom ? ","Yon lòt kote ki gen menm non? ")})].concat(o.others.filter(function(x){return x.id!==pl.id;}).slice(0,5).map(function(x){
    return UI.key(x.name+(x.admin?", "+x.admin:"")+(x.cc?" ("+x.cc+")":""),function(){if(o.pick)o.pick(x);},"tiny ghost");}))));}
  var isKept=kept().some(function(p){return p.id===pl.id;});
  var places=kept().filter(function(p){return p.id!==pl.id;}).slice(0,6);
  box.appendChild(h("div.wx-row",null,[UI.key(isKept?T("★ Kept","★ Gardé","★ Kenbe"):T("☆ Keep this place","☆ Garder ce lieu","☆ Kenbe kote sa a"),function(){if(isKept)unkeep(pl.id);else keep(pl);if(o.redraw)o.redraw();},"tiny",
      {"data-tip":isKept?T("Take this place out of your places","Retirer ce lieu de vos lieux","Retire kote sa a nan kote ou yo"):T("Keep this place, to see its weather in one press","Garder ce lieu, pour voir sa météo d’une pression","Kenbe kote sa a, pou wè tan li an yon sèl peze")})]
    .concat(places.map(function(p){return UI.key(p.name,function(){if(o.pick)o.pick(p);},"tiny ghost",{"data-tip":T("The weather in ","La météo à ","Tan an nan ")+p.name});}))));
  var foot=h("p.small.muted.wx-src");
  foot.appendChild(document.createTextNode((o.at?T("Kept forecast, from ","Prévision gardée, de ","Previzyon kenbe, ")+UI.ago(o.at)+". ":"")+T("Forecast by ","Prévisions par ","Previzyon pa ")));
  foot.appendChild(h("a",{href:"https://open-meteo.com/",target:"_blank",rel:"noopener noreferrer",text:"Open-Meteo"}));
  foot.appendChild(document.createTextNode(T(", from the national weather services’ models (CC BY 4.0).",", d’après les modèles des services météo nationaux (CC BY 4.0).",", dapre modèl sèvis meteyo nasyonal yo (CC BY 4.0).")));
  box.appendChild(foot);
  return box;}

/* fills a slot with the weather for a search (or for a place chosen in the card) */
function show(slot,q,g){var it=intent(q);if(!it)return false;var UI=LV.ui;var holder=h("div.wx-slot");slot.insertBefore(holder,slot.firstChild);
  function draw(pl,others){var c=cached(pl);
    function paint(data,at){LV.clear(holder);holder.appendChild(card(pl,data,{at:at,others:others,pick:function(x){draw(x,others);},redraw:function(){draw(pl,others);}}));}
    if(c&&(!LV.online()||Date.now()-c.at<10*60e3)){paint(c.data,LV.online()?0:c.at);if(LV.online())return;return;}
    if(!LV.online()){if(c)paint(c.data,c.at);else{LV.clear(holder);holder.appendChild(h("section.answer.wx",null,h("p",{text:T("No connection, and no forecast kept for this place yet.","Pas de connexion, et aucune prévision gardée pour ce lieu.","Pa gen koneksyon, e pa gen previzyon kenbe pou kote sa a ankò.")})));}return;}
    forecast(pl).then(function(data){if(g!=null&&UI.stale(g))return;if(!data||!data.current)throw new Error("no forecast");remember(pl,data);paint(data,0);},
      function(){if(c)paint(c.data,c.at);else{LV.clear(holder);holder.appendChild(h("section.answer.wx",null,h("p",{text:T("The weather service did not answer. Try again in a moment.","Le service météo n’a pas répondu. Réessayez dans un instant.","Sèvis meteyo a pa reponn. Eseye ankò nan yon ti moman.")})));}});}
  if(!it.place){var last=store("clavis_wx_last")||kept()[0];if(last){draw(last,null);return true;}
    holder.appendChild(h("section.answer.wx",null,h("p",{text:T("Which place? Search, for example, “weather in Oxford”.","Quel lieu ? Cherchez par exemple « météo Paris ».","Ki kote? Chèche pa egzanp « tan Pòtoprens ».")})));return true;}
  geocode(it.place).then(function(list){if(g!=null&&UI.stale(g))return;if(!list.length){holder.remove();return;}
    /* the likeliest place first: an exact name, then the most people */
    var name=it.place.toLowerCase().split(",")[0].trim();list.sort(function(a,b){return ((b.name.toLowerCase()===name)-(a.name.toLowerCase()===name))||(b.pop-a.pop);});
    draw(list[0],list);},function(){var c=store("clavis_wx_last");if(c&&cached(c))draw(c,null);else holder.remove();});
  return true;}
LV.weather={intent:intent,show:show,geocode:geocode,forecast:forecast,units:units,kept:kept,_:{CODES:CODES}};
})();
