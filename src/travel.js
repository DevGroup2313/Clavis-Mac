/* CLAVIS · TRAVEL (build 117). Her words (26 November 2026): "I also want a software built-in that helps me find cheaper flights online and
   allows me to compare the different prices in order to find the best price to book my flights ... I want it to also do it for trains and
   other means of transportation but I am primarily interested in the cheaper flights from trusted airlines without going through shady third
   party sites first. I want an algorithm built that actually finds the best day, date, month, time and season to purchase the cheapest
   flights ... This is a really important feature that I need done properly".
   What can be trusted, done properly. Live fares need a fare source: Amadeus closed its self-service flight APIs on 17 July 2026 (only
   Enterprise contracts remain), and the others now ask for 50,000 users a month or give sandbox fares only; so Clavis invents no prices.
   It gives, for any trip:
   - the airport finder (every airport with a scheduled service, from OurAirports, carried in the page, so it works with no connection);
   - one press to compare the fares of every airline on the trusted fare engines, which show prices and send you on to the airline itself
     (Google Flights, ITA Matrix, Skyscanner, Kayak, Momondo), each opened at the very trip asked about;
   - the airlines' own sites for both ends of the trip, to book directly;
   - trains and coaches from the operators themselves, where they run;
   - when to book and when to fly: Google's published averages (with their sources), applied to the dates asked about;
   - her own fare diary: every fare she notes is kept for its route on this device, with no limit; each new one is judged against the
     others (low, typical or high for this route by her own records), and the diary shows which weekdays, how far ahead and which months
     have been cheapest for her, more surely as it grows;
   - the weather at the destination.
   A search for a trip ("flights from London to New York", "cheap flights to Paris", "vols Paris Montréal", "train London Paris") offers
   the room with the trip already filled in.
   Build 208. Asked how Travel's tunnel should work, her answer (23 December 2026): "Separate VPN app". A VPN app covers the whole
   device, Clavis with it, so Clavis builds no tunnel of its own; it shows which country the fare sites see, and every fare site, airline
   and train opens in a private tab (on the Mac and Windows a tab whose store is in memory or InPrivate, on the iPhone and iPad a private
   view, on a Fire tablet a profile of its own where its web view allows one), which keeps no cookies or history, so a site cannot
   recognise a search she repeats. The country is asked of Cloudflare only when she presses Check, as the privacy notice says. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h;
var AIR=null,LOADING=null;
function fold(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();}
function airports(){if(AIR)return Promise.resolve(AIR);if(LOADING)return LOADING;
  LOADING=LV.res("airports/airports.json").then(function(t){var j=JSON.parse(t),by={};var list=j.rows.map(function(r){var a={iata:r[0],name:r[1],city:r[2],cc:r[3],lat:r[4],lon:r[5],size:r[6],
      toks:tok(r[0]+" "+r[1]+" "+r[2]+" "+(j.countries[r[3]]||"")),ctoks:tok(r[2]||r[1])};by[a.iata]=a;return a;});AIR={list:list,by:by,countries:j.countries};return AIR;});return LOADING;}
function tok(s){return fold(s).split(/[^a-z0-9]+/).filter(Boolean);}
function country(cc){return (AIR&&AIR.countries[cc])||cc;}
function cityOf(a){return (a.city||a.name).replace(/\s*\(.*\)\s*$/,"");}
/* the finder: a code first; then places whose words begin with every word asked (so "port" finds Port-au-Prince, never every "Airport");
   the city's own name before the airport's, and the larger airport first */
function find(q,n,own){var byOther=!own,words=tok(q);if(!words.length||!AIR)return [];var out=[],up=fold(q).trim().toUpperCase();if(up.length===3&&AIR.by[up])out.push({a:AIR.by[up],r:-100});
  var phrase=words.join(" ");
  AIR.list.forEach(function(a){if(out.length&&out[0].a===a)return;if(!words.every(function(w){return a.toks.some(function(t){return t.indexOf(w)===0;});}))return;
    var c=a.ctoks.join(" "),r=(c===phrase?0:c.indexOf(phrase)===0?1:words.every(function(w){return a.ctoks.some(function(t){return t.indexOf(w)===0;});})?2:3)*10-a.size-(MAIN[a.iata]?.5:0);out.push({a:a,r:r});});
  var found=out.sort(function(x,y){return x.r-y.r;}).slice(0,n||8).map(function(x){return x.a;});
  return byOther&&LV.ask5&&LV.ask5.cities?also(found,phrase,n||8):found;}
/* build 224: a city known by another name in the language it is asked in (Londres, Londra, Mailand, Le Caire): src/i18n/ask5.js keeps them.
   The whole name puts that city first; its beginning adds it after what the list itself found */
function also(found,phrase,n){var c=LV.ask5.cities(phrase);if(!c.length)return found;var more=[];c.forEach(function(x){find(x.name,n,true).forEach(function(a){if(more.indexOf(a)<0)more.push(a);});});
  var a=c[0].whole?more:found,b=c[0].whole?found:more;return a.concat(b.filter(function(x){return a.indexOf(x)<0;})).slice(0,n);}
/* where a city has several airports, its main one first */
var MAIN={LHR:1,JFK:1,CDG:1,HND:1,ORD:1,IAD:1,MXP:1,FCO:1,ARN:1,PEK:1,GRU:1,EZE:1,YYZ:1,YUL:1,KIX:1,ICN:1,GIG:1,DXB:1,IST:1,BER:1,MAD:1,BCN:1,LAX:1,SFO:1,MIA:1,BOS:1,DFW:1,ATL:1,SYD:1,MEL:1}
/* a town with no airport of its own (Oxford): its nearest airports with a scheduled service, by its place in the world */
function dist(a,b,c,d){var R=6371,r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2),q=x*x+Math.cos(a*r)*Math.cos(c*r)*y*y;return 2*R*Math.asin(Math.min(1,Math.sqrt(q)));}
function nearest(lat,lon,n){if(!AIR)return [];return AIR.list.filter(function(a){return a.size>=2;}).map(function(a){return {a:a,km:dist(lat,lon,a.lat,a.lon)};})
  .filter(function(x){return x.km<=250;}).sort(function(x,y){return (x.km-y.km)-(x.a.size-y.a.size)*25;}).slice(0,n||3);}
function label(a){return a?cityOf(a)+" ("+a.iata+")":"";}

/* the trusted fare engines, each opened at the very trip */
function pad(n){return (n<10?"0":"")+n;}
function ymd(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
function yymmdd(iso){return iso?iso.slice(2,4)+iso.slice(5,7)+iso.slice(8,10):"";}
var CABIN={economy:["Economy","Économique","Ekonomi"],premium:["Premium economy","Économique premium","Ekonomi prim"],business:["Business","Affaires","Biznis"],first:["First","Première","Premye klas"]};
function engines(t){var F=t.from.iata,Tt=t.to?t.to.iata:null,n=t.adults||1,c=t.cabin||"economy",dep=t.dep,ret=t.ret;
  var words="Flights from "+F+" to "+(Tt||"anywhere")+(dep?" on "+dep:"")+(ret?" through "+ret:dep?" one way":"")+(c!=="economy"?" "+CABIN[c][0].toLowerCase()+" class":"")+(n>1?" for "+n+" adults":"")+(t.nonstop?" nonstop":"");
  var sky={economy:"economy",premium:"premiumeconomy",business:"business",first:"first"}[c],flex=t.flex?"-flexible-3days":"";
  var kay=function(host){return "https://www."+host+(host==="kayak.com"?"/flights/":"/flight-search/")+F+"-"+Tt+"/"+dep+flex+(ret?"/"+ret+flex:"")+(c!=="economy"?"/"+(c==="premium"?"premium":c):"")+(n>1?"/"+n+"adults":"")+"?sort=price_a"+(t.nonstop?"&fs=stops=0":"");};
  var list=[["Google Flights","https://www.google.com/travel/flights?q="+encodeURIComponent(words)+"&hl="+(LV.five()?LV.tag():LV.lang()==="en"?"en":"fr"),
      T("Every airline's fares, the date grid and the price graph, the “cheapest time to book” for this trip, and price tracking","Les tarifs de toutes les compagnies, la grille des dates et le graphique des prix, le « meilleur moment pour réserver » ce voyage, et le suivi des prix","Pri tout konpayi, tablo dat yo ak grafik pri yo, « pi bon moman pou rezève » vwayaj sa a, ak swivi pri"),T("Date grid, price graph, tracking","Grille des dates, graphique, suivi","Tablo dat, grafik, swivi")]];
  if(Tt){list.push(["Skyscanner","https://www.skyscanner.net/transport/flights/"+F.toLowerCase()+"/"+Tt.toLowerCase()+"/"+yymmdd(dep)+"/"+(ret?yymmdd(ret)+"/":"")+"?adultsv2="+n+"&cabinclass="+sky+"&rtn="+(ret?1:0)+(t.nonstop?"&preferdirects=true":""),
      T("Compares airlines and agents; choose “book with the airline” where it is offered","Compare compagnies et agences ; choisissez « réserver auprès de la compagnie » quand c’est proposé","Konpare konpayi ak ajans; chwazi « rezève ak konpayi a » lè sa ofri"),T("Airlines and agents","Compagnies et agences","Konpayi ak ajans")],
    ["Kayak",kay("kayak.com"),T("Every airline's fares, with the ±3 days around each date when Flexible is chosen","Les tarifs de toutes les compagnies, avec ±3 jours autour de chaque date si Souple est choisi","Pri tout konpayi, ak ±3 jou alantou chak dat lè w chwazi Fleksib"),T("±3 days when Flexible","±3 jours si Souple","±3 jou lè Fleksib")],
    ["Momondo",kay("momondo.com"),T("Another view of the same fares, often with smaller carriers","Une autre vue des mêmes tarifs, souvent avec des compagnies plus petites","Yon lòt fason pou wè menm pri yo, souvan ak ti konpayi"),T("Smaller carriers too","Aussi les petites compagnies","Ti konpayi tou")]);}
  else{list.push(["Skyscanner, everywhere","https://www.skyscanner.net/transport/flights-from/"+F.toLowerCase()+"/"+(dep?yymmdd(dep)+"/":""),T("The cheapest places to fly to from here","Les destinations les moins chères au départ d’ici","Kote ki pi bon mache pou w vole soti isit la"),T("Cheapest places from here","Destinations les moins chères","Kote ki pi bon mache")],
    ["Kayak Explore","https://www.kayak.com/explore/"+F+"-anywhere",T("A map of the cheapest fares from here","Une carte des tarifs les moins chers d’ici","Yon kat pri ki pi ba soti isit la"),T("A map of the cheapest fares","Carte des tarifs les plus bas","Kat pri ki pi ba yo")]);}
  list.push(["ITA Matrix","https://matrix.itasoftware.com/",T("The fare engine behind Google Flights, for the exact fare rules and the routing (enter the trip there)","Le moteur de tarifs de Google Flights, pour les règles exactes et l’itinéraire (saisissez-y le voyage)","Motè pri ki dèyè Google Flights, pou règ egzat yo ak wout la (antre vwayaj la la)"),T("Exact fare rules","Règles tarifaires exactes","Règ pri egzat")]);
  return list;}

/* the airlines' own sites, by the country each calls home (the larger carriers, and those that serve Haiti) */
var AIRLINES=[["US","American Airlines","https://www.aa.com"],["US","Delta","https://www.delta.com"],["US","United","https://www.united.com"],["US","JetBlue","https://www.jetblue.com"],["US","Alaska Airlines","https://www.alaskaair.com"],["US","Southwest","https://www.southwest.com"],
  ["CA","Air Canada","https://www.aircanada.com"],["CA","Air Transat","https://www.airtransat.com"],["CA","WestJet","https://www.westjet.com"],["MX","Aeroméxico","https://www.aeromexico.com"],
  ["GB","British Airways","https://www.britishairways.com"],["GB","Virgin Atlantic","https://www.virginatlantic.com"],["GB","easyJet","https://www.easyjet.com"],["IE","Aer Lingus","https://www.aerlingus.com"],["IE","Ryanair","https://www.ryanair.com"],
  ["FR","Air France","https://www.airfrance.com"],["FR","Corsair","https://www.flycorsair.com"],["FR","Air Caraïbes","https://www.aircaraibes.com"],["FR","Transavia","https://www.transavia.com"],["NL","KLM","https://www.klm.com"],["DE","Lufthansa","https://www.lufthansa.com"],
  ["CH","SWISS","https://www.swiss.com"],["AT","Austrian","https://www.austrian.com"],["BE","Brussels Airlines","https://www.brusselsairlines.com"],["ES","Iberia","https://www.iberia.com"],["ES","Vueling","https://www.vueling.com"],["PT","TAP Air Portugal","https://www.flytap.com"],
  ["IT","ITA Airways","https://www.ita-airways.com"],["SE","SAS","https://www.flysas.com"],["DK","SAS","https://www.flysas.com"],["NO","Norwegian","https://www.norwegian.com"],["FI","Finnair","https://www.finnair.com"],["PL","LOT","https://www.lot.com"],["HU","Wizz Air","https://wizzair.com"],
  ["TR","Turkish Airlines","https://www.turkishairlines.com"],["AE","Emirates","https://www.emirates.com"],["AE","Etihad","https://www.etihad.com"],["QA","Qatar Airways","https://www.qatarairways.com"],["SA","Saudia","https://www.saudia.com"],
  ["ET","Ethiopian","https://www.ethiopianairlines.com"],["KE","Kenya Airways","https://www.kenya-airways.com"],["ZA","South African Airways","https://www.flysaa.com"],["EG","EgyptAir","https://www.egyptair.com"],["MA","Royal Air Maroc","https://www.royalairmaroc.com"],
  ["IN","Air India","https://www.airindia.com"],["IN","IndiGo","https://www.goindigo.in"],["SG","Singapore Airlines","https://www.singaporeair.com"],["HK","Cathay Pacific","https://www.cathaypacific.com"],["JP","Japan Airlines","https://www.jal.com"],["JP","ANA","https://www.ana.co.jp"],
  ["KR","Korean Air","https://www.koreanair.com"],["CN","Air China","https://www.airchina.com"],["CN","China Eastern","https://www.ceair.com"],["CN","China Southern","https://www.csair.com"],["TH","Thai Airways","https://www.thaiairways.com"],["MY","Malaysia Airlines","https://www.malaysiaairlines.com"],
  ["AU","Qantas","https://www.qantas.com"],["AU","Virgin Australia","https://www.virginaustralia.com"],["NZ","Air New Zealand","https://www.airnewzealand.com"],["CL","LATAM","https://www.latamairlines.com"],["BR","LATAM","https://www.latamairlines.com"],["BR","Azul","https://www.voeazul.com.br"],["BR","GOL","https://www.voegol.com.br"],
  ["CO","Avianca","https://www.avianca.com"],["PA","Copa Airlines","https://www.copaair.com"],["AR","Aerolíneas Argentinas","https://www.aerolineas.com.ar"],
  ["HT","Sunrise Airways","https://www.sunriseairways.net"],["TT","Caribbean Airlines","https://www.caribbean-airlines.com"],["TC","interCaribbean","https://www.intercaribbean.com"],["BS","Bahamasair","https://www.bahamasair.com"],["DO","Arajet","https://www.arajet.com"]];
/* the carriers that fly to Haiti from abroad, as Port-au-Prince and Cap-Haïtien are served (her family's country): shown for any trip there */
var HAITI=["American Airlines","JetBlue","Sunrise Airways","Air Caraïbes","interCaribbean"];
function airlinesFor(t){var ccs=[t.from.cc].concat(t.to?[t.to.cc]:[]),seen={},out=[];
  AIRLINES.forEach(function(a){if(ccs.indexOf(a[0])>=0&&!seen[a[1]]){seen[a[1]]=1;out.push(a);}});
  if(ccs.indexOf("HT")>=0)AIRLINES.forEach(function(a){if(HAITI.indexOf(a[1])>=0&&!seen[a[1]]){seen[a[1]]=1;out.push(a);}});
  return out;}

/* trains and coaches, from the operators themselves */
var EU=["GB","FR","BE","NL","LU","DE","CH","AT","IT","ES","PT","DK","SE","NO","FI","PL","CZ","SK","HU","SI","HR","IE"];
var RAIL={FR:[["SNCF Connect","https://www.sncf-connect.com"]],GB:[["National Rail","https://www.nationalrail.co.uk"],["National Express (coach)","https://www.nationalexpress.com"]],DE:[["Deutsche Bahn","https://www.bahn.com"]],
  CH:[["SBB","https://www.sbb.ch"]],AT:[["ÖBB","https://www.oebb.at"]],IT:[["Trenitalia","https://www.trenitalia.com"],["Italo","https://www.italotreno.com"]],ES:[["Renfe","https://www.renfe.com"]],PT:[["CP","https://www.cp.pt"]],
  NL:[["NS International","https://www.nsinternational.com"]],BE:[["SNCB","https://www.belgiantrain.be"]],US:[["Amtrak","https://www.amtrak.com"],["Greyhound (coach)","https://www.greyhound.com"]],CA:[["VIA Rail","https://www.viarail.ca"]],
  JP:[["JR (Japan Rail Pass)","https://japanrailpass.net"],["smartEX (Shinkansen)","https://smart-ex.jp/en/"]]};
function trainsFor(t){var a=t.from.cc,b=t.to?t.to.cc:a,out=[],seen={};function add(x){if(!seen[x[0]]){seen[x[0]]=1;out.push(x);}}
  (RAIL[a]||[]).forEach(add);if(b!==a)(RAIL[b]||[]).forEach(add);
  var cross=EU.indexOf(a)>=0&&EU.indexOf(b)>=0;
  if((a==="GB"&&["FR","BE","NL"].indexOf(b)>=0)||(b==="GB"&&["FR","BE","NL"].indexOf(a)>=0))add(["Eurostar","https://www.eurostar.com"]);
  if(cross){add(["Trainline","https://www.thetrainline.com"]);add(["FlixBus (coach)","https://global.flixbus.com"]);}
  if(a==="US"||b==="US"||a==="CA"||b==="CA")add(["FlixBus (coach)","https://global.flixbus.com"]);
  if(t.to)add([T("Rome2rio (every way there)","Rome2rio (toutes les façons d’y aller)","Rome2rio (tout jan pou ale la)"),"https://www.rome2rio.com/s/"+encodeURIComponent(cityOf(t.from))+"/"+encodeURIComponent(cityOf(t.to))]);
  return out;}

/* when to book and when to fly: Google's published averages, applied to the dates asked about */
var SRC=[["Google: holiday travel trends 2025","https://blog.google/products-and-platforms/products/search/holiday-travel-trends-2025/"],
  ["Google: holiday travel trends 2026","https://blog.google/products-and-platforms/products/search/holiday-travel-trends-2026/"],
  ["Android Authority on Google Flights' data","https://www.androidauthority.com/google-flights-data-for-cheapest-flights-3719064/"]];
function advice(t){var out=[],now=new Date(),dom=t.to&&t.to.cc===t.from.cc,ideal=dom?39:89;
  if(t.dep){var d=new Date(t.dep+"T12:00:00"),days=Math.round((d-now)/864e5);
    if(days>=0){var when=days>ideal+30?T("You are early: fares have on average been lowest nearer the date, so watch them and note them in the diary.","Vous êtes en avance : en moyenne les tarifs ont été les plus bas plus près de la date ; surveillez-les et notez-les dans le carnet.","Ou bonè: an mwayèn pri yo te pi ba pi pre dat la; siveye yo epi note yo nan kaye a.")
        :days<Math.max(14,ideal-40)?T("You are close to the date: fares usually rise from here, so compare now and book when a fare is low by your diary.","Vous êtes près de la date : les tarifs montent d’habitude à partir d’ici ; comparez maintenant et réservez quand un tarif est bas d’après votre carnet.","Ou pre dat la: pri yo konn monte apati de la; konpare kounye a epi rezève lè yon pri ba dapre kaye ou.")
        :T("You are in the window where fares have on average been lowest: a good time to compare and book.","Vous êtes dans la période où les tarifs ont en moyenne été les plus bas : un bon moment pour comparer et réserver.","Ou nan peryòd kote pri yo te pi ba an mwayèn: yon bon moman pou konpare epi rezève.");
      out.push(T("Departure in "+days+" days. "+(dom?"Domestic":"International")+" fares have on average been lowest about "+ideal+" days ahead. ","Départ dans "+days+" jours. Les tarifs "+(dom?"intérieurs":"internationaux")+" ont en moyenne été les plus bas environ "+ideal+" jours avant. ","Depa nan "+days+" jou. Pri vòl "+(dom?"anndan peyi":"entènasyonal")+" yo te pi ba an mwayèn anviwon "+ideal+" jou anvan. ",dom?LV.w("Departure in {0} days. Domestic fares have on average been lowest about {1} days ahead. ",days,ideal):LV.w("Departure in {0} days. International fares have on average been lowest about {1} days ahead. ",days,ideal))+when);}
    var wd=d.getDay();if(wd===0||wd===5||wd===6){var alt=new Date(d);while([1,2,3].indexOf(alt.getDay())<0)alt.setDate(alt.getDate()+1);
      out.push(T("You leave on a "+["Sunday","","","","","Friday","Saturday"][wd]+": flying Monday to Wednesday has on average been about 13% cheaper than at the weekend (for example "+ymd(alt)+").",
        "Vous partez un "+["dimanche","","","","","vendredi","samedi"][wd]+" : voler du lundi au mercredi a en moyenne coûté environ 13 % de moins que le week-end (par exemple le "+ymd(alt)+").",
        "Ou pati yon "+["dimanch","","","","","vandredi","samdi"][wd]+": vole lendi rive mèkredi te koute anviwon 13% mwens pase wikenn nan an mwayèn (pa egzanp "+ymd(alt)+").",
        wd===5?LV.w("You leave on a Friday: flying Monday to Wednesday has on average been about 13% cheaper than at the weekend (for example {0}).",LV.date(alt,{day:"numeric",month:"long"})):
        wd===6?LV.w("You leave on a Saturday: flying Monday to Wednesday has on average been about 13% cheaper than at the weekend (for example {0}).",LV.date(alt,{day:"numeric",month:"long"})):
        LV.w("You leave on a Sunday: flying Monday to Wednesday has on average been about 13% cheaper than at the weekend (for example {0}).",LV.date(alt,{day:"numeric",month:"long"}))));}}
  if(t.nonstop)out.push(T("Nonstop only: a flight with one stop has on average cost about 22% less than a nonstop one.","Sans escale seulement : un vol avec une escale a en moyenne coûté environ 22 % de moins qu’un vol direct.","San eskal sèlman: yon vòl ak yon eskal te koute anviwon 22% mwens pase yon vòl dirèk an mwayèn."));
  out.push(T("The day you book matters little: the cheapest day to book has on average been only about 1.3 to 1.4% cheaper than the dearest (Sunday).","Le jour où vous réservez compte peu : le jour le moins cher n’a en moyenne été qu’environ 1,3 à 1,4 % moins cher que le plus cher (le dimanche).","Jou w rezève a pa konte anpil: jou ki pi bon mache a te sèlman anviwon 1,3 a 1,4% mwens pase jou ki pi chè a (dimanch) an mwayèn."));
  out.push(T("For this very trip, Google Flights shows its own “cheapest time to book” under its first results, and can track the price for you.","Pour ce voyage précis, Google Flights montre son propre « meilleur moment pour réserver » sous ses premiers résultats, et peut suivre le prix pour vous.","Pou vwayaj sa a menm, Google Flights montre pwòp « pi bon moman pou rezève » li anba premye rezilta li yo, e li ka swiv pri a pou ou."));
  return out;}

/* her fare diary: kept on this device for each route, with no limit */
function routeKey(t){return t.from.iata+"-"+(t.to?t.to.iata:"ANY");}
function diaryAll(){try{return JSON.parse(localStorage.getItem("clavis_fares")||"{}")||{};}catch(e){return {};}}
function diary(k){return (diaryAll()[k]||[]).slice();}
function note(k,e){var all=diaryAll();(all[k]=all[k]||[]).push(e);try{localStorage.setItem("clavis_fares",JSON.stringify(all));return true;}catch(err){return false;}}
function drop(k,at){var all=diaryAll();all[k]=(all[k]||[]).filter(function(e){return e.at!==at;});try{localStorage.setItem("clavis_fares",JSON.stringify(all));}catch(err){}}
function median(a){var s=a.slice().sort(function(x,y){return x-y;}),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0;}
/* a fare judged against the others in the same currency: low (the lowest quarter), high (the highest quarter), or typical */
function verdict(list,e){var same=list.filter(function(x){return x.cur===e.cur&&x!==e;}).map(function(x){return x.price;});if(same.length<3)return null;
  var below=same.filter(function(p){return p<e.price;}).length,share=below/same.length;return share<=.25?"low":share>=.75?"high":"typical";}
/* where her own fares have been cheapest: by departure weekday, by how far ahead they were seen, by departure month */
function patterns(list){var cur={};list.forEach(function(e){cur[e.cur]=(cur[e.cur]||0)+1;});var c=Object.keys(cur).sort(function(a,b){return cur[b]-cur[a];})[0];
  var L=list.filter(function(e){return e.cur===c&&e.dep;});if(L.length<4)return null;
  function best(groupOf,names){var g={};L.forEach(function(e){var k=groupOf(e);if(k==null)return;(g[k]=g[k]||[]).push(e.price);});
    var ks=Object.keys(g).filter(function(k){return g[k].length>=2;});if(ks.length<2)return null;ks.sort(function(a,b){return median(g[a])-median(g[b]);});
    return {best:names?names(ks[0]):ks[0],worst:names?names(ks[ks.length-1]):ks[ks.length-1],save:Math.round((1-median(g[ks[0]])/median(g[ks[ks.length-1]]))*100)};}
  var days=[T("Sunday","dimanche","dimanch"),T("Monday","lundi","lendi"),T("Tuesday","mardi","madi"),T("Wednesday","mercredi","mèkredi"),T("Thursday","jeudi","jedi"),T("Friday","vendredi","vandredi"),T("Saturday","samedi","samdi")];
  return {cur:c,n:L.length,weekday:best(function(e){return new Date(e.dep+"T12:00:00").getDay();},function(k){return days[k];}),
    ahead:best(function(e){var d=Math.round((new Date(e.dep+"T12:00:00")-new Date(e.at))/864e5);return d<0?null:d<14?"0–13":d<30?"14–29":d<60?"30–59":d<120?"60–119":"120+";},function(k){return k+T(" days ahead"," jours avant"," jou anvan");}),
    month:best(function(e){return e.dep.slice(5,7);},function(k){return new Date(2026,+k-1,15).toLocaleDateString(LV.loc(),{month:"long"});})};}

/* build 208: the private tabs and the country the fare sites see */
var MASK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5c0-1.2 1-2 2.2-1.8L12 9l6.8-1.3c1.2-.2 2.2.6 2.2 1.8v1.2c0 2.6-2 4.6-4.5 4.6-1.7 0-3-.9-3.8-2.3L12 11.8l-.7 1.2c-.8 1.4-2.1 2.3-3.8 2.3C5 15.3 3 13.3 3 10.7z"/><circle cx="7.6" cy="11" r="1.2"/><circle cx="16.4" cy="11" r="1.2"/></svg>';
var GLOBE='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.6"/><ellipse cx="12" cy="12" rx="3.7" ry="8.6"/><path d="M3.9 9.1h16.2M3.9 14.9h16.2"/></svg>';
function privOn(){return LV.S.tvPrivate!==false;}
/* every link Travel draws: marked as Travel's, and as private while the switch is on (the link handler in src/core.js reads the mark) */
function tlink(sel,attrs,kids){var a=h(sel,Object.assign({target:"_blank",rel:"noopener noreferrer","data-travel":"1","data-private":privOn()?"1":"0"},attrs),kids);return a;}
/* what the switch can do on this device, said plainly where it cannot */
function privState(){if(LV.privateOk())return {ok:true};
  if(!LV.browser())return {ok:false,why:T("In a web browser, open Clavis in a private window instead.","Dans un navigateur, ouvrez Clavis dans une fenêtre privée.","Nan yon navigatè, louvri Clavis nan yon fenèt prive.")};
  if(LV.S.pages==="outside")return {ok:false,why:T("Pages open in your browser (Display): use its private window.","Pages hors de Clavis (Affichage) : ouvrez une fenêtre privée.","Paj yo louvri deyò Clavis (Afichaj): sèvi ak yon fenèt prive.")};
  if(LV.browser()==="mobile")return {ok:false,why:T("This tablet cannot open one; sites open as usual.","Pas sur cette tablette : les sites s’ouvrent normalement.","Tablèt sa a pa ka louvri youn; sit yo louvri kòm dabitid.")};
  return {ok:false,why:T("This computer cannot open one; sites open as usual.","Pas sur cet ordinateur : les sites s’ouvrent normalement.","Òdinatè sa a pa ka louvri youn; sit yo louvri kòm dabitid.")};}
/* the country the fare sites see: Cloudflare's public trace, its loc= line only (the address on the line above it is never read), asked
   only when she presses, with no cookies and nothing cached; the answer is shown, not saved */
var SEEN=null;
function seenAsk(){return LV.fetch("https://www.cloudflare.com/cdn-cgi/trace",{as:"text",cache:"no-store",timeout:9000,name:"Cloudflare"}).then(function(txt){
  var m=/^loc=([A-Z0-9]{2})$/m.exec(String(txt||""));if(!m)throw new Error("Cloudflare gave no country");SEEN={cc:m[1],at:Date.now()};return SEEN;});}
function countryName(cc){if(cc==="T1")return "Tor";if(cc==="XX")return "";
  try{if((LV.lang()==="fr"||LV.five())&&window.Intl&&Intl.DisplayNames){var n=new Intl.DisplayNames([LV.five()?LV.loc():"fr"],{type:"region"}).of(cc);if(n&&n!==cc)return n;}}catch(e){}
  return country(cc);}
/* build 224: Iter, the owner's own VPN app, where it is on this device (the owner's choice, 25 December 2026: Travel gains a key that opens
   the VPN app, and after a change Check shows the new country). Clavis needs it for nothing: where it is not installed, in a web
   browser and inside another app there is no key, and the words stay "your VPN app". Iter is told the two letters of a country and
   nothing else, it connects only when a person presses its globe, and Cloudflare is still asked only when Check is pressed. */
var ITER=false,ITAT=0;
function iterAsk(){var a=null;try{a=window.pywebview&&window.pywebview.api;}catch(e){}
  if(a&&typeof a.iter_here==="function")return Promise.resolve(a.iter_here()).then(function(x){return x===true;},function(){return false;});
  try{if(window.CarpeNative&&typeof window.CarpeNative.iterHere==="function")return Promise.resolve(window.CarpeNative.iterHere()===true);}catch(e){}
  return Promise.resolve(false);}
function iterOpen(cc){var a=null;try{a=window.pywebview&&window.pywebview.api;}catch(e){}
  if(a&&typeof a.iter_open==="function")return Promise.resolve(a.iter_open(cc)).then(function(x){return x===true;},function(){return false;});
  try{return Promise.resolve(window.CarpeNative.iterOpen(cc)===true);}catch(e){return Promise.resolve(false);}}
/* the country Iter is opened at: where the trip goes, or where it leaves from when the fare sites see that one already */
function iterFor(t){var to=t&&t.to&&t.to.cc,from=t&&t.from&&t.from.cc,seen=SEEN&&SEEN.cc;return to&&to!==seen?to:from&&from!==seen?from:to||from||"";}
function guard(root,t){var UI=LV.ui,box=h("div.tv-guard",{id:"tv-guard"});
  function cell(icon,cls,title,line,ctl){return h("div.tv-gc."+cls,null,[h("span.tv-ic",{html:icon}),h("span.tv-gt",null,[h("b",{text:title}),typeof line==="string"?h("span.tv-gw",{text:line}):line]),ctl]);}
  function draw(){LV.clear(box);var ps=privState(),on=privOn()&&ps.ok;
    var c=h("input",{type:"checkbox",id:"tv-private",checked:on,disabled:!ps.ok,on:{change:function(){LV.set("tvPrivate",c.checked);
      LV.qsa("a[data-travel]",root).forEach(function(a){a.setAttribute("data-private",c.checked?"1":"0");});draw();}}});
    var sw=h("label.switch.tv-sw",{"data-tip":T("Private tabs for Travel","Onglets privés pour Voyages","Onglè prive pou Vwayaj")},[c,h("span.track",{"aria-hidden":"true"}),h("span.vh",{text:T("Private tabs","Onglets privés","Onglè prive")})]);
    box.appendChild(cell(MASK,"tv-gp",T("Private tabs","Onglets privés","Onglè prive"),
      !ps.ok?ps.why:on?T("Nothing is kept, so no site can recognise a search you repeat.","Rien n’est gardé : aucun site ne reconnaît vos recherches.","Anyen pa kenbe: okenn sit pa ka rekonèt yon rechèch ou refè.")
        :T("Off: sites open in ordinary tabs, which keep their cookies.","Désactivés : onglets ordinaires, qui gardent les cookies.","Etenn: sit yo louvri nan onglè òdinè, ki kenbe cookie yo."),sw));
    var busy=false,nm=SEEN?countryName(SEEN.cc):"",K=T("Check","Vérifier","Verifye");
    var how=ITER?T("To compare another country’s fares, change it in Iter, check again and reopen the fare sites.","Pour comparer les tarifs d’un autre pays, changez-le dans Iter, vérifiez à nouveau et rouvrez les sites de tarifs.","Pou konpare pri yon lòt peyi, chanje l nan Iter, verifye ankò epi louvri sit pri yo ankò.")
      :T("To compare another country’s fares, change it in your VPN app, check again and reopen the fare sites.","Pour comparer les tarifs d’un autre pays, changez-le dans votre application VPN, vérifiez à nouveau et rouvrez les sites de tarifs.","Pou konpare pri yon lòt peyi, chanje l nan aplikasyon VPN ou, verifye ankò epi louvri sit pri yo ankò.");
    var key=UI.key(K,function(){if(busy)return;
      if(!LV.online()){LV.toast(LV.S.offlineOnly?T("Not asked: Clavis stays offline.","Pas demandé : Clavis reste hors ligne.","Pa mande: Clavis rete san entènèt."):T("Not asked: you are offline.","Pas demandé : vous êtes hors ligne.","Pa mande: ou san entènèt."));return;}
      busy=true;key.disabled=true;key.textContent=T("Checking…","Vérification…","Ap verifye…");var first=!SEEN;
      seenAsk().then(function(){busy=false;draw();if(first)LV.toast(how,9000);},function(){busy=false;key.disabled=false;key.textContent=K;
        LV.toast(T("Cloudflare did not answer. Try again in a moment.","Cloudflare n’a pas répondu. Réessayez dans un instant.","Cloudflare pa reponn. Eseye ankò nan yon ti moman."));});},"small",{id:"tv-seen-go"});
    key.setAttribute("data-tip",how);
    var line=SEEN?h("span.tv-gw",{"data-tip":how},[h("b",{text:nm||T("Not known","Inconnu","Pa konnen")}),
        document.createTextNode(" · "+(ITAT>SEEN.at?T("before Iter opened","avant l’ouverture d’Iter","anvan Iter te louvri")
          :T("checked at ","vérifié à ","verifye a ")+new Date(SEEN.at).toLocaleTimeString(LV.loc(),{hour:"2-digit",minute:"2-digit"})))])
      :T("Clavis asks Cloudflare only when you press Check.","Cloudflare n’est interrogé que si vous appuyez.","Clavis mande Cloudflare sèlman lè w peze.");
    var keys=key,cc=ITER?iterFor(t):"",to=cc&&countryName(cc);
    if(to){var tell=T("Opens Iter at "+to+". It connects only when you press its globe; then press Check here.","Ouvre Iter avec ce pays choisi : "+to+". Il ne se connecte que si vous appuyez sur son globe ; appuyez ensuite sur Vérifier ici.","Louvri Iter ak peyi sa a chwazi: "+to+". Li konekte sèlman lè w peze glòb li a; apre sa, peze Verifye isit la.",LV.w("Opens Iter at {0}. It connects only when you press its globe; then press Check here.",to));
      var go=UI.key(T("Open Iter","Ouvrir Iter","Louvri Iter"),function(){go.disabled=true;iterOpen(cc).then(function(ok){ITER=ok;if(ok)ITAT=Date.now();draw();
        LV.toast(ok?T("Iter opens at "+to+". Connect there, come back and press Check.","Iter s’ouvre, pays choisi : "+to+". Connectez-vous-y, revenez et appuyez sur Vérifier.","Iter ap louvri, peyi chwazi a: "+to+". Konekte ladan l, retounen epi peze Verifye.",LV.w("Iter opens at {0}. Connect there, come back and press Check.",to))
          :T("Iter did not open. Open it yourself, then press Check.","Iter ne s’est pas ouvert. Ouvrez-le vous-même, puis appuyez sur Vérifier.","Iter pa louvri. Louvri l ou menm, epi peze Verifye."),9000);});},"small",{id:"tv-iter","data-tip":tell,"data-country":cc});
      keys=h("span.tv-keys",null,[go,key]);}
    box.appendChild(cell(GLOBE,"tv-gs",T("Where the fare sites see you","Où les sites de tarifs vous voient","Kote sit pri yo wè w"),line,keys));}
  draw();iterAsk().then(function(is){if(is!==ITER){ITER=is;draw();}});return box;}

/* the room */
function field(id,lab,input){return h("label.tv-f",{"for":id},[h("span.tv-l",{text:lab}),input]);}
function picker(id,ph,val,onPick){var inp=h("input.field",{id:id,type:"text",autocomplete:"off",spellcheck:"false",placeholder:ph,value:val?label(val):""});
  var box=h("ul.tv-sug",{role:"listbox",hidden:true}),wrap=h("div.tv-pick",null,[inp,box]),pick=val||null;
  function close(){box.hidden=true;LV.clear(box);}
  var gen=0;
  function opt(a,extra){return h("li",{role:"option",tabindex:"-1",on:{mousedown:function(e){e.preventDefault();pick=a;inp.value=label(a);onPick(a);close();}}},[h("b",{text:a.iata}),h("span",{text:" "+cityOf(a)+" · "+a.name+" · "+countryName(a.cc)+(extra||"")})]);}
  inp.addEventListener("input",function(){pick=null;onPick(null);var q=inp.value.trim(),my=++gen;if(q.length<2){close();return;}airports().then(function(){LV.clear(box);var found=find(q,8);found.forEach(function(a){box.appendChild(opt(a));});
      box.hidden=!box.childNodes.length;
      /* no airport goes by this name: where the place is, and the airports nearest it (online, from Open-Meteo's gazetteer) */
      var exact=found.some(function(a){return a.ctoks.join(" ")===tok(q).join(" ");});
      if(!exact&&q.length>=3&&LV.online()&&LV.weather)setTimeout(function(){if(my!==gen)return;LV.weather.geocode(q).then(function(pl){if(my!==gen||!pl.length)return;var g=pl[0],near=nearest(g.lat,g.lon,3);if(!near.length)return;
        box.appendChild(h("li.tv-near",{"aria-hidden":"true",text:T("Nearest to ","Les plus proches de ","Pi pre ")+g.name+(g.country?", "+g.country:"")}));
        near.forEach(function(x){box.appendChild(opt(x.a," · "+Math.round(x.km)+" km"));});box.hidden=false;},function(){});},350);});});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&!box.hidden&&box.firstChild){e.preventDefault();box.firstChild.dispatchEvent(new MouseEvent("mousedown"));}if(e.key==="Escape")close();});
  inp.addEventListener("blur",function(){setTimeout(close,120);});
  return wrap;}
/* build 118: the room on one screen. Her words (27 November 2026): "I like the Travel page preview but I think that the page needs to be
   redesigned, it is too much all at once and makes the page too long. I don't want to keep scrolling". So the trip is asked for in two
   short lines, the timing is said at a glance in a line of its own, and the rest is in tabs, one at a time: Fares, Airlines, Trains, When
   to book, Fare diary, Weather. Every comparison opens on Fares. */
var TABS=[["fares",["Fares","Tarifs","Pri"]],["airlines",["Airlines","Compagnies","Konpayi"]],["trains",["Trains","Trains","Tren"]],
  ["when",["When to book","Quand réserver","Ki lè pou rezève"]],["diary",["Fare diary","Carnet de tarifs","Kaye pri"]],["weather",["Weather","Météo","Tan"]]];
function glance(t){var out=[],dom=t.to&&t.to.cc===t.from.cc,ideal=dom?39:89;
  if(t.dep){var d=new Date(t.dep+"T12:00:00"),days=Math.round((d-new Date())/864e5);
    if(days>=0)out.push(days>ideal+30?T("In "+days+" days · early: watch the fares","Dans "+days+" jours · en avance : surveillez les tarifs","Nan "+days+" jou · bonè: siveye pri yo",LV.w("In {0} days · early: watch the fares",days))
      :days<Math.max(14,ideal-40)?T("In "+days+" days · close: book when a fare is low","Dans "+days+" jours · proche : réservez quand un tarif est bas","Nan "+days+" jou · pre: rezève lè yon pri ba",LV.w("In {0} days · close: book when a fare is low",days))
      :T("In "+days+" days · a good time to book","Dans "+days+" jours · un bon moment pour réserver","Nan "+days+" jou · bon moman pou rezève",LV.w("In {0} days · a good time to book",days)));
    var wd=d.getDay();if(wd===0||wd===5||wd===6)out.push(T("Leaving at the weekend · Monday to Wednesday is about 13% cheaper","Départ le week-end · du lundi au mercredi, environ 13 % de moins","Depa wikenn · lendi rive mèkredi anviwon 13% mwens"));}
  else out.push(T("Add a date for advice on when to fly","Ajoutez une date pour savoir quand voler","Mete yon dat pou konnen ki lè pou vole"));
  if(t.nonstop)out.push(T("Nonstop · one stop is about 22% cheaper","Sans escale · avec une escale, environ 22 % de moins","San eskal · ak yon eskal anviwon 22% mwens"));
  return out;}
LV.ui.travel=function(m,p){var UI=LV.ui,v=h("div.view.travel");m.appendChild(v);document.title=T("Travel","Voyages","Vwayaj")+" · Clavis";
  v.appendChild(h("header.tv-top",null,[h("div.eyebrow",{text:T("Travel","Voyages","Vwayaj")}),
    h("h1.h1",{text:T("Find the cheaper fare, from people you can trust","Trouver le tarif le moins cher, auprès de qui l’on peut se fier","Jwenn pri ki pi ba a, nan men moun ou ka fè konfyans")}),
    h("p.small.muted.tv-lede",{text:T("Every airline's fares compared, the airline to book with directly, and the right time to book. Clavis shows no price it has not seen.","Les tarifs de toutes les compagnies comparés, la compagnie avec qui réserver directement, et le bon moment pour réserver. Clavis n’affiche aucun prix qu’il n’a pas vu.","Pri tout konpayi konpare, konpayi pou rezève dirèkteman, ak bon moman pou rezève. Clavis pa montre okenn pri li pa wè.")})]));
  var t={from:null,to:null,dep:p.dep||"",ret:p.ret||"",adults:+p.n||1,cabin:p.cabin||"economy",flex:p.flex==="1",nonstop:p.nonstop==="1"};
  var form=h("form.card.tv-form",{on:{submit:function(e){e.preventDefault();go();}}});v.appendChild(form);
  var fromP=picker("tv-from",T("City, airport or code","Ville, aéroport ou code","Vil, ayewopò oswa kòd"),null,function(a){t.from=a;});
  var toP=picker("tv-to",T("City, airport or code, or empty for anywhere","Ville, aéroport ou code, ou vide pour n’importe où","Vil, ayewopò oswa kòd, oswa vid pou nenpòt kote"),null,function(a){t.to=a;});
  var dep=h("input.field",{id:"tv-dep",type:"date",value:t.dep}),ret=h("input.field",{id:"tv-ret",type:"date",value:t.ret}),n=h("input.field",{id:"tv-n",type:"number",min:"1",max:"9",value:String(t.adults)});
  var cab=h("select.field",{id:"tv-cabin"},Object.keys(CABIN).map(function(k){return h("option",{value:k,selected:k===t.cabin,text:T(CABIN[k][0],CABIN[k][1],CABIN[k][2])});}));
  var flex=h("input",{id:"tv-flex",type:"checkbox",checked:t.flex}),ns=h("input",{id:"tv-nonstop",type:"checkbox",checked:t.nonstop});
  var fF=field("tv-from",T("From","De","Soti"),fromP),fT=field("tv-to",T("To","À","Rive"),toP);fF.classList.add("tv-wide");fT.classList.add("tv-wide");
  form.appendChild(h("div.tv-grid",null,[fF,fT,field("tv-dep",T("Leave","Départ","Depa"),dep),field("tv-ret",T("Return","Retour","Retou"),ret),
    field("tv-n",T("Adults","Adultes","Granmoun"),n),field("tv-cabin",T("Cabin","Cabine","Kabin"),cab)]));
  form.appendChild(h("div.tv-opts",null,[h("label",null,[flex,T(" Flexible (±3 days)"," Souple (±3 jours)"," Fleksib (±3 jou)")]),h("label",null,[ns,T(" Nonstop only"," Sans escale seulement"," San eskal sèlman")]),
    h("button.key.primary",{type:"submit",id:"tv-go"},T("Compare fares","Comparer les tarifs","Konpare pri yo"))]));
  var out=h("div.tv-out",{id:"tv-out"});v.appendChild(out);
  function go(){t.dep=dep.value;t.ret=ret.value;t.adults=Math.max(1,Math.min(9,+n.value||1));t.cabin=cab.value;t.flex=flex.checked;t.nonstop=ns.checked;
    if(!t.from){LV.toast(T("Choose where you leave from.","Choisissez d’où vous partez.","Chwazi kote w ap pati."));var f=document.getElementById("tv-from");if(f)f.focus();return;}
    LV.clear(out);draw(out,t);}
  function setTrip(a,b){if(a){t.from=a;LV.qs("input",fromP).value=label(a);}if(b){t.to=b;LV.qs("input",toP).value=label(b);}}
  /* before any trip: what to do, and the routes she keeps a diary for, one press each */
  function waiting(){LV.clear(out);out.appendChild(h("p.small.muted.tv-empty",{text:T("Choose where you leave from and where you are going, then press Compare fares.","Choisissez d’où vous partez et où vous allez, puis appuyez sur Comparer les tarifs.","Chwazi kote w ap pati ak kote w prale, epi peze Konpare pri yo.")}));
    var keys=Object.keys(diaryAll()).filter(function(k){return /^[A-Z]{3}-([A-Z]{3}|ANY)$/.test(k)&&AIR&&AIR.by[k.slice(0,3)];});
    if(keys.length)out.appendChild(h("div.tv-glance",null,[h("span.tv-l",{text:T("Your routes","Vos trajets","Wout ou yo")})].concat(keys.slice(0,8).map(function(k){var a=AIR.by[k.slice(0,3)],b=AIR.by[k.slice(4)]||null;
      return UI.key(k.slice(0,3)+" → "+(b?k.slice(4):T("anywhere","n’importe où","nenpòt kote")),function(){setTrip(a,b);go();},"small",{"data-tip":label(a)+" → "+(b?label(b):T("anywhere","n’importe où","nenpòt kote"))});}))));}
  /* a trip asked for from a search or a link: filled in, and compared at once */
  airports().then(function(){var a=p.from&&(AIR.by[String(p.from).toUpperCase()]||find(p.from,1)[0]),b=p.to&&(AIR.by[String(p.to).toUpperCase()]||find(p.to,1)[0]);
    setTrip(a,b);if(a)go();else waiting();});};
function draw(out,t){var UI=LV.ui;
  out.appendChild(h("div.tv-glance",{id:"tv-glance"},glance(t).map(function(s){return h("span.tv-g",{text:s});})));
  var al=airlinesFor(t),tr=trainsFor(t),P={},made={};
  var tabs=h("div.tabs.tv-tabs",{role:"tablist","aria-label":T("Your trip","Votre voyage","Vwayaj ou")}),panes=h("div.tv-panes");out.appendChild(tabs);out.appendChild(panes);
  TABS.forEach(function(x){var id=x[0];if((id==="airlines"&&!al.length)||(id==="trains"&&!tr.length)||(id==="weather"&&!(t.to&&LV.weather)))return;
    tabs.appendChild(h("button.tab",{type:"button",role:"tab",id:"tv-tab-"+id,"aria-selected":"false","aria-controls":"tv-p-"+id,tabindex:"-1",on:{click:function(){show(id);}}},T(x[1][0],x[1][1],x[1][2])));
    P[id]=h("section.card.tv-pane"+(id==="diary"?".tv-diary":""),{id:"tv-p-"+id,role:"tabpanel","aria-labelledby":"tv-tab-"+id,hidden:true});panes.appendChild(P[id]);});
  function show(id){LV.qsa(".tab",tabs).forEach(function(b){var on=b.id==="tv-tab-"+id;b.setAttribute("aria-selected",on?"true":"false");b.tabIndex=on?0:-1;});
    Object.keys(P).forEach(function(k){P[k].hidden=k!==id;});
    if(id==="weather"&&!made.weather){made.weather=1;LV.weather.show(P.weather,"weather in "+cityOf(t.to)+", "+country(t.to.cc),null);}}
  /* the arrow keys move along the tabs, as they do in any tab strip */
  tabs.addEventListener("keydown",function(e){var list=LV.qsa(".tab",tabs),i=list.indexOf(document.activeElement);if(i<0)return;
    var j=e.key==="ArrowRight"?(i+1)%list.length:e.key==="ArrowLeft"?(i-1+list.length)%list.length:e.key==="Home"?0:e.key==="End"?list.length-1:-1;
    if(j<0)return;e.preventDefault();list[j].focus();list[j].click();});
  /* Fares: the trusted engines, each opened at the very trip */
  P.fares.appendChild(h("div.tv-links",null,engines(t).map(function(e){return tlink("a.tv-link",{href:e[1],"data-tip":e[2]},[h("b",{text:e[0]+" ↗"}),h("span",{text:e[3]})]);})));
  P.fares.appendChild(h("p.small.muted.tv-fine",{text:T("Each opens your trip with every airline's fares on it. Live prices inside Clavis need a fare data source, so Clavis shows none it has not seen.","Chacun ouvre votre voyage avec les tarifs de toutes les compagnies. Les prix en direct dans Clavis demandent une source de données ; Clavis n’en montre aucun qu’il n’a pas vu.","Chak louvri vwayaj ou ak pri tout konpayi yo. Pri an dirèk nan Clavis bezwen yon sous done; Clavis pa montre okenn li pa wè.")}));
  P.fares.appendChild(guard(out,t));
  if(P.airlines){P.airlines.appendChild(h("p.small.muted.tv-fine",{text:T("The airlines that call either end of your trip home. Booking with the airline itself keeps changes, refunds and help in one place.","Les compagnies basées à l’un ou l’autre bout de votre voyage. Réserver auprès de la compagnie garde modifications, remboursements et aide au même endroit.","Konpayi ki baze nan youn oswa lòt bout vwayaj ou. Rezève ak konpayi a menm kenbe chanjman, ranbousman ak èd nan yon sèl kote.")}));
    P.airlines.appendChild(h("div.tv-chips",null,al.map(function(a){return tlink("a.key.small",{href:a[2],"data-tip":T("Open ","Ouvrir ","Louvri ")+a[1]+" ("+countryName(a[0])+")"},a[1]+" ↗");})));}
  if(P.trains){P.trains.appendChild(h("p.small.muted.tv-fine",{text:T("Trains and coaches, booked with the operators themselves.","Trains et cars, réservés auprès des transporteurs eux-mêmes.","Tren ak bis, rezève ak konpayi yo menm.")}));
    P.trains.appendChild(h("div.tv-chips",null,tr.map(function(x){return tlink("a.key.small",{href:x[1]},x[0]+" ↗");})));}
  P.when.appendChild(h("ul.tv-adv",null,advice(t).map(function(s){return h("li",{text:s});})));
  P.when.appendChild(h("p.small.muted.tv-fine",null,[T("Averages from Google Flights' own data, published by Google; any one route can differ: ","Moyennes tirées des données de Google Flights, publiées par Google ; un trajet donné peut différer : ","Mwayèn ki soti nan done Google Flights, Google pibliye; yon wout ka diferan: ")].concat(SRC.map(function(s,i){return [i?" · ":"",h("a",{href:s[1],target:"_blank",rel:"noopener noreferrer",text:s[0]})];}).flat())));
  /* the diary */
  var k=routeKey(t),sec=P.diary,all=false;
  function redraw(){LV.clear(sec);var list=diary(k);
    sec.appendChild(h("p.small.muted.tv-fine",{text:T("Note each fare you see for ","Notez chaque tarif que vous voyez pour ","Note chak pri ou wè pou ")+label(t.from)+" → "+(t.to?label(t.to):T("anywhere","n’importe où","nenpòt kote"))+T(". Clavis keeps them on this device and judges each new one against the others.",". Clavis les garde sur cet appareil et juge chaque nouveau tarif par rapport aux autres.",". Clavis kenbe yo sou aparèy sa a epi jije chak nouvo pri parapò ak lòt yo.")}));
    var price=h("input.field",{id:"tv-price",type:"number",min:"0",step:"0.01",placeholder:T("Price","Prix","Pri")}),cur=h("input.field",{id:"tv-cur",type:"text",maxlength:"3",value:(list[list.length-1]||{}).cur||(LV.lang()==="en"&&/US/.test(navigator.language||"")?"USD":"EUR")});
    var who=h("input.field",{id:"tv-who",type:"text",placeholder:T("Airline","Compagnie","Konpayi")}),where=h("input.field",{id:"tv-where",type:"text",placeholder:T("Seen on","Vu sur","Wè sou")});
    sec.appendChild(h("div.tv-note",null,[price,cur,who,where,UI.key(T("Note this fare","Noter ce tarif","Note pri sa a"),function(){var pr=parseFloat(price.value);if(!(pr>0)){price.focus();return;}
      var e={price:pr,cur:(cur.value||"EUR").toUpperCase().slice(0,3),airline:who.value.trim(),site:where.value.trim(),dep:t.dep||"",ret:t.ret||"",at:Date.now()};note(k,e);
      var vd=verdict(diary(k),e);LV.toast(vd?T("Noted: this fare is "+{low:"low",typical:"typical",high:"high"}[vd]+" for this route by your records.","Noté : ce tarif est "+{low:"bas",typical:"habituel",high:"élevé"}[vd]+" pour ce trajet d’après votre carnet.","Note: pri sa a "+{low:"ba",typical:"nòmal",high:"wo"}[vd]+" pou wout sa a dapre kaye ou.",vd==="low"?LV.w("Noted: this fare is low for this route by your records."):vd==="high"?LV.w("Noted: this fare is high for this route by your records."):LV.w("Noted: this fare is typical for this route by your records.")):T("Noted. With three fares or more, Clavis judges each new one.","Noté. À partir de trois tarifs, Clavis juge chaque nouveau tarif.","Note. Apati twa pri, Clavis jije chak nouvo pri."));redraw();},"small primary",{id:"tv-note"})]));
    if(!list.length)return;
    var byCur={};list.forEach(function(e){(byCur[e.cur]=byCur[e.cur]||[]).push(e.price);});
    sec.appendChild(h("div.tv-stats",null,Object.keys(byCur).map(function(c){var a=byCur[c];return h("div.tv-stat",null,[h("b",{text:c}),
      h("span",{text:T("lowest ","le plus bas ","pi ba ")+Math.min.apply(null,a)+" · "+T("typical ","habituel ","nòmal ")+Math.round(median(a))+" · "+T("highest ","le plus haut ","pi wo ")+Math.max.apply(null,a)+" · "+a.length+T(" noted"," notés"," note")})]);})));
    var pt=patterns(list);
    if(pt){var lines=[];if(pt.weekday)lines.push(T("Cheapest departure day by your fares: ","Jour de départ le moins cher d’après vos tarifs : ","Jou depa ki pi bon mache dapre pri ou yo: ")+pt.weekday.best+" ("+pt.weekday.save+"% "+T("below ","sous ","pi ba pase ")+pt.weekday.worst+")");
      if(pt.ahead)lines.push(T("Cheapest when seen ","Le moins cher quand vu ","Pi bon mache lè w wè l ")+pt.ahead.best+" ("+pt.ahead.save+"% "+T("below ","sous ","pi ba pase ")+pt.ahead.worst+")");
      if(pt.month)lines.push(T("Cheapest month to travel by your fares: ","Mois le moins cher pour voyager d’après vos tarifs : ","Mwa ki pi bon mache pou vwayaje dapre pri ou yo: ")+pt.month.best+" ("+pt.month.save+"% "+T("below ","sous ","pi ba pase ")+pt.month.worst+")");
      if(lines.length)sec.appendChild(h("ul.tv-adv",null,lines.map(function(s){return h("li",{text:s});})));}
    var latest=list.slice().reverse(),shown=all?latest:latest.slice(0,6);
    sec.appendChild(h("ol.tv-list",null,shown.map(function(e){var vd=verdict(list,e);
      return h("li",null,[h("b",{text:e.price+" "+e.cur}),h("span",{text:" · "+[e.airline,e.site,e.dep&&(T("leaving ","départ ","depa ")+e.dep),UI.when(e.at)].filter(Boolean).join(" · ")}),
        vd?h("span.badge."+(vd==="low"?"high":vd==="high"?"low":"medium"),{text:{low:T("low","bas","ba"),typical:T("typical","habituel","nòmal"),high:T("high","élevé","wo")}[vd]}):null,
        UI.key("×",function(){drop(k,e.at);redraw();},"tiny ghost",{"aria-label":T("Remove this fare","Retirer ce tarif","Retire pri sa a")})]);})));
    if(latest.length>6)sec.appendChild(UI.key(all?T("Show the latest six","Voir les six derniers","Montre sis dènye yo"):T("Show all "+latest.length,"Voir les "+latest.length,"Montre tout "+latest.length,LV.w("Show all {0}",latest.length)),function(){all=!all;redraw();},"small ghost tv-more"));}
  redraw();
  show("fares");}

/* which searches ask for a trip, and from and to where */
var TRIP=[/^(?:cheap(?:est)?\s+)?(?:flights?|fares?|plane tickets?|trains?|vols?|billets? d['’]avion|tren|vòl)\s+(?:from|de|depuis|soti)\s+(.+?)\s+(?:to|à|a|pour|vers|rive|nan)\s+(.+?)\??$/i,
  /^(?:cheap(?:est)?\s+)?(?:flights?|fares?|plane tickets?|trains?|vols?|billets? d['’]avion|vòl)\s+(?:to|à|a|pour|vers|pou|nan)\s+(.+?)\??$/i,
  /^(?:cheap(?:est)?\s+)?(?:flights?|vols?|trains?)\s+([A-Za-zÀ-ÿ' .-]+?)\s+(?:to\s+|-\s*|→\s*)?([A-Za-zÀ-ÿ' .-]+)$/i];
function tripIntent(q){var s=String(q||"").trim();if(s.length>90)return null;var m=TRIP[0].exec(s);if(m)return {from:m[1],to:m[2]};m=TRIP[1].exec(s);if(m)return {from:null,to:m[1]};
  m=TRIP[2].exec(s);if(m&&!/\s(from|to|de|à)\s/i.test(s))return {from:m[1],to:m[2]};return LV.ask5&&LV.ask5.trip?LV.ask5.trip(s):null;}
LV.travel={nearest:nearest,find:find,airports:airports,engines:engines,advice:advice,verdict:verdict,patterns:patterns,tripIntent:tripIntent,trainsFor:trainsFor,airlinesFor:airlinesFor,
  /* a card above a search's results that offers the Travel room with the trip filled in */
  card:function(q){var it=tripIntent(q);if(!it)return null;var UI=LV.ui,par={};if(it.from)par.from=it.from;if(it.to)par.to=it.to;
    return h("section.answer.tv-ans",null,[h("div.q",{text:T("Travel","Voyages","Vwayaj")}),h("div.big",{text:(it.from?it.from+" → ":"")+(it.to||"")}),
      h("p.small.muted",{text:T("Compare every airline's fares on the trusted engines, book directly with the airline, find the trains, and see when fares have been lowest.","Comparez les tarifs de toutes les compagnies, réservez directement auprès de la compagnie, trouvez les trains et voyez quand les tarifs ont été les plus bas.","Konpare pri tout konpayi yo, rezève dirèkteman ak konpayi a, jwenn tren yo epi wè ki lè pri yo te pi ba.")}),
      UI.key(T("Plan this trip","Préparer ce voyage","Prepare vwayaj sa a")+" ✈",function(){LV.go("travel",par);},"small primary",{id:"tv-plan"})]);}};
})();
