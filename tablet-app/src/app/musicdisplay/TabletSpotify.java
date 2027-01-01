package app.musicdisplay;

import android.app.Activity;
import android.os.Handler;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.spotify.android.appremote.api.ConnectionParams;
import com.spotify.android.appremote.api.Connector;
import com.spotify.android.appremote.api.PlayerApi;
import com.spotify.android.appremote.api.SpotifyAppRemote;
import com.spotify.protocol.client.CallResult;
import com.spotify.protocol.client.ErrorCallback;
import com.spotify.protocol.client.Subscription;
import com.spotify.protocol.types.Empty;
import com.spotify.protocol.types.PlayerState;
import org.json.JSONObject;

/**
 * Lets the page drive the Spotify app on this tablet through Spotify's App Remote kit.
 * The page can only play, queue, resume and skip. Each call is answered through window.Remote in the page.
 */
class TabletSpotify {
    static final String CLIENT_ID = "52fc2795ec75422b8923e271b0bb80ad"; // public, the same as in config.js. Used if the page names none
    private final Activity activity;
    private final WebView web;
    private final Handler main = new Handler();
    private SpotifyAppRemote remote;
    private boolean closed;

    TabletSpotify(Activity a, WebView w) { activity = a; web = w; }

    static boolean good(String uri) { return uri != null && uri.length() < 200 && uri.matches("spotify:[A-Za-z0-9:_.%-]+"); }

    /** Connects to the Spotify app, starting it if needed. With ask, Spotify may show its "Agree" screen. */
    @JavascriptInterface public void connect(int id, boolean ask) { connectAs(id, ask, CLIENT_ID); }

    /** The same, with the Client ID of the Spotify developer app that this person set up. */
    @JavascriptInterface public void connectAs(final int id, final boolean ask, String client) {
        if (!MainActivity.ours) return;
        final String owner = client != null && client.matches("[0-9a-f]{32}") ? client : CLIENT_ID;
        main.post(new Runnable() { @Override public void run() {
            if (closed) return;
            if (remote != null && remote.isConnected()) { answer(id, true, ""); return; }
            try {
                ConnectionParams p = new ConnectionParams.Builder(owner).setRedirectUri(MainActivity.HOME).showAuthView(ask).build();
                SpotifyAppRemote.connect(activity, p, new Connector.ConnectionListener() {
                    private boolean told;
                    @Override public void onConnected(SpotifyAppRemote r) {
                        if (closed) { SpotifyAppRemote.disconnect(r); return; }
                        if (remote == r) return; // the kit can say so again when the sign-in state changes
                        remote = r; told = true; listen(r); answer(id, true, "");
                    }
                    @Override public void onFailure(Throwable e) {
                        remote = null;
                        if (!told) { told = true; answer(id, false, words(e)); } else tell("lost", words(e));
                    }
                });
            } catch (Throwable e) { answer(id, false, words(e)); }
        } });
    }

    /** One of: play, queue, at (album or playlist, position), resume, next, here. */
    @JavascriptInterface public void run(final int id, final String what, final String uri, final int number) {
        if (!MainActivity.ours) return;
        main.post(new Runnable() { @Override public void run() {
            if (remote == null || !remote.isConnected()) { answer(id, false, "SpotifyDisconnectedException not connected"); return; }
            if (("play".equals(what) || "queue".equals(what) || "at".equals(what)) && !good(uri)) { answer(id, false, "not a Spotify address"); return; }
            try {
                PlayerApi p = remote.getPlayerApi();
                CallResult<Empty> c = "play".equals(what) ? p.play(uri) : "queue".equals(what) ? p.queue(uri)
                    : "at".equals(what) ? p.skipToIndex(uri, number) : "resume".equals(what) ? p.resume()
                    : "next".equals(what) ? p.skipNext() : "here".equals(what) ? remote.getConnectApi().connectSwitchToLocalDevice() : null;
                if (c == null) { answer(id, false, "unknown command"); return; }
                c.setResultCallback(new CallResult.ResultCallback<Empty>() { @Override public void onResult(Empty e) { answer(id, true, ""); } });
                c.setErrorCallback(new ErrorCallback() { @Override public void onError(Throwable e) { answer(id, false, words(e)); } });
            } catch (Throwable e) { answer(id, false, words(e)); }
        } });
    }

    private void listen(SpotifyAppRemote r) {
        r.getPlayerApi().subscribeToPlayerState().setEventCallback(new Subscription.EventCallback<PlayerState>() {
            private String last = "";
            @Override public void onEvent(PlayerState s) {
                String now = (s.track == null ? "" : s.track.uri) + (s.isPaused ? " paused" : " playing");
                if (now.equals(last)) return;
                last = now; tell("state", now);
            }
        });
    }

    static String words(Throwable e) { return e == null ? "unknown" : e.getClass().getSimpleName() + " " + e.getMessage(); }

    private void answer(int id, boolean ok, String text) { script("answer(" + id + "," + ok + "," + JSONObject.quote(text) + ")"); }
    private void tell(String kind, String text) { script("event(" + JSONObject.quote(kind) + "," + JSONObject.quote(text) + ")"); }
    private void script(String call) { if (!closed) web.evaluateJavascript("window.Remote&&Remote." + call, null); }

    void close() { closed = true; if (remote != null) SpotifyAppRemote.disconnect(remote); remote = null; }
}
