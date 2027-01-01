/* CLAVIS · QUESTIONS ASKED IN SPANISH, PORTUGUESE, ITALIAN, DUTCH AND GERMAN (build 224).
   Clavis answers some questions itself, at the head of the results, worked out on the device or read from a named public source (src/facts.js,
   src/weather.js, src/answers.js, src/interpres.js, src/travel.js). Until now it understood them in English, French and Kreyòl only. This part holds how the
   same questions are asked in the five other languages, and the names of money, places, countries, units and months in them, all in one place,
   so each can be read and put right. It answers nothing itself: it says which question was asked, and the parts above answer it as they
   always have. As with French and Kreyòl, a question is understood whichever language Clavis is shown in; only a word that means something
   else in another language ("tempo", "alba", "data", "weer") waits for Clavis to be in its own.
   Every pattern reads folded words: small letters, no accents, straight apostrophes, no ¿ or ¡ (facts.js, fold). */
(function(){
"use strict";
var LV=window.LV,A5=LV.ask5={};
function here(l){return LV.lang()===l;}
function nfc(s){s=String(s==null?"":s);try{s=s.normalize("NFC");}catch(e){}return s.replace(/[‘’ʼ]/g,"'");}
function fold(s){s=nfc(s);var out="";for(var i=0;i<s.length;i++){var c=s.charAt(i),d=c;try{d=c.normalize("NFD").replace(/[̀-ͯ]/g,"");}catch(e){}
  d=d.toLowerCase();if(d.length!==1){d=c.toLowerCase();if(d.length!==1)d=c;}out+=d;}return out;}
/* a question without the signs around it: ¿ and ¡ before, ? and ! after */
A5.bare=function(s){return String(s||"").replace(/^[\s¿¡]+/,"").replace(/[\s?!]+$/,"");};
A5.fold=fold;
/* the same words as they were typed, from where they stand in the folded line (one letter for one letter) */
function typed(f,s,w,last){var i=last?f.lastIndexOf(w):f.indexOf(w);return s.substr(i,w.length);}
function pick(m,list){for(var i=0;i<list.length;i++)if(m[list[i]])return m[list[i]];return "";}
/* the little words of each language, as patterns */
var IT="(?:(?:a|ad|al|alla|alle|ai|agli|in|nel|nella|nelle|nei|negli) |(?:all|nell)')",PT="(?:em|no|na|nos|nas) ",ES="en ",NL="(?:in|op|te) (?:(?:de|het) )?",DE="(?:in|im|auf|an|am) (?:(?:der|den|dem) )?",
  NOW="(?: (?:ahora(?: mismo)?|agora|neste momento|adesso|in questo momento|nu|op dit moment|jetzt|gerade|aktuell))?",DAY="( (?:hoy|manana|hoje|amanha|oggi|domani|vandaag|morgen|heute))?",
  NEXTDAY=/manana|amanha|domani|morgen/;
function re(s){return new RegExp("^"+s+"$");}

/* =================== THE TIME ANYWHERE, AND BETWEEN TWO PLACES =================== */
var CLOCK=[re("(?:que hora es|que horas son|(?:la )?hora(?: actual| local| exacta)?)"+NOW+" "+ES+"(.+)"),
  re("(?:que horas? (?:sao|e)|(?:a )?hora(?: atual| local| certa| exata)?|(?:o )?horario(?: atual| local)?|horas)"+NOW+" "+PT+"(.+)"),
  re("(?:che or[ae] (?:e|sono)|(?:l')?ora(?: attuale| locale| esatta)?)"+NOW+" "+IT+"(.+)"),
  re("(?:hoe laat is het|(?:de )?(?:(?:huidige|lokale|plaatselijke) )?tijd)"+NOW+" "+NL+"(.+)"),
  re("(?:wie spat (?:ist es|haben wir es)|wie ?viel uhr ist es|(?:die )?(?:(?:aktuelle|genaue|lokale) )?(?:uhr)?zeit)"+NOW+" "+DE+"(.+)"),re("(?:aktuelle )?uhrzeit (.+)")];
var DIFF=[/^(?:la )?diferencia (?:horaria|de horas?|de horario)(?: entre)? (.+?) y (.+)$/,/^(?:a )?diferenca (?:horaria|de (?:fuso(?: horario)?|horario|horas?))(?: entre)? (.+?) e (.+)$/,
  /^(?:la )?(?:differenza (?:di fuso(?: orario)?|oraria|di ore)|fuso orario)(?: tra| fra)? (.+?) e (.+)$/,/^(?:het )?tijdsverschil(?: tussen)? (.+?) en (.+)$/,
  /^(?:der |die )?(?:zeitunterschied|zeitverschiebung|zeitdifferenz)(?: zwischen)? (.+?) und (.+)$/];

/* =================== THE SUN AND THE MOON =================== */
/* [the pattern, the language, where the event stands, where the day stands, where the place stands] */
var SUN=[
  [re("(?:(?:a que hora|cuando) (?:es|sera) (?:el |la )?)?(amanecer|salida del sol|atardecer|puesta del? sol|ocaso)"+DAY+"(?: en (.+?))?"+DAY),"es",[1],[2,4],[3]],
  [re("(?:a que hora|cuando) (sale|se pone) el sol"+DAY+"(?: en (.+?))?"+DAY),"es",[1],[2,4],[3]],
  [re("(?:(?:a )?que horas (?:e|sera) )?(?:o )?(nascer do sol|amanhecer|por[ -]do[ -]sol|entardecer)"+DAY+"(?: "+PT+"(.+?))?"+DAY),"pt",[1],[2,4],[3]],
  [re("(?:a que horas|que horas|quando) (?:o sol (nasce|se poe)|(nasce|se poe) o sol)"+DAY+"(?: "+PT+"(.+?))?"+DAY),"pt",[1,2],[3,5],[4]],
  [re("(?:(?:a che ora|quando) (?:e|sara) )?(?:l'|il )?(alba|sorgere del sole|tramonto)"+DAY+"(?: "+IT+"(.+?))?"+DAY),"it",[1],[2,4],[3]],
  [re("(?:a che ora|quando) (sorge|tramonta) il sole"+DAY+"(?: "+IT+"(.+?))?"+DAY),"it",[1],[2,4],[3]],
  [re("(?:(?:hoe laat|wanneer) is (?:de )?)?(zonsopgang|zonsopkomst|zonsondergang)"+DAY+"(?: "+NL+"(.+?))?"+DAY),"nl",[1],[2,4],[3]],
  [re("(?:hoe laat|wanneer) (?:gaat|komt) de zon"+DAY+"(?: "+NL+"(.+?))? (op|onder)"+DAY+"(?: "+NL+"(.+?))?"+DAY),"nl",[3],[1,4,6],[2,5]],
  [re("(?:wann ist (?:der )?)?(sonnenaufgang|sonnenuntergang)"+DAY+"(?: "+DE+"(.+?))?"+DAY),"de",[1],[2,4],[3]],
  [re("wann geht die sonne"+DAY+"(?: "+DE+"(.+?))? (auf|unter)"+DAY+"(?: "+DE+"(.+?))?"+DAY),"de",[3],[1,4,6],[2,5]]];
var RISE=/^(?:amanecer|salida|sale|nascer|nasce|amanhecer|alba|sorg|zonsopgang|zonsopkomst|op$|sonnenaufgang|auf$)/;
var MOON=[/^(?:las? )?(?:fases? (?:de la luna|lunar(?:es)?)|luna (?:de )?(?:hoy|esta noche))(?: (?:de )?hoy| esta noche)?$/,/^(?:cuando (?:es|hay|sera) )?(?:la )?(?:proxima )?luna (?:llena|nueva)(?: \d{4})?$/,
  /^(?:as? )?(?:fases? da lua|fases? lunar(?:es)?|lua (?:de )?(?:hoje|esta noite))(?: (?:de )?hoje)?$/,/^(?:quando (?:e|sera) )?(?:a )?(?:proxima )?lua (?:cheia|nova)(?: \d{4})?$/,
  /^(?:la |le )?(?:fas[ei] (?:lunar[ei]|della luna)|luna (?:di )?(?:oggi|stasera|stanotte))(?: (?:di )?oggi| stasera)?$/,/^(?:quando (?:e|sara|c'e) )?(?:la )?(?:prossima )?luna (?:piena|nuova)(?: \d{4})?$/,
  /^(?:de )?(?:maanstand|maanfasen?|stand van de maan|maan (?:vandaag|vanavond|vannacht))(?: van)?(?: vandaag| vanavond| nu)?$/,/^(?:wanneer is (?:het |de )?)?(?:(?:eerst)?volgende )?(?:volle|nieuwe) maan(?: \d{4})?$/,
  /^(?:die |der )?(?:mondphasen?|mond (?:heute(?: nacht)?|jetzt))(?: heute| jetzt)?$/,/^(?:wann ist (?:der |wieder )?)?(?:nachste[rn]? )?(?:vollmond|neumond)(?: \d{4})?$/];

/* =================== PUBLIC HOLIDAYS =================== */
/* [next, year before the country, the country, year after it] stand in this order in each */
var HOL=[/^(?:los |el |cuando es el )?(proximos? )?(?:dias? )?(?:festivos?|feriados?)(?: nacional(?:es)?| publicos?)?(?: (?:de |en |del )?(\d{4}))?(?: (?:en|de|del|para))?(?: (?:el|la|los|las))? (.+?)(?: (?:de |en )?(\d{4}))?$/,
  /^(?:os |o |quando e o )?(proximos? )?feriados?(?: nacional| nacionais| publicos?)?(?: (?:de |em )?(\d{4}))?(?: (?:em|no|na|nos|nas|do|da|dos|das|de|para))? (.+?)(?: (?:de |em )?(\d{4}))?$/,
  new RegExp("^(?:i |le |la |il |quando e (?:la |il )?)?(prossim[oaei] )?(?:giorn[oi] festiv[oi]|festivita|festivi|feste nazionali)(?: (?:del |nel )?(\\d{4}))? (?:"+IT+"|(?:di|del|della|delle|degli) |dell')?(.+?)(?: (?:del |nel )?(\\d{4}))?$"),
  /^(?:de |wanneer is de )?((?:eerst)?volgende )?(?:officiele |nationale |erkende )?feestdag(?:en)?(?: (?:in )?(\d{4}))?(?: (?:in|van|voor))?(?: (?:de|het))? (.+?)(?: (?:in )?(\d{4}))?$/,
  /^(?:die |der |wann ist der )?(nachste[rn]? )?(?:gesetzliche[rn]? |offentliche[rn]? )?feiertage?(?: (?:in )?(\d{4}))?(?: (?:in|im|von|fur))?(?: (?:der|den|dem))? (.+?)(?: (?:in )?(\d{4}))?$/];
/* short names a person types, which the device's own list of countries does not hold */
var LAND={US:"estados unidos|eeuu|ee uu|eua|eu|usa|stati uniti|stati uniti d'america|verenigde staten|vs|amerika|vereinigte staten|estados unidos de america",GB:"inglaterra|gran bretana|reino unido|gra-bretanha|gra bretanha|inghilterra|gran bretagna|regno unito|engeland|groot-brittannie|groot brittannie|verenigd koninkrijk|vk|grossbritannien|großbritannien|england|vereinigtes konigreich",
  NL:"holanda|paises bajos|olanda|paesi bassi|nederland|holland|niederlande|paises baixos",DO:"republica dominicana|repubblica dominicana|dominicaanse republiek|dominikanische republik",CZ:"chequia|republica checa|tchequia|repubblica ceca|cechia|tsjechie|tschechien",
  HT:"haiti",ES:"espana|espanha|spagna|spanje|spanien",DE:"alemania|alemanha|germania|duitsland|deutschland",IT:"italia|italie|italien",FR:"francia|franca|frankrijk|frankreich",PT:"portogallo|portugal",BR:"brasil|brasile|brazilie|brasilien",MX:"mejico|mexico|messico|mexiko",
  CH:"suiza|suica|svizzera|zwitserland|schweiz",BE:"belgica|belgio|belgie|belgien",AT:"austria|oostenrijk|osterreich",KR:"corea del sur|coreia do sul|corea del sud|zuid-korea|sudkorea",ZA:"sudafrica|africa do sul|sudafrica|zuid-afrika|sudafrika",NZ:"nueva zelanda|nova zelandia|nuova zelanda|nieuw-zeeland|neuseeland",
  TR:"turquia|turchia|turkije|turkei",GR:"grecia|griekenland|griechenland",RU:"rusia|russia|rusland|russland",UA:"ucrania|ucraina|oekraine",CU:"cuba|kuba",CA:"canada|kanada"},LANDN=null;
/* the code of a country named in one of the five (or in English or French), by the names the device itself keeps */
A5.country=function(name,codes){var n=fold(name).replace(/^(?:(?:el|la|los|las|lo|gli|le|il|i|os|as|o|a|de|het|der|die|das|den|dem) |l')/,"").trim(),full=fold(name).trim();
  if(!LANDN){LANDN={};Object.keys(LAND).forEach(function(c){LAND[c].split("|").forEach(function(x){LANDN[x]=c;});});}
  if(LANDN[full]||LANDN[n])return LANDN[full]||LANDN[n];
  var hit="";try{["es","pt-BR","it","nl","de","en","fr"].some(function(l){var dn=new Intl.DisplayNames([l],{type:"region"});return codes.some(function(c){var w=fold(dn.of(c)||"");if(w&&(w===n||w===full)){hit=c;return true;}return false;});});}catch(e){}
  return hit;};

/* =================== THE ROAD BETWEEN TWO PLACES =================== */
var DIR=[/^(?:como (?:llegar|ir|viajar|llego|voy)|(?:la )?ruta|(?:el )?trayecto|(?:el )?camino|indicaciones|(?:el )?itinerario) (?:de|desde|del) (.+?) (?:a|hasta|hacia|al) (.+)$/,/^(?:la |que )?distancia (?:hay )?(?:entre|de|desde) (.+?) (?:y|a|hasta) (.+)$/,/^a que distancia (?:esta|queda) (.+?) de (.+)$/,
  /^(?:como (?:chegar|ir|viajar|chego|vou)|(?:a )?rota|(?:o )?trajeto|(?:o )?caminho|(?:o )?itinerario|direcoes) (?:de|do|da|desde) (.+?) (?:a|ao|para|ate|pra) (.+)$/,/^(?:a |qual a )?distancia (?:entre|de|do|da) (.+?) (?:e|a|ao|ate|para) (.+)$/,
  /^(?:come (?:arrivare|andare|arrivo|vado|si arriva|si va)|(?:il )?percorso|indicazioni(?: stradali)?|(?:la )?strada|(?:l')?itinerario|(?:il )?tragitto) da (.+?) (?:a|ad|al|alla|fino a) (.+)$/,/^(?:la |che )?distanza (?:c'e )?(?:tra|fra|da) (.+?) (?:e|a|ad) (.+)$/,/^quanto (?:dista|e lontan[oa]) (.+?) da (.+)$/,
  /^(?:(?:de )?route(?:beschrijving)?|(?:hoe )?(?:kom|ga|rijd|reis) ik|(?:de )?weg|reis) van (.+?) naar (.+)$/,/^(?:de )?afstand (?:tussen|van) (.+?) (?:en|naar|tot) (.+)$/,/^hoe ver is (?:het )?(?:van )?(.+?) (?:naar|van|tot) (.+)$/,
  /^(?:(?:die )?route|routenplaner|(?:der )?weg|(?:die )?strecke|wegbeschreibung|anfahrt|wie (?:komme|fahre|gelange) ich) von (.+?) (?:nach|bis|zu|zum|zur) (.+)$/,/^(?:die |der )?(?:entfernung|distanz|abstand) (?:zwischen|von) (.+?) (?:und|nach|bis|zu) (.+)$/,/^wie weit ist (?:es )?(?:von )?(.+?) (?:nach|von|bis) (.+)$/];

/* =================== A COIN, DICE, A NUMBER, A COLOUR, A TIMER, A GRAPH, THE KEYS, A BREATH =================== */
var COIN=/^(?:cara o (?:cruz|sello|escudo)|aguila o sol|(?:lanzar?|tirar?) (?:una |la )?moneda|cara ou coroa|(?:jogar?|jogue|lancar?|lance|tirar?) (?:uma |a )?moeda|testa o croce|(?:lancia|lanciare|tira|tirare) (?:una |la )?moneta|lancio (?:della |di una )moneta|kop of munt|(?:gooi|werp) (?:een |de )?munt(?:je)?(?: op)?|(?:een |de )?munt(?:je)? (?:op)?gooien|kopf oder zahl|(?:wirf|werfe?) (?:eine |die )?munze|(?:eine |die )?munze werfen|munzwurf)$/;
var DICE=[/^(?:lanzar?|tirar?|rodar?|jogar?|jogue|lancar?|lance|rolar?|role|lancia(?:re)?|tirare) (?:(?:un|el|los|unos|um|o|os|uns|il|i|dei) |(\d+) )?(?:dados?|dadi)(?: (?:de|a|da|di) (\d+) (?:caras|lados|faces|facce|lati))?$/,
  /^(?:gooi|werp|rol)(?:en)? (?:met )?(?:(?:een|de) |(\d+) )?dobbelste(?:en|nen)(?: met (\d+) (?:vlakken|zijden|kanten))?$/,/^(?:(?:een|de) |(\d+) )?dobbelste(?:en|nen) (?:gooien|werpen|rollen)()$/,
  /^(?:wurfle|wirf|werfe?) (?:(?:einen|den|die|mit einem) |(\d+) )?wurfeln?(?: mit (\d+) (?:seiten|flachen))?$/,/^(?:(?:einen|den|die) |(\d+) )?wurfel werfen()$/,/^(?:wurfeln|wurfle)()()$/];
var RANDOM=[/^(?:(?:elegir?|genera?r?|dame) )?(?:un |el )?numero (?:aleatorio|al azar)(?: (?:entre|del|de) (-?\d+) (?:y|al|a) (-?\d+))?$/,/^(?:(?:gerar?|gere|sortear?|sorteie|escolher?|escolha) )?(?:um |o )?numero (?:aleatorio|ao acaso|qualquer)(?: (?:entre|de) (-?\d+) (?:e|a|ate) (-?\d+))?$/,
  /^(?:sortear|sorteie|sorteio de)(?: (?:um )?numero)? (?:entre|de) (-?\d+) (?:e|a|ate) (-?\d+)$/,/^(?:(?:genera|scegli|dammi) )?(?:un |il )?numero (?:casuale|a caso)(?: (?:tra|fra|da) (-?\d+) (?:e|a) (-?\d+))?$/,
  /^(?:een |kies een |geef (?:me |mij )?een )?(?:willekeurig|random) (?:getal|nummer)(?: (?:tussen|van) (-?\d+) (?:en|tot) (-?\d+))?$/,/^(?:eine |wahle eine )?(?:zufallszahl|zufallige zahl)(?: (?:zwischen|von) (-?\d+) (?:und|bis) (-?\d+))?$/];
var PICKER=/^(?:selector de color(?:es)?|eleg?[ij]r? (?:un )?color|cuentagotas|seletor de cor(?:es)?|escolh(?:er|a) (?:uma )?cor|conta-?gotas|selettore (?:di )?color[ei]|scegli(?:ere)? (?:un )?colore|contagocce|kleur(?:en)?kiezer|kies (?:een )?kleur|farbwahler|farbauswahl|(?:eine )?farbe (?:aus)?wahlen)$/;
var STOPW=/^(?:el |il |o |lo |de |die )?(?:cronometro|stoppuhr|stopwatch)$/;
var TIMER=/^(?:(?:pon(?:er|me)?|iniciar?|inicie|programar?|programe|colocar?|coloque|definir|imposta(?:re)?|metti|avvia|zet|stel|start|stelle?|starte|setze?) )?(?:(?:un|um|uma|una|il|een|de|einen|den) )?(?:temporizador|cuenta (?:atras|regresiva)|contagem regressiva|timer|conto alla rovescia|kookwekker|aftelklok|kurzzeitwecker|countdown|eieruhr)(?: (?:de|para|a|di|da|per|van|voor|op|auf|fur|von|mit))?(?: (\d+(?:[.,]\d+)?) ?([a-z]+))?$/;
A5.secs={segundo:1,segundos:1,seg:1,minuto:60,minutos:60,hora:3600,horas:3600,secondo:1,secondi:1,minuti:60,ora:3600,ore:3600,seconden:1,minuut:60,minuten:60,uur:3600,uren:3600,sekunde:1,sekunden:1,sek:1,stunde:3600,stunden:3600,std:3600};
var GRAPH=/^(?:(?:(?:el |la |o |il |de |der |die )?(?:grafica|grafico|grafiek|graph|funktionsgraph)|graficar?|dibujar?|representar?|tracar?|trace|desenhar?|desenhe|disegna(?:re)?|traccia(?:re)?|teken(?:en)?|plotten?|zeichnen?)(?: (?:de|da|di|van|von))?(?: (?:(?:la|a|de|der) )?(?:funcion|funcao|funzione|functie|funktion))?)\s+(?:y\s*=\s*|f\(x\)\s*=\s*)?(.+)$/;
var CALC=/^(?:la |a |de |der |il )?(?:calculadora|calcolatrice|rekenmachine|taschenrechner)$/;
var BREATHE=/^(?:ejercicios? de respiracion|respiracion|exercicios? de respiracao|respiracao|respirar|esercizio? di respirazione|respirare|respirazione|respira|ademhalingsoefening(?:en)?|ademhaling|ademen|atemubung(?:en)?|atmung|atmen)$/;

/* which of Clavis's own answers these words ask for (src/facts.js draws it), or null. f: folded; s: as typed; codes: the countries Nager.Date keeps */
A5.fact=function(f,s,codes){var m,i;
  for(i=0;i<CLOCK.length;i++)if((m=CLOCK[i].exec(f)))return {type:"clock",place:typed(f,s,m[1],true)};
  for(i=0;i<DIFF.length;i++)if((m=DIFF[i].exec(f)))return {type:"diff",a:typed(f,s,m[1]),b:typed(f,s,m[2],true)};
  for(i=0;i<SUN.length;i++)if((m=SUN[i][0].exec(f))){var ev=pick(m,SUN[i][2]),day=pick(m,SUN[i][3]),pl=pick(m,SUN[i][4]);
    if(f===ev&&!here(SUN[i][1]))continue;  /* one word alone ("alba", "tramonto") is a question only in its own language */
    return {type:"sun",ev:RISE.test(ev)?"rise":"set",day:NEXTDAY.test(day)?1:0,place:pl?typed(f,s,pl,true):""};}
  for(i=0;i<MOON.length;i++)if(MOON[i].test(f))return {type:"moon"};
  for(i=0;i<HOL.length;i++)if((m=HOL[i].exec(f))){var cc=A5.country(m[3],codes||[]);if(cc)return {type:"holidays",cc:cc,year:+(m[2]||m[4])||0,next:!!m[1]};}
  for(i=0;i<DIR.length;i++)if((m=DIR[i].exec(f)))return {type:"dir",a:typed(f,s,m[1]),b:typed(f,s,m[2],true)};
  if(CALC.test(f)||(f==="rechner"&&here("de")))return {type:"calcpad"};
  if(BREATHE.test(f))return {type:"breathe"};
  if(COIN.test(f))return {type:"coin"};
  for(i=0;i<DICE.length;i++)if((m=DICE[i].exec(f)))return {type:"dice",n:Math.min(12,Math.max(1,+m[1]||1)),faces:Math.min(1000,Math.max(2,+m[2]||6))};
  for(i=0;i<RANDOM.length;i++)if((m=RANDOM[i].exec(f))){var a=+(m[1]||1),b=+(m[2]||100);return {type:"random",a:Math.min(a,b),b:Math.max(a,b)};}
  if(PICKER.test(f))return {type:"colour",rgb:[125,79,134]};
  if(STOPW.test(f))return {type:"stopwatch"};
  if((m=TIMER.exec(f))){var sec=m[1]?parseFloat(m[1].replace(",","."))*(A5.secs[m[2]]||{s:1,sec:1,min:60,h:3600,minute:60,minutes:60,seconde:1}[m[2]]||0):300;if(sec&&sec<=864e2*2)return {type:"timer",sec:Math.round(sec)};}
  if((m=GRAPH.exec(f))&&/(^|[^a-z])x([^a-z]|$)/.test(m[1])&&LV.answers&&LV.answers.fn){var ex=typed(f,s,m[1],true).trim();if(LV.answers.fn(ex))return {type:"graph",ex:ex};}
  return null;};
/* "color #a1b2c3" in the five: the words before the code, taken off */
A5.colour=function(f){return f.replace(/^(?:color|cor|colore|kleur|farbe) (?=#|rgb|hsl)/,"");};

/* =================== MONEY =================== */
A5.cur={USD:"dolar|dolares|dolar americano|dolares americanos|dolar estadounidense|dolares estadounidenses|dollaro|dollari|dollaro americano|dollari americani|dollaro statunitense|dollari statunitensi|amerikaanse dollar|amerikaanse dollars|us-dollar|amerikanischer dollar|amerikanische dollar",
  EUR:"euro's",HTG:"gourde haitiano|gourdes haitianos|gourde haitiana|gourdes haitianas|gourde haitiane|haitiaanse gourde|haitiaanse gourdes|haitianische gourde|haitianische gourdes|gurde|gurdes",
  GBP:"libra|libras|libra esterlina|libras esterlinas|sterlina|sterline|sterlina britannica|sterline britanniche|lira sterlina|lire sterline|pond|ponden|britse pond|britse ponden|pond sterling|pfund|pfund sterling|britisches pfund|britische pfund",
  CAD:"dolar canadiense|dolares canadienses|dolar canadense|dolares canadenses|dollaro canadese|dollari canadesi|canadese dollar|canadese dollars|kanadischer dollar|kanadische dollar",
  DOP:"peso dominicano|pesos dominicanos|peso dominicano|pesos dominicani|pesi dominicani|dominicaanse peso|dominicaanse peso's|dominikanischer peso|dominikanische pesos",JMD:"dolar jamaicano|dolares jamaicanos|dolar jamaiquino|dolares jamaiquinos|dollaro giamaicano|dollari giamaicani|jamaicaanse dollar|jamaikanischer dollar|jamaikanische dollar|jamaika-dollar",
  BSD:"dolar bahameno|dolares bahamenos|dolar bahamense|dolares bahamenses|dollaro bahamense|dollari bahamensi|dollaro delle bahamas|bahamaanse dollar|bahama-dollar|bahamaischer dollar",XCD:"dolar del caribe oriental|dolares del caribe oriental|dolar do caribe oriental|dolares do caribe oriental|dollaro dei caraibi orientali|dollari dei caraibi orientali|oost-caribische dollar|ostkaribischer dollar|ostkaribische dollar",
  TTD:"dolar de trinidad y tobago|dolares de trinidad y tobago|dolar de trinidad e tobago|dolares de trinidad e tobago|dollaro di trinidad e tobago|dollari di trinidad e tobago|trinidad en tobago-dollar|trinidad-und-tobago-dollar",CUP:"peso cubano|pesos cubanos|pesos cubani|pesi cubani|cubaanse peso|cubaanse peso's|kubanischer peso|kubanische pesos",
  MXN:"peso mexicano|pesos mexicanos|peso mejicano|pesos mejicanos|peso messicano|pesos messicani|pesi messicani|mexicaanse peso|mexicaanse peso's|mexikanischer peso|mexikanische pesos",BRL:"reales|real brasileno|reales brasilenos|real brasileiro|reais brasileiros|real brasiliano|real brasiliani|reais brasiliani|braziliaanse real|brasilianischer real|brasilianische real",
  ARS:"peso argentino|pesos argentinos|pesos argentini|pesi argentini|argentijnse peso|argentijnse peso's|argentinischer peso|argentinische pesos",CLP:"peso chileno|pesos chilenos|peso cileno|pesos cileni|pesi cileni|chileense peso|chileense peso's|chilenischer peso|chilenische pesos",COP:"peso colombiano|pesos colombianos|pesos colombiani|pesi colombiani|colombiaanse peso|colombiaanse peso's|kolumbianischer peso|kolumbianische pesos",
  PEN:"sol peruano|soles peruanos|sois peruanos|novo sol|sol peruviano|sol peruviani|soles peruviani|peruaanse sol|peruanischer sol|peruanische sol",CHF:"franco suizo|francos suizos|franco suico|francos suicos|franco svizzero|franchi svizzeri|zwitserse frank|zwitserse franken|schweizer franken|franken",
  JPY:"yenes|yen japones|yenes japoneses|iene|ienes|iene japones|ienes japoneses|yen giapponese|yen giapponesi|japanse yen|japanischer yen|japanische yen",CNY:"yuanes|yuan chino|yuanes chinos|yuan chines|yuans chineses|yuan cinese|yuan cinesi|chinesischer yuan|chinesische yuan",INR:"rupia|rupias|rupia india|rupias indias|rupia indiana|rupias indianas|rupie|rupie indiane|roepie|roepies|indiase roepie|indiase roepies|indische rupie|indische rupien|rupien",
  KRW:"wones|won surcoreano|wones surcoreanos|won sul-coreano|wons sul-coreanos|won sudcoreano|won sudcoreani|zuid-koreaanse won|sudkoreanischer won|sudkoreanische won",AUD:"dolar australiano|dolares australianos|dollaro australiano|dollari australiani|australische dollar|australische dollars|australischer dollar",NZD:"dolar neozelandes|dolares neozelandeses|dollaro neozelandese|dollari neozelandesi|nieuw-zeelandse dollar|nieuw-zeelandse dollars|neuseeland-dollar|neuseelandischer dollar|neuseelandische dollar",
  SEK:"corona sueca|coronas suecas|coroa sueca|coroas suecas|corona svedese|corone svedesi|zweedse kroon|zweedse kronen|schwedische krone|schwedische kronen",NOK:"corona noruega|coronas noruegas|coroa norueguesa|coroas norueguesas|corona norvegese|corone norvegesi|noorse kroon|noorse kronen|norwegische krone|norwegische kronen",DKK:"corona danesa|coronas danesas|coroa dinamarquesa|coroas dinamarquesas|corona danese|corone danesi|deense kroon|deense kronen|danische krone|danische kronen",
  PLN:"esloti|eslotis|zloti|zlotis|zloty polaco|zlotys polacos|zloty polacco|zloty polacchi|poolse zloty|polnischer zloty|polnische zloty",CZK:"corona checa|coronas checas|coroa checa|coroas checas|coroa tcheca|coroas tchecas|corona ceca|corone ceche|tsjechische kroon|tsjechische kronen|tschechische krone|tschechische kronen",HUF:"florin hungaro|florines hungaros|forinto|forintos|fiorino ungherese|fiorini ungheresi|hongaarse forint|ungarischer forint|ungarische forint",
  RON:"leu rumano|lei rumanos|leu romeno|lei romenos|leu rumeno|lei rumeni|roemeense leu|roemeense lei|rumanischer leu|rumanische lei",BGN:"lev bulgaro|leva bulgara|leva bulgari|bulgaarse lev|bulgarischer lew|bulgarische lew|lew",ISK:"corona islandesa|coronas islandesas|coroa islandesa|coroas islandesas|corona islandese|corone islandesi|ijslandse kroon|ijslandse kronen|islandische krone|islandische kronen",
  TRY:"lira turca|liras turcas|lire turche|turkse lira|turkische lira",RUB:"rublo|rublos|rublo ruso|rublos rusos|rublo russo|rublos russos|rubli|rubli russi|roebel|roebels|russische roebel|russische roebels|rubel|russischer rubel|russische rubel",ILS:"sequel|sequeles|shekel israeli|shekels israelies|shekel israelense|shekels israelenses|siclo|siclos|shekel israeliano|shekel israeliani|israelische shekel|israelischer schekel|israelische schekel|schekel",
  AED:"dirham de los emiratos|dirhams de los emiratos|dirham dos emirados|dirhams dos emirados|dirham degli emirati|dirham emiratino|vae-dirham",SAR:"riyal saudi|riyales saudies|riyales|rial saudita|riais sauditas|riyal saudita|riyal sauditi|saoedische riyal|saudi-riyal|saudi-rial",EGP:"libra egipcia|libras egipcias|sterlina egiziana|sterline egiziane|lira egiziana|egyptisch pond|egyptische pond|egyptische ponden|agyptisches pfund|agyptische pfund",
  MAD:"dirham marroqui|dirhams marroquies|dirham marroquino|dirhams marroquinos|dirham marocchino|dirham marocchini|marokkaanse dirham|marokkanischer dirham|marokkanische dirham",NGN:"naira nigeriana|nairas nigerianas|naira nigeriano|naira nigeriane|nigeriaanse naira|nigerianischer naira|nigerianische naira",KES:"chelin keniano|chelines kenianos|chelin keniata|xelim queniano|xelins quenianos|scellino keniota|scellini kenioti|keniaanse shilling|kenia-schilling|kenianischer schilling",
  ZAR:"rand sudafricano|rands sudafricanos|rand sul-africano|rands sul-africanos|rand sudafricani|zuid-afrikaanse rand|sudafrikanischer rand|sudafrikanische rand",XOF:"franco cfa|francos cfa|franchi cfa|cfa-frank|cfa-franc",SGD:"dolar de singapur|dolares de singapur|dolar de singapura|dolares de singapura|dollaro di singapore|dollari di singapore|singaporese dollar|singapur-dollar|singapore-dollar",
  HKD:"dolar de hong kong|dolares de hong kong|dollaro di hong kong|dollari di hong kong|hongkongse dollar|hongkong-dollar|hong kong-dollar",THB:"baht tailandes|bahts tailandeses|baht thailandese|baht thailandesi|thaise baht|thailandischer baht|thailandische baht",PHP:"peso filipino|pesos filipinos|peso filippino|pesos filippini|pesi filippini|filipijnse peso|filipijnse peso's|philippinischer peso|philippinische pesos",
  IDR:"rupia indonesia|rupias indonesias|rupia indonesiana|rupie indonesiane|indonesische roepia|roepia|indonesische rupiah",MYR:"ringgit malasio|ringgits malasios|ringgit malaio|ringgits malaios|ringgit malese|ringgit malesi|maleisische ringgit|malaysischer ringgit|malaysische ringgit"};
/* the words a question about money opens with, taken off; a rate asked for, or a question turned round ("cuántos euros son 100 dólares") */
var LEAD=/^(?:(?:por favor|per favore|alsjeblieft|alstublieft|bitte) )?(?:convierte|convertir|convierta|converta|converter|converti(?:re)?|convertire|cambiar?|cambiare|trocar|converteer|omrekenen|reken|wissel|konvertiere|rechne|wandle|wechsle) /,
  MUCH=/^(?:cuanto (?:es|son|vale|valen|cuestan?)|quanto (?:e|sao|valem?|da|fa|fanno|sono|valgono|costano?)|hoeveel (?:is|zijn)|wie ?viel (?:ist|sind)) /,
  RATE=/^(?:el |o |il |de |der |das )?(?:tipo de cambio|tasa de cambio|cotizacion|taxa de cambio|cotacao|tasso di cambio|quotazione|cambio|wisselkoers|koers|wechselkurs|umrechnungskurs|kurs) (?:(?:de|del|do|da|di|van|von|des|entre|tra|fra|tussen|zwischen) )?(?:(?:el|la|o|a|il|de|dem|den) )?(.+)$/,
  TURNED=/^(?:cuant[oa]s?|quant[oaie]s?|hoeveel|wie ?viele?|how many|how much|combien (?:de|d')) ?(.+?) (?:son|sao|e|sono|fanno|valen|valgono|valem|is|zijn|are|font|ist|sind|ergeben|hay en|ha em|ci sono in|zitten er in) (.+)$/;
A5.money=function(f){var s=f.replace(/ (?:omrekenen|umrechnen|umgerechnet|omgerekend|wechseln|wisselen)(?= |$)/,""),m,rate=false;
  if((m=TURNED.exec(s)))return {turned:[m[2],m[1]]};
  /* the rate of one currency alone is against the language's own ("cotação do dólar" in reais; "Dollarkurs", "koers van de dollar" in euros) */
  var home=null,day=/ (?:hoy|ahora|hoje|agora|oggi|adesso|vandaag|nu|heute|aktuell|jetzt)$/;
  if((m=RATE.exec(s))){rate=true;home=/^(?:a )?(?:cotacao|taxa)/.test(s)?"BRL":"EUR";s=m[1].replace(day,"");}
  else if((m=/^(?:de |der )?([a-z' -]+?)-?(?:koers|kurs)$/.exec(s.replace(day,"")))){rate=true;home="EUR";s=m[1];}
  else s=s.replace(LEAD,"").replace(MUCH,"");
  return {s:s,rate:rate,home:home};};
/* the words that join the two sides of a question, in every language Clavis reads; "100 dólares canadienses en euros" is tried at each */
A5.JOIN=/\s+(?:in|to|into|en|an|nan|vers|em|para|a|al|ao|naar|nach|zu)\s+|\s*(?:=|->|→)\s*/g;
A5.AND=/\s*(?:\/|\b(?:et|and|ak|vs|y|e|und|en|a|in|para|naar|zu|contra|gegen|tegen)\b|-)\s*|\s+/;

/* =================== UNITS =================== */
var U={len:{1:"metro|metros|metri|meters|metern",1000:"kilometro|kilometros|quilometro|quilometros|chilometro|chilometri|kilometern",.01:"centimetro|centimetros|centimetri|zentimeter|zentimetern",.001:"milimetro|milimetros|millimetro|millimetri|millimetern",
    1609.344:"milla|millas|milha|milhas|miglio|miglia|mijl|mijlen|meile|meilen",.9144:"yarda|yardas|jarda|jardas|iarda|iarde",.3048:"pie|pies|pe|pes|piede|piedi|voet|voeten|fuß|fuss",.0254:"pulgada|pulgadas|polegada|polegadas|pollice|pollici|duim|duimen|zoll",
    1852:"milla nautica|millas nauticas|milha nautica|milhas nauticas|miglio nautico|miglia nautiche|zeemijl|zeemijlen|seemeile|seemeilen"},
  mass:{1:"kilogramo|kilogramos|quilograma|quilogramas|quilo|quilos|chilogrammo|chilogrammi|chilo|chili|kilogramm|kilo's",.001:"gramo|gramos|grama|gramas|grammo|grammi|gramm",1e-6:"miligramo|miligramos|miligrama|miligramas|milligrammo|milligrammi|milligramm",
    .45359237:"libra|libras|libbra|libbre|pond|ponden|pfund",.028349523125:"onza|onzas|onca|oncas|oncia|once|unze|unzen",1000:"tonelada|toneladas|tonnellata|tonnellate|ton|tonnen"},
  vol:{1:"litro|litros|litri|litern",.001:"mililitro|mililitros|millilitro|millilitri|millilitern",3.785411784:"galon|galones|galao|galoes|gallone|galloni|gallonen",.473176473:"pinta|pintas|pinte",.2365882365:"taza|tazas|xicara|xicaras|tazza|tazze|kop|kopje|kopjes|koppen|tasse|tassen",
    .01478676478:"cucharada|cucharadas|colher de sopa|colheres de sopa|cucchiaio|cucchiai|eetlepel|eetlepels|essloffel",.00492892159:"cucharadita|cucharaditas|colher de cha|colheres de cha|cucchiaino|cucchiaini|theelepel|theelepels|teeloffel"},
  area:{1:"metro cuadrado|metros cuadrados|metro quadrado|metros quadrados|metro quadrato|metri quadrati|metro quadro|metri quadri|vierkante meter|vierkante meters|quadratmeter|quadratmetern",1e6:"kilometro cuadrado|kilometros cuadrados|quilometro quadrado|quilometros quadrados|chilometro quadrato|chilometri quadrati|vierkante kilometer|vierkante kilometers|quadratkilometer|quadratkilometern",
    1e4:"hectarea|hectareas|ettaro|ettari|hektar",4046.8564224:"acro|acri",.09290304:"pie cuadrado|pies cuadrados|pe quadrado|pes quadrados|piede quadrato|piedi quadrati|vierkante voet|quadratfuß|quadratfuss",2589988.110336:"milla cuadrada|millas cuadradas|milha quadrada|milhas quadradas|miglio quadrato|miglia quadrate|vierkante mijl|quadratmeile|quadratmeilen"},
  speed:{.2777777777777778:"kilometros por hora|quilometros por hora|chilometri all'ora|chilometri orari|kilometer per uur|kilometer pro stunde|stundenkilometer|km/u",.44704:"millas por hora|milhas por hora|miglia all'ora|miglia orarie|mijl per uur|meilen pro stunde",.514444:"nudo|nudos|nodo|nodi|knoop|knopen|knoten"},
  time:{1:"segundo|segundos|secondo|secondi|seconden|sekunde|sekunden",60:"minuto|minutos|minuti|minuut|minuten",3600:"hora|horas|ora|ore|uur|uren|stunde|stunden",86400:"dia|dias|giorno|giorni|dag|dagen|tag|tage|tagen",604800:"semana|semanas|settimana|settimane|weken|woche|wochen",31557600:"ano|anos|anno|anni|jaar|jaren|jahr|jahre|jahren"},
  energy:{1:"julio|julios",4.184:"caloria|calorias|calorie|calorieen|kalorie|kalorien",4184:"kilocaloria|kilocalorias|chilocaloria|chilocalorie|kilocalorie|kilocalorieen|kilokalorie|kilokalorien"}},UN=null;
/* {dim, u, f} for a unit named in one of the five, or null (w is folded) */
A5.unit=function(w){if(!UN){UN={};Object.keys(U).forEach(function(d){Object.keys(U[d]).forEach(function(k){U[d][k].split("|").forEach(function(n){if(!UN[n])UN[n]={dim:d,u:n,f:+k};});});});}
  return Object.prototype.hasOwnProperty.call(UN,w)?UN[w]:null;};
/* "grados Celsius", "graus Fahrenheit", "Grad Celsius": the word for degrees taken off */
A5.degrees=function(w){return w.replace(/^(?:grados?|graus?|grad[io]|graden|grad|degres?|degre|degrees?) (?=[cfk]|centi)/,"").replace(/^centigrad(?:os?|i|e)$/,"celsius");};
/* "1.000" is a thousand in the five, and "1,5" one and a half; English and French keep their own reading */
A5.thousands=function(s){return LV.five()&&/^-?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(s)?s.replace(/\./g,"").replace(",","."):s;};
/* a question of units turned round: "cuántos metros son 5 millas" -> "5 millas = metros" */
A5.turned=function(f){var m=TURNED.exec(f);return m&&/^[-\d]/.test(m[2])?[m[2],m[1]]:null;};

/* =================== DATES =================== */
var MON={};"enero janeiro gennaio januari januar janner ene gen|febrero fevereiro febbraio februari februar fev|marzo marco maart marz mrt|abril aprile abr|mayo maio maggio mei mag|junio junho giugno juni giu|julio julho luglio juli lug|agosto augustus ago|septiembre setiembre setembro settembre set|octubre outubro ottobre oktober out ott okt|noviembre novembro novembre|diciembre dezembro dicembre dezember dic dez".split("|").forEach(function(g,i){g.split(" ").forEach(function(n){MON[n]=i;});});
A5.months=MON;
/* a day named in one of the five (folded): a date, a day's name such as Christmas, or null. en: the months' other names, as answers.js keeps them */
A5.readDate=function(f,en){f=f.replace(/^(?:(?:el|la|o|a|il|lo|de|het|den|der|dem|das|am|zum|al|ao) |l')/,"").trim();var n=new Date(),d=function(k){return new Date(n.getFullYear(),n.getMonth(),n.getDate()+k);},m;
  function next(mo,dy){var t=new Date(n.getFullYear(),mo,dy);return t<d(0)?new Date(n.getFullYear()+1,mo,dy):t;}
  if(/^(?:hoy|hoje|oggi|vandaag|heute)$/.test(f))return d(0);if(/^(?:manana|amanha|domani|morgen)$/.test(f))return d(1);if(/^(?:pasado manana|depois de amanha|dopodomani|overmorgen|ubermorgen)$/.test(f))return d(2);
  if(/^(?:navidad|natal|natale|kerst|kerstmis|eerste kerstdag|weihnachten)$/.test(f))return next(11,25);if(/^(?:nochebuena|vespera de natal|vigilia di natale|kerstavond|heiligabend)$/.test(f))return next(11,24);
  if(/^(?:ano nuevo|ano novo|capodanno|nieuwjaar|nieuwjaarsdag|neujahr|neujahrstag)$/.test(f))return next(0,1);if(/^(?:nochevieja|fin de ano|vespera de ano novo|san silvestro|oudejaarsavond|oudejaarsdag|silvester)$/.test(f))return next(11,31);
  if((m=/^(\d{1,2})(?:\.|º|°|o|e)?\s+(?:de |di )?([a-z]+)\.?(?:,?\s+(?:de |del |di )?(\d{4}))?$/.exec(f))){var mo=MON[m[2]];if(mo==null&&en)mo=en[m[2]];if(mo==null||+m[1]<1||+m[1]>31)return null;return m[3]?new Date(+m[3],mo,+m[1]):next(mo,+m[1]);}
  if((m=/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(f))&&LV.five()&&+m[2]>=1&&+m[2]<=12)return new Date(+m[3],+m[2]-1,+m[1]);
  return null;};
var TIMEQ=re("(?:que horas? (?:es|son|sao|e)|che or[ae] (?:e|sono)|hoe laat is het|wie spat (?:ist es|haben wir(?: es)?)|wie ?viel uhr (?:ist es|haben wir))"+NOW),
  TIMEW={es:/^(?:la )?hora$/,pt:/^(?:a )?horas?$/,it:/^(?:l')?ora(?: esatta)?$/,nl:/^(?:de )?tijd$/,de:/^(?:die )?(?:uhr)?zeit$/},
  TODAYQ=/^(?:que (?:dia|fecha) (?:es|tenemos)(?: hoy)?|cual es la fecha(?: de)?(?: hoy)?|(?:la )?fecha (?:de hoy|actual)|a (?:que|cuantos) estamos(?: hoy)?|que dia (?:e|estamos)(?: hoje)?|qual (?:e )?a data(?: de hoje)?|(?:a )?data (?:de hoje|atual)|que data e hoje|che giorno (?:e|abbiamo)(?: oggi)?|quanti ne abbiamo(?: oggi)?|(?:la )?data (?:di oggi|odierna)|che data e(?: oggi)?|welke (?:dag|datum) (?:is het|hebben we)(?: vandaag)?|wat is de datum(?: van)?(?: vandaag)?|(?:de )?datum (?:van )?vandaag|(?:de )?hoeveelste is het(?: vandaag)?|welche[rns]? (?:tag|wochentag|datum) (?:ist|haben wir)(?: heute)?|(?:das )?datum (?:von )?heute|(?:das )?heutige[s]? datum|der wievielte ist heute|was ist heute fur ein tag)$/,
  TODAYW={es:/^(?:la )?fecha$/,pt:/^(?:a )?data$/,it:/^(?:la )?data$/,nl:/^(?:de )?datum$/,de:/^(?:das )?datum$/},
  UNTIL=/^(?:cuantos dias (?:faltan|quedan|hay) (?:para|hasta)|dias (?:para|hasta|que faltan para)|quantos dias (?:(?:faltam|restam|ha) )?(?:para|ate)|dias ate|quanti giorni (?:(?:mancano|ci sono) )?(?:fino )?(?:alla|all'|al|a|per)(?= |\b)|giorni (?:fino )?(?:alla|all'|al|a)(?= |\b)|hoeveel (?:dagen|nachtjes|nachten) (?:is het )?(?:nog )?tot|(?:nog )?dagen tot|wie ?viele tage (?:sind es )?(?:noch )?bis(?: zum?)?|(?:noch )?tage bis(?: zum?)?) ?(.+)$/,
  WEEKDAY=/^(?:que dia (?:de la semana )?(?:es|era|fue|sera|cae|cayo|caera)|(?:em )?que dia (?:da semana )?(?:e|era|foi|sera|cai|caiu|caira)|(?:in |di )?che giorno (?:della settimana )?(?:e|era|sara|fu|cade|cadeva|cadra)|(?:op )?welke (?:week)?dag (?:is|was|valt|viel)|(?:auf )?welche[rn]? (?:wochen)?tag (?:ist|war|fallt|fiel|wird)) (.+)$/;
/* {now}, {today}, {until: a date} or {day: a date} */
A5.dates=function(q,en){var f=fold(A5.bare(q)).replace(/\s+/g," ").trim(),l=LV.lang(),m,d;
  if(TIMEQ.test(f)||(TIMEW[l]&&TIMEW[l].test(f)))return {now:1};
  if(TODAYQ.test(f)||(TODAYW[l]&&TODAYW[l].test(f)))return {today:1};
  if((m=UNTIL.exec(f))&&(d=A5.readDate(m[1],en)))return {until:d};
  if((m=WEEKDAY.exec(f))&&(d=A5.readDate(m[1],en)))return {day:d};
  return null;};

/* =================== THE MEANING OF A WORD =================== */
A5.DEFINE=/^(?:definir|definici[oó]n (?:de |del )|defini[cç][aã]o (?:de |do |da )|(?:el |o )?significado (?:de |del |da |do )|qu[eé] significa|o que (?:significa|quer dizer)|definire|(?:la )?definizione (?:di |del |della )|(?:il )?significato (?:di |del |della )|(?:che )?cosa (?:significa|vuol dire)|che (?:significa|vuol dire)|(?:de )?definitie van |(?:de )?betekenis van |wat betekent|definiere|(?:die )?definition von |(?:die )?bedeutung von |was (?:bedeutet|hei(?:ss|ß)t))\s*(?=\S)/i;

/* =================== THE WEATHER =================== */
var WD="(?: (?:(?:para|per|voor|fur) )?(?:hoy|manana|ahora|esta semana|hoje|amanha|agora|oggi|domani|adesso|questa settimana|vandaag|morgen|vanavond|nu|deze week|heute|jetzt|heute abend|diese woche))?",WEND=new RegExp(WD.slice(0,-1)+"$"),
  WX=[re("(?:que tiempo (?:hace|hara|va a hacer)|como (?:esta|estara) el (?:tiempo|clima)|(?:el )?(?:tiempo|clima)|(?:la )?temperatura|(?:el )?pronostico(?: del tiempo| meteorologico)?|(?:la )?prevision (?:del tiempo|meteorologica))"+WD+" en (.+)"),
    re("(?:(?:el )?pronostico del tiempo|(?:la )?prevision del tiempo)"+WD+" (?:(?:de|para) )?(.+)"),
    re("(?:como (?:esta|estara|vai estar) o (?:tempo|clima)|(?:o )?(?:tempo|clima)|(?:a )?temperatura|(?:a )?previsao (?:do tempo|meteorologica)|(?:a )?meteorologia)"+WD+" "+PT+"(.+)"),re("(?:a )?previsao do tempo"+WD+" (?:para )?(.+)"),
    re("(?:che tempo (?:fa|fara)|(?:com'e|come e|come sara) il (?:tempo|meteo)|(?:il )?meteo|(?:la )?temperatura|(?:le )?previsioni(?: (?:del tempo|meteo))?)"+WD+" "+IT+"(.+)"),re("(?:il )?tempo"+WD+" (?:a|ad|al|alla|alle|agli) (.+)"),re("(?:le )?previsioni (?:del tempo|meteo)"+WD+" (?:per )?(.+)"),
    re("(?:wat is het weer|hoe is het weer|hoe wordt het weer|wat voor weer (?:is|wordt) het|wat wordt het weer|(?:het )?weer|(?:de )?temperatuur|(?:het )?weerbericht|(?:de )?weersverwachting(?:en)?|(?:de )?weersvoorspelling)"+WD+" (?:(?:in|op|te|voor) (?:(?:de|het) )?)(.+)"),
    re("(?:(?:het )?weerbericht|(?:de )?weersverwachting(?:en)?|(?:de )?weersvoorspelling)"+WD+" (.+)"),
    re("(?:wie (?:ist|wird) das wetter|(?:das )?wetter|(?:die )?temperatur(?:en)?|(?:der )?wetterbericht|(?:die )?wettervorhersage|(?:die )?wetteraussichten)"+WD+" (?:in|im|auf|an|am|fur) (?:(?:der|den|dem|die) )?(.+)"),re("(?:das )?(?:wetter|wetterbericht|wettervorhersage|wetteraussichten)"+WD+" (.+)")],
  WXIN=re("(?:il )?tempo"+WD+" "+IT+"(.+)"),WXNL=re("weer"+WD+" (.+)"),
  WX0=re("(?:que tiempo (?:hace|hara|va a hacer)|como esta el (?:tiempo|clima)|(?:el )?pronostico del tiempo|(?:la )?prevision del tiempo|como esta o (?:tempo|clima)|(?:a )?previsao do tempo|che tempo (?:fa|fara)|(?:il )?meteo|(?:le )?previsioni (?:del tempo|meteo)|(?:het )?weerbericht|(?:de )?weersverwachting|(?:de )?weersvoorspelling|hoe is het weer|wat voor weer (?:is|wordt) het|(?:das )?wetter|(?:der )?wetterbericht|(?:die )?wettervorhersage|wie (?:ist|wird) das wetter)"+WD),
  WXW={es:/^(?:el )?(?:tiempo|clima|pronostico)$/,pt:/^(?:o )?(?:tempo|clima)$/,it:/^(?:il )?tempo$|^previsioni$/,nl:/^(?:het )?weer$/,de:/^$/},
  NOTPLACE=/^(?:app|apps|api|radar|karte|online|com|de|bericht|widget|station|en vivo|ao vivo|libre|livre|real|reale|verbal|perdido|parcial|completo|determinado|indeterminado)$/;
/* {place} (null: the place seen last), as src/weather.js reads a question */
A5.weather=function(q){var s=A5.bare(q),f=fold(s),l=LV.lang(),m,p;if(f.length!==s.length)s=f;
  if(WX0.test(f)||(WXW[l]&&WXW[l].test(f)))return {place:null};
  var list=WX.concat(l==="it"?[WXIN]:[],l==="nl"?[WXNL]:[]);
  for(var i=0;i<list.length;i++)if((m=list[i].exec(f))){p=typed(f,s,m[1],true);var end=WEND.exec(fold(p));if(end&&end[0])p=p.slice(0,p.length-end[0].length);p=p.trim();
    if(p&&p.length<=60&&!NOTPLACE.test(fold(p)))return {place:p};}
  return null;};

/* =================== PLACES: the names the five give to countries and great cities =================== */
/* the time zones, folded name -> zone, in the same form as src/facts.js keeps its own */
A5.ZONES="puerto principe|porto principe|porto-au-prince|cabo haitiano:America/Port-au-Prince;nueva york|nova york|nova iorque|nuova york|filadelfia:America/New_York;francia|franca|frankrijk|frankreich|parigi|parijs|marsella|marselha|marsiglia|lione:Europe/Paris;londres|londra|londen|inglaterra|inghilterra|engeland|reino unido|regno unito|verenigd koninkrijk|vereinigtes konigreich|großbritannien|grossbritannien|gran bretana|gra-bretanha|gran bretagna|groot-brittannie|edimburgo|escocia|scozia|schotland|schottland|gales|galles:Europe/London;irlanda|ierland|irland|dublino:Europe/Dublin;tokio|toquio|japao|giappone|japon|osaca|quioto:Asia/Tokyo;china|cina|xangai|sciangai|pequim|pechino|peking:Asia/Shanghai;india|indien|nueva delhi|nova deli|nuova delhi|nieuw-delhi|neu-delhi|bombaim:Asia/Kolkata;alemania|alemanha|germania|duitsland|deutschland|berlim|berlino|berlijn|monaco di baviera|munchen|munique|hamburgo|amburgo|francoforte|colonia|koln|keulen:Europe/Berlin;espana|espanha|spagna|spanje|spanien|madri|barcellona|siviglia|sevilla|sevilha|valencia:Europe/Madrid;italia|italien|roma|rom|milano|milan|mailand|milaan|venezia|venecia|veneza|venedig|venetie|firenze|florencia|florenca|florenz|napoli|napoles|neapel|napels|torino|turin:Europe/Rome;portogallo|lisboa|lisbona|lissabon|oporto:Europe/Lisbon;belgica|belgio|belgie|belgien|bruselas|bruxelas|brussel|brussel|brussel|bruselas|antwerpen|amberes|antuerpia|anversa:Europe/Brussels;suiza|suica|svizzera|zwitserland|schweiz|ginebra|genebra|ginevra|geneve|genf|zurigo|zurique|berna|basilea|basel|bazel:Europe/Zurich;holanda|paises bajos|paises baixos|olanda|paesi bassi|nederland|niederlande|la haya|haia|l'aia|den haag|rotterdam|utrecht:Europe/Amsterdam;luxemburgo|lussemburgo|luxemburg:Europe/Luxembourg;republica dominicana|repubblica dominicana|dominicaanse republiek|dominikanische republik:America/Santo_Domingo;giamaica|jamaika:America/Jamaica;la habana|habana|l'avana|avana|havanna|kuba:America/Havana;puerto rico:America/Puerto_Rico;nueva orleans|nova orleans|dallas:America/Chicago;ciudad de mexico|cidade do mexico|citta del messico|mexico-stad|mexiko-stadt|mejico|messico|mexiko|cdmx:America/Mexico_City;brasil|brasile|brazilie|brasilien|rio de janeiro|san pablo|san paolo|sao paulo:America/Sao_Paulo;argentinien|argentinie:America/Argentina/Buenos_Aires;kolumbien:America/Bogota;peru:America/Lima;cile|chile:America/Santiago;trinidad y tobago|trindade e tobago|trinidad e tobago:America/Port_of_Spain;guadalupa|guadalupe:America/Guadeloupe;martinica:America/Martinique;nigeria:Africa/Lagos;sudafrica|africa do sul|zuid-afrika|sudafrika|ciudad del cabo|cidade do cabo|citta del capo|kaapstad|kapstadt:Africa/Johannesburg;egipto|egito|egitto|egypte|agypten|el cairo|il cairo|cairo|kairo:Africa/Cairo;marruecos|marrocos|marocco|marokko:Africa/Casablanca;argelia|algerije|algerien|argel|algeri:Africa/Algiers;tunez|tunisi|tunesie|tunesien:Africa/Tunis;costa de marfil|costa do marfim|costa d'avorio|ivoorkust|elfenbeinkuste:Africa/Abidjan;etiopia|ethiopie|athiopien:Africa/Addis_Ababa;israele|israel|gerusalemme|jerusalen|jeruzalem:Asia/Jerusalem;emiratos arabes unidos|emirados arabes unidos|emirati arabi uniti|verenigde arabische emiraten|vereinigte arabische emirate:Asia/Dubai;corea del sur|coreia do sul|corea del sud|zuid-korea|sudkorea|seul|seoel:Asia/Seoul;singapur|singapura:Asia/Singapore;tailandia|thailandia|thailand:Asia/Bangkok;filipinas|filippine|filipijnen|philippinen:Asia/Manila;arabia saudi|arabia saudita|saoedi-arabie|saudi-arabien|la meca|meca|la mecca|mekka:Asia/Riyadh;libano|libanon|beirute:Asia/Beirut;turquia|turchia|turkije|turkei|estambul|istambul:Europe/Istanbul;grecia|griekenland|griechenland|atenas|atene|athene|athen:Europe/Athens;rusia|rusland|russland|moscu|moscou|mosca|moskou|moskau:Europe/Moscow;polonia|polen|varsovia|varsavia|warschau:Europe/Warsaw;suecia|svezia|zweden|schweden|estocolmo|stoccolma:Europe/Stockholm;noruega|norvegia|noorwegen|norwegen:Europe/Oslo;dinamarca|danimarca|denemarken|danemark|copenhague|copenaghen|kopenhagen:Europe/Copenhagen;finlandia|finnland|helsinque:Europe/Helsinki;austria|oostenrijk|osterreich|viena|vienna|wenen|wien:Europe/Vienna;hungria|ungheria|hongarije|ungarn:Europe/Budapest;chequia|republica checa|tchequia|repubblica ceca|tsjechie|tschechien|praga|praag|prag:Europe/Prague;rumania|romenia|roemenie|rumanien|bucarest|bucareste|boekarest|bukarest:Europe/Bucharest;ucrania|ucraina|oekraine|kiew:Europe/Kyiv;islandia|islanda|ijsland|island|reikiavik|reikjavik:Atlantic/Reykjavik;nueva zelanda|nova zelandia|nuova zelanda|nieuw-zeeland|neuseeland:Pacific/Auckland;hawai|havai|hawaii:Pacific/Honolulu";
A5.MULTI={"united states":"estados unidos|estados unidos de america|eeuu|ee uu|eua|stati uniti|stati uniti d'america|verenigde staten|vs|amerika|vereinigte staten|vereinigte staten von amerika|estados unidos da america","canada":"canada|kanada","australia":"australia|australie|australien"};
/* an article before a place's name, which the lists do not carry ("los Estados Unidos", "gli Stati Uniti", "den Haag" keeps its own) */
A5.noArticle=function(f){return f.replace(/^(?:(?:el|los|las|os|as|il|lo|gli|i|de|het|der|die|das|den|dem) |l')/,"");};

/* =================== A TRIP, AND GREAT CITIES BY THEIR OTHER NAMES =================== */
/* "vuelos baratos de Madrid a Roma", "voli per Parigi", "Flüge Berlin Rom": [both ends, the far end only, two names with nothing but a dash or a
   space between them] in each of the five; the Travel room opens with the trip filled in (src/travel.js, which reads English, French and Kreyòl) */
var TRIPW=[["(?:(?:los|el|un|unos) )?(?:vuelos?|(?:billetes?|pasajes?|boletos?) (?:de (?:avion|tren)|aereos?)|tren(?:es)?)(?: (?:baratos?|economicos?|directos?))*","(?:de|desde|del)","(?:a|al|hacia|hasta|para)"],
    ["(?:(?:os|o|um|uns) )?(?:voos?|passage(?:m|ns)(?: aereas?| de (?:aviao|trem|comboio))?|tre(?:m|ns)|comboios?)(?: (?:baratos?|baratas?|diret[oa]s?))*","(?:de|do|da|saindo de)","(?:para|pra|ao|ate|a)"],
    ["(?:(?:i|il|un|dei) )?(?:vol[oi]|bigliett[oi] (?:aere[oi]|(?:del|di|per il) treno)|tren[oi])(?: (?:economic[oi]|dirett[oi]|low cost))*","(?:da|dal|dalla)","(?:fino a|per|ad|a)"],
    ["(?:(?:goedkope|goedkoopste|directe|rechtstreekse) )*(?:vlucht(?:en)?|vliegtickets?|trein(?:en|tickets?|kaartjes?)?)","(?:van|vanaf|vanuit)","naar"],
    ["(?:(?:billige|billigste|gunstige|gunstigste|direkte) )*(?:fluge?|direktfluge?|flugtickets?|zuge?|zugtickets?|zugfahrkarten?|bahntickets?|bahnfahrkarten?|bahn)","(?:von|ab)","nach"]].map(function(w){
      return [re(w[0]+" "+w[1]+" (.+?) "+w[2]+" (.+)"),re(w[0]+" "+w[2]+" (.+)"),re(w[0]+" (?:(\\S.*?)\\s*[-–>→]+\\s*(\\S.*)|(\\S+) (\\S+))")];});
/* {from, to}, as it was typed, or null */
A5.trip=function(q){var s=A5.bare(q),f=fold(s),m,i;if(f.length!==s.length)s=f;
  for(i=0;i<TRIPW.length;i++){if((m=TRIPW[i][0].exec(f)))return {from:typed(f,s,m[1]),to:typed(f,s,m[2],true)};if((m=TRIPW[i][1].exec(f)))return {from:null,to:typed(f,s,m[1],true)};
    if((m=TRIPW[i][2].exec(f)))return {from:typed(f,s,m[1]||m[3]),to:typed(f,s,m[2]||m[4],true)};}
  return null;};
/* the name the list of airports keeps: the names other languages give it (folded, as src/travel.js folds what is typed) */
A5.CITY="london:londres|londra|londen|lonn;paris:parigi|parijs|pari;rome:roma|rom|wom;milan:milano|mailand|milaan|milao;venice:venecia|veneza|venezia|venetie|venedig|venise;firenze:florencia|florenca|florenz;naples:napoles|napoli|napels|neapel;turin:torino|turim|turijn;genoa:genova|genua|genes;bologna:bolonia|bolonha|bologne;palermo:palerme;munich:munique|munchen|monaco di baviera;cologne:colonia|koln|keulen;hamburg:hamburgo|amburgo|hambourg;frankfurt:francfort|francoforte;stuttgart:estugarda|stoccarda;nuremberg:nurnberg|norimberga|neurenberg|nuremberga;hannover:hanover|hanovre;berlin:berlino|berlim|berlijn;dresden:dresde|dresda;leipzig:lipsia;vienna:viena|vienne|wien|wenen;salzburg:salisburgo|salzburgo|salzbourg;zurich:zurigo|zurique;geneva:ginebra|genebra|ginevra|geneve|genf;basel:basilea|basileia|bale|bazel;bern:berna|berne;brussels:bruselas|bruxelas|bruxelles|brussel;antwerp:amberes|antuerpia|anversa|antwerpen|anvers;amsterdam:amesterda|amesterdam;the hague:la haya|haia|l aia|den haag|la haye;luxembourg:luxemburgo|lussemburgo|luxemburg;lisbon:lisboa|lisbona|lissabon|lisbonne;porto:oporto;seville:sevilla|siviglia|sevilha;zaragoza:saragossa|saragozza|saragosse|saragoca;barcelona:barcellona|barcelone;madrid:madri;palma de mallorca:maiorca|mallorca|majorque|palma di maiorca|palma de maiorca;tenerife:teneriffa;edinburgh:edimburgo|edimbourg|edinburg;dublin:dublino|dublim;copenhagen:copenhague|copenaghen|kopenhagen;stockholm:estocolmo|stoccolma;goteborg:gothenburg|gotemburgo;helsinki:helsinque|helsinquia;reykjavik:reikiavik|reiquiavique;warsaw:varsovia|varsavia|warschau|warszawa|varsovie;krakow:cracovia|krakau|cracovie|cracow;prague:praga|praag|prag;budapest:budapeste;bucharest:bucarest|bucareste|boekarest|bukarest;belgrade:belgrado|belgrad;zagreb:zagabria;athens:atenas|atene|athene|athen|athenes;thessaloniki:salonica|tesalonica|salonicco|tessalonica|thessalonique;istanbul:estambul|istambul;moscow:moscu|moscou|mosca|moskou|moskau;st petersburg:san petersburgo|sao petersburgo|san pietroburgo|sint petersburg|sankt petersburg|saint petersburg|saint petersbourg;cairo:el cairo|o cairo|il cairo|kairo|le caire;algiers:argel|algeri|algier|alger;tunis:tunez|tunisi;marrakesh:marrakech|marraquexe;tangier:tanger|tangeri;beirut:beirute|beyrouth;damascus:damasco|damas|damaskus;tehran:teheran|teera;new york:nueva york|nova york|nova iorque|nuova york|nouyok;san francisco:sao francisco;philadelphia:filadelfia;new orleans:nueva orleans|nova orleans|nouvelle orleans|la nouvelle orleans;miami:miyami;mexico city:ciudad de mexico|cidade do mexico|citta del messico|mexico stad|mexiko stadt;havana:la habana|l avana|avana|la havane|havanna|laavann;santo domingo:saint domingue|sendomeng;port au prince:puerto principe|porto principe|porto au prince|potoprens;cap haitien:cabo haitiano|okap;montreal:monreal|monreyal;sao paulo:san pablo;beijing:pekin|pequim|pechino|peking;shanghai:xangai;hong kong:hongkong;tokyo:tokio|toquio;seoul:seul;singapore:singapur|cingapura|singapura|singapour;bangkok:bangcoc|banguecoque;new delhi:nueva delhi|nova deli|nova delhi|nuova delhi|neu delhi;mumbai:bombay|bombaim;kolkata:calcuta|calcutta|kalkutta;cape town:ciudad del cabo|cidade do cabo|citta del capo|kaapstad|kapstadt|le cap;johannesburg:johannesburgo|joanesburgo;addis ababa:adis abeba|addis abeba;jeddah:yeda|gedda|djeddah|dschidda;sydney:sidney;corfu:korfu|corfou;nice:nizza|niza|nica;marseille:marsella|marselha|marsiglia;lyon:lione;strasbourg:estrasburgo|strasburgo|straatsburg|strassburg|stra burg;bordeaux:burdeos;toulouse:tolosa";
var CT=null;
/* the cities whose other name is p (whole), then those whose other name begins with it: [{name, whole}], at most three */
A5.cities=function(p){if(!CT){CT=[];A5.CITY.split(";").forEach(function(g){var x=g.split(":");x[1].split("|").forEach(function(n){CT.push([n,x[0]]);});});}
  var out=[],seen={};function add(n,w){if(!seen[n]){seen[n]=1;out.push({name:n,whole:w});}}
  CT.forEach(function(x){if(x[0]===p)add(x[1],true);});if(p.length>2)CT.forEach(function(x){if(x[0]!==p&&x[0].indexOf(p)===0)add(x[1],false);});return out.slice(0,3);};

/* =================== WHAT TO TRANSLATE, AND INTO WHAT =================== */
A5.LANGN={en:["engels","englische","englischen"],fr:["frans","franzosische","franzosischen"],ht:["criollo haitiano","creole haitiano","kreyol haitiano","haitiano","crioulo haitiano","creolo haitiano","haitiaans creools","haitiaans","haiti-kreolisch","haitianisches kreol","haitianische kreol","haitianisch"],
  es:["espanhol","castelhano","castigliano","spaans","spanische","spanischen"],pt:["portugees","portugiesische","portugiesischen","portugues brasileiro"],it:["italiaans","italienische","italienischen"],de:["duits","deutsche","deutschen"],la:["latijn","lateinisch","lateinische","lateinischen"],
  nl:["dutch","neerlandais","hollandais","olande","neyelande","neerlandes","holandes","olandese","neerlandese","nederlands","hollands","niederlandisch","niederlandische","niederlandischen","hollandisch"]};
/* as src/interpres.js keeps its own: [the pattern (NX: a language's name), where the words stand, the language they are in (0: not said), the language wanted, at most so many words] */
A5.PATS=function(NX){var ES1="(?:por\\s+favor\\s+)?(?:traduce|traducir|traduzca|traduceme|traduccion\\s+de|traduccion)\\s+(?:la\\s+palabra\\s+|la\\s+frase\\s+)?",PT1="(?:por\\s+favor\\s+)?(?:traduzir|traduza|traduz|traducao\\s+de|traducao)\\s+(?:a\\s+palavra\\s+|a\\s+frase\\s+)?",IT1="(?:per\\s+favore\\s+)?(?:traduci|tradurre|traduzione\\s+di|traduzione)\\s+(?:la\\s+parola\\s+|la\\s+frase\\s+)?",
    NL1="(?:vertaal|vertalen|vertaling\\s+van|vertaling)\\s+(?:het\\s+woord\\s+|de\\s+zin\\s+)?",DE1="(?:bitte\\s+)?(?:ubersetze|ubersetz|ubersetzen|ubersetzung\\s+von|ubersetzung)\\s+(?:das\\s+wort\\s+|den\\s+satz\\s+)?";return [
  ["^"+ES1+"(.+?)\\s+(?:del|de|desde\\s+el)\\s+"+NX+"\\s+(?:al|a|en)\\s+"+NX+"$",1,2,3],["^"+ES1+"(.+?)\\s+(?:al|a|en)\\s+"+NX+"$",1,0,2],
  ["^como\\s+(?:se\\s+dice|se\\s+escribe|digo|decir|se\\s+diria)\\s+(.+?)\\s+en\\s+"+NX+"$",1,0,2],["^que\\s+es\\s+(.+?)\\s+en\\s+"+NX+"$",1,0,2],
  ["^"+PT1+"(.+?)\\s+(?:do|de)\\s+"+NX+"\\s+(?:para\\s+o|para|em|ao)\\s+"+NX+"$",1,2,3],["^"+PT1+"(.+?)\\s+(?:para\\s+o|para|em|ao)\\s+"+NX+"$",1,0,2],
  ["^como\\s+(?:se\\s+diz|se\\s+escreve|se\\s+fala|dizer|falar|diz)\\s+(.+?)\\s+em\\s+"+NX+"$",1,0,2],
  ["^"+IT1+"(.+?)\\s+(?:dal\\s+|dall'|da\\s+)"+NX+"\\s+(?:in\\s+|al\\s+|all')"+NX+"$",1,2,3],["^"+IT1+"(.+?)\\s+(?:in\\s+|al\\s+|all')"+NX+"$",1,0,2],
  ["^come\\s+(?:si\\s+dice|si\\s+scrive|dire|dico)\\s+(.+?)\\s+in\\s+"+NX+"$",1,0,2],
  ["^"+NL1+"(.+?)\\s+(?:van|uit)\\s+(?:het\\s+)?"+NX+"\\s+(?:naar|in)\\s+(?:het\\s+)?"+NX+"$",1,2,3],["^"+NL1+"(.+?)\\s+(?:naar|in)\\s+(?:het\\s+)?"+NX+"$",1,0,2],
  ["^hoe\\s+(?:zeg\\s+je|zeg\\s+ik|zegt\\s+men|schrijf\\s+je|schrijf\\s+ik)\\s+(.+?)\\s+in\\s+(?:het\\s+)?"+NX+"$",1,0,2],["^wat\\s+is\\s+(.+?)\\s+in\\s+(?:het\\s+)?"+NX+"$",1,0,2],
  ["^"+DE1+"(.+?)\\s+(?:vom|aus\\s+dem|von)\\s+"+NX+"\\s+(?:ins|auf|nach|in)\\s+"+NX+"$",1,2,3],["^"+DE1+"(.+?)\\s+(?:ins|auf|nach|in)\\s+"+NX+"$",1,0,2],
  ["^(?:wie|was)\\s+(?:sagt\\s+man|sage\\s+ich|schreibt\\s+man|heisst|heißt|ist)\\s+(.+?)\\s+(?:auf|in|im)\\s+"+NX+"$",1,0,2],
  ["^(.+?)\\s+(?:em|para\\s+o)\\s+"+NX+"$",1,0,2,6],["^(.+?)\\s+(?:in|naar)\\s+het\\s+"+NX+"$",1,0,2,6],["^(.+?)\\s+(?:auf|ins)\\s+"+NX+"$",1,0,2,6],["^(.+?)\\s+al\\s+"+NX+"$",1,0,2,6]];};
})();
