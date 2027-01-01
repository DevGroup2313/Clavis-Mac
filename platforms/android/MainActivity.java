/*
   @@NAME_UPPER@@  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
   NO LICENCE IS GRANTED. No copying, adaptation, redistribution, reverse
   engineering or commercial use without the author's written permission.
   See LICENCE.txt. Every distributed copy carries a build marker.
*/
package @@ANDROID_ID@@;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.os.Build;
import android.webkit.PermissionRequest;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import java.io.OutputStream;
import android.content.res.Configuration;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;
import androidx.webkit.Profile;
import androidx.webkit.ProfileStore;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import android.graphics.drawable.GradientDrawable;
import android.widget.Toast;

/* @@NAME@@ for Fire tablet and Android, made the way Carpe Diem's tablet app is: one web view holding the page the app
   carries (assets/@@FILE@@.html), served from the app itself at a fixed secure address
   (https://appassets.androidplatform.net), so the library you keep persists on the tablet and the online sources
   answer as they do in a browser. Saving a file (BibTeX, RIS, the library) asks where to put it.
   Build 139, her words (28 November 2026): "I want Clavis to have its own browser, please build one for the app. I don't like being
   redirected to safari to view the results of my searches." Other sites open in Clavis's own browser, a view of its own over the
   app with its toolbar (close, back, forward, reload, the page's title, share, the tablet's browser); the tablet's Back goes back a
   page in it, then closes it. Display's "Pages you open" sends them to the tablet's browser instead. The page in it is given
   nothing of the app: no bridge, no files.
   Build 208: Travel's fare sites open in a private view where the tablet's web view keeps profiles apart (its MULTI_PROFILE
   feature): a profile of its own, made new each time, so the view shares no cookies, storage or cache with Clavis or with the
   ordinary view; when it closes, its cookies and storage are cleared and the profile is deleted (and any left over is deleted at
   the next start). Where the web view cannot, the page is told so (canPrivate) and the site opens as usual. */
public class MainActivity extends Activity {
    private static final String HOME = "appassets.androidplatform.net";
    private WebView web;
    private ValueCallback<Uri[]> filePathCallback;
    private static final int MIC_REQUEST = 4207;
    private PermissionRequest pendingMic = null;
    private static final int FILE_CHOOSER_REQUEST = 4711;
    private static final int SAVE_FILE_REQUEST = 4712;
    private String pendingSaveB64;
    private FrameLayout root;
    private LinearLayout browserBox;
    private WebView browserWeb;
    private TextView browserTitle;
    private Button browserBack, browserFwd;
    private boolean pagesInside = true;
    private String browserLang = "en";
    /* build 208: the private view */
    private static final String PRIVATE_PREFIX = "clavis-private-";
    private volatile boolean profilesOk = false;
    private boolean browserPrivate = false;
    private String browserProfile = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setSupportMultipleWindows(false);
        s.setTextZoom(100);
        web.setBackgroundColor(Color.parseColor("@@BG@@"));
        // the owner's rule for every app in the family: no scroll bar is ever drawn; everything still scrolls
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.addJavascriptInterface(new Bridge(), "CarpeNative");
        web.setWebChromeClient(new WebChromeClient() {
            // build 130: Scriba listens through the microphone: granted to the app's own page only, and only once the tablet has agreed
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Uri origin = request.getOrigin();
                        boolean own = origin != null && HOME.equals(origin.getHost());
                        boolean audioOnly = true;
                        for (String r : request.getResources()) if (!PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) audioOnly = false;
                        if (!own || !audioOnly) { request.deny(); return; }
                        if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                            request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                            return;
                        }
                        if (pendingMic != null) pendingMic.deny();
                        pendingMic = request;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC_REQUEST);
                    }
                });
            }
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                filePathCallback = callback;
                try {
                    Intent intent = params.createIntent();
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    startActivityForResult(intent, FILE_CHOOSER_REQUEST);
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
                return true;
            }
        });
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            /* a link to another site opens in Clavis's own browser (build 139), or the tablet's if Display says so; the app's own
               pages stay here */
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (u != null && HOME.equals(u.getHost())) return false;
                if (pagesInside && isWeb(u)) openBrowser(u.toString());
                else openOutside(u);
                return true;
            }
        });
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl("https://" + HOME + "/assets/@@FILE@@.html");
        root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        try { profilesOk = WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE); } catch (Throwable t) { profilesOk = false; }
        sweepPrivate();
        if (savedInstanceState == null) handleLink(getIntent());
    }

    /* ------------------------------------------------ build 164: Clavis as the tablet's browser
       Her words (30 November 2026): "I want Clavis to eventually replace Safari, DuckDuckGo and Chrome as my default browser ... I want my
       devices to recognise it and ask me if I want to make Clavis my main web browser". The tablet knows Clavis as a web browser
       (AndroidManifest.xml); asked from the page, it puts up its own question (Android 10 and later: the browser role), or opens its
       Default apps where it has no such question (Fire OS 7); a link any app hands Clavis opens in Clavis's own browser. */

    private static final int ROLE_REQUEST = 4713;

    private boolean isDefaultBrowser() {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                android.app.role.RoleManager rm = getSystemService(android.app.role.RoleManager.class);
                if (rm != null && rm.isRoleAvailable(android.app.role.RoleManager.ROLE_BROWSER))
                    return rm.isRoleHeld(android.app.role.RoleManager.ROLE_BROWSER);
            }
            Intent v = new Intent(Intent.ACTION_VIEW, Uri.parse("https://example.org/"));
            android.content.pm.ResolveInfo ri = getPackageManager().resolveActivity(v, PackageManager.MATCH_DEFAULT_ONLY);
            return ri != null && ri.activityInfo != null && getPackageName().equals(ri.activityInfo.packageName);
        } catch (Exception e) {
            return false;
        }
    }

    private String askToBeBrowser() {
        if (Build.VERSION.SDK_INT >= 29) {
            try {
                android.app.role.RoleManager rm = getSystemService(android.app.role.RoleManager.class);
                if (rm != null && rm.isRoleAvailable(android.app.role.RoleManager.ROLE_BROWSER)
                        && !rm.isRoleHeld(android.app.role.RoleManager.ROLE_BROWSER)) {
                    startActivityForResult(rm.createRequestRoleIntent(android.app.role.RoleManager.ROLE_BROWSER), ROLE_REQUEST);
                    return "role";
                }
            } catch (Exception ignored) {
            }
        }
        if (Build.VERSION.SDK_INT >= 24) {
            try {
                startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS));
                return "settings";
            } catch (Exception ignored) {
            }
        }
        try {
            startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS));
            return "settings";
        } catch (Exception e) {
            return "";
        }
    }

    /* a web link handed to Clavis by another app opens in Clavis's own browser, over the app */
    private void handleLink(Intent i) {
        if (i == null || !Intent.ACTION_VIEW.equals(i.getAction())) return;
        Uri u = i.getData();
        if (!isWeb(u)) return;
        openBrowser(u.toString());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleLink(intent);
    }

    @Override
    protected void onResume() {
        super.onResume();
        /* back from the tablet's Default apps (or its question), the page looks again whether Clavis is the browser */
        tellPage("window.LV&&LV.emit&&LV.emit('defaultbrowser')");
    }

    private void tellPage(String js) {
        try {
            if (web != null) web.evaluateJavascript(js, null);
        } catch (Exception ignored) {
        }
    }

    /* ------------------------------------------------ Clavis's own browser (build 139) */

    private static boolean isWeb(Uri u) {
        if (u == null) return false;
        String sc = u.getScheme();
        return sc != null && (sc.equals("https") || sc.equals("http"));
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private boolean night() {
        int m = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return m == Configuration.UI_MODE_NIGHT_YES;
    }

    /* build 224: the browser's own words in the language the page is shown in, in this order; a line a language lacks is said in English */
    private static final String[] LANGS = { "en", "fr", "ht", "es", "pt", "it", "nl", "de" };

    private String words(String... w) {
        for (int i = 1; i < LANGS.length && i < w.length; i++) if (LANGS[i].equals(browserLang)) return w[i];
        return w[0];
    }

    private static String knownLang(String lang) {
        for (String l : LANGS) if (l.equals(lang)) return l;
        return "en";
    }

    private Button browserKey(String glyph, String label, int ink, View.OnClickListener l) {
        Button b = new Button(this);
        b.setText(glyph);
        b.setContentDescription(label);
        b.setTextColor(ink);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20);
        b.setAllCaps(false);
        b.setBackgroundColor(Color.TRANSPARENT);
        b.setMinWidth(dp(44));
        b.setMinimumWidth(dp(44));
        b.setMinHeight(dp(44));
        b.setMinimumHeight(dp(44));
        b.setPadding(dp(8), 0, dp(8), 0);
        b.setOnClickListener(l);
        return b;
    }

    private void buildBrowser() {
        boolean n = night();
        int face = Color.parseColor(n ? "#1f1825" : "#fbfaf5");
        int ink = Color.parseColor(n ? "#d4bde2" : "#61386a");
        int rule = Color.parseColor(n ? "#3a2f42" : "#e6dde7");
        browserBox = new LinearLayout(this);
        browserBox.setOrientation(LinearLayout.VERTICAL);
        browserBox.setBackgroundColor(face);
        browserBox.setClickable(true);
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(4), dp(2), dp(4), dp(2));
        bar.setBackgroundColor(face);
        bar.addView(browserKey("\u2715", words("Close", "Fermer", "Fèmen", "Cerrar", "Fechar", "Chiudi", "Sluiten", "Schließen"), ink, new View.OnClickListener() {
            @Override public void onClick(View v) { closeBrowser(); }
        }));
        browserBack = browserKey("\u2039", words("Back", "Retour", "Retou", "Atrás", "Voltar", "Indietro", "Terug", "Zurück"), ink, new View.OnClickListener() {
            @Override public void onClick(View v) { if (browserWeb != null && browserWeb.canGoBack()) browserWeb.goBack(); }
        });
        browserFwd = browserKey("\u203A", words("Forward", "Avancer", "Avanse", "Adelante", "Avançar", "Avanti", "Vooruit", "Vorwärts"), ink, new View.OnClickListener() {
            @Override public void onClick(View v) { if (browserWeb != null && browserWeb.canGoForward()) browserWeb.goForward(); }
        });
        bar.addView(browserBack);
        bar.addView(browserFwd);
        bar.addView(browserKey("\u21BB", words("Reload", "Actualiser", "Rechaje", "Volver a cargar", "Recarregar", "Ricarica", "Opnieuw laden", "Neu laden"), ink, new View.OnClickListener() {
            @Override public void onClick(View v) { if (browserWeb != null) browserWeb.reload(); }
        }));
        if (browserPrivate) bar.addView(privateMark(n, ink));
        browserTitle = new TextView(this);
        browserTitle.setSingleLine(true);
        browserTitle.setEllipsize(TextUtils.TruncateAt.END);
        browserTitle.setTextColor(ink);
        browserTitle.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        browserTitle.setTypeface(android.graphics.Typeface.SERIF);
        browserTitle.setGravity(Gravity.CENTER);
        browserTitle.setPadding(dp(6), 0, dp(6), 0);
        bar.addView(browserTitle, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        bar.addView(browserKey("\u2934", words("Share", "Partager", "Pataje", "Compartir", "Compartilhar", "Condividi", "Delen", "Teilen"), ink, new View.OnClickListener() {
            @Override public void onClick(View v) {
                if (browserWeb == null || browserWeb.getUrl() == null) return;
                try {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    send.putExtra(Intent.EXTRA_TEXT, browserWeb.getUrl());
                    startActivity(Intent.createChooser(send, words("Share", "Partager", "Pataje", "Compartir", "Compartilhar", "Condividi", "Delen", "Teilen")));
                } catch (Exception ignored) {
                }
            }
        }));
        bar.addView(browserKey("\u2197", words("Open in your browser", "Ouvrir dans votre navigateur", "Louvri l nan navigatè w",
                "Abrir en tu navegador", "Abrir no seu navegador", "Apri nel tuo browser", "In je browser openen", "In deinem Browser öffnen"), ink,
                new View.OnClickListener() {
            @Override public void onClick(View v) {
                if (browserWeb != null && browserWeb.getUrl() != null) openOutside(Uri.parse(browserWeb.getUrl()));
            }
        }));
        View line = new View(this);
        line.setBackgroundColor(rule);
        browserWeb = new WebView(this);
        if (browserPrivate) {
            /* build 208: a profile of its own, given before anything else is asked of the view, as the library requires */
            try {
                browserProfile = PRIVATE_PREFIX + System.currentTimeMillis();
                ProfileStore.getInstance().getOrCreateProfile(browserProfile);
                WebViewCompat.setProfile(browserWeb, browserProfile);
            } catch (Throwable t) {
                browserProfile = null;
                browserPrivate = false;
                try { browserWeb.destroy(); } catch (Throwable ignored) { }
                browserWeb = null;
                browserBox = null;
                Toast.makeText(this, words("A private view could not be opened; the page opens as usual.",
                        "Une vue privée n’a pas pu s’ouvrir ; la page s’ouvre comme d’habitude.",
                        "Yon vi prive pa t ka louvri; paj la louvri kòm dabitid.",
                        "No se ha podido abrir una vista privada; la página se abre como siempre.",
                        "Não foi possível abrir uma visualização privada; a página abre como de costume.",
                        "Non è stato possibile aprire una vista privata; la pagina si apre come al solito.",
                        "Er kon geen privéweergave worden geopend; de pagina opent zoals gewoonlijk.",
                        "Eine private Ansicht ließ sich nicht öffnen; die Seite öffnet sich wie gewohnt."), Toast.LENGTH_LONG).show();
                buildBrowser();
                return;
            }
        }
        WebSettings s = browserWeb.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setSupportMultipleWindows(false);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        browserWeb.setBackgroundColor(Color.WHITE);
        browserWeb.setWebViewClient(new WebViewClientCompat() {
            /* a page's links stay in Clavis's browser; mail and other kinds go to the tablet */
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (isWeb(u)) return false;
                openOutside(u);
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                paintBrowserBar();
            }
        });
        browserWeb.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onReceivedTitle(WebView view, String title) {
                paintBrowserBar();
            }
        });
        browserBox.addView(bar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        browserBox.addView(line, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, Math.max(1, dp(1) / 2)));
        browserBox.addView(browserWeb, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        root.addView(browserBox, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void paintBrowserBar() {
        if (browserWeb == null || browserTitle == null) return;
        String t = browserWeb.getTitle(), u = browserWeb.getUrl(), host = "";
        try { if (u != null) host = Uri.parse(u).getHost(); } catch (Exception ignored) { }
        browserTitle.setText(t != null && t.length() > 0 && !t.equals(u) ? t : (host == null ? "" : host));
        boolean b = browserWeb.canGoBack(), f = browserWeb.canGoForward();
        browserBack.setEnabled(b);
        browserBack.setAlpha(b ? 1f : 0.35f);
        browserFwd.setEnabled(f);
        browserFwd.setAlpha(f ? 1f : 0.35f);
    }

    /* build 208: the mark of a private view, a small capsule before the title: by day wisteria on a pale wisteria, by night lilac on
       a deep aubergine */
    private View privateMark(boolean n, int ink) {
        TextView t = new TextView(this);
        t.setText(words("Private", "Privé", "Prive", "Privada", "Privada", "Privata", "Privé", "Privat"));
        t.setContentDescription(words("Private: nothing of this page is kept", "Privé : rien de cette page n’est gardé",
                "Prive: anyen nan paj sa a pa kenbe", "Privada: no se guarda nada de esta página", "Privada: nada desta página é guardado",
                "Privata: di questa pagina non si conserva nulla", "Privé: van deze pagina wordt niets bewaard",
                "Privat: Von dieser Seite wird nichts aufbewahrt"));
        t.setTextColor(ink);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        t.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        t.setPadding(dp(10), dp(3), dp(10), dp(3));
        GradientDrawable g = new GradientDrawable();
        g.setColor(Color.parseColor(n ? "#3a2c45" : "#f0e4f2"));
        g.setStroke(Math.max(1, dp(1) / 2), Color.parseColor(n ? "#5a4668" : "#dccbe0"));
        g.setCornerRadius(dp(11));
        t.setBackground(g);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(dp(4), 0, dp(2), 0);
        t.setLayoutParams(lp);
        return t;
    }

    private void openBrowser(String url) { openBrowser(url, false); }

    private void openBrowser(String url, boolean priv) {
        if (root == null) return;
        if (priv && !profilesOk) priv = false;
        /* a page asked for the other way (private, or not) takes a view of its own: the one open gives way */
        if (browserBox != null && browserPrivate != priv) closeBrowser();
        if (browserBox == null) {
            browserPrivate = priv;
            buildBrowser();
        }
        browserBox.setVisibility(View.VISIBLE);
        browserBox.bringToFront();
        browserWeb.loadUrl(url);
        paintBrowserBar();
    }

    private void closeBrowser() {
        if (browserBox == null) return;
        root.removeView(browserBox);
        try {
            browserWeb.stopLoading();
            browserWeb.destroy();
        } catch (Exception ignored) {
        }
        browserBox = null;
        browserWeb = null;
        browserTitle = null;
        final String gone = browserProfile;
        browserProfile = null;
        browserPrivate = false;
        if (gone != null) {
            /* build 208: nothing of the private view is kept: its cookies and storage now, then the profile itself (once the closed
               view has let it go; whatever is still held is deleted a moment later, or at the next start) */
            try {
                Profile p = ProfileStore.getInstance().getProfile(gone);
                if (p != null) {
                    p.getCookieManager().removeAllCookies(null);
                    p.getWebStorage().deleteAllData();
                }
            } catch (Throwable ignored) {
            }
            root.postDelayed(new Runnable() {
                @Override public void run() { sweepPrivate(); }
            }, 1500);
        }
    }

    /* build 208: every private profile not in use is deleted */
    private void sweepPrivate() {
        if (!profilesOk) return;
        try {
            ProfileStore store = ProfileStore.getInstance();
            for (String name : store.getAllProfileNames()) {
                if (name.startsWith(PRIVATE_PREFIX) && !name.equals(browserProfile)) {
                    try { store.deleteProfile(name); } catch (Throwable ignored) { }
                }
            }
        } catch (Throwable ignored) {
        }
    }

    private void openOutside(Uri u) {
        if (u == null) return;
        String sc = u.getScheme();
        if (sc == null || !(sc.equals("https") || sc.equals("http") || sc.equals("mailto"))) return;
        try {
            Intent v = new Intent(Intent.ACTION_VIEW, u);
            if (isWeb(u) && isDefaultBrowser()) {
                /* build 164: Clavis is the tablet's browser now, so "your browser" is one of the others, chosen there and then; never Clavis
                   itself, which would only bring the page back here */
                java.util.List<android.content.pm.ResolveInfo> all = getPackageManager().queryIntentActivities(v,
                        Build.VERSION.SDK_INT >= 23 ? PackageManager.MATCH_ALL : 0);
                java.util.ArrayList<android.content.ComponentName> mine = new java.util.ArrayList<>();
                int others = 0;
                for (android.content.pm.ResolveInfo ri : all) {
                    if (ri.activityInfo == null) continue;
                    if (getPackageName().equals(ri.activityInfo.packageName))
                        mine.add(new android.content.ComponentName(ri.activityInfo.packageName, ri.activityInfo.name));
                    else others++;
                }
                if (others == 0) return;
                Intent ch = Intent.createChooser(v, words("Open with", "Ouvrir avec", "Louvri avèk", "Abrir con", "Abrir com", "Apri con", "Openen met", "Öffnen mit"));
                if (Build.VERSION.SDK_INT >= 24) ch.putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, mine.toArray(new android.content.ComponentName[0]));
                startActivity(ch);
                return;
            }
            startActivity(v);
        } catch (Exception ignored) {
        }
    }

    public class Bridge {
        /** Whether the tablet is set to dark, for Display's Auto (build 112). The web view alone always says light here. */
        @JavascriptInterface
        public boolean isNight() {
            int m = getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK;
            return m == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        }

        @JavascriptInterface
        public boolean saveFile(final String name, final String mime, final String b64) {
            pendingSaveB64 = b64;
            final String type = (mime == null || mime.length() == 0) ? "application/octet-stream" : mime;
            final String fname = (name == null || name.length() == 0) ? "@@FILE@@-export.txt" : name;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                        intent.addCategory(Intent.CATEGORY_OPENABLE);
                        intent.setType(type);
                        intent.putExtra(Intent.EXTRA_TITLE, fname);
                        startActivityForResult(intent, SAVE_FILE_REQUEST);
                    } catch (Exception e) {
                        pendingSaveB64 = null;
                    }
                }
            });
            return true;
        }

        /* build 139: a page opens in Clavis's own browser (above) */
        @JavascriptInterface
        public boolean browse(final String url, final String lang) {
            final Uri u = Uri.parse(url == null ? "" : url);
            if (!isWeb(u)) return false;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    browserLang = knownLang(lang);
                    openBrowser(u.toString());
                }
            });
            return true;
        }

        /* build 208: Travel's fare sites in the private view, where this tablet's web view can keep one apart */
        @JavascriptInterface
        public boolean canPrivate() {
            return profilesOk;
        }

        @JavascriptInterface
        public boolean browsePrivate(final String url, final String lang) {
            final Uri u = Uri.parse(url == null ? "" : url);
            if (!isWeb(u) || !profilesOk) return false;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    browserLang = knownLang(lang);
                    openBrowser(u.toString(), true);
                }
            });
            return true;
        }

        /* build 224: Iter, the VPN app, where it is on this tablet: Travel's key opens it at a country (two letters, nothing else), and it
           connects only when a person presses its globe. Without Iter Travel shows no key. */
        @JavascriptInterface
        public boolean iterHere() {
            try { return new Intent(Intent.ACTION_VIEW, Uri.parse("iter:US")).resolveActivity(getPackageManager()) != null; }
            catch (RuntimeException e) { return false; }
        }

        @JavascriptInterface
        public boolean iterOpen(final String country) {
            final String code = country == null ? "" : country.toUpperCase(java.util.Locale.ROOT);
            if (!code.matches("[A-Z]{2}") || !iterHere()) return false;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("iter:" + code)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
                    catch (RuntimeException e) { /* Iter was removed a moment ago */ }
                }
            });
            return true;
        }

        /* Display's "Pages you open": in Clavis, or in the tablet's browser */
        @JavascriptInterface
        public void pages(final String mode) {
            pagesInside = !"outside".equals(mode);
        }

        @JavascriptInterface
        public boolean openUrl(final String url) {
            runOnUiThread(new Runnable() {
                @Override public void run() { openOutside(Uri.parse(url)); }
            });
            return true;
        }

        /* The right-press menu's Paste reads the tablet's clipboard through the app, so words copied in any other app
           paste into Clavis without a keyboard (Carpe Diem build 1048). Read only when Paste is pressed; nothing is
           kept or sent anywhere. Returns {"text","html"}. */
        @JavascriptInterface
        public String clipboardRead() {
            final String[] out = { "{}" };
            final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        android.content.ClipboardManager cm = (android.content.ClipboardManager)
                                getSystemService(android.content.Context.CLIPBOARD_SERVICE);
                        String text = "", html = "";
                        if (cm != null && cm.hasPrimaryClip()) {
                            android.content.ClipData clip = cm.getPrimaryClip();
                            if (clip != null && clip.getItemCount() > 0) {
                                android.content.ClipData.Item it = clip.getItemAt(0);
                                CharSequence t = it.coerceToText(MainActivity.this);
                                if (t != null) text = t.toString();
                                String h = it.getHtmlText();
                                if (h != null) html = h;
                            }
                        }
                        org.json.JSONObject o = new org.json.JSONObject();
                        o.put("text", text);
                        o.put("html", html);
                        out[0] = o.toString();
                    } catch (Exception e) {
                        out[0] = "{}";
                    } finally {
                        done.countDown();
                    }
                }
            });
            try { done.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) { }
            return out[0];
        }

        /* The menu's Copy and Cut put the words on the tablet's clipboard, so they paste into any other app. */
        @JavascriptInterface
        public boolean clipboardWrite(final String text) {
            final boolean[] ok = { false };
            final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        android.content.ClipboardManager cm = (android.content.ClipboardManager)
                                getSystemService(android.content.Context.CLIPBOARD_SERVICE);
                        if (cm != null) {
                            cm.setPrimaryClip(android.content.ClipData.newPlainText("@@NAME@@", text == null ? "" : text));
                            ok[0] = true;
                        }
                    } catch (Exception ignored) {
                    } finally {
                        done.countDown();
                    }
                }
            });
            try { done.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) { }
            return ok[0];
        }

        /* build 164: whether Clavis is the tablet's browser; asked to make it so, the tablet puts up its own question, or its Default apps */
        @JavascriptInterface
        public String defaultBrowser(final boolean make) {
            boolean is = isDefaultBrowser();
            String via = "";
            if (make && !is) {
                final String[] v = { "" };
                final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
                runOnUiThread(new Runnable() {
                    @Override public void run() {
                        try { v[0] = askToBeBrowser(); } finally { done.countDown(); }
                    }
                });
                try { done.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) { }
                via = v[0];
            }
            return "{\"ok\":true,\"is\":" + is + ",\"platform\":\"android\",\"via\":\"" + via + "\"}";
        }

        @JavascriptInterface
        public String appInfo() {
            return "{\"app\":\"@@NAME@@\",\"build\":\"@@PASS@@\",\"shell\":\"android\"}";
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER_REQUEST) {
            if (filePathCallback != null) {
                filePathCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
                filePathCallback = null;
            }
            return;
        }
        if (requestCode == ROLE_REQUEST) {
            /* the tablet's answer: the page looks again (its Home card goes once Clavis is the browser) */
            tellPage("window.LV&&LV.emit&&LV.emit('defaultbrowser')");
            return;
        }
        if (requestCode == SAVE_FILE_REQUEST) {
            String b64 = pendingSaveB64;
            pendingSaveB64 = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null && b64 != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                    if (out != null) out.write(Base64.decode(b64, Base64.DEFAULT));
                } catch (Exception ignored) {
                }
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    /* Back goes back a page inside the app (the search's own Back), and leaves only from the first page; in Clavis's browser it
       goes back a page there, then closes it (build 139) */
    @Override
    public void onBackPressed() {
        if (browserBox != null && browserWeb != null) {
            if (browserWeb.canGoBack()) browserWeb.goBack();
            else closeBrowser();
            return;
        }
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    /** build 130: the tablet's answer about the microphone, passed on to the page that asked (Scriba) */
    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != MIC_REQUEST || pendingMic == null) return;
        PermissionRequest r = pendingMic;
        pendingMic = null;
        if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else r.deny();
    }
}
