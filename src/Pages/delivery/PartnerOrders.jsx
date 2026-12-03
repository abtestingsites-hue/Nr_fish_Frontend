import React, { useState, useMemo } from 'react';
import {
  MapPin, Phone, Package, CheckCircle, Navigation,
  IndianRupee, KeyRound, X, Clock, Video
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { FishSkeletonLoader } from '../../Components/LoadingScreen';
import ParcelVideoModal from '../../Components/ParcelVideoModal';

const STATUS_BADGES = {
  ASSIGNED: 'bg-sky-50 text-sky-700 border-sky-200',
  SHIPPED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  ON_THE_WAY: 'bg-amber-50 text-amber-800 border-amber-200',
  DESTINATION_REACHED: 'bg-orange-50 text-orange-700 border-orange-200',
  WAITING_FOR_CUSTOMER: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DELIVERED: 'bg-green-50 text-green-700 border-green-200',
};

const PartnerOrders = () => {
  const navigate = useNavigate();
  const { orders = [], loadingOrders, refreshOrders } = useOutletContext() || {};
  const [activeTab, setActiveTab] = useState('pending');
  const [updatingId, setUpdatingId] = useState(null);
  const [videoModalOrder, setVideoModalOrder] = useState(null);
  const [otpModalOrder, setOtpModalOrder] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.delivery_status === 'ASSIGNED'),
    [orders]
  );
  const activeOrders = useMemo(
    () =>
      orders.filter((o) =>
        ['SHIPPED', 'ON_THE_WAY', 'DESTINATION_REACHED', 'WAITING_FOR_CUSTOMER'].includes(
          o.delivery_status
        )
      ),
    [orders]
  );
  const completedOrders = useMemo(
    () => orders.filter((o) => o.delivery_status === 'DELIVERED'),
    [orders]
  );

  const filteredOrders =
    activeTab === 'pending'
      ? pendingOrders
      : activeTab === 'active'
      ? activeOrders
      : completedOrders;

  const handleStatusUpdate = async (orderId, status) => {
    const token = localStorage.getItem('dToken');
    setUpdatingId(orderId);
    try {
      const { data } = await axios.post(
        '/api/delivery/order/status',
        { orderId, status },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(`Order #${orderId} updated`);
        refreshOrders?.(true);
      } else {
        toast.error(data.message || 'Status update failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSendOtp = async (order) => {
    const token = localStorage.getItem('dToken');
    setUpdatingId(order.id);
    try {
      const { data } = await axios.post(
        '/api/delivery/order/send-otp',
        { orderId: order.id },
        { headers: { token } }
      );
      if (data.success) {
        toast.success('OTP sent to customer mobile');
        setDemoOtpHint(data.delivery_otp ? String(data.delivery_otp) : '');
        setOtpModalOrder(order);
      } else {
        toast.error(data.message || 'Failed to send OTP');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCompleteDelivery = async (e) => {
    e.preventDefault();
    if (!otpModalOrder || otpInput.length !== 6) {
      toast.error('Enter valid 6-digit OTP');
      return;
    }
    const token = localStorage.getItem('dToken');
    setUpdatingId(otpModalOrder.id);
    try {
      const { data } = await axios.post(
        '/api/delivery/order/complete',
        { orderId: otpModalOrder.id, otp: otpInput },
        { headers: { token } }
      );
      if (data.success) {
        toast.success('Order Delivered Successfully!');
        setOtpModalOrder(null);
        setOtpInput('');
        setDemoOtpHint('');
        refreshOrders?.(true);
      } else {
        toast.error(data.message || 'Invalid OTP');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loadingOrders) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <FishSkeletonLoader label="Loading assigned orders..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-200 max-w-xl">
        {[
          { key: 'pending', label: 'New Assigned', count: pendingOrders.length },
          { key: 'active', label: 'In Progress', count: activeOrders.length },
          { key: 'completed', label: 'Completed', count: completedOrders.length },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === tab.key
                ? 'bg-[#0f3d2e] text-white shadow-sm'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === tab.key ? 'bg-[#42cbf5] text-black' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Orders Grid */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-gray-300 py-16 text-center">
          <Package size={44} className="mx-auto text-gray-300 mb-3" />
          <p className="text-base font-bold text-gray-700">No orders in this tab</p>
          <p className="text-xs text-gray-500 mt-1">Assigned NR Fish Market orders appear here live.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredOrders.map((order) => {
            const busy = updatingId === order.id;
            const fullAddress = [order.address, order.city, order.pincode].filter(Boolean).join(', ');
            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-gray-200/80 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0f3d2e] text-white text-xs font-bold">
                          Order #{order.id}
                        </span>
                        {order.delivery_slot && (
                          <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                            <Clock size={12} /> {order.delivery_slot}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xl font-extrabold text-gray-900">₹{order.amount}</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            order.payment_type === 'COD'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {order.payment_type === 'COD' ? 'Cash on Delivery' : 'Paid Online'}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                        STATUS_BADGES[order.delivery_status] || 'bg-gray-100 text-gray-700 border-gray-200'
                      }`}
                    >
                      {(order.delivery_status || '').replace(/_/g, ' ')}
                    </span>
                  </div>

                  {/* Pickup -> Drop Route */}
                  <div className="space-y-3 pl-1">
                    <div className="flex items-start gap-3">
                      <span className="w-3 h-3 rounded-full bg-[#0f3d2e] mt-1.5 shrink-0 ring-4 ring-emerald-50" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Pickup</p>
                        <p className="text-sm font-bold text-gray-900">
                          NR Fish Market Hub, Kuniyamuthur
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-3 h-3 rounded-full bg-[#42cbf5] mt-1.5 shrink-0 ring-4 ring-sky-50" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Customer Drop</p>
                        <p className="text-sm font-bold text-gray-900">
                          {order.first_name} {order.last_name}
                        </p>
                        <p className="text-xs text-gray-600 mt-0.5 flex items-start gap-1">
                          <MapPin size={13} className="shrink-0 mt-0.5 text-gray-400" />
                          <span>{fullAddress || 'Address not specified'}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Row */}
                <div className="pt-3 border-t border-gray-100 flex flex-wrap gap-2">
                  {order.phone && (
                    <a
                      href={`tel:${order.phone}`}
                      className="px-3.5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <Phone size={14} /> Call
                    </a>
                  )}

                  {order.delivery_status !== 'DELIVERED' && (
                    <button
                      type="button"
                      onClick={() => navigate(`/delivery/map?orderId=${order.id}`)}
                      className="px-3.5 py-2.5 rounded-xl bg-[#42cbf5]/15 hover:bg-[#42cbf5]/25 text-[#0f3d2e] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Navigation size={14} /> Map
                    </button>
                  )}

                  {order.delivery_status === 'ASSIGNED' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusUpdate(order.id, 'ACCEPTED')}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3b] text-white text-xs font-bold cursor-pointer transition disabled:opacity-60"
                    >
                      Accept Delivery
                    </button>
                  )}

                  {order.delivery_status === 'SHIPPED' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusUpdate(order.id, 'ON_THE_WAY')}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer transition disabled:opacity-60"
                    >
                      Start Trip
                    </button>
                  )}

                  {order.delivery_status === 'ON_THE_WAY' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusUpdate(order.id, 'REACHED_DESTINATION')}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer transition disabled:opacity-60"
                    >
                      Reached Drop
                    </button>
                  )}

                  {order.delivery_status === 'DESTINATION_REACHED' &&
                    order.payment_type === 'COD' &&
                    !order.is_paid && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusUpdate(order.id, 'PAYMENT_COLLECTED')}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3b] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-60"
                      >
                        <IndianRupee size={14} className="text-[#42cbf5]" />
                        Collect Cash
                      </button>
                    )}

                  {(order.delivery_status === 'WAITING_FOR_CUSTOMER' ||
                    (order.delivery_status === 'DESTINATION_REACHED' &&
                      (order.payment_type !== 'COD' || order.is_paid))) && (
                    !order.delivery_video_verified ? (
                      <button
                        type="button"
                        onClick={() => setVideoModalOrder(order)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
                      >
                        <Video size={14} /> 360° 3s Video
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSendOtp(order)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-60"
                      >
                        <KeyRound size={14} /> Verify OTP
                      </button>
                    )
                  )}

                  {order.delivery_status === 'DELIVERED' && (
                    <div className="flex-1 py-2 px-3 rounded-xl bg-green-50 text-green-700 text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle size={14} /> Delivered
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 360 Parcel Video Verification Modal */}
      {videoModalOrder && (
        <ParcelVideoModal
          order={videoModalOrder}
          onClose={() => setVideoModalOrder(null)}
          onVerified={() => refreshOrders?.(true)}
        />
      )}

      {/* OTP Verification Modal */}
      {otpModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCompleteDelivery}
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Verify Order #{otpModalOrder.id}</h3>
              <button
                type="button"
                onClick={() => {
                  setOtpModalOrder(null);
                  setOtpInput('');
                }}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Enter the 6-digit OTP received by customer <strong>{otpModalOrder.first_name}</strong>.
            </p>
            {demoOtpHint && (
              <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-800">
                SMS Sandbox OTP: <span className="font-mono font-bold">{demoOtpHint}</span>
              </div>
            )}
            <input
              type="text"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              maxLength={6}
              required
              autoFocus
              className="w-full py-3 rounded-xl border-2 border-gray-200 focus:border-[#42cbf5] outline-none text-center text-2xl font-mono font-black tracking-[0.4em]"
            />
            <button
              type="submit"
              disabled={updatingId === otpModalOrder.id}
              className="w-full py-3 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3b] text-white font-bold text-sm cursor-pointer transition disabled:opacity-60"
            >
              Verify & Mark Delivered
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default PartnerOrders;
