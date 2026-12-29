(() => {
  'use strict';
  const button = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  const standalone = window.matchMedia('(display-mode: standalone)');
  let deferredPrompt = null;

  const installed = () => standalone.matches || navigator.standalone === true;
  function setHelp(message) {
    help.textContent = message;
    help.hidden = !message;
    button.setAttribute('aria-expanded', message ? 'true' : 'false');
  }
  function syncButton() {
    button.hidden = installed();
    if (installed()) setHelp('');
  }
  function instructions() {
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return ios
      ? 'In Safari, use Share → Add to Home Screen. Enable Open as Web App if offered, then tap Add.'
      : 'Open your browser menu and look for Install app or Add to Home screen. If unavailable, open Modess in Chrome or Edge and try again.';
  }
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    syncButton();
  });
  button.addEventListener('click', async () => {
    if (installed()) { syncButton(); return; }
    if (!deferredPrompt) {
      setHelp(help.hidden ? instructions() : '');
      return;
    }
    const prompt = deferredPrompt;
    deferredPrompt = null;
    setHelp('');
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        setHelp('Installation requested. Check your device for the Modess app.');
      } else {
        setHelp('You can install Modess later using your browser menu.');
      }
    } catch (error) {
      setHelp(instructions());
    }
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    button.hidden = true;
    setHelp('');
  });
  if (standalone.addEventListener) standalone.addEventListener('change', syncButton);
  else if (standalone.addListener) standalone.addListener(syncButton);
  syncButton();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .catch(error => console.warn('Modess offline setup unavailable:', error));
    });
  }
})();
