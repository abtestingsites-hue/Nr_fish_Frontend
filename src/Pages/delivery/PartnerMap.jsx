import React, { useEffect, useState, useMemo } from 'react';
import {
  Navigation, Layers, LocateFixed, ExternalLink, Phone,
  MapPin, Package, RefreshCw, CheckCircle
} from 'lucide-react';
import { useOutletContext, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const STORE_HUB = 'NR Sea Foods, Kuniyamuthur, Coimbatore, Tamil Nadu 641008';

const PartnerMap = () => {
  const { orders = [], loadingOrders, refreshOrders } = useOutletContext() || {};
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [coords, setCoords] = useState(null);
  const [gpsActive, setGpsActive] = useState(false);
  const [mapType, setMapType] = useState('m');
  const [focusMode, setFocusMode] = useState('drop'); // 'drop' | 'gps' | 'hub'
  const [reloadKey, setReloadKey] = useState(0);
  const [updating, setUpdating] = useState(false);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.delivery_status !== 'DELIVERED'),
    [orders]
  );

  const requestedOrderId = searchParams.get('orderId');
  const [selectedId, setSelectedId] = useState(requestedOrderId || null);

  useEffect(() => {
    if (requestedOrderId) setSelectedId(requestedOrderId);
  }, [requestedOrderId]);

  const selectedOrder = useMemo(() => {
    if (!activeOrders.length) return null;
    if (selectedId) {
      const match = activeOrders.find((o) => String(o.id) === String(selectedId));
      if (match) return match;
    }
    return activeOrders[0];
  }, [activeOrders, selectedId]);

  const [customDest, setCustomDest] = useState('');

  useEffect(() => {
    if (!navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsActive(true);
      },
      () => setGpsActive(false),
      { enableHighAccuracy: true, maximumAge: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const formatOrderAddress = (order) => {
    if (!order) return '';
    return [order.address, order.city, order.pincode].filter(Boolean).join(', ');
  };

  // Geocodable query so Google Maps embed zooms cleanly into the local Tamil Nadu zone
  const dropPinQuery = useMemo(() => {
    if (customDest.trim()) return customDest.trim();
    if (!selectedOrder) return 'Kuniyamuthur, Coimbatore, Tamil Nadu 641008';
    const areaPin = [selectedOrder.city, selectedOrder.pincode, 'Tamil Nadu'].filter(Boolean).join(', ');
    return areaPin || formatOrderAddress(selectedOrder);
  }, [customDest, selectedOrder]);

  const destination = customDest.trim() || formatOrderAddress(selectedOrder) || 'Kuniyamuthur, Coimbatore, Tamil Nadu';
  const originStr = coords ? `${coords.lat},${coords.lng}` : STORE_HUB;

  const activeMapQuery =
    focusMode === 'gps' && coords
      ? `${coords.lat},${coords.lng}`
      : focusMode === 'hub'
      ? 'Kuniyamuthur, Coimbatore, Tamil Nadu 641008'
      : dropPinQuery;

  // Real Google Maps Embed (?q= with iwloc= prevents overlap and zooms tightly at level 15)
  const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(activeMapQuery)}&t=${mapType}&z=15&ie=UTF8&iwloc=&output=embed`;
  const navUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originStr)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;

  const advanceStatus = async (status) => {
    if (!selectedOrder) return;
    const token = localStorage.getItem('dToken');
    setUpdating(true);
    try {
      const { data } = await axios.post(
        '/api/delivery/order/status',
        { orderId: selectedOrder.id, status },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(`Order #${selectedOrder.id}: ${status.replace(/_/g, ' ')}`);
        refreshOrders?.(true);
      } else {
        toast.error(data.message || 'Could not update status');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Control Bar: Order Switcher + Focus Mode Pills (cleanly outside iframe) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 px-2 flex items-center gap-1.5">
            <Package size={14} className="text-[#0f3d2e]" />
            {activeOrders.length > 0 ? 'Active Routes:' : 'Store Zone:'}
          </span>
          {activeOrders.length > 0 ? (
            activeOrders.map((o) => {
              const active = selectedOrder && String(o.id) === String(selectedOrder.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(o.id);
                    setCustomDest('');
                    setFocusMode('drop');
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-[#0f3d2e] text-white shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>Order #{o.id}</span>
                  <span className={active ? 'text-[#42cbf5]' : 'text-gray-500'}>
                    • {o.city || o.first_name || 'Delivery'}
                  </span>
                </button>
              );
            })
          ) : (
            <span className="text-xs font-bold text-[#0f3d2e] bg-emerald-50 px-3 py-1 rounded-xl">
              Kuniyamuthur, Coimbatore Hub
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFocusMode('drop')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
              focusMode === 'drop' ? 'bg-[#42cbf5] text-black' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Customer Drop
          </button>
          <button
            type="button"
            onClick={() => setFocusMode('hub')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
              focusMode === 'hub' ? 'bg-[#42cbf5] text-black' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            NR Hub
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative w-full h-[520px] sm:h-[calc(100vh-235px)] min-h-[480px] rounded-3xl overflow-hidden border border-gray-200 shadow-[0_14px_40px_rgba(15,61,46,0.08)] bg-gray-100">
        <iframe
          key={`${embedUrl}-${reloadKey}`}
          title="Delivery Partner Live Google Map"
          src={embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="w-full h-full border-0"
        />

        {/* Top Right Map Controls */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              refreshOrders?.(true);
              setReloadKey((k) => k + 1);
            }}
            className="bg-white/95 backdrop-blur-md p-2.5 rounded-2xl shadow-lg border border-gray-200 text-gray-700 hover:bg-[#42cbf5] hover:text-black transition cursor-pointer"
            title="Refresh Route"
          >
            <RefreshCw size={18} />
          </button>
          <button
            type="button"
            onClick={() => setMapType((t) => (t === 'm' ? 'k' : 'm'))}
            className="bg-white/95 backdrop-blur-md p-2.5 rounded-2xl shadow-lg border border-gray-200 text-gray-700 hover:bg-[#42cbf5] hover:text-black transition cursor-pointer"
            title={mapType === 'm' ? 'Switch to Satellite' : 'Switch to Map'}
          >
            <Layers size={18} />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!navigator.geolocation) {
                toast.error('Geolocation is not supported by this browser');
                return;
              }
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                  setGpsActive(true);
                  setReloadKey((k) => k + 1);
                  toast.success('GPS location updated');
                },
                () => toast.error('Allow location permission for live GPS')
              );
            }}
            className="bg-white/95 backdrop-blur-md p-2.5 rounded-2xl shadow-lg border border-gray-200 text-[#0f3d2e] hover:bg-[#42cbf5] hover:text-black transition cursor-pointer"
            title="Use Current GPS"
          >
            <LocateFixed size={18} />
          </button>
        </div>

        {/* Bottom Dispatch & Navigation Overlay Card */}
        <div className="absolute bottom-4 left-4 right-4 z-20 max-w-2xl mx-auto bg-white/95 backdrop-blur-xl rounded-3xl p-4 sm:p-5 shadow-2xl border border-gray-200">
          {selectedOrder ? (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-2xl bg-[#0f3d2e] text-[#42cbf5] flex items-center justify-center shrink-0">
                    <MapPin size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-gray-900">
                        {selectedOrder.first_name} {selectedOrder.last_name}
                      </p>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          selectedOrder.payment_type === 'COD'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {selectedOrder.payment_type === 'COD'
                          ? `Collect COD ₹${selectedOrder.amount}`
                          : `Paid Online • ₹${selectedOrder.amount}`}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5 truncate">
                      {formatOrderAddress(selectedOrder) || 'Address details missing'}
                    </p>
                  </div>
                </div>

                {selectedOrder.phone && (
                  <a
                    href={`tel:${selectedOrder.phone}`}
                    className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1.5 transition shrink-0"
                  >
                    <Phone size={14} />
                    Call
                  </a>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {selectedOrder.delivery_status === 'ASSIGNED' && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => advanceStatus('ACCEPTED')}
                    className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer transition disabled:opacity-60"
                  >
                    Accept Route
                  </button>
                )}
                {selectedOrder.delivery_status === 'SHIPPED' && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => advanceStatus('ON_THE_WAY')}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer transition disabled:opacity-60"
                  >
                    Start Trip (On The Way)
                  </button>
                )}
                {selectedOrder.delivery_status === 'ON_THE_WAY' && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => advanceStatus('REACHED_DESTINATION')}
                    className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer transition disabled:opacity-60"
                  >
                    Arrived at Drop
                  </button>
                )}
                {['DESTINATION_REACHED', 'WAITING_FOR_CUSTOMER'].includes(selectedOrder.delivery_status) && (
                  <button
                    type="button"
                    onClick={() => navigate('/delivery/orders')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <CheckCircle size={14} /> Complete with OTP
                  </button>
                )}

                <a
                  href={navUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[200px] py-2.5 px-4 bg-[#0f3d2e] hover:bg-[#134e3b] text-white text-xs sm:text-sm font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition"
                >
                  <Navigation size={16} className="text-[#42cbf5]" />
                  <span>Open Google Maps Directions</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#42cbf5]/15 text-[#0284c7] flex items-center justify-center shrink-0">
                  <Navigation size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    {loadingOrders ? 'Checking Assigned Deliveries...' : 'Search or Enter Destination'}
                  </p>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setCustomDest(e.target.value)}
                    placeholder="Enter Coimbatore delivery area or address..."
                    className="w-full text-sm font-bold text-gray-900 bg-transparent outline-none border-b border-gray-200 focus:border-[#42cbf5] py-1"
                  />
                </div>
              </div>
              <a
                href={navUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-[#0f3d2e] hover:bg-[#134e3b] text-white text-sm font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition"
              >
                <Navigation size={17} className="text-[#42cbf5]" />
                <span>Launch Turn-by-Turn Google Maps</span>
                <ExternalLink size={15} />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PartnerMap;
