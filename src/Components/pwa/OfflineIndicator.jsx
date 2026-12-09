import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

function OfflineIndicator() {
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-[210] bg-amber-500 text-black text-xs font-bold py-2 px-4 flex items-center justify-center gap-2 shadow-md font-['Outfit',sans-serif]">
      <WifiOff size={14} />
      <span>You are currently offline. Live orders &amp; checkout will resume once reconnected.</span>
    </div>
  );
}

export default OfflineIndicator;
