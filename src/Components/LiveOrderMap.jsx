import React, { useMemo, useState } from 'react';
import { Navigation, ExternalLink, Clock, Plus, Minus, LocateFixed, Layers, MapPin } from 'lucide-react';

/**
 * Real Google Maps tracking component for customer orders.
 * Renders an interactive embedded Google Map centered on the real delivery address
 * (or optional live rider coordinates), with Street/Satellite toggle, Zoom controls,
 * ETA/Status overlay pill, and one-click Google Maps route directions.
 */
function LiveOrderMap({ order, stageIndex = 0, totalStages = 5 }) {
  const [zoom, setZoom] = useState(15);
  const [mapType, setMapType] = useState('m'); // 'm' = Roadmap, 'k' = Satellite
  const [focusMode, setFocusMode] = useState('destination'); // 'destination' | 'hub'
  const [reloadKey, setReloadKey] = useState(0);

  const addressText = useMemo(() => {
    const a = order?.address;
    if (!a) return 'Coimbatore, Tamil Nadu';
    return [a.address, a.city, a.state, a.pincode, a.country]
      .filter(Boolean)
      .join(', ');
  }, [order]);

  const shortDest = useMemo(() => {
    const a = order?.address;
    if (!a) return 'Delivery Location';
    return [a.city, a.pincode].filter(Boolean).join(' - ') || a.address || 'Delivery Location';
  }, [order]);

  // Store hub address/city fallback anchored to customer's region
  const hubQuery = useMemo(() => {
    const city = order?.address?.city || 'Coimbatore';
    const state = order?.address?.state || 'Tamil Nadu';
    return `NR Fish Market, ${city}, ${state}`;
  }, [order]);

  const etaInfo = useMemo(() => {
    const s = (order?.status || '').toLowerCase();
    if (s.includes('completed') || s.includes('delivered')) {
      return { badge: 'Delivered', sub: 'Package handed over', color: 'bg-emerald-500 text-white' };
    }
    if (s.includes('payment verification')) {
      return { badge: 'Handover', sub: 'Verifying payment at doorstep', color: 'bg-amber-400 text-black' };
    }
    if (s.includes('destination') || s.includes('waiting')) {
      return { badge: '1–2 mins', sub: 'Rider arrived at your location', color: 'bg-amber-400 text-black' };
    }
    if (s.includes('shipping') || s.includes('out for delivery')) {
      return { badge: '12–18 mins', sub: 'On the way to your address', color: 'bg-[#42cbf5] text-black' };
    }
    if (s.includes('preparing') || s.includes('packing')) {
      return { badge: '25–30 mins', sub: 'Cutting & packing fresh catch', color: 'bg-[#0f3d2e] text-white' };
    }
    return { badge: '30–40 mins', sub: 'Order confirmed at store', color: 'bg-[#0f3d2e] text-white' };
  }, [order?.status]);

  // Real Google Maps query: use live rider coordinates if provided, else focused address
  const mapQuery = useMemo(() => {
    if (focusMode === 'hub') return hubQuery;
    if (order?.rider_lat && order?.rider_lng) {
      return `${order.rider_lat},${order.rider_lng}`;
    }
    return addressText;
  }, [focusMode, hubQuery, order?.rider_lat, order?.rider_lng, addressText]);

  const embedUrl = useMemo(() => {
    return `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  }, [mapQuery, mapType, zoom]);

  const directionsUrl = useMemo(() => {
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(hubQuery)}&destination=${encodeURIComponent(addressText)}&travelmode=driving`;
  }, [hubQuery, addressText]);

  return (
    <div className="relative w-full h-[255px] sm:h-[285px] rounded-3xl overflow-hidden border border-gray-200/90 shadow-[0_12px_36px_rgba(15,61,46,0.08)] bg-gray-100 select-none">
      {/* Real Embedded Google Map */}
      <iframe
        key={`${embedUrl}-${reloadKey}`}
        title="Live Order Google Map"
        src={embedUrl}
        loading="eager"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="w-full h-full border-0"
      />

      {/* Top-Left Live ETA Card */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2.5 bg-white/95 backdrop-blur-md px-3 py-2 rounded-2xl shadow-lg border border-gray-100 max-w-[78%]">
        <span className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 ${etaInfo.color}`}>
          <Clock size={12} />
          {etaInfo.badge}
        </span>
        <div className="leading-tight min-w-0">
          <p className="text-xs font-bold text-gray-900 truncate">{etaInfo.sub}</p>
          <p className="text-[11px] text-gray-500 truncate">{shortDest}</p>
        </div>
      </div>

      {/* Top-Right Google Map Live Pill */}
      <div className="hidden sm:flex absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg border border-gray-100 items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
        <span className="text-xs font-bold text-gray-800">Google Maps Live</span>
      </div>

      {/* Bottom-Left Action Pills: Directions & View Switch */}
      <div className="absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white/95 hover:bg-[#42cbf5] text-gray-900 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-lg border border-gray-100 text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <Navigation size={12} />
          <span>Open Route in Google Maps</span>
          <ExternalLink size={11} />
        </a>

        <button
          type="button"
          onClick={() => setFocusMode((m) => (m === 'destination' ? 'hub' : 'destination'))}
          className="bg-white/95 hover:bg-gray-100 text-gray-800 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg border border-gray-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <MapPin size={12} className="text-[#0284c7]" />
          <span>{focusMode === 'destination' ? 'Destination Pin' : 'Store Hub Pin'}</span>
        </button>
      </div>

      {/* Bottom-Right Map Controls: Satellite Toggle, Zoom & Recenter */}
      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-full shadow-lg border border-gray-100">
        <button
          type="button"
          onClick={() => setMapType((t) => (t === 'm' ? 'k' : 'm'))}
          title={mapType === 'm' ? 'Switch to Satellite' : 'Switch to Map'}
          aria-label="Toggle Satellite View"
          className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
            mapType === 'k' ? 'bg-[#42cbf5] text-black' : 'hover:bg-gray-100 text-gray-700'
          }`}
        >
          <Layers size={14} />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(11, z - 1))}
          aria-label="Zoom out"
          className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-700 cursor-pointer"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(15);
            setFocusMode('destination');
            setReloadKey((k) => k + 1);
          }}
          aria-label="Recenter map"
          title="Recenter on delivery address"
          className="w-7 h-7 rounded-full hover:bg-[#42cbf5]/20 flex items-center justify-center text-[#0f3d2e] cursor-pointer"
        >
          <LocateFixed size={14} />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(18, z + 1))}
          aria-label="Zoom in"
          className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-700 cursor-pointer"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

export default LiveOrderMap;
