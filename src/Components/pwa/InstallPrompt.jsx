import React, { useEffect, useState } from 'react';
import { Download, X, Share } from 'lucide-react';

const DISMISS_KEY = 'nr_pwa_install_dismissed_at';

function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosTip, setShowIosTip] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (isStandalone) return;

    const lastDismissed = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (Date.now() - lastDismissed < 3 * 24 * 60 * 60 * 1000) return;

    const ua = window.navigator.userAgent || '';
    const isIos = /iphone|ipad|ipod/i.test(ua) && !window.MSStream;
    if (isIos) {
      setShowIosTip(true);
      setVisible(true);
      return;
    }

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleDismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    setVisible(false);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice.catch(() => {});
    setDeferredPrompt(null);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-sm z-[120] bg-white border border-gray-200 rounded-2xl shadow-2xl p-4 flex items-start gap-3 font-['Outfit',sans-serif]">
      <img src="/pwa/icon-192.png" alt="NR Fish Market" className="w-11 h-11 rounded-xl border border-gray-100 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-900">Install NR Fish Market</p>
        {showIosTip ? (
          <p className="text-xs text-gray-600 mt-0.5 leading-snug">
            Tap <Share size={12} className="inline mx-0.5 text-[#0284c7]" /> Share and select <strong>Add to Home Screen</strong>.
          </p>
        ) : (
          <p className="text-xs text-gray-600 mt-0.5">Quick access for fresh seafood orders &amp; live tracking.</p>
        )}
        {!showIosTip && (
          <button
            type="button"
            onClick={handleInstall}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0f3d2e] text-white text-xs font-bold hover:bg-[#134e3b] cursor-pointer"
          >
            <Download size={13} /> Install App
          </button>
        )}
      </div>
      <button type="button" onClick={handleDismiss} aria-label="Dismiss install prompt" className="text-gray-400 hover:text-gray-700 cursor-pointer">
        <X size={16} />
      </button>
    </div>
  );
}

export default InstallPrompt;
