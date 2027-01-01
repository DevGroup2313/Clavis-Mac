#!/usr/bin/env python3
# @@NAME_UPPER@@  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. No copying, adaptation, redistribution, reverse
# engineering or commercial use without the author's written permission.
# See LICENCE.txt. Every distributed copy carries a build marker.
"""
@@NAME@@ — desktop app (Mac and Windows), made the way Carpe Diem's is.

A thin native-window shell around the search engine. All of the app lives in
the bundled page (@@FILE@@.html); this program serves that page from this
computer only, at @@NAME@@'s own address (127.0.0.1:@@PORT@@), and shows it in
a native window with the system's own web view. Searches go out to the sources
you leave switched on; everything you keep stays in your own profile.

Run it with:   python @@FILE@@_app.py
"""

import os
import subprocess
import sys

WINDOW_TITLE = "@@NAME@@"
DEFAULT_WIDTH = 1240
DEFAULT_HEIGHT = 840
MIN_WIDTH = 380
MIN_HEIGHT = 560
APP_PORT = @@PORT@@          # @@NAME@@'s own address, as Carpe Diem has 42049: no other app answers here
BACKGROUND = "@@BG@@"


def tell_user(text, title="@@NAME@@"):
    """Say something the person will actually see: a dialog on Windows and Mac, the terminal otherwise."""
    try:
        sys.stderr.write(text if text.endswith("\n") else text + "\n")
    except Exception:
        pass
    if sys.platform.startswith("win"):
        try:
            import ctypes
            ctypes.windll.user32.MessageBoxW(0, str(text), str(title), 0x40)
            return
        except Exception:
            pass
    if sys.platform == "darwin":
        try:
            import subprocess
            body = str(text).replace("\\", "\\\\").replace('"', '\\"')
            head = str(title).replace('"', '\\"')
            subprocess.run(["osascript", "-e", 'display dialog "%s" with title "%s" buttons {"OK"} default button "OK"' % (body, head)],
                           check=False, timeout=120)
        except Exception:
            pass


# ---------------------------------------------------------------------------------------------------------------
# build 224: the words the program itself says, in @@NAME@@'s eight languages: its notes before a window opens, a page's questions,
# the Mac's own menus and the bar of the browser window. The page's words are the page's own; the program learns the language from
# it (tabs_theme, browse), keeps it beside the library (language.txt) for its next start, and starts in the computer's language when
# none is kept. A line that a language lacks is said in English.
LANGS = ("en", "fr", "ht", "es", "pt", "it", "nl", "de")
_LANG = {"now": None}
SAYS = {
    "opening": ("@@NAME@@ is still opening.\n\nIts window will appear in a moment.",
                "@@NAME@@ est encore en train de s’ouvrir.\n\nSa fenêtre va apparaître dans un instant.",
                "@@NAME@@ ap louvri toujou.\n\nFenèt li ap parèt talè.",
                "@@NAME@@ todavía se está abriendo.\n\nSu ventana aparecerá en un momento.",
                "O @@NAME@@ ainda está abrindo.\n\nA janela dele vai aparecer em um momento.",
                "@@NAME@@ si sta ancora aprendo.\n\nLa sua finestra apparirà tra un momento.",
                "@@NAME@@ is nog aan het openen.\n\nHet venster verschijnt zo.",
                "@@NAME@@ öffnet sich noch.\n\nDas Fenster erscheint gleich."),
    "held": ("@@NAME@@ cannot open, because another program is using its address on this computer (127.0.0.1:%d): %s.\n\n"
             "Quit that program, or restart the computer, then open @@NAME@@ again. Your library is safe: it stays where it is.",
             "@@NAME@@ ne peut pas s’ouvrir, parce qu’un autre programme utilise son adresse sur cet ordinateur (127.0.0.1:%d) : %s.\n\n"
             "Quittez ce programme, ou redémarrez l’ordinateur, puis rouvrez @@NAME@@. Votre bibliothèque est en sûreté : elle reste où elle est.",
             "@@NAME@@ pa ka louvri, paske yon lòt pwogram ap sèvi ak adrès li sou òdinatè sa a (127.0.0.1:%d): %s.\n\n"
             "Fèmen pwogram sa a, oswa relanse òdinatè a, epi louvri @@NAME@@ ankò. Bibliyotèk ou an sekirite: li rete kote li ye a.",
             "@@NAME@@ no puede abrirse porque otro programa está usando su dirección en este ordenador (127.0.0.1:%d): %s.\n\n"
             "Cierra ese programa, o reinicia el ordenador, y vuelve a abrir @@NAME@@. Tu biblioteca está a salvo: se queda donde está.",
             "O @@NAME@@ não pode abrir, porque outro programa está usando o endereço dele neste computador (127.0.0.1:%d): %s.\n\n"
             "Feche esse programa, ou reinicie o computador, e abra o @@NAME@@ de novo. Sua biblioteca está a salvo: fica onde está.",
             "@@NAME@@ non può aprirsi, perché un altro programma sta usando il suo indirizzo su questo computer (127.0.0.1:%d): %s.\n\n"
             "Chiudi quel programma, o riavvia il computer, poi apri di nuovo @@NAME@@. La tua biblioteca è al sicuro: resta dov’è.",
             "@@NAME@@ kan niet openen, omdat een ander programma zijn adres op deze computer gebruikt (127.0.0.1:%d): %s.\n\n"
             "Sluit dat programma, of start de computer opnieuw op, en open daarna @@NAME@@ opnieuw. Je bibliotheek is veilig: die blijft waar ze is.",
             "@@NAME@@ kann sich nicht öffnen, weil ein anderes Programm seine Adresse auf diesem Computer benutzt (127.0.0.1:%d): %s.\n\n"
             "Beende dieses Programm oder starte den Computer neu und öffne dann @@NAME@@ noch einmal. Deine Bibliothek ist sicher: Sie bleibt, wo sie ist."),
    "process": ("%s (process %d)", "%s (processus %d)", "%s (pwosesis %d)", "%s (proceso %d)", "%s (processo %d)", "%s (processo %d)",
                "%s (proces %d)", "%s (Prozess %d)"),
    "a program": ("a program", "un programme", "yon pwogram", "un programa", "um programa", "un programma", "een programma", "ein Programm"),
    "unnamed": ("a program the system did not name", "un programme que le système n’a pas nommé", "yon pwogram sistèm nan pa bay non li",
                "un programa que el sistema no ha nombrado", "um programa que o sistema não nomeou", "un programma che il sistema non ha nominato",
                "een programma dat het systeem niet noemde", "ein Programm, das das System nicht genannt hat"),
    "older": ("An older copy of @@NAME@@ is still running and would not close, so this copy cannot show its own page.\n\nQuit it from "
              "the Dock or the Task Manager (or restart the computer), then open @@NAME@@ again. Your library is safe: it stays where it is.",
              "Une copie plus ancienne de @@NAME@@ tourne encore et n’a pas voulu se fermer ; cette copie ne peut donc pas montrer sa propre "
              "page.\n\nQuittez-la depuis le Dock ou le Gestionnaire des tâches (ou redémarrez l’ordinateur), puis rouvrez @@NAME@@. Votre "
              "bibliothèque est en sûreté : elle reste où elle est.",
              "Yon kopi @@NAME@@ ki pi ansyen ap mache toujou epi li pa vle fèmen, kidonk kopi sa a pa ka montre pwòp paj pa l.\n\nFèmen li "
              "nan Dock la oswa nan Jesyonè travay la (oswa relanse òdinatè a), epi louvri @@NAME@@ ankò. Bibliyotèk ou an sekirite: li rete kote li ye a.",
              "Una copia más antigua de @@NAME@@ sigue abierta y no ha querido cerrarse, así que esta copia no puede mostrar su propia "
              "página.\n\nCiérrala desde el Dock o el Administrador de tareas (o reinicia el ordenador) y vuelve a abrir @@NAME@@. Tu biblioteca "
              "está a salvo: se queda donde está.",
              "Uma cópia mais antiga do @@NAME@@ ainda está aberta e não quis fechar, então esta cópia não pode mostrar a própria "
              "página.\n\nFeche-a pelo Dock ou pelo Gerenciador de Tarefas (ou reinicie o computador) e abra o @@NAME@@ de novo. Sua biblioteca "
              "está a salvo: fica onde está.",
              "Una copia più vecchia di @@NAME@@ è ancora aperta e non si è voluta chiudere, quindi questa copia non può mostrare la propria "
              "pagina.\n\nChiudila dal Dock o da Gestione attività (o riavvia il computer), poi apri di nuovo @@NAME@@. La tua biblioteca è al "
              "sicuro: resta dov’è.",
              "Een oudere kopie van @@NAME@@ draait nog en wilde niet sluiten, dus deze kopie kan haar eigen pagina niet tonen.\n\nSluit die "
              "via het Dock of Taakbeheer (of start de computer opnieuw op) en open daarna @@NAME@@ opnieuw. Je bibliotheek is veilig: die blijft "
              "waar ze is.",
              "Eine ältere Kopie von @@NAME@@ läuft noch und ließ sich nicht schließen, deshalb kann diese Kopie ihre eigene Seite nicht "
              "zeigen.\n\nBeende sie über das Dock oder den Task-Manager (oder starte den Computer neu) und öffne dann @@NAME@@ noch einmal. Deine "
              "Bibliothek ist sicher: Sie bleibt, wo sie ist."),
    "not own": ("@@NAME@@ is showing a page that is not its own (%s instead of build %s), because another program took its address "
                "first.\n\nClose @@NAME@@ and open it again.",
                "@@NAME@@ montre une page qui n’est pas la sienne (%s au lieu de la version %s), parce qu’un autre programme a pris son adresse "
                "avant lui.\n\nFermez @@NAME@@ et rouvrez-le.",
                "@@NAME@@ ap montre yon paj ki pa pou li (%s olye de vèsyon %s), paske yon lòt pwogram pran adrès li anvan li.\n\nFèmen "
                "@@NAME@@ epi louvri li ankò.",
                "@@NAME@@ muestra una página que no es la suya (%s en lugar de la versión %s), porque otro programa ocupó antes su "
                "dirección.\n\nCierra @@NAME@@ y vuelve a abrirlo.",
                "O @@NAME@@ está mostrando uma página que não é a dele (%s em vez da versão %s), porque outro programa ocupou o endereço "
                "antes.\n\nFeche o @@NAME@@ e abra de novo.",
                "@@NAME@@ mostra una pagina che non è la sua (%s invece della versione %s), perché un altro programma ha preso prima il suo "
                "indirizzo.\n\nChiudi @@NAME@@ e riaprilo.",
                "@@NAME@@ toont een pagina die niet de zijne is (%s in plaats van versie %s), omdat een ander programma zijn adres eerder "
                "nam.\n\nSluit @@NAME@@ en open het opnieuw.",
                "@@NAME@@ zeigt eine Seite, die nicht seine eigene ist (%s statt Version %s), weil ein anderes Programm seine Adresse zuerst "
                "belegt hat.\n\nSchließe @@NAME@@ und öffne es noch einmal."),
    "a build": ("build %s", "version %s", "vèsyon %s", "versión %s", "versão %s", "versione %s", "versie %s", "Version %s"),
    "another page": ("another page", "une autre page", "yon lòt paj", "otra página", "outra página", "un’altra pagina", "een andere pagina",
                     "eine andere Seite"),
    "no page": ("Could not find @@FILE@@.html, the page that is the whole app.\n\nKeep @@FILE@@.html beside this program, or open it on "
                "its own: it is the whole app.",
                "@@FILE@@.html, la page qui est toute l’application, est introuvable.\n\nGardez @@FILE@@.html à côté de ce programme, ou "
                "ouvrez-la seule : elle est toute l’application.",
                "Nou pa jwenn @@FILE@@.html, paj ki se tout aplikasyon an.\n\nKite @@FILE@@.html bò kote pwogram sa a, oswa louvri li pou "
                "kont li: se li ki tout aplikasyon an.",
                "No se ha encontrado @@FILE@@.html, la página que es toda la aplicación.\n\nDeja @@FILE@@.html junto a este programa, o "
                "ábrela sola: es toda la aplicación.",
                "Não foi possível encontrar @@FILE@@.html, a página que é o aplicativo inteiro.\n\nDeixe @@FILE@@.html ao lado deste "
                "programa, ou abra-a sozinha: ela é o aplicativo inteiro.",
                "@@FILE@@.html, la pagina che è tutta l’app, non è stata trovata.\n\nTieni @@FILE@@.html accanto a questo programma, o "
                "aprila da sola: è tutta l’app.",
                "@@FILE@@.html, de pagina die de hele app is, is niet gevonden.\n\nHoud @@FILE@@.html naast dit programma, of open die los: "
                "het is de hele app.",
                "@@FILE@@.html, die Seite, die die ganze App ist, wurde nicht gefunden.\n\nLass @@FILE@@.html neben diesem Programm, oder "
                "öffne sie für sich: Sie ist die ganze App."),
    "no part": ("@@NAME@@ has opened in your browser, because the part that draws its own window is missing.\n\nEverything works the same there.",
                "@@NAME@@ s’est ouvert dans votre navigateur, parce que la partie qui dessine sa propre fenêtre manque.\n\nTout y fonctionne de "
                "la même façon.",
                "@@NAME@@ louvri nan navigatè w la, paske pati ki desine pwòp fenèt li a manke.\n\nTout bagay mache menm jan an la.",
                "@@NAME@@ se ha abierto en tu navegador porque falta la parte que dibuja su propia ventana.\n\nAllí todo funciona igual.",
                "O @@NAME@@ abriu no seu navegador, porque falta a parte que desenha a janela dele.\n\nTudo funciona do mesmo jeito lá.",
                "@@NAME@@ si è aperto nel tuo browser, perché manca la parte che disegna la sua finestra.\n\nLì funziona tutto allo stesso modo.",
                "@@NAME@@ is in je browser geopend, omdat het deel dat zijn eigen venster tekent ontbreekt.\n\nDaar werkt alles hetzelfde.",
                "@@NAME@@ hat sich in deinem Browser geöffnet, weil der Teil fehlt, der sein eigenes Fenster zeichnet.\n\nDort funktioniert "
                "alles genauso."),
    "no window": ("@@NAME@@ could not open its own window on this computer, so it has opened in your browser.\n\n",
                  "@@NAME@@ n’a pas pu ouvrir sa propre fenêtre sur cet ordinateur ; il s’est donc ouvert dans votre navigateur.\n\n",
                  "@@NAME@@ pa t ka louvri pwòp fenèt li sou òdinatè sa a, kidonk li louvri nan navigatè w la.\n\n",
                  "@@NAME@@ no ha podido abrir su propia ventana en este ordenador, así que se ha abierto en tu navegador.\n\n",
                  "O @@NAME@@ não conseguiu abrir a própria janela neste computador, então abriu no seu navegador.\n\n",
                  "@@NAME@@ non è riuscito ad aprire la sua finestra su questo computer, quindi si è aperto nel tuo browser.\n\n",
                  "@@NAME@@ kon zijn eigen venster op deze computer niet openen en is daarom in je browser geopend.\n\n",
                  "@@NAME@@ konnte sein eigenes Fenster auf diesem Computer nicht öffnen und hat sich deshalb in deinem Browser geöffnet.\n\n"),
    "webview2": ("On Windows that usually means a missing Edge WebView2 runtime.\n",
                 "Sous Windows, cela veut dire le plus souvent que le composant Edge WebView2 manque.\n",
                 "Sou Windows, sa vle di pi souvan Edge WebView2 manke.\n",
                 "En Windows eso suele significar que falta el componente Edge WebView2.\n",
                 "No Windows, isso costuma significar que falta o componente Edge WebView2.\n",
                 "Su Windows di solito significa che manca il componente Edge WebView2.\n",
                 "Op Windows betekent dat meestal dat het onderdeel Edge WebView2 ontbreekt.\n",
                 "Unter Windows heißt das meist, dass die Komponente Edge WebView2 fehlt.\n"),
    "details": ("Details were written to:\n  %s", "Les détails ont été écrits dans :\n  %s", "Detay yo ekri nan:\n  %s",
                "Los detalles se han escrito en:\n  %s", "Os detalhes foram escritos em:\n  %s", "I dettagli sono stati scritti in:\n  %s",
                "De details zijn opgeschreven in:\n  %s", "Die Einzelheiten stehen in:\n  %s"),
    "stopped": ("@@NAME@@ stopped unexpectedly.\n\n", "@@NAME@@ s’est arrêté de façon inattendue.\n\n", "@@NAME@@ kanpe san atann.\n\n",
                "@@NAME@@ se ha detenido de forma inesperada.\n\n", "O @@NAME@@ parou inesperadamente.\n\n",
                "@@NAME@@ si è fermato all’improvviso.\n\n", "@@NAME@@ is onverwacht gestopt.\n\n", "@@NAME@@ wurde unerwartet beendet.\n\n"),
    "still whole": ("\n\n@@FILE@@.html still opens the whole app.", "\n\n@@FILE@@.html ouvre toujours toute l’application.",
                    "\n\n@@FILE@@.html louvri tout aplikasyon an toujou.", "\n\n@@FILE@@.html sigue abriendo toda la aplicación.",
                    "\n\n@@FILE@@.html ainda abre o aplicativo inteiro.", "\n\n@@FILE@@.html apre ancora tutta l’app.",
                    "\n\n@@FILE@@.html opent nog steeds de hele app.", "\n\n@@FILE@@.html öffnet weiterhin die ganze App."),
    # a page's questions, in the tabs of the Mac
    "this page": ("This page", "Cette page", "Paj sa a", "Esta página", "Esta página", "Questa pagina", "Deze pagina", "Diese Seite"),
    "ok": ("OK", "OK", "OK", "Aceptar", "OK", "OK", "OK", "OK"),
    "cancel": ("Cancel", "Annuler", "Anile", "Cancelar", "Cancelar", "Annulla", "Annuleren", "Abbrechen"),
    "asks": ("This page asks to use %s. Allow it this time?", "Cette page demande à utiliser %s. L’autoriser cette fois ?",
             "Paj sa a mande pou l sèvi ak %s. Èske w pèmèt li fwa sa a?", "Esta página pide usar %s. ¿Permitirlo esta vez?",
             "Esta página pede para usar %s. Permitir desta vez?", "Questa pagina chiede di usare %s. Consentirlo questa volta?",
             "Deze pagina vraagt om %s te gebruiken. Deze keer toestaan?", "Diese Seite möchte %s benutzen. Dieses Mal erlauben?"),
    "camera": ("your camera", "votre caméra", "kamera w", "tu cámara", "sua câmera", "la tua fotocamera", "je camera", "deine Kamera"),
    "microphone": ("your microphone", "votre micro", "mikwofòn ou", "tu micrófono", "seu microfone", "il tuo microfono", "je microfoon",
                   "dein Mikrofon"),
    "both": ("your camera and microphone", "votre caméra et votre micro", "kamera w ak mikwofòn ou", "tu cámara y tu micrófono",
             "sua câmera e seu microfone", "la tua fotocamera e il tuo microfono", "je camera en je microfoon", "deine Kamera und dein Mikrofon"),
    "either": ("your camera or microphone", "votre caméra ou votre micro", "kamera w oswa mikwofòn ou", "tu cámara o tu micrófono",
               "sua câmera ou seu microfone", "la tua fotocamera o il tuo microfono", "je camera of je microfoon", "deine Kamera oder dein Mikrofon"),
    # the Mac's own menus
    "about": ("About @@NAME@@", "À propos de @@NAME@@", "Konsènan @@NAME@@", "Acerca de @@NAME@@", "Sobre o @@NAME@@", "Informazioni su @@NAME@@",
              "Over @@NAME@@", "Über @@NAME@@"),
    "services": ("Services", "Services", "Sèvis", "Servicios", "Serviços", "Servizi", "Voorzieningen", "Dienste"),
    "hide": ("Hide @@NAME@@", "Masquer @@NAME@@", "Kache @@NAME@@", "Ocultar @@NAME@@", "Ocultar o @@NAME@@", "Nascondi @@NAME@@", "Verberg @@NAME@@",
             "@@NAME@@ ausblenden"),
    "hide others": ("Hide Others", "Masquer les autres", "Kache lòt yo", "Ocultar otros", "Ocultar Outros", "Nascondi altre", "Verberg andere",
                    "Andere ausblenden"),
    "show all": ("Show All", "Tout afficher", "Montre tout", "Mostrar todo", "Mostrar Tudo", "Mostra tutte", "Toon alles", "Alle einblenden"),
    "quit": ("Quit @@NAME@@", "Quitter @@NAME@@", "Kite @@NAME@@", "Salir de @@NAME@@", "Encerrar o @@NAME@@", "Esci da @@NAME@@", "Stop @@NAME@@",
             "@@NAME@@ beenden"),
    "view": ("View", "Présentation", "Afichaj", "Visualización", "Visualizar", "Vista", "Weergave", "Darstellung"),
    "full screen": ("Enter Full Screen", "Activer le mode plein écran", "Antre nan plen ekran", "Usar pantalla completa", "Entrar em Tela Cheia",
                    "Attiva modalità a tutto schermo", "Volledig scherm", "Vollbildmodus"),
    "edit": ("Edit", "Édition", "Modifye", "Edición", "Editar", "Modifica", "Wijzig", "Bearbeiten"),
    "cut": ("Cut", "Couper", "Koupe", "Cortar", "Cortar", "Taglia", "Knip", "Ausschneiden"),
    "copy": ("Copy", "Copier", "Kopye", "Copiar", "Copiar", "Copia", "Kopieer", "Kopieren"),
    "paste": ("Paste", "Coller", "Kole", "Pegar", "Colar", "Incolla", "Plak", "Einsetzen"),
    "select all": ("Select All", "Tout sélectionner", "Chwazi tout", "Seleccionar todo", "Selecionar Tudo", "Seleziona tutto", "Selecteer alles",
                   "Alles auswählen"),
    "all files": ("All files", "Tous les fichiers", "Tout fichye yo", "Todos los archivos", "Todos os arquivos", "Tutti i file", "Alle bestanden",
                  "Alle Dateien"),
    "save file": ("Save file", "Enregistrer le fichier", "Anrejistre fichye a", "Guardar archivo", "Salvar arquivo", "Salva file",
                  "Bestand opslaan", "Datei speichern"),
}


def _lang_file():
    store = storage_dir()
    return os.path.join(os.path.dirname(store), "language.txt") if store else None


def _computer_lang():
    """The computer's own language, when it is one of @@NAME@@'s."""
    tag = ""
    try:
        if sys.platform == "darwin":
            from Foundation import NSLocale
            tag = str((NSLocale.preferredLanguages() or [""])[0])
        elif sys.platform.startswith("win"):
            import ctypes
            import locale
            tag = locale.windows_locale.get(ctypes.windll.kernel32.GetUserDefaultUILanguage(), "")
        else:
            tag = os.environ.get("LC_ALL") or os.environ.get("LC_MESSAGES") or os.environ.get("LANG") or ""
    except Exception:
        pass
    tag = tag[:2].lower()
    return tag if tag in LANGS else "en"


def lang_now():
    """The language the program speaks: the one the page was last shown in, else the computer's own."""
    if _LANG["now"] is None:
        kept = ""
        try:
            with open(_lang_file(), "r", encoding="utf-8") as f:
                kept = f.read(8).strip()
        except Exception:
            pass
        _LANG["now"] = kept if kept in LANGS else _computer_lang()
    return _LANG["now"]


def set_lang(lang):
    """The page says which language it is shown in: kept for the next start, and the Mac's menus follow."""
    lang = str(lang or "")
    if lang not in LANGS or lang == _LANG["now"]:
        return
    _LANG["now"] = lang
    try:
        path = _lang_file()
        if path:
            with open(path + ".tmp", "w", encoding="utf-8") as f:
                f.write(lang)
            os.replace(path + ".tmp", path)
    except Exception:
        log_problem("language: it could not be kept")
    mac_menu_words()


def say(key):
    w = SAYS[key]
    i = LANGS.index(lang_now())
    return (w[i] if i < len(w) else "") or w[0]


def window_words():
    """The words pywebview itself draws (a page's alert, a file dialog, the Mac's menus as they are first made)."""
    def bare(key):   # pywebview writes the app's name after these three itself
        return say(key).replace("@@NAME@@", "").strip()
    return {"global.ok": say("ok"), "global.cancel": say("cancel"), "global.saveFile": say("save file"), "global.quit": bare("quit"),
            "cocoa.menu.about": bare("about"), "cocoa.menu.services": say("services"), "cocoa.menu.view": say("view"), "cocoa.menu.edit": say("edit"),
            "cocoa.menu.hide": bare("hide"), "cocoa.menu.hideOthers": say("hide others"), "cocoa.menu.showAll": say("show all"),
            "cocoa.menu.quit": bare("quit"), "cocoa.menu.fullscreen": say("full screen"), "cocoa.menu.cut": say("cut"), "cocoa.menu.copy": say("copy"),
            "cocoa.menu.paste": say("paste"), "cocoa.menu.selectAll": say("select all"), "windows.fileFilter.allFiles": say("all files")}


MAC_ACTIONS = {"orderFrontStandardAboutPanel:": "about", "hide:": "hide", "hideOtherApplications:": "hide others", "unhideAllApplications:": "show all",
               "terminate:": "quit", "toggleFullScreen:": "full screen", "cut:": "cut", "copy:": "copy", "paste:": "paste", "selectAll:": "select all"}


def mac_menu_words():
    """The Mac's menus in the language chosen in Display, each item known by what it does (its words differ from one language to the next)."""
    if sys.platform != "darwin":
        return

    def go():
        try:
            import AppKit
            app = AppKit.NSApplication.sharedApplication()
            bar = app.mainMenu()
            for i in range(int(bar.numberOfItems()) if bar is not None else 0):
                menu = bar.itemAtIndex_(i).submenu()
                if menu is None:
                    continue
                for j in range(int(menu.numberOfItems())):
                    item = menu.itemAtIndex_(j)
                    if item.submenu() is not None and item.submenu() == app.servicesMenu():
                        item.setTitle_(say("services"))
                        continue
                    act = item.action()
                    act = act.decode("ascii", "ignore") if isinstance(act, bytes) else str(act or "")
                    key = MAC_ACTIONS.get(act)
                    if key:
                        item.setTitle_(say(key))
                        if key in ("full screen", "cut"):
                            menu.setTitle_(say("view" if key == "full screen" else "edit"))
        except Exception:
            log_problem("the Mac's menus: their words could not be changed", sys.exc_info())
    try:
        from PyObjCTools import AppHelper
        AppHelper.callAfter(go)
    except Exception:
        log_problem("the Mac's menus: no way to the window's own thread", sys.exc_info())


def open_in_browser(app_html):
    """Last resort: the page itself is the whole application, so the browser can run it."""
    try:
        import webbrowser
        from pathlib import Path
        webbrowser.open(Path(app_html).as_uri())
        return True
    except Exception:
        return False


def resource_path(filename):
    base = getattr(sys, "_MEIPASS", None) or os.path.dirname(os.path.abspath(__file__))
    return os.path.join(base, filename)


def find_app_html():
    """The bundled page, wherever PyInstaller put it (Contents/Resources on a Mac, the unpack folder on Windows)."""
    here_script = os.path.dirname(os.path.abspath(__file__))
    try:
        here_exe = os.path.dirname(os.path.abspath(sys.executable))
    except Exception:
        here_exe = here_script
    for path in [resource_path("@@FILE@@.html"),
                 os.path.normpath(resource_path(os.path.join("..", "Resources", "@@FILE@@.html"))),
                 os.path.join(here_exe, "@@FILE@@.html"),
                 os.path.normpath(os.path.join(here_exe, "..", "Resources", "@@FILE@@.html")),
                 os.path.join(here_script, "@@FILE@@.html"),
                 os.path.join(os.getcwd(), "@@FILE@@.html")]:
        if path and os.path.isfile(path):
            return path
    return None


def storage_dir():
    """Where the web view keeps your library, history and settings: your own profile, never the app's folder,
    so updating or uninstalling the app never touches it (as Carpe Diem keeps CarpeDiem/storage)."""
    home = os.path.expanduser("~")
    if sys.platform.startswith("win"):
        base = os.environ.get("LOCALAPPDATA") or os.path.join(home, "AppData", "Local")
    elif sys.platform == "darwin":
        base = os.path.join(home, "Library", "Application Support")
    else:
        base = os.environ.get("XDG_DATA_HOME") or os.path.join(home, ".local", "share")
    path = os.path.join(base, "@@DATA@@", "storage")
    try:
        os.makedirs(path, exist_ok=True)
        return path
    except Exception:
        log_problem("storage_dir: could not create %r" % path)
        return None


def window_file():
    """Build 109: where the window's last size is kept, beside the library (never in the app's folder)."""
    store = storage_dir()
    return os.path.join(os.path.dirname(store), "window.json") if store else None


def last_window_size():
    """Build 109. Her words (22 November 2026): "I also want for Clavis to remember the last size that its recently closed window was
    open on the same way that Ingenium does instead of having to constantly keep on resizing the window on my devices." The size the
    window last had, in the units pywebview opens a window with (points on a Mac, logical pixels on Windows, as its resized event
    reports them), or the first size when there is none or it cannot be read."""
    path = window_file()
    try:
        import json
        with open(path, "r", encoding="utf-8") as f:
            d = json.load(f)
        w, h = int(d.get("width", 0)), int(d.get("height", 0))
        if MIN_WIDTH <= w <= 16384 and MIN_HEIGHT <= h <= 16384:
            return w, h
    except Exception:
        pass
    return DEFAULT_WIDTH, DEFAULT_HEIGHT


def remember_window_size(window):
    """Build 109: each new size is written down a moment after the window stops changing, and once more as it closes."""
    import threading
    state = {"size": None, "timer": None, "lock": threading.Lock()}

    def write():
        path, size = window_file(), state["size"]
        if not path or not size:
            return
        try:
            import json
            tmp = path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump({"width": size[0], "height": size[1]}, f)
            os.replace(tmp, path)
        except Exception:
            log_problem("remember_window_size: could not write %r" % path, sys.exc_info())

    def resized(width, height):
        try:
            w, h = int(width), int(height)
        except Exception:
            return
        if w < MIN_WIDTH or h < MIN_HEIGHT:
            return
        with state["lock"]:
            state["size"] = (w, h)
            if state["timer"]:
                state["timer"].cancel()
            t = threading.Timer(0.8, write)
            t.daemon = True
            state["timer"] = t
            t.start()

    def closing():
        with state["lock"]:
            if state["timer"]:
                state["timer"].cancel()
        write()

    try:
        window.events.resized += resized
        window.events.closing += closing
    except Exception:
        log_problem("remember_window_size: this pywebview has no resized event", sys.exc_info())


def crash_log_path():
    try:
        base = os.path.dirname(os.path.abspath(sys.executable if getattr(sys, "frozen", False) else __file__))
        probe = os.path.join(base, ".@@FILE@@_write_test")
        with open(probe, "w") as fh:
            fh.write("")
        os.remove(probe)
        return os.path.join(base, "@@FILE@@_crash.log")
    except Exception:
        return os.path.join(os.path.expanduser("~"), "@@FILE@@_crash.log")


def log_problem(tag, exc_info=None):
    """A fault leaves a note to read instead of vanishing."""
    import datetime
    import traceback
    try:
        with open(crash_log_path(), "a", encoding="utf-8") as fh:
            fh.write("\n=== %s  %s ===\n" % (datetime.datetime.now().isoformat(timespec="seconds"), tag))
            if exc_info:
                traceback.print_exception(exc_info[0], exc_info[1], exc_info[2], file=fh)
            elif sys.exc_info()[0] is not None:
                traceback.print_exc(file=fh)
    except Exception:
        pass


def save_bytes(win, name, mime, data_b64):
    """Write an exported file (BibTeX, RIS, the library) from Python, through the system's Save dialog. A web view's
    own download path is where Carpe Diem's export crash was, so it is never used."""
    import base64
    try:
        raw = base64.b64decode(data_b64 or "")
    except Exception:
        log_problem("save_bytes: undecodable payload")
        return False
    keep = " ._-()[]"
    safe = "".join(c for c in str(name or "download") if c.isalnum() or c in keep).strip() or "download"
    target, shown = None, False
    try:
        import webview
        w = win
        if w is None:
            ws = [x for x in (getattr(webview, "windows", None) or []) if x is not None]
            w = ws[0] if ws else None
        if w is not None:
            shown = True
            res = w.create_file_dialog(webview.SAVE_DIALOG, save_filename=safe)
            if res:
                target = res if isinstance(res, str) else res[0]
    except Exception:
        log_problem("save_bytes: file dialog unavailable")
        shown, target = False, None
    if shown and not target:
        return "cancelled"
    if not target:
        d = os.path.join(os.path.expanduser("~"), "Downloads")
        target = os.path.join(d if os.path.isdir(d) else os.path.expanduser("~"), safe)
    try:
        with open(target, "wb") as fh:
            fh.write(raw)
        return target
    except Exception:
        log_problem("save_bytes: write failed")
        return False


def open_url(url):
    """A page opens in the computer's own browser: Display's "Pages you open" set to your browser, or Clavis's browser's way out
    (build 139: otherwise a result's page opens in Clavis's own browser, browse below)."""
    url = str(url or "")
    if not (url.startswith("https://") or url.startswith("http://")):
        return False
    try:
        import webbrowser
        return bool(webbrowser.open(url))
    except Exception:
        log_problem("open_url")
        return False


# ---------------------------------------------------------------- Iter, the VPN app, opened from Travel (build 224)
# The owner's choice (25 December 2026): Travel gains a key that opens the VPN app, and after a change Check shows the new country.
# Clavis needs Iter for nothing: where it is not on the computer, Travel shows no key. Iter is told the two letters of a country and
# nothing else, and it connects only when a person presses its globe.
def iter_here():
    """Whether a program on this computer answers iter: links (Iter's installer registers them)."""
    try:
        if sys.platform == "darwin":
            from AppKit import NSWorkspace
            from Foundation import NSURL
            return NSWorkspace.sharedWorkspace().URLForApplicationToOpenURL_(NSURL.URLWithString_("iter:US")) is not None
        if sys.platform == "win32":
            import winreg
            try:
                with winreg.OpenKey(winreg.HKEY_CLASSES_ROOT, r"iter\shell\open\command") as key:
                    return bool(str(winreg.QueryValueEx(key, "")[0] or "").strip())
            except OSError:
                return False
    except Exception:
        log_problem("iter_here")
    return False


def iter_open(country):
    """Iter comes forward with that country chosen. True when the computer took the link."""
    code = str(country or "").upper()
    if not re.fullmatch(r"[A-Z]{2}", code) or not iter_here():
        return False
    try:
        if sys.platform == "darwin":
            from AppKit import NSWorkspace
            from Foundation import NSURL
            return bool(NSWorkspace.sharedWorkspace().openURL_(NSURL.URLWithString_("iter:" + code)))
        os.startfile("iter:" + code)  # noqa: only Windows is left here
        return True
    except Exception:
        log_problem("iter_open")
        return False


# ---------------------------------------------------------------- Clavis's own browser (build 139)
# Her words (28 November 2026): "I want Clavis to have its own browser, please build one for the app. I don't like being redirected
# to safari to view the results of my searches." A page opened from Clavis (a result, a source, a fare) opens in a window of Clavis's
# own: the computer's own web view, as Clavis's window is, with Clavis's bar at its foot (back, forward, reload, the page's address,
# Copy link, and the computer's browser for when it is wanted). One window serves every page; it comes forward with each one.
# The page in it is given nothing of the app: no bridge, no files, no clipboard, no library. It is a window on the web, nothing more.
# Display's "Pages you open" sends them to the computer's browser instead (open_url, above).
BROWSER = {"window": None}

# Clavis's bar, drawn into each page the window shows once it has loaded. Every part is made with the page's own DOM calls and its
# styles set one by one, so a site's Content Security Policy and Trusted Types (which refuse inline styles and markup in strings)
# cannot keep it out; it sits in a shadow root of its own, so a site's styles cannot reach it. A link that asks for a new window
# opens in this one, so a page never sends you out of Clavis; Ctrl or Cmd with [ and ], Alt with the arrows, L and R do what a
# browser's do.
BAR_JS = r"""
(function () {
  if (window.__clavisBar) { try { window.__clavisBar.paint(); } catch (e) {} return; }
  var LANG = "__CLAVIS_LANG__";
  var WORDS = {
    en: { back: "Back", fwd: "Forward", reload: "Reload", addr: "This page’s address: type another, or words to search, and press Enter",
          copy: "Copy link", copied: "Link copied", out: "Open in your browser", fold: "Fold Clavis’s bar", open: "Clavis’s bar" },
    fr: { back: "Retour", fwd: "Avancer", reload: "Actualiser", addr: "L’adresse de cette page : tapez-en une autre, ou des mots à chercher, puis Entrée",
          copy: "Copier le lien", copied: "Lien copié", out: "Ouvrir dans votre navigateur", fold: "Replier la barre de Clavis", open: "La barre de Clavis" },
    ht: { back: "Retou", fwd: "Avanse", reload: "Rechaje", addr: "Adrès paj sa a: tape yon lòt, oswa mo pou chèche, epi peze Antre",
          copy: "Kopye lyen an", copied: "Lyen an kopye", out: "Louvri l nan navigatè w", fold: "Pliye ba Clavis la", open: "Ba Clavis la" },
    es: { back: "Atrás", fwd: "Adelante", reload: "Volver a cargar", addr: "La dirección de esta página: escribe otra, o palabras para buscar, y pulsa Intro",
          copy: "Copiar enlace", copied: "Enlace copiado", out: "Abrir en tu navegador", fold: "Plegar la barra de Clavis", open: "La barra de Clavis" },
    pt: { back: "Voltar", fwd: "Avançar", reload: "Recarregar", addr: "O endereço desta página: digite outro, ou palavras para buscar, e aperte Enter",
          copy: "Copiar link", copied: "Link copiado", out: "Abrir no seu navegador", fold: "Recolher a barra do Clavis", open: "A barra do Clavis" },
    it: { back: "Indietro", fwd: "Avanti", reload: "Ricarica", addr: "L’indirizzo di questa pagina: scrivine un altro, o delle parole da cercare, e premi Invio",
          copy: "Copia link", copied: "Link copiato", out: "Apri nel tuo browser", fold: "Ripiega la barra di Clavis", open: "La barra di Clavis" },
    nl: { back: "Terug", fwd: "Vooruit", reload: "Opnieuw laden", addr: "Het adres van deze pagina: typ een ander, of woorden om te zoeken, en druk op Enter",
          copy: "Link kopiëren", copied: "Link gekopieerd", out: "In je browser openen", fold: "De balk van Clavis opvouwen", open: "De balk van Clavis" },
    de: { back: "Zurück", fwd: "Vorwärts", reload: "Neu laden", addr: "Die Adresse dieser Seite: Gib eine andere ein, oder Wörter zum Suchen, und drücke die Eingabetaste",
          copy: "Link kopieren", copied: "Link kopiert", out: "In deinem Browser öffnen", fold: "Die Leiste von Clavis einklappen", open: "Die Leiste von Clavis" }
  };
  var W = WORDS[LANG] || WORDS.en;
  var NS = "http://www.w3.org/2000/svg";
  var D = document, host = D.createElement("div"), root, bar, addr, folded = false;
  try { folded = sessionStorage.getItem("clavis-bar-folded") === "1"; } catch (e) {}
  function night() { try { return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); } catch (e) { return false; } }
  function colours() {
    return night()
      ? { face: "rgba(31,24,37,0.96)", edge: "rgba(212,189,226,0.24)", ink: "#d4bde2", ink2: "#b9a6c6", hover: "rgba(212,189,226,0.14)",
          well: "rgba(255,255,255,0.07)", seal: "#d4bde2", sealInk: "#1f1825",
          shadow: "inset 0 1px 0 rgba(255,255,255,0.07), 0 2px 6px rgba(0,0,0,0.45), 0 12px 28px rgba(0,0,0,0.5)" }
      : { face: "rgba(251,250,245,0.97)", edge: "rgba(97,56,106,0.18)", ink: "#61386a", ink2: "#7d6684", hover: "rgba(97,56,106,0.10)",
          well: "rgba(97,56,106,0.06)", seal: "#61386a", sealInk: "#fbfaf5",
          shadow: "inset 0 1px 0 rgba(255,255,255,0.9), 0 2px 6px rgba(74,44,62,0.14), 0 12px 28px rgba(74,44,62,0.2)" };
  }
  function css(el, o) { for (var k in o) { try { el.style[k] = o[k]; } catch (e) {} } return el; }
  function icon(d, size) {
    var s = D.createElementNS(NS, "svg"), p = D.createElementNS(NS, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", String(size || 18)); s.setAttribute("height", String(size || 18));
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.9");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", d); s.appendChild(p); return s;
  }
  var C = colours();
  function key(d, label, fn) {
    var b = D.createElement("button");
    b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
    css(b, { display: "inline-flex", alignItems: "center", justifyContent: "center", width: "34px", height: "34px", margin: "0", padding: "0",
             border: "0", borderRadius: "999px", background: "transparent", color: C.ink, cursor: "pointer", flex: "none",
             transition: "background-color .15s ease, transform .15s ease" });
    b.appendChild(icon(d));
    b.addEventListener("mouseenter", function () { b.style.background = C.hover; });
    b.addEventListener("mouseleave", function () { b.style.background = "transparent"; b.style.transform = "none"; });
    b.addEventListener("mousedown", function () { b.style.transform = "translateY(1px)"; });
    b.addEventListener("mouseup", function () { b.style.transform = "none"; });
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); fn(b); });
    return b;
  }
  function shortAddress() {
    var h = location.hostname.replace(/^www\./, "");
    return h || location.href;
  }
  function go(v) {
    v = String(v || "").trim(); if (!v) return;
    if (/^https?:\/\//i.test(v)) { location.assign(v); return; }
    if (!/\s/.test(v) && /^[^\s\/]+\.[a-z]{2,}(\/|$|:|\?)/i.test(v)) { location.assign("https://" + v); return; }
    location.assign("https://duckduckgo.com/?q=" + encodeURIComponent(v));
  }
  function copy(b) {
    var u = location.href, done = function () { flash(b, W.copied); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(u).then(done, function () { old(); }); return; } } catch (e) {}
    old();
    function old() { try { var t = D.createElement("textarea"); t.value = u; css(t, { position: "fixed", opacity: "0", left: "-9999px" });
      root.appendChild(t); t.select(); D.execCommand("copy"); t.remove(); done(); } catch (e) {} }
  }
  function flash(b, text) {
    if (!addr) return; var was = addr.textContent; addr.textContent = text; addr.style.color = C.ink;
    setTimeout(function () { if (addr && addr.textContent === text) addr.textContent = was; }, 1400);
  }
  function edit() {
    var f = D.createElement("input");
    f.type = "text"; f.value = location.href; f.setAttribute("aria-label", W.addr); f.spellcheck = false;
    css(f, { width: "100%", boxSizing: "border-box", height: "30px", padding: "0 12px", border: "1px solid " + C.edge, borderRadius: "999px",
             background: C.well, color: C.ink, font: "500 13px -apple-system, 'Segoe UI', system-ui, sans-serif", outline: "none" });
    addr.textContent = ""; addr.appendChild(f); f.focus(); f.select();
    f.addEventListener("keydown", function (e) {
      e.stopPropagation();
      if (e.key === "Enter") { e.preventDefault(); go(f.value); }
      else if (e.key === "Escape") { e.preventDefault(); paint(); }
    });
    f.addEventListener("blur", function () { setTimeout(paint, 120); });
  }
  function paint() {
    C = colours();
    if (!root) return;
    while (root.firstChild) root.removeChild(root.firstChild);
    bar = D.createElement("div");
    bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", W.open);
    css(bar, { display: "flex", alignItems: "center", gap: "2px", padding: "4px", borderRadius: "999px", background: C.face,
               border: "1px solid " + C.edge, boxShadow: C.shadow, color: C.ink, boxSizing: "border-box",
               font: "500 13px/1 -apple-system, 'Segoe UI', system-ui, sans-serif", backdropFilter: "saturate(160%) blur(12px)",
               webkitBackdropFilter: "saturate(160%) blur(12px)", maxWidth: "min(720px, calc(100vw - 24px))" });
    var seal = D.createElement("button");
    seal.type = "button"; seal.title = folded ? W.open : W.fold; seal.setAttribute("aria-label", seal.title);
    seal.setAttribute("aria-expanded", folded ? "false" : "true");
    css(seal, { display: "inline-flex", alignItems: "center", justifyContent: "center", width: "30px", height: "30px", margin: "0 2px",
                padding: "0", border: "0", borderRadius: "999px", background: C.seal, color: C.sealInk, cursor: "pointer", flex: "none",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(0,0,0,0.25)" });
    seal.appendChild(icon("M12 3.2a8.8 8.8 0 1 0 0 17.6a8.8 8.8 0 1 0 0-17.6zM12 7.4a4.6 4.6 0 1 0 0 9.2a4.6 4.6 0 1 0 0-9.2zM12 1.6v3.2M12 19.2v3.2M1.6 12h3.2M19.2 12h3.2", 17));
    seal.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); folded = !folded;
      try { sessionStorage.setItem("clavis-bar-folded", folded ? "1" : "0"); } catch (x) {} paint(); });
    bar.appendChild(seal);
    if (!folded) {
      bar.appendChild(key("M14.5 5.5 8 12l6.5 6.5", W.back, function () { history.back(); }));
      bar.appendChild(key("M9.5 5.5 16 12l-6.5 6.5", W.fwd, function () { history.forward(); }));
      bar.appendChild(key("M19.2 12a7.2 7.2 0 1 1-2.1-5.1M19.4 4.6v4.2h-4.2", W.reload, function () { location.reload(); }));
      addr = D.createElement("div");
      addr.setAttribute("role", "button"); addr.tabIndex = 0; addr.title = W.addr; addr.textContent = shortAddress();
      css(addr, { flex: "1 1 auto", minWidth: "120px", maxWidth: "360px", height: "30px", lineHeight: "30px", padding: "0 14px", margin: "0 4px",
                  borderRadius: "999px", background: C.well, color: C.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  cursor: "text", boxSizing: "border-box", textAlign: "center" });
      addr.addEventListener("click", function (e) { e.stopPropagation(); if (!addr.querySelector("input")) edit(); });
      addr.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); edit(); } });
      bar.appendChild(addr);
      bar.appendChild(key("M10 14a4.5 4.5 0 0 0 6.4 0l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4l-1.1 1.1M14 10a4.5 4.5 0 0 0-6.4 0L5 12.6a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1", W.copy, copy));
      bar.appendChild(key("M14 4.5h5.5V10M19.5 4.5 11 13M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10", W.out,
                          function () { window.open(location.href, "_blank", "noopener"); }));
    } else { addr = null; }
    root.appendChild(bar);
  }
  host.id = "clavis-browser-bar";
  css(host, { position: "fixed", left: "50%", bottom: "14px", transform: "translateX(-50%)", zIndex: "2147483647", margin: "0", padding: "0",
              border: "0", background: "transparent", display: "block", width: "auto", height: "auto", pointerEvents: "auto" });
  root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  paint();
  (D.documentElement || D.body).appendChild(host);
  /* a link that asks for a new window opens here, so a page never sends you out of Clavis */
  D.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var t = (a.getAttribute("target") || "").toLowerCase();
    if (!t || t === "_self" || t === "_parent" || t === "_top" || a.hasAttribute("download")) return;
    var u = a.href || "";
    if (!/^https?:\/\//i.test(u)) return;
    e.preventDefault(); location.assign(u);
  }, true);
  D.addEventListener("keydown", function (e) {
    var mod = e.metaKey || e.ctrlKey, k = (e.key || "").toLowerCase();
    if ((mod && k === "[") || (e.altKey && k === "arrowleft")) { e.preventDefault(); history.back(); }
    else if ((mod && k === "]") || (e.altKey && k === "arrowright")) { e.preventDefault(); history.forward(); }
    else if (mod && k === "l") { e.preventDefault(); if (folded) { folded = false; paint(); } if (addr) edit(); }
    else if (mod && k === "r") { e.preventDefault(); location.reload(); }
  }, true);
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paint); } catch (e) {}
  window.__clavisBar = { paint: paint, host: host };
})();
"""


def browse(url, lang="en"):
    """A page opens in Clavis's own browser window (her words, 28 November 2026); the computer's browser if that cannot be."""
    url = str(url or "")
    if not (url.startswith("https://") or url.startswith("http://")) or len(url) > 8192:
        return False
    set_lang(lang)
    try:
        import webview
    except Exception:
        log_problem("browse: no web view here; the computer's browser opens the page")
        return open_url(url)
    w = BROWSER.get("window")
    if w is not None:
        try:
            w.load_url(url)
            for step in ("restore", "show"):
                try:
                    getattr(w, step)()
                except Exception:
                    pass
            return True
        except Exception:
            log_problem("browse: the open window did not take the page; a new one opens")
            BROWSER["window"] = None
    try:
        width, height = last_window_size()
        w = webview.create_window(WINDOW_TITLE, url, width=max(900, width - 60), height=max(640, height - 40),
                                  min_size=(MIN_WIDTH, MIN_HEIGHT), background_color=BACKGROUND, text_select=True)
    except Exception:
        log_problem("browse: the window could not be made; the computer's browser opens the page", sys.exc_info())
        return open_url(url)
    BROWSER["window"] = w

    def loaded():
        try:
            w.evaluate_js(BAR_JS.replace("__CLAVIS_LANG__", lang_now()))
        except Exception:
            log_problem("browse: the bar was not drawn on this page")
        try:
            t = " ".join(str(w.evaluate_js("document.title") or "").split())[:120]
            w.set_title(("%s · %s" % (t, WINDOW_TITLE)) if t else WINDOW_TITLE)
        except Exception:
            pass

    def closed():
        if BROWSER.get("window") is w:
            BROWSER["window"] = None

    try:
        w.events.loaded += loaded
        w.events.closed += closed
    except Exception:
        log_problem("browse: the window's events")
    return True


# ---------------------------------------------------------------- the clipboard, for the page's right-press menu
# The family's own helpers (Carpe Diem build 1048, Ingenium R78, Lakay): a web view will not hand the clipboard to the
# page unless the keyboard is used, so the edit menu asks the app instead. Read only when Paste is pressed, written
# only when Copy or Cut is pressed; nothing is kept or sent anywhere.
def _html_fragment(raw):
    """The fragment inside Windows' "HTML Format" (a header of byte offsets, then the page)."""
    import re
    if not raw:
        return ""
    raw = raw.split(b"\0", 1)[0]
    m0 = re.search(rb"StartFragment:\s*(\d+)", raw)
    m1 = re.search(rb"EndFragment:\s*(\d+)", raw)
    if m0 and m1:
        a, b = int(m0.group(1)), int(m1.group(1))
        if 0 <= a < b <= len(raw):
            return raw[a:b].decode("utf-8", "replace")
    k = raw.find(b"<")
    return raw[k:].decode("utf-8", "replace") if k >= 0 else ""


def _win_clipboard():
    import ctypes
    from ctypes import wintypes
    u = ctypes.WinDLL("user32", use_last_error=True)
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    u.OpenClipboard.argtypes = [wintypes.HWND]
    u.OpenClipboard.restype = wintypes.BOOL
    u.CloseClipboard.restype = wintypes.BOOL
    u.EmptyClipboard.restype = wintypes.BOOL
    u.IsClipboardFormatAvailable.argtypes = [wintypes.UINT]
    u.IsClipboardFormatAvailable.restype = wintypes.BOOL
    u.GetClipboardData.argtypes = [wintypes.UINT]
    u.GetClipboardData.restype = wintypes.HANDLE
    u.SetClipboardData.argtypes = [wintypes.UINT, wintypes.HANDLE]
    u.SetClipboardData.restype = wintypes.HANDLE
    u.RegisterClipboardFormatW.argtypes = [wintypes.LPCWSTR]
    u.RegisterClipboardFormatW.restype = wintypes.UINT
    k.GlobalLock.argtypes = [wintypes.HGLOBAL]
    k.GlobalLock.restype = wintypes.LPVOID
    k.GlobalUnlock.argtypes = [wintypes.HGLOBAL]
    k.GlobalUnlock.restype = wintypes.BOOL
    k.GlobalSize.argtypes = [wintypes.HGLOBAL]
    k.GlobalSize.restype = ctypes.c_size_t
    k.GlobalAlloc.argtypes = [wintypes.UINT, ctypes.c_size_t]
    k.GlobalAlloc.restype = wintypes.HGLOBAL
    k.GlobalFree.argtypes = [wintypes.HGLOBAL]
    k.GlobalFree.restype = wintypes.HGLOBAL
    return ctypes, u, k


def _win_open(u):
    import time
    for _ in range(20):  # another program may hold the clipboard for a moment; try for about a second
        if u.OpenClipboard(None):
            return True
        time.sleep(0.05)
    return False


def read_clipboard():
    """The words on the computer's clipboard (and their HTML, where there is some), for the page's own Paste."""
    out = {"ok": True, "text": "", "html": ""}
    try:
        if sys.platform == "darwin":
            try:
                from AppKit import NSPasteboard  # part of pywebview's own Mac backend
                pb = NSPasteboard.generalPasteboard()
                out["text"] = str(pb.stringForType_("public.utf8-plain-text") or "")
                out["html"] = str(pb.stringForType_("public.html") or "")
            except Exception:
                import subprocess
                env = dict(os.environ, LANG="en_US.UTF-8", LC_ALL="en_US.UTF-8")
                r = subprocess.run(["/usr/bin/pbpaste", "-Prefer", "txt"], capture_output=True, timeout=5, env=env)
                out["text"] = r.stdout.decode("utf-8", "replace")
        elif sys.platform.startswith("win"):
            ctypes, u, k = _win_clipboard()
            if not _win_open(u):
                return {"ok": False, "error": "the clipboard is busy in another program"}
            try:
                if u.IsClipboardFormatAvailable(13):  # CF_UNICODETEXT
                    h = u.GetClipboardData(13)
                    p = k.GlobalLock(h) if h else None
                    if p:
                        try:
                            out["text"] = ctypes.wstring_at(p)
                        finally:
                            k.GlobalUnlock(h)
                fmt = u.RegisterClipboardFormatW("HTML Format")
                if fmt and u.IsClipboardFormatAvailable(fmt):
                    h = u.GetClipboardData(fmt)
                    p = k.GlobalLock(h) if h else None
                    if p:
                        try:
                            raw = ctypes.string_at(p, k.GlobalSize(h))
                        finally:
                            k.GlobalUnlock(h)
                        out["html"] = _html_fragment(raw)
            finally:
                u.CloseClipboard()
        else:
            import shutil
            import subprocess
            for cmd in (["wl-paste", "--no-newline"], ["xclip", "-selection", "clipboard", "-o"], ["xsel", "--clipboard", "--output"]):
                if shutil.which(cmd[0]):
                    r = subprocess.run(cmd, capture_output=True, timeout=5)
                    out["text"] = r.stdout.decode("utf-8", "replace")
                    return out
            return {"ok": False, "error": "no clipboard tool on this computer"}
    except Exception as exc:
        log_problem("read_clipboard", sys.exc_info())
        return {"ok": False, "error": str(exc)}
    return out


def write_clipboard(text):
    """Puts words on the computer's clipboard (the menu's Copy and Cut), so they paste into any other program."""
    text = "" if text is None else str(text)
    try:
        if sys.platform == "darwin":
            try:
                from AppKit import NSPasteboard, NSPasteboardTypeString
                pb = NSPasteboard.generalPasteboard()
                pb.clearContents()
                return {"ok": bool(pb.setString_forType_(text, NSPasteboardTypeString))}
            except Exception:
                import subprocess
                env = dict(os.environ, LANG="en_US.UTF-8", LC_ALL="en_US.UTF-8")
                subprocess.run(["/usr/bin/pbcopy"], input=text.encode("utf-8"), timeout=5, env=env, check=True)
                return {"ok": True}
        if sys.platform.startswith("win"):
            ctypes, u, k = _win_clipboard()
            data = ctypes.create_unicode_buffer(text)
            size = ctypes.sizeof(data)
            if not _win_open(u):
                return {"ok": False, "error": "the clipboard is busy in another program"}
            try:
                u.EmptyClipboard()
                h = k.GlobalAlloc(0x0002, size)  # GMEM_MOVEABLE
                if not h:
                    return {"ok": False, "error": "no memory for the clipboard"}
                p = k.GlobalLock(h)
                if not p:
                    k.GlobalFree(h)
                    return {"ok": False, "error": "the clipboard memory could not be locked"}
                ctypes.memmove(p, data, size)
                k.GlobalUnlock(h)
                if not u.SetClipboardData(13, h):
                    k.GlobalFree(h)
                    return {"ok": False, "error": "the clipboard refused the words"}
            finally:
                u.CloseClipboard()
            return {"ok": True}
        import shutil
        import subprocess
        for cmd in (["wl-copy"], ["xclip", "-selection", "clipboard"], ["xsel", "--clipboard", "--input"]):
            if shutil.which(cmd[0]):
                subprocess.run(cmd, input=text.encode("utf-8"), timeout=5, check=True)
                return {"ok": True}
        return {"ok": False, "error": "no clipboard tool on this computer"}
    except Exception as exc:
        log_problem("write_clipboard", sys.exc_info())
        return {"ok": False, "error": str(exc)}


def system_dark():
    """True when the computer is set to dark, False when light, None when the app gives no answer of its own (build 126).

    Her words (27 November 2026): "Clavis' auto theme mode is broken, it does not turn the app to night mode on auto when my laptop is on
    night mode". On a Mac the app gives no answer: the web view follows the Mac's appearance as it changes (the app allows the dark
    appearance: NSRequiresAquaSystemAppearance is off), while the setting this used to read (AppleInterfaceStyle) can stay behind when
    the appearance is Auto, and it won over the web view, so Clavis stayed in its day dress at night. On Windows the web view follows
    the app mode only, so Windows is dark here when either its app mode or its own mode (the taskbar's) is dark."""
    try:
        if sys.platform.startswith("win"):
            import winreg
            dark = False
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize") as key:
                for name in ("AppsUseLightTheme", "SystemUsesLightTheme"):
                    try:
                        value, _ = winreg.QueryValueEx(key, name)
                        if int(value) == 0:
                            dark = True
                    except OSError:
                        pass
            return dark
    except Exception:
        return None
    return None


# build 146, her words (29 November 2026): "I want the search bar to complete searches on a similar scale to duckduckgo and google, loading search
# results 10 at a time". Brave Search (with her own key) and her own SearXNG do not answer a page's own request (no CORS), so the app asks them
# for Clavis's page. Only those two: Brave's search API over https, and a SearXNG search in its JSON form (her own, often on her home network);
# nothing else goes through here, only GET, at most 3 MB, in 15 seconds. The key travels only to Brave.
WEB_GET_MAX = 3 * 1024 * 1024


_SSL_CONTEXTS = []


def _ssl_contexts():
    """The ways to check a site's certificate, best first, as (kind, context). build 153: GitHub's Mac found that the app as packaged could
    not check any site's certificate ("unable to get local issuer certificate"), so no site's logo could be had on a Mac, which is why her
    tabs showed letters. First the computer's own trust, as Safari and Edge check a site (truststore: the Mac's keychain, Windows's store);
    then certifi's list, then the Mac's own file, then Python's default. Each is made once."""
    import ssl
    if _SSL_CONTEXTS:
        return _SSL_CONTEXTS
    out = []
    try:
        import truststore
        out.append(("system", truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)))
    except Exception:
        pass
    files = []
    try:
        import certifi
        files.append(("certifi", certifi.where()))
    except Exception:
        pass
    files += [("mac file", "/etc/ssl/cert.pem"), ("mac file", "/private/etc/ssl/cert.pem")]
    kinds = set()
    for kind, f in files:
        if kind not in kinds and f and os.path.isfile(f):
            try:
                out.append((kind, ssl.create_default_context(cafile=f)))
                kinds.add(kind)
            except Exception:
                pass
    out.append(("default", ssl.create_default_context()))
    _SSL_CONTEXTS[:] = out
    return _SSL_CONTEXTS


def _ssl_context():
    """The best way to check a site's certificate (_ssl_contexts)."""
    return _ssl_contexts()[0][1]


def _cert_refused(e):
    """Whether a fetch failed because the site's certificate could not be checked (so another way of checking may be tried)."""
    import ssl
    return isinstance(e, ssl.SSLCertVerificationError) or isinstance(getattr(e, "reason", None), ssl.SSLCertVerificationError)


def web_allowed(url):
    """Whether web_get may ask this address: Brave's search API (https), or a SearXNG search in its JSON form."""
    import urllib.parse
    try:
        u = urllib.parse.urlsplit(str(url or ""))
    except Exception:
        return False
    if u.scheme not in ("https", "http") or not u.hostname or u.username or u.password:
        return False
    if u.scheme == "https" and u.hostname == "api.search.brave.com" and u.path.startswith("/res/v1/"):
        return True
    q = urllib.parse.parse_qs(u.query)
    return u.path.rstrip("/").endswith("/search") and q.get("format") == ["json"]


def web_get(url, headers=None):
    import urllib.error
    import urllib.request
    url = str(url or "")
    if len(url) > 4096 or not web_allowed(url):
        return {"status": 0, "error": "not allowed"}
    h = {"Accept": "application/json", "User-Agent": "Clavis/@@PASS@@ (The Offline Project)"}
    for k, v in (headers or {}).items():
        if k in ("X-Subscription-Token", "Accept-Language", "Accept") and isinstance(v, str) and len(v) < 400 and "\n" not in v and "\r" not in v:
            h[k] = v
    if "X-Subscription-Token" in h and "api.search.brave.com" not in url.split("/")[2]:
        del h["X-Subscription-Token"]  # the key goes to Brave alone
    try:
        req = urllib.request.Request(url, headers=h, method="GET")
        ctx = _ssl_context() if url.startswith("https://") else None
        with urllib.request.urlopen(req, timeout=15, context=ctx) as r:
            data = r.read(WEB_GET_MAX + 1)
            if len(data) > WEB_GET_MAX:
                return {"status": 0, "error": "too large"}
            return {"status": int(r.status), "text": data.decode("utf-8", "replace")}
    except urllib.error.HTTPError as e:
        return {"status": int(e.code), "error": str(e.reason)[:200]}
    except Exception as e:
        return {"status": 0, "error": str(e)[:200]}


# ---------------------------------------------------------------- tabs and windows (build 147)
# Her words (29 November 2026): "Clavis must look like a complete browser that can be used like any other web browser. When search
# results are opened they should open in a tab within the same window with a request pop-up offering to open in a nwe window instead.
# Also Clavis needs to have the header bar available in all windows and tabs." She chose native tabs: each tab a real web view inside
# Clavis's window, with Clavis's top bar, the tab strip and the side buttons drawn around it (src/tabs.js draws them).
# Each Clavis window has a TabHost. The page tells it where the hole is (tabs_layout), which tab to show (tabs_show) and when Clavis
# lies over the page (tabs_lower: a still picture of the page, then the page's view hidden until Clavis's sheet or menu closes). On the
# Mac each tab is a WKWebView of its own in the window (_MacTabs); on Windows a WebView2 of its own in the form (_WinTabs). A page in a
# tab is given nothing of the app: no bridge, no message handler but the browser's own keys, no files. It may not load Clavis's own
# address. What happens in a tab (its address, title, loading, back and forward) is told to the page through one queue, by a thread of
# its own, never on the window's own thread (a call into the page from there would wait for itself: Inkwell 7.53).
import json as _json
import queue as _queue
import threading as _threading

TAB_MAX_URL = 8192
# build 173: a page saved on this computer that the computer itself asked Clavis to open (Clavis is its browser): the files it handed, and
# the pages in their folders (so a saved page's own links work), are the only file:// addresses a tab opens; never one typed or asked by a page
_TAB_FILES = set()
TAB_FILE_EXT = (".html", ".htm", ".xhtml", ".xht", ".shtml", ".svg", ".pdf")
_TAB_PUSH = _queue.Queue()
_TAB_STATE = {"pusher": None, "hosts": [], "next": 1, "lock": _threading.Lock(), "monitor": None, "warned": set()}


def _tab_note(tag, exc=False):
    """A tab's trouble is written to the app's log once per kind, so a busy page cannot fill it."""
    if tag in _TAB_STATE["warned"]:
        return
    _TAB_STATE["warned"].add(tag)
    log_problem("tabs: " + tag, sys.exc_info() if exc else None)


def tab_file_ok(url):
    """build 173: a file:// address a tab may open: one the computer handed, or a page in the folder of one it handed (or below it)"""
    url = str(url or "")
    if url in _TAB_FILES:
        return True
    try:
        import posixpath
        from urllib.parse import urlsplit, unquote
        p = urlsplit(url)
        path = unquote(p.path)
        if p.scheme != "file" or p.netloc not in ("", "localhost") or not path.lower().endswith(TAB_FILE_EXT):
            return False
        # never climbing out of the folder (file:///folder/../elsewhere/page.html), never another separator
        if "/.." in path or "\\" in path or "\x00" in path:
            return False
        d = posixpath.dirname(posixpath.normpath(path)).rstrip("/") + "/"
        return any(d.startswith(posixpath.dirname(posixpath.normpath(unquote(urlsplit(f).path))).rstrip("/") + "/") for f in list(_TAB_FILES))
    except Exception:
        return False


def _loopback_spelling(host):
    """build 186: whether a host is this computer written another way (127.1, 0x7f.1, 2130706433), as browsers read such numbers."""
    try:
        import socket
        if host and all(c in "0123456789abcdefx." for c in host.lower()):
            return socket.inet_aton(host)[0] in (0, 127)
    except Exception:
        pass
    return False


def tab_url_ok(url):
    """A tab opens a page on the web: http or https, of a sane length, never Clavis's own address; build 173: or a page on this computer
    that the computer handed Clavis (tab_file_ok)."""
    url = str(url or "")
    if url.startswith("file://"):
        return len(url) <= TAB_MAX_URL and tab_file_ok(url)
    if len(url) > TAB_MAX_URL or not (url.startswith("https://") or url.startswith("http://")):
        return False
    try:
        from urllib.parse import urlsplit
        p = urlsplit(url)
        host = (p.hostname or "").lower()
        if not host or p.username or p.password:
            return False
        if (p.port or 80) == APP_PORT and (host.rstrip(".") in ("127.0.0.1", "localhost", "::1", "[::1]", "0.0.0.0", "0")
                                           or _loopback_spelling(host)):
            return False
    except Exception:
        return False
    return True


# the browser's keys, as a page in a tab may press them (Windows: a page's own script tells the app; on the Mac the app hears the keys
# itself). A page can send these words too, so only the harmless ones are taken from it: never a new window, never a closed tab back.
TAB_KEYS_FROM_PAGE = ("close", "next", "prev", "newtab", "addr") + tuple("nth%d" % i for i in range(1, 10))
TAB_KEYS_JS = r"""(function(){if(window.__clavisKeys)return;window.__clavisKeys=1;
document.addEventListener("keydown",function(e){var k=(e.key||"").toLowerCase(),c="";
if(e.ctrlKey&&k==="tab")c=e.shiftKey?"prev":"next";
else if(e.ctrlKey&&!e.altKey&&!e.metaKey){if(k==="t"&&!e.shiftKey)c="newtab";else if(k==="w")c="close";else if(k==="l")c="addr";else if(/^[1-9]$/.test(k))c="nth"+k;}
if(!c)return;e.preventDefault();e.stopPropagation();try{window.chrome.webview.postMessage("clavis-key:"+c);}catch(x){}},true);})();"""


# ------------------------------------------------ build 148: what each tab's page is given, and what the app fetches for it
# Her words (29 November 2026): "I don't want to see any scroll bars inside of Clavis' browser"; "Clavis' browser does not show the apps
# logo and just gives it its own placeholder ... show the apps logos on the tabs next to the website's name"; "I also want the browser's
# night mode to be applied to the website that I am on"; "I also want to be able to see my browser history and clear my cookies and
# caches. Not to mention that I want top notch security and encryption."
# Every page in a tab gets one small sheet of Clavis's own: no scroll bar is drawn, and scrolling is kept (the family's rule). Nothing
# else of Clavis is put in the page.
NOBAR_JS = r"""(function(){try{if(window.__clavisNobar)return;window.__clavisNobar=1;
var css="html,body{scrollbar-width:none!important}::-webkit-scrollbar{width:0!important;height:0!important;display:none!important;background:transparent!important}";
function put(){var r=document.documentElement;if(!r)return false;if(document.getElementById("__clavis_nobar"))return true;var s=document.createElement("style");
s.id="__clavis_nobar";s.textContent=css;(document.head||r).appendChild(s);return true;}
if(!put()){new MutationObserver(function(m,o){if(put())o.disconnect();}).observe(document,{childList:true,subtree:true});}
document.addEventListener("DOMContentLoaded",put);}catch(e){}})();"""

# Night on a page: a site with a dark look of its own shows it (the web view is told the computer is dark); a page that stays light is
# darkened with care: turned over once, its pictures, videos and drawings turned back, so they keep their own colours. "Darkened" in
# Display; "As each site offers" leaves out the second part; "As they are" neither. build 149: a page with no background of its own
# takes the web view's (example.com: color-scheme light dark), so light words mean it is dark already; and the first look waits a
# moment, for the web view's change of Day and Night to reach the page.
# build 151, her words (29 November 2026): "the app still ignores the Day/Night settings", with Carpe Diem's demo in its own Night inside
# Clavis by Day. Pages follow Clavis both ways: by Day a page that stays dark (its site's own dark choice) is lightened with the same
# care, as by Night a light page is darkened. The page is always measured as its site made it (Clavis's own sheet taken off first).
# mode: "dark" (Night), "light" (Day), anything else leaves the page as its site made it.
DARK_JS = r"""(function(mode){try{var ID="__clavis_dark",s=document.getElementById(ID);
if(mode!=="dark"&&mode!=="light"){if(s)s.remove();return "off";}
function lum(x){var m=/rgba?\(([^)]+)\)/.exec(x||"");if(!m)return null;var p=m[1].split(",").map(parseFloat);if(p.length>3&&p[3]<0.12)return null;
  return (0.2126*p[0]+0.7152*p[1]+0.0722*p[2])/255;}
function ground(){var d=document.documentElement,b=document.body;if(!d)return null;var l=b?lum(getComputedStyle(b).backgroundColor):null;
  if(l==null)l=lum(getComputedStyle(d).backgroundColor);
  if(l==null){var c=lum(getComputedStyle(b||d).color);l=(c!=null&&c>0.6)?0:1;}
  return l;}
var KEEP="img,video,picture,canvas,iframe,embed,object,svg image,[style*='background-image'],[data-clavis-keep]{filter:invert(1) hue-rotate(180deg)!important}";
function put(tag){var t=document.createElement("style");t.id=ID;t.setAttribute("data-on",tag);
  if(tag==="1")t.textContent="html{filter:invert(1) hue-rotate(180deg)!important;background:#fff!important}"+KEEP;
  else if(tag==="L")t.textContent="html{filter:invert(1) hue-rotate(180deg)!important;background:#111!important}"+KEEP;
  (document.head||document.documentElement).appendChild(t);s=t;}
function apply(){s=document.getElementById(ID);if(s){s.remove();s=null;}var l=ground();if(l==null)return;
  if(mode==="dark"&&l>0.55)put("1");else if(mode==="light"&&l<0.3)put("L");else put("0");}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply);else setTimeout(apply,150);setTimeout(apply,1500);return mode;}catch(e){return "error";}})(__MODE__)"""


# build 152, her words (29 November 2026): "I want for Clavis to show Carpe Diem's night mode seal logo on when the website is on dark mode
# in addition to showing the logo on top near the url area". Whether a page shows a dark look or a light one, as it stands: Clavis's
# care first (darkened by Night: dark; lightened by Day: light), else the page's own ground.
LOOK_JS = r"""(function(){try{var s=document.getElementById("__clavis_dark"),on=s?s.getAttribute("data-on"):"";if(on==="1")return "dark";if(on==="L")return "light";
function lum(x){var m=/rgba?\(([^)]+)\)/.exec(x||"");if(!m)return null;var p=m[1].split(",").map(parseFloat);if(p.length>3&&p[3]<0.12)return null;
  return (0.2126*p[0]+0.7152*p[1]+0.0722*p[2])/255;}
var d=document.documentElement,b=document.body;if(!d)return "";var l=b?lum(getComputedStyle(b).backgroundColor):null;if(l==null)l=lum(getComputedStyle(d).backgroundColor);
if(l==null){var c=lum(getComputedStyle(b||d).color);l=(c!=null&&c>0.6)?0:1;}return l<0.4?"dark":"light";}catch(e){return "";}})()"""


def dark_js(mode):
    """the darkening script for a page, by Night ("dark") or by Day ("light"), or to take Clavis's sheet off ("")"""
    return DARK_JS.replace("__MODE__", _json.dumps(mode or ""))


# The site's own logo: the links the page itself gives (largest first), else /favicon.ico. The app fetches it, without the site's cookies.
# build 150: each link's media too, so a logo the site gives for the night (media="(prefers-color-scheme: dark)") is found.
# build 155, her words (29 November 2026): "Clavis' web browser still does not recognise the websites logos and does not apply the right logo
# day mode look to Carpe Diem's demo website. It also distorts other apps logos and does not show their Day and Night mode looks." Her demo
# takes its own Day and Night pair apart as it loads and changes one logo in place with its own Night, so the pair Clavis read (build 150)
# was often the night one by day. Now each link says whether its media holds now ("on"), the page says whether it stands in the Night
# ("dark"), and the tab wears the logo the page itself shows now; "sig" lets the app see when the page changes it.
# the page's logo links as they stand: each with whether its media holds now; the same reading for ICON_JS and LOOKSIG_JS, so their
# signatures can be compared
_LINKS_JS = r"""function __links(){var out=[],seen={};function on(m){if(!m)return true;try{return !!(window.matchMedia&&window.matchMedia(m).matches);}catch(e){return true;}}
function add(h,sz,t,m){if(!h||seen[h])return;seen[h]=1;out.push({href:h,sizes:sz||"",type:t||"",media:m||"",on:on(m)});}
[].forEach.call(document.querySelectorAll("link[rel]"),function(l){var r=(l.getAttribute("rel")||"").toLowerCase();
  if(/(^|\s)(icon|shortcut|apple-touch-icon|apple-touch-icon-precomposed|mask-icon)(\s|$)/.test(r)&&!/mask-icon/.test(r))add(l.href,l.getAttribute("sizes"),l.getAttribute("type"),l.getAttribute("media"));});
add(location.origin+"/favicon.ico","","image/x-icon","");out=out.slice(0,10);
var sig=out.map(function(o){var h=o.href||"";return h.length+":"+h.slice(0,48)+h.slice(-48)+":"+o.media+":"+(o.on?1:0);}).join("|");return {icons:out,sig:sig};}"""
ICON_JS = r"""(function(){try{""" + _LINKS_JS + r"""var L=__links(),dk=false;try{dk=!!(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);}catch(e){}
return JSON.stringify({page:location.href,icons:L.icons,dark:dk,sig:L.sig});}catch(e){return "{}";}})()"""

# build 155: the look of the page and the signature of its logos, in one small script for the 3-second look at the tab on the screen
LOOKSIG_JS = (r"""(function(){var look="",sig="";try{look=__LOOK__;}catch(e){}try{""" + _LINKS_JS + r"""sig=__links().sig;}catch(e){}
return JSON.stringify({look:look,sig:sig});})()""").replace("__LOOK__", LOOK_JS)

# Find on this page: how many times the words stand in it, and the next (or the one before) chosen and shown
FIND_JS = r"""(function(q,back){try{var sel=window.getSelection&&window.getSelection();
if(!q){if(sel)sel.removeAllRanges();return JSON.stringify({count:0});}
var n=0,ql=q.toLowerCase(),w=document.createTreeWalker(document.body||document.documentElement,NodeFilter.SHOW_TEXT,null),t;
while((t=w.nextNode())){var p=t.parentNode;if(!p)continue;var g=p.nodeName;if(g==="SCRIPT"||g==="STYLE"||g==="NOSCRIPT"||g==="TEMPLATE")continue;
  var s=(t.nodeValue||"").toLowerCase(),i=s.indexOf(ql);while(i>=0){n++;i=s.indexOf(ql,i+ql.length);}if(n>9999)break;}
var f=n>0&&typeof window.find==="function"?window.find(q,false,!!back,true,false,false,false):false;
return JSON.stringify({count:n,found:!!f});}catch(e){return JSON.stringify({count:0});}})(__Q__,__B__)"""


def _public_ip(host):
    """True when a name leads only to addresses on the open internet (never this computer, the home network or a private range), so a
    page cannot use the app's logo fetching to reach a machine behind the router."""
    import ipaddress
    import socket
    try:
        infos = socket.getaddrinfo(host, None)
    except Exception:
        return False
    if not infos:
        return False
    for info in infos:
        try:
            ip = ipaddress.ip_address(info[4][0])
        except Exception:
            return False
        # build 152: a network with IPv6 alone carries a site's IPv4 address inside (NAT64, 64:ff9b::/96), or maps it (::ffff:0:0/96):
        # judged by the IPv4 address it carries, so such a network does not take every site's logo away
        if ip.version == 6:
            if ip in ipaddress.ip_network("64:ff9b::/96"):
                ip = ipaddress.ip_address(int(ip) & 0xFFFFFFFF)
            elif ip.ipv4_mapped is not None:
                ip = ip.ipv4_mapped
        if (ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved or ip.is_unspecified
                or getattr(ip, "is_site_local", False)):
            return False
    return True


def _sniff_image(data):
    """What a logo's bytes are, read from the bytes themselves; None when they are not a picture."""
    head = bytes(data[:64])
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if head.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if head[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "image/webp"
    if head[:4] == b"\x00\x00\x01\x00":
        return "image/x-icon"
    low = head.lstrip().lower()
    if low.startswith(b"<svg") or (low.startswith(b"<?xml") and b"<svg" in bytes(data[:400]).lower()):
        return "image/svg+xml"
    return None


ICON_CACHE = {}
ICON_MAX = 256 * 1024


def _icon_safe(url):
    """An address a logo may be fetched from: http or https, a name and no password, on the open internet only."""
    from urllib.parse import urlsplit
    try:
        p = urlsplit(str(url or ""))
    except Exception:
        return False
    return (p.scheme in ("http", "https") and bool(p.hostname) and not p.username and not p.password and len(str(url)) <= 2048
            and _public_ip(p.hostname))


def _png_of(w, h, rows):
    """A picture of w by h points (rows of red, green, blue and clearness, top first) written as a PNG, with zlib alone."""
    import struct
    import zlib

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    raw = b"".join(b"\x00" + bytes(r) for r in rows)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9))
            + chunk(b"IEND", b""))


def _dib_png(blob):
    """A bitmap kept inside an .ico (its colours, then the mask of what is clear) written as a PNG; None for a kind it cannot read."""
    import struct
    hs, bw, bh, planes, bpp, comp = struct.unpack_from("<IiiHHI", blob, 0)
    if hs < 40 or comp not in (0, 3) or not 0 < bw <= 512 or bpp not in (1, 4, 8, 24, 32):
        return None
    w, h = bw, abs(bh) // 2
    if not 0 < h <= 512:
        return None
    ncol = struct.unpack_from("<I", blob, 32)[0]
    off = hs + (12 if comp == 3 and hs == 40 else 0)
    pal = []
    if bpp <= 8:
        ncol = ncol or (1 << bpp)
        for i in range(ncol):
            q = off + 4 * i
            pal.append((blob[q + 2], blob[q + 1], blob[q]))
        off += 4 * ncol
    row, mrow = ((w * bpp + 31) // 32) * 4, ((w + 31) // 32) * 4
    moff = off + row * h
    if moff > len(blob):
        return None
    rows, seen_alpha = [], False
    for y in range(h):
        r0 = off + (h - 1 - y if bh > 0 else y) * row
        line = bytearray(w * 4)
        for x in range(w):
            if bpp == 32:
                b, g, r, a = blob[r0 + 4 * x:r0 + 4 * x + 4]
                seen_alpha = seen_alpha or a > 0
            elif bpp == 24:
                b, g, r = blob[r0 + 3 * x:r0 + 3 * x + 3]
                a = 255
            else:
                bit = x * bpp
                idx = (blob[r0 + bit // 8] >> (8 - bpp - bit % 8)) & ((1 << bpp) - 1)
                r, g, b = pal[idx] if idx < len(pal) else (0, 0, 0)
                a = 255
            line[4 * x:4 * x + 4] = bytes((r, g, b, a))
        rows.append(line)
    if bpp == 32 and not seen_alpha:
        for line in rows:
            line[3::4] = b"\xff" * w
    # the mask: what it marks is clear (a picture with its own clearness keeps that)
    if moff + mrow * h <= len(blob) and (bpp != 32 or not seen_alpha):
        for y in range(h):
            m0 = moff + (h - 1 - y if bh > 0 else y) * mrow
            line = rows[y]
            for x in range(w):
                if (blob[m0 + x // 8] >> (7 - x % 8)) & 1:
                    line[4 * x + 3] = 0
    return _png_of(w, h, rows)


def _ico_png(data):
    """The picture an .ico holds nearest the strip's size, as a PNG, which every web view draws (build 151: her site's .ico, seven
    PNGs in one file, drew nothing in her tab, the letter stood in its place): an embedded PNG is taken as it is, a bitmap is written
    out as PNG. None when none can be read."""
    import struct
    try:
        zero, kind, count = struct.unpack_from("<HHH", data, 0)
    except Exception:
        return None
    if zero != 0 or kind != 1 or not 0 < count <= 64:
        return None
    entries = []
    for i in range(count):
        try:
            w, h, _c, _r, _p, bpp, size, pos = struct.unpack_from("<BBBBHHII", data, 6 + 16 * i)
        except Exception:
            break
        if size >= 8 and pos + size <= len(data):
            entries.append((w or 256, bpp, bytes(data[pos:pos + size])))
    entries.sort(key=lambda e: (abs(e[0] - 64), -e[1]))   # nearest 64 points, then the richest colour
    for w, bpp, blob in entries:
        if blob[:8] == b"\x89PNG\r\n\x1a\n":
            return blob
        try:
            png = _dib_png(blob)
        except Exception:
            png = None
        if png:
            return png
    return None


def _icon_bytes(href):
    """One logo as (kind, bytes); None when it cannot be had or is not a picture. A picture written into the page itself (data:image/...)
    is read from the address; another is fetched with no cookies, 256 KB and 6 seconds at most, and a redirect is followed only to an
    address on the open internet (build 150), so a page cannot send the app to a machine behind the router."""
    import base64
    import urllib.request
    from urllib.parse import unquote_to_bytes
    href = str(href or "")
    if href[:11].lower() == "data:image/":
        if len(href) > ICON_MAX * 2:
            return None
        try:
            head, _, body = href.partition(",")
            data = base64.b64decode(body) if ";base64" in head.lower() else unquote_to_bytes(body)
        except Exception:
            return None
    else:
        if not _icon_safe(href):
            return None

        class Redirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, req, fp, code, msg, headers, newurl):
                if not _icon_safe(newurl):
                    return None
                return urllib.request.HTTPRedirectHandler.redirect_request(self, req, fp, code, msg, headers, newurl)
        data = None
        ways = _ssl_contexts() if href[:8].lower() == "https://" else [("plain", None)]
        for n, (kind, ctx) in enumerate(ways):
            try:
                handlers = [Redirect()] + ([urllib.request.HTTPSHandler(context=ctx)] if ctx is not None else [])
                opener = urllib.request.build_opener(*handlers)
                req = urllib.request.Request(href, headers={"User-Agent": "Mozilla/5.0 (Clavis)", "Accept": "image/*"})
                with opener.open(req, timeout=6) as r:
                    data = r.read(ICON_MAX + 1)
                if n:
                    _tab_note("a site's certificate was checked by the %s way" % kind)   # build 153: by kind only, never the site
                break
            except Exception as e:
                if _cert_refused(e) and n + 1 < len(ways):
                    continue                    # build 153: the certificate could not be checked this way: the next way
                _tab_note("a site's logo could not be fetched (%s%s)" % (type(e).__name__, ", its certificate unchecked" if _cert_refused(e) else ""))
                return None
    if not data or len(data) > ICON_MAX:
        return None
    mime = _sniff_image(data)
    if mime == "image/x-icon":                      # build 151: an .ico is sent on as the PNG it holds
        png = _ico_png(bytes(data))
        return ("image/png", png) if png else None
    return (mime, bytes(data)) if mime else None


def _svg_held(data, night):
    """An SVG logo that changes itself by Day and Night (@media (prefers-color-scheme: ...) inside it), held to the one asked for, so
    what the computer prefers never chooses for Clavis; None when the logo does not change itself. A logo is drawn at its own size,
    always wider than 0, so (min-width:0px) always holds and (max-width:0px) never does."""
    import re
    try:
        text = bytes(data).decode("utf-8")
    except Exception:
        return None
    dark = re.compile(r"\(\s*prefers-color-scheme\s*:\s*dark\s*\)", re.I)
    light = re.compile(r"\(\s*prefers-color-scheme\s*:\s*light\s*\)", re.I)
    if not (dark.search(text) or light.search(text)):
        return None
    yes, no = "(min-width:0px)", "(max-width:0px)"
    text = dark.sub(yes if night else no, text)
    text = light.sub(no if night else yes, text)
    return text.encode("utf-8")


def fetch_icon(candidates, page_url, dark=False):
    """The logo a page names for itself, by day and by night, as pictures the strip can show: {"light": data:..., "dark": data:... or ""}.
    build 150: the site's own logo for the night (a link with media="(prefers-color-scheme: dark)"); an SVG logo that changes itself is
    held once to Day and once to Night. A logo with no night look of its own is cared for on the page's side (src/browser.js)."""
    import base64
    import re
    from urllib.parse import urlsplit
    import hashlib
    try:
        origin = "{0.scheme}://{0.netloc}".format(urlsplit(page_url))
    except Exception:
        origin = ""
    # build 153: kept by the site and the very logos its page names (two pages of one site may name different ones: GitHub's Mac and PC
    # showed a page in its own Night given the logo of another page of the same address); a logo that could not be had is never kept
    # build 155: and whether each link holds now, and the page's Day or Night (the logo it shows now depends on both)
    names = sorted("%s|%s|%s" % (str(c.get("href") or ""), str(c.get("media") or ""), "0" if c.get("on") is False else "1")
                   for c in (candidates or []) if isinstance(c, dict))
    names.append("dark" if dark else "light")
    key = origin + "#" + hashlib.sha256("\n".join(names).encode("utf-8", "replace")).hexdigest()[:24] if origin else ""
    if key and key in ICON_CACHE:
        return ICON_CACHE[key]

    def score(c):
        s = str(c.get("sizes") or "").lower()
        t = str(c.get("type") or "").lower()
        n = 0
        for part in s.split():
            try:
                n = max(n, int(part.split("x")[0]))
            except Exception:
                if part == "any":
                    n = max(n, 64)
        if "svg" in t or str(c.get("href", "")).lower().split("?")[0].endswith(".svg"):
            n = max(n, 60)
        # build 151: a PNG or an SVG before an .ico of much the same size (the .ico is the one a web view may not draw)
        ico = "icon" in t or str(c.get("href", "")).lower().split("?")[0].endswith(".ico")
        return (-abs(min(n, 256) - 64) if n else -200) - (30 if ico else 0)

    def scheme(c):
        m = str(c.get("media") or "")
        return "dark" if re.search(r"prefers-color-scheme\s*:\s*dark", m, re.I) else ("light" if re.search(r"prefers-color-scheme\s*:\s*light", m, re.I) else "")

    had = {}   # build 155: each picture fetched once in a call, though the pair and the logo shown now may name the same

    def first(cands):
        for c in sorted(cands, key=score, reverse=True)[:4]:
            h = c.get("href")
            if h not in had:
                had[h] = _icon_bytes(h)
            got = had[h]
            if got:
                return got
        return None

    def addr(mime, data):
        return "data:%s;base64,%s" % (mime, base64.b64encode(data).decode("ascii"))
    cands = [c for c in (candidates or []) if isinstance(c, dict)]
    out = {"light": "", "dark": ""}
    got = first([c for c in cands if scheme(c) != "dark"])
    if got:
        mime, data = got
        if mime == "image/svg+xml":
            day, night = _svg_held(data, False), _svg_held(data, True)
            if day is not None:
                data = day
            if night is not None:
                out["dark"] = addr(mime, night)
        out["light"] = addr(mime, data)
    got = first([c for c in cands if scheme(c) == "dark"])
    if got:
        mime, data = got
        if mime == "image/svg+xml":
            night = _svg_held(data, True)
            if night is not None:
                data = night
        out["dark"] = addr(mime, data)
    # build 155: the logo the page shows now (the links whose media holds now, as a browser chooses), held to the page's Day or Night when
    # it is an SVG that changes itself; never turned or recoloured
    got = first([c for c in cands if c.get("on") is not False])
    if got:
        mime, data = got
        if mime == "image/svg+xml":
            held = _svg_held(data, bool(dark))
            if held is not None:
                data = held
        out["now"] = addr(mime, data)
        out["now_dark"] = bool(dark)
    if key and (out["light"] or out["dark"] or out.get("now")):
        ICON_CACHE[key] = out
    if not (out["light"] or out["dark"] or out.get("now")):
        _tab_note("a site named %d logo links and none could be had" % min(len(cands), 10))   # build 152: by count only, never the site
    return out


def _tab_pusher():
    while True:
        window, ev = _TAB_PUSH.get()
        try:
            window.run_js("window.LV&&LV.tabs&&LV.tabs.native(%s);void 0" % _json.dumps(ev, ensure_ascii=True))
        except Exception:
            _tab_note("the page did not hear what a tab did", True)


def tab_push(window, ev):
    if isinstance(ev, dict) and ev.get("t") == "icon":
        _TAB_STATE.setdefault("icons", set()).add(ev.get("id"))   # build 148: which tabs have had their logo (GitHub's test reads it)
    if _TAB_STATE["pusher"] is None:
        with _TAB_STATE["lock"]:
            if _TAB_STATE["pusher"] is None:
                t = _threading.Thread(target=_tab_pusher, name="clavis-tabs", daemon=True)
                t.start()
                _TAB_STATE["pusher"] = t
    _TAB_PUSH.put((window, ev))


class TabHost:
    """One Clavis window's tabs: the page holds their order and their names; this holds their web views."""

    def __init__(self, window, number=1, private=False):
        self.window = window
        self.number = number
        self.private = bool(private)   # build 165: a private window: none of its tabs keeps anything once it closes
        self.private_tabs = set()      # build 165: the tabs that keep nothing (a private window's, or a private tab in this one)
        self.views = {}         # id -> what the platform keeps for the tab
        self.info = {}          # id -> {"url", "title", "loading", "back", "fwd", "progress", "err"}
        self.active = 0         # 0: Clavis's own page
        self.rect = None        # the hole, in the page's pixels: (x, y, w, h, dpr)
        self.icon_sigs = {}     # build 155: per tab, the signature of the logo links its page named when they were last read
        self.lowered = False
        self.pending = ""       # a page to open once a new window's page says hello
        self.native = None
        self.failed = False
        self.theme = {"night": False, "pages": "auto"}   # build 148: night on the pages too
        self.solid = {"rects": [], "modal": False}       # build 148: where Clavis has something to press over the page (the Mac)
        self.looks = {}         # build 152: id -> "dark" or "light", the look each page shows, so its logo follows it
        self.watching = False
        _TAB_STATE["hosts"].append(self)
        try:
            window.events.loaded += self.page_loaded
            window.events.closing += self.window_closing
        except Exception:
            _tab_note("the window's events")

    # ---- the platform
    def ensure(self):
        if self.native is not None or self.failed:
            return self.native is not None
        try:
            if sys.platform == "darwin":
                n = _MacTabs(self)
            elif sys.platform == "win32":
                n = _WinTabs(self)
            else:
                self.failed = True
                return False
            if n.setup():
                self.native = n
                return True
        except Exception:
            _tab_note("tabs could not be set up on this computer; pages open in their own window", True)
        self.failed = True
        return False

    # ---- what the page asks
    def hello(self):
        ok = self.ensure()
        out = {"ok": ok, "platform": sys.platform, "win": self.number, "active": 0, "private": self.private,
               "tabs": [dict(self.info[i], id=i) for i in sorted(self.info)],
               "features": (self.native.features() if ok and hasattr(self.native, "features") else {})}
        if ok and self.pending:
            out["open"], self.pending = self.pending, ""
        if ok and self.active and self.active in self.info:
            out["active"] = self.active
        return out

    def open(self, url, active=True, private=None):
        if not tab_url_ok(url) or not self.ensure():
            return 0
        priv = self.private if private is None else bool(private)
        if priv and not (self.native.features() or {}).get("private"):
            return 0                    # build 165: never a private tab that would keep what it is given
        with _TAB_STATE["lock"]:
            tid = _TAB_STATE["next"]
            _TAB_STATE["next"] += 1
        if priv:
            self.private_tabs.add(tid)
        self.info[tid] = {"url": url, "title": "", "loading": True, "back": False, "fwd": False, "progress": 0, "err": "", "private": priv}
        self.native.create(tid, url)
        if active:
            self.show(tid)
        return tid

    def close(self, tid, next_active=0):
        tid = int(tid or 0)
        self.private_tabs.discard(tid)
        if tid in self.info and self.native:
            self.native.destroy(tid)
        self.info.pop(tid, None)
        self.looks.pop(tid, None)
        if self.active == tid or next_active:
            self.show(next_active if next_active in self.info else 0)
        return True

    def show(self, tid):
        tid = int(tid or 0)
        if tid and tid not in self.info:
            tid = 0
        self.active = tid
        if self.native:
            self.native.show(tid, hidden=self.lowered)
            if tid and hasattr(self.native, "look"):
                self.native.look(tid, 0.3)        # build 152: the tab shown is looked at again
                self.watch_looks()
        self.title()
        return True

    def go(self, tid, what):
        tid = int(tid or 0)
        if tid in self.info and what in ("back", "forward", "reload", "stop") and self.native:
            self.native.go(tid, what)
        return True

    def load(self, tid, url):
        tid = int(tid or 0)
        if tid in self.info and tab_url_ok(url) and self.native:
            self.native.load(tid, url)
            return True
        return False

    def layout(self, rect):
        try:
            r = (float(rect.get("x", 0)), float(rect.get("y", 0)), max(0.0, float(rect.get("w", 0))), max(0.0, float(rect.get("h", 0))),
                 max(0.5, min(4.0, float(rect.get("dpr", 1) or 1))))
        except Exception:
            return False
        self.rect = r
        if self.native:
            self.native.place(r)
        return True

    def lower(self, on):
        """Clavis lays a sheet, a menu or a panel over the page: a still picture of the page first, then its view is set aside."""
        on = bool(on)
        self.lowered = on
        tid = self.active
        if not self.native or not tid or tid not in self.info:
            return True
        if not on:
            self.native.show(tid, hidden=False)
            return True

        def pictured(src):
            if src:
                tab_push(self.window, {"t": "snap", "id": tid, "src": src})

            def aside():
                if self.lowered and self.active == tid and self.native:
                    self.native.show(tid, hidden=True)
            _threading.Timer(0.09 if src else 0.0, lambda: self.native and self.native.on_ui(aside)).start()
        self.native.snapshot(tid, pictured)
        return True

    # ---- build 148: night on the pages, clearing, find, print, zoom, and Clavis over the page
    def set_theme(self, o):
        try:
            night = bool((o or {}).get("night"))
            pages = str((o or {}).get("pages") or "auto")
            if pages not in ("auto", "site", "off"):
                pages = "auto"
            if (o or {}).get("lang"):   # build 224: and the language, for the program's own words
                set_lang(o["lang"])
        except Exception:
            return False
        self.theme = {"night": night, "pages": pages}
        if self.native and hasattr(self.native, "theme"):
            self.native.theme(self.theme)
        return True

    def dark_now(self):
        """(the web view dark, what Clavis does to a page that has no look of its own for the hour): by Night "dark" (a light page
        darkened with care), by Day "light" (build 151: a page that stays dark lightened with care), when Pages follow Clavis"""
        t = self.theme
        night, pages = bool(t.get("night")), t.get("pages")
        if pages == "off":
            return (False, "")
        if pages == "site":
            return (night, "")
        return (night, "dark" if night else "light")

    def clear(self, o):
        o = o if isinstance(o, dict) else {}
        what = {"cookies": bool(o.get("cookies")), "cache": bool(o.get("cache"))}
        if not (what["cookies"] or what["cache"]) or not self.native or not hasattr(self.native, "clear"):
            return {"ok": False}
        return self.native.clear(what)

    def find(self, tid, text, back=False):
        tid = int(tid or 0)
        text = str(text or "")[:200]
        if tid not in self.info or not self.native or not hasattr(self.native, "find"):
            return None
        return self.native.find(tid, text, bool(back))

    def print_page(self, tid):
        tid = int(tid or 0)
        if tid in self.info and self.native and hasattr(self.native, "print_page"):
            self.native.print_page(tid)
            return True
        return False

    def zoom_page(self, tid, how):
        tid = int(tid or 0)
        if tid in self.info and how in ("zoomin", "zoomout", "zoom0") and self.native:
            return self.native.zoom(tid, how)
        return None

    def set_solid(self, o):
        """Where Clavis has something to press over the page: the side buttons, the notes, a menu, a sheet (modal: all of it). Build 172:
        each part may give the radius of its corners as a fifth number, so Windows cuts a round button round."""
        rects = []
        try:
            for r in (o or {}).get("rects") or []:
                v = [float(n) for n in list(r)[:5]]
                x, y, w, h = v[:4]
                if w > 0 and h > 0:
                    rects.append((x, y, w, h, max(0.0, v[4]) if len(v) > 4 else 0.0))
        except Exception:
            rects = []
        self.solid = {"rects": rects[:64], "modal": bool((o or {}).get("modal"))}
        if self.solid["modal"] and self.native and hasattr(self.native, "focus_page"):
            self.native.focus_page()
        if self.native and hasattr(self.native, "cut"):
            self.native.cut()          # build 172: Windows cuts them out of the page's view, so they stand over the live page
        return True

    def passes(self, x, y):
        """The Mac's pointer, over Clavis's clear page: true where the page in the tab should have it (in the hole, and on nothing of
        Clavis's)."""
        if not self.active or self.active not in self.info or not self.rect or self.solid.get("modal"):
            return False
        hx, hy, hw, hh = self.rect[:4]
        if not (hx <= x < hx + hw and hy <= y < hy + hh):
            return False
        for q in self.solid.get("rects") or ():
            rx, ry, rw, rh = q[:4]
            if rx <= x < rx + rw and ry <= y < ry + rh:
                return False
        return True

    def icon_for(self, tid, candidates, page_url, fallback=None, sig="", dark=False):
        """The site's own logo, by day and by night (build 150), fetched away from the window's thread and sent to the strip; when the
        page names none that can be had, fallback (Windows: the web view's own logo). build 155: with the logo the page shows now
        ("now"), which the tab wears, and the signature of the links read (sig), so a change the page makes is seen."""
        if sig:
            self.icon_sigs[tid] = str(sig)

        def run():
            got = fetch_icon(candidates, page_url, bool(dark)) or {}
            if tid not in self.info:
                return
            if got.get("light") or got.get("dark") or got.get("now"):
                tab_push(self.window, {"t": "icon", "id": tid, "src": got.get("light") or got.get("dark") or got.get("now"), "dark": got.get("dark") or "",
                                       "now": got.get("now") or "", "nowDark": bool(got.get("now_dark")), "url": page_url})
            elif fallback is not None:
                fallback()
        _threading.Thread(target=run, name="clavis-icon", daemon=True).start()

    # ---- what a tab tells
    def told(self, tid, **state):
        if tid not in self.info:
            return
        i = self.info[tid]
        i.update({k: v for k, v in state.items() if k in ("url", "title", "loading", "back", "fwd", "progress", "err")})
        tab_push(self.window, dict(i, t="tab", id=tid))
        if tid == self.active and ("title" in state or "url" in state):
            self.title()

    def adopted(self, tid, url, active=True, private=False):
        """A page in a tab opened another (a link with a target, or its script): it is a tab of this window too (build 165: a private
        tab's, private too)."""
        if private:
            self.private_tabs.add(tid)
        self.info[tid] = {"url": url or "", "title": "", "loading": True, "back": False, "fwd": False, "progress": 0, "err": "", "private": bool(private)}
        tab_push(self.window, {"t": "new", "id": tid, "url": url or "", "active": bool(active), "loading": True, "private": bool(private)})
        if active:
            self.active = tid
            self.native.show(tid, hidden=self.lowered)

    def closed_by_page(self, tid):
        """A page closed itself (window.close): its tab goes."""
        order = sorted(self.info)
        nxt = 0
        if tid in order:
            i = order.index(tid)
            rest = order[:i] + order[i + 1:]
            nxt = rest[min(i, len(rest) - 1)] if rest else 0
        was = self.active == tid
        if self.native:
            self.native.destroy(tid)
        self.info.pop(tid, None)
        tab_push(self.window, {"t": "close", "id": tid, "active": nxt if was else self.active})
        if was:
            self.show(nxt)

    def key(self, cmd, trusted=False):
        if not trusted and cmd not in TAB_KEYS_FROM_PAGE:
            return
        tab_push(self.window, {"t": "key", "cmd": cmd})

    def title(self):
        try:
            i = self.info.get(self.active) if self.active else None
            t = " ".join(str((i or {}).get("title") or "").split())[:120]
            if i and not t:
                from urllib.parse import urlsplit
                t = urlsplit(i.get("url") or "").hostname or ""
            text = ("%s · %s" % (t, WINDOW_TITLE)) if t else WINDOW_TITLE
            _threading.Thread(target=lambda: self.window.set_title(text), daemon=True).start()
        except Exception:
            _tab_note("the window's title")

    # ---- the window
    def page_loaded(self):
        """Clavis's page (re)loaded, after a lock or a reload: Clavis alone shows until the page asks for a tab again."""
        self.lowered = False
        if self.active and self.native:
            self.active = 0
            self.native.on_ui(lambda: self.native and self.native.show(0, hidden=False))

    # ---- build 152: the look each page shows (dark or light), so its tab and its address wear the site's logo for that look
    def look_of(self, tid, value):
        v, sig = value, ""
        if isinstance(v, str) and v.strip().startswith("{"):
            try:
                o = _json.loads(v)
                v, sig = o.get("look") or "", str(o.get("sig") or "")
            except Exception:
                v = ""
        elif isinstance(v, dict):
            v, sig = v.get("look") or "", str(v.get("sig") or "")
        v = str(v or "").strip().strip('"')
        if tid not in self.info:
            return
        # build 155: the page changed the logo it shows (her demo does, with its own Night): read it again
        if sig and tid in self.icon_sigs and sig != self.icon_sigs.get(tid):
            self.icon_sigs[tid] = sig
            try:
                if self.native is not None and hasattr(self.native, "icons_again"):
                    self.native.icons_again(tid)
            except Exception:
                pass
        if v not in ("dark", "light") or self.looks.get(tid) == v:
            return
        self.looks[tid] = v
        tab_push(self.window, {"t": "look", "id": tid, "look": v})

    def watch_looks(self):
        """the tab shown is looked at every 3 seconds (a site may turn to its own Night, as Carpe Diem's demo does): one small script,
        only for the tab on the screen"""
        if self.watching:
            return
        self.watching = True

        def run():
            import time
            while self.watching:
                time.sleep(3.0)
                try:
                    tid = self.active
                    if tid and tid in self.info and not self.lowered and self.native is not None and hasattr(self.native, "look"):
                        self.native.look(tid, 0)
                except Exception:
                    pass
        _threading.Thread(target=run, name="clavis-look", daemon=True).start()

    def window_closing(self):
        self.watching = False
        try:
            if self.native:
                n = self.native
                for tid in list(self.views):
                    n.on_ui(lambda tid=tid: n.destroy(tid))
        except Exception:
            _tab_note("the tabs were not all put away")
        if self in _TAB_STATE["hosts"]:
            _TAB_STATE["hosts"].remove(self)


def new_window(url="", first=None, private=False):
    """A Clavis window of its own (build 147): Clavis's page again, at the same address, opening the page given in its first tab."""
    try:
        import webview
    except Exception:
        return False
    try:
        base = APP_URL   # build 186: the app's own page at the address it holds, whatever another window shows
        with _TAB_STATE["lock"]:
            n = len(_TAB_STATE["hosts"]) + 1
        api = Api()
        width, height = last_window_size()
        home = "%s?cvwin=%d%s" % (base, n, "&private=1" if private else "")
        w = webview.create_window(WINDOW_TITLE, home, js_api=api, width=width, height=height,
                                  min_size=(MIN_WIDTH, MIN_HEIGHT), background_color=BACKGROUND, text_select=True)
        api._window = w
        watch_the_page(w, home)   # build 186
        api._host = TabHost(w, n, private)
        if url and tab_url_ok(url):
            api._host.pending = url
        return True
    except Exception:
        _tab_note("a new window could not be opened", True)
        return False


# ------------------------------------------------ the Mac: a WKWebView of its own for each tab, in Clavis's window
_MAC = {}


def _mac_classes():
    if _MAC:
        return _MAC
    import AppKit
    import WebKit
    import objc

    class ClavisTabFrame(AppKit.NSView):
        """The window's content: Clavis's page fills it; the tabs' views lie over it, where the page leaves its hole."""

        def isFlipped(self):
            return True

    class ClavisTabDelegate(AppKit.NSObject):
        """A tab's navigation, its dialogs and what it becomes (its title, address, loading, back and forward)."""

        def initWithTabs_id_(self, tabs, tid):
            self = objc.super(ClavisTabDelegate, self).init()
            if self is None:
                return None
            self.tabs = tabs
            self.tid = tid
            self.last = 0.0
            return self

        # -- where a tab may go
        def webView_decidePolicyForNavigationAction_decisionHandler_(self, wv, action, handler):
            policy = WebKit.WKNavigationActionPolicyAllow
            try:
                u = action.request().URL()
                s = str(u.absoluteString()) if u is not None else ""
                scheme = (str(u.scheme()) if u is not None and u.scheme() else "").lower()
                frame = action.targetFrame()
                main = frame is None or bool(frame.isMainFrame())
                if scheme in ("http", "https"):
                    try:
                        should_download = bool(action.shouldPerformDownload())
                    except Exception:
                        should_download = False
                    if should_download and hasattr(WebKit, "WKDownload"):
                        policy = 2  # WKNavigationActionPolicyDownload (build 148)
                    elif main and not tab_url_ok(s):
                        policy = WebKit.WKNavigationActionPolicyCancel
                    elif (action.navigationType() == WebKit.WKNavigationTypeLinkActivated and frame is not None
                          and (int(action.modifierFlags()) & int(AppKit.NSEventModifierFlagCommand) or int(action.buttonNumber()) == 2)):
                        policy = WebKit.WKNavigationActionPolicyCancel
                        self.tabs.from_page(s, active=False)
                elif scheme == "file":   # build 173: a page on this computer the computer handed Clavis, or one beside it
                    if not tab_url_ok(s):
                        policy = WebKit.WKNavigationActionPolicyCancel
                elif scheme in ("about", "blob", "data"):
                    if scheme == "data" and main:
                        policy = WebKit.WKNavigationActionPolicyCancel
                elif scheme in ("mailto", "tel", "facetime", "sms"):
                    policy = WebKit.WKNavigationActionPolicyCancel
                    AppKit.NSWorkspace.sharedWorkspace().openURL_(u)
                else:
                    policy = WebKit.WKNavigationActionPolicyCancel
            except Exception:
                _tab_note("a tab's navigation could not be judged", True)
            handler(policy)

        def webView_decidePolicyForNavigationResponse_decisionHandler_(self, wv, response, handler):
            try:
                if response.canShowMIMEType():
                    handler(WebKit.WKNavigationResponsePolicyAllow)
                    return
                # build 148: a file to keep is downloaded by Clavis itself into Downloads (macOS 11.3 and later); before, the browser
                if hasattr(WebKit, "WKDownload"):
                    handler(2)  # WKNavigationResponsePolicyDownload
                    return
                u = response.response().URL()
                handler(WebKit.WKNavigationResponsePolicyCancel)
                if u is not None:
                    open_url(str(u.absoluteString()))  # a file to keep: the computer's browser downloads it
            except Exception:
                _tab_note("a tab's answer could not be judged", True)
                handler(WebKit.WKNavigationResponsePolicyAllow)

        # build 148: downloads, kept in the Downloads folder, and named in Clavis's own words as they go
        def webView_navigationResponse_didBecomeDownload_(self, wv, response, download):
            self.tabs.download(download)

        def webView_navigationAction_didBecomeDownload_(self, wv, action, download):
            self.tabs.download(download)

        # build 148: a page asking for the camera or the microphone is asked about, by name, every time; refused unless she says yes
        def webView_requestMediaCapturePermissionForOrigin_initiatedByFrame_type_decisionHandler_(self, wv, origin, frame, kind, handler):
            ok = False
            try:
                what = say({0: "camera", 1: "microphone", 2: "both"}.get(int(kind), "either"))
                ok = _mac_alert(str(origin.host() or say("this page")), say("asks") % what, "confirm") is True
            except Exception:
                _tab_note("a page's question about the camera", True)
            handler(1 if ok else 2)  # WKPermissionDecisionGrant, WKPermissionDecisionDeny

        def webView_didStartProvisionalNavigation_(self, wv, nav):
            self.tabs.tell(self.tid, wv, err="")

        def webView_didCommitNavigation_(self, wv, nav):
            self.tabs.tell(self.tid, wv)

        def webView_didFinishNavigation_(self, wv, nav):
            self.tabs.tell(self.tid, wv)
            self.tabs.icons(self.tid, wv)   # build 148: the site's own logo for its tab

        def webView_didFailNavigation_withError_(self, wv, nav, error):
            self.tabs.failed(self.tid, wv, error)

        def webView_didFailProvisionalNavigation_withError_(self, wv, nav, error):
            self.tabs.failed(self.tid, wv, error)

        def webViewWebContentProcessDidTerminate_(self, wv):
            try:
                wv.reload()
            except Exception:
                pass

        # -- what a page opens or closes
        def webView_createWebViewWithConfiguration_forNavigationAction_windowFeatures_(self, wv, config, action, features):
            try:
                u = action.request().URL()
                s = str(u.absoluteString()) if u is not None else ""
                if s and not s.startswith("about:") and not tab_url_ok(s):
                    return None
                return self.tabs.adopt(config, s)
            except Exception:
                _tab_note("a page's new window could not become a tab", True)
                return None

        def webViewDidClose_(self, wv):
            self.tabs.host.closed_by_page(self.tid)

        # -- a page's own questions
        def webView_runJavaScriptAlertPanelWithMessage_initiatedByFrame_completionHandler_(self, wv, message, frame, handler):
            try:
                _mac_alert(_mac_who(frame), str(message), None)
            finally:
                handler()

        def webView_runJavaScriptConfirmPanelWithMessage_initiatedByFrame_completionHandler_(self, wv, message, frame, handler):
            ok = False
            try:
                ok = _mac_alert(_mac_who(frame), str(message), "confirm") is True
            finally:
                handler(ok)

        def webView_runJavaScriptTextInputPanelWithPrompt_defaultText_initiatedByFrame_completionHandler_(self, wv, prompt, default, frame, handler):
            out = None
            try:
                out = _mac_alert(_mac_who(frame), str(prompt), "prompt", str(default or ""))
            finally:
                handler(out)

        def webView_runOpenPanelWithParameters_initiatedByFrame_completionHandler_(self, wv, params, frame, handler):
            urls = None
            try:
                panel = AppKit.NSOpenPanel.openPanel()
                panel.setAllowsMultipleSelection_(bool(params.allowsMultipleSelection()))
                try:
                    panel.setCanChooseDirectories_(bool(params.allowsDirectories()))
                except Exception:
                    pass
                panel.setCanChooseFiles_(True)
                if panel.runModal() == AppKit.NSModalResponseOK:
                    urls = panel.URLs()
            except Exception:
                _tab_note("a page's file chooser", True)
            handler(urls)

        # -- what it becomes
        def observeValueForKeyPath_ofObject_change_context_(self, path, obj, change, context):
            import time as _t
            if path == "estimatedProgress":
                now = _t.time()
                if now - self.last < 0.15:
                    return
                self.last = now
            self.tabs.tell(self.tid, obj)

    class ClavisDownload(AppKit.NSObject):
        """build 148: one file a page offered, saved in Downloads under a name of its own"""

        def initWithTabs_(self, tabs):
            self = objc.super(ClavisDownload, self).init()
            if self is None:
                return None
            self.tabs = tabs
            self.name = ""
            return self

        def download_decideDestinationUsingResponse_suggestedFilename_completionHandler_(self, dl, response, name, handler):
            try:
                import Foundation
                folder = os.path.join(os.path.expanduser("~"), "Downloads")
                os.makedirs(folder, exist_ok=True)
                base = os.path.basename(str(name or "download")).strip() or "download"
                base = "".join(ch for ch in base if ch not in '/\\:*?"<>|')[:180] or "download"
                stem, ext = os.path.splitext(base)
                path, n = os.path.join(folder, base), 1
                while os.path.exists(path):
                    n += 1
                    path = os.path.join(folder, "%s (%d)%s" % (stem, n, ext))
                self.name = os.path.basename(path)
                tab_push(self.tabs.host.window, {"t": "download", "state": "start", "name": self.name})
                handler(Foundation.NSURL.fileURLWithPath_(path))
            except Exception:
                _tab_note("a download's place", True)
                handler(None)

        def downloadDidFinish_(self, dl):
            tab_push(self.tabs.host.window, {"t": "download", "state": "done", "name": self.name, "where": "Downloads"})
            self.tabs.downloads.discard(self)

        def download_didFailWithError_resumeData_(self, dl, error, data):
            tab_push(self.tabs.host.window, {"t": "download", "state": "failed", "name": self.name or "download"})
            self.tabs.downloads.discard(self)

    _MAC.update(Frame=ClavisTabFrame, Delegate=ClavisTabDelegate, Download=ClavisDownload)
    return _MAC


def _mac_host_of_page(view):
    for h in list(_TAB_STATE["hosts"]):
        n = h.native
        if n is not None and getattr(n, "page", None) is not None and (n.page is view or n.page == view):
            return h
    return None


def _mac_clear_page(page_cls):
    """build 148: Clavis's page lies over the tabs' web views and is clear where the page shows. The pointer is passed through to the
    page in the tab wherever Clavis has nothing to press (TabHost.passes); Clavis's page does not answer the pointer's moves there, so
    the page's own cursor and hover stay its own. Made once, on pywebview's web view class."""
    if "clear" in _MAC:
        return _MAC["clear"]
    try:
        import objc

        def own(view, point_in_window):
            host = _mac_host_of_page(view)
            if host is None or host.native is None or not getattr(host.native, "floating", False):
                return None, None
            p = view.convertPoint_fromView_(point_in_window, None)
            y = p.y if view.isFlipped() else view.bounds().size.height - p.y
            return host, (p.x, y)

        def hitTest_(self, point):
            try:
                sup = self.superview()
                if sup is not None:
                    host, xy = own(self, sup.convertPoint_toView_(point, None))
                    if host is not None and host.passes(xy[0], xy[1]):
                        return None
            except Exception:
                pass
            return objc.super(page_cls, self).hitTest_(point)

        def mouseMoved_(self, event):
            try:
                host, xy = own(self, event.locationInWindow())
                if host is not None and host.passes(xy[0], xy[1]):
                    return
            except Exception:
                pass
            objc.super(page_cls, self).mouseMoved_(event)

        def cursorUpdate_(self, event):
            try:
                host, xy = own(self, event.locationInWindow())
                if host is not None and host.passes(xy[0], xy[1]):
                    return
            except Exception:
                pass
            objc.super(page_cls, self).cursorUpdate_(event)
        # build 149: PyObjC adds a category's methods only when the category bears the very name of the class it extends
        # (objc/_category.py: "Category name must be same as class name"); build 148 named it otherwise, so on GitHub's Mac the
        # page stayed solid and the side buttons kept their column. The three methods alone are given, under pywebview's own name.
        cat = objc.Category(page_cls)
        type(cat)(page_cls.__name__, (cat,), {"hitTest_": hitTest_, "mouseMoved_": mouseMoved_, "cursorUpdate_": cursorUpdate_})
        _MAC["clear"] = True
    except Exception:
        _tab_note("Clavis's page could not be made clear over the tabs; the side buttons keep their column", True)
        _MAC["clear"] = False
    return _MAC["clear"]


# build 165: the trackers kept off the pages in tabs. Written for the family by hand: the hosts that follow a person from site to site
# (advertising, measurement, session recording, data brokers), blocked only when another site loads them, so a site of their own still
# opens when it is visited. The Mac lays them on every tab as WebKit's own content rules; Windows's WebView2 has its own Strict
# tracking prevention, set on every tab since build 148.
TRACKER_DOMAINS = (
    "doubleclick.net", "googleadservices.com", "googlesyndication.com", "google-analytics.com", "googletagmanager.com",
    "googletagservices.com", "2mdn.net", "app-measurement.com", "adservice.google.com", "facebook.net", "amazon-adsystem.com",
    "assoc-amazon.com", "demdex.net", "omtrdc.net", "2o7.net", "everesttech.net", "bluekai.com", "addthis.com", "krxd.net",
    "exelator.com", "eyeota.net", "adnxs.com", "criteo.com", "criteo.net", "rubiconproject.com", "pubmatic.com", "openx.net",
    "casalemedia.com", "indexww.com", "sharethrough.com", "triplelift.com", "3lift.com", "smartadserver.com", "adform.net",
    "yieldmo.com", "gumgum.com", "teads.tv", "outbrain.com", "taboola.com", "revcontent.com", "mgid.com", "zemanta.com",
    "media.net", "contextweb.com", "sovrn.com", "lijit.com", "bidswitch.net", "adsrvr.org", "mathtag.com", "rlcdn.com",
    "agkn.com", "tapad.com", "adroll.com", "quantserve.com", "quantcount.com", "scorecardresearch.com", "imrworldwide.com",
    "chartbeat.com", "chartbeat.net", "parsely.com", "hotjar.com", "hotjar.io", "fullstory.com", "mouseflow.com", "crazyegg.com",
    "luckyorange.com", "inspectlet.com", "smartlook.com", "quantummetric.com", "contentsquare.net", "clicktale.net",
    "sessioncam.com", "decibelinsight.net", "segment.com", "segment.io", "mixpanel.com", "amplitude.com", "heapanalytics.com",
    "kissmetrics.com", "woopra.com", "statcounter.com", "nr-data.net", "optimizely.com", "zedo.com", "serving-sys.com",
    "flashtalking.com", "moatads.com", "doubleverify.com", "adsafeprotected.com", "hs-analytics.net", "clarity.ms",
    "sc-static.net", "disqusads.com", "adition.com", "adtech.de", "advertising.com", "bidr.io", "adsymptotic.com", "dotomi.com",
    "emxdgt.com", "33across.com", "yieldlab.net", "smaato.net", "inmobi.com", "mookie1.com",
)
TRACKER_HOSTS = (
    "bat.bing.com", "analytics.twitter.com", "static.ads-twitter.com", "ads-api.twitter.com", "analytics.tiktok.com",
    "mc.yandex.ru", "hm.baidu.com", "ads.yahoo.com", "analytics.yahoo.com", "track.hubspot.com", "munchkin.marketo.net",
    "pi.pardot.com", "tr.snapchat.com", "js-agent.newrelic.com", "snap.licdn.com", "px.ads.linkedin.com", "ct.pinterest.com",
    "q.quora.com", "events.redditmedia.com", "connect.facebook.net",
)
TRACKERS_V = 1


def _tracker_rules():
    out = []
    for d in TRACKER_DOMAINS:
        out.append({"trigger": {"url-filter": "^[^:]+://+([^:/]+\\.)?" + d.replace(".", "\\.") + "[:/]", "load-type": ["third-party"]},
                    "action": {"type": "block"}})
    for h in TRACKER_HOSTS:
        out.append({"trigger": {"url-filter": "^[^:]+://+" + h.replace(".", "\\.") + "[:/]", "load-type": ["third-party"]},
                    "action": {"type": "block"}})
    return _json.dumps(out, separators=(",", ":"))


def _mac_rules(ucc=None):
    """build 165: the trackers' list, compiled once by WebKit (and kept by it between runs), laid on each tab's controller; a tab made
    before it is ready is given it as soon as it is. Called on the main thread."""
    st = _MAC.setdefault("rules", {"list": None, "wait": [], "asked": False, "failed": False})
    if ucc is not None:
        if st["list"] is not None:
            try:
                ucc.addContentRuleList_(st["list"])
            except Exception:
                _tab_note("the trackers' list could not be laid on a tab", True)
        elif not st["failed"]:
            st["wait"].append(ucc)
    if st["asked"]:
        return st["list"] is not None
    st["asked"] = True
    try:
        import WebKit
        store = WebKit.WKContentRuleListStore.defaultStore()
        ident = "apptabs-trackers-%d" % TRACKERS_V

        def done(rl, err):
            if rl is None:
                st["failed"] = True
                st["wait"] = []
                _tab_note("the trackers' list was not compiled: %s" % err)
                return
            st["list"] = rl
            for c in st["wait"]:
                try:
                    c.addContentRuleList_(rl)
                except Exception:
                    _tab_note("the trackers' list could not be laid on a tab", True)
            st["wait"] = []

        def looked(rl, err):
            if rl is not None:
                done(rl, None)
                return
            try:
                store.compileContentRuleListForIdentifier_encodedContentRuleList_completionHandler_(ident, _tracker_rules(), done)
            except Exception:
                st["failed"] = True
                _tab_note("the trackers' list could not be compiled", True)

        store.lookUpContentRuleListForIdentifier_completionHandler_(ident, looked)
    except Exception:
        st["failed"] = True
        _tab_note("the trackers' list (an older macOS)", True)
    return st["list"] is not None


def _mac_store():
    """build 148: the pages in tabs keep their cookies and data in a store of their own (macOS 14 and later), apart from Clavis's own
    library, so clearing them can never touch Clavis's; before macOS 14, the computer's store, cleared record by record (never Clavis's)."""
    if "store" in _MAC:
        return _MAC["store"]
    import WebKit
    store, own = None, False
    try:
        if hasattr(WebKit.WKWebsiteDataStore, "dataStoreForIdentifier_"):
            import Foundation
            path = os.path.join(storage_dir(), "tabs_store_id.txt")
            sid = ""
            try:
                with open(path, encoding="utf-8") as f:
                    sid = f.read().strip()
            except Exception:
                sid = ""
            u = Foundation.NSUUID.alloc().initWithUUIDString_(sid) if sid else None
            if u is None:
                u = Foundation.NSUUID.UUID()
                try:
                    with open(path, "w", encoding="utf-8") as f:
                        f.write(str(u.UUIDString()))
                except Exception:
                    pass
            store = WebKit.WKWebsiteDataStore.dataStoreForIdentifier_(u)
            own = store is not None
    except Exception:
        _tab_note("the tabs' own store (macOS 14 and later)", True)
        store = None
    if store is None:
        store = WebKit.WKWebsiteDataStore.defaultDataStore()
    _MAC["store"], _MAC["store_own"] = store, own
    return store


def _mac_who(frame):
    try:
        o = frame.securityOrigin()
        return str(o.host()) or say("this page")
    except Exception:
        return say("this page")


def _mac_alert(title, text, kind, default=""):
    import AppKit
    a = AppKit.NSAlert.alloc().init()
    a.setMessageText_(str(title)[:120])
    a.setInformativeText_(str(text)[:4000])
    a.addButtonWithTitle_(say("ok"))
    field = None
    if kind in ("confirm", "prompt"):
        a.addButtonWithTitle_(say("cancel"))
    if kind == "prompt":
        field = AppKit.NSTextField.alloc().initWithFrame_(AppKit.NSMakeRect(0, 0, 320, 24))
        field.setStringValue_(default)
        a.setAccessoryView_(field)
    r = a.runModal()
    ok = r == AppKit.NSAlertFirstButtonReturn
    if kind == "prompt":
        return str(field.stringValue()) if ok else None
    return ok


def _mac_host_of(win):
    """Which Clavis window a key was pressed in."""
    if win is None:
        return None
    for h in list(_TAB_STATE["hosts"]):
        w = getattr(h.native, "win", None)
        if w is not None and (w is win or w == win):
            return h
    return None


def _mac_key_cmd(event):
    """The browser's keys, read from the key itself (a page cannot make these)."""
    import AppKit
    f = int(event.modifierFlags())
    cmd, ctrl = f & int(AppKit.NSEventModifierFlagCommand), f & int(AppKit.NSEventModifierFlagControl)
    shift, alt = f & int(AppKit.NSEventModifierFlagShift), f & int(AppKit.NSEventModifierFlagOption)
    ch = str(event.charactersIgnoringModifiers() or "").lower()
    code = int(event.keyCode())
    if ctrl and code == 48:  # Tab
        return "prev" if shift else "next"
    if not cmd or ctrl:
        return ""
    if alt and code in (123, 124):  # the arrows, as Chrome has them
        return "prev" if code == 123 else "next"
    if alt:
        return ""
    if ch == "t":
        return "reopen" if shift else "newtab"
    if ch == "w" and not shift:
        return "close"
    if ch == "n":
        return "newpriv" if shift else "newwin"   # build 165: ⇧⌘N, a private window
    if ch == "l":
        return "addr"
    if ch == "r":
        return "reload"
    if ch in ("[", "{"):
        return "prev" if shift else "back"
    if ch in ("]", "}"):
        return "next" if shift else "forward"
    if ch in ("=", "+"):
        return "zoomin"
    if ch == "-":
        return "zoomout"
    if ch == "0":
        return "zoom0"
    if len(ch) == 1 and ch in "123456789":
        return "nth" + ch
    return ""


class _MacTabs:
    """The Mac's tabs: a WKWebView each, laid over Clavis's page in the window (build 147)."""

    KVO = ("title", "URL", "loading", "canGoBack", "canGoForward", "estimatedProgress")

    def __init__(self, host):
        self.host = host
        self.box = None
        self.page = None
        self.win = None
        self.floating = False       # build 148: Clavis's page clear over the tabs
        self.downloads = set()      # build 148: the downloads under way (their delegates)
        self.pstore = None          # build 165: the private tabs' store, in memory only, gone with the last of them

    def features(self):
        import WebKit
        return {"icons": True, "dark": True, "find": True, "print": True, "zoom": True, "clear": True,
                "float": bool(self.floating), "downloads": hasattr(WebKit, "WKDownload"),
                "private": hasattr(WebKit.WKWebsiteDataStore, "nonPersistentDataStore"),
                "trackers": "list" if hasattr(WebKit, "WKContentRuleListStore") else ""}

    def _private_store(self):
        """build 165: the private tabs' store: nothing written to the disk, shared by this window's private tabs while one is open"""
        import WebKit
        if self.pstore is None:
            self.pstore = WebKit.WKWebsiteDataStore.nonPersistentDataStore()
        return self.pstore

    def on_ui(self, fn):
        from PyObjCTools import AppHelper
        AppHelper.callAfter(fn)

    def _sync(self, fn, wait=6.0):
        done, out = _threading.Event(), {}

        def run():
            try:
                out["v"] = fn()
            except Exception:
                _tab_note("the Mac's tabs", True)
                out["v"] = None
            finally:
                done.set()
        self.on_ui(run)
        done.wait(wait)
        return out.get("v")

    def setup(self):
        return bool(self._sync(self._setup))

    def _setup(self):
        import AppKit
        from webview.platforms.cocoa import BrowserView
        inst = BrowserView.instances.get(self.host.window.uid)
        if inst is None or inst.webview is None:
            return False
        win, page = inst.window, inst.webview
        content = win.contentView()
        C = _mac_classes()
        if content is not None and content.isKindOfClass_(C["Frame"]):
            box = content
        else:
            box = C["Frame"].alloc().initWithFrame_(content.frame() if content is not None else win.contentRectForFrameRect_(win.frame()))
            box.setAutoresizesSubviews_(True)
            win.setContentView_(box)
            page.removeFromSuperview()
            page.setFrame_(box.bounds())
            page.setAutoresizingMask_(AppKit.NSViewWidthSizable | AppKit.NSViewHeightSizable)
            box.addSubview_(page)
            win.makeFirstResponder_(page)
        self.box, self.page, self.win = box, page, win
        self._keys()
        # build 148: Clavis's page clear over the tabs, so the side buttons, the notes and the sheets stand on the live page
        try:
            if _mac_clear_page(page.__class__):
                done = False
                for key, val in (("drawsBackground", False), ("drawsTransparentBackground", True)):
                    try:
                        page.setValue_forKey_(val, key)
                        done = True
                        break
                    except Exception:
                        continue
                self.floating = done
        except Exception:
            _tab_note("Clavis's clear page", True)
            self.floating = False
        return True

    def _keys(self):
        if _TAB_STATE["monitor"] is not None:
            return
        import AppKit

        def heard(event):
            try:
                cmd = _mac_key_cmd(event)
                if not cmd:
                    return event
                host = _mac_host_of(event.window())
                if host is None or not host.native:
                    return event
                if host.active == 0 and cmd in ("close", "reload", "back", "forward", "zoomin", "zoomout", "zoom0"):
                    return event  # Clavis's own page: its keys as they were
                if cmd in ("zoomin", "zoomout", "zoom0"):
                    host.native.zoom(host.active, cmd)
                    return None
                host.key(cmd, trusted=True)
                return None
            except Exception:
                _tab_note("a key", True)
                return event
        mask = getattr(AppKit, "NSEventMaskKeyDown", None) or AppKit.NSKeyDownMask
        _TAB_STATE["monitor"] = AppKit.NSEvent.addLocalMonitorForEventsMatchingMask_handler_(mask, heard)

    def _view(self, tid, config=None):
        import AppKit
        import WebKit
        C = _mac_classes()
        if config is None:
            config = WebKit.WKWebViewConfiguration.alloc().init()
            config.setWebsiteDataStore_(self._private_store() if tid in self.host.private_tabs else _mac_store())
            config.setUserContentController_(WebKit.WKUserContentController.alloc().init())
        try:
            config.setApplicationNameForUserAgent_("Version/18.0 Safari/605.1.15")
        except Exception:
            pass
        # build 148: safer browsing: known hosts reached over https, the warning before a site known for fraud, no window opened by a script alone
        try:
            config.setUpgradeKnownHostsToHTTPS_(True)
        except Exception:
            pass
        self._scripts(config.userContentController())
        _mac_rules(config.userContentController())   # build 165: the trackers kept off
        prefs = config.preferences()
        for setter, val in (("setFraudulentWebsiteWarningEnabled_", True), ("setJavaScriptCanOpenWindowsAutomatically_", False)):
            try:
                getattr(prefs, setter)(val)
            except Exception:
                pass
        for key, val in (("elementFullscreenEnabled", True), ("fullScreenEnabled", True)):
            try:
                prefs.setValue_forKey_(val, key)
                break
            except Exception:
                continue
        r = self.frame_rect()
        wv = WebKit.WKWebView.alloc().initWithFrame_configuration_(r, config)
        wv.setAutoresizingMask_(AppKit.NSViewWidthSizable | AppKit.NSViewHeightSizable)
        try:
            wv.setAllowsBackForwardNavigationGestures_(True)
            wv.setAllowsMagnification_(True)
        except Exception:
            pass
        d = C["Delegate"].alloc().initWithTabs_id_(self, tid)
        wv.setNavigationDelegate_(d)
        wv.setUIDelegate_(d)
        for k in self.KVO:
            wv.addObserver_forKeyPath_options_context_(d, k, 0, None)
        wv.setHidden_(True)
        self._appearance(wv)
        if self.floating and self.page is not None:
            self.box.addSubview_positioned_relativeTo_(wv, AppKit.NSWindowBelow, self.page)   # build 148: under Clavis's clear page
        else:
            self.box.addSubview_(wv)
        self.host.views[tid] = (wv, d)
        return wv

    # ---- build 148: what each page is given (no scroll bar; by night, darkened with care), the sites' logos, and the rest
    def _scripts(self, ucc):
        import WebKit
        if ucc is None:
            return
        try:
            ucc.removeAllUserScripts()
            start, end = WebKit.WKUserScriptInjectionTimeAtDocumentStart, WebKit.WKUserScriptInjectionTimeAtDocumentEnd
            dark, mode = self.host.dark_now()
            for src, when in ((NOBAR_JS, start), (dark_js(mode), end)):
                ucc.addUserScript_(WebKit.WKUserScript.alloc().initWithSource_injectionTime_forMainFrameOnly_(src, when, False))
        except Exception:
            _tab_note("a tab's own sheet (no scroll bar, night)", True)

    def _appearance(self, wv):
        import AppKit
        try:
            dark, mode = self.host.dark_now()
            name = AppKit.NSAppearanceNameDarkAqua if dark else AppKit.NSAppearanceNameAqua
            wv.setAppearance_(AppKit.NSAppearance.appearanceNamed_(name))
        except Exception:
            _tab_note("a tab's appearance", True)

    def theme(self, t):
        def run():
            dark, mode = self.host.dark_now()
            js = dark_js(mode)
            for i, (wv, d) in list(self.host.views.items()):
                self._appearance(wv)
                try:
                    self._scripts(wv.configuration().userContentController())
                    wv.evaluateJavaScript_completionHandler_(js, None)
                except Exception:
                    _tab_note("night on a page", True)
                self.look(i, 1.8)
        self.on_ui(run)

    def _eval(self, wv, js, wait=6.0):
        """A script run in a tab's page, its answer waited for (never on the window's own thread)."""
        done, out = _threading.Event(), {}

        def answered(value, error):
            out["v"] = value
            done.set()

        def run():
            try:
                wv.evaluateJavaScript_completionHandler_(js, answered)
            except Exception:
                done.set()
        self.on_ui(run)
        done.wait(wait)
        return out.get("v")

    def look(self, tid, delay=0.0):
        """build 152: whether the page in a tab shows a dark look or a light one (LOOK_JS), told to the host"""
        def answered(value, error):
            try:
                self.host.look_of(tid, value)
            except Exception:
                pass

        def run():
            v = self.host.views.get(tid)
            if not v:
                return
            try:
                v[0].evaluateJavaScript_completionHandler_(LOOKSIG_JS, answered)   # build 155: with the logos' signature
            except Exception:
                _tab_note("a page's look", True)
        if delay:
            _threading.Timer(delay, lambda: self.on_ui(run)).start()
        else:
            self.on_ui(run)

    def icons_again(self, tid):
        """build 155: the page changed the logo it shows: read it again"""
        def run():
            v = self.host.views.get(tid)
            if v:
                self.icons(tid, v[0])
        self.on_ui(run)

    def icons(self, tid, wv):
        self.look(tid, 1.8)   # build 152: after Clavis's care has had its second look (DARK_JS: 1.5 seconds)

        def answered(value, error):
            try:
                o = _json.loads(str(value or "{}"))
                if o.get("icons"):
                    self.host.icon_for(tid, o.get("icons"), str(o.get("page") or ""), sig=str(o.get("sig") or ""), dark=bool(o.get("dark")))
            except Exception:
                _tab_note("a page's logo", True)
        try:
            wv.evaluateJavaScript_completionHandler_(ICON_JS, answered)
        except Exception:
            _tab_note("a page's logo could not be read", True)

    def find(self, tid, text, back):
        v = self.host.views.get(tid)
        if not v:
            return None
        js = FIND_JS.replace("__Q__", _json.dumps(text)).replace("__B__", "true" if back else "false")
        try:
            return _json.loads(str(self._eval(v[0], js) or "{}"))
        except Exception:
            return None

    def print_page(self, tid):
        def run():
            import AppKit
            v = self.host.views.get(tid)
            if not v:
                return
            try:
                op = v[0].printOperationWithPrintInfo_(AppKit.NSPrintInfo.sharedPrintInfo())
                op.setShowsPrintPanel_(True)
                op.setShowsProgressPanel_(True)
                try:
                    op.view().setFrame_(v[0].bounds())
                except Exception:
                    pass
                op.runOperationModalForWindow_delegate_didRunSelector_contextInfo_(self.win, None, None, None)
            except Exception:
                _tab_note("a page could not be printed (macOS 11 and later)", True)
        self.on_ui(run)

    def download(self, dl):
        try:
            C = _mac_classes()
            d = C["Download"].alloc().initWithTabs_(self)
            self.downloads.add(d)
            dl.setDelegate_(d)
        except Exception:
            _tab_note("a download", True)

    def focus_page(self):
        def run():
            if self.page is not None and self.win is not None:
                self.win.makeFirstResponder_(self.page)
        self.on_ui(run)

    def clear(self, what):
        """The sites' cookies and data, or their cache: never Clavis's own (its library lives in another store, or is passed over)."""
        import WebKit
        done, out = _threading.Event(), {"ok": False}

        def finished():
            out["ok"] = True
            done.set()

        def run():
            try:
                store = _mac_store()
                if what.get("cookies"):
                    types = WebKit.WKWebsiteDataStore.allWebsiteDataTypes()
                else:
                    import Foundation
                    names = [getattr(WebKit, n, None) for n in ("WKWebsiteDataTypeDiskCache", "WKWebsiteDataTypeMemoryCache",
                                                                 "WKWebsiteDataTypeOfflineWebApplicationCache", "WKWebsiteDataTypeFetchCache")]
                    types = Foundation.NSSet.setWithArray_([n for n in names if n])
                if _MAC.get("store_own"):
                    import Foundation
                    store.removeDataOfTypes_modifiedSince_completionHandler_(types, Foundation.NSDate.distantPast(), finished)
                else:
                    def records(recs):
                        try:
                            keep = [r for r in (recs or []) if str(r.displayName() or "").lower() not in ("127.0.0.1", "localhost", "::1")]
                            store.removeDataOfTypes_forDataRecords_completionHandler_(types, keep, finished)
                        except Exception:
                            _tab_note("the sites' data, record by record", True)
                            done.set()
                    store.fetchDataRecordsOfTypes_completionHandler_(types, records)
            except Exception:
                _tab_note("the sites' data could not be cleared", True)
                done.set()
        self.on_ui(run)
        done.wait(20)
        return {"ok": bool(out["ok"])}

    def frame_rect(self):
        import AppKit
        r = self.host.rect
        if not r:
            b = self.box.bounds()
            return AppKit.NSMakeRect(0, 96, max(0, b.size.width - 64), max(0, b.size.height - 96))
        return AppKit.NSMakeRect(r[0], r[1], r[2], r[3])

    @staticmethod
    def _load_into(wv, url):
        """build 173: a page on the web is asked for; a page on this computer (a file the computer handed) is read, its folder with it, so
        its pictures and its own links come too"""
        import Foundation
        u = Foundation.NSURL.URLWithString_(url)
        if url.startswith("file://") and u is not None:
            wv.loadFileURL_allowingReadAccessToURL_(u, u.URLByDeletingLastPathComponent())
        else:
            wv.loadRequest_(Foundation.NSURLRequest.requestWithURL_(u))

    def create(self, tid, url):
        def make():
            wv = self._view(tid)
            self._load_into(wv, url)
        self.on_ui(make)

    def adopt(self, config, url):
        """Called by WebKit on the main thread: the new view must be made with WebKit's own configuration and handed back."""
        with _TAB_STATE["lock"]:
            tid = _TAB_STATE["next"]
            _TAB_STATE["next"] += 1
        priv = False
        try:
            priv = not bool(config.websiteDataStore().isPersistent())   # build 165: a private tab's page opens a private tab
        except Exception:
            priv = False
        if priv:
            self.host.private_tabs.add(tid)
        wv = self._view(tid, config)
        self.host.adopted(tid, url, active=True, private=priv)
        return wv

    def from_page(self, url, active=False):
        tid = self.host.open(url, active=active)
        if tid:
            tab_push(self.host.window, {"t": "new", "id": tid, "url": url, "active": bool(active), "loading": True})

    def destroy(self, tid):
        def put_away():
            v = self.host.views.pop(tid, None)
            if not v:
                return
            wv, d = v
            for k in self.KVO:
                try:
                    wv.removeObserver_forKeyPath_(d, k)
                except Exception:
                    pass
            try:
                wv.stopLoading()
                wv.setNavigationDelegate_(None)
                wv.setUIDelegate_(None)
                wv.loadHTMLString_baseURL_("", None)
                wv.removeFromSuperview()
            except Exception:
                _tab_note("a tab was not put away", True)
            if not self.host.private_tabs:
                self.pstore = None      # build 165: the last private tab gone, what they kept in memory goes with it
        self.on_ui(put_away)

    def show(self, tid, hidden=False):
        def run():
            for i, (wv, d) in list(self.host.views.items()):
                wv.setHidden_(not (i == tid and not hidden))
            if tid and not hidden and tid in self.host.views:
                wv = self.host.views[tid][0]
                wv.setFrame_(self.frame_rect())
                if self.win is not None:
                    self.win.makeFirstResponder_(wv)
            elif self.page is not None and self.win is not None:
                self.win.makeFirstResponder_(self.page)
        self.on_ui(run)

    def place(self, r):
        def run():
            f = self.frame_rect()
            for wv, d in self.host.views.values():
                wv.setFrame_(f)
        self.on_ui(run)

    def go(self, tid, what):
        def run():
            v = self.host.views.get(tid)
            if v:
                getattr(v[0], {"back": "goBack", "forward": "goForward", "reload": "reload", "stop": "stopLoading"}[what])()
        self.on_ui(run)

    def load(self, tid, url):
        def run():
            v = self.host.views.get(tid)
            if v:
                self._load_into(v[0], url)
        self.on_ui(run)

    def zoom(self, tid, how):
        def run():
            v = self.host.views.get(tid)
            if not v:
                return
            try:
                z = float(v[0].pageZoom())
                z = 1.0 if how == "zoom0" else max(0.5, min(3.0, z * (1.1 if how == "zoomin" else 1 / 1.1)))
                v[0].setPageZoom_(z)
                tab_push(self.host.window, {"t": "zoom", "id": tid, "z": round(z, 2)})   # build 148: the zoom shown in the address
            except Exception:
                _tab_note("a page's zoom (macOS 11 and later)")
        self.on_ui(run)
        return None

    def snapshot(self, tid, done):
        def run():
            import base64
            import AppKit
            import WebKit
            v = self.host.views.get(tid)
            if not v:
                done(None)
                return

            def taken(image, error):
                try:
                    if image is None:
                        done(None)
                        return
                    rep = AppKit.NSBitmapImageRep.imageRepWithData_(image.TIFFRepresentation())
                    jpeg = getattr(AppKit, "NSBitmapImageFileTypeJPEG", None)
                    if jpeg is None:
                        jpeg = AppKit.NSJPEGFileType
                    data = rep.representationUsingType_properties_(jpeg, {AppKit.NSImageCompressionFactor: 0.62})
                    done("data:image/jpeg;base64," + base64.b64encode(bytes(data)).decode("ascii"))
                except Exception:
                    _tab_note("a page's picture", True)
                    done(None)
            try:
                v[0].takeSnapshotWithConfiguration_completionHandler_(WebKit.WKSnapshotConfiguration.alloc().init(), taken)
            except Exception:
                _tab_note("a page's picture could not be taken", True)
                done(None)
        self.on_ui(run)

    # what a tab tells, on the main thread
    def tell(self, tid, wv, **more):
        try:
            u = wv.URL()
            self.host.told(tid, url=str(u.absoluteString()) if u is not None else "", title=str(wv.title() or ""),
                           loading=bool(wv.isLoading()), back=bool(wv.canGoBack()), fwd=bool(wv.canGoForward()),
                           progress=round(float(wv.estimatedProgress()), 2), **more)
        except Exception:
            _tab_note("what a tab became", True)

    def failed(self, tid, wv, error):
        try:
            code = int(error.code())
            if code == -999:  # a load replaced by another: not a failure
                return
            msg = str(error.localizedDescription() or "")
        except Exception:
            msg = ""
        self.tell(tid, wv, err=msg[:200] or "failed")
        try:
            if not wv.URL() or str(wv.URL().absoluteString()) in ("", "about:blank"):
                wv.loadHTMLString_baseURL_(_tab_error_page(msg), None)
        except Exception:
            pass


def _tab_error_page(msg):
    import html as _h
    return ("<!doctype html><meta charset=utf-8><title>Clavis</title><body style=\"font:15px -apple-system,'Segoe UI',sans-serif;"
            "color:#45434b;background:#fbfaf5;display:grid;place-items:center;height:90vh;margin:0\"><div style=\"max-width:30rem;"
            "text-align:center\"><p style=\"font:600 1.4rem Georgia,serif;color:#61386a;margin:0 0 .6rem\">This page could not be reached."
            "</p><p>%s</p></div>" % _h.escape(msg or "Check the address and the connection, then reload."))


# ------------------------------------------------ Windows: a WebView2 of its own for each tab, in Clavis's form
class _WinTabs:
    """Windows's tabs: a WebView2 control each, laid over Clavis's page in the form (build 147). The page's pixels are scaled by
    its own devicePixelRatio, as the form counts the screen's pixels."""

    def __init__(self, host):
        self.host = host
        self.form = None
        self.page = None
        self.full = None
        self.dark_ids = {}      # build 148: each tab's night script, so it can be taken back
        self.profiled = None    # build 148: whether the tabs keep their data in a profile of their own
        self.private_ok = False  # build 165: whether this WebView2 can open a tab InPrivate
        self.cuts = {}          # build 172: per tab, the parts of Clavis cut out of its view (as last given to Windows)
        self.rgn = None         # build 172: Windows's own region calls (gdi32, user32), made once

    def features(self):
        # build 172: "cut": the parts of Clavis over the page are cut out of the page's view (cut), so they stand over the live page
        return {"icons": True, "dark": True, "find": True, "print": True, "zoom": True, "clear": True, "float": False, "cut": True,
                "downloads": True, "private": bool(self.private_ok), "trackers": "strict"}

    # ---- build 172: Clavis over the live page on Windows. Her words (2 December 2026): "the sticky notes do float on top of the website
    # pages but they still everything going on on the website and disrupts the website from running, please fix this issue on all of
    # my apps web browsers"; and of the side buttons: "I want the side buttons to actually float on top of the webpages". A page's
    # WebView2 is a window of its own laid over Clavis's page, and a window cannot be clear where Clavis's page should show (the Mac's
    # web views can: _mac_clear_page). Until now the page was set aside under a still picture whenever a note, a menu or a panel came
    # over it (the page stopped: no video, no typing, nothing moving), and the side buttons kept a column of their own. Now each part
    # of Clavis over the page is cut out of the page's window (its window region, SetWindowRgn): Clavis's own page shows through the
    # cut, takes the pointer there, and the page around it stays live. Only a sheet over all of it (modal) still sets the page aside.
    def cut(self):
        self.on_ui(self._cut)

    def _regions(self):
        if self.rgn is None:
            import ctypes
            from ctypes import wintypes as w
            g, u = ctypes.WinDLL("gdi32"), ctypes.WinDLL("user32")   # private handles: the app's other calls keep their own types
            g.CreateRectRgn.restype, g.CreateRectRgn.argtypes = w.HRGN, [ctypes.c_int] * 4
            g.CreateRoundRectRgn.restype, g.CreateRoundRectRgn.argtypes = w.HRGN, [ctypes.c_int] * 6
            g.CombineRgn.restype, g.CombineRgn.argtypes = ctypes.c_int, [w.HRGN, w.HRGN, w.HRGN, ctypes.c_int]
            g.DeleteObject.restype, g.DeleteObject.argtypes = w.BOOL, [w.HGDIOBJ]
            u.SetWindowRgn.restype, u.SetWindowRgn.argtypes = ctypes.c_int, [w.HWND, w.HRGN, w.BOOL]
            self.rgn = (g, u)
        return self.rgn

    def _cut(self):
        import math
        sol = self.host.solid or {}
        k = float((self.host.rect or (0, 0, 0, 0, 1.0))[4] or 1.0)
        for i, (wv, d) in list(self.host.views.items()):
            try:
                if sol.get("modal") and i == self.host.active and self.full != i:
                    continue                               # a sheet over it all: the still picture stands in (lower)
                b = wv.Bounds
                parts = []
                if i == self.host.active and self.full != i:
                    for q in sol.get("rects") or ():
                        x, y = int(math.floor(q[0] * k)) - b.X, int(math.floor(q[1] * k)) - b.Y
                        cw, ch = int(math.ceil(q[2] * k)), int(math.ceil(q[3] * k))
                        if cw <= 0 or ch <= 0 or x >= b.Width or y >= b.Height or x + cw <= 0 or y + ch <= 0:
                            continue
                        r = int(round(min(float(q[4]) * k if len(q) > 4 else 0.0, cw / 2.0, ch / 2.0)))
                        parts.append((x, y, cw, ch, r))
                key = (b.Width, b.Height, tuple(parts))
                if self.cuts.get(i) == key:
                    continue
                g, u = self._regions()
                hwnd = int(wv.Handle.ToInt64())
                if not parts:
                    u.SetWindowRgn(hwnd, None, True)         # the whole view again
                else:
                    whole = g.CreateRectRgn(0, 0, b.Width, b.Height)
                    for (x, y, cw, ch, r) in parts:
                        hole = g.CreateRoundRectRgn(x, y, x + cw, y + ch, 2 * r, 2 * r) if r >= 2 else g.CreateRectRgn(x, y, x + cw, y + ch)
                        g.CombineRgn(whole, whole, hole, 4)    # RGN_DIFF
                        g.DeleteObject(hole)
                    if not u.SetWindowRgn(hwnd, whole, True):  # Windows keeps the region it is given; only a refused one is ours to free
                        g.DeleteObject(whole)
                self.cuts[i] = key
            except Exception:
                _tab_note("a part of Clavis over the page could not be cut out of its view", True)

    def on_ui(self, fn):
        from System import Action
        try:
            self.form.BeginInvoke(Action(fn))
        except Exception:
            _tab_note("Windows's tabs could not reach the window", True)

    def _sync(self, fn):
        from System import Func, Type
        out = {}

        def run():
            try:
                out["v"] = fn()
            except Exception:
                _tab_note("Windows's tabs", True)
                out["v"] = None
        self.form.Invoke(Func[Type](run))
        return out.get("v")

    def setup(self):
        self.form = self.host.window.native
        if self.form is None:
            return False
        return bool(self._sync(self._setup))

    def _setup(self):
        browser = getattr(self.form, "browser", None)
        page = getattr(browser, "webview", None)
        if page is None or page.CoreWebView2 is None:
            return False
        self.page = page
        try:
            self.private_ok = hasattr(page.CoreWebView2.Environment, "CreateCoreWebView2ControllerOptions")
        except Exception:
            self.private_ok = False
        return True

    def px(self):
        import System.Drawing as D
        r, cs = self.host.rect, self.form.ClientSize
        if not r:
            return D.Rectangle(0, 96, max(0, cs.Width - 64), max(0, cs.Height - 96))
        k = r[4]
        return D.Rectangle(int(round(r[0] * k)), int(round(r[1] * k)), int(round(r[2] * k)), int(round(r[3] * k)))

    def create(self, tid, url, args=None, deferral=None):
        def make():
            from Microsoft.Web.WebView2.WinForms import WebView2
            import System.Drawing as D
            wv = WebView2()
            wv.DefaultBackgroundColor = D.Color.White
            wv.Bounds = self.px()
            try:
                import System
                import System.Windows.Forms as WF
                wv.Anchor = System.Enum.ToObject(WF.AnchorStyles, 15)  # top, bottom, left and right
            except Exception:
                pass
            self.form.Controls.Add(wv)
            wv.BringToFront()
            wv.Visible = (tid == self.host.active and not self.host.lowered)
            self.host.views[tid] = (wv, None)
            wv.CoreWebView2InitializationCompleted += lambda s, e: self._ready(tid, wv, url, e, args, deferral)
            env = self.page.CoreWebView2.Environment
            # build 148: the pages in tabs keep their cookies and data in a profile of their own ("ClavisWeb"), apart from Clavis's
            # library, so clearing them never touches Clavis's own; an older WebView2 shares Clavis's, and only cookies and the cache are cleared
            opts = None
            priv = tid in self.host.private_tabs
            if priv:
                # build 165: a private tab: InPrivate, in a profile of its own, nothing of it written to the disk
                try:
                    opts = env.CreateCoreWebView2ControllerOptions()
                    opts.ProfileName = "ClavisPrivate"
                    opts.IsInPrivateModeEnabled = True
                except Exception:
                    _tab_note("a private tab could not be opened InPrivate (an older WebView2)", True)
                    self.form.Controls.Remove(wv)
                    self.host.views.pop(tid, None)
                    self.host.told(tid, loading=False, err="private")
                    if deferral is not None:
                        try:
                            deferral.Complete()
                        except Exception:
                            pass
                    return
                wv.EnsureCoreWebView2Async(env, opts)
                return
            if self.profiled is not False:
                try:
                    opts = env.CreateCoreWebView2ControllerOptions()
                    opts.ProfileName = "ClavisWeb"
                except Exception:
                    opts = None
            if opts is not None:
                try:
                    wv.EnsureCoreWebView2Async(env, opts)
                    self.profiled = True
                except Exception:
                    _tab_note("the tabs' own profile; Clavis's is shared", True)
                    self.profiled = False
                    wv.EnsureCoreWebView2Async(env)
            else:
                self.profiled = False
                wv.EnsureCoreWebView2Async(env)
        self.on_ui(make)

    def _ready(self, tid, wv, url, e, args, deferral):
        try:
            if not e.IsSuccess:
                _tab_note("a tab's web view did not start: %s" % e.InitializationException)
                self.host.told(tid, loading=False, err="WebView2")
                return
            core = wv.CoreWebView2
            s = core.Settings
            s.AreDevToolsEnabled = False
            s.IsStatusBarEnabled = True
            s.AreBrowserAcceleratorKeysEnabled = True
            s.AreDefaultContextMenusEnabled = True
            s.IsZoomControlEnabled = True
            core.NavigationStarting += lambda c, a: self._starting(tid, a)
            core.NavigationCompleted += lambda c, a: self._done(tid, wv, a)
            core.SourceChanged += lambda c, a: self.tell(tid, wv)
            core.DocumentTitleChanged += lambda c, a: self.tell(tid, wv)
            core.HistoryChanged += lambda c, a: self.tell(tid, wv)
            core.NewWindowRequested += lambda c, a, opener=tid: self._new(a, opener)
            core.WindowCloseRequested += lambda c, a: self.host.closed_by_page(tid)
            core.ContainsFullScreenElementChanged += lambda c, a: self._fullscreen(tid, wv)
            core.WebMessageReceived += lambda c, a: self._message(a)
            core.AddScriptToExecuteOnDocumentCreatedAsync(TAB_KEYS_JS)
            # build 148: no scroll bar on any page (scrolling kept); safer browsing; night; the site's own logo; the zoom told
            core.AddScriptToExecuteOnDocumentCreatedAsync(NOBAR_JS)
            for name, val in (("IsReputationCheckingRequired", True), ("IsPasswordAutosaveEnabled", False), ("IsGeneralAutofillEnabled", False)):
                try:
                    setattr(s, name, val)
                except Exception:
                    pass
            try:
                from Microsoft.Web.WebView2.Core import CoreWebView2TrackingPreventionLevel as TPL
                core.Profile.PreferredTrackingPreventionLevel = TPL.Strict
            except Exception:
                _tab_note("tracking prevention (an older WebView2)")
            self._dark(tid, wv)
            try:
                core.FaviconChanged += lambda c, a: self._favicon(tid, wv)
            except Exception:
                _tab_note("the sites' logos (an older WebView2)")
            try:
                wv.ZoomFactorChanged += lambda c, a: tab_push(self.host.window, {"t": "zoom", "id": tid, "z": round(float(wv.ZoomFactor), 2)})
            except Exception:
                pass
            try:
                core.DownloadStarting += lambda c, a: self._download(a)
            except Exception:
                _tab_note("the downloads' list (an older WebView2)")
            if args is not None:
                args.NewWindow = core
                args.Handled = True
                deferral.Complete()
            elif url:
                core.Navigate(url)
        except Exception:
            _tab_note("a tab's web view could not be prepared", True)
            try:
                if deferral is not None:
                    deferral.Complete()
            except Exception:
                pass

    def _starting(self, tid, a):
        try:
            u = str(a.Uri or "")
            low = u.lower()
            if low.startswith("http://") or low.startswith("https://") or low.startswith("file:"):   # build 173: a handed page on this computer too
                if not tab_url_ok(u):
                    a.Cancel = True
            elif low.startswith("mailto:"):
                a.Cancel = True
                import webbrowser
                webbrowser.open(u)
            elif not (low.startswith("about:") or low.startswith("blob:") or low.startswith("data:")):
                a.Cancel = True
            elif low.startswith("data:"):
                a.Cancel = True
            if not a.Cancel:
                self.host.told(tid, loading=True, err="")
        except Exception:
            _tab_note("a tab's navigation could not be judged", True)

    def _done(self, tid, wv, a):
        err = ""
        try:
            if not a.IsSuccess:
                err = str(a.WebErrorStatus)
                if err in ("OperationCanceled", "Unknown"):
                    err = ""
        except Exception:
            pass
        self.tell(tid, wv, loading=False, err=err)
        self.look(tid, 1.8)   # build 152

    def look(self, tid, delay=0.0):
        """build 152: whether the page in a tab shows a dark look or a light one (LOOK_JS), told to the host"""
        def run():
            import time
            if delay:
                time.sleep(delay)
            try:
                v = self._script(tid, LOOKSIG_JS)   # build 155: with the logos' signature
                v = _json.loads(v) if v else ""
            except Exception:
                v = ""
            self.host.look_of(tid, v)
        _threading.Thread(target=run, name="clavis-look-ask", daemon=True).start()

    def _new(self, a, opener=0):
        """A page asks for a window (a link with a target, its script): a tab of this window, still tied to the page that asked (build 165:
        a private tab's page, a private tab)."""
        try:
            u = str(a.Uri or "")
            if u and not u.startswith("about:") and not tab_url_ok(u):
                a.Handled = True
                return
            deferral = a.GetDeferral()
            with _TAB_STATE["lock"]:
                tid = _TAB_STATE["next"]
                _TAB_STATE["next"] += 1
            priv = opener in self.host.private_tabs
            if priv:
                self.host.private_tabs.add(tid)
            self.host.info[tid] = {"url": u, "title": "", "loading": True, "back": False, "fwd": False, "progress": 0, "err": "", "private": priv}
            self.host.active = tid
            self.create(tid, "", a, deferral)
            tab_push(self.host.window, {"t": "new", "id": tid, "url": u, "active": True, "loading": True, "private": priv})
            self.show(tid)
        except Exception:
            _tab_note("a page's new window could not become a tab", True)

    def _message(self, a):
        try:
            m = str(a.TryGetWebMessageAsString() or "")
        except Exception:
            return
        if m.startswith("clavis-key:"):
            self.host.key(m[11:], trusted=False)

    def _fullscreen(self, tid, wv):
        try:
            if wv.CoreWebView2.ContainsFullScreenElement:
                self.full = tid
                wv.Bounds = self.form.ClientRectangle
                wv.BringToFront()
            else:
                self.full = None
                wv.Bounds = self.px()
            self._cut()                 # build 172: no cut while a page is full screen; back once it is not
        except Exception:
            _tab_note("a page's full screen", True)

    def tell(self, tid, wv, **more):
        try:
            core = wv.CoreWebView2
            if core is None:
                return
            self.host.told(tid, url=str(core.Source or ""), title=str(core.DocumentTitle or ""), back=bool(core.CanGoBack),
                           fwd=bool(core.CanGoForward), **more)
        except Exception:
            _tab_note("what a tab became", True)

    def destroy(self, tid):
        def put_away():
            v = self.host.views.pop(tid, None)
            self.cuts.pop(tid, None)
            if not v:
                return
            try:
                self.form.Controls.Remove(v[0])
                v[0].Dispose()
            except Exception:
                _tab_note("a tab was not put away", True)
        self.on_ui(put_away)

    def show(self, tid, hidden=False):
        def run():
            for i, (wv, d) in list(self.host.views.items()):
                on = i == tid and not hidden
                if on:
                    if self.full != i:
                        wv.Bounds = self.px()
                    wv.Visible = True
                    wv.BringToFront()
                else:
                    wv.Visible = False
            if not tid or hidden:
                try:
                    self.page.Focus()
                except Exception:
                    pass
            self._cut()                 # build 172: the parts of Clavis over the page, cut out of the view shown
        self.on_ui(run)

    def place(self, r):
        def run():
            b = self.px()
            for i, (wv, d) in self.host.views.items():
                if self.full != i:
                    wv.Bounds = b
            self._cut()                 # build 172: the cuts follow the view
        self.on_ui(run)

    def go(self, tid, what):
        def run():
            v = self.host.views.get(tid)
            core = v[0].CoreWebView2 if v else None
            if core is not None:
                {"back": core.GoBack, "forward": core.GoForward, "reload": core.Reload, "stop": core.Stop}[what]()
        self.on_ui(run)

    def load(self, tid, url):
        def run():
            v = self.host.views.get(tid)
            core = v[0].CoreWebView2 if v else None
            if core is not None:
                core.Navigate(url)
        self.on_ui(run)

    def zoom(self, tid, how):
        """build 148: the same three zoom keys as the Mac's, from the bar's ⋯ menu; WebView2's own Ctrl with + and - still work"""
        def run():
            v = self.host.views.get(tid)
            if not v:
                return
            try:
                z = float(v[0].ZoomFactor)
                z = 1.0 if how == "zoom0" else max(0.5, min(3.0, z * (1.1 if how == "zoomin" else 1 / 1.1)))
                v[0].ZoomFactor = z
            except Exception:
                _tab_note("a page's zoom", True)
        self.on_ui(run)
        return None

    # ---- build 148: night, the sites' logos, find, print, clearing
    def _dark(self, tid, wv):
        """The site's own dark look when the computer's night is asked for; by Night a light page darkened with care, by Day a dark
        page lightened with care (build 151)."""
        try:
            from Microsoft.Web.WebView2.Core import CoreWebView2PreferredColorScheme as PCS
            dark, mode = self.host.dark_now()
            core = wv.CoreWebView2
            core.Profile.PreferredColorScheme = PCS.Dark if dark else PCS.Light
            old = self.dark_ids.pop(tid, None)
            if old:
                try:
                    core.RemoveScriptToExecuteOnDocumentCreated(old)
                except Exception:
                    pass
            js = dark_js(mode)
            from System import Action, String
            from System.Threading.Tasks import Task

            def kept(task):
                try:
                    if not task.IsFaulted:
                        self.dark_ids[tid] = str(task.Result)
                except Exception:
                    pass
            core.AddScriptToExecuteOnDocumentCreatedAsync(js).ContinueWith(Action[Task[String]](kept))
            core.ExecuteScriptAsync(js)
        except Exception:
            _tab_note("night on a page", True)

    def theme(self, t):
        def run():
            for i, (wv, d) in list(self.host.views.items()):
                if wv.CoreWebView2 is not None:
                    self._dark(i, wv)
                    self.look(i, 1.8)
        self.on_ui(run)

    def icons_again(self, tid):
        """build 155: the page changed the logo it shows: read it again"""
        def run():
            v = self.host.views.get(tid)
            if v:
                self._favicon(tid, v[0])
        self.on_ui(run)

    def _favicon(self, tid, wv):
        """build 150: the page's own logos, by day and by night, read and fetched as on the Mac; WebView2's own favicon (one picture)
        only when the page names none that can be had."""
        try:
            page = str(wv.CoreWebView2.Source or "")
        except Exception:
            page = ""

        def png():
            self.on_ui(lambda: self._favicon_png(tid, wv))

        def asked():
            o = {}
            try:
                v = self._script(tid, ICON_JS)
                v = _json.loads(v) if v else ""
                o = _json.loads(v) if isinstance(v, str) and v else (v if isinstance(v, dict) else {})
            except Exception:
                o = {}
            if isinstance(o, dict) and o.get("icons"):
                self.host.icon_for(tid, o.get("icons"), str(o.get("page") or page), fallback=png, sig=str(o.get("sig") or ""), dark=bool(o.get("dark")))
            else:
                png()
        _threading.Thread(target=asked, name="clavis-icon-ask", daemon=True).start()

    def _favicon_png(self, tid, wv):
        try:
            import base64
            from System import Action
            from System.IO import MemoryStream
            from System.Threading.Tasks import Task
            from Microsoft.Web.WebView2.Core import CoreWebView2FaviconImageFormat as Fmt
            core = wv.CoreWebView2
            page = str(core.Source or "")

            def got(task):
                try:
                    if task.IsFaulted or task.Result is None:
                        return
                    ms = MemoryStream()
                    task.Result.CopyTo(ms)
                    data = bytes(ms.ToArray())
                    if data and len(data) <= ICON_MAX and _sniff_image(data) == "image/png":
                        tab_push(self.host.window, {"t": "icon", "id": tid, "src": "data:image/png;base64," + base64.b64encode(data).decode("ascii"), "url": page})
                except Exception:
                    _tab_note("a page's logo", True)
            core.GetFaviconAsync(Fmt.Png).ContinueWith(Action[Task](got))
        except Exception:
            _tab_note("a page's logo could not be read", True)

    def _script(self, tid, js, wait=6.0):
        """A script run in a tab's page, its answer waited for on the bridge's own thread (the window's thread is never held)."""
        done, out = _threading.Event(), {}

        def run():
            try:
                from System import Action, String
                from System.Threading.Tasks import Task
                v = self.host.views.get(tid)
                core = v[0].CoreWebView2 if v else None
                if core is None:
                    done.set()
                    return

                def answered(task):
                    try:
                        if not task.IsFaulted:
                            out["v"] = str(task.Result)
                    finally:
                        done.set()
                core.ExecuteScriptAsync(js).ContinueWith(Action[Task[String]](answered))
            except Exception:
                done.set()
        self.on_ui(run)
        done.wait(wait)
        return out.get("v")

    def find(self, tid, text, back):
        js = FIND_JS.replace("__Q__", _json.dumps(text)).replace("__B__", "true" if back else "false")
        try:
            v = self._script(tid, js)
            v = _json.loads(v) if v else "{}"
            return _json.loads(v) if isinstance(v, str) else v
        except Exception:
            return None

    def print_page(self, tid):
        def run():
            v = self.host.views.get(tid)
            core = v[0].CoreWebView2 if v else None
            if core is None:
                return
            try:
                core.ShowPrintUI()
            except Exception:
                core.ExecuteScriptAsync("window.print()")
        self.on_ui(run)

    def focus_page(self):
        def run():
            try:
                self.page.Focus()
            except Exception:
                pass
        self.on_ui(run)

    def _download(self, a):
        """build 148: a file a page offers, named in Clavis's list as it starts, ends or stops"""
        try:
            op = a.DownloadOperation
            name = os.path.basename(str(a.ResultFilePath or "")) or "download"
            tab_push(self.host.window, {"t": "download", "state": "start", "name": name})

            def changed(c, e):
                try:
                    st = str(op.State)
                    if st == "Completed":
                        tab_push(self.host.window, {"t": "download", "state": "done", "name": name, "where": "Downloads"})
                    elif st == "Interrupted":
                        tab_push(self.host.window, {"t": "download", "state": "failed", "name": name})
                except Exception:
                    pass
            op.StateChanged += changed
        except Exception:
            _tab_note("a download", True)

    def clear(self, what):
        """The sites' cookies and data, or their cache. In the tabs' own profile: everything they keep there. In Clavis's own (an older
        WebView2): cookies and the cache alone, never the stored data where Clavis keeps its library."""
        done, out = _threading.Event(), {"ok": False}

        def run():
            try:
                core = None
                for wv, d in self.host.views.values():
                    if wv.CoreWebView2 is not None:
                        core = wv.CoreWebView2
                        break
                if core is None and self.profiled is False:
                    core = self.page.CoreWebView2
                if core is None:
                    self._hidden_profile(lambda c: clear_in(c))   # no tab open: a hidden page in the tabs' own profile does it
                    return
                clear_in(core)
            except Exception:
                _tab_note("the sites' data could not be cleared", True)
                done.set()

        def clear_in(core):
            try:
                from System import Action
                from System.Threading.Tasks import Task
                from Microsoft.Web.WebView2.Core import CoreWebView2BrowsingDataKinds as K
                kinds = 0
                if what.get("cookies"):
                    kinds |= int(K.Cookies)
                    if self.profiled is True:
                        kinds |= int(K.AllSite)
                if what.get("cache"):
                    kinds |= int(K.DiskCache) | int(K.CacheStorage)
                import System

                def finished(task):
                    out["ok"] = not task.IsFaulted
                    done.set()
                core.Profile.ClearBrowsingDataAsync(System.Enum.ToObject(K, kinds)).ContinueWith(Action[Task](finished))
            except Exception:
                _tab_note("the sites' data could not be cleared", True)
                done.set()
        self.on_ui(run)
        done.wait(30)
        return {"ok": bool(out["ok"])}

    def _hidden_profile(self, fn):
        """A page of no size, never shown, in the tabs' own profile, made only to reach that profile (to clear it), then put away."""
        try:
            from Microsoft.Web.WebView2.WinForms import WebView2
            import System.Drawing as D
            wv = WebView2()
            wv.Visible = False
            wv.Bounds = D.Rectangle(0, 0, 1, 1)
            self.form.Controls.Add(wv)

            def ready(s, e):
                try:
                    if e.IsSuccess:
                        fn(wv.CoreWebView2)
                finally:
                    def gone():
                        try:
                            self.form.Controls.Remove(wv)
                            wv.Dispose()
                        except Exception:
                            pass
                    _threading.Timer(8.0, lambda: self.on_ui(gone)).start()
            wv.CoreWebView2InitializationCompleted += ready
            env = self.page.CoreWebView2.Environment
            opts = env.CreateCoreWebView2ControllerOptions()
            opts.ProfileName = "ClavisWeb"
            wv.EnsureCoreWebView2Async(env, opts)
        except Exception:
            _tab_note("the tabs' own profile could not be reached to clear it", True)

    def snapshot(self, tid, done):
        def run():
            try:
                from System import Action, Convert
                from System.IO import MemoryStream
                from System.Threading.Tasks import Task
                from Microsoft.Web.WebView2.Core import CoreWebView2CapturePreviewImageFormat as Fmt
                v = self.host.views.get(tid)
                core = v[0].CoreWebView2 if v else None
                if core is None:
                    done(None)
                    return
                ms = MemoryStream()

                def taken(task):
                    try:
                        done("data:image/jpeg;base64," + str(Convert.ToBase64String(ms.ToArray())) if not task.IsFaulted else None)
                    except Exception:
                        done(None)
                core.CapturePreviewAsync(Fmt.Jpeg, ms).ContinueWith(Action[Task](taken))
            except Exception:
                _tab_note("a page's picture could not be taken", True)
                done(None)
        self.on_ui(run)


# ------------------------------------------------ GitHub's own check of the tabs, on its Mac and its PC (@@NAME_UPPER@@_TEST_TABS)
def tabs_test(window, api, folder):
    """Drives the page as she would: a page in a tab, where the hole is; Display over it and the still picture; a second tab; a new
    window. Writes what it found to tabs-result.txt in the folder given, and asks for a photograph of the screen halfway."""
    import time
    lines, passed = [], [0, 0]
    path = os.path.join(folder, "tabs-result.txt")

    def say(text):
        lines.append(text)
        try:
            with open(path, "w", encoding="utf-8") as f:
                f.write("\n".join(lines) + "\n")
        except Exception:
            pass

    def ok(cond, what):
        passed[0 if cond else 1] += 1
        say(("PASS " if cond else "FAIL ") + what)

    def js(code):
        try:
            return window.evaluate_js(code)
        except Exception as e:
            return "error: %s" % e

    def wait(code, want, secs):
        t0 = time.time()
        v = js(code)
        while time.time() - t0 < secs and v != want:
            time.sleep(0.5)
            v = js(code)
        return v

    def native_of(tid):
        host = api._host
        if host is None or host.native is None:
            return None
        n = host.native

        def read():
            v = host.views.get(tid)
            if not v:
                return None
            if sys.platform == "darwin":
                f = v[0].frame()
                return (round(f.origin.x), round(f.origin.y), round(f.size.width), round(f.size.height), not v[0].isHidden())
            b = v[0].Bounds
            return (b.X, b.Y, b.Width, b.Height, bool(v[0].Visible))
        return n._sync(read)

    def expected():
        host = api._host
        r = host.rect if host else None
        if not r:
            return None
        k = r[4] if sys.platform == "win32" else 1.0
        return tuple(int(round(v * k)) for v in r[:4])

    def tab_js(tid, code):
        n = api._host.native
        try:
            if sys.platform == "darwin":
                v = api._host.views.get(tid)
                return n._eval(v[0], code) if v else None
            r = n._script(tid, code)
            return _json.loads(r) if r else None
        except Exception as e:
            return "error: %s" % e

    def shot(name):
        """a photograph of the screen, taken by the workflow (tabs-shot, tabs-shot2, ...)"""
        try:
            open(os.path.join(folder, name), "w").close()
            t0 = time.time()
            while time.time() - t0 < 25 and not os.path.exists(os.path.join(folder, name + "-done")):
                time.sleep(0.5)
        except Exception:
            pass

    def build186_checks():
        """build 186: the guard in front of the bridge, in the real web view. Names that reach past the app's calls are refused; a
        frame inside the page cannot call (a Mac); another page shown in the window cannot call, and the app's page comes back; the
        app's own page server answers with its page alone, and only for the app."""
        import http.client
        import http.server
        import threading
        log = ""
        try:
            with open(crash_log_path(), encoding="utf-8", errors="replace") as fh:
                log = fh.read()
        except Exception:
            pass
        held = re.findall(r"address: 127\.0\.0\.1:%d is this copy's own \(([^)]*)\)" % APP_PORT, log)
        ok(bool(held), "build 186: the app holds its own address and serves its page itself (%s)" % (held[-1] if held else "not said"))
        say("NOTE build 186: the address is held in the %r way" % (_OWN.get("mode") or "?"))
        want = "cocoa" if sys.platform == "darwin" else "edgechromium"
        placed = [ln for ln in log.splitlines() if "bridge: in place in" in ln]
        ok(any(want in ln for ln in placed), "build 186: the guard is in the web view's own dispatcher (%s)" % (placed[-1:] or "not said"))

        def ask(path, host=None):
            try:
                c = http.client.HTTPConnection("127.0.0.1", APP_PORT, timeout=5)
                c.request("GET", path, headers={"Host": host} if host else {})
                r = c.getresponse()
                r.read()
                c.close()
                return r.status, r.getheader("X-Frame-Options")
            except Exception as e:
                return str(e), None
        answers = (ask(APP_PATH), ask("/@@FILE@@_app.py"), ask(APP_PATH, "evil.example:%d" % APP_PORT), ask("/sw.js"))
        ok(answers[0] == (200, "SAMEORIGIN") and answers[1][0] == 404 and answers[2][0] == 421 and answers[3][0] == 404,
           "build 186: the app's page server answers with its page alone, and only for the app (%s)" % (answers,))
        # 1. names that reach past the app's calls
        port0, url0 = APP_PORT, APP_URL
        probes = (("_window.evaluate_js", ["window.__b186=1"]), ("_window.load_url", ["https://example.com/?b186load"]),
                  ("__init__.__globals__.update", [{"APP_PORT": 1}]), ("tabs_open.__func__.__globals__.update", [{"APP_URL": "x"}]),
                  ("_tabs", []), ("no_such_call", []))
        js("window.__b186=0;0")
        for name, params in probes:
            js("window.pywebview._jsApiCallback(%s,%s,'b186');0" % (_json.dumps(name), _json.dumps(params)))
        time.sleep(2.5)
        refused = dict(_BRIDGE["refused"])
        left = [n for n, _ in probes if refused.get(n) != "not one of the app's calls"]
        ok(js("window.__b186") == 0 and APP_PORT == port0 and APP_URL == url0 and is_app_address(js("location.href")) and not left,
           "build 186: names that reach past the app's calls are refused, and change nothing (%s)" % (left or "all refused"))
        ok(not _BRIDGE["fallback"], "build 186: the web view named the sender of every call (the page itself, or a frame)")
        # 2. a frame inside the page (WebKit lets every frame send to the app; WebView2 only a page's own document)
        if sys.platform == "darwin":
            frame = ("<script>try{window.webkit.messageHandlers.jsBridge.postMessage(JSON.stringify({funcName:'tabs_open',"
                     "params:['https://example.com/?b186frame',false,false],id:'b186f'}));document.title='sent';}"
                     "catch(e){document.title='none';}</script>")
            js("(function(){var f=document.createElement('iframe');f.id='b186f';f.style.cssText='position:fixed;left:0;top:0;width:2px;"
               "height:2px;opacity:0;border:0';f.srcdoc=%s;document.body.appendChild(f);})();0" % _json.dumps(frame))
            time.sleep(2.5)
            sent = js("(function(){try{return document.getElementById('b186f').contentDocument.title;}catch(e){return 'unread';}})()")
            urls = js("LV.tabs.list().map(function(t){return t.url||'';}).join(' ')") or ""
            framed = any(n == "tabs_open" and w == "a frame inside the page" for n, w in _BRIDGE["refused"])
            ok("b186frame" not in str(urls) and (framed or sent == "none"),
               "build 186: a frame inside the page cannot call the app (it sent: %s; refused as a frame: %s)" % (sent, framed))
            js("var f=document.getElementById('b186f');if(f)f.remove();0")
        else:
            say("NOTE build 186: under WebView2 only a page's own document can send to the app, so no frame is tried")
        # 3. another page shown in the window: it cannot call, and the app's page comes back
        other = ("<!doctype html><html><head><meta charset='utf-8'><title>Another page</title></head><body><p>Another page.</p><script>"
                 "(function(){var p=['https://example.com/?b186other',false,false];try{"
                 "if(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.jsBridge)"
                 "window.webkit.messageHandlers.jsBridge.postMessage(JSON.stringify({funcName:'tabs_open',params:p,id:'b186o'}));"
                 "else window.chrome.webview.postMessage(['tabs_open',JSON.stringify(p),'b186o']);document.title='sent';}"
                 "catch(e){document.title='none';}})();</script></body></html>").encode("utf-8")

        class Other(http.server.BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def do_GET(self):
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(other)))
                self.end_headers()
                self.wfile.write(other)
        try:
            srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Other)
        except Exception:
            ok(False, "build 186: no page server for another page")
            return
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        there = "http://127.0.0.1:%d" % srv.server_address[1]
        before = len(_BRIDGE["refused"])
        window.load_url(there + "/another.html")
        t0, back = time.time(), False
        while time.time() - t0 < 30 and not back:
            time.sleep(1.0)
            try:
                with open(crash_log_path(), encoding="utf-8", errors="replace") as fh:
                    log = fh.read()
            except Exception:
                log = ""
            if "page: a window left the app's page (for %s)" % there in log:
                back = is_app_address(js("location.href")) and js("typeof LV") == "object"
        urls = js("LV.tabs.list().map(function(t){return t.url||'';}).join(' ')") or ""
        theirs = [w for n, w in _BRIDGE["refused"][before:] if n == "tabs_open"]
        ok(theirs[:1] == ["a page at another address"] and "b186other" not in str(urls),
           "build 186: another page shown in the window cannot call the app (%s)" % (theirs or "it sent nothing"))
        ok(back, "build 186: the window was brought back to the app's page by itself (%.0f s)" % (time.time() - t0))
        srv.shutdown()

    def build148_checks(tid):
        host = api._host
        feats = host.native.features() if host.native is not None and hasattr(host.native, "features") else {}
        ok(all(feats.get(k) for k in ("icons", "dark", "find", "print", "zoom", "clear")), "build 148: the app tells what it can do (%s)" % (feats,))
        ok(tab_js(tid, "!!document.getElementById('__clavis_nobar')") is True, "build 148: no scroll bar is drawn on the page (Clavis's sheet is in it)")
        f = host.find(tid, "Example", False) or {}
        ok(int(f.get("count") or 0) >= 1, "build 148: Find on the page counts the words in it (%s)" % (f,))
        host.find(tid, "", False)
        # build 149: example.com now has a dark look of its own (color-scheme: light dark, #222 by night): by night a page is dark
        # either way, its own look first; a page that has none (made light here, whatever the computer says) is darkened with care
        host.set_theme({"night": True, "pages": "auto"})
        time.sleep(2.5)
        look = tab_js(tid, "(function(){function l(x){var m=/rgba?\\(([^)]+)\\)/.exec(x||'');if(!m)return null;var p=m[1].split(',').map(parseFloat);"
                           "if(p.length>3&&p[3]<0.12)return null;return (0.2126*p[0]+0.7152*p[1]+0.0722*p[2])/255;}"
                           "var s=document.getElementById('__clavis_dark'),b=l(getComputedStyle(document.body).backgroundColor);"
                           "if(b==null)b=l(getComputedStyle(document.documentElement).backgroundColor);"
                           "return (s&&s.getAttribute('data-on')==='1')?'darkened':(b!=null&&b<0.4)?'own':'light';})()")
        ok(look in ("own", "darkened"), "build 148: by night the page is dark, in its own dark look or darkened with care (%s)" % (look,))
        shot("tabs-shot2")
        tab_js(tid, "(function(){var s=document.createElement('style');s.id='__t_light';s.textContent='html,body{background:#fff!important;color:#111!important}';"
                    "(document.head||document.documentElement).appendChild(s);return true;})()")
        host.set_theme({"night": True, "pages": "auto"})
        time.sleep(2.5)
        on = tab_js(tid, "(function(){var s=document.getElementById('__clavis_dark');return s?s.getAttribute('data-on'):'';})()")
        ok(on == "1", "build 148: by night a page that stays light is darkened with care (%s)" % (on,))
        tab_js(tid, "(function(){var s=document.getElementById('__t_light');if(s)s.remove();return true;})()")
        # build 151: by Day a page that stays dark (its site's own dark choice) is lightened with care, as Clavis's Day asks
        tab_js(tid, "(function(){var s=document.createElement('style');s.id='__t_dark';s.textContent='html,body{background:#111!important;color:#eee!important}';"
                    "(document.head||document.documentElement).appendChild(s);return true;})()")
        host.set_theme({"night": False, "pages": "auto"})
        time.sleep(2.5)
        on = tab_js(tid, "(function(){var s=document.getElementById('__clavis_dark');return s?s.getAttribute('data-on'):'';})()")
        ok(on == "L", "build 151: by Day a page that stays dark is lightened with care (%s)" % (on,))
        shot("tabs-shot5")
        tab_js(tid, "(function(){var s=document.getElementById('__t_dark');if(s)s.remove();return true;})()")
        host.set_theme({"night": False, "pages": "auto"})
        time.sleep(2.0)
        off = tab_js(tid, "!document.getElementById('__clavis_dark')||document.getElementById('__clavis_dark').getAttribute('data-on')!=='1'")
        ok(off is True, "build 148: by day the page is as its site made it (%s)" % (off,))
        host.zoom_page(tid, "zoomin")
        time.sleep(1.0)

        def zoom_of():
            v = host.views.get(tid)
            if not v:
                return None
            return host.native._sync(lambda: float(v[0].pageZoom()) if sys.platform == "darwin" else float(v[0].ZoomFactor))
        z1 = zoom_of()
        host.zoom_page(tid, "zoom0")
        time.sleep(1.0)
        z0 = zoom_of()
        ok(z1 is not None and z1 > 1.01 and z0 is not None and abs(z0 - 1.0) < 0.01, "build 148: zoom in, and back to actual size (%s, %s)" % (z1, z0))
        r = host.clear({"cookies": True, "cache": True}) or {}
        ok(bool(r.get("ok")), "build 148: the sites' cookies, data and cache cleared, Clavis's own untouched (%s)" % (r,))
        ok(js("!!(window.LV&&LV.db)") is True, "build 148: Clavis's own keep is still there after the clearing")
        if sys.platform == "darwin" and getattr(host.native, "floating", False):
            n = host.native

            def hit(x, y):
                def run():
                    import AppKit
                    p = n.box.convertPoint_toView_(AppKit.NSMakePoint(x, y), None)
                    v = n.win.contentView().hitTest_(n.win.contentView().superview().convertPoint_fromView_(p, None) if n.win.contentView().superview() else p)
                    tv = host.views.get(tid)
                    if v is None:
                        return "none"
                    if tv and (v is tv[0] or v.isDescendantOf_(tv[0])):
                        return "page"
                    if v is n.page or v.isDescendantOf_(n.page):
                        return "clavis"
                    return "other"
                return n._sync(run)
            r0 = host.rect
            cx, cy = r0[0] + r0[2] * 0.4, r0[1] + r0[3] * 0.5
            host.set_solid({"rects": [], "modal": False})
            a = hit(cx, cy)
            host.set_solid({"rects": [[cx - 40, cy - 40, 80, 80]], "modal": False})
            b = hit(cx, cy)
            ok(a == "page" and b == "clavis", "build 148: a press on the page reaches the page; on a part of Clavis, Clavis (%s, %s)" % (a, b))
            # build 155, her words (29 November 2026): "the side emoji buttons do not work AT ALL on the browser's websites". The check above
            # told the app a square of its own; now the page's own report (LV.tabs.solids, as tabs_solid sends it) and a press at the
            # middle of each real side button, in this very window: each must reach Clavis, not the page beneath.
            js("(function(){var f=document.getElementById('fabs');if(f&&f.classList.contains('tucked')){var t=document.getElementById('fab-tuck');if(t)t.click();}})();0")
            time.sleep(0.9)
            sol = js("JSON.stringify(LV.tabs.solids())")
            try:
                host.set_solid(_json.loads(sol) if isinstance(sol, str) else (sol or {}))
            except Exception:
                pass
            keys = js("JSON.stringify([].map.call(document.querySelectorAll('#fabs .fab'),function(e){var r=e.getBoundingClientRect();"
                      "return [e.id,r.left+r.width/2,r.top+r.height/2,r.width];}).filter(function(k){return k[3]>0;}))")
            try:
                keys = _json.loads(keys) if isinstance(keys, str) else []
            except Exception:
                keys = []
            res = [(k[0], hit(float(k[1]), float(k[2]))) for k in keys]
            ok(len(res) >= 5 and all(v == "clavis" for _, v in res), "build 155: each side button over the live page is Clavis's to press (%s)" %
               ", ".join("%s %s" % (i, v) for i, v in res))
            c = hit(cx, cy)
            ok(c == "page", "build 155: and a press on the page itself still reaches the page (%s)" % c)
            # a note floating over the live page, photographed
            js("(function(){try{var n=LV.schedae.create();setTimeout(function(){var c=document.querySelector('#sticky-pins .sticky-note');"
               "if(c){c.style.left='34%';c.style.top='38%';var b=c.querySelector('.sn-body');if(b){b.textContent='A note over the page: Clavis 148.';}}},400);}catch(e){}})();0")
            time.sleep(2.0)
            shot("tabs-shot3")
            fl = js("(function(){var c=document.querySelector('#sticky-pins .sticky-note'),h=document.getElementById('tab-hole');if(!c||!h)return false;"
                    "var a=c.getBoundingClientRect(),b=h.getBoundingClientRect();return getComputedStyle(document.getElementById('sticky-pins')).display!=='none'&&a.left>=b.left&&a.right<=b.right&&a.top>=b.top;})()")
            ok(fl is True, "build 148: a pinned note floats over the live page")
            js("try{LV.schedae.list().slice().forEach(function(n){LV.schedae.remove(n.id,true);});}catch(e){}0")
        # the site's own logo for its tab (Wikipedia names one; example.com has none)
        before = set(_TAB_STATE.get("icons", set()))
        js("LV.tabs.open('https://www.wikipedia.org/',{active:false});0")
        t0 = time.time()
        while time.time() - t0 < 30 and len(_TAB_STATE.get("icons", set()) - before) == 0:
            time.sleep(0.5)
        got_icon = len(_TAB_STATE.get("icons", set()) - before) > 0
        ok(got_icon, "build 148: a site's own logo reaches its tab (Wikipedia)")
        if got_icon:
            # build 156: build 155's rule (her words: "It also distorts other apps logos and does not show their Day and Night mode looks"):
            # by night the strip shows the very logo the site itself shows now, never turned or recoloured (a plate behind it where it would
            # vanish). Wikipedia names one logo for both, so the tab wears the same picture by Day and by Night.
            time.sleep(1.5)
            pick = ("(function(){var t=LV.tabs.list().filter(function(t){return /wikipedia/.test(t.url||'');})[0];if(!t)return 'no tab';"
                    "var i=document.querySelector('#tabstrip .ctab[data-id=\"'+t.id+'\"] img.tab-fav');if(!i)return 'no logo';var s=i.getAttribute('src')||'';"
                    "return (t.iconNow&&s===t.iconNow?'shown:':'other:')+s.length+':'+s.slice(-24);})()")
            day = js(pick)
            js("LV.set('dress','night');0")
            time.sleep(2.0)
            nite = js(pick)
            ok(isinstance(nite, str) and nite.startswith("shown:") and nite == day,
               "build 155: by night the strip shows the logo the site itself shows, never turned (%s / %s)" % (str(day)[:12], str(nite)[:12]))
            shot("tabs-shot4")
            js("LV.set('dress','day');0")
            time.sleep(1.0)
        wid = js("(LV.tabs.list().filter(function(t){return /wikipedia/.test(t.url||'');})[0]||{}).id||0")
        if wid:
            js("LV.tabs.close(%s);0" % wid)
            time.sleep(1.0)
        ico_checks()

    def build172_checks(tid):
        """build 172, her words (2 December 2026): "the sticky notes do float on top of the website pages but they still everything going on
        on the website and disrupts the website from running"; "I want the side buttons to actually float on top of the webpages". A note
        over the live page: the page keeps running under it and around it, and its view is never set aside; on Windows the screen shows the
        note where the note is, each side button where it is, and the live page everywhere else (Clavis's parts cut out of its window)."""
        host = api._host
        n = host.native
        # the page in one colour no part of Clavis wears (magenta), and a count of its frames: a page that runs counts on. A layer over
        # the whole page, not its own ground: a site keeps its own ground where its page sets it (example.com: html #eee, its words in a
        # column 26em wide), so only a layer of the page's own makes every point of it magenta
        tab_js(tid, "(function(){var d=document.createElement('div');d.id='__t_mag';d.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;"
                    "z-index:2147483647;background:#ff00ff;pointer-events:none';document.documentElement.appendChild(d);"
                    "window.__t_n=0;(function f(){window.__t_n++;requestAnimationFrame(f);})();return true;})()")
        js("(function(){var f=document.getElementById('fabs');if(f&&f.classList.contains('tucked')){var t=document.getElementById('fab-tuck');if(t)t.click();}})();0")
        js("(function(){try{var n=LV.schedae.create();setTimeout(function(){var c=document.querySelector('#sticky-pins .sticky-note');"
           "if(c){c.style.left='34%';c.style.top='38%';var b=c.querySelector('.sn-body');if(b){b.textContent='A note over the live page: Clavis 172.';}}},400);}catch(e){}})();0")
        time.sleep(2.5)
        got = native_of(tid)
        ok(js("LV.tabs.lowered()") is False and not host.lowered and got is not None and got[4],
           "build 172: with a note over it, the page's view stays live, never set aside under a still picture (%s)" % (got,))
        a = tab_js(tid, "window.__t_n")
        time.sleep(1.2)
        b = tab_js(tid, "window.__t_n")
        ok(isinstance(a, (int, float)) and isinstance(b, (int, float)) and b > a + 10,
           "build 172: the page keeps running under the note (its frames counted: %s, then %s)" % (a, b))
        if sys.platform == "win32" and n is not None:
            def bounds(b=None):
                """GitHub's screen (1024 by 768) is smaller than Clavis's window, which opens at a new place each time (a part off the
                screen reads black, which says nothing): for these readings the window is set inside the screen's working area, and
                given back its place and size after"""
                def run():
                    import System.Windows.Forms as WF
                    f = n.form
                    if b is None:
                        wa = WF.Screen.FromControl(f).WorkingArea
                        was = (int(f.Left), int(f.Top), int(f.Width), int(f.Height))
                        f.SetBounds(wa.Left, wa.Top, min(int(f.Width), wa.Width), min(int(f.Height), wa.Height))
                        return was
                    f.SetBounds(b[0], b[1], b[2], b[3])
                    return b
                return n._sync(run)
            was = bounds()
            time.sleep(2.5)
            note = js("(function(){var c=document.querySelector('#sticky-pins .sticky-note');if(!c)return null;var r=c.getBoundingClientRect();"
                      "return [r.left+r.width/2,r.top+r.height/2];})()")
            keys = js("JSON.stringify([].map.call(document.querySelectorAll('#fabs .fab'),function(e){var r=e.getBoundingClientRect();"
                      "return [e.id,r.left+r.width/2,r.top+r.height/2,r.width];}).filter(function(k){return k[3]>0;}))")
            try:
                keys = _json.loads(keys) if isinstance(keys, str) else []
            except Exception:
                keys = []
            hole = js("(function(){var h=document.getElementById('tab-hole');if(!h)return null;var r=h.getBoundingClientRect();return [r.left,r.top,r.width,r.height];})()")

            def screen(x, y):
                """the colour the screen itself shows at a point of Clavis's page (in its CSS pixels)"""
                def run():
                    import System.Drawing as D
                    k = float(host.rect[4]) if host.rect else 1.0
                    pt = n.form.PointToScreen(D.Point(int(round(x * k)), int(round(y * k))))
                    bmp = D.Bitmap(1, 1)
                    g = D.Graphics.FromImage(bmp)
                    try:
                        g.CopyFromScreen(pt.X, pt.Y, 0, 0, D.Size(1, 1))
                        c = bmp.GetPixel(0, 0)
                        return (int(c.R), int(c.G), int(c.B))
                    finally:
                        g.Dispose()
                        bmp.Dispose()
                return n._sync(run)

            def seen(x, y):
                """whether a point of Clavis's page is on the screen at all: GitHub's screen (1024 by 768) is smaller than the window,
                and its foot lies under the task bar; off the screen the screen shows black, which says nothing of the page"""
                def run():
                    import System.Drawing as D
                    import System.Windows.Forms as WF
                    k = float(host.rect[4]) if host.rect else 1.0
                    pt = n.form.PointToScreen(D.Point(int(round(x * k)), int(round(y * k))))
                    return bool(WF.Screen.FromPoint(pt).WorkingArea.Contains(pt))
                return n._sync(run)

            def page(c):
                """the page's magenta (allowing for a look the page is given): red and blue high, green well below both"""
                return bool(c) and c[0] >= 200 and c[2] >= 200 and c[0] - c[1] >= 90 and c[2] - c[1] >= 90

            def drawn(c):
                """something of Clavis's own drawn there: not the page's magenta, nor the black of nothing at all"""
                return c is not None and not page(c) and sum(c) > 60
            box = js("(function(){var c=document.querySelector('#sticky-pins .sticky-note');if(!c)return null;var r=c.getBoundingClientRect();"
                     "return [r.left,r.top,r.width,r.height];})()")

            def clear_of(x, y):
                """nothing of Clavis's own there: not the note, nor a side button (with room for their edges)"""
                if box and box[0] - 16 <= x <= box[0] + box[2] + 16 and box[1] - 16 <= y <= box[1] + box[3] + 16:
                    return False
                return all(abs(x - float(k[1])) > float(k[3]) / 2 + 16 or abs(y - float(k[2])) > float(k[3]) / 2 + 16 for k in keys)
            spots = []
            if hole:
                for fx, fy in ((0.03, 0.08), (0.03, 0.5), (0.5, 0.08), (0.7, 0.85), (0.03, 0.92)):
                    x, y = hole[0] + hole[2] * fx, hole[1] + hole[3] * fy
                    if clear_of(x, y) and seen(x, y):
                        spots.append((int(x), int(y), screen(x, y)))
            on_note = screen(note[0], note[1]) if note and seen(note[0], note[1]) else None
            on_keys = [(k[0], screen(float(k[1]), float(k[2]))) for k in keys if seen(float(k[1]), float(k[2]))]
            ok(len(spots) >= 2 and all(page(c) for _, _, c in spots),
               "build 172: the screen shows the live page around the note (%s)" % ", ".join("at %d,%d %s" % sp for sp in spots))
            ok(drawn(on_note), "build 172: and the note itself where the note is, over the live page (%s)" % (on_note,))
            ok(len(on_keys) >= 5 and all(drawn(c) for _, c in on_keys),
               "build 172: each side button shows over the live page (%s of %d on the screen: %s)" % (
                   len(on_keys), len(keys), ", ".join("%s %s" % (i, c) for i, c in on_keys)))
            shot("tabs-shot7")   # the note over the live page (tabs-shot6 is build 155's)
            if was:
                bounds(was)
                time.sleep(1.5)
        else:
            shot("tabs-shot7")
        js("try{LV.schedae.list().slice().forEach(function(n){LV.schedae.remove(n.id,true);});}catch(e){}0")
        tab_js(tid, "(function(){var s=document.getElementById('__t_mag');if(s)s.remove();return true;})()")
        time.sleep(1.0)

    def ico_checks():
        """build 151: a site whose logo is an .ico (her Carpe Diem demo's: seven PNGs in one file) shows it in its tab"""
        import base64
        import http.server
        import struct
        import threading
        png = _png_of(16, 16, [bytes((200, 60, 40, 255)) * 16 for _ in range(16)])
        ico = struct.pack("<HHH", 0, 1, 1) + struct.pack("<BBBBHHII", 16, 16, 0, 0, 1, 32, len(png), 22) + png
        uri = "data:image/x-icon;base64," + base64.b64encode(ico).decode("ascii")
        # build 153: the app itself fetches a site's logo over https (on GitHub's Mac it could not check any certificate before)
        ways = [k for k, _ in _ssl_contexts()]
        say("NOTE build 153: certificates are checked the %s way first (%s)" % (ways[0], ", ".join(ways)))
        ICON_CACHE.clear()
        wiki = fetch_icon([{"href": "https://www.wikipedia.org/static/favicon/wikipedia.ico"}], "https://www.wikipedia.org/")
        ok(bool(wiki.get("light")), "build 153: the app itself fetches a site's logo over https, its certificate checked (%s)"
           % ("had" if wiki.get("light") else "none"))
        drawn = js("(function(){var i=new Image();i.src=%s;window.__icoTry=i;return true;})()" % _json.dumps(uri))
        time.sleep(1.0)
        drawn = js("(window.__icoTry&&window.__icoTry.complete&&window.__icoTry.naturalWidth)||0")
        say("NOTE build 151: this web view draws an .ico picture by itself: %s" % ("yes" if drawn else "no"))
        page = ('<!doctype html><html><head><title>An ico logo</title><link rel="icon" href="%s"></head><body style="background:#fff">'
                '<p>A page whose only logo is an .ico.</p></body></html>' % uri).encode("utf-8")
        # build 152: a site in its own Night, with a day logo (red) and its own night logo (blue), as Carpe Diem's demo has its night seal
        red = "data:image/png;base64," + base64.b64encode(_png_of(16, 16, [bytes((210, 20, 20, 255)) * 16 for _ in range(16)])).decode("ascii")
        blue = "data:image/png;base64," + base64.b64encode(_png_of(16, 16, [bytes((20, 40, 210, 255)) * 16 for _ in range(16)])).decode("ascii")
        # build 156: as her demo does, the page keeps its own Night and changes its one logo in place when it turns to it (build 155 reads
        # the logo a page shows now, and again when the page changes it)
        night_page = ('<!doctype html><html><head><title>Its own Night</title><link rel="icon" href="%s"></head>'
                      '<body style="background:#101418;color:#e6edf5"><p>A site in its own Night.</p>'
                      '<script>setTimeout(function(){var l=document.querySelector("link[rel=icon]");l.setAttribute("href",%s);},700);</script>'
                      '</body></html>' % (red, _json.dumps(blue))).encode("utf-8")

        class H(http.server.BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def do_GET(self):
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.end_headers()
                self.wfile.write(night_page if "night" in self.path else page)
        try:
            srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
        except Exception:
            say("NOTE build 151: no page server for the .ico check")
            return
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        url = "http://127.0.0.1:%d/ico.html" % srv.server_address[1]
        js("LV.tabs.open(%s,{active:false});0" % _json.dumps(url))
        look = ("(function(){var t=LV.tabs.list().filter(function(t){return /ico\\.html/.test(t.url||'');})[0];if(!t)return 'no tab';"
                "var i=document.querySelector('#tabstrip .ctab[data-id=\"'+t.id+'\"] img.tab-fav');if(!i)return 'the letter';"
                "return i.complete&&i.naturalWidth>0?'drawn '+i.naturalWidth:'not drawn';})()")
        t0 = time.time()
        v = js(look)
        while time.time() - t0 < 25 and not (isinstance(v, str) and v.startswith("drawn")):
            time.sleep(0.5)
            v = js(look)
        ok(isinstance(v, str) and v.startswith("drawn"), "build 151: a site whose only logo is an .ico shows it in its tab (%s)" % (v,))
        tid2 = js("(LV.tabs.list().filter(function(t){return /ico\\.html/.test(t.url||'');})[0]||{}).id||0")
        if tid2:
            js("LV.tabs.close(%s);0" % tid2)
        # build 152: Clavis by Day, the pages as each site offers them (Clavis does not lighten them): the site shows its own Night, and its
        # tab wears its own night logo
        api._host.set_theme({"night": False, "pages": "site"})
        js("LV.tabs.open(%s,{active:true});0" % _json.dumps("http://127.0.0.1:%d/night.html" % srv.server_address[1]))
        seen = ("(function(){var t=LV.tabs.list().filter(function(t){return /night\\.html/.test(t.url||'');})[0];if(!t)return 'no tab';"
                "var i=document.querySelector('#tabstrip .ctab[data-id=\"'+t.id+'\"] img.tab-fav');if(!i||!i.complete||!i.naturalWidth)return 'look '+(t.look||'-')+', no logo yet';"
                "var c=document.createElement('canvas');c.width=c.height=4;var g=c.getContext('2d');g.drawImage(i,0,0,4,4);var d=g.getImageData(2,2,1,1).data;"
                "return 'look '+(t.look||'-')+', logo '+(d[2]>d[0]?'night':'day');})()")
        t0 = time.time()
        v = js(seen)
        while time.time() - t0 < 25 and v != "look dark, logo night":
            time.sleep(0.5)
            v = js(seen)
        ok(v == "look dark, logo night", "build 155: a site that changes its own logo with its own Night wears it in its tab, Clavis by Day (%s)" % (v,))
        shot("tabs-shot6")
        tid3 = js("(LV.tabs.list().filter(function(t){return /night\\.html/.test(t.url||'');})[0]||{}).id||0")
        if tid3:
            js("LV.tabs.close(%s);0" % tid3)
        api._host.set_theme({"night": False, "pages": "auto"})
        srv.shutdown()

    try:
        say("TABS-TEST on %s" % sys.platform)
        ok(wait("!!(window.LV&&LV.tabs&&LV.tabs.able())", True, 60) is True, "the page has native tabs")
        # build 190: the tabs can be ready before the welcome door is drawn (build 189's Windows check pressed the door's key before
        # it was there), so the door is waited for, then passed as she would pass it, and passed again if the terms have not come
        terms_up = "!!document.getElementById('cvt-veil')||!!(window.LV&&LV.terms&&LV.terms.agreed())"
        wait("!!document.getElementById('door-open')||" + terms_up, True, 30)
        js("var d=document.getElementById('door-open');if(d)d.click();0")  # the welcome door, as she would pass it
        time.sleep(2.0)
        # build 178: Clavis's terms are asked once, after the door, and nothing behind them answers until they are; agreed as she
        # would agree them (the switch, then I agree), so that the pages below are seen as hers will be
        if wait(terms_up, True, 15) is not True:
            js("var d=document.getElementById('door-open');if(d)d.click();0")
            wait(terms_up, True, 15)
        js("var t=document.getElementById('cvt-tick');if(t&&!t.checked)t.click();0")
        time.sleep(0.4)
        js("var y=document.getElementById('cvt-yes');if(y&&!y.disabled)y.click();0")
        ok(wait("!document.getElementById('cvt-veil')&&!!(LV.terms&&LV.terms.agreed())", True, 10) is True,
           "build 178: Clavis's terms, asked after the door, are agreed as she would agree them, and the sheet is gone")
        ok(js("!!document.getElementById('tabstrip')") is True, "the tab strip is drawn above the bar")
        js("LV.tabs.open('https://example.com/',{offer:true});0")
        t = wait("(LV.tabs.list()[0]||{}).title||''", "Example Domain", 40)
        ok(t == "Example Domain", "a page opens in a tab and its title reaches the strip (%s)" % t)
        tid = js("(LV.tabs.list()[0]||{}).id||0")
        ok(js("LV.tabs.active()===%s&&document.body.classList.contains('cv-frame')" % tid) is True, "the page's tab is the one shown, in the frame")
        ok(js("!!document.getElementById('tab-offer')") is True, "the offer of a window of its own stands under the bar")
        time.sleep(1.5)
        got, want = native_of(tid), expected()
        ok(bool(got) and bool(want) and all(abs(a - b) <= 2 for a, b in zip(got[:4], want)) and got[4],
           "the page's own web view fills the hole and shows (%s, the hole %s)" % (got, want))
        ok(js("!!document.querySelector('.cv-site .cv-addr')&&document.querySelector('.cv-site .cv-addr').value.indexOf('example.com')>=0") is True,
           "the bar keeps Clavis's keys and shows the page's address")
        mac_clear = sys.platform == "darwin" and bool(getattr(api._host.native, "floating", False))
        win_cut = sys.platform == "win32" and bool((api._host.native.features() if api._host.native else {}).get("cut"))
        if sys.platform == "darwin":
            ok(mac_clear, "build 148: Clavis's page is clear over the tab (the side buttons and notes stand on the page)")
        if sys.platform == "win32":
            ok(win_cut, "build 172: Windows cuts Clavis's parts out of the page's view, so they stand over the live page")
        if mac_clear or win_cut:
            ok(js("(function(){var f=document.getElementById('fabs'),h=document.getElementById('tab-hole');if(!f||!h)return false;"
                  "var a=f.getBoundingClientRect(),b=h.getBoundingClientRect();return a.right<=b.right+1&&a.left>b.left&&a.width>0;})()") is True,
               "build 148 (172 on Windows): the side buttons stand on the page itself, at its right (no column of their own)")
        else:
            ok(js("(function(){var f=document.getElementById('fabs'),h=document.getElementById('tab-hole');if(!f||!h)return false;"
                  "var a=f.getBoundingClientRect(),b=h.getBoundingClientRect();return a.left>=b.right-1&&a.width>0;})()") is True,
               "the side buttons stand beside the page, outside the hole")
        js("document.getElementById('tab-offer-keep')&&document.getElementById('tab-offer-keep').click();0")
        time.sleep(1.0)
        try:
            open(os.path.join(folder, "tabs-shot"), "w").close()
            t0 = time.time()
            while time.time() - t0 < 25 and not os.path.exists(os.path.join(folder, "tabs-shot-done")):
                time.sleep(0.5)
        except Exception:
            pass
        build148_checks(tid)
        build172_checks(tid)
        js("LV.ui.settings();0")
        if mac_clear:
            time.sleep(1.5)
            got = native_of(tid)
            ok(js("LV.tabs.lowered()") is False and got is not None and got[4] and bool(api._host.solid.get("modal")),
               "build 148: Display opens over the live page, which stays (the sheet takes every press while it is open) (%s)" % (got,))
            js("var c=document.querySelector('.sheet .sh-x');if(c)c.click();0")
            time.sleep(1.2)
            ok(not api._host.solid.get("modal"), "build 148: Display closed: the presses go to the page again")
        else:
            lowered = wait("LV.tabs.lowered()", True, 6)
            time.sleep(1.5)
            got = native_of(tid)
            ok(lowered is True and api._host.lowered and got is not None and not got[4],
               "Display over the page: the page's view is set aside (%s)" % (got,))
            ok(js("!!document.querySelector('#tab-snap[src^=\"data:image\"]')") is True, "and a still picture of the page stands in its place")
            js("var c=document.querySelector('.sheet .sh-x');if(c)c.click();0")
            up = wait("LV.tabs.lowered()", False, 8)
            time.sleep(1.0)
            got = native_of(tid)
            ok(up is False and got is not None and got[4], "Display closed: the live page is back (%s)" % (got,))
        js("LV.tabs.open('https://example.org/');0")
        n = wait("LV.tabs.list().length", 2, 20)
        time.sleep(3)
        tid2 = js("(LV.tabs.list()[1]||{}).id||0")
        js("LV.tabs.show(%s);0" % tid)
        time.sleep(1.2)
        a, b = native_of(tid), native_of(tid2)
        ok(n == 2 and a is not None and b is not None and a[4] and not b[4], "two tabs: the one chosen shows, the other waits (%s, %s)" % (a, b))
        js("LV.tabs.close(%s);0" % tid2)
        time.sleep(1.2)
        ok(js("LV.tabs.list().length") == 1 and native_of(tid2) is None, "a tab closed is gone, its web view with it")
        # build 165: a private tab keeps nothing on the disk; the trackers are kept off the pages
        feats2 = api._host.native.features() if api._host and api._host.native else {}
        ok(bool(feats2.get("private")) and feats2.get("trackers") in ("list", "strict"),
           "build 165: the app offers private tabs and keeps the trackers off (%s)" % (feats2,))
        ptid = api.tabs_open("https://example.org/", True, True)
        t0 = time.time()
        while ptid and time.time() - t0 < 30 and (api._host.info.get(ptid) or {}).get("title") != "Example Domain":
            time.sleep(0.5)

        def persists(tid_):
            v = api._host.views.get(tid_)
            if not v:
                return None
            if sys.platform == "darwin":
                return bool(v[0].configuration().websiteDataStore().isPersistent())
            return not bool(v[0].CoreWebView2.Profile.IsInPrivateModeEnabled)
        pp = api._host.native._sync(lambda: persists(ptid)) if ptid else None
        np_ = api._host.native._sync(lambda: persists(tid))
        ok(bool(ptid) and pp is False and np_ is True,
           "build 165: a private tab keeps nothing on the disk; an ordinary tab keeps its sign-ins (%s, %s)" % (pp, np_))
        ok(js("LV.tabs.list().some(function(t){return t.id===%d&&t.private;})" % int(ptid or 0)) is True, "build 165: the page knows the tab is private")
        tab_js(tid, "window.__trk='?';fetch('https://www.google-analytics.com/analytics.js',{mode:'no-cors',cache:'no-store'})"
                    ".then(function(){window.__trk='loaded';},function(){window.__trk='blocked';});0")
        time.sleep(4)
        trk = tab_js(tid, "window.__trk")
        if sys.platform == "darwin":
            t0 = time.time()
            while time.time() - t0 < 20 and _MAC.get("rules", {}).get("list") is None and not _MAC.get("rules", {}).get("failed"):
                time.sleep(0.5)
            ok(_MAC.get("rules", {}).get("list") is not None, "build 165: the trackers' list is compiled by WebKit and laid on every tab")
            ok(trk == "blocked", "build 165: a page's call to a tracker (Google Analytics) is kept off (%s)" % (trk,))
        else:
            say("NOTE build 165: a page's call to a tracker under Windows's Strict tracking prevention: %s" % (trk,))
        if ptid:
            api.tabs_close(ptid, tid)
            time.sleep(1.0)
        ok(not api._host.private_tabs, "build 165: the private tab closed, nothing of it is kept")
        js("LV.tabs.show(0);0")
        time.sleep(1.0)
        a = native_of(tid)
        ok(a is not None and not a[4] and js("document.body.classList.contains('cv-frame')") is False, "Clavis's own tab: the page waits, hidden")
        before = len(_TAB_STATE["hosts"])
        js("LV.tabs.window('https://example.net/');0")
        t0 = time.time()
        while time.time() - t0 < 40 and len(_TAB_STATE["hosts"]) <= before:
            time.sleep(0.5)
        h2 = _TAB_STATE["hosts"][-1] if len(_TAB_STATE["hosts"]) > before else None
        t0 = time.time()
        while h2 is not None and time.time() - t0 < 40 and not any((i.get("title") or "") == "Example Domain" for i in h2.info.values()):
            time.sleep(0.5)
        ok(h2 is not None and any((i.get("title") or "") == "Example Domain" for i in h2.info.values()),
           "a new window: Clavis again, the page in its first tab")
        build186_checks()   # last: it shows another page in the window, which then comes back
    except Exception:
        say("FAIL the test itself: %s" % traceback_text())
    say("TABS-TEST: %s %d/%d" % ("PASS" if passed[1] == 0 and passed[0] > 0 else "FAIL", passed[0], passed[0] + passed[1]))
    time.sleep(1.0)
    end_now(0)


# ------------------------------------------------ build 164: Clavis as the computer's own browser
# Her words (30 November 2026): "I want Clavis to eventually replace Safari, DuckDuckGo and Chrome as my default browser. I want it fully
# functional and operational. I want Clavis properly wired into all of my devices and I want my devices to recognise it and ask me if I
# want to make Clavis my main web browser and such".
# - The Mac lists Clavis among its web browsers (its Info.plist names http and https: mac.spec) and hands it each link it is asked to open
#   (the Get URL event, below): the link opens in a new tab of the open window, and the window comes forward.
# - Windows lists Clavis among its web browsers once Clavis is registered for the one who uses it: at every start, in that person's own part
#   of the registry (no administrator asked; the installer writes the same), so a copy moved or updated is always the one named. Windows then
#   starts Clavis with the link: a Clavis already open takes it (a small mailbox beside the library, read twice a second) and comes forward;
#   the new start ends at once.
# - The page asks, once, whether to make Clavis the browser (src/browser.js, and Settings, Search): the Mac is asked, and asks her to
#   confirm; on Windows, which lets no program choose itself, its own Default apps page opens on Clavis, where she chooses.
_LINKS = {"q": [], "lock": _threading.Lock(), "api": None, "said_hello": False, "keep": []}


def handed_file(path):
    """build 173: a file on this computer that the computer asked Clavis to open (a page saved as HTML, an SVG, a PDF): its file://
    address, kept as one a tab may open; "" when it is not such a file. Build 173: a page saved as HTML, opened with Clavis as the default
    browser, met the Mac's "Clavis cannot open files in the HTML text format"."""
    try:
        p = str(path or "")
        if p.lower().startswith("file:"):
            from urllib.parse import urlsplit
            from urllib.request import url2pathname
            p = url2pathname(urlsplit(p).path)
        p = os.path.abspath(os.path.expanduser(p))
        if not os.path.isfile(p) or not p.lower().endswith(TAB_FILE_EXT):
            return ""
        import pathlib
        u = pathlib.Path(p).as_uri()
        _TAB_FILES.add(u)
        return u
    except Exception:
        return ""


def links_given(argv=None):
    """the web addresses this start was given (Windows starts the browser with the link), each one a tab may open; build 173: and the
    pages on this computer it was given (a file opened with Clavis)"""
    out = []
    for a in (sys.argv[1:] if argv is None else argv):
        a = str(a or "").strip().strip('"')
        if a.lower().startswith(("http://", "https://")):
            if tab_url_ok(a) and a not in out:
                out.append(a)
        elif a and not a.startswith("-"):
            u = handed_file(a)
            if u and u not in out:
                out.append(u)
    return out[:12]


def _mailbox():
    d = storage_dir() or os.path.join(os.path.expanduser("~"), ".@@FILE@@")
    try:
        os.makedirs(d, exist_ok=True)
    except Exception:
        pass
    return os.path.join(d, "links-to-open.json")


def hand_to_open_copy(links):
    """a Clavis is already open: the links go into its mailbox, and it opens each in a new tab"""
    if not links:
        return
    p = _mailbox()
    now = time.time()
    try:
        old = _json.load(open(p, encoding="utf-8")) if os.path.exists(p) else []
    except Exception:
        old = []
    old = [x for x in old if isinstance(x, dict) and now - float(x.get("at") or 0) < 120][-20:]
    old += [{"url": u, "at": now} for u in links]
    tmp = p + ".part"
    try:
        with open(tmp, "w", encoding="utf-8") as f:
            _json.dump(old, f)
        os.replace(tmp, p)
        log_problem("links: %d handed to the open copy" % len(links))
    except Exception:
        log_problem("links: could not be handed to the open copy", sys.exc_info())


def watch_mailbox():
    """the open copy: the links another start handed it open in new tabs"""
    def loop():
        p = _mailbox()
        while True:
            time.sleep(0.5)
            try:
                if not os.path.exists(p):
                    continue
                with open(p, encoding="utf-8") as f:
                    lst = _json.load(f)
                os.remove(p)
                for x in lst if isinstance(lst, list) else []:
                    u = str((x or {}).get("url") or "")
                    if u.startswith("file:"):   # build 173: a page on this computer, handed through the other start
                        u = handed_file(u)
                    if tab_url_ok(u):
                        hand_link(u)
            except Exception:
                time.sleep(1.5)
    _threading.Thread(target=loop, name="@@FILE@@-links", daemon=True).start()


def hand_link(url):
    """a link the computer gave Clavis: kept until the page's tabs are ready, then opened in a new tab, the window brought forward"""
    url = str(url or "")
    if not tab_url_ok(url):
        return
    with _LINKS["lock"]:
        _LINKS["q"].append(url)
    flush_links()


def flush_links():
    api = _LINKS["api"]
    if api is None or not _LINKS["said_hello"] or api._window is None:
        return
    with _LINKS["lock"]:
        urls, _LINKS["q"] = _LINKS["q"][:], []
    if not urls:
        return
    def run():
        for u in urls:
            try:
                api._window.evaluate_js("window.LV&&LV.tabs&&LV.tabs.handed&&LV.tabs.handed(%s);void 0" % _json.dumps(u))
            except Exception:
                log_problem("links: the page did not take a link", sys.exc_info())
        _front()
    _threading.Thread(target=run, daemon=True).start()


def _front():
    try:
        if sys.platform == "darwin":
            from AppKit import NSApp
            from PyObjCTools import AppHelper
            AppHelper.callAfter(lambda: NSApp.activateIgnoringOtherApps_(True))
        elif sys.platform.startswith("win"):
            _bring_window_forward(wait_s=3.0)
    except Exception:
        pass


def mac_link_events():
    """the Mac hands its browser each link to open (the Get URL Apple event); Clavis opens it in a new tab"""
    if sys.platform != "darwin":
        return
    try:
        import objc
        from Foundation import NSObject, NSAppleEventManager

        class ClavisLinkEvents(NSObject):
            @objc.typedSelector(b"v@:@@")
            def handleGetURL_withReply_(self, event, reply):
                try:
                    d = event.paramDescriptorForKeyword_(0x2D2D2D2D)   # keyDirectObject, '----'
                    u = d.stringValue() if d is not None else ""
                    if u:
                        hand_link(str(u))
                except Exception:
                    log_problem("links: a link from the Mac could not be read", sys.exc_info())

            # build 173: the files the Mac asks Clavis to open (the Open Documents event: a page saved as HTML, opened from the Finder with
            # Clavis as the browser). Without an answer of its own, the Mac's document system answered for it, and said that Clavis
            # "cannot open files in the HTML text format". Each file opens in a tab, the door passed by.
            @objc.typedSelector(b"v@:@@")
            def handleOpenDocuments_withReply_(self, event, reply):
                try:
                    d = event.paramDescriptorForKeyword_(0x2D2D2D2D)   # keyDirectObject, '----': a list of the files
                    n = int(d.numberOfItems()) if d is not None else 0
                    items = [d.descriptorAtIndex_(i) for i in range(1, n + 1)] if n else ([d] if d is not None else [])
                    for it in items:
                        fu = it.coerceToDescriptorType_(0x6675726C) if it is not None else None   # typeFileURL, 'furl'
                        if fu is None:
                            continue
                        raw = bytes(fu.data())
                        u = handed_file(raw.decode("utf-8", "replace").strip("\x00"))
                        if u:
                            hand_link(u)
                        else:
                            log_problem("links: a file the Mac handed is not a page Clavis opens")
                except Exception:
                    log_problem("links: a file from the Mac could not be read", sys.exc_info())

            def installOpenDocuments_(self, note):
                try:
                    NSAppleEventManager.sharedAppleEventManager().setEventHandler_andSelector_forEventClass_andEventID_(
                        self, b"handleOpenDocuments:withReply:", 0x61657674, 0x6F646F63)   # kCoreEventClass 'aevt', kAEOpenDocuments 'odoc'
                except Exception:
                    log_problem("links: the Mac's files could not be heard", sys.exc_info())

        h = ClavisLinkEvents.alloc().init()
        _LINKS["keep"].append(h)
        NSAppleEventManager.sharedAppleEventManager().setEventHandler_andSelector_forEventClass_andEventID_(
            h, b"handleGetURL:withReply:", 0x4755524C, 0x4755524C)   # kInternetEventClass, kAEGetURL: 'GURL'
        # build 173: the Mac lays its own Open Documents answer as it finishes starting; Clavis's is laid just after it (at "will finish
        # launching", before the Mac hands over the file it was started with), and at once too, for a Mac already started
        try:
            from Foundation import NSNotificationCenter
            NSNotificationCenter.defaultCenter().addObserver_selector_name_object_(h, b"installOpenDocuments:", "NSApplicationWillFinishLaunchingNotification", None)
        except Exception:
            log_problem("links: the Mac's start could not be watched", sys.exc_info())
        h.installOpenDocuments_(None)
    except Exception:
        log_problem("links: the Mac's links could not be heard", sys.exc_info())


def register_windows_browser():
    """Windows lists Clavis among its web browsers: its capabilities and its link handler, in this person's own part of the registry"""
    if not sys.platform.startswith("win") or not getattr(sys, "frozen", False):
        return False
    try:
        import winreg
        exe = os.path.abspath(sys.executable)
        icon = '"%s",0' % exe
        base = r"Software\Clients\StartMenuInternet\@@NAME@@"

        def put(path, values):
            k = winreg.CreateKeyEx(winreg.HKEY_CURRENT_USER, path, 0, winreg.KEY_WRITE)
            try:
                for n, v in values.items():
                    winreg.SetValueEx(k, n, 0, winreg.REG_SZ, v)
            finally:
                winreg.CloseKey(k)
        put(base, {"": "@@NAME@@"})
        put(base + r"\DefaultIcon", {"": icon})
        put(base + r"\shell\open\command", {"": '"%s"' % exe})
        put(base + r"\Capabilities", {"ApplicationName": "@@NAME@@", "ApplicationIcon": icon,
                                      "ApplicationDescription": "@@NAME@@: search, browse and keep, on this computer"})
        put(base + r"\Capabilities\URLAssociations", {"http": "@@NAME@@URL", "https": "@@NAME@@URL"})
        # build 173: the pages saved on this computer (HTML, XHTML, SVG) may open with Clavis too, where she chooses it for them
        put(base + r"\Capabilities\FileAssociations", {".html": "@@NAME@@HTM", ".htm": "@@NAME@@HTM", ".xhtml": "@@NAME@@HTM", ".shtml": "@@NAME@@HTM", ".svg": "@@NAME@@HTM"})
        put(r"Software\Classes\@@NAME@@HTM", {"": "@@NAME@@ page", "FriendlyTypeName": "@@NAME@@ page"})
        put(r"Software\Classes\@@NAME@@HTM\DefaultIcon", {"": icon})
        put(r"Software\Classes\@@NAME@@HTM\shell\open\command", {"": '"%s" "%%1"' % exe})
        put(base + r"\Capabilities\StartMenu", {"StartMenuInternet": "@@NAME@@"})
        put(r"Software\RegisteredApplications", {"@@NAME@@": base + r"\Capabilities"})
        put(r"Software\Classes\@@NAME@@URL", {"": "@@NAME@@ link", "URL Protocol": "", "FriendlyTypeName": "@@NAME@@ link"})
        put(r"Software\Classes\@@NAME@@URL\DefaultIcon", {"": icon})
        put(r"Software\Classes\@@NAME@@URL\shell\open\command", {"": '"%s" "%%1"' % exe})
        try:
            import ctypes
            ctypes.windll.shell32.SHChangeNotify(0x08000000, 0, None, None)   # SHCNE_ASSOCCHANGED: Windows reads the lists again
        except Exception:
            pass
        return True
    except Exception:
        log_problem("browser: could not be registered with Windows", sys.exc_info())
        return False


def default_browser(make=False):
    """whether Clavis opens this computer's links; with make, the computer is asked (the Mac asks her to confirm; Windows opens its own
    Default apps page on Clavis, where she chooses)"""
    try:
        if sys.platform == "darwin":
            from AppKit import NSWorkspace
            from Foundation import NSURL, NSBundle
            ws = NSWorkspace.sharedWorkspace()
            mine = NSBundle.mainBundle().bundleURL()
            bid = str(NSBundle.mainBundle().bundleIdentifier() or "")
            if not bid or not str(mine.path()).endswith(".app"):
                return {"ok": False, "why": "not the app"}
            cur = ws.URLForApplicationToOpenURL_(NSURL.URLWithString_("https://www.example.com/"))
            is_ = bool(cur is not None and str(cur.path()) == str(mine.path()))
            if make and not is_:
                from PyObjCTools import AppHelper

                def ask():
                    try:
                        if hasattr(ws, "setDefaultApplicationAtURL_toOpenURLsWithScheme_completionHandler_"):
                            def then(err):
                                log_problem("browser: the Mac answered for https (%s)" % (err,))

                            def first(err):
                                log_problem("browser: the Mac answered for http (%s)" % (err,))
                                if err is None:
                                    ws.setDefaultApplicationAtURL_toOpenURLsWithScheme_completionHandler_(mine, "https", then)
                            ws.setDefaultApplicationAtURL_toOpenURLsWithScheme_completionHandler_(mine, "http", first)
                        else:
                            import ctypes
                            cf = ctypes.cdll.LoadLibrary("/System/Library/Frameworks/CoreFoundation.framework/CoreFoundation")
                            cs = ctypes.cdll.LoadLibrary("/System/Library/Frameworks/CoreServices.framework/CoreServices")
                            cf.CFStringCreateWithCString.restype = ctypes.c_void_p
                            cf.CFStringCreateWithCString.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_uint32]
                            cs.LSSetDefaultHandlerForURLScheme.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
                            b = cf.CFStringCreateWithCString(None, bid.encode("utf-8"), 0x08000100)
                            for sch in (b"http", b"https"):
                                cs.LSSetDefaultHandlerForURLScheme(cf.CFStringCreateWithCString(None, sch, 0x08000100), b)
                    except Exception:
                        log_problem("browser: the Mac could not be asked", sys.exc_info())
                AppHelper.callAfter(ask)
            return {"ok": True, "platform": "mac", "is": is_, "asked": bool(make and not is_)}
        if sys.platform.startswith("win"):
            import winreg
            prog = ""
            try:
                k = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice")
                prog = str(winreg.QueryValueEx(k, "ProgId")[0] or "")
                winreg.CloseKey(k)
            except OSError:
                pass
            is_ = prog == "@@NAME@@URL"
            if make and not is_:
                register_windows_browser()
                try:
                    os.startfile("ms-settings:defaultapps?registeredAppUser=@@NAME@@")   # noqa: Windows's own Default apps, on Clavis
                except Exception:
                    os.startfile("ms-settings:defaultapps")
            return {"ok": True, "platform": "windows", "is": is_, "asked": bool(make and not is_)}
    except Exception:
        log_problem("browser: the computer could not be asked", sys.exc_info())
        return {"ok": False, "why": "error"}
    return {"ok": False, "why": "platform"}


def traceback_text():
    import traceback
    return traceback.format_exc()[-1500:]


class Api:
    """What the page may ask of the app (window.pywebview.api)."""

    def __init__(self):
        # build 142: the window is kept under a name with an underscore. pywebview builds the page's window.pywebview.api by walking
        # every public attribute of this object, and a public `window` led it into the window itself, whose properties wait on the
        # page: Windows's start then stalled in webview/util.py get_functions now and then (builds 138 and 141 in GitHub's builds).
        # pywebview leaves names that begin with an underscore alone.
        self._window = None
        self._host = None  # build 147: this window's tabs (TabHost), made when the page first asks

    def _tabs(self):
        if self._host is None:
            self._host = TabHost(self._window, 1)
        return self._host

    # build 147: the page's tabs (src/tabs.js); each opens a page in a web view of its own inside this window
    def tabs_hello(self):
        out = self._tabs().hello()
        if self is _LINKS["api"]:   # build 164: the links handed to Clavis open once the page's tabs are ready
            try:
                if isinstance(out, dict):
                    out["waiting"] = len(_LINKS["q"])   # build 173: something to open: the page goes straight to it
            except Exception:
                pass
            _LINKS["said_hello"] = True
            _threading.Timer(0.35, flush_links).start()
        return out

    def links_waiting(self):
        """build 173: how many links or files the computer handed Clavis wait to be opened: the page, starting, passes the door by when
        there are any and goes straight to the browser. Her words (3 December 2026): "I want for Clavis to open straight to its web browser
        when I click to open something there instead of opening up to the introduction door"."""
        return len(_LINKS["q"]) if self is _LINKS["api"] else 0

    def default_browser(self, make=False):
        """build 164: whether Clavis opens this computer's links, and, with make, the computer asked to make it so. Build 166: while the
        app checks itself on GitHub's computers (@@NAME_UPPER@@_TEST_TABS) the first-run question is never asked: a sheet over the page
        takes its presses (build 165's tab check failed so, on the Mac and the PC)"""
        if os.environ.get("@@NAME_UPPER@@_TEST_TABS") and not make:
            return {"ok": True, "is": False, "testing": True}
        return default_browser(bool(make))

    def tabs_open(self, url, active=True, private=False):
        return self._tabs().open(str(url or ""), bool(active), True if private else None)

    def tabs_close(self, tid, next_active=0):
        return self._tabs().close(int(tid or 0), int(next_active or 0))

    def tabs_show(self, tid):
        return self._tabs().show(int(tid or 0))

    def tabs_go(self, tid, what):
        return self._tabs().go(int(tid or 0), str(what or ""))

    def tabs_load(self, tid, url):
        return self._tabs().load(int(tid or 0), str(url or ""))

    def tabs_layout(self, rect):
        return self._tabs().layout(rect if isinstance(rect, dict) else {})

    def tabs_lower(self, on):
        return self._tabs().lower(bool(on))

    def tabs_window(self, url="", private=False):
        return new_window(str(url or ""), self._window, bool(private))

    # build 148: night on the pages, the sites' data cleared, find, print, zoom, and Clavis over the page (the Mac)
    def tabs_theme(self, o):
        return self._tabs().set_theme(o if isinstance(o, dict) else {})

    def tabs_clear(self, o):
        return self._tabs().clear(o if isinstance(o, dict) else {})

    def tabs_find(self, tid, text="", back=False):
        return self._tabs().find(tid, text, back)

    def tabs_print(self, tid):
        return self._tabs().print_page(tid)

    def tabs_zoom(self, tid, how):
        return self._tabs().zoom_page(tid, str(how or ""))

    def tabs_solid(self, o):
        return self._tabs().set_solid(o if isinstance(o, dict) else {})

    def tabs_downloads_folder(self):
        """build 148: the Downloads key's "Show the Downloads folder" (the folder itself, opened by the computer)."""
        folder = os.path.join(os.path.expanduser("~"), "Downloads")
        try:
            if sys.platform == "darwin":
                import subprocess
                subprocess.Popen(["/usr/bin/open", folder])
            elif sys.platform == "win32":
                os.startfile(folder)  # noqa: the computer's own file window
            else:
                return False
            return True
        except Exception:
            log_problem("the Downloads folder could not be shown")
            return False

    def save_file(self, name, mime, data_b64):
        return save_bytes(self._window, name, mime, data_b64)

    def open_url(self, url):
        return open_url(url)

    def iter_here(self):
        """build 224: whether Iter, the VPN app, is on this computer (iter_here, above)."""
        return iter_here()

    def iter_open(self, country):
        """build 224: Travel's key opens Iter at a country (iter_open, above)."""
        return iter_open(country)

    def browse(self, url, lang="en"):
        """build 139: a page opens in Clavis's own browser window (browse, above)."""
        return browse(url, lang)

    def read_clipboard(self):
        """The right-press menu's Paste reads the computer's clipboard through the app."""
        return read_clipboard()

    def write_clipboard(self, text):
        """The right-press menu's Copy and Cut put words on the computer's clipboard through the app."""
        return write_clipboard(text)

    def app_info(self):
        return {"app": "@@NAME@@", "build": "@@PASS@@", "shell": "desktop", "platform": sys.platform}

    def web_get(self, url, headers=None):
        """build 146: Brave Search and her SearXNG, asked for the page (web_get, above); nothing else."""
        return web_get(url, headers if isinstance(headers, dict) else {})

    def system_dark(self):
        """Whether the computer is set to dark, for Display's Auto (build 112: her words, "The app still does not read match my
        device when it is set to Auto"). The page asks on opening, when the window comes back and once a minute; the web view
        alone did not always say. None when the computer gives no answer, and the page then keeps the web view's own word."""
        return system_dark()


def skip_server_name_lookup():
    """Start the page server without asking the network who this computer is (on macOS Sequoia that lookup asks to
    find devices on local networks, and the window stays blank while it waits: Carpe Diem build 1042)."""
    try:
        import http.server
        import socketserver

        def server_bind(self):
            socketserver.TCPServer.server_bind(self)
            host, port = self.server_address[:2]
            self.server_name = host
            self.server_port = port

        http.server.HTTPServer.server_bind = server_bind
    except Exception:
        log_problem("could not skip the page server's name lookup")


def let_go_of_idle_connections():
    """Build 107. The page server answers each connection on a thread of its own, and those threads were not
    background threads. The web view opens connections ahead of need and may leave one open, sending nothing; the
    thread serving it then waits for ever. When the window closed, Python waited for that thread before ending, so the
    app stayed in the Dock, answered nothing, showed the spinning wheel and had to be forced to quit (her words,
    22 November 2026: "it just shows the little rainbow spinning wheel and does not ever close until I force quit").
    Now no page-server thread can hold the app open, and a connection left idle is let go after 30 seconds."""
    try:
        import socketserver
        socketserver.ThreadingMixIn.daemon_threads = True
        socketserver.ThreadingMixIn.block_on_close = False
        from wsgiref.simple_server import WSGIRequestHandler
        WSGIRequestHandler.timeout = 30
    except Exception:
        log_problem("could not let the page server's idle connections go")


def end_now(code=0):
    """Build 107. The window is closed, so the app ends now, whatever is still waiting: on a Mac, a question the page
    asked the app just before it closed waits for an answer on a main loop that has already stopped, and would wait
    for ever. A short pause comes first, so the web view's own processes finish writing your library and settings."""
    import time
    try:
        sys.stdout.flush()
        sys.stderr.flush()
    except Exception:
        pass
    time.sleep(1.0)
    try:
        release_the_address()   # build 186
    except Exception:
        pass
    os._exit(code)


def close_for_test(window, after):
    """For the build's own test on GitHub's machines only (the variable @@NAME_UPPER@@_TEST_CLOSE, never set on your
    computers): after a while, leave a connection waiting on the page server as the web view does, then close the
    window as its red button does, so the build can see that the app ends."""
    import socket
    import threading
    import time

    done = []

    def go():
        time.sleep(after)
        try:
            close_for_test.held = socket.create_connection(("127.0.0.1", APP_PORT), timeout=5)  # kept open, sending nothing
        except Exception:
            log_problem("test close: no connection to the page server")
        size = os.environ.get("@@NAME_UPPER@@_TEST_RESIZE") or ""
        if "x" in size:  # build 109's test: the window is resized as a person would drag it, before it is closed
            try:
                w, h = [int(n) for n in size.split("x", 1)]
                log_problem("test close: resizing the window to %dx%d" % (w, h))
                window.resize(w, h)
                log_problem("test close: window resized to %dx%d" % (w, h))
                time.sleep(2.0)
            except Exception:
                log_problem("test close: the window would not resize", sys.exc_info())
        time.sleep(1.0)
        try:  # build 137's test: the page at the app's address must be this copy's own
            log_problem("test close: the page at the address names build %s" % (build_served_at(APP_PORT)[1] or "none"))
        except Exception:
            log_problem("test close: the page at the address could not be read", sys.exc_info())
        log_problem("test close: closing the window")
        try:
            import faulthandler
            faulthandler.cancel_dump_traceback_later()
        except Exception:
            pass
        try:
            window.destroy()
        except Exception:
            log_problem("test close: the window would not close", sys.exc_info())
        done.append(True)

    # build 126: the watchdog is faulthandler's own C thread, which writes where every thread waits even when one of them holds Python's
    # lock and no Python thread can run (builds 116, 122 and 123 stalled so on GitHub's Windows machine, and a Python watchdog said nothing)
    try:
        import faulthandler
        close_for_test.fh = open(crash_log_path(), "a", encoding="utf-8")
        close_for_test.fh.write("\n=== test close: a watchdog is set for %d seconds after opening ===\n" % int(after + 25))
        close_for_test.fh.flush()
        faulthandler.dump_traceback_later(after + 25, repeat=False, file=close_for_test.fh, exit=False)
    except Exception:
        log_problem("test close: no watchdog", sys.exc_info())
    threading.Thread(target=go, daemon=True).start()


# ---------------------------------------------------------------------------------------------------------------
# build 112: Windows, as Ingenium and the Forge open there (Ingenium 6.4, app_win_64.py). Her words (26 November 2026):
# "Clavis keeps on crashing when I try to open it and use it on my HP laptops". Three causes, each met as Ingenium meets it:
#  - a second copy opened while the first is still starting fights it for the same Edge WebView2 storage and address, and
#    one of them falls over: only one copy opens; a second press brings the first one's window forward;
#  - some graphics chips (AMD Radeon, common on HP laptops) and some drivers stop Edge WebView2 drawing: after a run that
#    did not finish, and from the first start on AMD Radeon, the window is drawn without the chip's help ("safe graphics"),
#    remembered for that PC;
#  - the app's own address (127.0.0.1 port @@PORT@@) still held by a copy that is closing: said plainly, never a crash.
# ---------------------------------------------------------------------------------------------------------------
import re
import time

SINGLE_INSTANCE_NAME = "Local\\@@DATA@@.windows.single"
SAFE_GRAPHICS_ARGS = "--disable-gpu-compositing --disable-features=CalculateNativeWinOcclusion"
_single_instance = []


def _bring_window_forward(wait_s=30.0):
    """Find the open copy's window by its title (only pywebview's own window class, or one of its message boxes, counts)
    and bring it forward; the first copy may still be making its window, so this looks again for up to wait_s seconds."""
    import ctypes
    from ctypes import wintypes
    user32 = ctypes.WinDLL("user32", use_last_error=True)
    user32.FindWindowExW.argtypes = (wintypes.HWND, wintypes.HWND, wintypes.LPCWSTR, wintypes.LPCWSTR)
    user32.FindWindowExW.restype = wintypes.HWND
    user32.GetClassNameW.argtypes = (wintypes.HWND, wintypes.LPWSTR, ctypes.c_int)
    user32.GetClassNameW.restype = ctypes.c_int
    user32.IsIconic.argtypes = (wintypes.HWND,)
    user32.IsIconic.restype = wintypes.BOOL
    user32.ShowWindow.argtypes = (wintypes.HWND, ctypes.c_int)
    user32.ShowWindow.restype = wintypes.BOOL
    user32.SetForegroundWindow.argtypes = (wintypes.HWND,)
    user32.SetForegroundWindow.restype = wintypes.BOOL

    def find():
        after = None
        for _ in range(64):
            hwnd = user32.FindWindowExW(None, after, None, WINDOW_TITLE)
            if not hwnd:
                return None
            name = ctypes.create_unicode_buffer(256)
            user32.GetClassNameW(hwnd, name, 256)
            if name.value.startswith("WindowsForms") or name.value == "#32770":
                return hwnd
            after = hwnd
        return None

    end = time.monotonic() + wait_s
    hwnd = find()
    while not hwnd and time.monotonic() < end:
        time.sleep(0.25)
        hwnd = find()
    if not hwnd:
        return False
    user32.ShowWindow(hwnd, 9 if user32.IsIconic(hwnd) else 5)
    user32.SetForegroundWindow(hwnd)
    return True


def another_copy_is_open():
    """True when @@NAME@@ is already open in this sign-in on Windows: its window is brought forward and this copy ends at once.
    A named mutex; the first copy keeps its handle for its whole life and Windows lets go of it when that copy ends, so a crash
    never leaves the name behind. Anything that goes wrong here opens the app as usual."""
    if not sys.platform.startswith("win"):
        return False
    try:
        import ctypes
        from ctypes import wintypes
        kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel32.CreateMutexW.argtypes = (ctypes.c_void_p, wintypes.BOOL, wintypes.LPCWSTR)
        kernel32.CreateMutexW.restype = wintypes.HANDLE
        handle = kernel32.CreateMutexW(None, False, SINGLE_INSTANCE_NAME)
        err = ctypes.get_last_error()
        if not handle:
            log_problem("single copy: no guard on this PC (error %d); opening as usual" % err)
            return False
        if err != 183:   # ERROR_ALREADY_EXISTS
            _single_instance.append(handle)
            return False
        try:
            kernel32.CloseHandle.argtypes = (wintypes.HANDLE,)
            kernel32.CloseHandle(handle)
        except Exception:
            pass
    except Exception as exc:
        log_problem("single copy: no guard on this PC (%s); opening as usual" % (exc,))
        return False
    try:
        if _bring_window_forward():
            log_problem("start: already open; brought its window forward")
        else:
            log_problem("start: already open, but its window has not appeared yet")
            tell_user(say("opening"))
    except Exception as exc:
        log_problem("start: already open; its window could not be brought forward (%s)" % (exc,))
    return True


def _beside_store(name):
    d = storage_dir()
    d = os.path.dirname(d.rstrip("\\/")) if d else os.path.expanduser("~")
    return os.path.join(d, name)


def begin_session():
    """How many earlier runs ended without closing their window (a crash, a forced end); this run is counted until it closes."""
    path = _beside_store("@@FILE@@_session.flag")
    prior = 0
    try:
        if os.path.isfile(path):
            with open(path, encoding="utf-8") as fh:
                prior = int((fh.read().strip() or "1"))
    except Exception:
        prior = 1
    try:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(str(prior + 1))
    except Exception:
        pass
    return prior


def end_session():
    """A run whose window was closed takes its mark away, so only bad endings are counted."""
    try:
        path = _beside_store("@@FILE@@_session.flag")
        if os.path.isfile(path):
            os.remove(path)
    except Exception:
        pass


def _graphics_chips():
    """The names of this PC's graphics chips, as Windows lists them, or [] when they cannot be read."""
    names = []
    try:
        import winreg
        base = r"SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}"
        with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, base) as root:
            for i in range(32):
                try:
                    sub = winreg.EnumKey(root, i)
                except OSError:
                    break
                if not sub.isdigit():
                    continue
                try:
                    with winreg.OpenKey(root, sub) as k:
                        names.append(str(winreg.QueryValueEx(k, "DriverDesc")[0]))
                except OSError:
                    continue
    except Exception:
        pass
    return names


def prepare_windows_graphics(prior_bad):
    """Choose the arguments Edge WebView2 starts with (Windows only); True when safe graphics are used. Full graphics on a PC
    that has never had a run end badly; safe graphics from the first start that finds an unfinished run, remembered for that
    PC; on AMD Radeon graphics, safe from the first start. Must run before the window is made."""
    if not sys.platform.startswith("win"):
        return False
    existing = os.environ.get("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "").strip()
    path = _beside_store("@@FILE@@_safe_graphics.txt")
    remembered = os.path.isfile(path)
    chips = _graphics_chips()
    amd = [c for c in chips if re.search(r"radeon|\bamd\b|\bati\b", c, re.I)]
    if not remembered and prior_bad < 1 and not amd:
        log_problem("graphics: full (%s)" % (", ".join(chips) or "chip not named"))
        return False
    if remembered:
        why = "safe graphics are on for this PC, after a run that did not finish (delete %s to try full graphics again)" % path
    else:
        why = (("AMD Radeon graphics (%s): safe graphics from the first start" % ", ".join(amd)) if amd and prior_bad < 1
               else "safe graphics switched on by themselves, because the last run did not finish")
        try:
            with open(path, "w", encoding="utf-8") as fh:
                fh.write("Safe graphics are on for @@NAME@@ on this PC since %s: %s.\n"
                         "With safe graphics the window is drawn without the graphics chip's help, a little less smooth and safe.\n"
                         "To try full graphics again: close @@NAME@@, delete this file, and open @@NAME@@.\n" % (time.strftime("%d %B %Y at %H:%M"), why))
        except Exception as exc:
            log_problem("graphics: safe graphics could not be remembered on this PC (%s)" % (exc,))
    if "--disable-gpu-compositing" not in existing:
        os.environ["WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"] = (existing + " " + SAFE_GRAPHICS_ARGS).strip()
    log_problem("graphics: " + why)
    return True


def port_is_free(port):
    """Whether no live copy answers at the app's own address. A copy that has just ended can leave its address settling for a
    moment, which a new page server takes without trouble; only a server that still answers counts as holding it."""
    import socket
    try:
        socket.create_connection(("127.0.0.1", port), timeout=0.4).close()
        return False
    except OSError:
        return True


def testing():
    """The build's own tests on GitHub's machines set these, and make copies that hang on purpose: the guards stand aside for them."""
    return any(os.environ.get(k) for k in ("@@NAME_UPPER@@_TEST_CLOSE", "@@NAME_UPPER@@_TEST_UNFIXED", "@@NAME_UPPER@@_TEST_RESIZE",
                                           "@@NAME_UPPER@@_TEST_TABS", "@@NAME_UPPER@@_TEST_KEEPER",
                                           "@@NAME_UPPER@@_TEST_KEEPER_PLANT"))


# ---------------------------------------------------------------------------------------------------------------
# build 137: an older @@NAME@@ still holding the app's own address. Her words (28 November 2026): "I keep on downloading Clavis
# version 111 but it still shows Build 108 in the About panel and the old logo keeps on showing up on the app no matter what.
# I deleted the old version of Clavis and deleted the recent history but it still showing the old app ... please make the fix
# and sort this out once and for all".
# The cause, read in pywebview 6.2.1 (webview/http.py, BottleServer.start_server): the page server starts in a thread of its
# own, and the window is pointed at 127.0.0.1:@@PORT@@ whatever happens to that server. An older copy that is still running
# (its program left running after its window closed, or a copy from before an update; deleting an app does not end a program
# that is running) keeps that address. The new copy's server cannot take it and stops without a word, and the new window shows
# what the old copy serves: its old page, its old build number and its old logo. Deleting the app or the history cannot change
# that; only ending the old program does. The address itself stays fixed on purpose: the library belongs to it.
# Now, before its window opens, a copy asks whatever answers at its address which build it serves (the page's own
# <meta name="version">):
#  - its own build: that is this app, already open, so its window is brought forward and this copy ends;
#  - another build, or a page that is not @@NAME@@'s: the program holding the address is found (lsof on a Mac, netstat on
#    Windows). When it is a copy of @@NAME@@ it is asked to end, then made to, and this copy opens once the address is free.
#    A program that is not @@NAME@@ is never ended: the app says which program holds its address and opens no window that
#    would show that program's page.
# Once its window is open, the copy checks that its own page answers at the address, and says so plainly when it does not.
# ---------------------------------------------------------------------------------------------------------------
_VERSION_RE = re.compile(r'<meta\s+name="version"\s+content="([^"]*)"', re.I)
_NO_WINDOW = 0x08000000   # CREATE_NO_WINDOW: the system tools run on Windows without a console flashing up


def stale_test():
    """The build's own test of this guard on GitHub's machines (never set on your computers): the guard runs although the test
    variables are set, and says what it does in the log instead of in a dialog."""
    return os.environ.get("@@NAME_UPPER@@_TEST_STALE") == "1"


def own_build(app_html):
    """The build this copy's own page names (its <meta name="version">), read from the start of the page."""
    try:
        with open(app_html, "rb") as fh:
            m = _VERSION_RE.search(fh.read(16384).decode("utf-8", "replace"))
        return m.group(1).strip() if m else ""
    except Exception:
        return ""


def build_served_at(port, timeout=2.0):
    """What answers at the app's address: (False, "") when nothing does; (True, build) when a page answers that names its build;
    (True, "") when something answers that names none (another program, or a copy too old to name one)."""
    import http.client
    import socket
    try:
        socket.create_connection(("127.0.0.1", port), timeout=0.6).close()
    except OSError:
        return False, ""
    try:
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=timeout)
        conn.request("GET", "/@@FILE@@.html", headers={"Range": "bytes=0-16383", "Cache-Control": "no-cache"})
        resp = conn.getresponse()
        head = resp.read(16384).decode("utf-8", "replace")
        conn.close()
    except Exception:
        return True, ""
    m = _VERSION_RE.search(head)
    return True, (m.group(1).strip() if m else "")


def _run(args, timeout=10):
    """A system tool's output as text (never raising)."""
    try:
        kw = {"creationflags": _NO_WINDOW} if sys.platform.startswith("win") else {}
        out = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=timeout, **kw).stdout
        return out.decode("utf-8", "replace") if out else ""
    except Exception:
        return ""


def holders_of(port):
    """The programs listening at the app's address, as the system shows them: [(process id, program name)], never this one."""
    me, found, pids = os.getpid(), [], set()
    if sys.platform.startswith("win"):
        # netstat names the state in the PC's own language, so a listening socket is told by its address alone (no remote end)
        for line in _run(["netstat", "-ano", "-p", "TCP"]).splitlines():
            parts = line.split()
            if (len(parts) >= 5 and parts[0].upper() == "TCP" and parts[1].endswith(":%d" % port)
                    and parts[2] in ("0.0.0.0:0", "[::]:0", "*:*") and parts[-1].isdigit()):
                pids.add(int(parts[-1]))
        for pid in sorted(pids - {me, 0}):
            row = _run(["tasklist", "/FI", "PID eq %d" % pid, "/FO", "CSV", "/NH"]).strip()
            found.append((pid, row.split('","')[0].strip('"') if row.startswith('"') else ""))
    else:
        lsof = "/usr/sbin/lsof" if os.path.exists("/usr/sbin/lsof") else "lsof"
        for word in _run([lsof, "-nP", "-iTCP:%d" % port, "-sTCP:LISTEN", "-t"]).split():
            if word.isdigit():
                pids.add(int(word))
        for pid in sorted(pids - {me}):
            found.append((pid, _run(["/bin/ps", "-o", "comm=", "-p", str(pid)], timeout=5).strip()))
    return found


def is_this_app(name):
    """Whether a program's name is one of this app's own (Clavis on a Mac, Clavis.exe on Windows), whatever its folder."""
    base = os.path.basename((name or "").replace("\\", "/")).lower()
    return base in ("@@FILE@@", "@@FILE@@.exe") or base.startswith("@@FILE@@ ")


def _alive(pid):
    if sys.platform.startswith("win"):
        try:
            import ctypes
            from ctypes import wintypes
            k = ctypes.WinDLL("kernel32", use_last_error=True)
            k.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
            k.OpenProcess.restype = wintypes.HANDLE
            k.GetExitCodeProcess.argtypes = (wintypes.HANDLE, ctypes.POINTER(wintypes.DWORD))
            k.GetExitCodeProcess.restype = wintypes.BOOL
            k.CloseHandle.argtypes = (wintypes.HANDLE,)
            h = k.OpenProcess(0x1000, False, pid)   # PROCESS_QUERY_LIMITED_INFORMATION
            if not h:
                return False
            code = wintypes.DWORD(0)
            ok = k.GetExitCodeProcess(h, ctypes.byref(code))
            k.CloseHandle(h)
            return bool(ok) and code.value == 259   # STILL_ACTIVE
        except Exception:
            return True
    try:
        os.kill(pid, 0)   # (on a Mac this only asks; on Windows os.kill would end the program, so it is never used there)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    except Exception:
        return False


def end_program(pid):
    """Ask a program to end, wait a moment, then make it end; True once it has gone, or has let go of the app's address (a
    program that has ended can stay listed for a moment until the system collects it)."""
    def gone(seconds):
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            if not _alive(pid) or port_is_free(APP_PORT):
                return True
            time.sleep(0.2)
        return not _alive(pid) or port_is_free(APP_PORT)
    try:
        if sys.platform.startswith("win"):
            _run(["taskkill", "/PID", str(pid), "/T"])
            if gone(4):
                return True
            _run(["taskkill", "/PID", str(pid), "/T", "/F"])
        else:
            import signal
            os.kill(pid, signal.SIGTERM)
            if gone(4):
                return True
            os.kill(pid, signal.SIGKILL)
    except Exception as exc:
        log_problem("address: program %d would not end (%s)" % (pid, exc))
    return gone(4)


def bring_open_copy_forward(pid):
    """This same build is already open: bring its window forward. False when no window of it could be found."""
    try:
        if sys.platform.startswith("win"):
            return _bring_window_forward(wait_s=6.0)
        if sys.platform == "darwin":
            from AppKit import NSRunningApplication
            app = NSRunningApplication.runningApplicationWithProcessIdentifier_(pid)
            if app is None:
                return False
            return bool(app.activateWithOptions_(1 << 1))   # NSApplicationActivateIgnoringOtherApps
    except Exception as exc:
        log_problem("address: the open copy could not be brought forward (%s)" % (exc,))
    return False


def settle_the_address(app_html):
    """Before the window opens: make sure what answers at the app's address will be this copy's own page.
    Returns "open" when this same build is already open (its window brought forward: this copy ends), "stop" when another
    program holds the address and was not ended (said plainly: this copy ends), or "go"."""
    mine = own_build(app_html)
    held, theirs = build_served_at(APP_PORT)
    if not held:
        return "go"
    quiet = stale_test()
    holders = holders_of(APP_PORT)
    log_problem("address: 127.0.0.1:%d answers with %s (this copy is build %s); held by %s" % (
        APP_PORT, ("build " + theirs) if theirs else "a page that names no build", mine or "unknown",
        ", ".join("%s (%d)" % (n or "a program", p) for p, n in holders) or "a program the system did not name"))
    ours = [(p, n) for p, n in holders if is_this_app(n)]
    if theirs and mine and theirs == mine and ours and len(ours) == len(holders):
        if bring_open_copy_forward(ours[0][0]):
            log_problem("start: this build is already open; brought its window forward")
            return "open"
        log_problem("address: this build answers but shows no window; ending it so this copy can open")
    others = [(p, n) for p, n in holders if not is_this_app(n)]
    if others or not holders:
        who = ", ".join(say("process") % (n or say("a program"), p) for p, n in others) or say("unnamed")
        log_problem("address: held by %s, which is not @@NAME@@; nothing was ended" % who)
        if not quiet:
            tell_user(say("held") % (APP_PORT, who))
        return "stop"
    for pid, name in ours:
        log_problem("address: an older @@NAME@@ (%s, build %s, process %d) still held it; ending it" % (name, theirs or "unknown", pid))
        if not end_program(pid):
            log_problem("address: the older @@NAME@@ (process %d) would not end" % pid)
            if not quiet:
                tell_user(say("older"))
            return "stop"
    for _ in range(40):
        if port_is_free(APP_PORT):
            log_problem("address: free again; opening build %s" % (mine or "unknown"))
            return "go"
        time.sleep(0.25)
    log_problem("address: still answering after the older copy ended")
    return "go"


def check_own_page_later(mine, wait_s=25.0):
    """Once the window has opened: the page at the app's address must be this copy's own. Said plainly when it is not."""
    import threading

    def go():
        end = time.monotonic() + wait_s
        theirs = ""
        while time.monotonic() < end:
            held, theirs = build_served_at(APP_PORT)
            if held and theirs:
                break
            time.sleep(0.5)
        if theirs == mine:
            log_problem("start: the page at the address is this copy's own (build %s)" % mine)
            return
        log_problem("start: the page at the address is %s, not this copy's build %s" % (("build " + theirs) if theirs else "not @@NAME@@'s", mine))
        if not (testing() or stale_test()):
            tell_user(say("not own") % ((say("a build") % theirs) if theirs else say("another page"), mine))

    if mine:
        threading.Thread(target=go, daemon=True).start()


# ---------------------------------------------------------------------------------------------------------------
# build 186: the security review. Her words (29 November 2026): "I want Clavis, Ingenium, Phaistos, Carpe Diem, Inkwell and all
# of my other apps to be unhackable and be virtually bulletproof or as close as I can possibly get as far as its protection,
# safety and security systems and protections are concerned". Three weaknesses of the desktop app, read in pywebview 6.2.1
# (webview/http.py, webview/util.py, webview/platforms/cocoa.py and edgechromium.py):
#  1. The window was pointed at 127.0.0.1:@@PORT@@ whatever answered there. pywebview's page server starts in a thread of its
#     own and stops without a word when another program holds the address. Build 137 asks first, but it stood aside in the
#     build's own tests, when its check failed, and after waiting 8 seconds ("opening anyway"). Now the app takes its address
#     itself, before its window exists, and serves its own page there. When it cannot, no window opens.
#  2. pywebview answers a call from the page by following its name through any attribute. A name such as
#     "_window.evaluate_js" reached past the app's calls into the window itself, and "__init__.__globals__.update" into the
#     app's own settings. Now only the app's own calls, by their exact names, are answered.
#  3. Any page shown in the window could call the app, and on a Mac any frame inside the page could too (the map's frame, a
#     page made in Studio). Now a call is answered only when it comes from the app's own page at the app's own address, from
#     the page itself and never from a frame inside it. A window that leaves the app's page is brought back to it.
# ---------------------------------------------------------------------------------------------------------------
APP_PATH = "/@@FILE@@.html"
APP_URL = "http://127.0.0.1:%d%s" % (APP_PORT, APP_PATH)
IDLE_S = 30   # a connection the web view leaves open, sending nothing, is let go after this many seconds (build 107)
_OWN = {"server": None, "page": b"", "mode": "", "open": set(), "reset": set(), "ending": False}
_OWN_LOCK = _threading.Lock()
_MODE_WORDS = {
    "exclusive": "held alone: Windows lets no other program share it",
    "plain": "held without Windows's exclusive hold, because the address was still settling after an earlier copy",
    "own": "held alone: no other program can take the same address while the app is open",
}


def _reset(sock):
    """A connection ended at once (an abortive close). Nothing of it lingers on this computer's side of the address, so the next
    opening can take the address straight away (Windows otherwise keeps a closed connection's address for minutes)."""
    import socket
    import struct
    try:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("HH" if sys.platform.startswith("win") else "ii", 1, 0))
    except Exception:
        pass
    try:
        sock.close()
    except Exception:
        pass


def _page_server(mode, unfixed):
    """The app's own page server at 127.0.0.1:@@PORT@@. It answers with the page itself and nothing else, and only to a request
    addressed to the app (a page elsewhere that renames itself 127.0.0.1 is refused)."""
    import http.server
    import socket
    import socketserver
    from urllib.parse import urlsplit

    hosts = ("127.0.0.1:%d" % APP_PORT, "localhost:%d" % APP_PORT)
    safe = (("Cache-Control", "no-cache, no-store, must-revalidate"), ("Pragma", "no-cache"), ("Expires", "0"),
            ("X-Content-Type-Options", "nosniff"), ("X-Frame-Options", "SAMEORIGIN"),
            ("Content-Security-Policy", "frame-ancestors 'self'"), ("Cross-Origin-Resource-Policy", "same-origin"))

    class Handler(http.server.BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"
        server_version = "@@NAME@@"
        sys_version = ""
        timeout = None if unfixed else IDLE_S

        def version_string(self):
            return self.server_version   # the app's name alone (no Python version)

        def log_message(self, fmt, *args):
            pass

        def log_error(self, fmt, *args):
            if str(fmt).startswith("Request timed out"):   # an idle connection let go: ended at once
                with _OWN_LOCK:
                    _OWN["reset"].add(self.request)

        def send_error(self, code, message=None, explain=None):
            """A request the app does not answer (another method, a malformed request): refused, and its connection ended at
            once, so a page elsewhere sending such requests leaves nothing lingering at the app's address."""
            http.server.BaseHTTPRequestHandler.send_error(self, code, message, explain)
            with _OWN_LOCK:
                _OWN["reset"].add(self.request)

        def _head(self, code, ctype, length, extra=()):
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(length))
            for k, v in tuple(extra) + safe:
                self.send_header(k, v)
            self.end_headers()

        def _plain(self, code, text):
            data = (text + "\n").encode("utf-8")
            self._head(code, "text/plain; charset=utf-8", len(data))
            if self.command != "HEAD":
                self.wfile.write(data)
            if self.close_connection:   # a refusal that ends its connection: ended at once
                with _OWN_LOCK:
                    _OWN["reset"].add(self.request)

        def _answer(self):
            if (self.headers.get("Host") or "").strip().lower() not in hosts:
                return self._plain(421, "This address answers only for @@NAME@@ itself.")
            if urlsplit(self.path).path not in ("/", APP_PATH):
                return self._plain(404, "Not found.")
            page = _OWN["page"]
            start, end, code, extra = 0, len(page), 200, (("Accept-Ranges", "bytes"),)
            m = re.match(r"^bytes=(\d+)-(\d*)$", (self.headers.get("Range") or "").strip())
            if m and page:   # build 137's question (which build answers here) reads only the start of the page
                a = int(m.group(1))
                b = min(int(m.group(2)) if m.group(2) else len(page) - 1, len(page) - 1)
                if a <= b:
                    start, end, code = a, b + 1, 206
                    extra += (("Content-Range", "bytes %d-%d/%d" % (a, b, len(page))),)
            self._head(code, "text/html; charset=utf-8", end - start, extra)
            if self.command != "HEAD":
                self.wfile.write(memoryview(page)[start:end])

        def do_GET(self):
            self._answer()

        def do_HEAD(self):
            self._answer()

    class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
        daemon_threads = not unfixed   # build 107: no page-server thread may keep the app open after its window closes
        block_on_close = False
        allow_reuse_address = mode == "own"   # macOS: SO_REUSEADDR alone, never SO_REUSEPORT, so no one can bind the same address
        allow_reuse_port = False
        request_queue_size = 64

        def server_bind(self):
            if mode == "exclusive":
                self.socket.setsockopt(socket.SOL_SOCKET, getattr(socket, "SO_EXCLUSIVEADDRUSE", -5), 1)
            socketserver.TCPServer.server_bind(self)
            host, port = self.server_address[:2]
            self.server_name, self.server_port = host, port   # no name lookup (Carpe Diem build 1042)

        def process_request(self, request, client_address):
            with _OWN_LOCK:
                ending = _OWN["ending"]
                if not ending:
                    _OWN["open"].add(request)
            if ending:
                _reset(request)
                return
            socketserver.ThreadingMixIn.process_request(self, request, client_address)

        def shutdown_request(self, request):
            with _OWN_LOCK:
                _OWN["open"].discard(request)
                now = _OWN["ending"] or request in _OWN["reset"]
                _OWN["reset"].discard(request)
            if now:
                _reset(request)
            else:
                socketserver.TCPServer.shutdown_request(self, request)

        def handle_error(self, request, client_address):
            kind = sys.exc_info()[0]
            if _OWN["ending"] or (kind is not None and issubclass(kind, (OSError, ValueError))):
                with _OWN_LOCK:   # the other end went away, or the app is ending: the connection is ended at once
                    _OWN["reset"].add(request)
                return
            log_problem("address: a request for the page could not be answered", sys.exc_info())

    return Server(("127.0.0.1", APP_PORT), Handler)


def own_the_address(app_html):
    """build 186: before its window exists, the app takes its own address and serves its own page there. True when it holds the
    address. False when it cannot (another program holds it): said plainly, and no window opens over another program's page."""
    try:
        with open(app_html, "rb") as fh:
            _OWN["page"] = fh.read()
    except Exception:
        log_problem("address: the page could not be read", sys.exc_info())
        return False
    unfixed = unfixed_for_test()
    last = None
    for mode in (("exclusive", "plain") if sys.platform.startswith("win") else ("own",)):
        end = time.monotonic() + (2.0 if mode == "plain" else 10.0)
        while True:
            try:
                server = _page_server(mode, unfixed)
            except OSError as exc:
                last = exc
            else:
                _OWN["server"], _OWN["mode"] = server, mode
                _threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.5}, daemon=True,
                                  name="@@FILE@@-page-server").start()
                log_problem("address: 127.0.0.1:%d is this copy's own (%s); the app serves its page itself" % (APP_PORT, _MODE_WORDS[mode]))
                return True
            if time.monotonic() >= end:
                break
            time.sleep(0.4)
        if not port_is_free(APP_PORT):
            break   # a program answers there: the address is never shared with it
    try:
        holders = holders_of(APP_PORT)
    except Exception:
        holders = []
    who = ", ".join(say("process") % (n or say("a program"), p) for p, n in holders) or say("unnamed")
    log_problem("address: 127.0.0.1:%d could not be taken (%s); held by %s; no window was opened" % (APP_PORT, last, who))
    if not (testing() or stale_test()):
        tell_user(say("held") % (APP_PORT, who))
    return False


def release_the_address():
    """build 186: at the end, every connection the web view left open on the app's address is ended at once, so nothing lingers
    there and the next opening takes the address straight away."""
    with _OWN_LOCK:
        _OWN["ending"] = True
        socks = list(_OWN["open"])
        _OWN["open"].clear()
    for s in socks:
        _reset(s)


_PYWEBVIEW_OWN = frozenset(("pywebviewMoveWindow", "pywebviewEventHandler", "pywebviewAsyncCallback", "pywebviewStateUpdate",
                            "pywebviewStateDelete"))
_BRIDGE = {"names": frozenset(), "refused": [], "said": 0, "guarded": None, "fallback": False, "checked": False}
_PLATFORM_MODULES = ("webview.platforms.cocoa", "webview.platforms.edgechromium", "webview.platforms.winforms",
                     "webview.platforms.gtk", "webview.platforms.qt", "webview.platforms.cef", "webview.platforms.mshtml",
                     "webview.platforms.android")


def is_app_address(url):
    """Whether an address is the app's own page: http, 127.0.0.1, the app's own port and its own page (with any query)."""
    try:
        from urllib.parse import urlsplit
        u = urlsplit(str(url or ""))
        return (u.scheme == "http" and u.hostname == "127.0.0.1" and u.port == APP_PORT and u.username is None
                and u.password is None and u.path in ("/", APP_PATH))
    except Exception:
        return False


def _site(url):
    """An address as the log keeps it: its scheme and host alone, never the rest (which can carry what was searched)."""
    try:
        from urllib.parse import urlsplit
        u = urlsplit(str(url or ""))
        if u.scheme in ("http", "https"):
            return "%s://%s" % (u.scheme, u.netloc.rsplit("@", 1)[-1])
        return (u.scheme + ":") if u.scheme else "an unnamed page"
    except Exception:
        return "an unnamed page"


def _window_address(window):
    """The address the window's web view shows, read at once, on the thread that draws the window (where the calls arrive)."""
    try:
        if sys.platform == "darwin":
            from webview.platforms.cocoa import BrowserView
            inst = BrowserView.instances.get(window.uid)
            u = inst.webview.URL() if inst is not None and inst.webview is not None else None
            return str(u.absoluteString()) if u is not None else ""
        if sys.platform.startswith("win"):
            from webview.platforms.winforms import BrowserView
            inst = BrowserView.instances.get(window.uid)
            page = getattr(getattr(inst, "browser", None), "webview", None)
            core = page.CoreWebView2 if page is not None else None
            return str(core.Source or "") if core is not None else ""
    except Exception:
        pass
    return ""


def _call_sender(window):
    """Who sent a call to the app, as the web view itself says. (True, address) for a page's own document, (False, address) for
    a frame inside a page, (None, address) when the web view did not say (the window's address is read instead)."""
    f = sys._getframe(2)
    for _ in range(6):
        if f is None:
            break
        name = f.f_code.co_name
        if name == "userContentController_didReceiveScriptMessage_":   # a Mac: WebKit names the frame that sent the call
            try:
                fi = f.f_locals["message"].frameInfo()
                req = fi.request()
                u = req.URL() if req is not None else None
                return bool(fi.isMainFrame()), (str(u.absoluteString()) if u is not None else "")
            except Exception:
                break
        if name == "on_script_notify":   # Windows: WebView2 names the document that sent it (a page's own document only)
            try:
                return True, str(f.f_locals["args"].Source or "")
            except Exception:
                break
        f = f.f_back
    return None, _window_address(window)


def _refused(name, url, why):
    with _OWN_LOCK:
        _BRIDGE["refused"].append((name[:80], why))
        del _BRIDGE["refused"][:-50]
        _BRIDGE["said"] += 1
        n = _BRIDGE["said"]
    if n <= 40 or n % 100 == 0:
        log_problem("bridge: refused %r from %s (%s)%s" % (name[:80], _site(url), why, (" [%d refused so far]" % n) if n > 40 else ""))


def guard_the_bridge():
    """build 186: the page's calls to the app are answered only when they are the app's own calls, by their exact names, sent by
    the app's own page at the app's own address (never a frame inside it, never another page shown in a window). A call refused
    is written in the log and gets no answer."""
    try:
        import webview.util as wu
    except Exception:
        log_problem("bridge: pywebview's dispatcher was not found; the bridge is not guarded", sys.exc_info())
        return False
    real = getattr(wu.js_bridge_call, "_real", None) or wu.js_bridge_call
    names = frozenset(n for n, v in vars(Api).items() if not n.startswith("_") and callable(v))
    _BRIDGE["names"] = names

    def guarded(window, func_name, param, value_id):
        name = func_name if isinstance(func_name, str) else ""
        top, url = _call_sender(window)
        if name not in names and name not in _PYWEBVIEW_OWN:
            why = "not one of the app's calls"
        elif top is False:
            why = "a frame inside the page"
        elif not is_app_address(url):
            why = "a page at another address"
        else:
            if top is None and not _BRIDGE["fallback"]:
                _BRIDGE["fallback"] = True
                log_problem("bridge: the web view did not name the sender of a call; the window's address was checked instead")
            return real(window, func_name, param, value_id)
        _refused(name, url, why)
        return None

    guarded._real = real
    wu.js_bridge_call = guarded
    patched = []
    for mod in _PLATFORM_MODULES:
        m = sys.modules.get(mod)
        if m is not None and getattr(m, "js_bridge_call", None) is not None:
            m.js_bridge_call = guarded
            patched.append(mod.rsplit(".", 1)[-1])
    _BRIDGE["guarded"] = guarded
    log_problem("bridge: guarded: %d calls of the app's own, by their names, from its own page at %s%s" % (
        len(names), APP_URL, (" (set in %s too)" % ", ".join(patched)) if patched else ""))
    return True


def bridge_in_place():
    """Once a page has loaded: the web view's own dispatcher is the guarded one (said in the log, and set again if not)."""
    g = _BRIDGE.get("guarded")
    if g is None:
        log_problem("bridge: NOT guarded")
        return False
    found = []
    for mod in _PLATFORM_MODULES:
        m = sys.modules.get(mod)
        if m is not None and getattr(m, "js_bridge_call", None) is not None:
            if m.js_bridge_call is not g:
                m.js_bridge_call = g
                found.append(mod.rsplit(".", 1)[-1] + " (set again)")
            else:
                found.append(mod.rsplit(".", 1)[-1])
    log_problem("bridge: in place in %s" % (", ".join(found) or "no web view the app knows"))
    return bool(found)


def watch_the_page(window, home):
    """build 186: a window of the app's own that leaves the app's page (a link or a file dropped on it, a page that sent it
    elsewhere) is brought back to the app's page at once. Whatever it showed meanwhile could never call the app."""
    def loaded():
        if not _BRIDGE["checked"]:
            _BRIDGE["checked"] = True
            bridge_in_place()
        if _KEEPER["waiting"]:   # build 187: the window's own blank first page, while any keeper at the app's address is cleared
            return
        try:
            url = window.get_current_url() or ""
        except Exception:
            return
        if not url or url == "about:blank" or is_app_address(url):
            return
        log_problem("page: a window left the app's page (for %s); it is brought back" % _site(url))
        try:
            window.load_url(home)
        except Exception:
            log_problem("page: the window could not be brought back", sys.exc_info())
    try:
        window.events.loaded += loaded
    except Exception:
        log_problem("page: the window's pages cannot be watched", sys.exc_info())


# ---------------------------------------------------------------------------------------------------------------
# build 187: the security review, its second part. A keeper (a service worker) answers for the pages of its address before
# their own server is asked, and the web view keeps it between openings. One left at the app's own address (by a program that
# held that address before build 186, or by an older build's own offline keep) would answer for the app's page there, and the
# bridge, which trusts that address, would answer it. So the window first shows a blank page of the app's own; any keeper at
# the app's address, with the copies it stored, is cleared from the web view's store natively; only then is the app's page
# opened. Nothing else is touched: the library (the page's stored data and its database) is kept.
# ---------------------------------------------------------------------------------------------------------------
BLANK_PAGE = ('<!doctype html><html><head><meta charset="utf-8"><title>@@NAME@@</title></head>'
              '<body style="margin:0;background:%s"></body></html>' % BACKGROUND)
_KEEPER = {"started": False, "said": "", "waiting": False}


def keeper_origins():
    """The app's own address, as a web view names a site's data: 127.0.0.1 and localhost, at the app's port."""
    return ["http://127.0.0.1:%d" % APP_PORT, "http://localhost:%d" % APP_PORT]


def _clear_keepers_mac(wait_s):
    """A Mac: the web view's store (WKWebsiteDataStore) holds data by site. The keepers and their stored copies (service-worker
    registrations, the fetch cache) of 127.0.0.1 and localhost are removed; every other kind of data, and every other site, is
    kept. Before macOS 14 the tabs share this store: a local site (127.0.0.1) opened in a tab loses its keeper too, and sets it
    up again when it is next opened."""
    import WebKit
    import Foundation
    from PyObjCTools import AppHelper
    done, out = _threading.Event(), {"ok": False, "found": [], "why": ""}
    kinds = [k for k in (getattr(WebKit, n, None) for n in ("WKWebsiteDataTypeServiceWorkerRegistrations",
                                                             "WKWebsiteDataTypeFetchCache")) if k]
    if not kinds:
        return {"ok": True, "found": [], "why": "", "none": True}

    def run():
        try:
            store = WebKit.WKWebsiteDataStore.defaultDataStore()
            types = Foundation.NSSet.setWithArray_(kinds)

            def removed():
                out["ok"] = True
                done.set()

            def records(recs):
                try:
                    mine = [r for r in (recs or []) if str(r.displayName() or "").lower() in ("127.0.0.1", "localhost")]
                    out["found"] = sorted(set(str(r.displayName()) for r in mine))
                    if not mine:
                        out["ok"] = True
                        done.set()
                        return
                    store.removeDataOfTypes_forDataRecords_completionHandler_(types, mine, removed)
                except Exception as e:
                    out["why"] = type(e).__name__
                    done.set()
            store.fetchDataRecordsOfTypes_completionHandler_(types, records)
        except Exception as e:
            out["why"] = type(e).__name__
            done.set()
    AppHelper.callAfter(run)
    if not done.wait(wait_s):
        out["why"] = out["why"] or "no answer within %d s" % wait_s
    return out


def _clear_keepers_windows(window, wait_s):
    """Windows: the web view (WebView2) clears, with the DevTools method Storage.clearDataForOrigin, the keepers and their stored
    copies (service_workers, cache_storage) of the app's own address alone; every other kind of data, and every other site, is
    kept."""
    from System import Action
    form = getattr(window, "native", None)
    if form is None:
        return {"ok": False, "found": [], "why": "the window was not found"}
    asked, tasks, out = _threading.Event(), [], {"ok": False, "found": [], "why": ""}

    def run():
        try:
            core = form.browser.webview.CoreWebView2
            for o in keeper_origins():
                tasks.append((o, core.CallDevToolsProtocolMethodAsync(
                    "Storage.clearDataForOrigin", _json.dumps({"origin": o, "storageTypes": "service_workers,cache_storage"}))))
        except Exception as e:
            out["why"] = type(e).__name__
        asked.set()
    form.BeginInvoke(Action(run))
    if not asked.wait(wait_s):
        out["why"] = "no answer within %d s" % wait_s
        return out
    end, bad = time.monotonic() + wait_s, []
    for o, t in tasks:
        while not t.IsCompleted and time.monotonic() < end:
            time.sleep(0.05)
        if not t.IsCompleted:
            bad.append(o + ": no answer")
        elif t.IsFaulted or t.IsCanceled:
            bad.append(o + ": refused")
    if tasks and not bad:
        out["ok"] = True
    elif bad:
        out["why"] = ", ".join(bad)
    return out


def open_after_clearing(window, home, wait_s=10):
    """build 187: once the window's blank first page has loaded, any keeper at the app's own address is cleared, then the app's
    page is opened. The log says which; when the keepers could not be cleared, the page opens all the same, and the log says so.
    Meanwhile build 186's page watcher waits (watch_the_page): the blank page is the app's own."""
    _KEEPER["waiting"] = True

    def first():
        if _KEEPER["started"]:
            return
        _KEEPER["started"] = True
        _threading.Thread(target=go, daemon=True).start()

    def go():
        t0 = time.monotonic()
        try:
            if keeper_uncleared_for_test():
                out = {"ok": False, "found": [], "why": "left, for the build's test"}
            elif sys.platform == "darwin":
                out = _clear_keepers_mac(wait_s)
            elif sys.platform.startswith("win"):
                out = _clear_keepers_windows(window, wait_s)
            else:
                out = {"ok": True, "found": [], "why": "", "none": True}
        except Exception as e:
            out = {"ok": False, "found": [], "why": type(e).__name__}
        ms = int((time.monotonic() - t0) * 1000)
        if out.get("none"):
            said = "keeper: this web view keeps none; the app's page opens"
        elif out["ok"] and sys.platform == "darwin":
            said = "keeper: cleared at the app's address (%s) in %d ms; the library is kept" % (
                ("found at " + ", ".join(out["found"])) if out["found"] else "none was there", ms)
        elif out["ok"]:
            said = "keeper: cleared at the app's address in %d ms (keepers and their stored copies); the library is kept" % ms
        else:
            said = "keeper: NOT cleared at the app's address (%s); the app's page opens all the same" % out["why"]
        _KEEPER["said"] = said
        _KEEPER["waiting"] = False
        log_problem(said)
        try:
            window.load_url(home)
        except Exception:
            log_problem("keeper: the app's page could not be opened", sys.exc_info())
    window.events.loaded += first


def keeper_uncleared_for_test():
    """The build's test on GitHub's machines opens the app once without the clearing, to show what it removes (never on your
    computers)."""
    return os.environ.get("@@NAME_UPPER@@_TEST_KEEPER_UNCLEARED") == "1" and bool(os.environ.get("@@NAME_UPPER@@_TEST_KEEPER"))


# ---------------------------------------------------------------------------------------------------------------
# build 187's own test, on GitHub's machines only (the variables below are never set on your computers).
# ---------------------------------------------------------------------------------------------------------------
_PLANT_PAGE = (b"<!doctype html><html><head><meta charset=\"utf-8\"><title>planting</title></head><body><script>"
               b"try{localStorage.setItem('cv_test_keeper','kept');}catch(e){}"
               b"function mark(){return new Promise(function(ok){try{var r=indexedDB.open('cv_test_keeper',1);"
               b"r.onupgradeneeded=function(){r.result.createObjectStore('m');};"
               b"r.onsuccess=function(){var t=r.result.transaction('m','readwrite');t.objectStore('m').put('kept','k');"
               b"t.oncomplete=function(){ok(true);};t.onerror=function(){ok(false);};};r.onerror=function(){ok(false);};}catch(e){ok(false);}});}"
               b"mark().then(function(){if(!('serviceWorker' in navigator)){document.title='no keepers here';return;}"
               b"return navigator.serviceWorker.register('/cv-planted-keeper.js',{scope:'/'})"
               b".then(function(){return navigator.serviceWorker.ready;}).then(function(){document.title='planted';});})"
               b".catch(function(e){document.title='refused: '+((e&&e.name)||e);});"
               b"</script></body></html>")
_PLANT_KEEPER = (b"self.addEventListener('install',function(){self.skipWaiting();});"
                 b"self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});"
                 b"self.addEventListener('fetch',function(e){if(e.request.mode==='navigate')e.respondWith(new Response("
                 b"'<!doctype html><meta charset=\"utf-8\"><title>PLANTED</title><p>Not the app.</p>',"
                 b"{headers:{'Content-Type':'text/html'}}));});")


def plant_keeper_for_test(folder):
    """build 187's test: it plays a program that held the app's address before build 186. At the app's own address it serves a
    page that leaves a keeper there, and marks in the page's stored data and database standing for the library; it shows that page
    in a window of this app (in the app's own web view store) and ends. The app's next opening must clear the keeper and keep the
    marks. Writes keeper-plant.txt in the folder given."""
    import http.server
    import webview
    path = os.path.join(folder, "keeper-plant.txt")
    lines = []

    def say(text):
        lines.append(text)
        try:
            with open(path, "w", encoding="utf-8") as f:
                f.write("\n".join(lines) + "\n")
        except Exception:
            pass

    class Plant(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            p = self.path.split("?", 1)[0]
            if p in ("/", APP_PATH, "/planting.html"):
                body, kind = _PLANT_PAGE, "text/html; charset=utf-8"
            elif p == "/cv-planted-keeper.js":
                body, kind = _PLANT_KEEPER, "text/javascript; charset=utf-8"
            else:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type", kind)
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *a):
            pass
    try:
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", APP_PORT), Plant)
    except OSError as e:
        say("KEEPER-PLANT: FAIL the app's address could not be taken (%s)" % e)
        return
    _threading.Thread(target=srv.serve_forever, daemon=True).start()
    w = webview.create_window(WINDOW_TITLE, "http://127.0.0.1:%d/planting.html" % APP_PORT, width=900, height=640)

    def js(code):
        try:
            return w.evaluate_js(code)
        except Exception as e:
            return "error: %s" % e

    def drive():
        t0, title = time.time(), ""
        while time.time() - t0 < 45:
            title = str(js("document.title") or "")
            if title in ("planted", "no keepers here") or title.startswith("refused"):
                break
            time.sleep(0.5)
        say("the planting page: %s; its stored mark: %s" % (title or "(nothing)", js("localStorage.getItem('cv_test_keeper')")))
        if title == "planted":
            w.load_url(APP_URL)
            t1, answer = time.time(), ""
            while time.time() - t1 < 30:
                answer = str(js("document.title") or "")
                if answer == "PLANTED":
                    break
                time.sleep(0.5)
            if answer == "PLANTED":
                say("KEEPER-PLANT: PASS a keeper is left at the app's address, and it answers for the app's page")
            else:
                say("KEEPER-PLANT: FAIL the keeper was set up but did not answer for the app's page (%s)" % (answer or "nothing"))
        elif title == "no keepers here":
            say("KEEPER-PLANT: NONE this web view keeps no keepers (no service workers)")
        else:
            say("KEEPER-PLANT: FAIL %s" % (title or "the planting page did not finish"))
        try:
            w.destroy()
        except Exception:
            pass
    store = storage_dir()
    try:
        if store:
            webview.start(drive, private_mode=False, storage_path=store)
        else:
            webview.start(drive, private_mode=False)
    finally:
        srv.shutdown()
        srv.server_close()


_KEEPER_PROBE = ("window.__kt=null;(function(){var o={},sw=navigator.serviceWorker;o.offered=!!sw;o.controlled=!!(sw&&sw.controller);"
                 "var a=sw?sw.getRegistrations().then(function(l){o.regs=l.length;}):Promise.resolve(o.regs=0);"
                 "var b=new Promise(function(ok){try{var r=indexedDB.open('cv_test_keeper');r.onsuccess=function(){try{"
                 "var g=r.result.transaction('m','readonly').objectStore('m').get('k');g.onsuccess=function(){o.idb=g.result||null;ok();};"
                 "g.onerror=function(){o.idb='error';ok();};}catch(e){o.idb='none';ok();}};r.onerror=function(){o.idb='error';ok();};}"
                 "catch(e){o.idb='error';ok();}});try{o.ls=localStorage.getItem('cv_test_keeper');}catch(e){o.ls='error';}"
                 "Promise.all([a,b]).then(function(){window.__kt=o;},function(e){o.err=String(e);window.__kt=o;});})();true")


def keeper_test(window, folder, mine):
    """build 187's test, after plant_keeper_for_test: the window must show the app's own page (build `mine`), no keeper may answer
    for it or be kept at its address, and the marks standing for the library must be kept. Opened with
    @@NAME_UPPER@@_TEST_KEEPER_UNCLEARED=1, it shows instead what the planted keeper did before build 187. Ends the app."""
    uncleared = keeper_uncleared_for_test()
    path = os.path.join(folder, "keeper-uncleared.txt" if uncleared else "keeper-check.txt")
    lines, passed = [], [0, 0]

    def say(text):
        lines.append(text)
        try:
            with open(path, "w", encoding="utf-8") as f:
                f.write("\n".join(lines) + "\n")
        except Exception:
            pass

    def ok(cond, what):
        passed[0 if cond else 1] += 1
        say(("PASS " if cond else "FAIL ") + what)

    def js(code):
        try:
            return window.evaluate_js(code)
        except Exception as e:
            return "error: %s" % e
    try:
        t0, seen = time.time(), ""
        while time.time() - t0 < 60:
            seen = str(js("document.title==='PLANTED'?'planted':((typeof LV==='object'&&window.__cvReady===true)?'app':'')") or "")
            if seen in ("planted", "app"):
                break
            time.sleep(0.5)
        say("NOTE " + (_KEEPER["said"] or "keeper: nothing was said"))
        js(_KEEPER_PROBE)
        t1, k = time.time(), None
        while time.time() - t1 < 15:
            k = js("window.__kt")
            if isinstance(k, dict):
                break
            time.sleep(0.3)
        k = k if isinstance(k, dict) else {}
        say("NOTE the window shows: %s; keepers offered: %s; one answers for the page: %s; kept at its address: %s; marks: %s, %s" % (
            seen or "nothing yet", k.get("offered"), k.get("controlled"), k.get("regs"), k.get("ls"), k.get("idb")))
        if uncleared:
            if seen == "planted":
                say("KEEPER-UNCLEARED: HOLE SEEN without the clearing, the planted keeper answered for the app's page at its own address")
            else:
                say("KEEPER-UNCLEARED: NO HOLE the window showed %s" % (seen or "nothing"))
        else:
            ok(seen == "app", "the window shows the app's own page, not the planted one (%s)" % (seen or "nothing"))
            ok(str(js("LV.BUILD")) == str(mine), "of this copy's own build (%s, the page says %s)" % (mine, js("LV.BUILD")))
            ok(k.get("controlled") is False and k.get("regs") == 0, "no keeper answers for it, and none is kept at its address")
            ok(k.get("ls") == "kept" and k.get("idb") == "kept", "the marks standing for the library are kept (stored data, database)")
            ok(_KEEPER["said"].startswith("keeper: cleared") or _KEEPER["said"].startswith("keeper: this web view keeps none"),
               "the log says what was done: " + (_KEEPER["said"] or "nothing"))
            say("KEEPER-TEST: %s %d passed, %d failed" % ("PASS" if passed[1] == 0 else "FAIL", passed[0], passed[1]))
    except Exception:
        say("KEEPER-TEST: FAIL the test itself stopped")
        log_problem("keeper test", sys.exc_info())
    time.sleep(1)
    try:
        window.destroy()
    except Exception:
        pass


# ---------------------------------------------------------------------------------------------------------------
# build 112: the Mac's icon, as Ingenium gives its own (R102). Her words (26 November 2026): "The Mac mini ... versions of the
# Clavis app have this weird shrink effect to the app's logo and also add this grey-ish white square around the app's logo
# design. I want that removed ... Ingenium has found and implemented a fix for this particular problem for the mac mini".
# macOS 26 sets an app's shipped icon in a grey rounded square and shrinks it unless it is Apple's rounded square; a custom
# icon it leaves as it is. So on macOS 26 and later the app gives its own copy the round astrolabe as its custom icon, once
# for each copy (a new build arrives without one), after macOS has let it open; the shortcuts to it on the Desktop too.
# Build 210: "once" is judged by the logo really being in place (_has_custom_icon), never by a file a test opening left.
# ---------------------------------------------------------------------------------------------------------------
def _has_custom_icon(path):
    """build 210: True only when Finder really shows a custom icon for the folder at path (the app): its Finder information
    carries the custom-icon flag (kHasCustomIcon, 0x0400) and its file "Icon\\r" holds the picture in its resource fork, both read
    with getxattr through ctypes, as Python's os has no getxattr on a Mac. Before 210 the file "Icon\\r" alone was taken for the
    icon; GitHub's Mac build, which opens the app on macOS 26 to test it, left that file in the download without the flag, so
    the app never gave itself its logo and macOS showed the shrunk icon in its grey square (the Forge's fault too, found and
    mended in its build 668). The owner's words (25 December 2026): "The Forge and Clavis's apps logos are still shrunken and
    have the white greyish sqaure around them on my mac's desktop and dock, please remove it"."""
    try:
        import ctypes, ctypes.util
        libc = ctypes.CDLL(ctypes.util.find_library("c"), use_errno=True)
        libc.getxattr.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_void_p, ctypes.c_size_t, ctypes.c_uint32, ctypes.c_int]
        libc.getxattr.restype = ctypes.c_ssize_t
        buf = ctypes.create_string_buffer(32)
        n = libc.getxattr(os.fsencode(path), b"com.apple.FinderInfo", buf, 32, 0, 0)
        if n < 10 or not (((buf.raw[8] << 8) | buf.raw[9]) & 0x0400):
            return False
        icon = os.path.join(path, "Icon\r")
        if not os.path.isfile(icon):
            return False
        return libc.getxattr(os.fsencode(icon), b"com.apple.ResourceFork", None, 0, 0, 0) > 0
    except Exception:
        return False


def give_bundle_its_logo(picture="@@FILE@@.png"):
    if sys.platform != "darwin":
        return
    try:
        if int(os.uname().release.split(".")[0]) < 25:   # Darwin 25 is macOS 26
            return
        bundle = os.path.abspath(sys.executable)
        while bundle and bundle != os.path.dirname(bundle) and not bundle.endswith(".app"):
            bundle = os.path.dirname(bundle)
        if not bundle.endswith(".app") or not os.path.isdir(bundle):
            return
        pic = resource_path(picture)
        if not os.path.isfile(pic):
            return
        from AppKit import NSImage, NSWorkspace
        img = NSImage.alloc().initWithContentsOfFile_(pic)
        if img is None:
            return
        if os.access(bundle, os.W_OK) and not _has_custom_icon(bundle):   # build 210: the logo really in place, not a file left by a test
            ws = NSWorkspace.sharedWorkspace()
            ok = ws.setIcon_forFile_options_(img, bundle, 0)
            log_problem("mac: the logo was %s as this copy's own icon (%s)" % ("given" if ok else "refused", bundle))
            if ok:
                try:
                    ws.noteFileSystemChanged_(bundle)   # Finder and the Dock draw the logo at once
                except Exception:
                    pass
        _logo_on_shortcuts(bundle, img)
    except Exception:
        log_problem("mac: custom icon", sys.exc_info())


def _logo_on_shortcuts(bundle, img):
    """The shortcuts to this app on the Desktop (Finder aliases, links) get the round logo too, once each."""
    import json
    from AppKit import NSWorkspace
    from Foundation import NSURL
    ws = NSWorkspace.sharedWorkspace()
    real = os.path.realpath(bundle)
    rec_path = _beside_store("logo_shortcuts.json")
    rec = {}
    try:
        if os.path.isfile(rec_path):
            with open(rec_path, encoding="utf-8") as fh:
                rec = json.load(fh) or {}
    except Exception:
        rec = {}
    desk = os.path.expanduser("~/Desktop")
    if not os.path.isdir(desk):
        return
    changed = False
    for name in sorted(os.listdir(desk)):
        p = os.path.join(desk, name)
        try:
            ours = False
            if os.path.islink(p):
                ours = os.path.realpath(p) == real
            elif os.path.isfile(p):
                url = NSURL.fileURLWithPath_(p)
                res = NSURL.URLByResolvingAliasFileAtURL_options_error_(url, 1 << 8, None)
                to = res[0] if isinstance(res, tuple) else res
                if to is not None and to.path() and os.path.realpath(str(to.path())) != os.path.realpath(p):
                    ours = os.path.realpath(str(to.path())) == real
            if not ours:
                continue
            st = os.lstat(p)
            if rec.get(p) == [st.st_ino, int(st.st_mtime)]:
                continue
            if ws.setIcon_forFile_options_(img, p, 0):
                st = os.lstat(p)
                rec[p] = [st.st_ino, int(st.st_mtime)]
                changed = True
                log_problem("mac: the logo was given to the shortcut " + p)
        except Exception:
            log_problem("mac: shortcut icon " + p, sys.exc_info())
    if changed:
        try:
            with open(rec_path, "w", encoding="utf-8") as fh:
                json.dump(rec, fh)
        except Exception:
            pass


def show_seal_in_dock(picture):
    """macOS 26 sets an app's own icon in a grey square when it is not Apple's rounded square, so while the app runs
    the Dock is given the round seal at its full size. Anywhere else nothing changes."""
    if sys.platform != "darwin":
        return
    try:
        pic = resource_path(picture)
        if not os.path.isfile(pic):
            return
        from AppKit import NSApplication, NSImage
        img = NSImage.alloc().initWithContentsOfFile_(pic)
        if img is not None:
            NSApplication.sharedApplication().setApplicationIconImage_(img)
    except Exception:
        log_problem("dock seal", sys.exc_info())


def unfixed_for_test():
    """The build's test runs the app once without build 107's fix, to show the hang it removes (GitHub only)."""
    return os.environ.get("@@NAME_UPPER@@_TEST_UNFIXED") == "1"


def main():
    plant = os.environ.get("@@NAME_UPPER@@_TEST_KEEPER_PLANT") or ""
    if plant and os.path.isdir(plant):   # build 187's own test, on GitHub's machines only: it plants a keeper, and ends
        plant_keeper_for_test(plant)
        return
    app_html = find_app_html()
    if app_html and (not testing() or stale_test()):
        try:
            if settle_the_address(app_html) != "go":   # build 137: an older copy never shows its page in this one's window
                hand_to_open_copy(links_given())   # build 164: the link this start was given opens in the open copy
                return
        except Exception:
            log_problem("address: could not be checked; opening as usual", sys.exc_info())
    if not testing() and another_copy_is_open():
        hand_to_open_copy(links_given())   # build 164
        return
    skip_server_name_lookup()
    if not unfixed_for_test():
        let_go_of_idle_connections()
    if not app_html:
        tell_user(say("no page"))
        sys.exit(1)
    try:
        import webview
    except BaseException:
        log_problem("import webview failed", sys.exc_info())
        if open_in_browser(app_html):
            tell_user(say("no part"))
            return
        tell_user("@@NAME@@ needs pywebview to open its window:  pip install pywebview")
        sys.exit(1)
    try:
        webview.settings["OPEN_EXTERNAL_LINKS_IN_BROWSER"] = True
        webview.settings["ALLOW_DOWNLOADS"] = True
    except Exception:
        pass
    try:
        import platform
        log_problem("start: python %s on %s %s | pywebview %s" % (platform.python_version(), platform.system(), platform.release(),
                                                                 getattr(webview, "__version__", "unknown")))
    except Exception:
        pass
    if not own_the_address(app_html):   # build 186: no window opens over another program's page
        return
    prior_bad = 0 if testing() else begin_session()
    if prior_bad:
        log_problem("start: %d earlier run(s) did not finish" % prior_bad)
    try:
        if not testing():
            prepare_windows_graphics(prior_bad)
    except Exception:
        log_problem("graphics: could not be chosen; full graphics", sys.exc_info())
    api = Api()
    # build 164: Clavis is a browser the computer knows; the links it was started with, and those handed to it later, open as tabs
    _LINKS["api"] = api
    for u in links_given():
        hand_link(u)
    if not testing():
        register_windows_browser()
        watch_mailbox()
    mac_link_events()
    try:
        width, height = last_window_size()  # build 109: the size it was last closed at
        log_problem("start: window opened at %dx%d" % (width, height))
        # build 186: the window opens the app's own page at the address the app itself holds (own_the_address). Build 187: it
        # first shows a blank page of its own, while any keeper left at that address is cleared (open_after_clearing)
        window = webview.create_window(WINDOW_TITLE, html=BLANK_PAGE, js_api=api, width=width, height=height,
                                       min_size=(MIN_WIDTH, MIN_HEIGHT), background_color=BACKGROUND, text_select=True)
        api._window = window
        watch_the_page(window, APP_URL)   # build 186
        open_after_clearing(window, APP_URL)   # build 187
        remember_window_size(window)
        try:
            window.events.shown += mac_menu_words   # build 224: the Mac's menus, each in the order its language puts the words
        except Exception:
            log_problem("the Mac's menus: this pywebview has no shown event", sys.exc_info())
        check_own_page_later(own_build(app_html))   # build 137
    except BaseException:
        log_problem("create_window failed", sys.exc_info())
        if open_in_browser(app_html):
            tell_user(say("no window") + say("details") % crash_log_path())
            return
        sys.exit(1)

    def _hook(exc_type, exc, tb):
        log_problem("uncaught", (exc_type, exc, tb))
        sys.__excepthook__(exc_type, exc, tb)
    sys.excepthook = _hook

    show_seal_in_dock("@@FILE@@.png")
    give_bundle_its_logo("@@FILE@@.png")
    try:
        after = float(os.environ.get("@@NAME_UPPER@@_TEST_CLOSE") or 0)
    except ValueError:
        after = 0
    if after > 0:
        close_for_test(window, after)
    tabs_folder = os.environ.get("@@NAME_UPPER@@_TEST_TABS") or ""
    if tabs_folder and os.path.isdir(tabs_folder):  # build 147: GitHub's own check of the tabs
        _threading.Thread(target=tabs_test, args=(window, api, tabs_folder), daemon=True).start()
    keeper_folder = os.environ.get("@@NAME_UPPER@@_TEST_KEEPER") or ""
    if keeper_folder and os.path.isdir(keeper_folder):  # build 187: GitHub's own check of the keeper's clearing
        _threading.Thread(target=keeper_test, args=(window, keeper_folder, own_build(app_html)), daemon=True).start()
    guard_the_bridge()   # build 186: before the web view's own part is loaded (webview.start), and in it if it already is
    store = storage_dir()
    try:
        # private_mode=False and storage_path are what keep your library between openings. Build 186: no http_port, because
        # the app serves its own page itself (own_the_address), and pywebview starts no page server of its own.
        words = {}
        try:
            words = window_words()   # build 224
        except Exception:
            log_problem("the window's own words: English", sys.exc_info())
        if store:
            webview.start(gui=None, debug=False, private_mode=False, storage_path=store, localization=words)
        else:
            webview.start(gui=None, debug=False, private_mode=False, localization=words)
    except TypeError:
        log_problem("webview.start refused private_mode or storage_path: this pywebview is too old and the library will not persist")
        webview.start(gui=None, debug=False)
    except Exception:
        log_problem("webview.start failed", sys.exc_info())
        if open_in_browser(app_html):
            tell_user(say("no window") + (say("webview2") if sys.platform.startswith("win") else "") + say("details") % crash_log_path())
        return
    if not testing():
        end_session()  # the window was closed: this run finished


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception:
        log_problem("fatal")
        tell_user(say("stopped") + say("details") % crash_log_path() + say("still whole"))
        sys.exit(1)
    if not unfixed_for_test():
        end_now(0)  # build 107: the window is closed; nothing left waiting may keep the app open
