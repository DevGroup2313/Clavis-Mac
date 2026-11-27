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
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

/* @@NAME@@ for Fire tablet and Android, made the way Carpe Diem's tablet app is: one web view holding the page the app
   carries (assets/@@FILE@@.html), served from the app itself at a fixed secure address
   (https://appassets.androidplatform.net), so the library you keep persists on the tablet and the online sources
   answer as they do in a browser. Other sites open in the tablet's browser, never inside the app. Saving a file
   (BibTeX, RIS, the library) asks where to put it. */
public class MainActivity extends Activity {
    private static final String HOME = "appassets.androidplatform.net";
    private WebView web;
    private ValueCallback<Uri[]> filePathCallback;
    private static final int MIC_REQUEST = 4207;
    private PermissionRequest pendingMic = null;
    private static final int FILE_CHOOSER_REQUEST = 4711;
    private static final int SAVE_FILE_REQUEST = 4712;
    private String pendingSaveB64;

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

            /* a link to another site goes to the tablet's browser; the app's own pages stay here */
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (u != null && HOME.equals(u.getHost())) return false;
                openOutside(u);
                return true;
            }
        });
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl("https://" + HOME + "/assets/@@FILE@@.html");
        setContentView(web);
    }

    private void openOutside(Uri u) {
        if (u == null) return;
        String sc = u.getScheme();
        if (sc == null || !(sc.equals("https") || sc.equals("http") || sc.equals("mailto"))) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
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

    /* Back goes back a page inside the app (the search's own Back), and leaves only from the first page */
    @Override
    public void onBackPressed() {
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
