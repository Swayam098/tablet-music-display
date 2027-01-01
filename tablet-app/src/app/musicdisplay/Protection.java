package app.musicdisplay;

import android.media.MediaDrm;
import android.media.NotProvisionedException;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.UUID;

/**
 * Protected music needs a certificate that Android gives each app once. Browsers fetch their own.
 * An in-app page may not get one, so ask for it here, the way Android's documentation describes.
 */
class Protection {
    static final UUID WIDEVINE = new UUID(0xEDEF8BA979D64ACEL, 0xA3C827DCD51D21EDL);
    static volatile String status = "not checked";

    /** Returns true if a certificate was fetched just now. Uses the network, so not for the main thread. */
    static boolean prepare() {
        MediaDrm drm = null;
        try {
            drm = new MediaDrm(WIDEVINE);
            String level = drm.getPropertyString("securityLevel");
            if (opens(drm)) { status = "ready, " + level; return false; }
            status = "fetching the certificate, " + level;
            MediaDrm.ProvisionRequest ask = drm.getProvisionRequest();
            drm.provideProvisionResponse(post(address(ask.getDefaultUrl(), ask.getData())));
            boolean ok = opens(drm);
            status = (ok ? "ready after fetching the certificate, " : "certificate fetched but still refused, ") + level;
            return ok;
        } catch (Throwable e) {
            status = "failed: " + e.getClass().getSimpleName() + " " + e.getMessage();
            return false;
        } finally {
            if (drm != null) drm.release();
        }
    }

    private static boolean opens(MediaDrm drm) throws Exception {
        try { drm.closeSession(drm.openSession()); return true; } catch (NotProvisionedException e) { return false; }
    }

    static String address(String url, byte[] data) throws Exception {
        return url + "&signedRequest=" + new String(data, "UTF-8");
    }

    private static byte[] post(String address) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
        try {
            c.setConnectTimeout(10000); c.setReadTimeout(10000);
            c.setRequestMethod("POST"); c.setDoOutput(true); c.setFixedLengthStreamingMode(0);
            c.getOutputStream().close();
            if (c.getResponseCode() != 200) throw new Exception("certificate server answered " + c.getResponseCode());
            InputStream in = c.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream(); byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return out.toByteArray();
        } finally { c.disconnect(); }
    }
}
