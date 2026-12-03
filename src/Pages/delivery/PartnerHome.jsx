import React, { useMemo, useState } from 'react';
import {
  Truck, MapPin, Package, Clock, ShieldCheck, Phone,
  IndianRupee, Navigation, CheckCircle, KeyRound, X, Video
} from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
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

const PartnerHome = () => {
  const navigate = useNavigate();
  const { isOnline, setIsOnline, orders = [], loadingOrders, refreshOrders, partnerInfo = {} } =
    useOutletContext() || {};

  const [updating, setUpdating] = useState(false);
  const [videoModalOrder, setVideoModalOrder] = useState(null);
  const [otpModalOrder, setOtpModalOrder] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');

  const activeOrders = useMemo(
    () => orders.filter((o) => o.delivery_status !== 'DELIVERED'),
    [orders]
  );
  const completedOrders = useMemo(
    () => orders.filter((o) => o.delivery_status === 'DELIVERED'),
    [orders]
  );
  const activeOrder = activeOrders[0] || null;

  const codCollectedTotal = useMemo(
    () =>
      completedOrders
        .filter((o) => o.payment_type === 'COD')
        .reduce((sum, o) => sum + Number(o.amount || 0), 0),
    [completedOrders]
  );

  const deliveredRevenue = useMemo(
    () => completedOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0),
    [completedOrders]
  );

  const totalAssigned = orders.length;
  const progressPct = totalAssigned > 0 ? Math.round((completedOrders.length / totalAssigned) * 100) : 0;

  const handleStatusUpdate = async (orderId, status) => {
    const token = localStorage.getItem('dToken');
    setUpdating(true);
    try {
      const { data } = await axios.post(
        '/api/delivery/order/status',
        { orderId, status },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(`Updated to ${status.replace(/_/g, ' ')}`);
        refreshOrders?.(true);
      } else {
        toast.error(data.message || 'Failed to update status');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Status update failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleSendOtp = async (order) => {
    const token = localStorage.getItem('dToken');
    setUpdating(true);
    try {
      const { data } = await axios.post(
        '/api/delivery/order/send-otp',
        { orderId: order.id },
        { headers: { token } }
      );
      if (data.success) {
        toast.success('Verification OTP sent to customer mobile');
        setDemoOtpHint(data.delivery_otp ? String(data.delivery_otp) : '');
        setOtpModalOrder(order);
      } else {
        toast.error(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not send OTP');
    } finally {
      setUpdating(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpModalOrder || otpInput.length !== 6) {
      toast.error('Enter valid 6-digit OTP');
      return;
    }
    const token = localStorage.getItem('dToken');
    setUpdating(true);
    try {
      const { data } = await axios.post(
        '/api/delivery/order/complete',
        { orderId: otpModalOrder.id, otp: otpInput },
        { headers: { token } }
      );
      if (data.success) {
        toast.success('Order marked as Delivered!');
        setOtpModalOrder(null);
        setOtpInput('');
        setDemoOtpHint('');
        refreshOrders?.(true);
      } else {
        toast.error(data.message || 'Invalid OTP');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delivery verification failed');
    } finally {
      setUpdating(false);
    }
  };

  if (loadingOrders) {
    return (
      <div className="min-h-[420px] flex items-center justify-center">
        <FishSkeletonLoader label="Loading your deliveries..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. KPI SUMMARY CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-gray-200/80 shadow-sm hover:border-[#42cbf5] transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Orders</span>
            <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Package size={16} />
            </span>
          </div>
          <p className="text-3xl font-extrabold text-gray-900">{activeOrders.length}</p>
          <p className="text-xs text-gray-500 mt-1">Waiting or in transit</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200/80 shadow-sm hover:border-[#42cbf5] transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Completed</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle size={16} />
            </span>
          </div>
          <p className="text-3xl font-extrabold text-gray-900">
            {completedOrders.length || partnerInfo?.total_deliveries || 0}
          </p>
          <p className="text-xs text-emerald-700 font-semibold mt-1">
            ₹{deliveredRevenue.toLocaleString('en-IN')} delivered value
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200/80 shadow-sm hover:border-[#42cbf5] transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">COD Settled</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <IndianRupee size={16} />
            </span>
          </div>
          <p className="text-3xl font-extrabold text-gray-900">
            ₹{codCollectedTotal.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-gray-500 mt-1">Cash from COD trips</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200/80 shadow-sm border-l-4 border-l-[#0f3d2e]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle & Duty</span>
            <span className="w-8 h-8 rounded-xl bg-[#0f3d2e]/10 text-[#0f3d2e] flex items-center justify-center">
              <ShieldCheck size={16} />
            </span>
          </div>
          <p className="text-lg font-extrabold text-gray-900 truncate">
            {partnerInfo?.vehicle_no || 'Registered Bike'}
          </p>
          <p className={`text-xs font-bold mt-1 ${isOnline ? 'text-emerald-600' : 'text-gray-400'}`}>
            {isOnline ? '● Online for Dispatch' : '○ Offline'}
          </p>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE + RECENT TIMELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* DAILY DISPATCH BANNER (Guaranteed high-contrast white on deep emerald) */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#071f17] via-[#0f3d2e] to-[#082532] p-6 sm:p-7 text-white shadow-xl">
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <div className="space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/15">
                  <span className="w-2 h-2 rounded-full bg-[#42cbf5] animate-pulse" />
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#42cbf5]">
                    Shift Overview
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  {activeOrders.length > 0 ? (
                    <>
                      You have <span className="text-[#42cbf5]">{activeOrders.length} active</span>{' '}
                      {activeOrders.length === 1 ? 'delivery' : 'deliveries'} queued from{' '}
                      <span className="text-[#7CFF6B]">NR Fish Market Hub</span>.
                    </>
                  ) : (
                    <>
                      All assigned deliveries are{' '}
                      <span className="text-[#7CFF6B]">caught up</span>. Stay On Duty for new dispatches!
                    </>
                  )}
                </p>
                <div className="w-full max-w-md bg-white/15 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#42cbf5] to-[#7CFF6B] h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="text-xs text-gray-300">
                  Completed {completedOrders.length} of {totalAssigned} assigned orders ({progressPct}%)
                </p>
              </div>

              <div className="flex sm:flex-col items-center justify-center w-20 h-20 rounded-2xl bg-white/10 border border-[#42cbf5]/30 shrink-0 self-start sm:self-center">
                <span className="text-[11px] font-bold text-[#42cbf5] uppercase">Rate</span>
                <span className="text-2xl font-black text-white">{progressPct}%</span>
              </div>
            </div>
          </div>

          {/* ACTIVE DELIVERY CARD */}
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <Truck size={18} className="text-[#0f3d2e]" />
                <h2 className="font-bold text-gray-900 text-base">Current Active Delivery</h2>
              </div>
              {activeOrder && (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    STATUS_BADGES[activeOrder.delivery_status] || 'bg-gray-100 text-gray-700 border-gray-200'
                  }`}
                >
                  {(activeOrder.delivery_status || 'ASSIGNED').replace(/_/g, ' ')}
                </span>
              )}
            </div>

            {!isOnline ? (
              <div className="p-10 text-center space-y-3">
                <Truck size={40} className="mx-auto text-gray-300" />
                <h3 className="text-lg font-bold text-gray-800">You are Currently Offline</h3>
                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                  Switch your duty status back to On Duty to accept deliveries and view live dispatch routes.
                </p>
                <button
                  type="button"
                  onClick={() => setIsOnline?.(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#0f3d2e] text-white text-sm font-bold hover:bg-[#134e3b] cursor-pointer transition"
                >
                  Go On Duty Now
                </button>
              </div>
            ) : !activeOrder ? (
              <div className="p-10 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#42cbf5]/15 text-[#0284c7] flex items-center justify-center mx-auto">
                  <Package size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Waiting for Dispatch</h3>
                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                  No pending deliveries right now. As soon as Store Admin assigns an order to you, it appears here automatically.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/delivery/map')}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer transition"
                >
                  Preview Store Map
                </button>
              </div>
            ) : (
              <div className="p-6 space-y-5">
                {/* Compact Live Dispatch Milestone Bar */}
                {(() => {
                  const steps = ['Assigned', 'Accepted', 'On Way', 'At Door', '360° Video', 'OTP Done'];
                  const ds = activeOrder.delivery_status;
                  const stageIdx =
                    ds === 'DELIVERED'
                      ? 5
                      : activeOrder.delivery_video_verified
                      ? 4
                      : ['DESTINATION_REACHED', 'WAITING_FOR_CUSTOMER'].includes(ds)
                      ? 3
                      : ds === 'ON_THE_WAY'
                      ? 2
                      : ds === 'SHIPPED'
                      ? 1
                      : 0;
                  return (
                    <div className="grid grid-cols-6 gap-1.5 bg-slate-50 p-2.5 rounded-2xl border border-gray-200/80">
                      {steps.map((lbl, idx) => (
                        <div
                          key={lbl}
                          className={`text-center py-1.5 px-1 rounded-xl text-[10px] sm:text-[11px] font-bold transition ${
                            idx < stageIdx
                              ? 'bg-emerald-100 text-emerald-800'
                              : idx === stageIdx
                              ? 'bg-[#0f3d2e] text-white shadow-xs'
                              : 'text-gray-400'
                          }`}
                        >
                          {lbl}
                        </div>
                      ))}
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Order Details */}
                <div className="md:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0f3d2e] text-white text-xs font-bold">
                      Order #{activeOrder.id}
                    </span>
                    <span className="text-base font-extrabold text-gray-900">
                      ₹{activeOrder.amount}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        activeOrder.payment_type === 'COD'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {activeOrder.payment_type === 'COD' ? 'Cash on Delivery' : 'Paid Online'}
                    </span>
                    {activeOrder.delivery_slot && (
                      <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                        <Clock size={13} /> {activeOrder.delivery_slot}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Customer Drop</p>
                    <p className="text-base font-bold text-gray-900 mt-0.5">
                      {activeOrder.first_name} {activeOrder.last_name}
                    </p>
                    <p className="text-sm text-gray-600 flex items-start gap-2 mt-1">
                      <MapPin size={16} className="text-[#0284c7] shrink-0 mt-0.5" />
                      <span>
                        {[activeOrder.address, activeOrder.city, activeOrder.pincode]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </p>
                  </div>

                  {Array.isArray(activeOrder.items) && activeOrder.items.length > 0 && (
                    <div className="p-3 rounded-2xl bg-slate-50 border border-gray-100">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                        Fresh Items ({activeOrder.items.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeOrder.items.map((item, i) => (
                          <span
                            key={i}
                            className="text-xs font-semibold text-gray-700 bg-white px-2.5 py-1 rounded-lg border border-gray-200/80"
                          >
                            {item.name || item.productName || 'Seafood Item'} × {item.quantity || 1}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Workflow Action Controls */}
                <div className="md:col-span-5 flex flex-col justify-center gap-2.5 md:border-l md:border-gray-100 md:pl-6">
                  {activeOrder.delivery_status === 'ASSIGNED' && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusUpdate(activeOrder.id, 'ACCEPTED')}
                      className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-md cursor-pointer transition disabled:opacity-60"
                    >
                      Accept Delivery
                    </button>
                  )}

                  {activeOrder.delivery_status === 'SHIPPED' && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusUpdate(activeOrder.id, 'ON_THE_WAY')}
                      className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow-md cursor-pointer transition disabled:opacity-60"
                    >
                      Start Trip (On The Way)
                    </button>
                  )}

                  {activeOrder.delivery_status === 'ON_THE_WAY' && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusUpdate(activeOrder.id, 'REACHED_DESTINATION')}
                      className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-md cursor-pointer transition disabled:opacity-60"
                    >
                      Mark Reached Destination
                    </button>
                  )}

                  {activeOrder.delivery_status === 'DESTINATION_REACHED' &&
                    activeOrder.payment_type === 'COD' &&
                    !activeOrder.is_paid && (
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleStatusUpdate(activeOrder.id, 'PAYMENT_COLLECTED')}
                        className="w-full py-3 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3b] text-white text-sm font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
                      >
                        <IndianRupee size={16} className="text-[#42cbf5]" />
                        Collect COD Cash (₹{activeOrder.amount})
                      </button>
                    )}

                  {(activeOrder.delivery_status === 'WAITING_FOR_CUSTOMER' ||
                    (activeOrder.delivery_status === 'DESTINATION_REACHED' &&
                      (activeOrder.payment_type !== 'COD' || activeOrder.is_paid))) && (
                    !activeOrder.delivery_video_verified ? (
                      <button
                        type="button"
                        onClick={() => setVideoModalOrder(activeOrder)}
                        className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-sm font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition"
                      >
                        <Video size={16} />
                        Record 360° Parcel Video (3s Required)
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <div className="w-full py-2 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5">
                          <CheckCircle size={14} /> 360° Parcel Video Verified
                        </div>
                        <button
                          type="button"
                          disabled={updating}
                          onClick={() => handleSendOtp(activeOrder)}
                          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
                        >
                          <KeyRound size={16} />
                          Send OTP & Complete Delivery
                        </button>
                      </div>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => navigate(`/delivery/map?orderId=${activeOrder.id}`)}
                    className="w-full py-2.5 rounded-xl bg-[#42cbf5]/15 hover:bg-[#42cbf5]/25 text-[#0f3d2e] border border-[#42cbf5]/40 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <Navigation size={15} />
                    Navigate on Live Map
                  </button>

                  {activeOrder.phone && (
                    <a
                      href={`tel:${activeOrder.phone}`}
                      className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold flex items-center justify-center gap-2 transition"
                    >
                      <Phone size={15} />
                      Call {activeOrder.first_name || 'Customer'} ({activeOrder.phone})
                    </a>
                  )}
                </div>
              </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: REAL RECENT TIMELINE */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm p-6">
            <h2 className="font-bold text-gray-900 text-base mb-5">Recent Activity</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-500">No recent delivery events recorded yet.</p>
            ) : (
              <div className="relative space-y-6 pl-5 border-l-2 border-gray-100 ml-1.5">
                {orders.slice(0, 6).map((ord) => (
                  <div key={ord.id} className="relative">
                    <span
                      className={`absolute -left-[27px] top-1 w-3 h-3 rounded-full ring-4 ring-white ${
                        ord.delivery_status === 'DELIVERED' ? 'bg-emerald-500' : 'bg-[#42cbf5]'
                      }`}
                    />
                    <p className="text-[11px] font-semibold text-gray-400">
                      {new Date(ord.updated_at || ord.created_at).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">
                      Order #{ord.id} • {(ord.delivery_status || '').replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {ord.first_name || 'Customer'} • ₹{ord.amount} ({ord.payment_type})
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 360 PARCEL VIDEO CAPTURE MODAL */}
      {videoModalOrder && (
        <ParcelVideoModal
          order={videoModalOrder}
          onClose={() => setVideoModalOrder(null)}
          onVerified={() => refreshOrders?.(true)}
        />
      )}

      {/* DELIVERY OTP VERIFICATION MODAL */}
      {otpModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyOtp}
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Complete Order #{otpModalOrder.id}</h3>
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
              Ask customer <strong>{otpModalOrder.first_name}</strong> for the 6-digit delivery OTP.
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
              disabled={updating}
              className="w-full py-3 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3b] text-white font-bold text-sm cursor-pointer transition disabled:opacity-60"
            >
              {updating ? 'Verifying...' : 'Verify OTP & Complete'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default PartnerHome;
