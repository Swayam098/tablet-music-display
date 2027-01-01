package app.musicdisplay;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.media.AudioManager;
import android.os.Bundle;
import android.os.Handler;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.util.ArrayDeque;
import java.util.Deque;

/** Shows the music display full screen, keeps the screen on, and lets it set the media volume. */
public class MainActivity extends Activity {
    static final String HOME = "https://swayam098.github.io/tablet-music-display/";
    private final Handler handler = new Handler();
    private final Runnable retry = new Runnable() { @Override public void run() { if (web != null) web.loadUrl(HOME); } };
    /** True while the display's own page is open. The sign-in pages get no access to the tablet. */
    static volatile boolean ours;
    WebView web;
    TabletSpotify spotify;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        rememberCrashes();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(16, 16, 16));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setUserAgentString(plainAgent(s.getUserAgentString()));
        web.addJavascriptInterface(new Volume((AudioManager) getSystemService(Context.AUDIO_SERVICE)), "tabletVolume");
        spotify = new TabletSpotify(this, web);
        web.addJavascriptInterface(spotify, "tabletSpotify");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        setContentView(web);
        ours = true;
        web.loadUrl(HOME);
    }

    /** In-app browsers add "Version/4.0", which makes Spotify's player take this for Safari 4 and fail. The "wv" mark stays. */
    static String plainAgent(String agent) { return agent == null ? null : agent.replaceFirst("Version/[0-9.]+ ", ""); }

    /** The last few errors the page reported, for its "Check for problems" screen. Link details are cut, as they can hold keys. */
    static final Deque<String> errors = new ArrayDeque<String>();
    static void note(String message) {
        String m = message.replaceAll("\\?[^\\s\"')]*", "?").replaceAll("[A-Za-z0-9_-]{40,}", "...");
        synchronized (errors) {
            errors.addFirst(m.length() > 180 ? m.substring(0, 180) : m);
            while (errors.size() > 8) errors.removeLast();
        }
    }

    /** If the app ever stops by surprise, keep the reason for the "Check for problems" screen of the next start. */
    private void rememberCrashes() {
        final SharedPreferences kept = getSharedPreferences("crash", MODE_PRIVATE);
        String last = kept.getString("last", null);
        if (last != null) { note("Last stop: " + last); kept.edit().remove("last").apply(); }
        final Thread.UncaughtExceptionHandler before = Thread.getDefaultUncaughtExceptionHandler();
        if (before instanceof Recorder) return;
        Thread.setDefaultUncaughtExceptionHandler(new Recorder(kept, before));
    }
    static String shortTrace(Throwable e) {
        Throwable root = e;
        while (root.getCause() != null && root.getCause() != root) root = root.getCause();
        StringBuilder b = new StringBuilder(root.getClass().getSimpleName() + " " + root.getMessage());
        for (int i = 0; i < Math.min(3, root.getStackTrace().length); i++) { StackTraceElement s = root.getStackTrace()[i]; b.append(" @").append(s.getClassName().replaceAll(".*[.]", "")).append('.').append(s.getMethodName()); }
        return b.toString();
    }
    private static class Recorder implements Thread.UncaughtExceptionHandler {
        private final SharedPreferences kept; private final Thread.UncaughtExceptionHandler next;
        Recorder(SharedPreferences k, Thread.UncaughtExceptionHandler n) { kept = k; next = n; }
        @Override public void uncaughtException(Thread t, Throwable e) {
            try { kept.edit().putString("last", shortTrace(e)).commit(); } catch (Throwable ignored) { /* stopping anyway */ }
            if (next != null) next.uncaughtException(t, e);
        }
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override protected void onDestroy() {
        handler.removeCallbacks(retry);
        if (spotify != null) spotify.close();
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
    /** Back steps out of the Spotify sign-in pages, and otherwise does nothing. */
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); }

    /** Camera, microphone and the like stay refused, as Android does by default. */
    static class Chrome extends WebChromeClient {
        @Override public boolean onConsoleMessage(ConsoleMessage c) {
            if (c.messageLevel() == ConsoleMessage.MessageLevel.ERROR) note(c.message());
            return true;
        }
    }

    private class Client extends WebViewClient {
        @Override public void onPageStarted(WebView view, String url, Bitmap icon) { ours = url != null && url.startsWith(HOME); }
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest r) {
            return !"https".equals(r.getUrl().getScheme()); // stay in this window; ignore links to other apps
        }
        @Override public void onReceivedError(WebView view, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame()) { note("No answer from " + r.getUrl() + " " + e.getDescription()); return; }
            view.loadData("<body style='background:#101010;color:#ccc;font:24px sans-serif;text-align:center;padding-top:38vh'>Waiting for the Wi-Fi</body>", "text/html", "utf-8");
            handler.removeCallbacks(retry);
            handler.postDelayed(retry, 8000);
        }
        @Override public void onReceivedHttpError(WebView view, WebResourceRequest r, WebResourceResponse a) {
            note(a.getStatusCode() + " " + r.getMethod() + " " + r.getUrl());
        }
        /** An old tablet can run out of memory and lose the page. Start it again instead of crashing. */
        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail d) {
            recreate();
            return true;
        }
    }

    /** All that the web page can reach: this app's version, its recent errors, and the media volume from 0 to 100. */
    static class Volume {
        private final AudioManager audio;
        Volume(AudioManager a) { audio = a; }
        @JavascriptInterface public int appVersion() { return 8; }
        @JavascriptInterface public String lastErrors() {
            if (!ours) return "";
            StringBuilder b = new StringBuilder();
            synchronized (errors) { for (String e : errors) b.append(e).append('\n'); }
            return b.toString();
        }
        @JavascriptInterface public int getAudioVolume(int stream) {
            if (!ours) return -1;
            return Math.round(100f * audio.getStreamVolume(AudioManager.STREAM_MUSIC) / audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        }
        @JavascriptInterface public void setAudioVolume(int level, int stream) {
            if (!ours) return;
            int max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
            audio.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(Math.max(0, Math.min(100, level)) * max / 100f), 0);
        }
    }
}
