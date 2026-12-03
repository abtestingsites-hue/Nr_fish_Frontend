import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLocation } from 'react-router-dom';
import { useAppContext } from '../Context/AppContext';
import { RealisticDeliveryScene } from './OrderDeliveredCelebration';

const isOrderDelivered = (order) => {
  if (!order) return false;
  const s = (order.status || '').toLowerCase();
  const ds = (order.delivery_status || '').toLowerCase();
  return (
    Boolean(order.is_delivered) ||
    s.includes('delivered') ||
    s.includes('completed') ||
    ds === 'delivered'
  );
};

/**
 * Centered background-free celebration popup shown on the landing page (and on live
 * delivery transitions while browsing) featuring confetti burst + realistic NR Fish Market
 * delivered parcel & fish animation.
 */
function DeliveryPopupNotification() {
  const { user, axios, navigate } = useAppContext();
  const location = useLocation();
  const [deliveredOrder, setDeliveredOrder] = useState(null);
  const [replayKey, setReplayKey] = useState(0);
  const prevStatusesRef = useRef({});
  const confettiTimerRef = useRef(null);

  const storageKey = user
    ? `nr_dismissed_delivered_orders_${user.id || user.email || 'user'}`
    : null;

  const getDismissedIds = () => {
    if (!storageKey) return [];
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  };

  const markDismissed = (orderId) => {
    if (!storageKey || !orderId) return;
    try {
      const prev = getDismissedIds();
      const idStr = String(orderId);
      if (!prev.includes(idStr)) {
        localStorage.setItem(storageKey, JSON.stringify([...prev.slice(-25), idStr]));
      }
    } catch {
      // Ignore storage errors cleanly
    }
  };

  useEffect(() => {
    if (!user) {
      setDeliveredOrder(null);
      prevStatusesRef.current = {};
      return;
    }

    let cancelled = false;

    const checkDeliveredOrders = async () => {
      try {
        const { data } = await axios.get('/api/order/user', { skipLoader: true });
        if (!data?.success || !Array.isArray(data.orders) || cancelled) return;

        const orders = data.orders;
        const dismissed = getDismissedIds();
        let newlyDelivered = null;

        for (const o of orders) {
          const idStr = String(o.order_id);
          const wasDeliv = prevStatusesRef.current[idStr];
          const nowDeliv = isOrderDelivered(o);
          if (wasDeliv === false && nowDeliv) {
            newlyDelivered = o;
          }
          prevStatusesRef.current[idStr] = nowDeliv;
        }

        if (newlyDelivered) {
          setDeliveredOrder(newlyDelivered);
          setReplayKey((k) => k + 1);
          return;
        }

        if (location.pathname === '/') {
          const latestUndismissed = orders.find(
            (o) => isOrderDelivered(o) && !dismissed.includes(String(o.order_id))
          );
          if (latestUndismissed) {
            setDeliveredOrder((curr) =>
              curr?.order_id === latestUndismissed.order_id ? curr : latestUndismissed
            );
          }
        }
      } catch {
        // Silent background check
      }
    };

    checkDeliveredOrders();
    const timer = setInterval(checkDeliveredOrders, 8000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [user, axios, location.pathname]);

  const isViewingThisTrackPage =
    deliveredOrder && location.pathname === `/track-order/${deliveredOrder.order_id}`;

  // Fire centered celebration confetti burst synchronized with fish landing & ribbon pop
  useEffect(() => {
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    if (!deliveredOrder || isViewingThisTrackPage) return;

    confettiTimerRef.current = setTimeout(() => {
      try {
        confetti({
          particleCount: 70,
          spread: 75,
          origin: { x: 0.5, y: 0.5 },
          colors: ['#42cbf5', '#0f3d2e', '#10b981', '#facc15', '#ffffff'],
          zIndex: 130,
        });
      } catch {
        // Ignore if confetti unavailable in headless env
      }
    }, 980);

    return () => {
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    };
  }, [deliveredOrder?.order_id, replayKey, isViewingThisTrackPage]);

  const handleDismiss = () => {
    if (deliveredOrder?.order_id) {
      markDismissed(deliveredOrder.order_id);
    }
    setDeliveredOrder(null);
  };

  const handleViewOrder = () => {
    const id = deliveredOrder?.order_id;
    if (id) {
      markDismissed(id);
      setDeliveredOrder(null);
      navigate(`/track-order/${id}`);
    }
  };

  return (
    <AnimatePresence>
      {deliveredOrder && !isViewingThisTrackPage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleDismiss}
          className="fixed inset-0 z-[120] flex items-center justify-center px-4 bg-[#071f17]/15 backdrop-blur-sm"
          role="status"
          aria-live="polite"
        >
          <motion.div
            key={deliveredOrder.order_id}
            initial={{ opacity: 0, scale: 0.86, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -12 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col items-center w-full max-w-[460px] p-5 sm:p-6 rounded-[30px] overflow-hidden bg-gradient-to-br from-white/65 via-white/35 to-[#dff7ff]/45 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 shadow-[0_28px_70px_rgba(12,36,28,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.9),inset_0_-1px_1px_rgba(66,203,245,0.25)]"
          >
            {/* Top Liquid Specular Edge & Soft Refractive Glow */}
            <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90" />
            <div className="pointer-events-none absolute -top-16 -left-16 h-40 w-40 rounded-full bg-white/40 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -right-14 h-44 w-44 rounded-full bg-[#42cbf5]/25 blur-3xl" />

            {/* Minimal Frosted Close Button */}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close order delivered celebration"
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/55 hover:bg-white/85 text-[#0f3d2e] border border-white/75 backdrop-blur-md flex items-center justify-center shadow-sm transition-colors cursor-pointer z-10"
            >
              <X size={15} />
            </button>

            {/* Celebration & Order Delivered Animation */}
            <div className="relative z-10 w-full drop-shadow-[0_12px_24px_rgba(12,36,28,0.14)]">
              <RealisticDeliveryScene replayKey={replayKey} />
            </div>

            {/* Crisp Floating Action Pill */}
            <button
              type="button"
              onClick={handleViewOrder}
              className="relative z-10 mt-2 px-5 py-2 rounded-full bg-[#0f3d2e]/92 hover:bg-[#0f3d2e] text-white text-xs font-bold border border-white/40 shadow-[0_10px_24px_rgba(15,61,46,0.28)] backdrop-blur-md transition-all active:scale-95 cursor-pointer"
            >
              Order #{deliveredOrder.order_id} Delivered • View Details
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default DeliveryPopupNotification;
