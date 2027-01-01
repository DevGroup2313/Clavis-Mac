// Clavis build 224: questions asked in Spanish, Portuguese, Italian, Dutch and German, answered as in English, French and Kreyòl, and the older
// three languages answered as before. Each question is read by the parts themselves (src/answers.js, facts.js, weather.js, interpres.js),
// with no network: what is checked is which question was understood, and the sums, dates and measures worked out on the device.
//     node tests/t_ask224.js http://127.0.0.1:8151/clavis.html [language]      one language alone, or all eight
//     SHOW=1 node tests/t_ask224.js URL es                                     every answer printed
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8151/clavis.html', only = process.argv[3] || '';
/* [the question, what is understood]: a string is the whole of it, a regular expression a part of it */
const Q = {
  es: [
    ['100 dólares en euros', 'money USD>EUR 100'], ['50 euros a pesos mexicanos', 'money EUR>MXN 50'], ['¿cuántos euros son 100 dólares?', 'money USD>EUR 100'], ['cuánto son 20 libras en euros', 'money GBP>EUR 20'], ['tipo de cambio dólar euro', 'money USD>EUR 1'], ['1.000,50 euros en dólares', 'money EUR>USD 1000.5'], ['100 dólares canadienses en euros', 'money CAD>EUR 100'],
    ['¿Qué hora es en Tokio?', 'clock Tokio'], ['hora en México', 'clock México'], ['diferencia horaria entre París y Tokio', 'diff París|Tokio'],
    ['amanecer en Madrid', /^sun .*Madrid/], ['¿a qué hora se pone el sol en Madrid mañana?', /^sun .*Madrid/], ['puesta de sol en Sevilla', /^sun .*Sevilla/], ['fase de la luna', 'moon'], ['próxima luna llena', /^moon/], ['cuándo es la próxima luna nueva', /^moon/],
    ['festivos en España', /^holidays ES/], ['feriados en México 2027', /^holidays MX 2027/], ['próximo festivo en España', /^holidays ES .*next/],
    ['cara o cruz', 'coin'], ['lanzar una moneda', 'coin'], ['tirar 2 dados', /^dice 2 6/], ['lanzar un dado', /^dice 1 6/], ['número aleatorio entre 1 y 10', 'random 1 10'],
    ['temporizador de 5 minutos', 'timer 300'], ['cronómetro', 'stopwatch'], ['selector de color', /^colour/], ['calculadora', /^calcpad/], ['gráfica sen(x)', /^graph/], ['y = x^2 - 3', /^graph/],
    ['¿Qué tiempo hace en Madrid?', 'weather Madrid'], ['el tiempo en Buenos Aires', 'weather Buenos Aires'], ['¿qué tiempo hará mañana en Bilbao?', 'weather Bilbao'], ['pronóstico del tiempo para mañana en Cusco', 'weather Cusco'], ['temperatura en Lima', 'weather Lima'], ['tiempo', 'weather '],
    ['20 km en millas', /^unit .*12[.,]4/], ['cuántas libras son 5 kilos', /^unit .*11[.,]02/], ['30 grados celsius en fahrenheit', /^unit .*86/], ['5 pies en metros', /^unit .*1[.,]52/], ['2 tazas en ml', /^unit/],
    ['cuánto es 12 * 8', /^calc .*96/], ['3,5 + 2', /^calc .*5[.,]5/], ['1.250,5 + 2,5', /^calc .*value:1.?253/], ['sen(90)', /^calc .*value:0,8939/],
    ['¿qué día es hoy?', /^date/], ['cuántos días faltan para Navidad', /^date/], ['¿cuántos días faltan para el 3 de mayo?', /^date/],
    ['definición de casa', /^define casa/], ['qué significa efímero', /^define ef[ií]mero/], ['traducir casa al francés', /^translate .*casa.*fr/], ['cómo se dice casa en inglés', /^translate .*casa.*en/], ['gato en inglés', /^translate .*gato.*en/],
    ['cómo llegar de Madrid a Toledo', /^dir Madrid\|Toledo/], ['ruta de Barcelona a Valencia', /^dir Barcelona\|Valencia/],
    ['casa en venta', null], ['recetas de tortilla', null], ['libros de historia', null], ['tiempo libre', null], ['el sol de mayo', null]],
  pt: [
    ['100 dólares em reais', 'money USD>BRL 100'], ['50 euros para dólares', 'money EUR>USD 50'], ['quantos reais são 100 dólares', 'money USD>BRL 100'], ['quanto é 20 libras em euros', 'money GBP>EUR 20'], ['cotação do dólar', 'money USD>BRL 1'], ['cotação do euro hoje', 'money EUR>BRL 1'], ['1.000,50 euros em dólares', 'money EUR>USD 1000.5'],
    ['que horas são em Tóquio?', 'clock Tóquio'], ['hora em Lisboa', 'clock Lisboa'], ['diferença de fuso horário entre Paris e Tóquio', 'diff Paris|Tóquio'],
    ['nascer do sol em Lisboa', /^sun .*Lisboa/], ['pôr do sol no Rio de Janeiro', /^sun .*Rio de Janeiro/], ['fase da lua', 'moon'], ['próxima lua cheia', /^moon/],
    ['feriados no Brasil', /^holidays BR/], ['feriados em Portugal 2027', /^holidays PT 2027/], ['próximo feriado no Brasil', /^holidays BR .*next/],
    ['cara ou coroa', 'coin'], ['jogar uma moeda', 'coin'], ['jogar 2 dados', /^dice 2 6/], ['número aleatório entre 1 e 10', 'random 1 10'],
    ['temporizador de 5 minutos', 'timer 300'], ['cronômetro', 'stopwatch'], ['seletor de cor', /^colour/], ['calculadora', /^calcpad/],
    ['previsão do tempo em Recife', 'weather Recife'], ['como está o tempo em São Paulo', 'weather São Paulo'], ['previsão do tempo para amanhã em Curitiba', /^weather Curitiba/], ['tempo', 'weather '],
    ['20 km em milhas', /^unit .*12[.,]4/], ['quantas libras são 5 quilos', /^unit .*11[.,]02/], ['30 graus celsius em fahrenheit', /^unit .*86/],
    ['quanto é 12 * 8', /^calc .*96/], ['3,5 + 2', /^calc .*5[.,]5/], ['raiz(144)', /^calc .*value:12,/],
    ['que dia é hoje?', /^date/], ['quantos dias faltam para o Natal', /^date/], ['quantos dias faltam para 3 de maio', /^date/],
    ['definição de casa', /^define casa/], ['o que significa efêmero', /^define ef[eê]mero/], ['traduzir casa para o francês', /^translate .*casa.*fr/], ['como se diz casa em inglês', /^translate .*casa.*en/],
    ['como chegar de São Paulo a Santos', /^dir São Paulo\|Santos/],
    ['casa à venda', null], ['receitas de bolo', null], ['livros de história', null], ['tempo livre', null]],
  it: [
    ['100 dollari in euro', 'money USD>EUR 100'], ['quanti euro sono 100 dollari', 'money USD>EUR 100'], ['quanto sono 20 sterline in euro', 'money GBP>EUR 20'], ['cambio euro dollaro', 'money EUR>USD 1'], ['1.000,50 euro in dollari', 'money EUR>USD 1000.5'],
    ['che ora è a Tokyo?', 'clock Tokyo'], ['ora a New York', 'clock New York'], ['differenza di fuso orario tra Parigi e Tokyo', 'diff Parigi|Tokyo'],
    ['alba a Roma', /^sun .*Roma/], ['a che ora tramonta il sole a Napoli', /^sun .*Napoli/], ['tramonto a Venezia domani', /^sun .*Venezia/], ['fase lunare', 'moon'], ['prossima luna piena', /^moon/],
    ['festività in Italia', /^holidays IT/], ['giorni festivi in Francia 2027', /^holidays FR 2027/], ['prossima festività in Italia', /^holidays IT .*next/],
    ['testa o croce', 'coin'], ['lancia una moneta', 'coin'], ['lancia 2 dadi', /^dice 2 6/], ['numero casuale tra 1 e 10', 'random 1 10'],
    ['timer di 5 minuti', 'timer 300'], ['cronometro', 'stopwatch'], ['selettore colore', /^colour/], ['calcolatrice', /^calcpad/],
    ['che tempo fa a Milano', 'weather Milano'], ['previsioni meteo Torino', 'weather Torino'], ['che tempo farà domani a Genova?', 'weather Genova'], ['meteo', 'weather '],
    ['20 km in miglia', /^unit .*12[.,]4/], ['quante libbre sono 5 chili', /^unit .*11[.,]02/], ['30 gradi celsius in fahrenheit', /^unit .*86/],
    ['quanto fa 12 * 8', /^calc .*96/], ['3,5 + 2', /^calc .*5[.,]5/], ['radice(144)', /^calc .*value:12,/],
    ['che giorno è oggi?', /^date/], ['quanti giorni mancano a Natale', /^date/], ['quanti giorni mancano al 3 maggio', /^date/], ['quanti giorni mancano a maggio', null],
    ['definizione di casa', /^define casa/], ['cosa significa effimero', /^define effimero/], ['traduci casa in francese', /^translate .*casa.*fr/], ['come si dice casa in inglese', /^translate .*casa.*en/],
    ['come arrivare da Roma a Firenze', /^dir Roma\|Firenze/],
    ['casa in vendita', null], ['ricette di torte', null], ['libri di storia', null], ['tempo libero', null]],
  nl: [
    ['100 dollar in euro', 'money USD>EUR 100'], ['hoeveel euro is 100 dollar', 'money USD>EUR 100'], ['20 pond naar euro', 'money GBP>EUR 20'], ['wisselkoers dollar euro', 'money USD>EUR 1'], ['1.000,50 euro in dollar', 'money EUR>USD 1000.5'],
    ['hoe laat is het in Tokio?', 'clock Tokio'], ['tijd in New York', 'clock New York'], ['tijdsverschil tussen Parijs en Tokio', 'diff Parijs|Tokio'],
    ['zonsopgang in Amsterdam', /^sun .*Amsterdam/], ['hoe laat gaat de zon onder in Utrecht', /^sun .*Utrecht/], ['zonsondergang Den Haag', /^sun|null/], ['maanstand', 'moon'], ['volgende volle maan', /^moon/],
    ['feestdagen in Nederland', /^holidays NL/], ['feestdagen in België 2027', /^holidays BE 2027/], ['volgende feestdag in Nederland', /^holidays NL .*next/],
    ['kop of munt', 'coin'], ['gooi een munt op', 'coin'], ['gooi 2 dobbelstenen', /^dice 2 6/], ['willekeurig getal tussen 1 en 10', 'random 1 10'],
    ['timer 5 minuten', 'timer 300'], ['stopwatch', 'stopwatch'], ['kleurkiezer', /^colour/], ['rekenmachine', /^calcpad/],
    ['weer in Rotterdam', 'weather Rotterdam'], ['wat voor weer is het in Groningen', 'weather Groningen'], ['weersverwachting Breda', 'weather Breda'], ['dollarkoers', 'money USD>EUR 1'], ['weer', 'weather '],
    ['20 km in mijl', /^unit .*12[.,]4/], ['hoeveel pond is 5 kilo', /^unit/], ['30 graden celsius in fahrenheit', /^unit .*86/],
    ['hoeveel is 12 * 8', /^calc .*96/], ['3,5 + 2', /^calc .*5[.,]5/], ['wortel(144)', /^calc .*value:12,/],
    ['welke dag is het vandaag?', /^date/], ['hoeveel dagen tot kerst', /^date/], ['hoeveel dagen tot 3 mei', /^date/],
    ['definitie van huis', /^define huis/], ['wat betekent vluchtig', /^define vluchtig/], ['vertaal huis naar het Frans', /^translate .*huis.*fr/], ['hoe zeg je huis in het Engels', /^translate .*huis.*en/],
    ['route van Amsterdam naar Utrecht', /^dir Amsterdam\|Utrecht/],
    ['huis te koop', null], ['recepten voor taart', null], ['boeken over geschiedenis', null], ['vrije tijd', null]],
  de: [
    ['100 Dollar in Euro', 'money USD>EUR 100'], ['wie viel Euro sind 100 Dollar', 'money USD>EUR 100'], ['20 Pfund in Euro', 'money GBP>EUR 20'], ['Wechselkurs Dollar Euro', 'money USD>EUR 1'], ['1.000,50 Euro in Dollar', 'money EUR>USD 1000.5'], ['100 Schweizer Franken in Euro', 'money CHF>EUR 100'],
    ['Wie spät ist es in Tokio?', 'clock Tokio'], ['Uhrzeit in New York', 'clock New York'], ['Zeitunterschied zwischen Paris und Tokio', 'diff Paris|Tokio'],
    ['Sonnenaufgang in Berlin', /^sun .*Berlin/], ['wann geht die Sonne in München unter', /^sun .*München/], ['Sonnenuntergang morgen in Hamburg', /^sun .*Hamburg/], ['Mondphase', 'moon'], ['nächster Vollmond', /^moon/], ['wann ist der nächste Neumond', /^moon/],
    ['Feiertage in Deutschland', /^holidays DE/], ['Feiertage in Österreich 2027', /^holidays AT 2027/], ['nächster Feiertag in Deutschland', /^holidays DE .*next/],
    ['Kopf oder Zahl', 'coin'], ['Münze werfen', 'coin'], ['2 Würfel werfen', /^dice 2 6/], ['würfeln', /^dice 1 6/], ['Zufallszahl zwischen 1 und 10', 'random 1 10'],
    ['Timer 5 Minuten', 'timer 300'], ['Stoppuhr', 'stopwatch'], ['Farbwähler', /^colour/], ['Taschenrechner', /^calcpad/],
    ['Wetter in Köln', 'weather Köln'], ['wie ist das Wetter in Wien', 'weather Wien'], ['wie wird das Wetter morgen in Dresden?', 'weather Dresden'], ['Dollarkurs', 'money USD>EUR 1'], ['Kurs des Dollars heute', 'money USD>EUR 1'], ['Yogakurs', null], ['Wetter', 'weather '],
    ['20 km in Meilen', /^unit .*12[.,]4/], ['wie viele Pfund sind 5 Kilo', /^unit/], ['30 Grad Celsius in Fahrenheit', /^unit .*86/],
    ['was ist 12 * 8', /^calc .*96/], ['3,5 + 2', /^calc .*5[.,]5/], ['Wurzel(144)', /^calc .*value:12,/],
    ['welcher Tag ist heute?', /^date/], ['wie viele Tage bis Weihnachten', /^date/], ['wie viele Tage bis zum 3. Mai', /^date/],
    ['Definition von Haus', /^define Haus/], ['was bedeutet vergänglich', /^define verg[aä]nglich/], ['übersetze Haus ins Französische', /^translate .*Haus.*fr/], ['was heißt Haus auf Englisch', /^translate .*Haus.*en/],
    ['Route von Berlin nach Hamburg', /^dir Berlin\|Hamburg/],
    ['Haus zu verkaufen', null], ['Rezepte für Kuchen', null], ['Bücher über Geschichte', null], ['freie Zeit', null]],
  en: [
    ['100 dollars in euros', 'money USD>EUR 100'], ['$20 to HTG', 'money USD>HTG 20'], ['exchange rate dollar gourde', 'money USD>HTG 1'], ['100 Canadian dollars in euros', 'money CAD>EUR 100'],
    ['time in Tokyo', 'clock Tokyo'], ['time difference between Paris and Port-au-Prince', 'diff Paris|Port-au-Prince'], ['sunrise in Oxford', /^sun .*Oxford/], ['moon phase', 'moon'], ['next full moon', /^moon/], ['holidays in Haiti', /^holidays HT/],
    ['flip a coin', 'coin'], ['roll 2 dice', /^dice 2 6/], ['random number between 1 and 10', 'random 1 10'], ['timer 5 minutes', 'timer 300'], ['stopwatch', 'stopwatch'], ['color picker', /^colour/],
    ['weather in Oxford', 'weather Oxford'], ['20 km in miles', /^unit .*12[.,]4/], ['30 celsius in fahrenheit', /^unit .*86/], ['12 * 8', /^calc .*96/], ['sin(90)', /^calc .*value:0\.8939/],
    ['what is the date', /^date/], ['how many days until Christmas', /^date/], ['define ephemeral', /^define ephemeral/], ['translate house into French', /^translate .*house.*fr/], ['directions from London to Oxford', /^dir London\|Oxford/],
    ['spanish for beginners', null], ['pound to kg', /^unit|^null/], ['holiday inn', null], ['sunset boulevard', null], ['draw a cat', null], ['lantern', null],
    ['tempo', null], ['alba', null], ['data', null], ['weer', null], ['die hard', null], ['art in Rome', null], ['a tale of two cities', null], ['del rey', null], ['tempo markings', null]],
  fr: [
    ['100 dollars en euros', 'money USD>EUR 100'], ['50 euros en gourdes', 'money EUR>HTG 50'], ['taux de change euro dollar', 'money EUR>USD 1'], ['quelle heure est-il à Montréal', 'clock Montréal'], ['décalage horaire entre Paris et Tokyo', 'diff Paris|Tokyo'],
    ['coucher du soleil à Paris', /^sun .*Paris/], ['pleine lune', /^moon/], ['jours fériés en Haïti', /^holidays HT/], ['pile ou face', 'coin'], ['lancer un dé', /^dice 1 6/], ['minuteur 10 min', 'timer 600'], ['chronomètre', 'stopwatch'],
    ['météo à Lyon', 'weather Lyon'], ['20 km en miles', /^unit .*12[.,]4/], ['5 kilomètres en miles', /^unit .*3[.,]1/], ['combien font 12 * 8', /^calc .*96/], ['quel jour sommes-nous', /^date/], ['définition de éphémère', /^define/], ['maison en anglais', /^translate .*maison.*en/],
    ['maison à vendre', null], ['livres en anglais', /null|translate/], ['la date de naissance de Toussaint Louverture', null], ['temps libre', null]],
  ht: [
    ['100 dola an goud', 'money USD>HTG 100'], ['ki lè li ye Pòtoprens', 'clock Pòtoprens'], ['solèy leve nan Pòtoprens', /^sun .*Pòtoprens/], ['faz lalin', 'moon'], ['jou ferye an Ayiti', /^holidays HT/], ['nimewo o aza ant 5 ak 9', 'random 5 9'],
    ['tan nan Okap', /^weather|^null/], ['kay an angle', /^translate .*kay.*en/], ['kijan yo di kay an angle', /^translate .*kay.*en/], ['kounye a', null], ['liv istwa', null]] };
/* trips, as Travel reads them: [the words, the airport it leaves from ('' where none is said), the airport it goes to] */
const TRIPS = {
  es: [['vuelos de Madrid a Roma', 'MAD', 'FCO'], ['vuelos baratos a Londres', '', 'LHR'], ['billetes de avión de Sevilla a París', 'SVQ', 'CDG'], ['tren de Madrid a Barcelona', 'MAD', 'BCN'], ['vuelos Madrid Roma', 'MAD', 'FCO'], ['vuelos Madrid - Nueva York', 'MAD', 'JFK']],
  pt: [['voos de Lisboa para Paris', 'LIS', 'CDG'], ['voos baratos para Roma', '', 'FCO'], ['passagens aéreas de São Paulo para Nova York', 'GRU', 'JFK'], ['trem de Milão para Roma', 'MXP', 'FCO'], ['voos Lisboa Londres', 'LIS', 'LHR']],
  it: [['voli da Roma a Parigi', 'FCO', 'CDG'], ['voli per Londra', '', 'LHR'], ['biglietti aerei da Milano a New York', 'MXP', 'JFK'], ['treno da Torino a Milano', 'TRN', 'MXP'], ['voli Roma Parigi', 'FCO', 'CDG']],
  nl: [['vluchten van Amsterdam naar Parijs', 'AMS', 'CDG'], ['goedkope vluchten naar Rome', '', 'FCO'], ['trein van Brussel naar Parijs', 'BRU', 'CDG'], ['vliegtickets Amsterdam Londen', 'AMS', 'LHR']],
  de: [['Flüge von Berlin nach Rom', 'BER', 'FCO'], ['günstige Flüge nach London', '', 'LHR'], ['Zug von München nach Wien', 'MUC', 'VIE'], ['Flug Berlin Rom', 'BER', 'FCO'], ['Bahntickets von Köln nach Paris', 'CGN', 'CDG'], ['Zug von Straßburg nach Paris', 'SXB', 'CDG']],
  en: [['flights from London to Rome', 'LHR', 'FCO'], ['cheap flights to Paris', '', 'CDG'], ['flights London Rome', 'LHR', 'FCO']],
  fr: [['vols de Paris à Rome', 'CDG', 'FCO'], ['vol pour Londres', '', 'LHR']], ht: [['vòl soti Pòtoprens rive Miami', 'PAP', 'MIA']] };
(async () => {
  const b = await chromium.launch(); let bad = 0, good = 0;
  for (const lang of Object.keys(Q).filter(l => !only || l === only)) {
    const ctx = await b.newContext({ viewport: { width: 1000, height: 700 }, timezoneId: 'America/Port-au-Prince' });
    await ctx.route(/.*/, r => /^(http:\/\/127\.0\.0\.1|http:\/\/localhost|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort());
    await ctx.addInitScript(l => { try { localStorage.setItem('clavis_settings', JSON.stringify({ door: false, lang: l, motion: 'still' })); localStorage.setItem('clavis_bar126', '1'); } catch (e) {} }, lang);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'nosw'); await p.waitForFunction(() => window.__cvReady === true, null, { timeout: 40000 });
    const got = await p.evaluate(qs => qs.map(q => { try {
      const A = LV.answers, txt = o => JSON.stringify(o).replace(/"/g, '');
      const w = LV.weather.intent(q); if (w) return 'weather ' + (w.place || '');
      let r = A.convert(q); if (r) return 'unit ' + txt(r); r = A.dates(q); if (r) return 'date ' + txt(r); r = A.calc(q); if (r) return 'calc ' + txt(r);
      r = LV.facts.ask(q); if (r) { const t = r.type;
        return t === 'money' ? 'money ' + r.from + '>' + r.to + ' ' + r.amount : t === 'clock' ? 'clock ' + r.place : t === 'diff' || t === 'dir' ? t + ' ' + r.a + '|' + r.b : t === 'sun' ? 'sun ' + r.ev + ' ' + (r.day || '') + ' ' + (r.place || '')
          : t === 'holidays' ? 'holidays ' + r.cc + ' ' + (r.year || '') + (r.next ? ' next' : '') : t === 'dice' ? 'dice ' + r.n + ' ' + r.faces : t === 'random' ? 'random ' + r.a + ' ' + r.b : t === 'timer' ? 'timer ' + r.sec : t === 'moon' ? ('moon ' + (r.next || '')).trim() : t === 'coin' || t === 'stopwatch' ? t : t + ' ' + txt(r); }
      r = LV.interpres.ask(q); if (r) return 'translate ' + txt(r);
      const d = LV.ask5.DEFINE.exec(q.replace(/^[¿¡\s]+/, '').replace(/[?!\s]+$/, '')); if (d) return 'define ' + (d[1] || d[2] || q.replace(/^[¿¡\s]+/, '').replace(/[?!\s]+$/, '').slice(d[0].length));
      const e = /^(?:define|definition of|meaning of|définir|définition de|sens de)\s+(.+)$/i.exec(q); return e ? 'define ' + e[1] : null;
    } catch (e) { return 'ERROR ' + e; } }), Q[lang].map(x => x[0]));
    const wrong = [];
    Q[lang].forEach(([q, want], i) => { const g = got[i], s = g == null ? 'null' : g.trim(), ok = want === null ? g === null : typeof want === 'string' ? s === want.trim() : want.test(s);
      if (ok) good++; else { bad++; wrong.push('      ' + q + '\n          understood: ' + String(g).slice(0, 220) + '\n          wanted:     ' + want); }
      if (process.env.SHOW) console.log('    ' + q + '  =>  ' + String(g).slice(0, 260)); });
    const trips = await p.evaluate(async T => { const V = LV.travel; await V.airports(); return T.map(([q]) => { const x = V.tripIntent(q); if (!x) return null; const at = n => n ? ((V.find(n, 1)[0] || {}).iata || '?') : ''; return at(x.from) + ' > ' + at(x.to); }); }, TRIPS[lang]);
    TRIPS[lang].forEach(([q, a, z], i) => { const want = a + ' > ' + z; if (trips[i] === want) good++; else { bad++; console.log('  FAIL ' + lang + ': the trip "' + q + '" was read as ' + trips[i] + ', wanted ' + want); } if (process.env.SHOW) console.log('    ' + q + '  =>  ' + trips[i]); });
    console.log((wrong.length ? '  FAIL ' : '  ok  ') + lang + ': ' + (Q[lang].length - wrong.length) + ' of ' + Q[lang].length + ' questions understood as meant'); wrong.forEach(w => console.log(w));
    if (errs.length) { bad++; console.log('  FAIL ' + lang + ': errors on the page: ' + errs.slice(0, 3).join(' | ')); }
    await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' wrong, ' + good + ' right' : 'all ' + good + ' right'); process.exit(bad ? 1 : 0);
})();
