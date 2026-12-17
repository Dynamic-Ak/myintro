(() => {
  const button = document.getElementById('pwa-install');
  const hint = document.getElementById('pwa-hint');
  const item = document.getElementById('pwa-social-item');
  const standalone = matchMedia('(display-mode: standalone)');
  let promptEvent;
  const installed = () => standalone.matches || navigator.standalone === true;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function refresh() { button.hidden = installed() || (!promptEvent && !ios); item.hidden = button.hidden; if (installed()) hint.hidden = true; }
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); promptEvent = event; refresh(); });
  window.addEventListener('appinstalled', () => { promptEvent = null; button.hidden = true; item.hidden = true; hint.hidden = true; });
  standalone.addEventListener?.('change', refresh);
  button.addEventListener('click', async () => {
    if (!promptEvent) { hint.textContent = 'In Safari, tap Share, then Add to Home Screen.'; hint.hidden = false; return; }
    const event = promptEvent; promptEvent = null;
    try { await event.prompt(); await event.userChoice; } catch (error) { console.warn('Install prompt unavailable', error); }
    refresh();
  });
  refresh();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Portfolio offline support unavailable', error));
})();