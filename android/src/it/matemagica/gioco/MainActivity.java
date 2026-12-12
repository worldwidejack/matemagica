package it.matemagica.gioco;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.view.WindowInsets;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

/** Un solo documento locale, senza accesso a Internet o ai file del telefono. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/";
    private static final Pattern PATH = Pattern.compile("/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-][A-Za-z0-9_\\.-]*");
    private static final String POLICY = "default-src 'none'; script-src 'self'; "
        + "style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; "
        + "media-src 'self' blob:; manifest-src 'self'; connect-src 'self'; worker-src 'none'; "
        + "frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
    private WebView game;
    private WebMessagePort haptics;

    @SuppressWarnings("deprecation") // setDecorFitsSystemWindows serve fino ad Android 14.
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 30) {
            if (Build.VERSION.SDK_INT < 35) getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        game = new WebView(this);
        game.setBackgroundColor(0xff060b24);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        game.setWebViewClient(new LocalOnly());
        root.addView(game);
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        game.loadUrl(HOME);
    }

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getEncodedAuthority());
    }

    private static String mime(String path) {
        switch (path.substring(path.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "woff2": return "font/woff2";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "svg": return "image/svg+xml";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            default: return null;
        }
    }

    private static WebResourceResponse denied() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
            null, new ByteArrayInputStream(new byte[0]));
    }

    private final class LocalOnly extends WebViewClient {
        @Override
        public void onPageFinished(WebView view, String url) {
            if (!HOME.equals(url) || !HOME.equals(view.getUrl()) || haptics != null) return;
            WebMessagePort[] pair = view.createWebMessageChannel();
            haptics = pair[0];
            haptics.setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
                @Override public void onMessage(WebMessagePort port, WebMessage message) {
                    if (!view.hasWindowFocus() || !HOME.equals(view.getUrl())) return;
                    String action = message.getData();
                    boolean modern = Build.VERSION.SDK_INT >= 30;
                    if ("tick".equals(action)) view.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK);
                    if ("ok".equals(action)) view.performHapticFeedback(modern
                        ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY);
                    if ("miss".equals(action)) view.performHapticFeedback(modern
                        ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS);
                }
            });
            view.postWebMessage(new WebMessage("matemagica-haptics", new WebMessagePort[]{pair[1]}), Uri.parse(HOME));
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!local(uri) || !"GET".equals(request.getMethod())) return denied();
            String path = uri.getEncodedPath();
            if ("/".equals(path)) path = "/index.html";
            if (path == null || !PATH.matcher(path).matches()) return denied();
            String type = mime(path);
            if (type == null || (request.isForMainFrame() && !"/index.html".equals(path))) return denied();
            try {
                InputStream stream = getAssets().open("game" + path);
                Map<String, String> headers = new HashMap<>();
                headers.put("Content-Security-Policy", POLICY);
                headers.put("X-Content-Type-Options", "nosniff");
                headers.put("Cache-Control", "no-store");
                String encoding = type.startsWith("text/") ? "UTF-8" : null;
                return new WebResourceResponse(type, encoding, 200, "OK", headers, stream);
            } catch (IOException missing) {
                return denied();
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            // Nessun oggetto Java esposto a JavaScript. L'unica azione di navigazione è
            // aprire il selettore di condivisione del sistema su un tocco esplicito.
            Uri uri = request.getUrl();
            if (request.isForMainFrame() && request.hasGesture() && local(uri)
                    && "/android-share".equals(uri.getEncodedPath()) && HOME.equals(view.getUrl())) {
                String text = uri.getQueryParameter("text");
                if (text != null && !text.trim().isEmpty() && text.length() <= 2000) {
                    Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain")
                        .putExtra(Intent.EXTRA_TEXT, text);
                    try {
                        startActivity(Intent.createChooser(send, "Condividi Matemagica"));
                    } catch (ActivityNotFoundException unavailable) {
                        Toast.makeText(MainActivity.this, "Condivisione non disponibile", Toast.LENGTH_SHORT).show();
                    }
                }
            }
            return true;
        }
    }

    private void back() {
        if (game.canGoBack()) game.goBack();
        else moveTaskToBack(true);
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }
    @Override protected void onPause() { game.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); game.onResume(); }
    @Override protected void onDestroy() {
        if (haptics != null) haptics.close();
        ((FrameLayout) game.getParent()).removeView(game);
        game.destroy();
        super.onDestroy();
    }
}
