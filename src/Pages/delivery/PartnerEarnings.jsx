import React, { useMemo } from 'react';
import { IndianRupee, TrendingUp, PackageCheck, Wallet, CheckCircle2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

const PartnerEarnings = () => {
  const { orders = [], partnerInfo = {} } = useOutletContext() || {};

  const completedOrders = useMemo(
    () => orders.filter((o) => o.delivery_status === 'DELIVERED'),
    [orders]
  );

  const codCollected = useMemo(
    () =>
      completedOrders
        .filter((o) => o.payment_type === 'COD')
        .reduce((sum, o) => sum + Number(o.amount || 0), 0),
    [completedOrders]
  );

  const onlineHandled = useMemo(
    () =>
      completedOrders
        .filter((o) => o.payment_type !== 'COD')
        .reduce((sum, o) => sum + Number(o.amount || 0), 0),
    [completedOrders]
  );

  const tripCount = completedOrders.length || Number(partnerInfo?.total_deliveries || 0);
  const perDeliveryFee = 45;
  const estimatedEarnings = tripCount * perDeliveryFee;

  return (
    <div className="space-y-6">
      {/* Main Balance Banner */}
      <div className="bg-gradient-to-r from-[#071f17] via-[#0f3d2e] to-[#082532] text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-[#42cbf5] uppercase tracking-widest">
              Estimated Delivery Payout
            </span>
            <h2 className="text-4xl font-black text-white mt-2">
              ₹{estimatedEarnings.toLocaleString('en-IN')}
            </h2>
            <p className="text-xs text-gray-300 mt-1">
              Calculated at ₹{perDeliveryFee} base payout per completed drop
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15">
              <p className="text-[10px] font-bold text-gray-300 uppercase">Completed Trips</p>
              <p className="text-lg font-extrabold text-white">{tripCount}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15">
              <p className="text-[10px] font-bold text-gray-300 uppercase">COD Collected</p>
              <p className="text-lg font-extrabold text-[#7CFF6B]">
                ₹{codCollected.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15">
              <p className="text-[10px] font-bold text-gray-300 uppercase">Online Value</p>
              <p className="text-lg font-extrabold text-[#42cbf5]">
                ₹{onlineHandled.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-gray-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <PackageCheck size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Delivered Orders</p>
            <p className="text-2xl font-black text-gray-900">{completedOrders.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Wallet size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">COD Cash Handled</p>
            <p className="text-2xl font-black text-gray-900">
              ₹{Number(partnerInfo?.cash_in_hand || codCollected).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <TrendingUp size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Avg Payout / Trip</p>
            <p className="text-2xl font-black text-gray-900">₹{perDeliveryFee}</p>
          </div>
        </div>
      </div>

      {/* Completed Trip Ledger */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <IndianRupee size={18} className="text-[#0f3d2e]" /> Completed Delivery Ledger
          </h3>
          <span className="text-xs font-semibold text-gray-500">
            {completedOrders.length} settled trips
          </span>
        </div>

        {completedOrders.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No completed deliveries recorded yet. Completed orders will appear here with earnings breakdown.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {completedOrders.map((ord) => (
              <div key={ord.id} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      Order #{ord.id} • {ord.first_name || 'Customer'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(ord.delivered_at || ord.updated_at || ord.created_at).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      • {ord.payment_type}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-emerald-700">+₹{perDeliveryFee} fee</p>
                  <p className="text-[11px] text-gray-500">Order ₹{ord.amount}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerEarnings;
