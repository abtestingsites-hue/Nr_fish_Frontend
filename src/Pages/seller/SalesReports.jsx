import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../Context/AppContext';
import toast from 'react-hot-toast';
import { FileText, Download, Send, Calendar, TrendingUp, ShoppingBag, Package, Loader2 } from 'lucide-react';

function SalesReports() {
  const { axios } = useAppContext();
  const today = new Date().toLocaleDateString('en-CA');

  const [reports, setReports] = useState([]);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [reportType, setReportType] = useState('DAILY');
  const [generating, setGenerating] = useState(false);

  const fetchReports = async () => {
    try {
      const { data } = await axios.get('/api/report/list');
      if (data.success) setReports(data.reports || []);
    } catch {
      toast.error('Failed to load sales reports');
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const { data } = await axios.post('/api/report/generate', {
        startDate,
        endDate,
        reportType,
        sendWhatsapp: true,
      });
      if (data.success) {
        toast.success('PDF Report generated & sent to Admin WhatsApp!');
        fetchReports();
      } else {
        toast.error(data.message || 'Generation failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const handleResendWhatsapp = async (id) => {
    try {
      const { data } = await axios.post(`/api/report/send-whatsapp/${id}`);
      if (data.success) {
        toast.success('Report sent to Admin WhatsApp');
        fetchReports();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Failed to send WhatsApp');
    }
  };

  const latest = reports[0];

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Daily &amp; Custom Sales Reports</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Auto-generates daily at 11:59 PM IST in PDF format &amp; dispatches to Admin WhatsApp.
          </p>
        </div>
      </div>

      {/* Latest KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Latest Turnover</span>
            <TrendingUp size={16} className="text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-gray-900 mt-2">₹{Number(latest?.total_turnover || 0).toFixed(2)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Total Profit</span>
            <TrendingUp size={16} className="text-sky-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-2">₹{Number(latest?.total_profit || 0).toFixed(2)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Total Orders</span>
            <ShoppingBag size={16} className="text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-gray-900 mt-2">{latest?.total_orders || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Opening / Closing Stock</span>
            <Package size={16} className="text-amber-600" />
          </div>
          <p className="text-lg font-black text-gray-900 mt-2">
            {Number(latest?.opening_stock_kg || 0).toFixed(1)} kg / {Number(latest?.closing_stock_kg || 0).toFixed(1)} kg
          </p>
        </div>
      </div>

      {/* Custom Report Generator */}
      <form onSubmit={handleGenerate} className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Start Date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">End Date</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm" required />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Report Type</label>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm">
            <option value="DAILY">Daily Report</option>
            <option value="CUSTOM">Custom Range Report</option>
          </select>
        </div>
        <button type="submit" disabled={generating} className="w-full py-2.5 px-4 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3a] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60">
          {generating ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
          <span>{generating ? 'Generating...' : 'Generate PDF & Send'}</span>
        </button>
      </form>

      {/* Saved Reports Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Turnover</th>
                <th className="px-4 py-3">Profit</th>
                <th className="px-4 py-3">Open / Close Stock</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reports.length === 0 ? (
                <tr><td colSpan="7" className="px-4 py-8 text-center text-gray-400">No reports generated yet.</td></tr>
              ) : reports.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50/70">
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">{String(r.report_date).slice(0, 10)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800">{r.report_type}</span></td>
                  <td className="px-4 py-3">{r.total_orders}</td>
                  <td className="px-4 py-3 font-bold">₹{Number(r.total_turnover).toFixed(2)}</td>
                  <td className="px-4 py-3 text-emerald-700 font-bold">₹{Number(r.total_profit).toFixed(2)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{Number(r.opening_stock_kg).toFixed(1)} kg / {Number(r.closing_stock_kg).toFixed(1)} kg</td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    {r.pdf_url && (
                      <a href={r.pdf_url} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-bold inline-flex items-center gap-1">
                        <Download size={13} /> PDF
                      </a>
                    )}
                    <button type="button" onClick={() => handleResendWhatsapp(r.id)} className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                      <Send size={13} /> WhatsApp
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SalesReports;
