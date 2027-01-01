/* CLAVIS · QUICK ANSWERS, AS GOOGLE GIVES THEM, WITH NO AI (build 143).
   Her words (28 November 2026): "close the gap between Clavis and Google to achieve full and absolute parity in features and functions
   but make Clavis better and more refined." Google answers some questions at the head of its results; so does Clavis now, each one
   worked out here by plain rules or read from a named public source, and each saying which. Nothing is generated, nothing guessed:
   - money: "100 dollars in euros", "50 euros en gourdes", "100 dola an goud", "exchange rate dollar gourde": the European Central
     Bank's reference rates (through Frankfurter), and for the currencies the Bank does not publish (the gourde among them)
     ExchangeRate-API's open rates; each with its date, kept on this device for use with no connection; a converter to change it;
   - the time anywhere: "time in Tokyo", "quelle heure est-il à Montréal", "ki lè li ye Pòtoprens", and the time difference between
     two places: the device's own clock and time zones, and Open-Meteo's gazetteer for a place the device does not know by name;
   - the sun: sunrise, sunset, solar noon and the day's length, worked out here (NOAA's sunrise equation) for a place;
   - the moon: tonight's phase, drawn, how much of it is lit, and the next new, first quarter, full and last quarter moons, worked out
     here (Jean Meeus's equations, within a minute);
   - the public holidays of a country and a year (Nager.Date), the next one first;
   - on the device alone: a coin, dice, a random number, a colour and its codes, a timer, a stopwatch, and a function drawn as a graph. */
(function(){
"use strict";
var LV=window.LV,T=LV.T,h=LV.h,F={},enc=encodeURIComponent,HOUR=36e5,R=Math.PI/180;
function key(label,on,cls,attrs){return LV.ui.key(label,on,cls,attrs);}
function nfc(s){s=String(s==null?"":s);try{s=s.normalize("NFC");}catch(e){}return s.replace(/[‘’ʼ]/g,"'");}
/* folded for matching, one letter for one letter (so a match marks the same place in the words as she wrote them) */
function fold(s){s=nfc(s);var out="";for(var i=0;i<s.length;i++){var c=s.charAt(i),d=c;try{d=c.normalize("NFD").replace(/[̀-ͯ]/g,"");}catch(e){}
  d=d.toLowerCase();if(d.length!==1){d=c.toLowerCase();if(d.length!==1)d=c;}out+=d;}return out;}
function cached(parts,fn,maxAge){var k=LV.cache.key(["facts"].concat(parts));
  return LV.cache.get(k,maxAge).then(function(v){if(v)return v.data;
    return fn().then(function(d){LV.cache.put(k,d);return d;},function(e){return LV.cache.get(k).then(function(old){if(old){var d=old.data;if(d&&typeof d==="object")d.__old=old.at;return d;}throw e;});});});}
function fmtNum(v,dec){try{return new Intl.NumberFormat(LV.loc(),dec==null?{maximumFractionDigits:2}:{minimumFractionDigits:dec,maximumFractionDigits:dec}).format(v);}catch(e){return String(v);}}
function sigNum(v){if(!isFinite(v))return "";var a=Math.abs(v);if(a>=1)return fmtNum(v,2);try{return new Intl.NumberFormat(LV.loc(),{maximumSignificantDigits:4}).format(v);}catch(e){return String(v);}}
function src(text,url){return h("p.small.muted.fx-from",null,[text,url?" · ":"",url?h("a",{href:url,target:"_blank",rel:"noopener noreferrer",text:LV.host(url)+" ↗"}):null]);}
function shell(id,head){var c=h("section.answer.fx-card",{id:id});c.appendChild(h("div.q",{text:head}));return c;}
function title(s){return String(s||"").replace(/(^|[\s(-])([a-zà-ÿ])/g,function(m,a,b){return a+b.toUpperCase();});}
function cap1(s){s=String(s||"");return s.charAt(0).toUpperCase()+s.slice(1);}

/* =================== MONEY =================== */
/* code: [its name in English, French and Kreyòl], then the words and signs that name it (folded) */
var CUR={USD:[["US dollars","dollars américains","dola ameriken"],"usd|$|us$|us dollar|us dollars|dollar|dollars|american dollar|american dollars|dollar americain|dollars americains|dola|dola ameriken|dollar us|dollars us|buck|bucks"],
  EUR:[["euros","euros","ewo"],"eur|€|euro|euros|ewo"],
  HTG:[["Haitian gourdes","gourdes haïtiennes","goud ayisyen"],"htg|gourde|gourdes|goud|gdes|haitian gourde|haitian gourdes|gourde haitienne|gourdes haitiennes|goud ayisyen"],
  GBP:[["pounds sterling","livres sterling","liv esterlin"],"gbp|£|pound|pounds|pound sterling|pounds sterling|sterling|british pound|british pounds|livre|livres|livre sterling|livres sterling|liv|liv esterlin"],
  CAD:[["Canadian dollars","dollars canadiens","dola kanadyen"],"cad|c$|ca$|canadian dollar|canadian dollars|dollar canadien|dollars canadiens|dola kanadyen"],
  DOP:[["Dominican pesos","pesos dominicains","peso dominiken"],"dop|rd$|dominican peso|dominican pesos|peso dominicain|pesos dominicains|peso dominiken|pezo dominiken"],
  JMD:[["Jamaican dollars","dollars jamaïcains","dola jamayiken"],"jmd|j$|jamaican dollar|jamaican dollars|dollar jamaicain|dollars jamaicains|dola jamayiken"],
  BSD:[["Bahamian dollars","dollars bahaméens","dola bayameyen"],"bsd|bahamian dollar|bahamian dollars|dollar bahameen|dollars bahameens"],
  XCD:[["East Caribbean dollars","dollars des Caraïbes orientales","dola Karayib lès"],"xcd|ec$|east caribbean dollar|east caribbean dollars"],
  TTD:[["Trinidad and Tobago dollars","dollars de Trinité-et-Tobago","dola Trinidad"],"ttd|tt$|trinidad dollar|trinidad dollars"],
  CUP:[["Cuban pesos","pesos cubains","peso kiben"],"cup|cuban peso|cuban pesos|peso cubain|pesos cubains"],
  MXN:[["Mexican pesos","pesos mexicains","peso meksiken"],"mxn|mex$|mexican peso|mexican pesos|peso mexicain|pesos mexicains|peso meksiken"],
  BRL:[["Brazilian reais","réaux brésiliens","reyal brezilyen"],"brl|r$|real|reais|brazilian real|brazilian reais|real bresilien|reais bresiliens"],
  ARS:[["Argentine pesos","pesos argentins","peso ajantin"],"ars|argentine peso|argentine pesos|peso argentin|pesos argentins"],
  CLP:[["Chilean pesos","pesos chiliens","peso chilyen"],"clp|chilean peso|chilean pesos|peso chilien|pesos chiliens"],
  COP:[["Colombian pesos","pesos colombiens","peso kolonbyen"],"cop|colombian peso|colombian pesos|peso colombien|pesos colombiens"],
  PEN:[["Peruvian soles","soles péruviens","sòl pewouvyen"],"pen|sol|soles|peruvian sol|peruvian soles"],
  CHF:[["Swiss francs","francs suisses","fran swis"],"chf|swiss franc|swiss francs|franc suisse|francs suisses|fran swis"],
  JPY:[["Japanese yen","yens japonais","yèn japonè"],"jpy|¥|yen|yens|japanese yen|yen japonais|yens japonais"],
  CNY:[["Chinese yuan","yuans chinois","yuan chinwa"],"cny|rmb|yuan|yuans|renminbi|chinese yuan|yuan chinois"],
  INR:[["Indian rupees","roupies indiennes","woupi endyen"],"inr|₹|rupee|rupees|indian rupee|indian rupees|roupie|roupies|roupie indienne|roupies indiennes"],
  KRW:[["South Korean won","wons sud-coréens","won koreyen"],"krw|₩|won|wons|korean won|south korean won"],
  AUD:[["Australian dollars","dollars australiens","dola ostralyen"],"aud|a$|australian dollar|australian dollars|dollar australien|dollars australiens"],
  NZD:[["New Zealand dollars","dollars néo-zélandais","dola Nouvèl Zeland"],"nzd|nz$|new zealand dollar|new zealand dollars|dollar neo-zelandais|dollars neo-zelandais"],
  SEK:[["Swedish kronor","couronnes suédoises","kouwòn syedwa"],"sek|swedish krona|swedish kronor|couronne suedoise|couronnes suedoises"],
  NOK:[["Norwegian kroner","couronnes norvégiennes","kouwòn nòvejyen"],"nok|norwegian krone|norwegian kroner|couronne norvegienne|couronnes norvegiennes"],
  DKK:[["Danish kroner","couronnes danoises","kouwòn danwa"],"dkk|danish krone|danish kroner|couronne danoise|couronnes danoises"],
  PLN:[["Polish złoty","zlotys polonais","zloti polonè"],"pln|zloty|zlotys|polish zloty"],
  CZK:[["Czech koruna","couronnes tchèques","kouwòn tchèk"],"czk|czech koruna|couronne tcheque|couronnes tcheques"],
  HUF:[["Hungarian forints","forints hongrois","foren ongwa"],"huf|forint|forints|hungarian forint"],
  RON:[["Romanian lei","lei roumains","lei woumen"],"ron|leu|lei|romanian leu|romanian lei"],
  BGN:[["Bulgarian lev","levs bulgares","lev bilga"],"bgn|lev|leva|bulgarian lev"],
  ISK:[["Icelandic krónur","couronnes islandaises","kouwòn islandè"],"isk|icelandic krona|icelandic kronur"],
  TRY:[["Turkish lira","livres turques","lir tik"],"try|turkish lira|livre turque|livres turques"],
  RUB:[["Russian roubles","roubles russes","woub ris"],"rub|rouble|roubles|ruble|rubles|russian rouble|russian ruble"],
  ILS:[["Israeli shekels","shekels israéliens","chekèl izrayelyen"],"ils|shekel|shekels|israeli shekel"],
  AED:[["UAE dirhams","dirhams des Émirats","diram Emira"],"aed|uae dirham|uae dirhams|emirati dirham"],
  SAR:[["Saudi riyals","riyals saoudiens","riyal arabi"],"sar|saudi riyal|saudi riyals|riyal|riyals"],
  EGP:[["Egyptian pounds","livres égyptiennes","liv ejipsyen"],"egp|egyptian pound|egyptian pounds|livre egyptienne|livres egyptiennes"],
  MAD:[["Moroccan dirhams","dirhams marocains","diram marokèn"],"mad|moroccan dirham|moroccan dirhams|dirham marocain|dirhams marocains"],
  NGN:[["Nigerian naira","nairas nigérians","naira nijeryen"],"ngn|₦|naira|nairas|nigerian naira"],
  KES:[["Kenyan shillings","shillings kényans","chilen kenyen"],"kes|kenyan shilling|kenyan shillings"],
  ZAR:[["South African rand","rands sud-africains","rand sid afriken"],"zar|rand|rands|south african rand"],
  XOF:[["West African CFA francs","francs CFA (BCEAO)","fran CFA lwès"],"xof|cfa|franc cfa|francs cfa|fcfa|cfa franc|cfa francs"],
  XAF:[["Central African CFA francs","francs CFA (BEAC)","fran CFA santral"],"xaf|central african cfa franc|franc cfa beac"],
  SGD:[["Singapore dollars","dollars de Singapour","dola Singapou"],"sgd|s$|singapore dollar|singapore dollars|dollar de singapour"],
  HKD:[["Hong Kong dollars","dollars de Hong Kong","dola Hong Kong"],"hkd|hk$|hong kong dollar|hong kong dollars"],
  THB:[["Thai baht","bahts thaïlandais","bat tayilandè"],"thb|baht|bahts|thai baht"],
  PHP:[["Philippine pesos","pesos philippins","peso filipen"],"php|₱|philippine peso|philippine pesos|peso philippin|pesos philippins"],
  IDR:[["Indonesian rupiah","roupies indonésiennes","woupi endonezyen"],"idr|rupiah|indonesian rupiah"],
  MYR:[["Malaysian ringgit","ringgits malaisiens","ringgit malezyen"],"myr|ringgit|ringgits|malaysian ringgit"]};
var CURN={},A5=LV.ask5||null;Object.keys(CUR).forEach(function(c){CUR[c][1].split("|").forEach(function(n){CURN[n]=c;});});
/* build 224: and in Spanish, Portuguese, Italian, Dutch and German (src/i18n/ask5.js); a word the first three use already keeps its meaning */
if(A5)Object.keys(A5.cur).forEach(function(c){A5.cur[c].split("|").forEach(function(n){if(!CURN[n])CURN[n]=c;});});
var ECB={AUD:1,BGN:1,BRL:1,CAD:1,CHF:1,CNY:1,CZK:1,DKK:1,EUR:1,GBP:1,HKD:1,HUF:1,IDR:1,ILS:1,INR:1,ISK:1,JPY:1,KRW:1,MXN:1,MYR:1,NOK:1,NZD:1,PHP:1,PLN:1,RON:1,SEK:1,SGD:1,THB:1,TRY:1,USD:1,ZAR:1};
var FIRST=["USD","EUR","HTG","GBP","CAD","DOP","JMD","CHF","JPY","CNY","MXN","BRL"];
function curName(c){var n=CUR[c]&&CUR[c][0];return n?T(n[0],n[1],n[2]):c;}
function curOf(s){s=fold(s).replace(/^(?:the|les?|la|des|du|de|en|in|el|los|las|il|lo|gli|os?|as?|der|die|das|den|het)\s+/,"").replace(/\s+/g," ").trim();if(!s)return null;
  if(CURN[s])return CURN[s];if(/s$/.test(s)&&CURN[s.slice(0,-1)])return CURN[s.slice(0,-1)];
  var w=s.replace(/(\w)s\b/g,"$1");return CURN[w]||null;}
/* an amount as people write it: 1,000.50 or 1 000,50 or 1.000,50 */
function amount(s){s=String(s||"").replace(/[\s  ']/g,"");if(A5)s=A5.thousands(s);if(!s)return null;var dot=s.lastIndexOf("."),com=s.lastIndexOf(",");
  if(dot>=0&&com>=0){var dec=dot>com?".":",";s=s.split(dec==="."?",":".").join("").replace(dec,".");}
  else if(com>=0){var p=s.split(",");s=(p.length>2||p[p.length-1].length===3)?p.join(""):s.replace(",",".");}
  else if(dot>=0){var q=s.split(".");if(q.length>2)s=q.join("");}
  var v=parseFloat(s);return isFinite(v)&&v>=0?v:null;}
function side(s){/* "$100", "100 dollars", "usd 100", "dollars" */s=String(s).trim();var m=/^([^\d\s]*)\s*(\d[\d\s.,'  ]*)\s*(.*)$/.exec(s),a,c;
  if(m){a=amount(m[2]);c=curOf(m[1]||m[3]);if(m[1]&&m[3])c=curOf(m[1])||curOf(m[3]);return a!=null&&c?{a:a,c:c}:null;}
  m=/^(.*?)\s+(\d[\d\s.,]*)$/.exec(s);if(m){a=amount(m[2]);c=curOf(m[1]);return a!=null&&c?{a:a,c:c}:null;}
  c=curOf(s);return c?{a:null,c:c}:null;}
function moneyAsk(f){var five=A5?A5.money(f):null;if(five&&five.turned){var tl=side(five.turned[0]),tr=curOf(five.turned[1]);return tl&&tr&&tl.a!=null&&tl.c!==tr?{type:"money",amount:tl.a,from:tl.c,to:tr}:null;}
  var s=(five?five.s:f).replace(/^(?:please\s+)?(?:convert|convertir|konveti|change|changer|chanje)\s+/,"").replace(/^(?:how much is|how much are|combien (?:font|fait|valent|vaut)|konbyen)\s+/,"").trim(),rate=!!(five&&five.rate),m;
  if((m=/^(?:the\s+)?(?:exchange rate|rate|taux de change|taux|to chanj|to echanj|to)\s+(?:(?:of|for|du|de la|de l'|des|de|pou)\s+)?(.+)$/.exec(s))){rate=true;s=m[1];}
  /* build 224: every joining word is tried in turn, as a whole word, so "100 Canadian dollars in euros" is no longer cut inside "Canadian" */
  var JOIN=A5?A5.JOIN:/\s+(?:in|to|into|en|an|nan|vers)\s+|\s*(?:=|->|→)\s*/g,parts=null;JOIN.lastIndex=0;
  while(!parts&&(m=JOIN.exec(s))){var lhs=s.slice(0,m.index),rhs=s.slice(m.index+m[0].length);if(lhs&&rhs&&!/^\d/.test(rhs)&&side(lhs)&&curOf(rhs))parts=[lhs,rhs];}
  if(!parts&&rate){var w=s.split(A5?A5.AND:/\s*(?:\/|\bet\b|\band\b|\bak\b|\bvs\b|-)\s*|\s+/).filter(Boolean);for(var i=1;i<w.length;i++){var a=curOf(w.slice(0,i).join(" ")),b=curOf(w.slice(i).join(" "));if(a&&b){parts=[w.slice(0,i).join(" "),w.slice(i).join(" ")];break;}}}
  if(!parts&&five&&five.home){var one=curOf(s);return one&&one!==five.home?{type:"money",amount:1,from:one,to:five.home}:null;}
  if(!parts)return null;var L=side(parts[0]),Rr=curOf(parts[1]);if(!L||!Rr||L.c===Rr)return null;
  if(L.a==null&&!rate&&!/^[^\d]+$/.test(parts[0]))return null;
  return {type:"money",amount:L.a==null?1:L.a,from:L.c,to:Rr};}
function ratesOf(base){if(ECB[base])return cached(["ecb",base],function(){return LV.fetch("https://api.frankfurter.dev/v1/latest?base="+base,{name:"Frankfurter"}).then(function(d){
      if(!d||!d.rates)throw new Error("Frankfurter answered nothing");var r={};for(var k in d.rates)r[k]=d.rates[k];r[base]=1;return {rates:r,date:d.date,src:"ecb"};});},6*HOUR);
  return era(base);}
function era(base){return cached(["era",base],function(){return LV.fetch("https://open.er-api.com/v6/latest/"+base,{name:"ExchangeRate-API"}).then(function(d){
    if(!d||d.result!=="success"||!d.rates)throw new Error("ExchangeRate-API answered "+(d&&d["error-type"]||"nothing"));
    return {rates:d.rates,date:new Date((d.time_last_update_unix||0)*1000).toISOString().slice(0,10),src:"era"};});},6*HOUR);}
function rate(a,b){var both=ECB[a]&&ECB[b];return (both?ratesOf(a):era(a)).then(function(r){var x=r.rates[b];if(!isFinite(x))throw new Error("no rate");return {rate:x,date:r.date,src:r.src,old:r.__old||0};});}
function moneyCard(q){var c=shell("fx-money",T("Currency","Devises","Lajan")),st={a:q.amount,from:q.from,to:q.to};
  var line=h("div.small.muted.fx-l"),big=h("div.big.fx-big",{text:"…"}),inv=h("div.small.muted.fx-inv"),from=h("p.small.muted.fx-from");
  var amt=h("input.field.fx-amt",{id:"fx-amt",type:"text",inputmode:"decimal","aria-label":T("Amount","Montant","Kantite"),value:fmtNum(st.a)});
  var opts=FIRST.concat(Object.keys(CUR).filter(function(k){return FIRST.indexOf(k)<0;}).sort());
  function sel(id,v,lab){var s=h("select.field.fx-sel",{id:id,"aria-label":lab},opts.map(function(k){return h("option",{value:k,text:k+" · "+curName(k)});}));s.value=v;return s;}
  var fs=sel("fx-from",st.from,T("From","De","Soti nan")),ts=sel("fx-to",st.to,T("Into","Vers","Nan"));
  var sw=key("⇄",function(){var t=fs.value;fs.value=ts.value;ts.value=t;go();},"small",{id:"fx-swap","aria-label":T("Swap the currencies","Inverser les devises","Chanje lajan yo de bò")});
  c.appendChild(line);c.appendChild(big);c.appendChild(inv);c.appendChild(h("div.fx-row",null,[amt,fs,sw,ts]));c.appendChild(from);
  var n=0;function go(){var me=++n,a=amount(amt.value);st.from=fs.value;st.to=ts.value;if(a==null){big.textContent="…";return;}
    if(st.from===st.to){line.textContent=fmtNum(a)+" "+st.from+" =";big.textContent=fmtNum(a)+" "+curName(st.to);inv.textContent="";return;}
    rate(st.from,st.to).then(function(r){if(me!==n)return;line.textContent=fmtNum(a)+" "+st.from+" =";big.textContent=sigNum(a*r.rate)+" "+curName(st.to);
      inv.textContent="1 "+st.from+" = "+sigNum(r.rate)+" "+st.to+" · 1 "+st.to+" = "+sigNum(1/r.rate)+" "+st.from;
      var d=LV.date(r.date+"T12:00:00",{day:"numeric",month:"long",year:"numeric"});LV.clear(from);
      from.appendChild(document.createTextNode(r.src==="ecb"?T("The European Central Bank's reference rate of "+d+".","Le taux de référence de la Banque centrale européenne du "+d+".","To referans Bank Santral Ewopeyen nan "+d+".",LV.w("The European Central Bank's reference rate of {0}.",d)):
        T("The open rate of "+d+", by ","Le taux ouvert du "+d+", par ","To ouvè "+d+", pa ",LV.w("The open rate of {0}, by ",d))));
      if(r.src!=="ecb"){from.appendChild(h("a",{href:"https://www.exchangerate-api.com",target:"_blank",rel:"noopener noreferrer",text:"Rates By Exchange Rate API"}));from.appendChild(document.createTextNode("."));}
      from.appendChild(document.createTextNode(" "+T("Banks and money changers add their own margin.","Les banques et les bureaux de change ajoutent leur propre marge.","Bank ak biwo chanj yo mete pwòp maj pa yo.")+(r.old?" "+T("Kept on this device; no connection just now.","Gardé sur cet appareil ; pas de connexion pour l’instant.","Kenbe sou aparèy sa a; pa gen koneksyon kounye a."):"")));
    },function(e){if(me!==n)return;big.textContent="—";from.textContent=e&&e.message==="offline"?T("No connection, and no rate kept on this device for these two.","Pas de connexion, et aucun taux gardé sur cet appareil pour ces deux-là.","Pa gen koneksyon, epi pa gen to ki kenbe sou aparèy sa a pou de sa yo."):T("The rate did not come just now; try again in a moment.","Le taux n’est pas venu pour l’instant ; réessayez dans un moment.","To a pa vini kounye a; eseye ankò nan yon ti moman.");});}
  amt.addEventListener("input",go);fs.addEventListener("change",go);ts.addEventListener("change",go);go();return c;}

/* =================== THE TIME ANYWHERE =================== */
var ZONES=(function(){try{return Intl.supportedValuesOf("timeZone");}catch(e){return [];}})();
var ZN={};ZONES.forEach(function(z){var p=z.split("/"),c=p[p.length-1].replace(/_/g," ").replace(/-/g," ");ZN[fold(c)]=z;});
/* places the device's list does not name (countries, cities, and Haiti's in Kreyòl): folded name -> zone */
var AL={};"haiti|ayiti|haiti|potoprens|port au prince|okap|cap haitien|kap ayisyen|jakmel|jacmel|okay|les cayes|gonayiv|gonaives|leogan|leogane|jeremi|jeremie|sen mak|saint marc|petyonvil|petion ville:America/Port-au-Prince;france|lafrans|lyon|marseille|nice|bordeaux|toulouse|lille|nantes|strasbourg:Europe/Paris;england|angleterre|uk|united kingdom|royaume uni|britain|great britain|grande bretagne|oxford|cambridge|manchester|birmingham|liverpool|edinburgh|edimbourg|scotland|ecosse|wales|angletè|wayom ini:Europe/London;ireland|irlande:Europe/Dublin;japan|japon|kyoto|osaka:Asia/Tokyo;china|chine|lachin|beijing|pekin|guangzhou:Asia/Shanghai;india|inde|mumbai|bombay|delhi|new delhi|bangalore|chennai:Asia/Kolkata;germany|allemagne|almay|munich|frankfurt|francfort|hamburg|cologne:Europe/Berlin;spain|espagne|espay|barcelona|barcelone|seville|valencia:Europe/Madrid;italy|italie|itali|milan|venice|venise|florence|naples:Europe/Rome;portugal|potigal|porto:Europe/Lisbon;belgium|belgique|beljik|bruxelles:Europe/Brussels;switzerland|suisse|swis|geneva|geneve|bern|berne:Europe/Zurich;netherlands|pays bas|holland|hollande|peyiba:Europe/Amsterdam;dominican republic|republique dominicaine|repiblik dominiken|dominikani:America/Santo_Domingo;jamaica|jamaique|jamayik:America/Jamaica;cuba|kiba|la havane|havana:America/Havana;bahamas|bayamas:America/Nassau;puerto rico|porto rico|potoriko:America/Puerto_Rico;washington|boston|miami|atlanta|philadelphia|philadelphie|orlando|baltimore|newark|brooklyn:America/New_York;san francisco|seattle|las vegas|san diego|portland|hollywood:America/Los_Angeles;houston|dallas|austin|new orleans|la nouvelle orleans|minneapolis:America/Chicago;montreal|quebec|ottawa|laval:America/Toronto;calgary:America/Edmonton;mexico|mexique|meksik|mexico city|cancun:America/Mexico_City;brazil|bresil|brezil|rio|rio de janeiro|brasilia:America/Sao_Paulo;argentina|argentine:America/Argentina/Buenos_Aires;colombia|colombie|kolonbi:America/Bogota;peru|perou:America/Lima;chile|chili:America/Santiago;venezuela:America/Caracas;guatemala:America/Guatemala;panama:America/Panama;costa rica:America/Costa_Rica;trinidad|trinite:America/Port_of_Spain;barbados|barbade:America/Barbados;guadeloupe|gwadloup:America/Guadeloupe;martinique|matinik:America/Martinique;french guiana|guyane:America/Cayenne;senegal:Africa/Dakar;nigeria:Africa/Lagos;kenya:Africa/Nairobi;south africa|afrique du sud|cape town|le cap:Africa/Johannesburg;egypt|egypte:Africa/Cairo;morocco|maroc|marrakech:Africa/Casablanca;algeria|algerie|alger:Africa/Algiers;tunisia|tunisie:Africa/Tunis;ivory coast|cote d'ivoire|cote divoire:Africa/Abidjan;ghana:Africa/Accra;cameroon|cameroun:Africa/Douala;congo|rdc:Africa/Kinshasa;ethiopia|ethiopie:Africa/Addis_Ababa;israel|tel aviv|jerusalem:Asia/Jerusalem;dubai|uae|emirates|emirats|abu dhabi:Asia/Dubai;south korea|korea|coree|coree du sud:Asia/Seoul;singapore|singapour:Asia/Singapore;thailand|thailande:Asia/Bangkok;vietnam|viet nam|hanoi:Asia/Ho_Chi_Minh;philippines:Asia/Manila;indonesia|indonesie:Asia/Jakarta;pakistan:Asia/Karachi;bangladesh:Asia/Dhaka;iran:Asia/Tehran;saudi arabia|arabie saoudite|mecca|la mecque:Asia/Riyadh;qatar|doha:Asia/Qatar;lebanon|liban:Asia/Beirut;turkey|turquie|istanbul|ankara:Europe/Istanbul;greece|grece|athenes:Europe/Athens;russia|russie|moscou:Europe/Moscow;poland|pologne|varsovie:Europe/Warsaw;sweden|suede:Europe/Stockholm;norway|norvege:Europe/Oslo;denmark|danemark:Europe/Copenhagen;finland|finlande:Europe/Helsinki;austria|autriche|vienne:Europe/Vienna;hungary|hongrie:Europe/Budapest;czech republic|czechia|republique tcheque:Europe/Prague;romania|roumanie:Europe/Bucharest;ukraine|kyiv|kiev:Europe/Kyiv;iceland|islande:Atlantic/Reykjavik;new zealand|nouvelle zelande:Pacific/Auckland;hawaii:Pacific/Honolulu;alaska:America/Anchorage".split(";").forEach(function(g){var p=g.split(":");p[0].split("|").forEach(function(n){AL[n]=p[1];});});
if(A5)A5.ZONES.split(";").forEach(function(g){var p=g.split(":");p[0].split("|").forEach(function(n){if(!AL[n])AL[n]=p[1];});});
/* the countries that keep several clocks */
var MULTI={"united states|usa|us|america|etats unis|etazini|amerique":[["New York","America/New_York"],["Chicago","America/Chicago"],["Denver","America/Denver"],["Los Angeles","America/Los_Angeles"],["Anchorage","America/Anchorage"],["Honolulu","Pacific/Honolulu"]],
  "canada|kanada":[["Halifax","America/Halifax"],["Toronto","America/Toronto"],["Winnipeg","America/Winnipeg"],["Edmonton","America/Edmonton"],["Vancouver","America/Vancouver"],["St. John's","America/St_Johns"]],
  "australia|australie|ostrali":[["Sydney","Australia/Sydney"],["Brisbane","Australia/Brisbane"],["Adelaide","Australia/Adelaide"],["Darwin","Australia/Darwin"],["Perth","Australia/Perth"]]};
var MU={};Object.keys(MULTI).forEach(function(k){k.split("|").forEach(function(n){MU[n]=MULTI[k];});});
if(A5)Object.keys(A5.MULTI).forEach(function(k){A5.MULTI[k].split("|").forEach(function(n){MU[n]=MU[k];});});
function zoneOk(z){try{new Intl.DateTimeFormat("en",{timeZone:z});return true;}catch(e){return false;}}
function placeName(s){return String(s||"").replace(/^(?:the|la|le|les|l'|a|au|aux|en|in|at|nan|an|o)\s+/i,"").replace(/[?.!]+$/,"").trim();}
function findPlace(raw){var name=placeName(raw),f=fold(name).replace(/[-‐]/g," ").replace(/\s+/g," ").trim();if(!f)return Promise.resolve(null);
  /* build 224: the five languages' names, with their hyphens ("Nieuw-Zeeland"), and without the article before them ("los Estados Unidos") */
  if(A5&&!MU[f]&&!AL[f]&&!ZN[f]){var hy=fold(name).replace(/\s+/g," ").trim(),no=A5.noArticle(hy),nn=no.replace(/-/g," "),hit=[hy,no,nn].filter(function(x){return MU[x]||AL[x]||ZN[x];})[0];if(hit)f=hit;}
  if(MU[f])return Promise.resolve({name:title(name),multi:MU[f].filter(function(x){return zoneOk(x[1]);})});
  var z=AL[f]||ZN[f];if(z&&zoneOk(z))return Promise.resolve({name:ZN[f]===z?z.split("/").pop().replace(/_/g," "):title(name),zone:z});
  if(!LV.weather||!LV.weather.geocode)return Promise.resolve(null);
  return cached(["geo",f],function(){return LV.weather.geocode(name).then(function(list){var p=(list||[]).filter(function(x){return x.tz;})[0];return p?{name:p.name,country:p.country,zone:p.tz,lat:p.lat,lon:p.lon}:null;});},30*24*HOUR)
    .then(function(p){return p&&zoneOk(p.zone)?p:null;},function(){return null;});}
function offsetMin(zone,at){var p={};try{new Intl.DateTimeFormat("en-US",{timeZone:zone,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"}).formatToParts(at).forEach(function(x){p[x.type]=x.value;});}catch(e){return 0;}
  var hr=+p.hour===24?0:+p.hour;return Math.round((Date.UTC(+p.year,+p.month-1,+p.day,hr,+p.minute,+p.second)-Math.floor(at/1000)*1000)/6e4);}
function utcLabel(min){var s=min<0?"−":"+",a=Math.abs(min);return "UTC"+s+Math.floor(a/60)+(a%60?":"+String(a%60).padStart(2,"0"):"");}
function span(min){var a=Math.abs(min),hh=Math.floor(a/60),mm=a%60;return hh+" h"+(mm?" "+mm+" min":"");}
function inZone(d,zone,o){try{return new Intl.DateTimeFormat(LV.loc(),Object.assign({timeZone:zone},o)).format(d);}catch(e){return "";}}
function hm(d,zone){return inZone(d,zone,{hour:"2-digit",minute:"2-digit"});}
function rel(min){if(!min)return T("The same time as yours","La même heure que la vôtre","Menm lè ak pa w");
  return min>0?T(span(min)+" ahead of you",span(min)+" d’avance sur vous",span(min)+" devan ou",LV.w("{0} ahead of you",span(min))):T(span(min)+" behind you",span(min)+" de retard sur vous",span(min)+" dèyè ou",LV.w("{0} behind you",span(min)));}
function clockAsk(f,s){var m,P=[/^(?:what(?:'s| is)? the )?(?:current |local )?time (?:is it )?(?:now |right now )?(?:in|at) (.+)$/,/^what time is it (?:now |right now )?(?:in|at) (.+)$/,
    /^quelle heure (?:est[- ]il|il est|fait[- ]il)(?: maintenant)? (?:a|au|aux|en) (.+)$/,/^(?:l')?heure (?:actuelle |locale )?(?:a|au|aux|en) (.+)$/,
    /^ki le(?: li)? ye(?: kounye a)? (?:nan|an|a|o|lan) (.+)$/,/^ki le(?: li)? ye (.+)$/,/^le (?:nan|an|a|o) (.+)$/];
  for(var i=0;i<P.length;i++)if((m=P[i].exec(f))){if(/^(?:kounye a|konnya|now|right now|maintenant|jodi a|today)$/.test(m[1]))return null;var at=f.indexOf(m[1]);return {type:"clock",place:s.substr(at,m[1].length)};}
  var D=[/^(?:the )?time difference (?:between )?(.+?) (?:and|&|to|vs) (.+)$/,/^(?:le )?decalage horaire (?:entre )?(.+?) (?:et|&) (.+)$/,/^diferans le (?:ant )?(.+?) (?:ak|e|&) (.+)$/];
  for(var j=0;j<D.length;j++)if((m=D[j].exec(f))){var a=f.indexOf(m[1]),b=f.lastIndexOf(m[2]);return {type:"diff",a:s.substr(a,m[1].length),b:s.substr(b,m[2].length)};}
  return null;}
function tick(el,fn){fn();var t=setInterval(function(){if(!el.isConnected){clearInterval(t);return;}fn();},1000);}
function clockCard(q){var c=shell("fx-clock",T("The time","L’heure","Lè a")),body=h("div.fx-body",null,h("p.small.muted",{text:T("Finding the place…","Recherche du lieu…","N ap chèche kote a…")}));c.appendChild(body);
  findPlace(q.place).then(function(p){LV.clear(body);if(!p){c.remove();return;}
    var list=p.multi?p.multi.map(function(x){return {name:x[0],zone:x[1]};}):[{name:p.name+(p.country?", "+p.country:""),zone:p.zone}];
    list.forEach(function(x,i){var big=h(i?"div.fx-mid":"div.big.fx-big"),sub=h("div.small.muted"),row=h("div.fx-zone"+(i?".fx-more":""),{"data-zone":x.zone},[h("div.fx-place",{text:x.name}),big,sub]);body.appendChild(row);
      tick(row,function(){var now=new Date(),off=offsetMin(x.zone,now);big.textContent=hm(now,x.zone);
        sub.textContent=cap1(inZone(now,x.zone,{weekday:"long",day:"numeric",month:"long"}))+" · "+utcLabel(off)+" · "+rel(off+now.getTimezoneOffset());});});
    body.appendChild(src(T("Worked out on this device, from its own clock and time zones.","Calculé sur cet appareil, d’après sa propre horloge et ses fuseaux horaires.","Kalkile sou aparèy sa a, dapre pwòp revèy li ak zòn lè li yo.")+(p.lat!=null?" "+T("The place found by Open-Meteo's gazetteer.","Le lieu trouvé par le répertoire d’Open-Meteo.","Kote a jwenn nan repètwa Open-Meteo."):""),""));});
  return c;}
function diffCard(q){var c=shell("fx-diff",T("Time difference","Décalage horaire","Diferans lè")),body=h("div.fx-body",null,h("p.small.muted",{text:T("Finding the places…","Recherche des lieux…","N ap chèche kote yo…")}));c.appendChild(body);
  Promise.all([findPlace(q.a),findPlace(q.b)]).then(function(r){LV.clear(body);var a=r[0],b=r[1];if(a&&a.multi)a={name:a.multi[0][0],zone:a.multi[0][1]};if(b&&b.multi)b={name:b.multi[0][0],zone:b.multi[0][1]};
    if(!a||!b){c.remove();return;}
    var big=h("div.big.fx-big"),sub=h("div.small.muted");body.appendChild(big);body.appendChild(sub);
    tick(body,function(){var now=new Date(),d=offsetMin(b.zone,now)-offsetMin(a.zone,now);
      big.textContent=!d?T(a.name+" and "+b.name+" keep the same time",a.name+" et "+b.name+" ont la même heure",a.name+" ak "+b.name+" gen menm lè",LV.w("{0} and {1} keep the same time",a.name,b.name)):
        d>0?T(b.name+" is "+span(d)+" ahead of "+a.name,b.name+" a "+span(d)+" d’avance sur "+a.name,b.name+" devan "+a.name+" "+span(d),LV.w("{0} is {1} ahead of {2}",b.name,span(d),a.name)):T(b.name+" is "+span(d)+" behind "+a.name,b.name+" a "+span(d)+" de retard sur "+a.name,b.name+" dèyè "+a.name+" "+span(d),LV.w("{0} is {1} behind {2}",b.name,span(d),a.name));
      sub.textContent=a.name+" "+hm(now,a.zone)+" · "+b.name+" "+hm(now,b.zone);});
    body.appendChild(src(T("Worked out on this device, from its own clock and time zones.","Calculé sur cet appareil, d’après sa propre horloge et ses fuseaux horaires.","Kalkile sou aparèy sa a, dapre pwòp revèy li ak zòn lè li yo."),""));});
  return c;}

/* =================== THE SUN =================== */
/* NOAA's sunrise equation, in full: the instants of sunrise, solar noon and sunset for a calendar day at a place (east longitude positive) */
function sunDay(y,mo,d,lat,lon){var JD=Date.UTC(y,mo-1,d,12)/864e5+2440587.5,n=Math.round(JD-2451545+0.0008),Js=n-lon/360;
  var M=((357.5291+0.98560028*Js)%360+360)%360,C=1.9148*Math.sin(M*R)+0.02*Math.sin(2*M*R)+0.0003*Math.sin(3*M*R),Lm=((M+C+180+102.9372)%360+360)%360,
    Jt=2451545+Js+0.0053*Math.sin(M*R)-0.0069*Math.sin(2*Lm*R),sd=Math.sin(Lm*R)*Math.sin(23.4397*R),cd=Math.cos(Math.asin(sd)),
    cw=(Math.sin(-0.833*R)-Math.sin(lat*R)*sd)/(Math.cos(lat*R)*cd),D=function(J){return new Date((J-2440587.5)*864e5);};
  if(cw<-1)return {noon:D(Jt),always:"day"};if(cw>1)return {noon:D(Jt),always:"night"};var w=Math.acos(cw)/R;return {rise:D(Jt-w/360),noon:D(Jt),set:D(Jt+w/360)};}
function ymdIn(zone,d){var p={};try{new Intl.DateTimeFormat("en-US",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d).forEach(function(x){p[x.type]=x.value;});}catch(e){return [d.getFullYear(),d.getMonth()+1,d.getDate()];}return [+p.year,+p.month,+p.day];}
function sunAsk(f,s){var m,ev=null,day=0,P=[[/^(?:when is |what time is |time of )?(?:the )?(sunrise|sunset|sun rise|sun set)(?: time)?( today| tomorrow)?(?: (?:in|at|for) (.+))?$/,1,2,3],
    [/^(?:heure du |l'heure du |a quelle heure (?:est le |se fait le )?)?(lever|coucher) du soleil( aujourd'hui| demain)?(?: (?:a|au|aux|en) (.+))?$/,1,2,3],
    [/^(?:ki le |a ki le )?(?:solei|soley) (leve|kouche)( jodi a| demen)?(?: (?:nan|an|a|o) (.+))?$/,1,2,3]];
  for(var i=0;i<P.length;i++){if((m=P[i][0].exec(f))){var w=m[P[i][1]];ev=/rise|lever|leve/.test(w)?"rise":"set";day=/tomorrow|demain|demen/.test(m[P[i][2]]||"")?1:0;
    var pl=m[P[i][3]];return {type:"sun",ev:ev,day:day,place:pl?s.substr(f.lastIndexOf(pl),pl.length):""};}}
  return null;}
function lastPlace(){try{var p=JSON.parse(localStorage.getItem("clavis_wx_last")||"null");if(p&&p.lat!=null&&p.tz)return {name:p.name,country:p.country,zone:p.tz,lat:p.lat,lon:p.lon};}catch(e){}return null;}
function sunCard(q){var c=shell("fx-sun",T("The sun","Le soleil","Solèy la")),body=h("div.fx-body",null,h("p.small.muted",{text:T("Finding the place…","Recherche du lieu…","N ap chèche kote a…")}));c.appendChild(body);
  var where=q.place?findPlace(q.place).then(function(p){if(p&&p.lat==null&&!p.multi&&LV.weather)return cached(["geo2",fold(q.place)],function(){return LV.weather.geocode(placeName(q.place)).then(function(list){var x=(list||[])[0];return x?{name:x.name,country:x.country,zone:x.tz||p.zone,lat:x.lat,lon:x.lon}:null;});},30*24*HOUR).catch(function(){return null;});return p;}):Promise.resolve(lastPlace());
  where.then(function(p){LV.clear(body);if(q.place&&(!p||p.lat==null)){c.remove();return;}if(!p||p.lat==null){body.appendChild(h("p",{text:T("Name a place: “sunset in Port-au-Prince”.","Nommez un lieu : « coucher du soleil à Port-au-Prince ».","Bay non yon kote: « solèy kouche nan Pòtoprens ».")}));return;}
    var now=new Date(),then=new Date(now.getTime()+q.day*864e5),ymd=ymdIn(p.zone,then),s=sunDay(ymd[0],ymd[1],ymd[2],p.lat,p.lon);
    body.appendChild(h("div.fx-place",{text:p.name+(p.country?", "+p.country:"")+" · "+cap1(inZone(then,p.zone,{weekday:"long",day:"numeric",month:"long"}))}));
    if(s.always){body.appendChild(h("div.big.fx-big",{text:s.always==="day"?T("The sun does not set","Le soleil ne se couche pas","Solèy la pa kouche"):T("The sun does not rise","Le soleil ne se lève pas","Solèy la pa leve")}));}
    else{var rise=h("div.fx-sunt"+(q.ev==="rise"?".on":""),null,[h("span.fx-sunl",{text:T("Sunrise","Lever du soleil","Solèy leve")}),h("b",{text:hm(s.rise,p.zone)})]),
        set=h("div.fx-sunt"+(q.ev==="set"?".on":""),null,[h("span.fx-sunl",{text:T("Sunset","Coucher du soleil","Solèy kouche")}),h("b",{text:hm(s.set,p.zone)})]);
      body.appendChild(h("div.fx-sun2",null,q.ev==="set"?[set,rise]:[rise,set]));var len=Math.round((s.set-s.rise)/6e4);
      body.appendChild(h("div.small.muted",{text:T("Day length ","Durée du jour ","Longè jounen an ")+span(len)+" · "+T("Solar noon ","Midi solaire ","Midi solè ")+hm(s.noon,p.zone)}));}
    body.appendChild(src(T("Worked out on this device by NOAA's sunrise equation, in the place's own time.","Calculé sur cet appareil par l’équation du lever du soleil de la NOAA, à l’heure du lieu.","Kalkile sou aparèy sa a ak ekwasyon solèy leve NOAA a, nan lè kote a."),""));});
  return c;}

/* =================== THE MOON =================== */
/* Jean Meeus, Astronomical Algorithms, chapter 49: the instant of a true phase (q 0 new, .25 first quarter, .5 full, .75 last quarter) */
function moonPhase(k,q){k+=q;var t=k/1236.85,t2=t*t,t3=t2*t,t4=t3*t,s=function(x){return Math.sin(x*R);},c;
  var J=2451550.09766+29.530588861*k+0.00015437*t2-0.00000015*t3+0.00000000073*t4,E=1-0.002516*t-0.0000074*t2,
    M=2.5534+29.1053567*k-0.0000014*t2-0.00000011*t3,Mp=201.5643+385.81693528*k+0.0107582*t2+0.00001238*t3-0.000000058*t4,
    Fm=160.7108+390.67050284*k-0.0016118*t2-0.00000227*t3+0.000000011*t4,O=124.7746-1.56375588*k+0.0020672*t2+0.00000215*t3;
  if(q===0||q===0.5){var a=q===0?[-0.4072,0.17241,0.01608,0.01039,0.00739,-0.00514,0.00208]:[-0.40614,0.17302,0.01614,0.01043,0.00734,-0.00515,0.00209];
    c=a[0]*s(Mp)+a[1]*E*s(M)+a[2]*s(2*Mp)+a[3]*s(2*Fm)+a[4]*E*s(Mp-M)+a[5]*E*s(Mp+M)+a[6]*E*E*s(2*M)-0.00111*s(Mp-2*Fm)-0.00057*s(Mp+2*Fm)+0.00056*E*s(2*Mp+M)
      -0.00042*s(3*Mp)+0.00042*E*s(M+2*Fm)+0.00038*E*s(M-2*Fm)-0.00024*E*s(2*Mp-M)-0.00017*s(O)-0.00007*s(Mp+2*M)+0.00004*s(2*Mp-2*Fm)+0.00004*s(3*M)
      +0.00003*s(Mp+M-2*Fm)+0.00003*s(2*Mp+2*Fm)-0.00003*s(Mp+M+2*Fm)+0.00003*s(Mp-M+2*Fm)-0.00002*s(Mp-M-2*Fm)-0.00002*s(3*Mp+M)+0.00002*s(4*Mp);}
  else{c=-0.62801*s(Mp)+0.17172*E*s(M)-0.01183*E*s(Mp+M)+0.00862*s(2*Mp)+0.00804*s(2*Fm)+0.00454*E*s(Mp-M)+0.00204*E*E*s(2*M)-0.0018*s(Mp-2*Fm)-0.0007*s(Mp+2*Fm)
      -0.0004*s(3*Mp)-0.00034*E*s(2*Mp-M)+0.00032*E*s(M+2*Fm)+0.00032*E*s(M-2*Fm)-0.00028*E*E*s(Mp+2*M)+0.00027*E*s(2*Mp+M)-0.00017*s(O)-0.00005*s(Mp-M-2*Fm)
      +0.00004*s(2*Mp+2*Fm)-0.00004*s(Mp+M+2*Fm)+0.00004*s(Mp-2*M)+0.00003*s(Mp+M-2*Fm)+0.00003*s(3*M)+0.00002*s(2*Mp-2*Fm)+0.00002*s(Mp-M+2*Fm)-0.00002*s(3*Mp+M);
    var W=0.00306-0.00038*E*Math.cos(M*R)+0.00026*Math.cos(Mp*R)-0.00002*Math.cos((Mp-M)*R)+0.00002*Math.cos((Mp+M)*R)+0.00002*Math.cos(2*Fm*R);c+=q===0.25?W:-W;}
  return new Date((J+c-2440587.5)*864e5-69e3);}
function kNear(d){return Math.floor(((d.getUTCFullYear()+(d.getUTCMonth()+0.5)/12)-2000)*12.3685)-2;}
function nextPhase(d,q){var k=kNear(d);for(var i=0;i<10;i++){var t=moonPhase(k+i,q);if(t>d)return t;}return null;}
function lastNew(d){var k=kNear(d)+8,best=null;for(var i=0;i<12;i++){var t=moonPhase(k-i,0);if(t<=d){best=t;break;}}return best;}
function moonNow(d){var a=lastNew(d),b=nextPhase(d,0),f=(d-a)/(b-a),lit=(1-Math.cos(2*Math.PI*f))/2,near=function(q){var t=q===0?(f<0.5?a:b):nextPhase(new Date(a.getTime()+864e5),q);return Math.abs(d-t)<18*HOUR;};
  var name=near(0)?0:near(0.5)?4:near(0.25)?2:near(0.75)?6:f<0.25?1:f<0.5?3:f<0.75?5:7;return {f:f,lit:lit,age:(d-a)/864e5,name:name,waxing:f<0.5};}
var MOON=[["New moon","Nouvelle lune","Nouvo lalin"],["Waxing crescent","Premier croissant","Lalin kap grandi (kwasan)"],["First quarter","Premier quartier","Premye katye"],
  ["Waxing gibbous","Gibbeuse croissante","Lalin kap grandi (bonbe)"],["Full moon","Pleine lune","Lalin plen"],["Waning gibbous","Gibbeuse décroissante","Lalin kap diminye (bonbe)"],
  ["Last quarter","Dernier quartier","Dènye katye"],["Waning crescent","Dernier croissant","Lalin kap diminye (kwasan)"]];
/* the moon drawn as it shows tonight: the lit part bounded by the limb and by the terminator, an ellipse */
function moonSvg(m){var r=44,lit=m.lit,x=Math.abs(1-2*lit)*r,right=m.waxing,sweepOuter=right?1:0,ns="http://www.w3.org/2000/svg";
  var d="M50 "+(50-r)+" A"+r+" "+r+" 0 0 "+sweepOuter+" 50 "+(50+r)+" A"+x+" "+r+" 0 0 "+((lit>0.5)===right?1:0)+" 50 "+(50-r)+" Z";
  var svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 100 100");svg.setAttribute("class","fx-moon");svg.setAttribute("aria-hidden","true");
  var disc=document.createElementNS(ns,"circle");disc.setAttribute("cx","50");disc.setAttribute("cy","50");disc.setAttribute("r",String(r));disc.setAttribute("class","fx-moon-dark");svg.appendChild(disc);
  var p=document.createElementNS(ns,"path");p.setAttribute("d",d);p.setAttribute("class","fx-moon-lit");svg.appendChild(p);return svg;}
function moonAsk(f){if(/^(?:(?:the|current|today'?s|tonight'?s)\s+)?moon(?:\s+phases?)?(?:\s+(?:today|tonight|now))?$/.test(f)&&!/^moon$/.test(f))return {type:"moon"};
  if(/^(?:what(?:'s| is) the )?(?:moon phase|phase of the moon|lunar phase)(?: today| tonight| now)?$/.test(f))return {type:"moon"};
  if(/^(?:when is the |the )?next (full moon|new moon)$|^(?:la )?prochaine (pleine lune|nouvelle lune)$|^pwochen (lalin plen|nouvo lalin)$|^(full moon|new moon|pleine lune|nouvelle lune|lalin plen|nouvo lalin)(?: \d{4})?$/.test(f))return {type:"moon"};
  if(/^(?:la |les )?phases? de la lune(?: aujourd'hui| ce soir)?$|^(?:la )?lune (?:ce soir|aujourd'hui)$|^faz lalin(?: nan)?(?: jodi a| aswe a)?$|^lalin (?:aswe a|jodi a)$/.test(f))return {type:"moon"};
  return null;}
function moonCard(){var c=shell("fx-moon",T("The moon","La lune","Lalin nan")),now=new Date(),m=moonNow(now),nm=MOON[m.name];
  c.appendChild(h("div.fx-moonrow",null,[moonSvg(m),h("div",null,[h("div.big.fx-big",{text:T(nm[0],nm[1],nm[2])}),
    h("div.small.muted",{text:T(Math.round(m.lit*100)+"% lit · "+fmtNum(m.age,1)+" days since the new moon",Math.round(m.lit*100)+" % éclairée · "+fmtNum(m.age,1)+" jours depuis la nouvelle lune",Math.round(m.lit*100)+"% klere · "+fmtNum(m.age,1)+" jou depi nouvo lalin",LV.w("{0}% lit · {1} days since the new moon",Math.round(m.lit*100),fmtNum(m.age,1)))})])]));
  var nx=[[0,MOON[0]],[0.25,MOON[2]],[0.5,MOON[4]],[0.75,MOON[6]]].map(function(x){return {t:nextPhase(now,x[0]),n:x[1]};}).sort(function(a,b){return a.t-b.t;});
  c.appendChild(h("ul.fx-list",null,nx.map(function(x){return h("li",null,[h("b",{text:T(x.n[0],x.n[1],x.n[2])}),h("span",{text:" · "+cap1(LV.date(x.t,{weekday:"long",day:"numeric",month:"long"}))+", "+LV.time(x.t)})]);})));
  c.appendChild(src(T("Worked out on this device by Jean Meeus's equations (Astronomical Algorithms), within a minute; times are this device's.","Calculé sur cet appareil par les équations de Jean Meeus (Astronomical Algorithms), à la minute près ; heures de cet appareil.","Kalkile sou aparèy sa a ak ekwasyon Jean Meeus yo (Astronomical Algorithms), nan yon minit pre; lè aparèy sa a."),""));
  return c;}

/* =================== PUBLIC HOLIDAYS (Nager.Date) =================== */
var CC={};"ht:haiti|ayiti|haiti;fr:france|lafrans;us:united states|usa|us|america|etats unis|etazini|amerique;ca:canada|kanada;gb:united kingdom|uk|england|britain|great britain|royaume uni|angleterre|wayom ini|angletè;do:dominican republic|republique dominicaine|repiblik dominiken|dominikani;jm:jamaica|jamaique|jamayik;bs:bahamas|bayamas;cu:cuba|kiba;mx:mexico|mexique|meksik;br:brazil|bresil|brezil;es:spain|espagne|espay;it:italy|italie|itali;de:germany|allemagne|almay;pt:portugal|potigal;be:belgium|belgique|beljik;ch:switzerland|suisse|swis;nl:netherlands|pays bas|holland|peyiba;ie:ireland|irlande;jp:japan|japon;cn:china|chine|lachin;kr:south korea|korea|coree du sud;au:australia|australie|ostrali;nz:new zealand|nouvelle zelande;za:south africa|afrique du sud;ng:nigeria;ke:kenya;eg:egypt|egypte;ma:morocco|maroc;tn:tunisia|tunisie;ar:argentina|argentine;cl:chile|chili;co:colombia|colombie|kolonbi;pe:peru|perou;ve:venezuela;ec:ecuador|equateur;bo:bolivia|bolivie;uy:uruguay;py:paraguay;pa:panama;cr:costa rica;gt:guatemala;hn:honduras;ni:nicaragua;sv:el salvador|salvador;pr:puerto rico|porto rico|potoriko;bb:barbados|barbade;gd:grenada|grenade;gy:guyana;sr:suriname;bz:belize;se:sweden|suede;no:norway|norvege;dk:denmark|danemark;fi:finland|finlande;pl:poland|pologne;at:austria|autriche;gr:greece|grece;tr:turkey|turquie;ru:russia|russie;ua:ukraine;ro:romania|roumanie;hu:hungary|hongrie;cz:czech republic|czechia|republique tcheque;is:iceland|islande;lu:luxembourg;mc:monaco;vn:vietnam|viet nam;ph:philippines;id:indonesia|indonesie;sg:singapore|singapour;mg:madagascar;mz:mozambique;bj:benin;ga:gabon;ne:niger;na:namibia|namibie;zw:zimbabwe".split(";").forEach(function(g){var p=g.split(":");p[1].split("|").forEach(function(n){CC[n]=p[0].toUpperCase();});});
function holAsk(f){var m,P=[/^(?:the )?(next )?(?:public |bank |national )?holidays? (?:in |of |for )?(?:(\d{4}) )?(?:in |of |for )?(.+?)(?: (\d{4}))?$/,
    /^(?:les |le )?(prochain )?jours? feries?(?: (\d{4}))?(?: en| au| aux| a| de| d'| pour)? (.+?)(?: (\d{4}))?$/,/^(?:(pwochen) )?(?:jou ferye|fet nasyonal)(?: (\d{4}))?(?: an| nan| pou| o)? (.+?)(?: (\d{4}))?$/];
  for(var i=0;i<P.length;i++)if((m=P[i].exec(f))){var cc=CC[m[3].replace(/^(?:la |le |les |l'|d'|the )/,"").trim()];if(cc)return {type:"holidays",cc:cc,year:+(m[2]||m[4])||0,next:!!m[1]};}
  return null;}
function holCard(q){var y=q.year||new Date().getFullYear(),c=shell("fx-hol",T("Public holidays","Jours fériés","Jou ferye")),body=h("div.fx-body",null,h("p.small.muted",{text:T("Looking…","Recherche…","N ap chèche…")}));c.appendChild(body);
  cached(["nager",q.cc,y],function(){return LV.fetch("https://date.nager.at/api/v3/PublicHolidays/"+y+"/"+q.cc,{name:"Nager.Date"});},7*24*HOUR).then(function(list){LV.clear(body);
    list=(Array.isArray(list)?list:[]).filter(function(x){return x&&x.date;});if(!list.length){body.appendChild(h("p",{text:T("No holidays came back for this country and year.","Aucun jour férié n’est revenu pour ce pays et cette année.","Pa gen jou ferye ki tounen pou peyi sa a ak ane sa a.")}));return;}
    var today=new Date().toISOString().slice(0,10),next=list.filter(function(x){return x.date>=today;})[0],cn;try{cn=new Intl.DisplayNames([LV.loc()],{type:"region"}).of(q.cc);}catch(e){cn=q.cc;}
    body.appendChild(h("div.fx-place",{text:cn+" · "+y}));
    if(next){var dd=Math.round((new Date(next.date+"T12:00:00")-new Date(today+"T12:00:00"))/864e5);
      body.appendChild(h("div.big.fx-big",{text:next.localName}));body.appendChild(h("div.small.muted",{text:cap1(LV.date(next.date+"T12:00:00",{weekday:"long",day:"numeric",month:"long"}))+" · "+(dd===0?T("today","aujourd’hui","jodi a"):T("in "+dd+" days","dans "+dd+" jours","nan "+dd+" jou",dd===1?LV.w("in one day"):LV.w("in {0} days",dd)))}));}
    body.appendChild(h("ul.fx-list.fx-hols",null,list.map(function(x){return h("li"+(x.date<today?".past":"")+(next&&x.date===next.date?".next":""),null,[h("b",{text:cap1(LV.date(x.date+"T12:00:00",{weekday:"short",day:"numeric",month:"short"}))}),
      h("span",{text:" "+x.localName+(LV.lang()==="en"&&x.name&&x.name!==x.localName?" ("+x.name+")":"")})]);})));
    body.appendChild(src(T("From Nager.Date, a public calendar of holidays kept by its contributors.","D’après Nager.Date, un calendrier public des jours fériés tenu par ses contributeurs.","Dapre Nager.Date, yon kalandriye piblik jou ferye kontribitè li yo kenbe."),"https://date.nager.at/"));},
  function(e){LV.clear(body);body.appendChild(h("p.small.muted",{text:e&&e.message==="offline"?T("No connection, and this calendar is not kept on this device yet.","Pas de connexion, et ce calendrier n’est pas encore gardé sur cet appareil.","Pa gen koneksyon, epi kalandriye sa a poko kenbe sou aparèy sa a."):T("The calendar did not come just now.","Le calendrier n’est pas venu pour l’instant.","Kalandriye a pa vini kounye a.")}));});
  return c;}

/* =================== A COIN, DICE, A NUMBER =================== */
function rnd(n){try{var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;}catch(e){return Math.floor(Math.random()*n);}}
function luckAsk(f){var m;
  if(/^(?:flip|toss) (?:a )?coin$|^coin (?:flip|toss)$|^heads or tails$|^(?:lancer|jouer a|jeter) (?:une piece|pile ou face)$|^pile ou face$|^(?:tet|pil) (?:ou|oswa) (?:ke|fas)$|^voye (?:yon )?pyes$/.test(f))return {type:"coin"};
  if((m=/^roll (?:a |an )?(?:(\d+) )?(?:dice|die|dices)$|^roll (?:a |an )?(?:(\d*)d(\d+))$|^(?:lancer|jeter) (?:un |(\d+) )?(?:de|des)(?: a (\d+) faces)?$|^voye (?:(\d+) )?zo$|^(?:roll|lancer) (?:les )?(?:dice|des)$/.exec(f)))
    return {type:"dice",n:Math.min(12,Math.max(1,+(m[1]||m[2]||m[4]||m[6])||1)),faces:Math.min(1000,Math.max(2,+(m[3]||m[5])||6))};
  if((m=/^(?:a |pick a |generate a |give me a )?random (?:number|integer)(?: (?:between|from) (-?\d+) (?:and|to) (-?\d+))?$|^(?:un )?(?:nombre|chiffre) (?:au hasard|aleatoire)(?: entre (-?\d+) et (-?\d+))?$|^(?:yon )?nimewo (?:o aza|aleyatwa|oaza)(?: ant (-?\d+) (?:ak|e) (-?\d+))?$/.exec(f))){
    var a=+(m[1]||m[3]||m[5]||1),b=+(m[2]||m[4]||m[6]||100);if(a>b){var t=a;a=b;b=t;}return {type:"random",a:a,b:b};}
  return null;}
function pips(n){var ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 60 60");svg.setAttribute("class","fx-die");svg.setAttribute("role","img");svg.setAttribute("aria-label",String(n));
  var r=document.createElementNS(ns,"rect");r.setAttribute("x","3");r.setAttribute("y","3");r.setAttribute("width","54");r.setAttribute("height","54");r.setAttribute("rx","11");svg.appendChild(r);
  var P={1:[[30,30]],2:[[18,18],[42,42]],3:[[16,16],[30,30],[44,44]],4:[[18,18],[42,18],[18,42],[42,42]],5:[[17,17],[43,17],[30,30],[17,43],[43,43]],6:[[18,15],[42,15],[18,30],[42,30],[18,45],[42,45]]}[n]||[];
  P.forEach(function(p){var c=document.createElementNS(ns,"circle");c.setAttribute("cx",p[0]);c.setAttribute("cy",p[1]);c.setAttribute("r","5.2");svg.appendChild(c);});return svg;}
function luckCard(q){var c=shell("fx-luck",q.type==="coin"?T("A coin","Une pièce","Yon pyès"):q.type==="dice"?T("Dice","Dés","Zo"):T("A random number","Un nombre au hasard","Yon nimewo o aza")),out=h("div.fx-luckout",{"aria-live":"polite"});c.appendChild(out);
  function draw(){LV.clear(out);
    if(q.type==="coin"){var heads=rnd(2)===0;out.appendChild(h("div.fx-coin"+(heads?".heads":".tails"),{"aria-hidden":"true",text:heads?"★":"◆"}));out.appendChild(h("div.big.fx-big",{text:heads?T("Heads","Face","Fas"):T("Tails","Pile","Pil")}));}
    else if(q.type==="dice"){var vals=[],sum=0;for(var i=0;i<q.n;i++){var v=1+rnd(q.faces);vals.push(v);sum+=v;}
      out.appendChild(h("div.fx-dice",null,vals.map(function(v){return q.faces===6?pips(v):h("span.fx-dnum",{text:String(v)});})));
      out.appendChild(h("div.big.fx-big",{text:q.n>1?T("Total ","Total ","Total ")+sum:String(sum)}));}
    else{out.appendChild(h("div.big.fx-big",{text:LV.num(q.a+rnd(q.b-q.a+1))}));out.appendChild(h("div.small.muted",{text:T("Between "+LV.num(q.a)+" and "+LV.num(q.b),"Entre "+LV.num(q.a)+" et "+LV.num(q.b),"Ant "+LV.num(q.a)+" ak "+LV.num(q.b),LV.w("Between {0} and {1}",LV.num(q.a),LV.num(q.b)))}));}}
  draw();c.appendChild(h("div.fx-row",null,[key(q.type==="coin"?T("Flip again","Relancer","Voye ankò"):q.type==="dice"?T("Roll again","Relancer","Voye ankò"):T("Again","Encore","Ankò"),draw,"small",{id:"fx-again"})]));
  c.appendChild(src(T("Drawn on this device, by its own source of chance.","Tiré sur cet appareil, par sa propre source de hasard.","Tire sou aparèy sa a, ak pwòp sous chans li."),""));return c;}

/* =================== A COLOUR =================== */
function hex2(n){return ("0"+Math.round(n).toString(16)).slice(-2);}
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=0,hh=0,d=mx-mn;
  if(d){s=l>0.5?d/(2-mx-mn):d/(mx+mn);hh=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;hh*=60;}return [Math.round(hh),Math.round(s*100),Math.round(l*100)];}
function hsl2rgb(hh,s,l){s/=100;l/=100;var k=function(n){return (n+hh/30)%12;},a=s*Math.min(l,1-l),f=function(n){return l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));};return [f(0)*255,f(8)*255,f(4)*255];}
function colourAsk(f){var m;if(/^(?:colou?r picker|pick a colou?r|selecteur de couleur|nuancier|pipette|chwazi (?:yon )?koule)$/.test(f))return {type:"colour",rgb:[125,79,134]};
  if((m=/^(?:hex |colou?r |couleur |koule )?#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(f))){var x=m[1].length===3?m[1].split("").map(function(c){return c+c;}).join(""):m[1];return {type:"colour",rgb:[parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4),16)]};}
  if((m=/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/.exec(f))&&+m[1]<256&&+m[2]<256&&+m[3]<256)return {type:"colour",rgb:[+m[1],+m[2],+m[3]]};
  if((m=/^hsla?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*(?:,\s*[\d.]+\s*)?\)$/.exec(f)))return {type:"colour",rgb:hsl2rgb(+m[1]%360,Math.min(100,+m[2]),Math.min(100,+m[3]))};
  return null;}
function colourCard(q){var c=shell("fx-colour",T("A colour","Une couleur","Yon koule")),sw=h("div.fx-swatch",{id:"fx-swatch"}),codes=h("div.fx-codes"),pick=h("input.fx-pick",{type:"color",id:"fx-pick","aria-label":T("Choose a colour","Choisir une couleur","Chwazi yon koule")});
  function show(rgb){var hx="#"+rgb.map(hex2).join(""),hs=rgb2hsl(rgb[0],rgb[1],rgb[2]);sw.style.background=hx;pick.value=hx;LV.clear(codes);
    [["HEX",hx.toUpperCase()],["RGB","rgb("+rgb.map(Math.round).join(", ")+")"],["HSL","hsl("+hs[0]+", "+hs[1]+"%, "+hs[2]+"%)"]].forEach(function(x){codes.appendChild(h("div.fx-code",null,[h("span.fx-codel",{text:x[0]}),h("b",{text:x[1]}),key(T("Copy","Copier","Kopye"),function(){LV.copy(x[1]);},"tiny")]));});}
  pick.addEventListener("input",function(){var v=pick.value;show([parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5),16)]);});
  c.appendChild(h("div.fx-colrow",null,[sw,codes]));c.appendChild(h("label.fx-row.small",null,[pick,T(" Choose another"," En choisir une autre"," Chwazi yon lòt")]));show(q.rgb);
  c.appendChild(src(T("Worked out on this device.","Calculé sur cet appareil.","Kalkile sou aparèy sa a."),""));return c;}

/* =================== A TIMER AND A STOPWATCH =================== */
var UNITS={s:1,sec:1,secs:1,second:1,seconds:1,seconde:1,secondes:1,segonn:1,seconden:1,sekunden:1,segundos:1,secondi:1,m:60,min:60,mins:60,minute:60,minutes:60,minit:60,minuten:60,minutos:60,minuti:60,h:3600,hr:3600,hrs:3600,hour:3600,hours:3600,heure:3600,heures:3600,edtan:3600};
function timeAsk(f){var m;if(/^(?:stopwatch|stop watch|chronometre|chrono|kwonomet|kronomet)$/.test(f))return {type:"stopwatch"};
  if((m=/^(?:set (?:a )?|start (?:a )?)?timer(?: for)?(?: (\d+(?:[.,]\d+)?) ?([a-z]+))?$|^(\d+(?:[.,]\d+)?) ?([a-z]+) timer$|^(?:minuteur|minuterie)(?: de)?(?: (\d+(?:[.,]\d+)?) ?([a-z]+))?$|^(?:mete )?(?:yon )?minite(?: pou)?(?: (\d+(?:[.,]\d+)?) ?([a-z]+))?$/.exec(f))){
    var n=m[1]||m[3]||m[5]||m[7],u=m[2]||m[4]||m[6]||m[8],sec=n?parseFloat(String(n).replace(",","."))*(UNITS[u]||0):300;if(!sec||sec>86400*2)return null;return {type:"timer",sec:Math.round(sec)};}
  return null;}
function clockText(ms){var s=Math.max(0,Math.round(ms/1000)),hh=Math.floor(s/3600),mm=Math.floor(s%3600/60),ss=s%60,p=function(n){return String(n).padStart(2,"0");};return (hh?hh+":"+p(mm):p(mm))+":"+p(ss);}
function chime(){try{var A=window.AudioContext||window.webkitAudioContext,ctx=new A();[0,0.35,0.7].forEach(function(t){var o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=880;
  g.gain.setValueAtTime(0.0001,ctx.currentTime+t);g.gain.exponentialRampToValueAtTime(0.25,ctx.currentTime+t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+t+0.3);o.connect(g);g.connect(ctx.destination);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+0.32);});}catch(e){}}
function timeCard(q){var timer=q.type==="timer",c=shell(timer?"fx-timer":"fx-stopwatch",timer?T("Timer","Minuteur","Minitè"):T("Stopwatch","Chronomètre","Kwonomèt")),big=h("div.big.fx-big.fx-time",{id:"fx-time","aria-live":"off"});c.appendChild(big);
  var total=(q.sec||0)*1000,acc=0,from=0,run=false,t=0,done=false;
  function now(){return acc+(run?Date.now()-from:0);}
  function paint(){var e=now();if(timer){var left=total-e;big.textContent=clockText(left);if(left<=0&&run&&!done){done=true;stop();chime();big.classList.add("fx-ring");LV.toast(T("Time is up.","Le temps est écoulé.","Tan an fini."));}}else big.textContent=clockText(e);}
  function loop(){if(!c.isConnected){clearInterval(t);return;}paint();}
  function start(){if(run)return;if(timer&&now()>=total){acc=0;done=false;big.classList.remove("fx-ring");}run=true;from=Date.now();clearInterval(t);t=setInterval(loop,250);go.textContent=T("Pause","Pause","Poz");paint();}
  function stop(){if(!run)return;acc=now();run=false;clearInterval(t);go.textContent=T("Start","Démarrer","Kòmanse");paint();}
  var go=key(T("Start","Démarrer","Kòmanse"),function(){run?stop():start();},"small primary",{id:"fx-go"});
  var row=h("div.fx-row",null,[go,key(T("Reset","Remettre à zéro","Remete a zewo"),function(){stop();acc=0;done=false;big.classList.remove("fx-ring");paint();},"small",{id:"fx-reset"})]);
  if(timer)row.appendChild(key("+1 min",function(){total+=60000;done=false;big.classList.remove("fx-ring");paint();},"small",{id:"fx-plus"}));
  c.appendChild(row);c.appendChild(src(timer?T("A chime sounds when the time is up, on this device.","Un carillon sonne quand le temps est écoulé, sur cet appareil.","Yon ti son sonnen lè tan an fini, sou aparèy sa a."):T("Kept on this device.","Gardé sur cet appareil.","Kenbe sou aparèy sa a."),""));
  paint();if(timer)start();return c;}

/* =================== A FUNCTION, DRAWN =================== */
function graphAsk(f,s){var m=/^(?:graph|plot|draw|tracer|trace|dessiner|desine|graf|grafik)(?: of| de| la courbe de| la fonction)?\s+(?:y\s*=\s*|f\(x\)\s*=\s*)?(.+)$/.exec(f)||/^(?:y|f\(x\))\s*=\s*(.+)$/.exec(f);
  if(!m||!/(^|[^a-z])x([^a-z]|$)/.test(m[1])||!LV.answers||!LV.answers.fn)return null;var ex=s.substr(f.indexOf(m[1]),m[1].length).trim(),fn=LV.answers.fn(ex);return fn?{type:"graph",ex:ex}:null;}
function graphCard(q){var c=shell("fx-graph",T("Graph","Graphique","Grafik")),fn=LV.answers.fn(q.ex),span0=10,cv=h("canvas.fx-canvas",{id:"fx-canvas",width:"760",height:"360",role:"img","aria-label":"y = "+q.ex}),read=h("div.small.muted.fx-read",{text:"y = "+q.ex});
  c.appendChild(h("div.fx-gex",{text:"y = "+q.ex}));c.appendChild(cv);c.appendChild(read);
  function draw(){var ctx=cv.getContext("2d");if(!ctx)return;var W=cv.width,H=cv.height,cs=getComputedStyle(c),ink=cs.getPropertyValue("--ink-3").trim()||"#888",hair=cs.getPropertyValue("--hair").trim()||"rgba(0,0,0,.12)",acc=getComputedStyle(cv).getPropertyValue("--fx-curve").trim()||"#7d4f86";
    var x0=-span0,x1=span0,n=600,ys=[];for(var i=0;i<=n;i++){var x=x0+(x1-x0)*i/n,y=fn(x);ys.push(isFinite(y)?y:NaN);}
    var good=ys.filter(isFinite).sort(function(a,b){return a-b;});if(!good.length){ctx.clearRect(0,0,W,H);return;}
    var lo=good[Math.floor(good.length*0.03)],hi=good[Math.ceil(good.length*0.97)-1];if(hi-lo<1e-9){lo-=1;hi+=1;}var pad=(hi-lo)*0.12;lo-=pad;hi+=pad;if(lo>0&&lo<(hi-lo))lo=-(hi-lo)*0.05;if(hi<0&&-hi<(hi-lo))hi=(hi-lo)*0.05;
    var X=function(x){return (x-x0)/(x1-x0)*W;},Y=function(y){return H-(y-lo)/(hi-lo)*H;};c.__view={x0:x0,x1:x1,lo:lo,hi:hi};
    ctx.clearRect(0,0,W,H);ctx.lineWidth=1;ctx.strokeStyle=hair;ctx.fillStyle=ink;ctx.font="12px system-ui, sans-serif";
    var step=function(r){var e=Math.pow(10,Math.floor(Math.log10(r/6))),k=r/6/e;return (k<2?1:k<5?2:5)*e;},sx=step(x1-x0),sy=step(hi-lo);
    for(var gx=Math.ceil(x0/sx)*sx;gx<=x1;gx+=sx){ctx.beginPath();ctx.moveTo(X(gx),0);ctx.lineTo(X(gx),H);ctx.stroke();if(Math.abs(gx)>1e-9&&X(gx)>14&&X(gx)<W-30)ctx.fillText(+gx.toPrecision(6)+"",X(gx)+3,Math.min(H-4,Math.max(12,Y(0)-4)));}
    for(var gy=Math.ceil(lo/sy)*sy;gy<=hi;gy+=sy){ctx.beginPath();ctx.moveTo(0,Y(gy));ctx.lineTo(W,Y(gy));ctx.stroke();if(Math.abs(gy)>1e-9&&Y(gy)>16&&Y(gy)<H-6)ctx.fillText(+gy.toPrecision(6)+"",Math.min(W-40,Math.max(3,X(0)+4)),Y(gy)-3);}
    ctx.strokeStyle=ink;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,Y(0));ctx.lineTo(W,Y(0));ctx.moveTo(X(0),0);ctx.lineTo(X(0),H);ctx.stroke();
    ctx.strokeStyle=acc;ctx.lineWidth=2.6;ctx.beginPath();var pen=false;for(var j=0;j<=n;j++){var yv=ys[j];if(!isFinite(yv)||yv<lo-(hi-lo)*3||yv>hi+(hi-lo)*3){pen=false;continue;}var px=X(x0+(x1-x0)*j/n),py=Y(yv);if(pen)ctx.lineTo(px,py);else{ctx.moveTo(px,py);pen=true;}}ctx.stroke();}
  cv.addEventListener("pointermove",function(e){var v=c.__view;if(!v)return;var r=cv.getBoundingClientRect(),x=v.x0+(e.clientX-r.left)/r.width*(v.x1-v.x0),y=fn(x);read.textContent="x = "+sigNum(x)+" · y = "+(isFinite(y)?sigNum(y):"—");});
  c.appendChild(h("div.fx-row",null,[key("−",function(){span0=Math.min(1e6,span0*2);draw();},"small",{id:"fx-out","aria-label":T("Show more","Voir plus large","Wè pi laj")}),
    key("+",function(){span0=Math.max(1e-3,span0/2);draw();},"small",{id:"fx-in","aria-label":T("Look closer","Voir de plus près","Gade pi pre")})]));
  c.appendChild(src(T("Drawn on this device by Clavis's own calculator.","Tracé sur cet appareil par la calculatrice de Clavis.","Trase sou aparèy sa a ak kalkilatris Clavis la."),""));
  c.__draw=draw;setTimeout(draw,0);return c;}
/* a graph takes the new colours when the dress changes */
LV.on("settings",function(k){if(k==="dress")setTimeout(function(){[].forEach.call(document.querySelectorAll("#fx-graph"),function(c){if(c.__draw)c.__draw();});},60);});

/* =================== DIRECTIONS (build 144): the road between two places, by OSRM on OpenStreetMap's roads =================== */
function dirAsk(f,s){var m,P=[/^(?:directions?|route|the way|driving|drive|how (?:do i|to|can i) get) from (.+?) to (.+)$/,/^(?:how far is|how far from|distance (?:from|between)) (.+?) (?:from|to|and) (.+)$/,
    /^(?:itineraire|trajet|route|chemin|comment aller) (?:de |d'|du |des |depuis )(.+?) (?:a|au|aux|jusqu'a|vers) (.+)$/,/^(?:la )?distance (?:entre|de) (.+?) (?:et|a) (.+)$/,
    /^(?:wout|chemen|kijan pou ale) (?:soti )?(?:nan |an |o )?(.+?) (?:rive|pou|ale) (?:nan |an |o )?(.+)$/,/^distans (?:ant|soti) (.+?) (?:ak|rive) (.+)$/];
  for(var i=0;i<P.length;i++)if((m=P[i].exec(f))){var a=f.indexOf(m[1]),b=f.lastIndexOf(m[2]);return {type:"dir",a:s.substr(a,m[1].length),b:s.substr(b,m[2].length)};}
  return null;}
function placeAt(raw){var n=placeName(raw);return cached(["geo3",fold(n)],function(){return LV.weather.geocode(n).then(function(list){var x=(list||[])[0];return x?{name:x.name,country:x.country,lat:x.lat,lon:x.lon,tz:x.tz}:null;});},30*24*HOUR).catch(function(){return null;});}
function crow(a,b){var dl=(b.lat-a.lat)*R,dn=(b.lon-a.lon)*R,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*R)*Math.cos(b.lat*R)*Math.sin(dn/2)*Math.sin(dn/2);return 6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));}
function km(v){return v<10?fmtNum(v,1):fmtNum(Math.round(v),0);}
function dirCard(q){var c=shell("fx-dir",T("Directions","Itinéraire","Wout")),body=h("div.fx-body",null,h("p.small.muted",{text:T("Finding the places…","Recherche des lieux…","N ap chèche kote yo…")}));c.appendChild(body);
  if(!LV.weather||!LV.weather.geocode){c.remove();return c;}
  Promise.all([placeAt(q.a),placeAt(q.b)]).then(function(r){var a=r[0],b=r[1];if(!a||!b){c.remove();return;}LV.clear(body);
    body.appendChild(h("div.fx-place",{text:a.name+(a.country?", "+a.country:"")+" → "+b.name+(b.country?", "+b.country:"")}));
    var big=h("div.big.fx-big",{text:"…"}),sub=h("div.small.muted",{text:T("As the crow flies: ","À vol d’oiseau : ","An liy dwat: ")+km(crow(a,b))+" km"});body.appendChild(big);body.appendChild(sub);
    var map="https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route="+a.lat+"%2C"+a.lon+"%3B"+b.lat+"%2C"+b.lon;
    body.appendChild(h("div.fx-row",null,[h("a.key.small",{href:map,target:"_blank",rel:"noopener noreferrer",id:"fx-map",text:T("The road on the map ↗","La route sur la carte ↗","Wout la sou kat la ↗")})]));
    var from=src(T("The road by OSRM, on OpenStreetMap's roads, by car; the time is the road's, with no traffic.","La route par OSRM, sur les routes d’OpenStreetMap, en voiture ; le temps est celui de la route, sans circulation.","Wout la pa OSRM, sou wout OpenStreetMap yo, an machin; tan an se pa wout la, san trafik."),"https://www.openstreetmap.org/");body.appendChild(from);
    cached(["osrm",a.lat,a.lon,b.lat,b.lon],function(){return LV.fetch("https://router.project-osrm.org/route/v1/driving/"+a.lon+","+a.lat+";"+b.lon+","+b.lat+"?overview=false",{name:"OSRM",timeout:12000}).then(function(d){var rt=d&&d.code==="Ok"&&d.routes&&d.routes[0];if(!rt)throw new Error("no road");return {m:rt.distance,s:rt.duration};});},7*24*HOUR)
      .then(function(rt){var mins=Math.round(rt.s/60);big.textContent=km(rt.m/1000)+" km · "+(mins>=60?Math.floor(mins/60)+" h "+String(mins%60).padStart(2,"0"):mins+" min")+" "+T("by road","par la route","pa wout");},
        function(){big.textContent=T("No road found between them","Aucune route trouvée entre eux","Pa jwenn wout ant yo");});});
  return c;}

/* =================== A CALCULATOR WITH KEYS (build 144), Clavis's own calculator behind it =================== */
function calcAsk(f){return /^(?:calculator|calculatrice|calculette|kalkilatris|kalkilatè|kalkilate)$/.test(f)?{type:"calcpad"}:null;}
function calcCard(){var c=shell("fx-calc",T("Calculator","Calculatrice","Kalkilatris")),expr="",shown=h("div.fx-calcin",{id:"fx-calcin","aria-live":"polite"}),res=h("div.big.fx-big.fx-calcout",{id:"fx-calcout",text:"0"});
  function paint(){shown.textContent=expr||" ";}
  function eq(){var v=LV.answers.eval(expr||"0");if(v!=null){res.textContent=LV.answers.fmt(v);expr=String(+v.toPrecision(12));}else res.textContent=T("Not a sum","Pas un calcul","Se pa yon kalkil");paint();}
  function put(k){if(k==="C"){expr="";res.textContent="0";}else if(k==="⌫"){expr=expr.slice(0,-1);}else if(k==="="){eq();return;}else expr+=k;paint();
    var v=/[+\-*/^%(]$/.test(expr)?null:LV.answers.eval(expr);if(v!=null)res.textContent=LV.answers.fmt(v);}
  var rows=[["(",")","%","C"],["7","8","9","/"],["4","5","6","*"],["1","2","3","-"],["0",".","⌫","+"],["^","√","π","="]],lab={"/":"÷","*":"×","-":"−","√":"√"};
  var pad=h("div.fx-pad",{role:"group","aria-label":T("Calculator keys","Touches de la calculatrice","Bouton kalkilatris yo")});
  rows.forEach(function(r){r.forEach(function(k){var v=k==="√"?"sqrt(":k==="π"?"pi":k;pad.appendChild(key(lab[k]||k,function(){put(v);},"small fx-ck"+(k==="="?" primary":""),{"data-k":k}));});});
  c.appendChild(shown);c.appendChild(res);c.appendChild(pad);paint();
  c.tabIndex=0;c.addEventListener("keydown",function(e){var k=e.key;if(/^[0-9.+\-*/^%()]$/.test(k)){put(k);e.preventDefault();}else if(k==="Enter"||k==="="){eq();e.preventDefault();}else if(k==="Backspace"){put("⌫");e.preventDefault();}else if(k==="Escape"&&expr){put("C");e.preventDefault();}});
  c.appendChild(src(T("Worked out on this device, by Clavis's own calculator.","Calculé sur cet appareil, par la calculatrice de Clavis.","Kalkile sou aparèy sa a, ak kalkilatris Clavis la."),""));return c;}

/* =================== A BREATHING EXERCISE (build 144): Clavis's quiet screen, its slow breathing circle =================== */
function breatheAsk(f){return /^(?:breathing exercises?|breathe|breathing|exercices? de respiration|respirer|respiration|egzesis respirasyon|respire|respirasyon)$/.test(f)?{type:"breathe"}:null;}
function breatheCard(){var c=shell("fx-breathe",T("Breathe","Respirer","Respire"));
  c.appendChild(h("p",{text:T("One still screen and a slow circle: breathe in as it grows, out as it shrinks.","Un écran calme et un cercle lent : inspirez quand il grandit, expirez quand il rétrécit.","Yon ekran kalm ak yon sèk dousman: respire lè l ap grandi, soufle lè l ap piti.")}));
  c.appendChild(h("div.fx-row",null,[key(T("Begin","Commencer","Kòmanse"),function(){if(LV.support&&LV.support.quiet)LV.support.quiet();},"small primary",{id:"fx-breathe-go"})]));
  c.appendChild(src(T("Clavis's quiet screen, on this device.","L’écran calme de Clavis, sur cet appareil.","Ekran kalm Clavis la, sou aparèy sa a."),""));return c;}

/* =================== the search box =================== */
function ask(q){var s=nfc(q).trim().replace(/\s+/g," "),f=fold(s);if(!s||s.length>200)return null;var g=f.replace(/[?!]+$/,"").trim(),gs=s.replace(/[?!]+$/,"").trim();
  g=g.replace(/^[¿¡\s]+/,"");gs=gs.replace(/^[¿¡\s]+/,"");if(A5)g=A5.colour(g);
  return moneyAsk(g)||clockAsk(g,gs)||sunAsk(g,gs)||moonAsk(g)||holAsk(g)||dirAsk(g,gs)||calcAsk(g)||breatheAsk(g)||luckAsk(g)||colourAsk(g)||timeAsk(g)||graphAsk(g,gs)||(A5?A5.fact(g,gs,CCS):null);}
var CCS=Object.keys(CC).map(function(n){return CC[n];}).filter(function(c,i,a){return a.indexOf(c)===i;});
function card(a){var q=a.f;return ({money:moneyCard,clock:clockCard,diff:diffCard,sun:sunCard,moon:moonCard,holidays:holCard,coin:luckCard,dice:luckCard,random:luckCard,colour:colourCard,timer:timeCard,stopwatch:timeCard,graph:graphCard,dir:dirCard,calcpad:calcCard,breathe:breatheCard}[q.type]||function(){return h("div");})(q);}
LV.facts={ask:ask,card:card,_:{amount:amount,curOf:curOf,moonPhase:moonPhase,moonNow:moonNow,sunDay:sunDay,offsetMin:offsetMin,findPlace:findPlace,nextPhase:nextPhase}};
})();
