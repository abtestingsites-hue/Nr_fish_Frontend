import React from 'react';
import { Link } from 'react-router-dom';
import { assets } from '../assets/assets';

/**
 * Shared ocean-emerald branded authentication layout used across all portal login pages
 * (Admin/Seller, Billing Counter, Delivery Partner) for consistent visual identity.
 */
function AuthCardShell({ portalBadge, title, subtitle, icon: Icon, children, footerNote, maxWidthClass = "sm:max-w-md" }) {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#071f17] via-[#0f3d2e] to-[#061822] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      {/* Decorative Ocean Glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#42cbf5]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#7CFF6B]/10 blur-3xl pointer-events-none" />

      <div className={`relative z-10 sm:mx-auto sm:w-full ${maxWidthClass}`}>
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.38)] border border-white/30 overflow-hidden">
          {/* Top Brand Banner */}
          <div className="bg-gradient-to-r from-[#0f3d2e] to-[#134e3b] px-7 py-6 text-white flex items-center justify-between border-b border-white/10">
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src={assets.Logo}
                alt="NR Fish Market"
                className="w-14 h-11 object-contain bg-transparent [filter:drop-shadow(0_0_2px_rgba(255,255,255,0.95))_drop-shadow(0_0_6px_rgba(255,255,255,0.55))] group-hover:scale-105 transition-transform"
              />
              <div>
                <p className="brand-font text-2xl text-white leading-none">NR Fish Market</p>
                {portalBadge && (
                  <span className="inline-block mt-1 text-xs font-bold text-[#42cbf5]">
                    {portalBadge}
                  </span>
                )}
              </div>
            </Link>
            {Icon && (
              <div className="w-11 h-11 rounded-2xl bg-[#42cbf5] text-black flex items-center justify-center shadow-lg shrink-0">
                <Icon size={22} strokeWidth={2.2} />
              </div>
            )}
          </div>

          {/* Card Body */}
          <div className="px-7 py-7 sm:px-8">
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{title}</h1>
              {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
            </div>

            {children}

            {footerNote && (
              <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                {footerNote}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthCardShell;
