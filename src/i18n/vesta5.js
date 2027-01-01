/* CLAVIS · VESTA READS A TASK, AND A MESSAGE, IN SPANISH, PORTUGUESE, ITALIAN, DUTCH AND GERMAN (build 224).
   The support module (shared/support_core.html) breaks a task into small steps by its doing word and what it is done to, in English and
   French; src/vesta.js does so in Kreyòl. This part holds the doing words of the five other languages, with no AI, on this device. In Spanish,
   Portuguese and Italian the doing word comes first ("llamar al banco"), as in English; in Dutch and German it comes last ("die Bank anrufen"),
   so the thing the task is about is what stands before it. The steps themselves are the module's own lines, in the five languages from
   src/i18n/five.json. Every pattern reads folded words: small letters with no accents (src/i18n/ask5.js, fold), one letter for one letter, so
   the thing is always cut from the words as they were typed.
   LV.vesta5.steps(title) gives the steps, or null when no doing word of the language is found: the module then reads the task itself. */
(function(){
"use strict";
var LV=window.LV,V5=LV.vesta5={},fold=LV.ask5.fold;
function one(s){return String(s||"").replace(/\s+/g," ").trim();}
function cap(t){t=String(t||"").trim();return t.charAt(0).toUpperCase()+t.slice(1);}

/* for each language:
   start   what may stand before the task itself ("tengo que", "ich muss"), taken off
   sep     the words that join two tasks
   first   "first", at the start of a part
   when    what only says when, at the end of a task (and, in Dutch and German, at its start: `lead`)
   about   for a message, what it is about
   you     the person's own words turned to the one who reads the steps ("mi" -> "tu")
   prep    what stands between the doing word and its thing, and what becomes of it ("al banco" -> "el banco")
   dv      doing words that say nothing about the kind ("terminar", "fertig machen")
   verbs   other doing words, so a new part is known by them
   k       each kind: [f: doing words that come first, l: that come last, w: the words it may be about] */
var L5={
 es:{start:/^(?:(?:yo )?(?:tengo|tenemos|habria|hay) que |(?:yo )?(?:debo|debemos|deberia|deberiamos|necesito|necesitamos|quiero|queremos|quisiera|me gustaria|toca|falta) |(?:voy|vamos) a (?=[a-z]+r(?:me|se|lo|la|los|las|le|les)?\b)|no (?:olvidar|olvides|olvidarme de|olvidarse de|te olvides de) |(?:recordar|recuerda|acordarme de|acordarse de|acuerdate de) |(?:tratar|intentar) (?:de )?|(?:tarea|pendiente|por hacer): ?)/,
  sep:/\s*(?:;|,\s*(?:(?:y|e|luego|despues) )?|\s(?:y luego|y despues|y|e|luego|despues)\s)\s*/g,first:/^(?:primero|antes que nada)\s+/,
  when:/\s+(?:(?:antes|despues) del? .*|(?:hasta|cuando|mientras|porque|en cuanto|para que) .*|(?:manana )?por la (?:manana|tarde|noche)|hoy|manana|esta (?:noche|tarde|manana|semana)|ahora(?: mismo)?|pronto|cuanto antes|(?:este|el) (?:proximo )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|a las? \d.*)$/,
  about:/\s+(?:sobre|acerca de|para|por)\s+.*$/,you:{mi:"tu",mis:"tus",mio:"tuyo",mia:"tuya",mios:"tuyos",mias:"tuyas",conmigo:"contigo"},
  prep:[[/^al /,"el "],[/^del /,"el "],[/^(?:a|de|con|para|sobre|en|por) (?!punto)/,""]],
  dv:/^(?:hacer|terminar(?: de)?|acabar(?: de)?|empezar(?: a| con)?|comenzar(?: a| con)?|trabajar en|seguir con|ocuparme de|encargarme de|avanzar(?: con| en)?)\s+/,
  verbs:"abrir|ajustar|anotar|apagar|arreglar|ayudar|bajar|buscar|cambiar|cargar|cerrar|colgar|comprobar|contar|coser|cortar|crear|cuidar|dar|decidir|decir|dejar|descansar|descargar|devolver|dibujar|dormir|elegir|empezar|encender|ensayar|entregar|grabar|guardar|hablar|hacer|imprimir|instalar|ir|llenar|llevar|medir|meter|montar|mirar|mover|pasar|pensar|pintar|poner|probar|publicar|quedar|quitar|regar|reparar|revisar|sacar|salir|subir|tender|terminar|tirar|tomar|trabajar|traer|ver|visitar|volver",
  k:{search:["buscar|busca|investigar|investiga|consultar|consulta|encontrar (?=(?:\\S+ )?(?:fuentes?|articulos?|referencias?|libros?|datos|pruebas)\\b)|hacer (?:una )?(?:busqueda|investigacion)(?: (?:de|sobre))?","","fuentes|bibliografia|estadisticas|literatura"],
   cite:["citar|referenciar|hacer (?=(?:la |una )?bibliografia\\b)|anadir (?=(?:las )?(?:referencias|citas|fuentes)\\b)|dar formato a (?=(?:las )?(?:citas|referencias)\\b)","","bibliografia|notas al pie|referencias"],
   translate:["traducir|traduce|traduzca","",""],
   reach:["llamar|llama|telefonear|telefonea|(?:escribir|escribe|enviar|envia|mandar|manda)(?:le)? (?:un |una |el |la )?(?:correo|mensaje|e-?mail|mail|carta|whatsapp|sms)|(?:escribir|escribe)(?:le)? (?=al? )|responder(?:le)?|responde|contestar(?:le)?|contesta|contactar|contacta|preguntar(?:le)?|pregunta|avisar|avisa|invitar|invita|agradecer(?:le)?|dar las gracias|pedir(?:le)? (?=al? )|decir(?:le)? (?=al? )|hablar con|habla con","",""],
   study:["estudiar|estudia|repasar|repasa|aprender|aprende|practicar|practica|preparar(?:me para)? (?=(?:(?:el|la|un|una|mi) )?(?:examen|entrevista|oposicion|prueba|test)\\b)","","examen|examenes|test|parcial|oposicion|oposiciones"],
   read:["leer|lee|releer|hojear|hojea","",""],
   code:["programar (?!(?:(?:la|una|el|un) )?(?:cita|reunion|visita))|codificar|depurar|desplegar|(?:arreglar|corregir) (?=(?:(?:el|un|los) )?(?:bug|bugs|codigo|error|errores|fallo)\\b)","","codigo|bug|app|aplicacion|funcion|script|css|html|boton|pantalla|repo|github|web|servidor|base de datos|api|modulo|componente|icono"],
   write:["escribir|escribe|redactar|redacta|corregir|corrige|revisar|revisa|reescribir|editar|edita|pasar a limpio","","ensayo|informe|capitulo|tesis|tesina|propuesta|articulo|resumen|carta|borrador|cv|curriculum|introduccion|conclusion|memoria|tfg|tfm"],
   clean:["limpiar|limpia|ordenar|ordena|recoger (?=(?:(?:la|el|mi) )?(?:casa|cuarto|habitacion|cocina|mesa|escritorio|sala|salon)\\b)|lavar|lava|barrer|barre|fregar|friega|aspirar|aspira|planchar|plancha|doblar|dobla|vaciar|vacia|quitar el polvo|sacar (?=la basura)|hacer (?=la (?:colada|limpieza|cama)\\b)","","platos|vajilla|colada|ropa sucia|lavadora"],
   cook:["cocinar|cocina (?!\\S*$)|hornear|guisar|(?:preparar|hacer) (?=(?:(?:la|el|un|una) )?(?:cena|comida|almuerzo|desayuno|sopa|tarta|pastel|bizcocho|merienda|pan)\\b)","","cena|almuerzo|desayuno|receta|comida|tarta|pastel|bizcocho"],
   buy:["comprar|compra (?=\\S)|encargar|encarga|pedir (?!(?:(?:una|la) )?(?:cita|hora)\\b)|hacer (?=la compra\\b)|ir de compras|ir a por|recoger|recoge|conseguir|traer","","compras|la compra|supermercado"],
   forms:["pagar|paga|rellenar|rellena|solicitar|solicita|renovar|renueva|inscribir(?:me|se)?(?: en)?|registrar(?:me|se)?(?: en)?|reservar|reserva|pedir (?=(?:(?:una|la) )?(?:cita|hora)\\b)|presentar|entregar|entrega|firmar|firma|tramitar|darme de alta en|domiciliar|cancelar|anular","","factura|facturas|impuesto|impuestos|formulario|solicitud|cita|seguro|pasaporte|visado|visa|alquiler|tramite"],
   event:["planear|planea|planificar|planifica|organizar|organiza|preparar (?=(?:(?:la|el|un|una|mi) )?(?:fiesta|viaje|boda|reunion|visita|cumpleanos|celebracion|conferencia)\\b)","","fiesta|cumpleanos|viaje|vacaciones|boda|reunion|visita|celebracion|conferencia"],
   move:["caminar|camina|andar|pasear|correr|corre|hacer (?:ejercicio|deporte|yoga|estiramientos)|estirar(?:me)?|nadar|ir al gimnasio|(?:ir|salir) a (?:correr|nadar|caminar|andar|pasear)|entrenar|bailar|montar en bici","",""],
   pack:["hacer (?=(?:(?:la|las|mi) )?maletas?\\b)|empacar|empaca|empaquetar|preparar(?:me)?|prepara|alistar(?:me)?","",""]}},
 pt:{start:/^(?:(?:eu )?(?:preciso|precisamos) (?:de )?|(?:eu )?(?:tenho|temos) (?:que|de) |(?:eu )?(?:devo|devemos|deveria|quero|queremos|gostaria de|vou|vamos) |nao (?:esquecer|esqueca|posso esquecer) (?:de )?|(?:lembrar|lembrar-me|lembre|lembre-se) (?:de )?|tentar |(?:tarefa|a fazer|pendente): ?)/,
  sep:/\s*(?:;|,\s*(?:(?:e|depois) )?|\s(?:e depois|e entao|e|depois)\s)\s*/g,first:/^(?:primeiro|antes de tudo)\s+/,
  when:/\s+(?:(?:antes|depois) d[eoa]s? .*|(?:ate|quando|enquanto|porque|assim que|para que) .*|(?:amanha )?(?:de|pela) (?:manha|tarde|noite)|hoje(?: a noite)?|amanha|esta (?:noite|tarde|manha|semana)|agora|logo|(?:no|na|neste|nesta) (?:proxim[oa] )?(?:segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:-feira)?|as? \d.*)$/,
  about:/\s+(?:sobre|a respeito d[eoa]s?|por causa d[eoa]s?)\s+.*$/,you:{meu:"seu",minha:"sua",meus:"seus",minhas:"suas",comigo:"com você"},
  prep:[[/^(?:ao|do|no|pelo|pro) /,"o "],[/^(?:da|na|pela|pra) /,"a "],[/^(?:aos|dos|nos|pelos) /,"os "],[/^(?:as|das|nas|pelas) /,"as "],[/^(?:para|com|sobre|de|em) (?=\S)/,""]],
  dv:/^(?:fazer|terminar(?: de)?|acabar(?: de)?|comecar(?: a)?|trabalhar (?:em|no|na)|continuar(?: com)?|cuidar d[eoa]|avancar(?: com| no| na)?|finalizar|concluir)\s+/,
  verbs:"abrir|ajudar|ajustar|anotar|apagar|arrumar|baixar|buscar|carregar|checar|colocar|comecar|comer|consertar|contar|conversar|cortar|criar|cuidar|dar|decidir|deixar|desenhar|desligar|devolver|dizer|dormir|ensaiar|escolher|fazer|fechar|ficar|gravar|guardar|imprimir|instalar|ir|jogar|levar|ligar|medir|mostrar|mudar|olhar|passar|pensar|pintar|por|postar|provar|publicar|regar|salvar|tirar|tomar|trabalhar|trazer|ver|verificar|visitar|voltar",
  k:{search:["pesquisar|pesquise|buscar (?!(?:(?:o|a|os|as) )?(?:encomendas?|pacotes?|remedios?)\\b)|busque|procurar|procure|consultar|(?:encontrar|achar) (?=(?:\\S+ )?(?:fontes?|artigos?|referencias?|livros?|dados|provas)\\b)|fazer (?:uma )?(?:pesquisa|busca)(?: (?:de|sobre))?","","fontes|bibliografia|estatisticas|literatura"],
   cite:["citar|referenciar|fazer (?=(?:a |uma )?bibliografia\\b)|adicionar (?=(?:as )?(?:referencias|citacoes|fontes)\\b)|formatar (?=(?:as )?(?:referencias|citacoes)\\b)","","bibliografia|citacoes|notas de rodape|referencias"],
   translate:["traduzir|traduza|traduz","",""],
   reach:["(?:ligar|ligue|telefonar|telefone) (?=(?:para|pra|pro|ao|aos|a|as)\\b)|(?:escrever|escreva|enviar|envie|mandar|mande) (?:um |uma |o |a )?(?:e-?mail|mensagem|carta|whatsapp|sms|zap)|escrever (?=(?:para|pra|pro|ao|aos) )|responder|responda|contatar|contate|entrar em contato com|perguntar|pergunte|avisar|avise|convidar|convide|agradecer|pedir (?=(?:ao|a|para|pro|pra) )|falar com|fale com","",""],
   study:["estudar|estude|aprender|aprenda|praticar|pratique|revisar (?=(?:(?:a|o|para) )*(?:materia|prova)\\b)|preparar(?:-me|-se)? (?=(?:para )?(?:(?:a|o|uma|um|minha) )?(?:prova|exame|entrevista|teste|concurso)\\b)","","prova|provas|exame|teste|concurso|vestibular"],
   read:["ler|leia|reler|releia|folhear","",""],
   code:["programar|programe|codificar|codar|depurar|debugar|(?:corrigir|arrumar|consertar) (?=(?:(?:o|um|os) )?(?:bug|bugs|codigo|erro|erros)\\b)","","codigo|bug|app|aplicativo|funcao|script|css|html|botao|tela|repo|github|site|servidor|banco de dados|api|modulo|componente|icone"],
   write:["escrever|escreva|redigir|corrigir|corrija|revisar|revise|reescrever|editar|edite|digitar","","ensaio|redacao|relatorio|capitulo|tese|dissertacao|monografia|proposta|artigo|resumo|carta|rascunho|curriculo|cv|introducao|conclusao|tcc"],
   clean:["limpar|limpe|arrumar (?!(?:(?:a|as|minha) )?malas?\\b)|arrume|organizar (?=(?:(?:a|o|meu|minha) )?(?:casa|quarto|cozinha|mesa|sala|armario|gaveta)\\b)|lavar|lave|varrer|varra|aspirar|aspire|passar (?=(?:a )?roupa\\b)|passar pano(?: em| no| na)?|dobrar|dobre|esvaziar|esvazie|tirar (?=(?:o )?(?:po|lixo)\\b)|faxinar|fazer (?=(?:a |uma )?faxina\\b)","","louca|roupa suja|faxina"],
   cook:["cozinhar|cozinhe|assar|asse|(?:preparar|fazer) (?=(?:(?:o|a|um|uma) )?(?:jantar|almoco|cafe|comida|sopa|bolo|pao|refeicao|lanche)\\b)","","jantar|almoco|cafe da manha|refeicao|receita|bolo"],
   buy:["comprar|compre|encomendar|encomende|pedir (?!(?:(?:um|o) )?visto)|fazer (?=(?:(?:as|umas) )?compras\\b)|ir as compras|ir ao (?=(?:super)?mercado\\b)|buscar|pegar|pegue|retirar","","compras|mercado|supermercado"],
   forms:["pagar|pague|preencher|preencha|solicitar|solicite|renovar|renove|inscrever(?:-me|-se)?(?: em| no| na)?|cadastrar(?:-me|-se)?(?: em| no| na)?|registrar(?:-me|-se)?|reservar|reserve|agendar|agende|marcar (?=(?:(?:a|uma|um|o) )?(?:consulta|hora|horario|exame)\\b)|entregar|entregue|enviar (?=(?:(?:o|a|os|as) )?(?:formulario|documentos?|inscricao)\\b)|assinar|assine|declarar|cancelar|dar entrada (?:no|na|em)","","conta|contas|boleto|imposto|impostos|formulario|inscricao|consulta|seguro|passaporte|visto|aluguel|fatura|matricula"],
   event:["planejar|planeje|organizar|organize|preparar (?=(?:(?:a|o|um|uma|minha) )?(?:festa|viagem|casamento|reuniao|visita|aniversario|evento|conferencia)\\b)","","festa|aniversario|viagem|ferias|casamento|reuniao|visita|evento|conferencia"],
   move:["caminhar|caminhe|andar|correr|corra|fazer (?:exercicios?|ginastica|academia|yoga|ioga|alongamentos?|esportes?)|alongar(?:-me|-se)?|nadar|nade|ir (?:a|para a|na) academia|(?:ir|sair para|ir para) (?:correr|nadar|caminhar|andar)|malhar|treinar|passear|pedalar|dancar","",""],
   pack:["(?:fazer|arrumar) (?=(?:(?:a|as|minha) )?malas?\\b)|preparar(?:-me|-se)?|prepare|empacotar|embalar|aprontar(?:-me|-se)?","",""]}},
 it:{start:/^(?:(?:io )?(?:devo|dobbiamo|dovrei|voglio|vogliamo|vorrei) |(?:ho|abbiamo) bisogno di |(?:bisogna|occorre) |non (?:dimenticare|dimenticarmi|dimenticarsi|scordare|scordarmi) (?:di )?|(?:ricordare|ricordarmi|ricordarsi|ricordati) (?:di )?|(?:provare|cercare) (?:a|di) |(?:compito|da fare): ?)/,
  sep:/\s*(?:;|,\s*(?:(?:e|ed|poi) )?|\s(?:e poi|ed|e|poi)\s)\s*/g,first:/^(?:prima|per prima cosa|innanzitutto)\s+/,
  when:/\s+(?:(?:prima|dopo) (?:di|del|della|dell'|che) ?.*|(?:entro|quando|mentre|perche|appena|finche) .*|(?:domani|oggi) (?:mattina|pomeriggio|sera)|oggi|domani|stasera|stamattina|questa (?:sera|settimana|mattina)|adesso|ora|presto|(?:questo |questa )?(?:lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica)|alle \d.*)$/,
  about:/\s+(?:per|riguardo a[a-z]*|circa|su|sul|sulla|sull'|sullo|sui|sulle) ?.*$/,you:{mio:"tuo",mia:"tua",miei:"tuoi",mie:"tue"},
  prep:[[/^(?:al|del|dal|nel|sul) /,"il "],[/^(?:alla|della|dalla|nella|sulla) /,"la "],[/^(?:allo|dello|dallo|nello|sullo) /,"lo "],[/^(?:all'|dell'|dall'|nell'|sull')/,"l'"],[/^(?:ai|dei|dai|nei|sui) /,"i "],[/^(?:agli|degli|dagli|negli|sugli) /,"gli "],[/^(?:alle|delle|dalle|nelle|sulle) /,"le "],[/^(?:a|ad|di|da|con|per|su|in) (?=\S)/,""]],
  dv:/^(?:fare|finire(?: di)?|terminare(?: di)?|cominciare(?: a)?|iniziare(?: a)?|lavorare (?:a|al|alla|all'|su|sul|sulla)|continuare(?: con| a)?|occuparmi d(?:i|el|ella|ell')|concludere|completare) ?/,
  verbs:"accendere|aggiungere|aiutare|annotare|aprire|aspettare|attaccare|bagnare|buttare|cambiare|caricare|cercare|chiudere|controllare|contare|copiare|creare|cucire|curare|dare|decidere|dire|disegnare|dipingere|dormire|fare|finire|guardare|innaffiare|installare|lasciare|lavorare|mandare|mangiare|mettere|misurare|montare|mostrare|ordinare|parlare|passare|pensare|portare|provare|pubblicare|registrare|restituire|riparare|riposare|salvare|scaricare|scegliere|sistemare|spegnere|spostare|stampare|tagliare|togliere|tornare|uscire|vedere|verificare|visitare|andare",
  k:{search:["cercare|cerca|ricercare|consultare|consulta|(?:trovare|trova) (?=(?:\\S+ )?(?:fonti|fonte|articoli|articolo|riferimenti|libri|libro|dati|prove)\\b)|fare (?:una )?(?:ricerca|ricerche)(?: su| di)?","","fonti|bibliografia|statistiche|letteratura"],
   cite:["citare|fare (?=(?:la |una )?bibliografia\\b)|aggiungere (?=(?:(?:le|i) )?(?:citazioni|riferimenti|fonti)\\b)|formattare (?=(?:(?:le|la|i) )?(?:citazioni|bibliografia|riferimenti)\\b)","","bibliografia|citazioni|note a pie di pagina|riferimenti"],
   translate:["tradurre|traduci","",""],
   reach:["chiamare|chiama|telefonare|telefona|(?:scrivere|scrivi|inviare|invia|mandare|manda) (?:un |una |un'|la |l')?(?:e-?mail|mail|messaggio|lettera|whatsapp|sms)|scrivere (?=(?:a|ad|al|ai) |(?:alla|allo|agli|alle) |all')|rispondere|rispondi|contattare|contatta|chiedere (?=(?:a|ad|al|ai) |(?:alla|allo|agli|alle) |all')|avvisare|avvisa|invitare|invita|ringraziare|ringrazia|parlare con","",""],
   study:["studiare|studia|ripassare|ripassa|imparare|impara|esercitar(?:e|mi|si)(?: in| con)?|preparar(?:e|mi|si) (?=(?:per )?(?:(?:l'|un |il |la |una |un'))?(?:esame|interrogazione|colloquio|test|verifica|concorso)\\b)","","esame|esami|test|interrogazione|verifica|concorso"],
   read:["leggere|leggi|rileggere|rileggi|sfogliare","",""],
   code:["codificare|fare (?:il )?debug(?: di)?|(?:correggere|sistemare|risolvere) (?=(?:(?:il|un|i) )?(?:bug|codice|errore|errori)\\b)|programmare (?=(?:(?:la|il|l'|una|un) ?)?(?:app|sito|script|funzione|pagina|programma)\\b)","","codice|bug|app|applicazione|funzione|script|css|html|pulsante|schermata|repo|github|sito|server|database|api|componente|icona"],
   write:["scrivere|scrivi|redigere|correggere|correggi|revisionare|rivedere|rivedi|riscrivere|riscrivi|modificare","","saggio|relazione|rapporto|capitolo|tesi|tesina|proposta|articolo|riassunto|lettera|bozza|cv|curriculum|introduzione|conclusione"],
   clean:["pulire|pulisci|riordinare|riordina|lavare|lava|spazzare|spazza|passare (?=l'aspirapolvere\\b)|stirare|stira|piegare|piega|svuotare|svuota|spolverare|spolvera|(?:sistemare|mettere in ordine) (?=(?:(?:la|il|lo|i|le|mia|mio) |l')*(?:casa|camera|stanza|cucina|scrivania|salotto|armadio|cassetto|bagno)\\b)|fare (?=(?:il bucato|la lavatrice|le pulizie|i piatti)\\b)|buttare (?=(?:la )?spazzatura\\b)","","piatti|bucato|lavatrice|pulizie"],
   cook:["cucinare|cuocere|infornare|(?:preparare|fare) (?=(?:(?:la|il|un|una) )?(?:cena|pranzo|colazione|zuppa|torta|pasto|pasta|pane|merenda)\\b)","","cena|pranzo|colazione|ricetta|torta|pasto"],
   buy:["comprare|compra|acquistare|acquista|ordinare|ordina|fare (?=la spesa\\b)|fare (?:shopping|acquisti)|ritirare|ritira|prendere (?!(?:un )?appuntamento\\b)|prendi|andare a (?:prendere|comprare)|procurar(?:e|mi|si)","","spesa|supermercato"],
   forms:["pagare|paga|compilare|compila|richiedere|richiedi|rinnovare|rinnova|iscriver(?:e|mi|si)|registrar(?:e|mi|si)|prenotare|prenota|(?:fissare|prendere) (?=(?:(?:un|una) |l')?(?:appuntamento|visita)\\b)|presentare|consegnare|firmare|firma|disdire|(?:inviare|spedire) (?=(?:(?:il|la|i) )?(?:modulo|domanda|documenti)\\b)","","bolletta|bollette|tasse|imposte|modulo|domanda|appuntamento|assicurazione|passaporto|visto|affitto|fattura"],
   event:["pianificare|pianifica|organizzare|organizza|progettare|preparare (?=(?:(?:la|il|un|una) )?(?:festa|viaggio|matrimonio|riunione|visita|compleanno|evento|conferenza)\\b)|programmare","","festa|compleanno|viaggio|vacanza|vacanze|matrimonio|riunione|visita|evento|conferenza"],
   move:["camminare|cammina|passeggiare|fare (?:una passeggiata|due passi|ginnastica|esercizi|esercizio|sport|yoga|stretching|una corsa)|correre|corri|nuotare|andare (?:in palestra|a (?:correre|nuotare|camminare|passeggiare))|allenar(?:e|mi|si)|stiracchiarsi|pedalare|ballare","",""],
   pack:["fare (?=(?:(?:la|le|il|lo|i) )?(?:valigia|valigie|bagagli|zaino)\\b)|preparar(?:e|mi|si)|prepara|impacchettare|imballare","",""]}},
 nl:{start:/^(?:(?:ik|wij|we) (?:moet|moeten|wil|willen|ga|gaan|zou|zouden|mag) (?:(?:nog|even|eens|graag) )*|niet vergeten(?:,| om)? |vergeet niet(?:,| om)? |(?:onthoud|onthouden|denk eraan|eraan denken)(?:,| om)? |(?:proberen|probeer)(?:,| om)? |(?:taak|te doen|todo): ?)/,last:1,
  sep:/\s*(?:;|,\s*(?:(?:en|dan|daarna) )?|\s(?:en dan|en daarna|en|daarna)\s)\s*/g,first:/^(?:eerst|ten eerste)\s+/,
  lead:/^(?:(?:vandaag|morgen(?:ochtend|middag|avond)?|overmorgen|nu|straks|snel|eindelijk|nog|even|eens|zo snel mogelijk|van(?:avond|middag|ochtend)|deze week|volgende week|(?:op|voor|tegen) (?:maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|morgen)|om \d+(?:[:.]\d+)?(?: uur)?)\s+)+/,
  when:/\s+(?:(?:voordat|nadat|terwijl|omdat|wanneer|zodra|zodat) .*|vandaag|morgen(?:ochtend|middag|avond)?|nu|straks|van(?:avond|middag|ochtend)|deze week|volgende week|(?:op|voor|tegen) (?:maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|morgen)|om \d.*)$/,
  about:/\s+(?:over|vanwege|voor|om te)\s+.*$/,you:{mijn:"je","m'n":"je",me:"je",mij:"jou",onze:"jullie",ons:"jullie"},
  prep:[[/^(?:aan|naar|met|voor|over|op|in|van) (?=\S)/,""]],how:/\s+(?:af|opnieuw|nog eens|nog een keer|verder|snel|goed)$/,mid:/\s(?:met|voor|naar|aan|over|bij|op|in|van|uit)\s/g,
  dv:/\s+(?:doen|maken|afmaken|afronden|beginnen|starten|voltooien|regelen)$/,dv1:/^(?:werken aan|beginnen (?:met|aan)|verder(?:gaan)? met|begin met|werk aan|maak af:?) /,
  join:/(^|\s)(op|aan|in|uit|af|schoon|door|na|terug|voor|klaar|mee|weg|bij|leeg|over|samen) te (\S+)$/i,
  verbs:"aanzetten|afgeven|afspreken|beginnen|bekijken|beslissen|brengen|controleren|doen|douchen|downloaden|eten|geven|gaan|gooien|installeren|kiezen|kijken|laten|leggen|maken|meenemen|meten|nemen|opbergen|ophangen|opladen|openen|opslaan|praten|printen|publiceren|repareren|rusten|schilderen|slapen|sluiten|snijden|tekenen|terugbrengen|testen|tonen|uitkiezen|uitzetten|verplaatsen|verven|vinden|water geven|weggooien|werken|zetten|zeggen",
  k:{search:["zoek (?=.+ op$)|zoek|onderzoek (?=(?:de|het|een) )|raadpleeg","zoeken|opzoeken|onderzoeken|uitzoeken|raadplegen|(bronnen|artikelen|boeken) vinden","bronnen|literatuur|statistieken"],
   cite:["citeer","citeren|(bibliografie|literatuurlijst|bronnenlijst) (?:maken|opstellen)|(verwijzingen|citaten|bronvermeldingen?) (?:toevoegen|opmaken)","bibliografie|literatuurlijst|citaten|voetnoten|bronvermelding"],
   translate:["vertaal","vertalen",""],
   reach:["bel|mail|app|antwoord|vraag|bedank|(?:(?:stuur|schrijf) )?(?:een )?(?:e-?mail|mail|bericht|berichtje|brief|appje|sms)(?: (?:sturen|schrijven|versturen))? (?=(?:naar|aan) )|nodig (?=.+ uit$)|neem contact op met","bellen|opbellen|terugbellen|mailen|e-mailen|appen|contacteren|antwoorden|beantwoorden|vragen|uitnodigen|bedanken|(?:een )?(?:e-?mail|mail|bericht|berichtje|brief|appje|sms) (?:sturen|schrijven|versturen)|contact opnemen",""],
   study:["leer|studeer|herhaal|oefen|bestudeer","leren|studeren|herhalen|oefenen|bestuderen|blokken|(?=\\S*$)voorbereiden","examen|examens|tentamen|toets|quiz"],
   read:["lees|herlees","lezen|doorlezen|herlezen|doornemen|nalezen",""],
   code:["programmeer|codeer|debug","programmeren|coderen|debuggen|deployen|(bug|bugs|fout|fouten) (?:oplossen|fixen|herstellen)","code|bug|app|website|functie|script|css|html|knop|scherm|repo|github|server|database|api|module|component|icoon"],
   write:["schrijf|herschrijf|corrigeer|redigeer","schrijven|opstellen|herschrijven|nakijken|corrigeren|redigeren|afschrijven|typen|uittypen|bijwerken","essay|verslag|rapport|hoofdstuk|scriptie|proefschrift|artikel|brief|cv|inleiding|conclusie|samenvatting|voorstel"],
   clean:["ruim (?=.+ op$)|maak (?=.+ schoon$)|was (?=.+ af$)|was|stofzuig|dweil|vouw|strijk|sorteer","schoonmaken|schoon maken|opruimen|afwassen|wassen|stofzuigen|dweilen|poetsen|vouwen|strijken|sorteren|leegmaken|ontruimen|afstoffen|(was|afwas|vaat) doen|(vuilnis|vuilniszakken|afval) (?:buitenzetten|wegbrengen|naar buiten brengen)","afwas|vaat|wasgoed"],
   cook:["kook|bak","koken|bakken|(avondeten|eten|ontbijt|middageten|diner|lunch|soep|taart|brood) (?:maken|klaarmaken|koken)","avondeten|ontbijt|middageten|diner|lunch|recept|taart"],
   buy:["koop|haal (?=.+ op$)|haal|bestel","kopen|(boodschappen) doen|halen|ophalen|bestellen|winkelen|afhalen","boodschappen|supermarkt"],
   forms:["betaal|vul (?=.+ in$)|vraag (?=.+ aan$)|verleng|boek|reserveer|onderteken|maak (?=een afspraak)","betalen|invullen|aanvragen|verlengen|vernieuwen|inschrijven|registreren|indienen|boeken|reserveren|(afspraak) maken|ondertekenen|opzeggen|opsturen|aanmelden","rekening|belasting|belastingaangifte|formulier|aanvraag|afspraak|factuur|verzekering|paspoort|visum|huur"],
   event:["plan|organiseer","plannen|organiseren|(feest|reis|vakantie|bruiloft|vergadering|verjaardag|bezoek|conferentie) voorbereiden","feest|verjaardag|reis|vakantie|bruiloft|vergadering|bezoek|viering|conferentie"],
   move:["wandel|ren|zwem|sport|train","wandelen|lopen|hardlopen|rennen|sporten|trainen|rekken|stretchen|zwemmen|naar de sportschool(?: gaan)?|yoga(?: doen)?|fietsen|bewegen|dansen",""],
   pack:["pak (?=.+ in$)|pak|bereid (?=.+ voor$)","inpakken|pakken|voorbereiden|klaarzetten|klaarleggen|klaarmaken",""]}},
 de:{start:/^(?:(?:ich|wir) (?:muss|mussen|will|wollen|mochte|mochten|sollte|sollten|soll|sollen|werde|werden) (?:(?:noch|mal|unbedingt) )*|nicht vergessen(?:,|:)? |(?:vergiss nicht|denke? daran|daran denken)(?:,|:)? |(?:versuchen|versuche)(?:,)? |(?:aufgabe|zu tun|todo): ?)/,last:1,
  sep:/\s*(?:;|,\s*(?:(?:und|dann|danach) )?|\s(?:und dann|und danach|und|dann|danach)\s)\s*/g,first:/^(?:zuerst|erst|als erstes)\s+/,
  lead:/^(?:(?:heute(?: abend| nachmittag| fruh| morgen)?|morgen(?: abend| nachmittag| fruh)?|ubermorgen|jetzt|bald|spater|noch|mal|endlich|schnell|unbedingt|diese woche|nachste woche|(?:am|bis|vor) (?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|morgen)|um \d+(?::\d+)?(?: uhr)?)\s+)+/,
  when:/\s+(?:(?:bevor|nachdem|wahrend|weil|wenn|sobald|damit) .*|heute(?: abend| nachmittag| fruh)?|morgen(?: abend| nachmittag| fruh)?|jetzt|bald|diese woche|nachste woche|(?:am|bis|vor) (?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|morgen)|um \d.*)$/,
  about:/\s+(?:wegen|uber|bezuglich|zu|zum|zur|fur)\s+.*$/,you:{mein:"dein",meine:"deine",meinen:"deinen",meinem:"deinem",meiner:"deiner",meines:"deines",mir:"dir",mich:"dich",unser:"euer",unsere:"eure",unseren:"euren"},
  prep:[[/^(?:an|fur|auf|uber|in) (?=(?:den|die|das|einen|eine|ein|meine?n?|deine?n?|unsere?n?) )/,""]],how:/\s+(?:fertig|neu|noch einmal|nochmal|zu ende|weiter|schnell|gut)$/,mid:/\s(?:mit|fur|an|auf|uber|bei|beim|im|in|von|vom|zu|zum|zur|aus)\s/g,
  dv:/\s+(?:machen|fertig machen|fertigmachen|fertigstellen|beenden|abschließen|abschliessen|erledigen|anfangen|beginnen|weitermachen)$/,dv1:/^(?:arbeiten an|weiter an|mach .+ fertig:?) /,
  join:/(^|\s)(an|auf|aus|ein|ab|vor|durch|nach|zusammen|weiter|fertig|korrektur|unter|um|zu|mit)zu([a-zäöüß]{3,}n)$/i,
  verbs:"abgeben|abstellen|anfangen|anmachen|anschauen|ansehen|arbeiten|aufhangen|aufladen|aufmachen|ausdrucken|ausmachen|auswahlen|baden|basteln|bauen|beenden|bringen|drucken|duschen|entscheiden|erledigen|essen|finden|geben|gehen|gießen|giessen|herunterladen|hochladen|installieren|legen|machen|malen|messen|mitbringen|mitnehmen|nahen|nehmen|offnen|prufen|reden|reparieren|ruhen|sagen|schauen|schlafen|schließen|schliessen|schneiden|sehen|speichern|sprechen|stellen|testen|treffen|uberprufen|veroffentlichen|verschieben|wegbringen|wegwerfen|wahlen|zeichnen|zeigen|zuruckgeben",
  k:{search:["suche?|recherchiere?|schlage? (?=.+ nach$)","suchen|heraussuchen|recherchieren|nachschlagen|(quellen|artikel|bucher|belege) finden","quellen|literatur|statistiken|belege"],
   cite:["zitiere?","zitieren|(literaturverzeichnis|bibliographie|bibliografie) (?:erstellen|machen|schreiben)|(quellen|zitate|quellenangaben) (?:angeben|einfugen|formatieren)","literaturverzeichnis|bibliographie|bibliografie|zitate|fußnoten|fussnoten|quellenangaben"],
   translate:["ubersetze?","ubersetzen",""],
   reach:["rufe? (?=.+ an$)|frage?|kontaktiere?|antworte|schreibe? (?=(?:an|dem|der|meinem|meiner) )|(?:schreibe?|schicke?) (?:eine |einen )?(?:e-?mail|mail|nachricht|brief|sms) (?=an )|lade? (?=.+ ein$)|danke?","anrufen|zuruckrufen|telefonieren|(?:eine |einen )?(?:e-?mail|mail|nachricht|brief|sms|whatsapp) (?:schreiben|schicken|senden)|antworten|beantworten|kontaktieren|fragen|einladen|danken|bescheid (?:geben|sagen)|anschreiben|anmailen|mailen",""],
   study:["lerne?|ube|wiederhole","lernen|wiederholen|uben|pauken|durcharbeiten|(?:sich |mich )?(auf .+) vorbereiten","prufung|klausur|examen|test|quiz|prufungen"],
   read:["lies|lese?","lesen|durchlesen|durchsehen|nachlesen|weiterlesen|uberfliegen",""],
   code:["programmiere?|debugge?","programmieren|coden|debuggen|deployen|(bug|bugs|fehler) (?:beheben|fixen|korrigieren)","code|bug|app|website|webseite|funktion|skript|script|css|html|knopf|bildschirm|repo|github|server|datenbank|api|modul|komponente|symbol"],
   write:["schreibe?|verfasse?|korrigiere?|uberarbeite","schreiben|verfassen|entwerfen|uberarbeiten|korrigieren|redigieren|tippen|korrekturlesen|fertigschreiben","essay|aufsatz|bericht|kapitel|dissertation|artikel|brief|lebenslauf|hausarbeit|bachelorarbeit|masterarbeit|doktorarbeit|einleitung|schluss|zusammenfassung|entwurf|gutachten"],
   clean:["putze?|raume? (?=.+ auf$)|wasche?|sauge?|wische?|falte|buge?le?|sortiere?","putzen|aufraumen|saubermachen|sauber machen|waschen|staubsaugen|saugen|wischen|abspulen|spulen|abwaschen|abtrocknen|bugeln|falten|sortieren|ausmisten|ausraumen|leeren|entrumpeln|reinigen|kehren|fegen|(mull|biomull|altpapier|altglas) (?:raus|hinaus|runter|weg)bringen","geschirr|wasche|abwasch"],
   cook:["koche?|backe?","kochen|backen|(abendessen|mittagessen|fruhstuck|essen|suppe|kuchen|brot) (?:machen|zubereiten|vorbereiten)|zubereiten","abendessen|mittagessen|fruhstuck|rezept|kuchen"],
   buy:["kaufe? (?=.+ ein$)|kaufe?|hole? (?=.+ ab$)|hole?|bestelle?|besorge?","kaufen|einkaufen(?: gehen)?|besorgen|bestellen|abholen|holen","einkaufe|lebensmittel|supermarkt"],
   forms:["bezahle?|zahle?|uberweise?|fulle? (?=.+ aus$)|beantrage?|verlangere?|buche?|reserviere?|unterschreibe?|kundige?","bezahlen|zahlen|uberweisen|ausfullen|beantragen|verlangern|erneuern|anmelden|einreichen|abgeben|buchen|reservieren|(termin) (?:machen|vereinbaren|ausmachen)|unterschreiben|abschicken|registrieren|kundigen","rechnung|rechnungen|steuer|steuern|steuererklarung|formular|antrag|termin|versicherung|reisepass|pass|visum|miete"],
   event:["plane?|organisiere?","planen|organisieren|ausrichten|(\\S*party|\\S*feier|\\S*reise|hochzeit|besprechung|geburtstag|besuch|konferenz|urlaub) vorbereiten","party|geburtstag|reise|urlaub|hochzeit|besprechung|treffen|feier|konferenz|besuch"],
   move:["gehe? spazieren|jogge?|trainiere?|schwimme?","spazieren(?: gehen)?|laufen(?: gehen)?|joggen(?: gehen)?|rennen|sport (?:machen|treiben)|trainieren|(?:sich |mich )?dehnen|schwimmen(?: gehen)?|ins fitnessstudio(?: gehen)?|yoga(?: machen)?|wandern(?: gehen)?|rad fahren|radfahren|tanzen",""],
   pack:["packe? (?=.+ ein$)|packe?|bereite (?=.+ vor$)","packen|einpacken|vorbereiten|zusammenpacken|(?:mich |sich )?fertig machen",""]}}};
var ORDER=["search","cite","translate","reach","study","read","code","write","clean","cook","buy","forms","event","move","pack"],RX={};
/* each language's patterns, made once: f at the start, l at the end, w anywhere, and `any`, every doing word it knows */
function rx(l){if(RX[l])return RX[l];var D=L5[l],o={f:{},l:{},w:{}},F=[],E=[];
  ORDER.forEach(function(k){var x=D.k[k];
    o.f[k]=x[0]?new RegExp("^(?:"+x[0]+")(?![a-z0-9-])\\s*"):null;o.l[k]=x[1]?new RegExp("(?:^|\\s)(?:"+x[1]+")$"):null;o.w[k]=x[2]?new RegExp("\\b(?:"+x[2]+")(?![a-z])"):null;
    if(x[0])F.push(x[0]);if(x[1])E.push(x[1]);});
  /* a doing word that ends in a space looks ahead for its own thing, so the edge of a word is not asked of it again */
  ORDER.forEach(function(k){var x=D.k[k][0];if(x)o.f[k]=new RegExp("^(?:"+x.split(/\|(?![^(]*\))/).map(function(p){return /(?: |\)\)?)$/.test(p)||/\(\?[=!]/.test(p)?p:p+"(?![a-z0-9-])";}).join("|")+")\\s*");});
  o.any=new RegExp("^(?:"+F.concat(D.last?[]:[D.verbs]).join("|")+")(?![a-z0-9-])|^(?:"+F.join("|")+")");
  o.end=D.last?new RegExp("(?:^|\\s)(?:"+E.concat([D.verbs]).join("|")+")$"):null;return RX[l]=o;}
function isTask(f,l){var R=rx(l);return R.any.test(f)||!!(R.end&&R.end.test(f));}
/* what the person wrote, without "tengo que", "ich muss" and the like at its start, nor a full stop at its end */
V5.clean=function(t,l){var D=L5[l],s=one(t).replace(/[‘’ʼ]/g,"'").replace(/^[¿¡\s]+/,"").replace(/[.!…]+$/,"").trim();
  for(var k=0;k<3;k++){var m=D.start.exec(fold(s));if(!m||!m[0])break;s=s.slice(m[0].length).trim();}
  /* "de keuken op te ruimen", "die Bank anzurufen": the doing word as the lists know it */
  if(D.join)s=s.replace(D.join,function(m,a,b,c){return a+b+c;});if(l==="nl")s=s.replace(/\s+te\s+(\S+)$/i," $1");if(l==="de")s=s.replace(/\s+zu\s+(\S+)$/i," $1");
  return s.replace(/\s+/g," ").trim();};
function you(t,l){var Y=L5[l].you;return String(t||"").replace(/[A-Za-zÀ-ÿ']+/g,function(w){var x=Y[w.toLowerCase()];return !x||!Object.prototype.hasOwnProperty.call(Y,w.toLowerCase())?w:(w.charAt(0)!==w.charAt(0).toLowerCase()?cap(x):x);});}
/* the task as it is quoted in a step when none of these doing words was found in it: "mirar las estrellas", "deine Schwester treffen" */
V5.plain=function(t){var l=LV.lang();return L5[l]?you(V5.clean(t,l),l):t;};
/* the parts of a task: "comprar pan y llamar al banco" is two; "pan y leche" stays whole. Where the doing word comes last, what has none yet
   waits for the part that has one: "Brot und Milch kaufen und Oma anrufen" */
V5.parts=function(t,l){var D=L5[l],f=fold(t),out=[],i=0,m,bits=[];D.sep.lastIndex=0;
  while((m=D.sep.exec(f))){if(!m[0]){D.sep.lastIndex++;continue;}bits.push([t.slice(i,m.index),t.substr(m.index,m[0].length)]);i=m.index+m[0].length;}
  bits.push([t.slice(i),""]);
  if(!D.last){var sep="";bits.forEach(function(b){var x=b[0].trim();if(x){if(!out.length||isTask(fold(x),l))out.push(x);else out[out.length-1]+=(sep||" ")+x;}sep=b[1];});}
  else{var hold="";bits.forEach(function(b){hold+=b[0];var h=hold.trim();if(h&&isTask(fold(h),l)){out.push(h);hold="";}else hold+=b[1];});
    hold=hold.trim();if(hold){if(out.length)out[out.length-1]+=" "+hold;else out.push(hold);}}
  return out.map(function(x){var g=D.first.exec(fold(x));return (g?x.slice(g[0].length):x).trim();}).filter(Boolean);};
/* what a task is done to, cut from the words as they were typed */
function trim(o,l,kind){var D=L5[l],m;
  if(D.lead&&(m=D.lead.exec(fold(o)+" ")))o=o.slice(m[0].length).trim();
  for(var n=0;n<2;n++)if((m=D.when.exec(" "+fold(o))))o=o.slice(0,Math.max(0,m.index-1)).trim();
  if(kind==="reach"&&(m=D.about.exec(" "+fold(o)))&&m.index>1)o=o.slice(0,m.index-1).trim();
  if(D.how&&(m=D.how.exec(" "+fold(o)))&&m.index>1)o=o.slice(0,m.index-1).trim();
  D.prep.some(function(p){var g=p[0].exec(fold(o));if(!g)return false;o=p[1]+o.slice(g[0].length);return true;});
  return o.trim();}
function held(t,m){var g=m.slice(1).filter(Boolean)[0];return t.slice(0,g?m.index+m[0].indexOf(g)+g.length:m.index).trim();}
function thing(t,l,kind){var D=L5[l],R=rx(l),f=fold(t),m,o="";
  if(R.l[kind]&&(m=R.l[kind].exec(f)))o=held(t,m);
  else if(R.f[kind]&&(m=R.f[kind].exec(f))){o=t.slice(m[0].length).trim();
    if(D.last)o=o.replace(/\s+(?:op|in|uit|aan|af|voor|schoon|an|ein|aus|auf|vor|nach|ab)$/i,"");}   /* "Ruf die Bank an", "ruim de keuken op" */
  o=trim(o,l,kind);
  /* in German, the one a message goes to may stand in the dative ("dem Vermieter schreiben"), which a step cannot name as it is */
  if(l==="de"&&kind==="reach"&&/^(?:dem|der|meinem|meiner|einem|einer|ihm|ihr|ihnen|unserem|unserer|mit|bei|zu) /i.test(o+" ")&&!/(?:anrufen|kontaktieren|fragen|einladen|anschreiben|anmailen)$|^(?:ruf|frag|kontaktier|lad)/.test(f))o="";
  return o;}
function fill(s,o,t){return s.replace(/\{o:([^}]*)\}/g,function(m,alt){return o||alt;}).replace(/\{t\}/g,t);}
/* the kinds' steps, found in the lists of src/vesta.js and of the module (the English line is the key of src/i18n/five.json) */
V5.steps=function(title,kinds){var l=LV.lang();if(!L5[l])return null;var D=L5[l],R=rx(l),t=V5.clean(title,l);if(!t)return null;
  var parts=V5.parts(t,l);
  if(parts.length>=2){var list=parts.slice(0,6).map(function(x){return cap(you(x,l));});
    if(list.length<3)list.push(LV.T("Tick what is done, and write down anything left"));return list;}
  t=parts[0]||t;var f=fold(t),rest=t,m,pick="",byWord=false;
  if(D.lead&&(m=D.lead.exec(f))){t=rest=t.slice(m[0].length).trim();f=fold(t);}
  if(D.last){if((m=D.dv.exec(f)))rest=t.slice(0,m.index).trim();else if((m=D.dv1.exec(f)))rest=t.slice(m[0].length).trim();}
  else if((m=D.dv.exec(f)))rest=t.slice(m[0].length).trim();
  var fr=fold(rest);
  function ask(side){return ORDER.some(function(k){var re=R[side][k];if(re&&(re.test(f)||re.test(fr))){pick=k;return true;}return false;});}
  if(!(D.last&&ask("l"))&&!ask("f")&&D.last){var mm;D.mid.lastIndex=0;
    while(!pick&&(mm=D.mid.exec(f))){var left=t.slice(0,mm.index),after=t.slice(mm.index),lf=fold(left);D.mid.lastIndex=mm.index+1;
      for(var n=0;n<ORDER.length&&!pick;n++){var g=R.l[ORDER[n]]&&R.l[ORDER[n]].exec(lf);if(g){pick=ORDER[n];return out(pick,trim((held(left,g)+after).trim(),l,pick),t);}}}}
  if(!pick)ORDER.some(function(k){if(R.w[k]&&R.w[k].test(fr)){pick=k;byWord=true;return true;}return false;});
  if(!pick)return null;
  var use=(R.f[pick]&&R.f[pick].test(f))||(R.l[pick]&&R.l[pick].test(f))?t:rest,o=byWord?(rest!==t||!isTask(f,l)?trim(rest,l,pick):""):thing(use,l,pick);
  return out(pick,o,t);
  function out(kind,o,t){var K=(kinds||[]).filter(function(x){return x[0]===kind;})[0];if(!K)return null;o=you(o,l);if(o.length>90)o=o.slice(0,89).trim()+"…";var said=you(l==="de"?t:t.charAt(0).toLowerCase()+t.slice(1),l);if(said.length>80)said=said.slice(0,79).trim()+"…";
  return LV.T(K[3]).split("|").map(function(x){return fill(x,o,said);});}};

/* =================== A MESSAGE READ PLAINLY: what it asks, and its dates, in the five =================== */
var ASK=new RegExp("\\b(?:"+["por favor|podrias|podria usted|puedes|te importaria|le importaria|necesito que|asegurate de|asegurese de|no (?:te )?olvides|no olvide|recuerda|recuerde|avisame|aviseme|hazme saber|hagame saber|tienes que|tiene que|debes|hay que|se ruega|le ruego|te ruego|fecha limite|plazo|confirmame|confirmeme|respondeme|enviame|envieme",
  "voce poderia|poderia|pode me|preciso que|certifique-se|nao (?:se )?esqueca|lembre-se|me avise|avise-me|voce (?:precisa|deve|tem que)|solicitamos|pedimos|favor (?:enviar|responder|confirmar|preencher|trazer)|prazo|data limite|nos envie|me envie",
  "per favore|per cortesia|potresti|potrebbe|ti (?:chiedo|prego) di|la (?:prego|preghiamo) di|ho bisogno che|assicurati|si assicuri|non (?:dimenticare|dimenticarti|dimentichi)|ricordati|si ricordi|fammi sapere|mi faccia sapere|devi|si prega di|scadenza|entro (?:il|le|oggi|domani|lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica|fine)",
  "alsjeblieft|alstublieft|graag|kun je|kunt u|kan je|zou je|zou u|wil je|wilt u|zorg (?:ervoor )?dat|vergeet niet|denk eraan|laat (?:me|het me|het mij|ons) weten|je moet|u moet|u dient|uiterlijk|uiterste datum|gelieve",
  "bitte|konntest du|konnten sie|kannst du|konnen sie|wurdest du|wurden sie|stellen? (?:sie )?(?:bitte )?sicher|achten? (?:sie )?(?:bitte )?darauf|vergiss nicht|vergessen sie nicht|denken? (?:sie )?(?:bitte )?daran|sag(?:en sie)? mir|gib mir bescheid|geben sie|lass(?:en sie)? (?:mich|uns) wissen|du musst|sie mussen|du solltest|sie sollten|frist|spatestens|wir bitten"].join("|")+")(?![a-z])");
var DAYS=new RegExp("\\b(?:"+["lunes|martes|miercoles|jueves|viernes|sabado|domingo|hoy|manana|esta (?:noche|tarde|semana)|la semana que viene|la proxima semana",
  "(?:segunda|terca|quarta|quinta|sexta)-feira|(?:na|ate|nesta|proxima) (?:segunda|terca|quarta|quinta|sexta)|hoje|amanha|esta (?:noite|tarde)|semana que vem|proxima semana",
  "lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica|oggi|domani|stasera|stanotte|questa settimana|(?:la )?(?:prossima settimana|settimana prossima)|dopodomani",
  "maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|vandaag|morgen|vanavond|vanmiddag|deze week|volgende week|overmorgen",
  "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|heute|ubermorgen|diese woche|(?:nachste|kommende) woche"].join("|")+")(?![a-z])"),
  DATE=new RegExp("\\b\\d{1,2}\\.?\\s+(?:de |di )?(?:"+Object.keys(LV.ask5.months).filter(function(n){return n.length>3||n==="mei";}).join("|")+")(?![a-z])");
V5.asks=function(s){return ASK.test(fold(s));};
/* the words that tell the thoughts panel which part of a life a thought belongs to, beside its own in English and French: read in the
   language shown, whole words, capitals or not (shared/thought_cloud.html, H.words) */
V5.spheres={
 es:{academic:"tesis|tesina|cap[ií]tulos?|seminarios?|clases?|examen|ex[aá]menes|bibliograf[ií]a|investigaci[oó]n|congresos?|universidad|facultad|profesor(?:a|es|as)?|asignaturas?|apuntes|ensayos?|tutor[ií]as?|biblioteca|becas?|notas al pie|doctorado|m[aá]ster",
  work:"trabajo|facturas?|reuni[oó]n|reuniones|entrevistas?|plazos?|contratos?|clientes?|jef[ea]s?|compa[ñn]er[oa]s? de trabajo|sueldo|salario|informes?|oficina|presupuestos?|curr[ií]culum|solicitud(?:es)?|proyectos?",
  creative:"pintura|pintar|dibuj\\p{L}*|canci[oó]n|canciones|m[uú]sica|poemas?|poes[ií]a|novelas?|cuentos?|tejer|ganchillo|costura|coser|lienzos?|personajes?|escenas?|acuarelas?|fotos?|fotograf[ií]as?|dise[ñn]\\p{L}*"},
 pt:{academic:"teses?|disserta[cç][aã]o|monografia|tcc|cap[ií]tulos?|semin[aá]rios?|aulas?|provas?|bibliografia|pesquisas?|congressos?|universidade|faculdade|professor(?:a|es|as)?|orientador(?:a)?|disciplinas?|reda[cç][aã]o|biblioteca|bolsa de estudos|notas de rodap[eé]|mestrado|doutorado",
  work:"trabalho|faturas?|boletos?|reuni[aã]o|reuni[oõ]es|entrevistas?|prazos?|contratos?|clientes?|chefe|colegas?|sal[aá]rio|relat[oó]rios?|escrit[oó]rio|or[cç]amentos?|curr[ií]culo|projetos?",
  creative:"pintura|pintar|desenh\\p{L}*|can[cç][aã]o|can[cç][oõ]es|m[uú]sica|poemas?|poesia|romances?|contos?|croch[eê]|tric[oô]|costura|costurar|personagens?|cenas?|aquarelas?|fotos?|fotografias?"},
 it:{academic:"tesi|tesina|capitol[oi]|seminar[io]i?|lezion[ei]|esam[ei]|bibliografia|ricerc(?:a|he)|convegn[oi]|universit[aà]|facolt[aà]|professor(?:e|i|essa|esse)|relator[ei]|relatrice|appunti|dottorato|laurea|biblioteca|borsa di studio|note a pi[eè] di pagina",
  work:"lavoro|fattur[ae]|riunion[ei]|colloqui[o]?|scadenz[ae]|contratt[oi]|client[ei]|capo|collegh[ie]|collega|stipendio|relazion[ei]|ufficio|preventiv[oi]|curriculum|progett[oi]",
  creative:"pittura|dipingere|disegn\\p{L}*|canzon[ei]|musica|poesi[ae]|romanz[oi]|raccont[oi]|cucito|cucire|uncinetto|maglia|tela|personagg[io]i?|scen[ae]|acquerell[oi]|fotografi[ae]|foto"},
 nl:{academic:"scriptie|proefschrift|hoofdstuk(?:ken)?|colleges?|tentamens?|examens?|toets(?:en)?|bibliografie|literatuurlijst|onderzoek|congres(?:sen)?|universiteit|faculteit|professor|docent(?:e|en)?|begeleider|bibliotheek|studiebeurs|voetnoten|studie|essays?",
  work:"werk|factuur|facturen|vergadering(?:en)?|sollicitaties?|sollicitatiegesprek|deadlines?|contract(?:en)?|klant(?:en)?|baas|collega(?:'s|s|’s)?|salaris|rapport(?:en)?|kantoor|offertes?|begroting|project(?:en)?",
  creative:"schilder\\p{L}*|teken\\p{L}*|liedjes?|muziek|gedicht(?:en)?|po[eë]zie|romans?|verha(?:al|len)|breien|haken|naaien|personages?|sc[eè]nes?|aquarel(?:len)?|foto(?:'s|s|’s)?|ontwerp\\p{L}*"},
 de:{academic:"dissertation|doktorarbeit|masterarbeit|bachelorarbeit|hausarbeit(?:en)?|kapitel|seminare?|vorlesung(?:en)?|pr[uü]fung(?:en)?|klausur(?:en)?|literaturverzeichnis|forschung|tagung(?:en)?|universit[aä]t|uni|fakult[aä]t|professor(?:in)?|betreuer(?:in)?|bibliothek|stipendium|fu(?:ß|ss)noten?|studium",
  work:"arbeit|rechnung(?:en)?|besprechung(?:en)?|vorstellungsgespr[aä]ch|bewerbung(?:en)?|fristen?|frist|vertrag|vertr[aä]ge|kund(?:e|en|in)|chef(?:in)?|kolleg(?:e|en|in)|gehalt|berichte?|b[uü]ro|angebote?|lebenslauf|projekte?",
  creative:"malen|malerei|zeichn\\p{L}*|lied(?:er)?|musik|gedichte?|lyrik|romane?|geschichten?|stricken|h[aä]keln|n[aä]hen|leinwand|figur(?:en)?|szenen?|aquarelle?|fotos?|entw[uü]rf\\p{L}*"},
 ht:{academic:"t[eè]z|memwa|chapit|semin[eè]|egzamen|bibliyografi|rech[eè]ch|konferans|inivèsite|inivesite|fakilte|pwofes[eè]|devwa|bibliyot[eè]k|klas",
  work:"travay|fakti|reyinyon|ant[rw]evi|ent[eè]vyou|kontra|kliyan|patwon|kòl[eè]g|salè|rap[oò]|biwo|bidj[eè]|dat limit",
  creative:"penti|pentire|desen\\p{L}*|chante|chanson|mizik|pow[eè]m|pwezi|woman|istwa|koud|fotos?"}};
V5.when=function(s){var f=fold(s);return DAYS.test(f)||DATE.test(f)||/\b\d{1,2}(?:[:.]\d{2})? (?:uur|uhr|horas|ore)\b/.test(f);};
})();
