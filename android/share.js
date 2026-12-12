// Viene caricato soltanto nella copia di index.html confezionata per Android.
// La navigazione locale permette di controllare l'origine e il gesto in Java.
Object.defineProperty(navigator, 'share', {
  value: async ({ text } = {}) => {
    if (typeof text !== 'string' || !text.trim() || text.length > 2000) {
      throw new TypeError('Testo non valido');
    }
    if (navigator.userActivation && !navigator.userActivation.isActive) {
      throw new DOMException('Serve un tocco', 'AbortError');
    }
    location.assign('/android-share?text=' + encodeURIComponent(text));
  },
});

// I colpetti sono quelli del sistema. Android rispetta la preferenza del dispositivo.
window.addEventListener('message', function connect(event) {
  if (location.origin !== 'https://appassets.androidplatform.net' ||
      event.data !== 'matemagica-haptics' || event.ports.length !== 1) return;
  window.removeEventListener('message', connect);
  const port = event.ports[0];
  Object.defineProperty(navigator, 'vibrate', {
    value: ms => {
      if (!Number.isFinite(ms) || ms <= 0) return false;
      port.postMessage(ms >= 100 ? 'miss' : ms >= 20 ? 'ok' : 'tick');
      return true;
    },
  });
});
