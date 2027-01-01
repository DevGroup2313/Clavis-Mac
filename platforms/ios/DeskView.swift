import UIKit
import WebKit


/* build 224: the app's own words in the language the page is shown in, in this order; a line a language lacks is said in English */
enum ShellWords {
    static let langs = ["en", "fr", "ht", "es", "pt", "it", "nl", "de"]
    static func say(_ lang: String, _ w: [String]) -> String {
        let i = langs.firstIndex(of: lang) ?? 0
        return i < w.count ? w[i] : w[0]
    }
}

/* The desk is the bundled @@FILE@@.html, served from the app's own bundle at a
   fixed app scheme (ShellSchemeHandler.swift): a stable origin whose storage
   persists on the device, no network, no browser, ever.

   What the page needs from its window, as Inkwell's and Ingenium's iPhone and
   iPad apps give it:
   - alert, confirm and prompt (a web view on iOS shows none of them unless the
     app does, and confirm() would always answer "Cancel");
   - links to other sites open in Clavis's own browser (build 139, her words: "I want Clavis to have its
     own browser ... I don't like being redirected to safari"), BrowserViewController below, or in Safari
     when Display's "Pages you open" says so;
   - saving a file opens the share sheet (Save to Files, AirDrop, Print);
   - the microphone for the app's own page only;
   - if iOS ends the page's process to free memory, the page comes back;
   - the strip behind the status bar takes the page's own colour;
   - 9s58: its own menu's Paste and Copy reach the clipboard (ShellClipboard). */

final class DeskViewController: UIViewController, WKNavigationDelegate, WKUIDelegate,
                                WKScriptMessageHandler, WKDownloadDelegate {

    static let appScheme = "carpe-app"
    static let entryURL = URL(string: "carpe-app://desk/@@FILE@@.html")!

    /// started by the cloud build with -shell_pagetest: the page reports back once
    static let pageTest = ProcessInfo.processInfo.arguments.contains("-shell_pagetest")

    private var webView: WKWebView!
    private let topFill = UIView()
    private var lightTop = true
    private var pageTestSent = false
    private var downloadTargets: [ObjectIdentifier: URL] = [:]
    /// build 139: Display's "Pages you open", and the page's language for the browser's words
    private var pagesInside = true
    private var pageLang = "en"

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(ShellSchemeHandler(), forURLScheme: DeskViewController.appScheme)
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let scripts = config.userContentController
        scripts.add(self, name: "pySaveFile")
        scripts.add(self, name: "shellEdge")
        scripts.add(self, name: "shellLog")
        scripts.add(self, name: "shellBrowse")
        // 9s58: the clipboard for the page's own menu, with a reply (ShellClipboard, below)
        scripts.addScriptMessageHandler(ShellClipboard(), contentWorld: .page, name: "shellClipboard")
        scripts.addUserScript(WKUserScript(source: DeskViewController.bridge,
                                           injectionTime: .atDocumentStart, forMainFrameOnly: false))
        scripts.addUserScript(WKUserScript(source: DeskViewController.edgeScript,
                                           injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        if DeskViewController.pageTest {
            scripts.addUserScript(WKUserScript(source: DeskViewController.errorCatcher,
                                               injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }

        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.isOpaque = false
        webView.allowsBackForwardNavigationGestures = false
        webView.allowsLinkPreview = true
        webView.scrollView.contentInsetAdjustmentBehavior = .always
        // the owner's rule for every app in the family: no scroll bar is ever drawn; everything still scrolls
        webView.scrollView.showsVerticalScrollIndicator = false
        webView.scrollView.showsHorizontalScrollIndicator = false
        webView.translatesAutoresizingMaskIntoConstraints = false
        if #available(iOS 16.4, *) {
            webView.isInspectable = true   // Safari's Develop menu on a Mac can inspect the page
        }

        let root = UIView()
        root.backgroundColor = .systemBackground
        webView.backgroundColor = .systemBackground
        topFill.backgroundColor = .systemBackground
        topFill.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(topFill)
        root.addSubview(webView)
        let guide = root.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            topFill.topAnchor.constraint(equalTo: root.topAnchor),
            topFill.bottomAnchor.constraint(equalTo: guide.topAnchor),
            topFill.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            topFill.trailingAnchor.constraint(equalTo: root.trailingAnchor),
            // as before: under the status bar, and down to the very bottom edge
            // (the page keeps its own keys clear of the home indicator)
            webView.topAnchor.constraint(equalTo: guide.topAnchor),
            webView.bottomAnchor.constraint(equalTo: root.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: guide.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: guide.trailingAnchor),
        ])
        view = root
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        webView.load(URLRequest(url: DeskViewController.entryURL))
        NotificationCenter.default.addObserver(self, selector: #selector(cameBack),
                                               name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    /// build 224: Iter may have been installed, or removed, while Clavis was away
    @objc private func cameBack() { tellIter() }

    override var preferredStatusBarStyle: UIStatusBarStyle {
        return lightTop ? .darkContent : .lightContent
    }

    /* --------------------------------------------- what the page is given */

    /* the shell surfaces the app already knows to look for:
       window.pywebview.api.save_file(name, mime, b64)  - the Mac/Windows bridge's signature
       window.CarpeNative.saveFile(name, mime, b64)     - the family bridge name
       Both hand the bytes to the share sheet, so Save-a-copy lands in Files. */
    static let bridge = """
    (function () {
      var send = function (name, mime, b64) {
        try {
          window.webkit.messageHandlers.pySaveFile.postMessage({ name: name, mime: mime, b64: b64 });
          return true;
        } catch (e) { return false; }
      };
      var browse = function (u, lang, priv) {
        try {
          window.webkit.messageHandlers.shellBrowse.postMessage({ url: String(u || ''), lang: String(lang || 'en'), private: priv === true });
          return true;
        } catch (e) { return false; }
      };
      var browsePrivate = function (u, lang) { return browse(u, lang, true); };
      var canPrivate = function () { return true; };
      var pages = function (mode) {
        try { window.webkit.messageHandlers.shellBrowse.postMessage({ pages: String(mode || 'clavis') }); } catch (e) {}
      };
      var iterHere = function () { return window.__iterHere === true; };
      var iterOpen = function (cc) {
        cc = String(cc || '').toUpperCase(); if (!/^[A-Z]{2}$/.test(cc) || !iterHere()) return false;
        try { window.webkit.messageHandlers.shellBrowse.postMessage({ iter: cc }); return true; } catch (e) { return false; }
      };
      window.CarpeNative = { saveFile: send, browse: browse, browsePrivate: browsePrivate, canPrivate: canPrivate, pages: pages,
        iterHere: iterHere, iterOpen: iterOpen };
      window.InkwellNative = window.InkwellNative || { saveFile: send };
      window.pywebview = window.pywebview || {};
      window.pywebview.api = window.pywebview.api || {};
      window.pywebview.api.save_file = send;
    })();
    """

    /// the page's background colour, now and whenever its theme changes
    static let edgeScript = """
    (function () {
      if (window.__shellEdge) return; window.__shellEdge = 1;
      var last = '', t = 0;
      function colour() {
        var els = [document.body, document.documentElement];
        for (var i = 0; i < els.length; i++) {
          var e = els[i]; if (!e) continue;
          var m = /rgba?\\(([^)]+)\\)/.exec(getComputedStyle(e).backgroundColor || '');
          if (!m) continue;
          var p = m[1].split(',').map(parseFloat);
          if (p.length > 3 && p[3] < 0.5) continue;
          return 'rgb(' + Math.round(p[0]) + ',' + Math.round(p[1]) + ',' + Math.round(p[2]) + ')';
        }
        return '';
      }
      function send() {
        var c = colour(); if (!c || c === last) return; last = c;
        try { window.webkit.messageHandlers.shellEdge.postMessage(c); } catch (e) {}
      }
      // at most one look per change, then again as any colour transition ends
      // (a page that rewrites its style attribute often must not keep postponing it)
      function soon() {
        if (t) return;
        t = setTimeout(function () { t = 0; send(); setTimeout(send, 600); setTimeout(send, 1500); }, 120);
      }
      try {
        var mo = new MutationObserver(soon);
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
        if (document.body) mo.observe(document.body, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
      } catch (e) {}
      send(); setTimeout(send, 1500);
    })();
    """

    /// only in the cloud build's check: the page's own errors are counted
    static let errorCatcher = """
    window.__shellErrors = [];
    window.addEventListener('error', function (e) {
      try { if (e && e.message) window.__shellErrors.push(String(e.message) + ' (line ' + (e.lineno || 0) + ')'); } catch (_) {}
    });
    window.addEventListener('unhandledrejection', function (e) {
      try { window.__shellErrors.push('promise: ' + String(e && e.reason && (e.reason.message || e.reason))); } catch (_) {}
    });
    """

    /// only in the cloud build's check: what the page looks like six seconds in.
    /// 9s58: then, after that report, the clipboard bridge once: a line written
    /// and read back (SHELL_PAGETEST CLIP ...), shown with what the app said.
    static let pageTestJS = """
    (function () { setTimeout(function () {
      var b = document.body, errs = window.__shellErrors || [];
      var hs = window.webkit && window.webkit.messageHandlers;
      var r = { title: document.title, text: ((b && b.innerText) || '').length, errors: errs.length, first: errs.slice(0, 3),
        bridge: !!(window.pywebview && window.pywebview.api && window.pywebview.api.save_file && window.CarpeNative),
        clipHandler: !!(hs && hs.shellClipboard),
        storage: (function () { try { localStorage.setItem('__shell_check', '1'); var ok = localStorage.getItem('__shell_check') === '1';
          localStorage.removeItem('__shell_check'); return ok; } catch (e) { return false; } })() };
      var log = function (line) { try { window.webkit.messageHandlers.shellLog.postMessage(line); } catch (e) {} };
      log('SHELL_PAGETEST PAGE ' + JSON.stringify(r));
      try {
        var word = 'clip check 9s58';
        hs.shellClipboard.postMessage({ op: 'write', text: word, html: '<b>' + word + '</b>' }).then(function (ok) {
          return hs.shellClipboard.postMessage({ op: 'read' }).then(function (v) {
            var good = ok === true && v && v.text === word && String(v.html || '').indexOf(word) >= 0;
            log('SHELL_PAGETEST CLIP ' + (good ? 'ok: written and read back, text and html' :
              'unexpected ' + JSON.stringify({ wrote: ok, read: v }).slice(0, 200)));
          });
        }).catch(function (e) { log('SHELL_PAGETEST CLIP refused: ' + String((e && e.message) || e)); });
      } catch (e) { log('SHELL_PAGETEST CLIP missing: ' + String((e && e.message) || e)); }
    }, 6000); })();
    """

    /* --------------------------------------------- what the page may call */

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        switch message.name {
        case "pySaveFile":
            guard let body = message.body as? [String: Any],
                  let b64 = body["b64"] as? String,
                  let data = Data(base64Encoded: b64, options: .ignoreUnknownCharacters) else { return }
            let name = (body["name"] as? String) ?? "@@FILE@@"
            SaveSheet.present(data: data, name: name, from: topController())
        case "shellEdge":
            if let css = message.body as? String { applyEdge(css) }
        case "shellLog":
            if let text = message.body as? String { print(text) }
        case "shellBrowse":
            guard let body = message.body as? [String: Any] else { return }
            if let mode = body["pages"] as? String { pagesInside = mode != "outside" }
            if let code = body["iter"] as? String { openIter(code) }
            if let lang = body["lang"] as? String, ShellWords.langs.contains(lang) { pageLang = lang }
            if let text = body["url"] as? String, let url = URL(string: text),
               let scheme = url.scheme?.lowercased(), ["http", "https"].contains(scheme) {
                openPage(url, isPrivate: (body["private"] as? Bool) ?? false)
            }
        default:
            break
        }
    }

    /* build 224: Iter, the VPN app, where it is on this device: Travel's key opens it at a country (two letters, nothing else), and it
       connects only when a person presses its globe. Without Iter Travel shows no key. Info.plist names its links
       (LSApplicationQueriesSchemes), or the system would always answer no. */
    private func tellIter() {
        guard let link = URL(string: "iter:US") else { return }
        let here = UIApplication.shared.canOpenURL(link)
        webView.evaluateJavaScript("window.__iterHere = \(here);", completionHandler: nil)
    }

    private func openIter(_ code: String) {
        guard code.range(of: "^[A-Z]{2}$", options: .regularExpression) != nil, let link = URL(string: "iter:" + code) else { return }
        UIApplication.shared.open(link, options: [:], completionHandler: nil)
    }

    /// "rgb(r,g,b)" from the page -> a colour; nil if it is not one
    static func colour(_ css: String) -> UIColor? {
        let nums = css.split(whereSeparator: { !"0123456789.".contains($0) }).compactMap { Double($0) }
        guard css.hasPrefix("rgb"), nums.count >= 3 else { return nil }
        return UIColor(red: CGFloat(nums[0]) / 255, green: CGFloat(nums[1]) / 255,
                       blue: CGFloat(nums[2]) / 255, alpha: 1)
    }

    private func applyEdge(_ css: String) {
        guard let c = DeskViewController.colour(css) else { return }
        topFill.backgroundColor = c
        view.backgroundColor = c
        webView.backgroundColor = c
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        c.getRed(&r, green: &g, blue: &b, alpha: &a)
        let light = 0.299 * r + 0.587 * g + 0.114 * b > 0.6
        if light != lightTop {
            lightTop = light
            setNeedsStatusBarAppearanceUpdate()
        }
    }

    private func topController() -> UIViewController {
        var top: UIViewController = self
        while let next = top.presentedViewController { top = next }
        return top
    }

    private func showMessage(_ text: String) {
        let alert = UIAlertController(title: nil, message: text, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default))
        topController().present(alert, animated: true)
    }

    /* ------------------------------------------------ links and downloads */

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if navigationAction.shouldPerformDownload {
            decisionHandler(.download)
            return
        }
        guard let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() else {
            decisionHandler(.allow)
            return
        }
        let mainFrame = navigationAction.targetFrame?.isMainFrame ?? true
        if mainFrame && ["http", "https"].contains(scheme) {
            openPage(url)   // build 139: other sites open in Clavis's own browser (or Safari, if Display says so)
            decisionHandler(.cancel)
            return
        }
        if mainFrame && ["mailto", "tel"].contains(scheme) {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationResponse: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        decisionHandler(navigationResponse.canShowMIMEType ? .allow : .download)
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                  suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let file = SaveSheet.temporaryFile(named: suggestedFilename)
        downloadTargets[ObjectIdentifier(download)] = file
        completionHandler(file)
    }

    func downloadDidFinish(_ download: WKDownload) {
        if let file = downloadTargets.removeValue(forKey: ObjectIdentifier(download)) {
            SaveSheet.present(file: file, from: topController())
        }
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        downloadTargets.removeValue(forKey: ObjectIdentifier(download))
        showMessage(ShellWords.say(pageLang, ["The file could not be saved: ", "Le fichier n’a pas pu être enregistré : ", "Fichye a pa t ka anrejistre: ",
                                              "No se ha podido guardar el archivo: ", "Não foi possível salvar o arquivo: ", "Non è stato possibile salvare il file: ",
                                              "Het bestand kon niet worden opgeslagen: ", "Die Datei konnte nicht gespeichert werden: "]) + error.localizedDescription)
    }

    /// A link that asks for a new window opens in Clavis's own browser (build 139), or Safari if Display says so.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url, let scheme = url.scheme?.lowercased(), ["http", "https"].contains(scheme) {
            openPage(url)
        }
        return nil
    }

    /// build 139: a page opens in Clavis's own browser; one browser at a time takes each new page.
    /// Build 208: Travel's fare sites open in a private browser, its store in memory only; a page asked for the other way
    /// (private, or not) takes a browser of its own, and the one open gives way.
    private func openPage(_ url: URL, isPrivate: Bool = false) {
        guard pagesInside else {
            UIApplication.shared.open(url)
            return
        }
        if let open = topController() as? BrowserViewController {
            if open.isPrivate == isPrivate {
                open.load(url)
                return
            }
            open.dismiss(animated: false) { [weak self] in
                self?.presentBrowser(url, isPrivate: isPrivate)
            }
            return
        }
        presentBrowser(url, isPrivate: isPrivate)
    }

    private func presentBrowser(_ url: URL, isPrivate: Bool) {
        let browser = BrowserViewController(url: url, lang: pageLang, isPrivate: isPrivate)
        browser.modalPresentationStyle = .fullScreen
        topController().present(browser, animated: true)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        tellIter()
        if DeskViewController.pageTest && !pageTestSent {
            pageTestSent = true
            webView.evaluateJavaScript(DeskViewController.pageTestJS, completionHandler: nil)
        }
    }

    /// If iOS ends the page's process to free memory, load the page again
    /// rather than leave a blank window. Your work is safe in storage.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.load(URLRequest(url: DeskViewController.entryURL))
    }

    /* ---------------------------------------------------------- microphone */

    /// Dictation and recordings: granted to the app's own page only. iOS itself
    /// then asks once, with the text in NSMicrophoneUsageDescription.
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                 initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
                 decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        let own = origin.protocol == DeskViewController.appScheme
        decisionHandler(own && type == .microphone ? .grant : .deny)
    }

    /* ------------------------------------- alert, confirm and prompt dialogs */

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        topController().present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        topController().present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String,
                 defaultText: String?, initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping (String?) -> Void) {
        let alert = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        alert.addTextField { field in field.text = defaultText }
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(nil) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in
            completionHandler(alert.textFields?.first?.text)
        })
        topController().present(alert, animated: true)
    }
}

/* --------------------------------------------------- Clavis's own browser */

/* Build 139, her words (28 November 2026): "I want Clavis to have its own browser, please build one for
   the app. I don't like being redirected to safari to view the results of my searches."
   A page from Clavis opens here, over the app: Clavis's own toolbar (Done, back, forward, reload, the
   page's title, Share, Safari), a fine Wisteria line that fills as the page loads, and the web view with
   the swipe back and forward. The page is given nothing of the app: its own web view, no bridge, no
   files, no clipboard. Links stay here; mail and telephone go to their apps.
   Build 208: a private browser for Travel's fare sites keeps its cookies, storage and cache in memory
   only (WebKit's non-persistent store, new for each private browser) and drops them when it closes, so a
   site cannot recognise a search she repeats; a small Private capsule stands before the title. */
final class BrowserViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {

    private let start: URL
    private let lang: String
    let isPrivate: Bool
    private var webView: WKWebView!
    private let titleLabel = UILabel()
    private let progress = UIProgressView(progressViewStyle: .bar)
    private var backButton: UIButton!
    private var forwardButton: UIButton!
    private var shareButton: UIButton!
    private var watching: [NSKeyValueObservation] = []

    private static let wisteria = UIColor(red: 0x61 / 255.0, green: 0x38 / 255.0, blue: 0x6a / 255.0, alpha: 1)
    private static let lilac = UIColor(red: 0xd4 / 255.0, green: 0xbd / 255.0, blue: 0xe2 / 255.0, alpha: 1)
    private static let paper = UIColor(red: 0xfb / 255.0, green: 0xfa / 255.0, blue: 0xf5 / 255.0, alpha: 1)
    private static let aubergine = UIColor(red: 0x1f / 255.0, green: 0x18 / 255.0, blue: 0x25 / 255.0, alpha: 1)
    private static let ink = UIColor { $0.userInterfaceStyle == .dark ? BrowserViewController.lilac : BrowserViewController.wisteria }
    private static let face = UIColor { $0.userInterfaceStyle == .dark ? BrowserViewController.aubergine : BrowserViewController.paper }
    private static let rule = UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0x3a / 255.0, green: 0x2f / 255.0, blue: 0x42 / 255.0, alpha: 1)
        : UIColor(red: 0xe6 / 255.0, green: 0xdd / 255.0, blue: 0xe7 / 255.0, alpha: 1) }
    /* build 208: the Private capsule, by day a pale wisteria, by night a deep aubergine */
    private static let capsule = UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0x3a / 255.0, green: 0x2c / 255.0, blue: 0x45 / 255.0, alpha: 1)
        : UIColor(red: 0xf0 / 255.0, green: 0xe4 / 255.0, blue: 0xf2 / 255.0, alpha: 1) }

    init(url: URL, lang: String, isPrivate: Bool = false) {
        self.start = url
        self.lang = lang
        self.isPrivate = isPrivate
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { fatalError("not used") }

    private func words(_ w: String...) -> String {
        return ShellWords.say(lang, w)
    }

    func load(_ url: URL) {
        if webView == nil { loadViewIfNeeded() }
        webView.load(URLRequest(url: url))
    }

    /* build 208: the Private capsule before the title */
    private func privateMark() -> UIView {
        let label = UILabel()
        label.text = words("Private", "Privé", "Prive", "Privada", "Privada", "Privata", "Privé", "Privat")
        label.font = UIFont.systemFont(ofSize: 12, weight: .semibold)
        label.textColor = BrowserViewController.ink
        label.translatesAutoresizingMaskIntoConstraints = false
        let box = UIView()
        box.backgroundColor = BrowserViewController.capsule
        box.layer.cornerRadius = 11
        box.translatesAutoresizingMaskIntoConstraints = false
        box.addSubview(label)
        NSLayoutConstraint.activate([
            label.leadingAnchor.constraint(equalTo: box.leadingAnchor, constant: 10),
            label.trailingAnchor.constraint(equalTo: box.trailingAnchor, constant: -10),
            label.centerYAnchor.constraint(equalTo: box.centerYAnchor),
            box.heightAnchor.constraint(equalToConstant: 22)
        ])
        box.setContentCompressionResistancePriority(.required, for: .horizontal)
        box.setContentHuggingPriority(.required, for: .horizontal)
        box.isAccessibilityElement = true
        box.accessibilityLabel = words("Private: nothing of this page is kept", "Privé : rien de cette page n’est gardé",
                                       "Prive: anyen nan paj sa a pa kenbe", "Privada: no se guarda nada de esta página",
                                       "Privada: nada desta página é guardado", "Privata: di questa pagina non si conserva nulla",
                                       "Privé: van deze pagina wordt niets bewaard", "Privat: Von dieser Seite wird nichts aufbewahrt")
        return box
    }

    private func key(_ symbol: String, _ label: String, _ action: Selector) -> UIButton {
        let b = UIButton(type: .system)
        let config = UIImage.SymbolConfiguration(pointSize: 18, weight: .medium)
        b.setImage(UIImage(systemName: symbol, withConfiguration: config), for: .normal)
        b.tintColor = BrowserViewController.ink
        b.accessibilityLabel = label
        b.addTarget(self, action: action, for: .touchUpInside)
        b.translatesAutoresizingMaskIntoConstraints = false
        b.widthAnchor.constraint(equalToConstant: 44).isActive = true
        b.heightAnchor.constraint(equalToConstant: 44).isActive = true
        return b
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = BrowserViewController.face

        let config = WKWebViewConfiguration()
        config.websiteDataStore = isPrivate ? .nonPersistent() : .default()
        config.allowsInlineMediaPlayback = true
        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = true
        webView.translatesAutoresizingMaskIntoConstraints = false

        let done = key("xmark", words("Done", "Terminé", "Fini", "Hecho", "Concluído", "Fine", "Gereed", "Fertig"), #selector(closeTapped))
        backButton = key("chevron.left", words("Back", "Retour", "Retou", "Atrás", "Voltar", "Indietro", "Terug", "Zurück"), #selector(backTapped))
        forwardButton = key("chevron.right", words("Forward", "Avancer", "Avanse", "Adelante", "Avançar", "Avanti", "Vooruit", "Vorwärts"), #selector(forwardTapped))
        let reload = key("arrow.clockwise", words("Reload", "Actualiser", "Rechaje", "Volver a cargar", "Recarregar", "Ricarica", "Opnieuw laden", "Neu laden"), #selector(reloadTapped))
        shareButton = key("square.and.arrow.up", words("Share", "Partager", "Pataje", "Compartir", "Compartilhar", "Condividi", "Delen", "Teilen"), #selector(shareTapped))
        let safari = key("safari", words("Open in Safari", "Ouvrir dans Safari", "Louvri l nan Safari", "Abrir en Safari", "Abrir no Safari",
                                         "Apri in Safari", "In Safari openen", "In Safari öffnen"), #selector(safariTapped))

        titleLabel.font = UIFont(name: "Georgia", size: 16) ?? UIFont.systemFont(ofSize: 16)
        titleLabel.textColor = BrowserViewController.ink
        titleLabel.textAlignment = .center
        titleLabel.lineBreakMode = .byTruncatingTail
        titleLabel.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)

        var keys: [UIView] = [done, backButton, forwardButton, reload]
        if isPrivate { keys.append(privateMark()) }
        let bar = UIStackView(arrangedSubviews: keys + [titleLabel, shareButton, safari])
        bar.axis = .horizontal
        bar.alignment = .center
        bar.spacing = 2
        bar.translatesAutoresizingMaskIntoConstraints = false

        let line = UIView()
        line.backgroundColor = BrowserViewController.rule
        line.translatesAutoresizingMaskIntoConstraints = false
        progress.progressTintColor = BrowserViewController.ink
        progress.trackTintColor = .clear
        progress.translatesAutoresizingMaskIntoConstraints = false

        view.addSubview(bar)
        view.addSubview(line)
        view.addSubview(webView)
        view.addSubview(progress)
        let guide = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            bar.topAnchor.constraint(equalTo: guide.topAnchor),
            bar.leadingAnchor.constraint(equalTo: guide.leadingAnchor, constant: 6),
            bar.trailingAnchor.constraint(equalTo: guide.trailingAnchor, constant: -6),
            bar.heightAnchor.constraint(equalToConstant: 48),
            line.topAnchor.constraint(equalTo: bar.bottomAnchor),
            line.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            line.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            line.heightAnchor.constraint(equalToConstant: 1 / UIScreen.main.scale),
            progress.topAnchor.constraint(equalTo: line.bottomAnchor),
            progress.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            progress.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            webView.topAnchor.constraint(equalTo: line.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])

        watching = [
            webView.observe(\.canGoBack, options: [.initial, .new]) { [weak self] _, _ in self?.paintBar() },
            webView.observe(\.canGoForward, options: [.initial, .new]) { [weak self] _, _ in self?.paintBar() },
            webView.observe(\.title, options: [.initial, .new]) { [weak self] _, _ in self?.paintBar() },
            webView.observe(\.url, options: [.new]) { [weak self] _, _ in self?.paintBar() },
            webView.observe(\.estimatedProgress, options: [.new]) { [weak self] web, _ in
                guard let self = self else { return }
                let p = Float(web.estimatedProgress)
                self.progress.setProgress(p, animated: true)
                self.progress.isHidden = p >= 1
            }
        ]
        webView.load(URLRequest(url: start))
    }

    private func paintBar() {
        guard let web = webView else { return }
        backButton.isEnabled = web.canGoBack
        forwardButton.isEnabled = web.canGoForward
        let t = (web.title ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        titleLabel.text = t.isEmpty ? (web.url?.host ?? "") : t
    }

    @objc private func closeTapped() { dismiss(animated: true) }
    @objc private func backTapped() { webView.goBack() }
    @objc private func forwardTapped() { webView.goForward() }
    @objc private func reloadTapped() { webView.reload() }

    @objc private func shareTapped() {
        guard let url = webView.url else { return }
        let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        if let pop = sheet.popoverPresentationController {
            pop.sourceView = shareButton
            pop.sourceRect = shareButton.bounds
        }
        present(sheet, animated: true)
    }

    @objc private func safariTapped() {
        if let url = webView.url { UIApplication.shared.open(url) }
    }

    /* links stay here; mail, telephone and app links go to their own apps */
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() else {
            decisionHandler(.allow)
            return
        }
        if ["http", "https", "about", "data", "blob"].contains(scheme) {
            decisionHandler(.allow)
            return
        }
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }

    /* a link that asks for a new window opens here */
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if navigationAction.targetFrame == nil { webView.load(navigationAction.request) }
        return nil
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = UIAlertController(title: webView.url?.host, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = UIAlertController(title: webView.url?.host, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: words("Cancel", "Annuler", "Anile", "Cancelar", "Cancelar", "Annulla", "Annuleren", "Abbrechen"), style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }

    /// If iOS ends the page's process to free memory, load the page again.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.reload()
    }
}

/* ------------------------------------------------------------- clipboard */

/* 9s58: THE CLIPBOARD, for the page's own menu (Paste, Paste as plain text,
   Copy, Cut), so a link copied in any other app pastes from it:
     window.webkit.messageHandlers.shellClipboard.postMessage({op: "read"})
       -> a Promise of {text, html}
     window.webkit.messageHandlers.shellClipboard.postMessage({op: "write", text, html})
       -> a Promise of true or false
   Added in the page's own world (addScriptMessageHandler(_:contentWorld:name:),
   iOS 14 and later); WebKit calls it on the main thread, where UIPasteboard is
   used. Only the app's own page (the carpe-app origin, in any of its frames)
   is answered.
   The first time the page reads what another app copied, iOS 16 and later
   asks "Allow Paste?" itself: that question is the system's. The answer can
   be changed later in Settings, under this app, Paste from Other Apps. Asking
   which KINDS are on the clipboard (hasStrings, hasURLs, contains) is not
   reading it, so an empty clipboard asks nothing. When something was there
   and nothing came back, which is what "Don't Allow Paste" gives, the Promise
   is rejected: the page then tries its next way rather than say the
   clipboard is empty. */
final class ShellClipboard: NSObject, WKScriptMessageHandlerWithReply {

    static let textType = "public.utf8-plain-text"
    static let htmlType = "public.html"

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.securityOrigin.protocol == DeskViewController.appScheme,
              let body = message.body as? [String: Any],
              let op = body["op"] as? String else {
            replyHandler(nil, "not available here")
            return
        }
        let board = UIPasteboard.general
        switch op {
        case "read":
            let hasHTML = board.contains(pasteboardTypes: [ShellClipboard.htmlType])
            guard board.hasStrings || board.hasURLs || hasHTML else {
                replyHandler(["text": "", "html": ""], nil)
                return
            }
            var text = board.string ?? ""
            if text.isEmpty, let url = board.url {
                text = url.absoluteString        // a link copied on its own
            }
            var html = ""
            if hasHTML, let data = board.data(forPasteboardType: ShellClipboard.htmlType) {
                html = String(decoding: data, as: UTF8.self)
            }
            if text.isEmpty && html.isEmpty {
                replyHandler(nil, "the clipboard was not shared")
                return
            }
            replyHandler(["text": text, "html": html], nil)
        case "write":
            let text = body["text"] as? String ?? ""
            let html = body["html"] as? String ?? ""
            var item: [String: Any] = [ShellClipboard.textType: text]
            if !html.isEmpty {
                item[ShellClipboard.htmlType] = Data(html.utf8)
            }
            board.setItems([item], options: [:])
            replyHandler(true, nil)
        default:
            replyHandler(nil, "unknown request")
        }
    }
}
