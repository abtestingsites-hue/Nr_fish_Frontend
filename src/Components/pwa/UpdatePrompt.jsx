import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';

function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[130] bg-[#0f3d2e] text-white rounded-2xl shadow-2xl p-4 max-w-xs border border-white/15 flex items-start gap-3 font-['Outfit',sans-serif]">
      <div className="flex-1">
        <p className="text-sm font-bold">New Update Available</p>
        <p className="text-xs text-gray-200 mt-0.5">Reload to get the latest NR Fish Market features.</p>
        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateServiceWorker(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#42cbf5] text-black text-xs font-bold cursor-pointer"
          >
            <RefreshCw size={12} /> Reload
          </button>
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-semibold cursor-pointer"
          >
            Later
          </button>
        </div>
      </div>
      <button type="button" onClick={() => setNeedRefresh(false)} aria-label="Close update prompt" className="text-gray-300 hover:text-white cursor-pointer">
        <X size={15} />
      </button>
    </div>
  );
}

export default UpdatePrompt;
