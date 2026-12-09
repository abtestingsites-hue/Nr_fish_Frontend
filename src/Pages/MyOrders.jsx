import React, { useEffect, useState } from 'react';
import { useAppContext } from '../Context/AppContext';
import { assets } from '../assets/assets';
import toast from 'react-hot-toast';
import { Package, Truck, ArrowRight, Clock, Calendar, CheckCircle, ChevronRight, ShieldCheck, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { FishSkeletonLoader } from '../Components/LoadingScreen';

function MyOrders() {
  const [myOrders, setMyOrders] = useState([]);
  const { currency, axios, user, navigate } = useAppContext();
  const [loading, setLoading] = useState(true);

  async function fetchMyOrders({ silent = false } = {}) {
    try {
      if (!silent) setLoading(true);
      const { data } = await axios.get('/api/order/user', silent ? { skipLoader: true } : undefined);
      if (data.success) {
        setMyOrders(data.orders);
      }
    } catch (error) {
      console.log(error);
    } finally {
      if (!silent) setLoading(false);
    }
  }

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchMyOrders();
    const poll = setInterval(() => fetchMyOrders({ silent: true }), 8000);
    return () => clearInterval(poll);
  }, [user]);

  const [cancellingId, setCancellingId] = useState(null);

  const handleCancelScheduledOrder = async (order) => {
    try {
      setCancellingId(order.order_id);
      const { data } = await axios.post('/api/order/cancel', { orderId: order.order_id });
      if (data.success) {
        toast.success(data.message);
        fetchMyOrders({ silent: true });
      } else {
        toast.error(data.message || 'Unable to cancel order');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Cancellation failed');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50/50">
        <FishSkeletonLoader label="Loading your orders..." />
      </div>
    );
  }

  return (
    <div className="pt-20 sm:pt-28 pb-12 sm:pb-20 bg-gradient-to-b from-blue-50/30 via-white to-gray-50/40 min-h-screen font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* HEADER SECTION */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-100 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-[#42cbf5] animate-ping"></span>
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#0284c7]">
                Account Dashboard
              </p>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-gray-500 font-medium">
              {myOrders.length === 1 ? '1 order placed' : `${myOrders.length} orders placed`} • Track delivery and view receipts
            </p>
          </div>
          <button
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0284c7] hover:text-black hover:gap-3 transition-all cursor-pointer w-fit group"
          >
            <span>Explore Fresh Fish</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* ORDERS LIST */}
        <div className="space-y-6">
          {myOrders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center min-h-[45vh] gap-4 border border-dashed border-gray-200 rounded-3xl bg-white p-10 text-center shadow-sm"
            >
              <div className="w-20 h-20 bg-sky-50 text-[#0284c7] border border-sky-100 rounded-3xl flex items-center justify-center text-3xl shadow-inner">
                <Package className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-black text-gray-900">No orders yet</h2>
              <p className="text-sm text-gray-500 max-w-sm">
                You haven't placed any orders yet. Discover our fresh cuts, prawns, and daily seafood catch today!
              </p>
              <button
                onClick={() => navigate('/products')}
                className="mt-2 px-8 py-3.5 bg-[#42cbf5] text-black rounded-full font-bold hover:bg-[#1dc1f2] transition shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
              >
                Browse Fresh Products
              </button>
            </motion.div>
          ) : (
            myOrders.map((order, index) => {
              const statusLower = (order.status || '').toLowerCase();
              const deliveryLower = (order.delivery_status || '').toLowerCase();
              const isDelivered =
                Boolean(order.is_delivered) ||
                statusLower.includes('delivered') ||
                statusLower.includes('completed') ||
                deliveryLower === 'delivered';
              const isCancelled = statusLower === 'cancelled';
              const displayStatus =
                order.status || (isDelivered ? 'Delivered' : 'Order Placed');
              const orderDate = new Date(order.created_at || Date.now()).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              });

              return (
                <motion.div
                  key={order.order_id || index}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-3xl bg-white border border-gray-100/90 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(66,203,245,0.09)] transition-all duration-300 overflow-hidden group"
                >

                  {/* TOP HEADER BAR */}
                  <div className="p-5 sm:p-6 bg-gradient-to-r from-sky-50/50 via-white to-gray-50/60 border-b border-gray-100 flex flex-wrap gap-4 justify-between items-center">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-[#42cbf5] text-black font-black text-sm flex items-center justify-center shadow-sm shrink-0 border-2 border-white">
                        #{String(order.order_id).slice(-3)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
                            Order #{order.order_id}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 font-medium mt-0.5">
                          <Calendar size={13} className="text-[#0284c7]" />
                          <span>{orderDate}</span>
                          <span>•</span>
                          <span>{order.products.length} {order.products.length === 1 ? 'Item' : 'Items'}</span>
                        </div>
                      </div>
                    </div>

                    {/* STATUS PILL */}
                    <div className="flex items-center gap-2">
                      <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-xs border ${
                        isDelivered
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : isCancelled
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-sky-50 text-[#0284c7] border-sky-200'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${
                          isDelivered ? 'bg-emerald-500' : isCancelled ? 'bg-rose-500' : 'bg-[#42cbf5] animate-ping'
                        }`}></span>
                        {displayStatus}
                      </div>
                    </div>
                  </div>

                  {/* ORDER ITEMS GRID */}
                  <div className="p-5 sm:p-7 space-y-4">
                    {order.products.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => navigate(`/products/${item.category || 'all'}/${item.product_id || ''}`)}
                        className="flex gap-4 sm:gap-5 items-center p-3 rounded-2xl hover:bg-sky-50/40 transition-colors cursor-pointer group/item"
                      >
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-gray-200/80 bg-gray-50 flex-shrink-0 shadow-xs relative">
                          <img
                            src={item.image && Array.isArray(item.image) && item.image[0] ? item.image[0] : (item.image || assets.upload_area)}
                            alt={item.product_name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover/item:scale-110"
                            onError={(e) => { e.target.src = 'https://placehold.co/100x100?text=Fish'; }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-gray-900 text-sm sm:text-base group-hover/item:text-[#0284c7] transition-colors truncate">
                            {item.product_name}
                          </h4>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-1">
                            <span className="bg-gray-100 px-2.5 py-0.5 rounded-lg text-gray-700 font-bold">
                              Qty: {item.quantity}
                            </span>
                            <span>
                              Price: <span className="font-extrabold text-gray-900">{currency}{item.price}</span>
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover/item:text-[#0284c7] group-hover/item:translate-x-1 transition-all shrink-0" />
                      </div>
                    ))}
                  </div>

                  {/* FOOTER ACTIONS & TOTAL */}
                  <div className="px-5 sm:px-7 py-4 sm:py-5 bg-gray-50/70 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                      <button
                        onClick={() => navigate(`/track-order/${order.order_id}`)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl bg-[#42cbf5] text-black font-extrabold text-sm hover:bg-[#1dc1f2] hover:shadow-lg shadow-sm active:scale-95 transition-all cursor-pointer"
                      >
                        {isDelivered ? <CheckCircle size={16} /> : <Truck size={16} />}
                        <span>{isDelivered ? 'View Delivery' : 'Track Order'}</span>
                      </button>

                      {!isDelivered && !isCancelled && typeof order.delivery_slot === 'string' && order.delivery_slot.toLowerCase().includes('scheduled') && (
                        <button
                          type="button"
                          disabled={cancellingId === order.order_id}
                          onClick={() => handleCancelScheduledOrder(order)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
                          title="Scheduled Cancel: >=6 hrs before = 100% refund | 3-6 hrs before = 50% refund"
                        >
                          <XCircle size={15} />
                          <span>{cancellingId === order.order_id ? 'Cancelling...' : 'Cancel Order'}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto text-right">
                      <div className="flex flex-col text-right">
                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-extrabold">Total Amount</span>
                        <span className="text-2xl font-black text-gray-900 tracking-tight leading-none">
                          {currency}{order.amount}
                        </span>
                      </div>
                    </div>
                  </div>

                </motion.div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}

export default MyOrders;
