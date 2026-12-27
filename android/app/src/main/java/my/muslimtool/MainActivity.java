package my.muslimtool;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String HOS = "syaifularis.github.io", LALUAN = "/muslimtool/", URL = "https://" + HOS + LALUAN;
    private WebView web;
    private ValueCallback<Uri[]> pilihFail;
    private GeolocationPermissions.Callback geo;
    private String geoAsal;

    private static boolean milikKita(Uri u) {
        return "https".equals(u.getScheme()) && HOS.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(LALUAN);
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setGeolocationEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Jambatan(), "MTNative");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (milikKita(r.getUrl())) return false;
                String sk = r.getUrl().getScheme();
                if ("https".equals(sk) || "http".equals(sk) || "mailto".equals(sk)) buka(new Intent(Intent.ACTION_VIEW, r.getUrl()));
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                v.loadDataWithBaseURL(null, "<meta name=viewport content='width=device-width'><body style='font:17px/1.5 sans-serif;padding:32px;background:#0f569b;color:#fff'><h2>Tiada sambungan internet</h2><p>Bukaan pertama memerlukan internet. Selepas itu aplikasi boleh digunakan tanpa internet.</p><p><a style='color:#fff;font-weight:bold' href='" + URL + "'>Cuba lagi</a></p>", "text/html", "utf-8", null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onGeolocationPermissionsShowPrompt(String asal, GeolocationPermissions.Callback cb) {
                if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) { cb.invoke(asal, true, false); return; }
                geo = cb; geoAsal = asal;
                requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION}, 1);
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pilihFail != null) pilihFail.onReceiveValue(null);
                pilihFail = cb;
                try { startActivityForResult(p.createIntent(), 2); } catch (ActivityNotFoundException e) { pilihFail = null; return false; }
                return true;
            }
        });
        if (b == null) web.loadUrl(URL); else web.restoreState(b);
    }

    private void buka(Intent i) { try { startActivity(i); } catch (ActivityNotFoundException ignored) { } }

    @Override public void onRequestPermissionsResult(int k, String[] p, int[] r) {
        if (k == 1 && geo != null) {
            boolean ok = false; for (int x : r) ok |= x == PackageManager.PERMISSION_GRANTED;
            geo.invoke(geoAsal, ok, false); geo = null;
        }
    }
    @Override protected void onActivityResult(int k, int h, Intent d) {
        if (k == 2 && pilihFail != null) { pilihFail.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(h, d)); pilihFail = null; }
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
    @Override protected void onPause() { super.onPause(); Widget.kemas(this); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    /** Fungsi yang boleh dipanggil oleh laman aplikasi sahaja; pautan lain dibuka dalam pelayar. */
    private class Jambatan {
        @JavascriptInterface public void jadual(String json) { Penggera.simpan(MainActivity.this, json); }
        @JavascriptInterface public void izin() {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 3));
        }
        @JavascriptInterface public void kongsi(String t) {
            runOnUiThread(() -> buka(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), null)));
        }
        @JavascriptInterface public void saveFile(String nama, String jenis, String isi) {
            try {
                File d = new File(getCacheDir(), "fail"); d.mkdirs();
                File f = new File(d, nama.replaceAll("[^A-Za-z0-9._-]", "_"));
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(isi.getBytes(StandardCharsets.UTF_8)); }
                Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fail", f);
                Intent i = "text/calendar".equals(jenis) ? new Intent(Intent.ACTION_VIEW).setDataAndType(u, jenis) : new Intent(Intent.ACTION_SEND).setType(jenis).putExtra(Intent.EXTRA_STREAM, u);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> buka(Intent.createChooser(i, null)));
            } catch (Exception ignored) { }
        }
    }
}
