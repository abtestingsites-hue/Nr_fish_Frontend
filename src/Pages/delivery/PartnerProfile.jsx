import React from 'react';
import { Bike, Phone, Mail, ShieldCheck, LogOut, PackageCheck, IndianRupee, IdCard, ExternalLink } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';

const PartnerProfile = () => {
  const navigate = useNavigate();
  const { orders = [], partnerInfo = {} } = useOutletContext() || {};

  const completedCount = orders.filter((o) => o.delivery_status === 'DELIVERED').length;

  const logout = () => {
    localStorage.removeItem('dToken');
    localStorage.removeItem('partnerInfo');
    navigate('/delivery/login');
  };

  const name = partnerInfo?.name || 'Delivery Partner';
  const mobile = partnerInfo?.mobile || 'Not linked';
  const email = partnerInfo?.email || 'No email added';
  const vehicle = partnerInfo?.vehicle_no || 'Vehicle assigned by hub';
  const partnerId = partnerInfo?.id ? String(partnerInfo.id).slice(0, 8).toUpperCase() : 'PARTNER';

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Main Profile Banner Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200/80 flex flex-col md:flex-row md:items-center gap-6">
        {partnerInfo?.photo_url ? (
          <img
            src={partnerInfo.photo_url}
            alt={name}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-2 border-[#0f3d2e]/20 shadow-lg shrink-0"
          />
        ) : (
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-[#0f3d2e] to-[#082532] text-[#42cbf5] flex items-center justify-center font-black text-3xl sm:text-4xl shadow-lg shrink-0">
            {name.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900">{name}</h2>
            <span className="bg-emerald-100 text-emerald-800 px-3 py-0.5 rounded-full text-xs font-bold border border-emerald-200">
              {partnerInfo?.is_active !== false ? 'Active Partner' : 'Inactive'}
            </span>
            <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${
              partnerInfo?.is_verified
                ? 'bg-sky-50 text-sky-700 border-sky-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}>
              {partnerInfo?.is_verified ? 'Documents Verified' : 'Pending Admin Verification'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <Phone size={15} className="text-[#0f3d2e]" /> +91 {mobile}
            </span>
            <span className="flex items-center gap-1.5">
              <Mail size={15} className="text-[#0f3d2e]" /> {email}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-xs bg-gray-100 px-2.5 py-1 rounded-lg">
              ID #{partnerId}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6 md:pl-6 md:border-l border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-black text-gray-900">
              {completedCount || partnerInfo?.total_deliveries || 0}
            </p>
            <p className="text-[11px] font-bold text-gray-400 uppercase mt-0.5">Deliveries</p>
          </div>
        </div>
      </div>

      {/* Info Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Bike size={20} />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase">Assigned Vehicle</p>
          <p className="text-base font-bold text-gray-900">{vehicle}</p>
          {partnerInfo?.vehicle_type && (
            <p className="text-xs text-gray-500">{partnerInfo.vehicle_type}</p>
          )}
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <IdCard size={20} />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase">Driver’s License</p>
          <p className="text-base font-bold text-gray-900">{partnerInfo?.license_no || 'Not provided'}</p>
          {partnerInfo?.proof_doc_url && (
            <a
              href={partnerInfo.proof_doc_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0284c7] hover:underline"
            >
              View License Document <ExternalLink size={12} />
            </a>
          )}
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <PackageCheck size={20} />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase">Assigned Dispatch Queue</p>
          <p className="text-base font-bold text-gray-900">{orders.length} Total Orders</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <IndianRupee size={20} />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase">Cash In Hand</p>
          <p className="text-base font-bold text-gray-900">
            ₹{Number(partnerInfo?.cash_in_hand || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Compliance & Logout */}
      <div className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0f3d2e]/10 text-[#0f3d2e] flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">NR Fish Market Cold-Chain Delivery</p>
            <p className="text-xs text-gray-500">Contact Store Admin to update phone or vehicle details.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="px-5 py-2.5 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white font-bold text-sm flex items-center gap-2 transition cursor-pointer"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default PartnerProfile;
