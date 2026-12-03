import React, { useEffect, useMemo, useState } from 'react';
import { useAppContext } from '../../Context/AppContext';
import toast from 'react-hot-toast';
import { Receipt, Search, ExternalLink, Printer, X, CheckCircle, Clock, CreditCard, Wallet } from 'lucide-react';
import { FishSkeletonLoader } from '../../Components/LoadingScreen';

/**
 * Admin Overall Billings overview inside SellerLayout (/seller/billing).
 * Displays complete store revenue, payment breakdowns, invoice ledger, and quick invoice preview.
 */
function SellerBillings() {
  const { axios, currency } = useAppContext();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [previewOrder, setPreviewOrder] = useState(null);

  const fetchOverallBillings = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/order/seller');
      if (data.success) {
        setOrders(data.orders || []);
      } else {
        toast.error(data.message || 'Failed to load billings');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to load billings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverallBillings();
  }, []);

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = valid.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    const onlineRevenue = valid
      .filter((o) => (o.payment_type || '').toLowerCase() === 'online')
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    const codRevenue = valid
      .filter((o) => (o.payment_type || '').toLowerCase() !== 'online')
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    const paidCount = valid.filter((o) => o.is_paid || o.status === 'Delivered').length;
    return {
      totalOrders: valid.length,
      totalRevenue,
      onlineRevenue,
      codRevenue,
      paidCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        paymentFilter === 'ALL' ||
        (paymentFilter === 'ONLINE' && (order.payment_type || '').toLowerCase() === 'online') ||
        (paymentFilter === 'COD' && (order.payment_type || '').toLowerCase() !== 'online') ||
        (paymentFilter === 'PAID' && (order.is_paid || order.status === 'Delivered')) ||
        (paymentFilter === 'PENDING' && !order.is_paid && order.status !== 'Delivered');

      const q = searchTerm.trim().toLowerCase();
      if (!q) return matchesFilter;
      const customerName = `${order.address?.first_name || ''} ${order.address?.last_name || ''}`.toLowerCase();
      return (
        matchesFilter &&
        (String(order.order_id).includes(q) ||
          customerName.includes(q) ||
          String(order.address?.phone || '').includes(q))
      );
    });
  }, [orders, paymentFilter, searchTerm]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-10">
        <FishSkeletonLoader label="Loading overall billings..." />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50/50 min-h-screen font-sans text-gray-800 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Receipt className="text-[#0f3d2e]" size={28} />
            Overall Billings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Store-wide revenue ledger, payment status, and customer invoices
          </p>
        </div>

        <a
          href="/billing/login"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0f3d2e] hover:bg-[#14533f] text-white font-bold text-sm shadow-md transition-all w-fit"
        >
          <span>Open Billing Staff Portal</span>
          <ExternalLink size={16} />
        </a>
      </div>

      {/* Overall Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold mb-2">
            <span>TOTAL REVENUE</span>
            <Receipt size={18} className="text-[#0f3d2e]" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {currency}{stats.totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-gray-400 mt-1">{stats.totalOrders} active orders</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold mb-2">
            <span>ONLINE PAYMENTS</span>
            <CreditCard size={18} className="text-[#0284c7]" />
          </div>
          <p className="text-2xl font-bold text-[#0284c7]">
            {currency}{stats.onlineRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-gray-400 mt-1">UPI / Cards / NetBanking</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold mb-2">
            <span>COD BILLINGS</span>
            <Wallet size={18} className="text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-600">
            {currency}{stats.codRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-gray-400 mt-1">Cash / Doorstep UPI</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold mb-2">
            <span>SETTLED BILLS</span>
            <CheckCircle size={18} className="text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-600">
            {stats.paidCount} / {stats.totalOrders}
          </p>
          <p className="text-xs text-gray-400 mt-1">Paid & completed invoices</p>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search order ID, customer name or phone..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#42cbf5] focus:bg-white transition"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'ONLINE', 'COD', 'PAID', 'PENDING'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPaymentFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                paymentFilter === tab
                  ? 'bg-[#42cbf5] text-black shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Overall Billing Ledger Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase border-b border-gray-100">
              <tr>
                <th className="px-5 py-4">Bill / Order</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Items</th>
                <th className="px-5 py-4">Payment</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.map((order) => {
                const isSettled = order.is_paid || order.status === 'Delivered';
                return (
                  <tr key={order.order_id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-bold text-gray-900">#{order.order_id}</span>
                      <div className="text-xs text-gray-400">
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-gray-800">
                        {order.address?.first_name} {order.address?.last_name}
                      </p>
                      <p className="text-xs text-gray-500">{order.address?.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-600">
                      {order.products?.length || 0} item(s)
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800 text-xs font-bold">
                        {order.payment_type || 'COD'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          isSettled
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {isSettled ? <CheckCircle size={12} /> : <Clock size={12} />}
                        {isSettled ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-bold text-gray-900 text-base">
                      {currency}{order.amount}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setPreviewOrder(order)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#42cbf5]/15 hover:bg-[#42cbf5] text-[#0f3d2e] hover:text-black font-bold text-xs transition cursor-pointer"
                      >
                        View Bill
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredOrders.length === 0 && (
          <div className="py-12 text-center text-gray-400 text-sm">No matching bills found.</div>
        )}
      </div>

      {/* Quick Invoice Preview Modal */}
      {previewOrder && (
        <div
          onClick={() => setPreviewOrder(null)}
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Invoice #{previewOrder.order_id}</h3>
                <p className="text-xs text-gray-500">
                  {new Date(previewOrder.created_at).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOrder(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="text-sm space-y-1 bg-gray-50 p-3.5 rounded-2xl">
              <p className="font-bold text-gray-900">
                {previewOrder.address?.first_name} {previewOrder.address?.last_name}
              </p>
              <p className="text-xs text-gray-600">{previewOrder.address?.phone}</p>
              <p className="text-xs text-gray-600">
                {previewOrder.address?.address}, {previewOrder.address?.city} - {previewOrder.address?.pincode}
              </p>
              {previewOrder.delivery_slot && (
                <p className="text-xs font-bold text-[#0f3d2e] pt-1">
                  Slot: {previewOrder.delivery_slot}
                </p>
              )}
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {previewOrder.products?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm py-1.5 border-b border-gray-50">
                  <span className="text-gray-700">
                    {item.product_name} × {item.quantity}
                  </span>
                  <span className="font-bold text-gray-900">
                    {currency}{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-dashed border-gray-200">
              <span className="font-bold text-gray-900">Grand Total ({previewOrder.payment_type})</span>
              <span className="text-2xl font-bold text-[#0f3d2e]">
                {currency}{previewOrder.amount}
              </span>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-[#42cbf5] hover:bg-[#1dc1f2] text-black font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer size={16} /> Print
              </button>
              <button
                type="button"
                onClick={() => setPreviewOrder(null)}
                className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerBillings;
