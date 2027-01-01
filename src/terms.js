/* CLAVIS · ITS TERMS (build 178). Her words (3 December 2026): "I want a licence declaration and all the bells and whistle for ... Clavis
   ... and all of my other apps that might be lacking it. I want everything to be brought up to code and full and absolute parity
   throughout." On the live preview (4 December 2026): "I approve of the previews but there is no way to go back after clicking on the "Read it
   in full" text that opens up the full text ... I also want you to underline the "Read it in full" text and also make it animated upon hover
   instead of just flat and motionless ... and built the Clavis terms sheet into the app"; "I also don't see my name on the terms page, it was
   built by me and should be reflected there"; and "I don't want the line to change colours when I hover over it".
   Clavis's own terms of use and privacy notice, beside its own licence (LICENCE.txt, carried in the page), asked once in the family's form
   (Ingenium's Before you begin): after the welcome door (or the committee's first card, or the guided tour, or at the start where none of
   them shows), a sheet with In short, the Terms of use and the Privacy notice, a tick, Decline and I agree. Each line of In short opens the
   section it sums up, with Back to In short at the top of the text (Escape does the same). Decline keeps Clavis closed until the terms are
   agreed. The answer (the version, the date, the build) is kept on this device only (clavis_terms, sealed with the rest when Clavis is
   signed in); About Clavis shows it, with the terms, the notice and the licence to read again. A new version of the terms asks again.
   Every fact in the privacy notice was checked against Clavis's code on 4 December 2026. tools/terms_txt.js writes the English as
   TERMS.txt and PRIVACY.txt beside LICENCE.txt.
   Version 2 (build 208, 23 December 2026): Travel's country check (one request to Cloudflare, only when she presses Check) is named in
   section 4, and Travel's private tabs in section 5; a copy agreed to Version 1 is asked again, as a new version always is. */
(function(){
"use strict";
var LV=window.LV,T=LV.T;
var KEY="clavis_terms",TERMS_V=2;
/* the contact every copy carries: none yet, so the notice shows a dotted blank where it will stand (as Ingenium's does until she gives one) */
var CONTACT0="";

/* ---------- the texts ----------
   Each section is [title, blocks]; a block is a paragraph, or {ul:[items]}. {NAME} is her name (LV.AUTHOR), {CONTACT} the contact, {AGE}
   the age, each drawn in at the moment it is shown. */
LV.termsText=function(){return {
  version:T("Version 2, 23 December 2026","Version 2, 23 décembre 2026","Vèsyon 2, 23 desanm 2026"),
  short:[
    ["🏠",T("What you do stays on your device","Ce que vous faites reste sur votre appareil","Sa ou fè rete sou aparèy ou"),
      T("Your searches, what you keep, your notes and your desk are kept where you use Clavis.","Vos recherches, ce que vous gardez, vos notes et votre bureau sont gardés là où vous utilisez Clavis.","Rechèch ou, sa ou kenbe, nòt ou ak biwo ou rete kote w ap sèvi ak Clavis la."),"privacy",1],
    ["🚫",T("Nothing goes to its maker","Rien ne part chez son auteur","Anyen pa ale jwenn moun ki fè l la"),
      T("No account with its maker, no analytics, no usage reports, no automatic update check.","Aucun compte chez son auteur, aucune mesure d’audience, aucun rapport d’utilisation, aucune vérification automatique des mises à jour.","Pa gen kont kay moun ki fè l la, pa gen estatistik, pa gen rapò sou jan ou sèvi avè l, pa gen verifikasyon otomatik pou mizajou."),"privacy",1],
    ["🔭",T("Online only when you ask","En ligne seulement quand vous le demandez","Sou entènèt sèlman lè ou mande l"),
      T("A search asks the sources for that search; a page you open asks its own site.","Une recherche interroge les sources pour cette recherche ; une page que vous ouvrez interroge son propre site.","Yon rechèch mande sous yo pou rechèch sa a sèlman; yon paj ou louvri mande pwòp sit li."),"privacy",3],
    ["🔒",T("Sealed with your password","Scellé par votre mot de passe","Sele ak modpas ou"),
      T("With a sign-in on, what Clavis keeps is sealed. Without your password or recovery words, no one can open it.","Avec une connexion, ce que Clavis garde est scellé. Sans votre mot de passe ou vos mots de récupération, personne ne peut l’ouvrir.","Lè gen yon koneksyon, sa Clavis kenbe sele. San modpas ou oswa mo rekiperasyon ou yo, pèsonn pa ka louvri l."),"privacy",2],
    ["📚",T("Every result names its source","Chaque résultat nomme sa source","Chak rezilta bay non sous li"),
      T("Clavis shows what each source says and where it comes from. No AI writes your answers.","Clavis montre ce que dit chaque source et d’où elle vient. Aucune IA n’écrit vos réponses.","Clavis montre sa chak sous di ak ki kote li soti. Pa gen IA k ap ekri repons ou yo."),"terms",3],
    ["✍️",T("What you write is yours","Ce que vous écrivez est à vous","Sa ou ekri se pou ou"),
      T("Your notes and lists belong to you (licence, clause 3.6). What the sources show is their authors'.","Vos notes et vos listes vous appartiennent (licence, clause 3.6). Ce que montrent les sources appartient à leurs auteurs.","Nòt ou ak lis ou se pou ou (lisans, kloz 3.6). Sa sous yo montre se pou otè yo."),"terms",2]],
  terms:[
    [T("1. These terms and the licence","1. Ces conditions et la licence","1. Kondisyon sa yo ak lisans lan"),[
      T("These terms say how Clavis may be used. Who owns it, and who may use, copy or share it, is set out in its licence (in About, beside these terms). If they ever differ, the licence applies.",
        "Ces conditions disent comment Clavis peut être utilisé. À qui il appartient, et qui peut l’utiliser, le copier ou le partager, est fixé par sa licence (dans À propos, à côté de ces conditions). Si elles diffèrent un jour, c’est la licence qui s’applique.",
        "Kondisyon sa yo di kijan yo ka sèvi ak Clavis. Ki moun ki mèt li, ak ki moun ki ka sèvi avè l, kopye l oswa pataje l, se lisans li ki di sa (nan Apropo, bò kondisyon sa yo). Si yo ta janm pa dakò, se lisans lan ki aplike.")]],
    [T("2. Who may use Clavis","2. Qui peut utiliser Clavis","2. Ki moun ki ka sèvi ak Clavis"),[
      T("Its owner, and a person the owner has given a permission or a gift copy to, as the licence says.",
        "Son propriétaire, et toute personne à qui le propriétaire a donné une autorisation ou une copie en cadeau, comme le dit la licence.",
        "Mèt li, ak yon moun mèt la bay yon pèmisyon oswa yon kopi kòm kado, jan lisans lan di l.")].concat(LV.ED?[
      T("This copy also has terms of its own, shown from the mark at the foot of the screen; where they allow less, they apply.",
        "Cette copie a aussi ses propres conditions, affichées depuis la mention au bas de l’écran ; là où elles permettent moins, ce sont elles qui s’appliquent.",
        "Kopi sa a gen pwòp kondisyon pa l tou, ou ka wè yo nan mak ki anba ekran an; kote yo pèmèt mwens, se yo ki aplike.")]:[])],
    [T("3. What you write is yours","3. Ce que vous écrivez est à vous","3. Sa ou ekri se pou ou"),[
      T("Your notes, your lists and all else you write in Clavis are yours (licence, clause 3.6). What the sources show belongs to their authors and publishers: Clavis names where each result comes from, so that you can cite it and keep to its own terms.",
        "Vos notes, vos listes et tout ce que vous écrivez dans Clavis sont à vous (licence, clause 3.6). Ce que montrent les sources appartient à leurs auteurs et à leurs éditeurs : Clavis indique d’où vient chaque résultat, pour que vous puissiez le citer et respecter ses propres conditions.",
        "Nòt ou, lis ou ak tout lòt bagay ou ekri nan Clavis se pou ou (lisans, kloz 3.6). Sa sous yo montre se pou otè yo ak piblikatè yo: Clavis di ki kote chak rezilta soti, pou ou ka site l epi respekte pwòp kondisyon pa l.")]],
    [T("4. Results come from others","4. Les résultats viennent des autres","4. Rezilta yo soti nan lòt moun"),[
      T("Clavis shows what each source says and names it; no AI writes your answers. A source can be wrong, incomplete or out of date: check what matters before you rely on it. Nothing Clavis shows is professional advice: not legal, medical, financial, travel or admissions advice. Fares, weather, rates and dates are the services' own, as they stood when they answered.",
        "Clavis montre ce que dit chaque source et la nomme ; aucune IA n’écrit vos réponses. Une source peut se tromper, être incomplète ou dépassée : vérifiez ce qui compte avant de vous y fier. Rien de ce que montre Clavis n’est un conseil professionnel : ni juridique, ni médical, ni financier, ni de voyage, ni d’admission. Les tarifs, la météo, les taux et les dates sont ceux des services, tels qu’ils étaient au moment de leur réponse.",
        "Clavis montre sa chak sous di epi li bay non l; pa gen IA k ap ekri repons ou yo. Yon sous ka twonpe l, li ka pa konplè oswa li ka pa ajou: tcheke sa ki enpòtan anvan ou konte sou li. Anyen Clavis montre pa yon konsèy pwofesyonèl: ni konsèy legal, ni medikal, ni finansye, ni pou vwayaj, ni pou admisyon. Pri tikè, tan an, to yo ak dat yo se pa sèvis yo, jan yo te ye lè yo te reponn.")]],
    [T("5. Sites and services made by others","5. Les sites et services d’autrui","5. Sit ak sèvis lòt moun fè"),[
      T("Each site you open and each source Clavis asks has its own terms. Using one, you accept its terms.",
        "Chaque site que vous ouvrez et chaque source que Clavis interroge a ses propres conditions. En utilisant l’un d’eux, vous acceptez ses conditions.",
        "Chak sit ou louvri ak chak sous Clavis mande gen pwòp kondisyon pa yo. Lè ou sèvi ak youn, ou aksepte kondisyon li yo.")]],
    [T("6. Fair use","6. Usage loyal","6. Sèvi avè l kòrèkteman"),[
      T("Do not use Clavis to break the law, to harm others, or to get around the protection of anyone else's work.",
        "N’utilisez pas Clavis pour enfreindre la loi, pour nuire à autrui, ou pour contourner la protection du travail d’autrui.",
        "Pa sèvi ak Clavis pou kraze lalwa, pou fè lòt moun mal, oswa pou kontounen pwoteksyon travay lòt moun.")]],
    [T("7. Your password and your backups","7. Votre mot de passe et vos sauvegardes","7. Modpas ou ak kopi sekou ou yo"),[
      T("Keep your password and your ten recovery words safe: they cannot be recovered for you. Keep your own backups.",
        "Gardez en lieu sûr votre mot de passe et vos dix mots de récupération : personne ne peut les retrouver pour vous. Faites vos propres sauvegardes.",
        "Kenbe modpas ou ak dis mo rekiperasyon ou yo an sekirite: pèsonn pa ka jwenn yo ankò pou ou. Fè pwòp kopi sekou pa w.")]],
    [T("8. No warranty and no liability","8. Ni garantie ni responsabilité","8. Pa gen garanti, pa gen responsablite"),[
      T("Clavis is provided as it is, as the licence says (clauses 11 and 12).","Clavis est fourni tel quel, comme le dit la licence (clauses 11 et 12).","Yo bay Clavis jan li ye a, jan lisans lan di l (kloz 11 ak 12).")]],
    [T("9. Ending, changes and the law","9. Fin, changements et droit applicable","9. Lè sa fini, chanjman ak lalwa"),[
      T("A permission ends as the licence says (clause 7). These terms may change with a new build of Clavis, which then asks again. The law that governs them is in the licence (clause 18).",
        "Une autorisation prend fin comme le dit la licence (clause 7). Ces conditions peuvent changer avec une nouvelle version de Clavis, qui vous les redemande alors. Le droit qui les régit est indiqué dans la licence (clause 18).",
        "Yon pèmisyon fini jan lisans lan di l (kloz 7). Kondisyon sa yo ka chanje ak yon nouvo vèsyon Clavis, ki va mande ou ankò lè sa a. Lalwa ki gouvène yo nan lisans lan (kloz 18).")]],
    [T("10. Contact","10. Contact","10. Kontak"),["{CONTACT}"]]],
  priv:[
    [T("1. Who this notice is from","1. De qui vient cet avis","1. Ki moun avi sa a soti"),[
      T("Clavis is made by {NAME}, its owner under its licence. Questions about this notice: {CONTACT}.",
        "Clavis est réalisé par {NAME}, qui en est propriétaire selon sa licence. Pour toute question sur cet avis : {CONTACT}.",
        "Se {NAME} ki fè Clavis, li menm ki mèt li dapre lisans li. Pou kesyon sou avi sa a: {CONTACT}.")]],
    [T("2. What Clavis keeps, and where","2. Ce que Clavis garde, et où","2. Sa Clavis kenbe, ak ki kote"),[
      T("What you do in Clavis stays on the device you use it on: your searches and the pages you visit (History), what you keep (the Library, and pages and topics taken offline), what waits on your desk, your notes, thoughts and sources, your display choices and settings, the sites you pin, your answer to these terms, and your sign-in record.",
        "Ce que vous faites dans Clavis reste sur l’appareil où vous l’utilisez : vos recherches et les pages que vous visitez (Historique), ce que vous gardez (la Bibliothèque, et les pages et sujets emportés hors ligne), ce qui attend sur votre bureau, vos notes, pensées et sources, vos choix d’affichage et vos réglages, les sites que vous épinglez, votre réponse à ces conditions, et votre fiche de connexion.",
        "Sa ou fè nan Clavis rete sou aparèy kote w ap sèvi avè l la: rechèch ou ak paj ou vizite yo (Istorik), sa ou kenbe (Bibliyotèk la, ak paj ak sijè ou pran pou san entènèt), sa k ap tann sou biwo ou, nòt ou, panse ou ak sous ou, chwa afichaj ou ak paramèt ou, sit ou estake yo, repons ou bay pou kondisyon sa yo, ak dosye koneksyon ou."),
      T("In a browser, in the page's own storage; in the computer apps, in the app's own storage, with a few small files of its own (the window's size, links handed to a Clavis already open, kept for two minutes, and a log of problems); on a phone or tablet, in the app's own storage. None of it is sent to its maker.",
        "Dans un navigateur, dans le stockage propre à la page ; dans les applications pour ordinateur, dans le stockage propre à l’application, avec quelques petits fichiers à elle (la taille de la fenêtre, les liens confiés à un Clavis déjà ouvert, gardés deux minutes, et un journal des problèmes) ; sur un téléphone ou une tablette, dans le stockage propre à l’application. Rien de tout cela n’est envoyé à son auteur.",
        "Nan yon navigatè, nan pwòp depo paj la; nan aplikasyon pou òdinatè yo, nan pwòp depo aplikasyon an, ak kèk ti fichye pa li (gwosè fenèt la, lyen yo bay yon Clavis ki deja louvri, ki rete de minit, ak yon jounal pwoblèm); sou yon telefòn oswa yon tablèt, nan pwòp depo aplikasyon an. Anyen nan sa pa voye bay moun ki fè l la.")]],
    [T("3. Sealed with your password","3. Scellé par votre mot de passe","3. Sele ak modpas ou"),[
      T("With a sign-in on this device, everything Clavis keeps is sealed (AES-GCM) under a 256-bit key of its own, itself sealed by your password (stretched with PBKDF2 and SHA-256, at least 600,000 rounds) and by ten recovery words. Only its look and a few marks of its own (such as whether the guided tour was shown) stay plain, never what you search, keep or write. The keys are held only in memory, never written anywhere, and Clavis locks itself after a quarter of an hour untouched, or the time you choose. Without a sign-in, Clavis opens as a guest and keeps what it keeps unsealed. If every way back in is lost, no one can open what is sealed. A sealed backup carries everything to another device, sealed with a password you choose.",
        "Avec une connexion sur cet appareil, tout ce que Clavis garde est scellé (AES-GCM) sous une clé de 256 bits qui lui est propre, elle-même scellée par votre mot de passe (étiré par PBKDF2 et SHA-256, au moins 600 000 tours) et par dix mots de récupération. Seuls son apparence et quelques repères à lui (par exemple si la visite guidée a été montrée) restent en clair, jamais ce que vous cherchez, gardez ou écrivez. Les clés ne sont tenues qu’en mémoire, jamais écrites nulle part, et Clavis se verrouille après un quart d’heure sans être touché, ou le temps que vous choisissez. Sans connexion, Clavis s’ouvre en invité et garde ce qu’il garde sans le sceller. Si tous les moyens de rentrer sont perdus, personne ne peut ouvrir ce qui est scellé. Une sauvegarde scellée emporte tout vers un autre appareil, scellée par un mot de passe que vous choisissez.",
        "Lè gen yon koneksyon sou aparèy sa a, tout sa Clavis kenbe sele (AES-GCM) anba yon kle 256 bit ki pa l, epi kle sa a li menm sele ak modpas ou (ki lonje ak PBKDF2 ak SHA-256, omwen 600 000 fwa) ak dis mo rekiperasyon. Se sèlman aparans li ak kèk ti mak pa l (tankou si yo te montre vizit gide a) ki rete klè, janm sa ou chèche, sa ou kenbe oswa sa ou ekri. Kle yo rete nan memwa sèlman, yo pa janm ekri okenn kote, epi Clavis fèmen tèt li apre yon ka èdtan san moun pa manyen l, oswa tan ou chwazi a. San koneksyon, Clavis louvri kòm envite epi li kenbe sa l kenbe san sele. Si tout fason pou antre ankò pèdi, pèsonn pa ka louvri sa ki sele. Yon kopi sekou sele pote tout bagay sou yon lòt aparèy, sele ak yon modpas ou chwazi.")]],
    [T("4. When Clavis goes online","4. Quand Clavis va en ligne","4. Ki lè Clavis ale sou entènèt"),[
      T("Only when you ask, and only for that request:","Seulement quand vous le demandez, et seulement pour cette demande :","Sèlman lè ou mande l, e sèlman pou demann sa a:"),
      {ul:[
        T("A search: the sources that answer that kind of search, such as Wikipedia and Wikidata, DuckDuckGo's instant answers, Marginalia, OpenAlex, Crossref, Semantic Scholar, Europe PMC, PubMed, DOAJ, DBLP, ORCID, Open Library, the Internet Archive, OpenStreetMap, Photon and OSRM for places and routes, Open-Meteo for the weather, Frankfurter and ExchangeRate-API for currencies, Nager.Date for holidays, Wiktionary, Tatoeba, MyMemory and Apertium for words and translation, Stack Exchange, Hacker News, GitHub, GDELT, Openverse, Wikimedia Commons and SepiaSearch.",
          "Une recherche : les sources qui répondent à ce genre de recherche, comme Wikipédia et Wikidata, les réponses instantanées de DuckDuckGo, Marginalia, OpenAlex, Crossref, Semantic Scholar, Europe PMC, PubMed, DOAJ, DBLP, ORCID, Open Library, l’Internet Archive, OpenStreetMap, Photon et OSRM pour les lieux et les itinéraires, Open-Meteo pour la météo, Frankfurter et ExchangeRate-API pour les devises, Nager.Date pour les jours fériés, Wiktionary, Tatoeba, MyMemory et Apertium pour les mots et la traduction, Stack Exchange, Hacker News, GitHub, GDELT, Openverse, Wikimedia Commons et SepiaSearch.",
          "Yon rechèch: sous ki reponn kalite rechèch sa a, tankou Wikipedya ak Wikidata, repons enstantane DuckDuckGo, Marginalia, OpenAlex, Crossref, Semantic Scholar, Europe PMC, PubMed, DOAJ, DBLP, ORCID, Open Library, Internet Archive, OpenStreetMap, Photon ak OSRM pou kote ak wout, Open-Meteo pou tan an, Frankfurter ak ExchangeRate-API pou lajan, Nager.Date pou jou ferye, Wiktionary, Tatoeba, MyMemory ak Apertium pou mo ak tradiksyon, Stack Exchange, Hacker News, GitHub, GDELT, Openverse, Wikimedia Commons ak SepiaSearch."),
        T("A page you open: that page's own site, as in any browser.","Une page que vous ouvrez : le site de cette page, comme dans tout navigateur.","Yon paj ou louvri: pwòp sit paj sa a, tankou nan nenpòt navigatè."),
        T("A source you add: Brave Search, OpenAlex or Marginalia with your own key, or a SearXNG server you name.","Une source que vous ajoutez : Brave Search, OpenAlex ou Marginalia avec votre propre clé, ou un serveur SearXNG que vous indiquez.","Yon sous ou ajoute: Brave Search, OpenAlex oswa Marginalia ak pwòp kle pa w, oswa yon sèvè SearXNG ou bay non l."),
        T("Suggestions from Wikipedia as you type: only if you turn them on (they are off at first).","Les suggestions de Wikipédia pendant la frappe : seulement si vous les activez (elles sont désactivées au départ).","Sijesyon Wikipedya pandan w ap tape: sèlman si ou limen yo (yo etenn okòmansman)."),
        T("Your email address: to Crossref and OpenAlex, only if you give it for their polite pool (none is given at first).","Votre adresse e-mail : à Crossref et à OpenAlex, seulement si vous la donnez pour leur « polite pool » (aucune n’est donnée au départ).","Adrès imèl ou: bay Crossref ak OpenAlex, sèlman si ou bay li pou « polite pool » yo (pa gen okenn ki bay okòmansman)."),
        T("Scriba, on the Desk, the first time you dictate or add slides from a PDF: its speech engine and its PDF reader from jsDelivr, and its speech model from Hugging Face, fetched once and then kept on this device.",
          "Scriba, sur le Bureau, la première fois que vous dictez ou ajoutez les diapositives d’un PDF : son moteur vocal et son lecteur de PDF depuis jsDelivr, et son modèle vocal depuis Hugging Face, téléchargés une fois puis gardés sur cet appareil.",
          "Scriba, sou Biwo a, premye fwa ou dikte oswa ou ajoute diapositiv ki soti nan yon PDF: motè vwa li ak lektè PDF li soti nan jsDelivr, ak modèl vwa li soti nan Hugging Face, yo telechaje yon sèl fwa epi yo rete sou aparèy sa a."),
        T("Check every source (in Status): one test question to each source, only when you press it.","Contrôler chaque source (dans Statut) : une question d’essai à chaque source, seulement quand vous appuyez dessus.","Tcheke chak sous (nan Estati): yon kesyon tès pou chak sous, sèlman lè ou peze l."),
        T("Check, in Travel (the country the fare sites see): one request to Cloudflare, only when you press it. Clavis reads only the country in its answer and keeps nothing of it.",
          "Vérifier, dans Voyages (le pays que voient les sites de tarifs) : une requête à Cloudflare, seulement quand vous appuyez dessus. Clavis ne lit que le pays dans sa réponse et n’en garde rien.",
          "Verifye, nan Vwayaj (peyi sit pri yo wè): yon sèl demann bay Cloudflare, sèlman lè ou peze l. Clavis li sèlman peyi a nan repons li epi li pa kenbe anyen ladan l.")]},
      T("Clavis's own requests carry no cookies, and tell a site where they come from, never the page. Each service handles what it receives under its own privacy policy. With Stay offline on (in Status), Clavis asks no source: it searches only what this device keeps.",
        "Les requêtes de Clavis ne portent aucun cookie, et disent à un site d’où elles viennent, jamais la page. Chaque service traite ce qu’il reçoit selon sa propre politique de confidentialité. Avec Rester hors ligne activé (dans Statut), Clavis n’interroge aucune source : il cherche seulement dans ce que garde cet appareil.",
        "Pwòp demann Clavis yo pa pote okenn cookie, epi yo di yon sit ki kote yo soti, janm paj la. Chak sèvis jere sa li resevwa dapre pwòp politik vi prive pa l. Lè Rete san entènèt limen (nan Estati), Clavis pa mande okenn sous: li chèche sèlman nan sa aparèy sa a kenbe.")]],
    [T("5. Trackers","5. Traqueurs","5. Swivè"),[
      T("Clavis takes the tracking and affiliate marks off links before a page is opened or kept. A private window keeps nothing: no history, no cookies, no cache.",
        "Clavis retire des liens les marques de pistage et d’affiliation avant qu’une page soit ouverte ou gardée. Une fenêtre privée ne garde rien : ni historique, ni cookies, ni cache.",
        "Clavis retire mak swivi ak mak afilyasyon nan lyen yo anvan yo louvri oswa kenbe yon paj. Yon fenèt prive pa kenbe anyen: pa gen istorik, pa gen cookie, pa gen kach."),
      T("Travel opens fare sites, airlines and trains in private tabs (a private view on a phone or tablet) unless you turn them off: they keep no history and no cookies, so a site cannot recognise a search you repeat. Where a device cannot keep one apart, Travel says so and the site opens as usual.",
        "Voyages ouvre les sites de tarifs, les compagnies et les trains dans des onglets privés (une vue privée sur un téléphone ou une tablette), sauf si vous les désactivez : ils ne gardent ni historique ni cookies, si bien qu’un site ne peut pas reconnaître une recherche que vous refaites. Là où un appareil ne peut pas en tenir un à part, Voyages le dit et le site s’ouvre comme d’habitude.",
        "Vwayaj louvri sit pri, konpayi ak tren nan onglè prive (yon vi prive sou yon telefòn oswa yon tablèt) sòf si ou etenn yo: yo pa kenbe ni istorik ni cookie, kidonk yon sit pa ka rekonèt yon rechèch ou refè. Kote yon aparèy pa ka kenbe youn apa, Vwayaj di sa epi sit la louvri kòm dabitid.")]],
    [T("6. Your choices","6. Vos choix","6. Chwa ou"),[
      T("Its maker holds no data about you from Clavis, so it is all in your hands on your device: see it, export your library, save a sealed backup, forget a search or anything you kept. For data an outside service holds, ask that service.",
        "Son auteur ne détient aucune donnée sur vous venant de Clavis : tout est donc entre vos mains, sur votre appareil. Vous pouvez la voir, exporter votre bibliothèque, faire une sauvegarde scellée, oublier une recherche ou tout ce que vous avez gardé. Pour les données qu’un service extérieur détient, adressez-vous à ce service.",
        "Moun ki fè l la pa kenbe okenn done sou ou ki soti nan Clavis, kidonk tout bagay nan men ou sou aparèy ou: wè yo, ekspòte bibliyotèk ou, fè yon kopi sekou sele, bliye yon rechèch oswa nenpòt bagay ou te kenbe. Pou done yon sèvis deyò kenbe, mande sèvis sa a.")]],
    [T("7. Children","7. Enfants","7. Timoun"),[
      T("Clavis is not made for children under {AGE}.","Clavis n’est pas fait pour les enfants de moins de {AGE}.","Clavis pa fèt pou timoun ki poko gen {AGE}.")]],
    [T("8. Changes","8. Changements","8. Chanjman"),[
      T("A new version of this notice comes with a new build of Clavis, with its date, and Clavis asks again.",
        "Une nouvelle version de cet avis arrive avec une nouvelle version de Clavis, avec sa date, et Clavis vous redemande votre accord.",
        "Yon nouvo vèsyon avi sa a vini ak yon nouvo vèsyon Clavis, ak dat li, epi Clavis mande ou ankò.")]]],
  /* the licence's own IN PLAIN WORDS, for French and Kreyòl (in English the notice itself is shown, plain words and all) */
  plain:[
    T("Clavis belongs to {NAME} alone. Only the owner may use, copy, share, sell, change or remove any part of it.",
      "Clavis appartient uniquement à {NAME}. Seul le propriétaire peut utiliser, copier, partager, vendre, modifier ou retirer une quelconque partie de Clavis.",
      "Clavis se pou {NAME} sèlman. Se mèt li sèlman ki ka sèvi avè l, kopye l, pataje l, vann li, chanje l oswa retire nenpòt pati ladan l."),
    T("Anyone else needs a permission from the owner first. Seeing the code, holding a copy, or paying for one gives no right.",
      "Toute autre personne doit d’abord obtenir une autorisation du propriétaire. Voir le code, détenir une copie ou en payer une ne donne aucun droit.",
      "Nenpòt lòt moun bezwen yon pèmisyon mèt la anvan. Wè kòd la, gen yon kopi, oswa peye pou youn pa bay okenn dwa."),
    T("A permission is valid only if it is a file signed with the owner's key, or a written message from the owner.",
      "Une autorisation n’est valable que si c’est un fichier signé avec la clé du propriétaire, ou un message écrit du propriétaire.",
      "Yon pèmisyon valab sèlman si se yon fichye ki siyen ak kle mèt la, oswa yon mesaj ekri mèt la voye."),
    T("A permission names one person, allows only what it says, and cannot be passed on.",
      "Une autorisation nomme une seule personne, ne permet que ce qu’elle dit, et ne peut pas être transmise.",
      "Yon pèmisyon bay non yon sèl moun, li pèmèt sèlman sa li di, epi yo pa ka pase l bay lòt moun."),
    T("The owner may withdraw a permission at any time, for any reason. It also ends at once if its terms are broken.",
      "Le propriétaire peut retirer une autorisation à tout moment, pour n’importe quelle raison. Elle prend aussi fin aussitôt si ses conditions ne sont pas respectées.",
      "Mèt la ka retire yon pèmisyon nenpòt lè, pou nenpòt rezon. Li fini tousuit tou si yo pa respekte kondisyon li yo."),
    T("When a permission ends, stop using Clavis and delete every copy, backups included.",
      "Quand une autorisation prend fin, cessez d’utiliser Clavis et supprimez toutes les copies, sauvegardes comprises.",
      "Lè yon pèmisyon fini, sispann sèvi ak Clavis epi efase tout kopi, kopi sekou yo tou."),
    T("A copy the owner gave you as a gift comes with a permission to use it. If anyone else gave you a copy and you hold no permission, do not open it: delete it, or ask the owner. Deleting a copy never needs a permission.",
      "Une copie que le propriétaire vous a offerte s’accompagne d’une autorisation de l’utiliser. Si quelqu’un d’autre vous a donné une copie et que vous n’avez aucune autorisation, ne l’ouvrez pas : supprimez-la, ou demandez au propriétaire. Supprimer une copie ne demande jamais d’autorisation.",
      "Yon kopi mèt la ba ou kòm kado vini ak yon pèmisyon pou sèvi avè l. Si se yon lòt moun ki ba ou yon kopi e ou pa gen okenn pèmisyon, pa louvri l: efase l, oswa mande mèt la. Ou pa janm bezwen pèmisyon pou efase yon kopi."),
    T("What you make with Clavis, such as your own notes, lists and writing, is yours.",
      "Ce que vous faites avec Clavis, comme vos propres notes, listes et écrits, est à vous.",
      "Sa ou fè ak Clavis, tankou pwòp nòt ou, lis ou ak sa ou ekri, se pou ou."),
    T("A copy that is not one of the owner's releases, or that has been changed, is not genuine. It may be harmful: do not run it.",
      "Une copie qui n’est pas l’une des versions publiées par le propriétaire, ou qui a été modifiée, n’est pas authentique. Elle peut être dangereuse : ne la lancez pas.",
      "Yon kopi ki pa youn nan vèsyon mèt la pibliye, oswa yo te chanje, pa otantik. Li ka danjere: pa lanse l."),
    T("To ask for a permission, write to the owner. Say who you are, which app you mean, and what you would like to do with it.",
      "Pour demander une autorisation, écrivez au propriétaire. Dites qui vous êtes, de quelle application il s’agit, et ce que vous aimeriez en faire.",
      "Pou mande yon pèmisyon, ekri mèt la. Di ki moun ou ye, ki aplikasyon ou vle di, ak sa ou ta renmen fè avè l.")]};};
if(typeof document==="undefined")return;   /* tools/terms_txt.js reads the texts alone */

var h=LV.h,$=LV.$,UI=LV.ui;
function name(){return LV.AUTHOR||"";}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}
function blank(s){return '<span class="cvt-blank">'+esc(s)+'</span>';}
function contact(){return CONTACT0?'<b>'+esc(CONTACT0)+'</b>':blank(T("the contact its maker adds","le contact que son auteur ajoutera","kontak moun ki fè l la va ajoute a"));}
function fill(s){return esc(s).replace(/\{NAME\}/g,function(){return '<b class="cvt-name">'+esc(name())+'</b>';}).replace(/\{CONTACT\}/g,function(){return contact();})
  .replace(/\{AGE\}/g,function(){return blank(T("the age the lawyer sets","l’âge que fixera l’avocat","laj avoka a va fikse a"));});}
function block(b){return typeof b==="string"?"<p>"+fill(b)+"</p>":"<ul>"+b.ul.map(function(x){return "<li>"+fill(x)+"</li>";}).join("")+"</ul>";}
function doc(list){return list.map(function(x,i){return '<div class="cvt-sec" data-i="'+i+'"><h3>'+fill(x[0])+'</h3>'+x[1].map(block).join("")+'</div>';}).join("");}
/* in every language but English, a line to say which text applies */
function tr(){return LV.lang()==="en"?"":'<p class="cvt-tr">'+esc(T("","Ce texte est une traduction : là où il diffère de l’anglais, c’est l’anglais qui s’applique.","Tèks sa a se yon tradiksyon: kote li pa menm ak tèks angle a, se tèks angle a ki aplike.",LV.w("This text is a translation: where it differs from the English, the English applies.")))+'</p>';}
var RF='<i class="cvt-rf"><u>'+"@RF@"+'</u><span class="cvt-ar" aria-hidden="true">→</span></i>';
function shorts(X){return '<div class="cvt-shorts">'+X.short.map(function(x,i){return '<button class="cvt-sc" type="button" data-sc="'+i+'"><span class="cvt-em" aria-hidden="true">'+x[0]+'</span><span><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span>'+
  RF.replace("@RF@",esc(T("Read it in full","Lire en entier","Li tout tèks la")))+'</span></button>';}).join("")+'</div>'+
  '<p class="cvt-more">'+esc(T("In short is a summary. The full Terms of use and the full Privacy notice are in the two tabs above: please read them before you agree.","En bref n’est qu’un résumé. Les Conditions d’utilisation et l’Avis de confidentialité complets sont dans les deux onglets ci-dessus : veuillez les lire avant d’accepter.","An kout se yon rezime sèlman. Kondisyon itilizasyon yo ak Avi sou vi prive a an antye nan de onglè anlè yo: tanpri li yo anvan ou dakò."))+'</p>';}

/* ---------- the licence, from LICENCE.txt (carried in the page): laid out as a document, as Ingenium lays out its own ---------- */
function licenceHtml(txt){var out=[],para=[],item=null,rule=/^={8,}$/;
  function flush(){if(item){out.push(item.t==="li"?'<li>'+esc(item.s)+'</li>':item.t==="cl"?'<p class="cvt-cl"><b>'+esc(item.n)+'</b> '+esc(item.s)+'</p>':'<p class="cvt-ll"><b>'+esc(item.n)+'</b> '+esc(item.s)+'</p>');item=null;}
    if(para.length){out.push('<p>'+esc(para.join(" "))+'</p>');para=[];}}
  var lines=String(txt||"").replace(/\r/g,"").split("\n"),inList=false,head=0;
  for(var i=0;i<lines.length;i++){var L=lines[i],t=L.trim();
    if(!t){flush();continue;}
    if(rule.test(t)){flush();continue;}
    if(head<2&&i<3){out.push(head===0?'<p class="cvt-lic-name">'+esc(t)+'</p>':'<p class="cvt-lic-copy">'+esc(t)+'</p>');head++;continue;}
    var bullet=/^\s*•\s+(.*)$/.exec(L),clause=/^(\d+\.\d+)\s+(.*)$/.exec(L),letter=/^\s{2}(\([a-z]+\))\s+(.*)$/.exec(L),sec=/^(\d+)\.\s+([A-Z][A-Z ,'’]+)$/.exec(t);
    if(bullet){flush();if(!inList){out.push('<ul class="cvt-lic-plain">');inList=true;}item={t:"li",s:bullet[1]};continue;}
    if(inList&&/^\s{4}\S/.test(L)&&item&&item.t==="li"){item.s+=" "+t;continue;}
    if(inList){flush();out.push("</ul>");inList=false;}
    if(sec){flush();out.push('<h4 class="cvt-lic-sec">'+esc(sec[1]+". "+sec[2])+'</h4>');continue;}
    if(/^(PART [A-Z]\.|IN PLAIN WORDS|OWNERSHIP, LICENCE AND PERMISSIONS)/.test(t)){flush();out.push('<h4 class="cvt-lic-part">'+esc(t)+'</h4>');continue;}
    if(clause){flush();item={t:"cl",n:clause[1],s:clause[2]};continue;}
    if(letter){flush();item={t:"ll",n:letter[1],s:letter[2]};continue;}
    if(item&&/^\s+\S/.test(L)){item.s+=" "+t;continue;}
    if(item)flush();
    para.push(t);}
  flush();if(inList)out.push("</ul>");return '<div class="cvt-lic">'+out.join("")+'</div>';}
function licence(into){var X=LV.termsText(),fr=LV.lang()!=="en";
  var top=fr?'<div class="cvt-sec" data-i="0"><h3>'+esc(T("In plain words","En termes simples","An mo senp"))+'</h3><ul>'+X.plain.map(function(s){return "<li>"+fill(s)+"</li>";}).join("")+'</ul>'+
    '<p class="cvt-tr">'+esc(T("","Ce résumé vous aide à lire la licence. La licence elle-même suit, en anglais, la langue dans laquelle elle s’applique.","Rezime sa a ede ou li lisans lan. Lisans lan li menm vini apre, an angle, lang kote li aplike a.",LV.w("This summary helps you read the licence. The licence itself follows, in English, the language in which it applies.")))+'</p></div>':"";
  into.innerHTML=top+'<div class="cvt-sec cvt-whole" data-i="1"><h3>'+esc(T("The whole notice","La licence en entier","Lisans lan an antye"))+'</h3><p class="cvt-wait">'+esc(T("Opening the licence…","Ouverture de la licence…","N ap louvri lisans lan…"))+'</p></div>';
  var w=into.querySelector(".cvt-whole");
  LV.res("licence.txt").then(function(txt){if(!w.isConnected)return;var p=w.querySelector(".cvt-wait");if(p)p.remove();w.insertAdjacentHTML("beforeend",licenceHtml(txt));},
    function(){var p=w.querySelector(".cvt-wait");if(p)p.textContent=T("The whole licence is in LICENCE.txt, beside the app.","La licence entière se trouve dans LICENCE.txt, à côté de l’application.","Tout lisans lan nan LICENCE.txt, bò kote aplikasyon an.");});}

/* ---------- the record: kept on this device only ---------- */
var SAID=null;   /* the answer given in this window, should the device refuse to keep it */
function rec(){var r=null;try{r=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){r=null;}if(!r||typeof r!=="object"||!r.v)r=SAID;return r;}
function agreed(){var r=rec();return !!(r&&+r.v>=TERMS_V);}
function keep(){var r={v:TERMS_V,at:new Date().toISOString(),build:String(LV.BUILD||""),ed:LV.ED&&LV.ED.key?LV.ED.key:"full"};SAID=r;
  try{localStorage.setItem(KEY,JSON.stringify(r));}catch(e){}LV.emit("terms",r);return r;}
function when(iso){var d=new Date(iso);if(isNaN(d))return "";return LV.date(d,{day:"numeric",month:"long",year:"numeric"})+T(" at "," à "," a ")+LV.time(d);}

/* ---------- the sheet ---------- */
var veil=null,VIEW="short",TICK=false,ST="sheet",FROM=null,DOWN=[];
function hold(on){/* while the sheet stands, nothing behind it takes the keyboard or the pointer (the lock's own door, kept in the page
     while hidden, is left free: should Clavis lock itself over the sheet, its password must still be typed) */
  if(on){DOWN=[];[].forEach.call(document.body.children,function(e){if(e===veil||e.id==="cvLockDoor"||e.id==="cv-ed-terms"||(e.classList&&(e.classList.contains("toast")||e.classList.contains("cv-tip")))||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LINK)$/.test(e.tagName))return;
    if(!e.inert){e.inert=true;DOWN.push(e);}});}
  else{DOWN.forEach(function(e){try{e.inert=false;}catch(x){}});DOWN=[];}}
function body(t){var X=LV.termsText();return t==="terms"?tr()+doc(X.terms):t==="privacy"?tr()+doc(X.priv):shorts(X);}
function paintSheet(){var s=veil.firstChild,X=LV.termsText();ST="sheet";
  var tabs=[["short",T("In short","En bref","An kout")],["terms",T("Terms of use","Conditions d’utilisation","Kondisyon itilizasyon")],["privacy",T("Privacy notice","Avis de confidentialité","Avi sou vi prive")]];
  s.innerHTML='<p class="cvt-kick">'+esc(T("BEFORE YOU BEGIN","AVANT DE COMMENCER","ANVAN OU KÒMANSE"))+'</p>'+
    '<h2 id="cvt-h">'+esc(T("Clavis’s terms","Les conditions de Clavis","Kondisyon Clavis yo"))+'</h2>'+
    '<p class="cvt-by">'+esc(T("Designed and built by ","Conçu et réalisé par ","Konsepsyon ak fabrikasyon: "))+'<b class="cvt-name">'+esc(name())+'</b></p>'+
    '<p class="cvt-lede">'+esc(T("Please read them before you begin. Clavis asks once, and again only when they change.","Veuillez les lire avant de commencer. Clavis le demande une fois, puis seulement quand elles changent.","Tanpri li yo anvan ou kòmanse. Clavis mande sa yon sèl fwa, epi ankò sèlman lè yo chanje."))+'</p>'+
    '<div class="seg cvt-tabs" role="tablist" aria-label="'+esc(T("Clavis’s terms","Les conditions de Clavis","Kondisyon Clavis yo"))+'">'+tabs.map(function(x){var on=VIEW===x[0];
      return '<button class="key small" type="button" role="tab" data-tab="'+x[0]+'" aria-selected="'+on+'" aria-pressed="'+on+'">'+esc(x[1])+'</button>';}).join("")+'</div>'+
    '<div class="cvt-read" id="cvt-read" tabindex="0" role="tabpanel">'+body(VIEW)+'</div>'+
    '<p class="cvt-small">'+esc(X.version+T(". Your answer is kept on this device only; the terms stay in About Clavis.",". Votre réponse n’est gardée que sur cet appareil ; les conditions restent dans À propos de Clavis.",". Repons ou rete sou aparèy sa a sèlman; kondisyon yo rete nan Apropo Clavis."))+'</p>'+
    '<label class="switch cvt-tick"><input type="checkbox" id="cvt-tick"'+(TICK?" checked":"")+'><span class="track" aria-hidden="true"></span><span>'+esc(T("I have read and agree to the Terms of use and the Privacy notice.","J’ai lu et j’accepte les Conditions d’utilisation et l’Avis de confidentialité.","Mwen li epi mwen dakò ak Kondisyon itilizasyon yo ak Avi sou vi prive a."))+'</span></label>'+
    '<div class="cvt-acts"><button class="key cvt-no" type="button" id="cvt-no">'+esc(T("Decline","Refuser","Refize"))+'</button><button class="key primary cvt-agree" type="button" id="cvt-yes"'+(TICK?"":" disabled")+'>'+esc(T("I agree","J’accepte","Mwen dakò"))+'</button></div>';
  [].forEach.call(s.querySelectorAll("[data-tab]"),function(b){b.addEventListener("click",function(){tab(b.getAttribute("data-tab"));});});
  wireShorts();
  $("cvt-tick").addEventListener("change",function(){TICK=this.checked;$("cvt-yes").disabled=!TICK;});
  $("cvt-no").addEventListener("click",function(){TICK=false;paintDeclined();});
  $("cvt-yes").addEventListener("click",function(){if(!TICK)return;keep();close();});}
/* a line of In short opens its section with a way back (FROM: the card pressed and where In short stood); a tab pressed drops it */
function tab(t,at,from){VIEW=t;FROM=from||null;var s=veil.firstChild,r=$("cvt-read");
  [].forEach.call(s.querySelectorAll("[data-tab]"),function(o){var on=o.getAttribute("data-tab")===t;o.setAttribute("aria-selected",String(on));o.setAttribute("aria-pressed",String(on));});
  r.innerHTML=(FROM?'<div class="cvt-backbar"><button class="key small" type="button" id="cvt-back"><span class="cvt-ar" aria-hidden="true">←</span>'+esc(T("Back to In short","Retour à En bref","Retounen nan An kout"))+'</button></div>':'')+body(t);
  r.scrollTop=0;wireShorts();
  if(FROM)$("cvt-back").addEventListener("click",backShort);
  if(at!=null){var sec=r.querySelector('.cvt-sec[data-i="'+at+'"]'),bar=r.querySelector(".cvt-backbar");
    if(sec){r.scrollTop=Math.max(0,sec.offsetTop-(bar?bar.offsetHeight:0)-6);sec.classList.add("lit");setTimeout(function(){sec.classList.remove("lit");},1600);}}}
function backShort(){var f=FROM;if(!f)return;tab("short");var r=$("cvt-read"),c=r.querySelector('[data-sc="'+f.i+'"]');r.scrollTop=f.top;
  if(c){try{c.focus({preventScroll:true});}catch(e){}c.classList.add("was");setTimeout(function(){c.classList.remove("was");},1400);}}
function wireShorts(){var X=LV.termsText();[].forEach.call(veil.querySelectorAll("[data-sc]"),function(b){b.addEventListener("click",function(){var i=+b.getAttribute("data-sc"),x=X.short[i];tab(x[3],x[4],{i:i,top:$("cvt-read").scrollTop});});});}
function paintDeclined(){var s=veil.firstChild;ST="declined";FROM=null;
  s.innerHTML='<p class="cvt-kick">'+esc(T("DECLINED","REFUSÉ","REFIZE"))+'</p><h2 id="cvt-h">'+esc(T("Clavis stays closed","Clavis reste fermé","Clavis rete fèmen"))+'</h2>'+
    '<p class="cvt-said">'+esc(T("Clavis opens only once its terms are agreed to. Nothing on this device was changed or sent anywhere. You can read the terms again at any time, and agree when you are ready.",
      "Clavis ne s’ouvre qu’une fois ses conditions acceptées. Rien n’a été modifié sur cet appareil ni envoyé nulle part. Vous pouvez relire les conditions à tout moment, et les accepter quand vous le souhaitez.",
      "Clavis louvri sèlman lè yon moun dakò ak kondisyon li yo. Anyen pa chanje sou aparèy sa a, e anyen pa voye okenn kote. Ou ka li kondisyon yo ankò nenpòt lè, epi dakò lè ou pare."))+'</p>'+
    '<div class="cvt-acts"><button class="key primary cvt-agree" type="button" id="cvt-again">'+esc(T("Read the terms again","Relire les conditions","Li kondisyon yo ankò"))+'</button></div>';
  $("cvt-again").addEventListener("click",function(){VIEW="terms";TICK=false;paintSheet();focusFirst();});focusFirst();}
function focusFirst(){var s=veil&&veil.firstChild;if(!s)return;var f=s.querySelector('[aria-selected="true"]')||s.querySelector(".cvt-acts .key");try{if(f)f.focus({preventScroll:true});}catch(e){}}
function shown(id){var e=document.getElementById(id);return !!(e&&!e.hidden&&e.isConnected);}
/* the keys, caught before anything else in the page hears them: Escape goes back to In short (the sheet itself cannot be put aside),
   Tab stays within the sheet, and no key reaches what stands behind it (the search's /, the tabs' shortcuts) */
function keys(e){if(!veil||shown("cvLockDoor")||shown("cv-ed-terms"))return;var t=e.target;if(t&&t!==document.body&&t!==document.documentElement&&t!==document&&t!==window&&!veil.contains(t))return;
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(ST==="sheet"&&FROM)backShort();return;}
  if(e.key==="Tab"){var s=veil.firstChild,f=[].filter.call(s.querySelectorAll("button,input,[tabindex='0']"),function(x){return !x.disabled&&x.offsetParent!==null;});
    if(f.length){var i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&(i===-1||i===f.length-1)){e.preventDefault();f[0].focus();}}}
  e.stopPropagation();}
function open(){if(veil||agreed())return;VIEW="short";TICK=false;FROM=null;
  veil=h("div.cvt-veil",{id:"cvt-veil"},h("section.cvt-sheet",{role:"dialog","aria-modal":"true","aria-labelledby":"cvt-h"}));
  document.body.appendChild(veil);hold(true);paintSheet();window.addEventListener("keydown",keys,true);setTimeout(focusFirst,30);}
LV.on("settings",function(k){if(k==="lang"&&veil){if(ST==="sheet")paintSheet();else paintDeclined();}});
function close(){if(!veil)return;window.removeEventListener("keydown",keys,true);hold(false);var v=veil;veil=null;
  function gone(){v.remove();var q=$("q");try{if(q&&window.matchMedia("(min-width:721px)").matches)q.focus({preventScroll:true});}catch(e){}}
  if(LV.still()){gone();return;}v.classList.add("cvt-leaving");setTimeout(gone,Math.round(220*(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dur"))||1)));}

/* ---------- when to ask: once nothing else stands at the front (the door, the committee's card, the guided tour, the lock) ---------- */
function busy(){return shown("door")||shown("cv-ed-terms")||shown("cvLockDoor")||!!document.querySelector("body > .tour-card,body > .tour-ring");}
var watching=null;
function ask(){if(agreed()||veil||watching)return;
  /* the sign-in's door is hidden, not taken away, when it opens (src/lock.js closeDoor): watch it too, should it stand when the rest goes */
  function tryNow(){if(agreed()||veil)return stop();if(busy()){var l=document.getElementById("cvLockDoor");if(l&&watching)watching.observe(l,{attributes:true,attributeFilter:["hidden"]});return;}
    /* a door shut for the guided tour opens it a moment later (on Home): look again before asking */
    setTimeout(function(){if(agreed()||veil)return stop();if(!busy()){stop();open();}},450);}
  function stop(){if(watching){watching.disconnect();watching=null;}}
  watching=new MutationObserver(tryNow);watching.observe(document.body,{childList:true});tryNow();}

/* ---------- About Clavis: the answer, and the three to read again ---------- */
function aboutPart(){var r=rec(),X=LV.termsText();
  var wrap=h("div.cvt-about");
  wrap.appendChild(h("p.cvt-ab-h",{text:T("TERMS AND PRIVACY","CONDITIONS ET CONFIDENTIALITÉ","KONDISYON AK VI PRIVE")}));
  var line=h("p.cvt-agreed");
  if(r&&r.at)line.innerHTML=esc(T("You agreed to these terms (","Vous avez accepté ces conditions (","Ou te dakò ak kondisyon sa yo ("))+esc(X.version)+esc(T(") on ",") le ",") nan dat "))+"<b>"+esc(when(r.at))+"</b>"+esc(T(". Kept on this device only.",". Gardé sur cet appareil seulement.",". Sa rete sou aparèy sa a sèlman."));
  else line.textContent=X.version+".";
  wrap.appendChild(line);
  var rows=h("div.cvt-rows");
  [["📜",T("Terms of use","Conditions d’utilisation","Kondisyon itilizasyon"),T("How Clavis may be used, in ten short sections.","Comment Clavis peut être utilisé, en dix courtes sections.","Kijan yo ka sèvi ak Clavis, an dis ti seksyon."),"terms"],
   ["🔒",T("Privacy notice","Avis de confidentialité","Avi sou vi prive"),T("What Clavis keeps, where, and when it goes online.","Ce que Clavis garde, où, et quand il va en ligne.","Sa Clavis kenbe, ki kote, ak ki lè li ale sou entènèt."),"privacy"],
   ["🗝️",T("The licence","La licence","Lisans lan"),T("Who owns Clavis, and what a permission allows.","À qui appartient Clavis, et ce que permet une autorisation.","Ki moun ki mèt Clavis, ak sa yon pèmisyon pèmèt."),"licence"]].forEach(function(x){
    rows.appendChild(h("button.cvt-row",{type:"button","data-open":x[3],on:{click:function(){read(x[3]);}}},[h("span.cvt-em",{"aria-hidden":"true",text:x[0]}),h("span",null,[h("b",{text:x[1]}),h("span",{text:x[2]})])]));});
  wrap.appendChild(rows);return wrap;}
function read(which){var title=which==="terms"?T("Terms of use","Conditions d’utilisation","Kondisyon itilizasyon"):which==="privacy"?T("Privacy notice","Avis de confidentialité","Avi sou vi prive"):T("The licence","La licence","Lisans lan");
  var X=LV.termsText(),well=h("div.cvt-read.cvt-reader",{tabindex:"0"});
  if(which==="licence")licence(well);else well.innerHTML=tr()+doc(which==="terms"?X.terms:X.priv);
  var back=UI.key([h("span.cvt-ar",{"aria-hidden":"true",text:"←"}),T("Back to About","Retour à À propos","Retounen nan Apropo")],function(){UI.about();},"small cvt-back-about");
  var sh=UI.sheet({title:title,cls:"cvt-reading",body:[h("p.cvt-kick",{text:T("ABOUT CLAVIS","À PROPOS DE CLAVIS","APROPO CLAVIS")}),well,h("p.cvt-small",{text:X.version+"."})],foot:[back],focus:".cvt-back-about"});
  /* Escape goes back to About, as Back to About does */
  sh.el.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();UI.about();}});}

LV.terms={version:TERMS_V,agreed:agreed,record:rec,ask:ask,open:open,aboutPart:aboutPart,read:read,licenceHtml:licenceHtml,
  state:function(){return {open:!!veil,st:ST,view:VIEW,tick:TICK,back:!!FROM};}};
})();
