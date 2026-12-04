import React from 'react';
import { createPortal } from 'react-dom';
import { X, Scale, Fish, AlertTriangle, Scissors, ShieldCheck, Info } from 'lucide-react';
import { formatGrams, getWeightAndFishSummary } from '../utils/productCutUtils';

/**
 * Glassmorphic Weight, Fish Count Coverage & Over-Weight Tolerance Info Modal.
 * Accessible from ProductDetails and Cart item rows via the info trigger.
 */
function WeightInfoModal({ isOpen, onClose, product, qty = 1, cutName = '' }) {
  if (!isOpen || !product) return null;

  const summary = getWeightAndFishSummary(product, qty);

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weight-info-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white/95 backdrop-blur-xl border border-sky-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0f3d2e] via-[#124d3b] to-[#0c4a6e] px-6 py-5 text-white flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 mt-0.5">
              <Info size={20} className="text-[#42cbf5]" />
            </div>
            <div>
              <h3 id="weight-info-modal-title" className="text-lg font-bold tracking-tight">
                Quantity, Fish Count &amp; Weight Guide
              </h3>
              <p className="text-xs text-sky-100/90 mt-0.5">
                {product.name}{cutName ? ` • ${cutName}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close weight information popup"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Quick stats grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200/70">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0284c7] mb-1">
                <Scale size={14} />
                Ordered Net Weight
              </div>
              <p className="text-lg font-extrabold text-gray-900">
                {summary.orderedLabel}
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {summary.qty} {summary.qty === 1 ? 'pack / unit' : 'packs / units'} × {product.weight || formatGrams(summary.baseGrams)}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/70">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0f3d2e] mb-1">
                <Fish size={14} />
                {summary.portionType === 'BIG_FISH' ? 'Whole-Fish Portion' : 'Estimated Coverage'}
              </div>
              <p className="text-lg font-extrabold text-[#0f3d2e]">
                {summary.fishCoveredDisplay}
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {summary.portionSubtext}
              </p>
            </div>
          </div>

          {/* Over-Weight Variance Box */}
          <div className="p-4 rounded-2xl bg-amber-50/85 border border-amber-200 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <AlertTriangle size={16} className="text-amber-600 shrink-0" />
              Why Your Final Pack May Be Slightly Over-Weight
            </div>
            <p className="text-xs text-amber-950/90 leading-relaxed">
              Fresh {summary.isFish ? 'whole & custom-cut fish' : 'artisanal cuts'} cannot always be trimmed to an exact gram without splitting whole portions or steaks.
              For <strong>{summary.orderedLabel}</strong> ({summary.qty} {summary.qty === 1 ? 'qty' : 'qty'}), actual weighed weight typically settles between{' '}
              <span className="font-bold underline decoration-amber-400">{summary.overWeightRange}</span>.
            </p>
            <div className="text-[11px] font-semibold text-amber-900 bg-white/80 rounded-xl px-3 py-2 border border-amber-200/70">
              Per NR Fish Market Terms: minor over-weight / under-weight variance on cut SKUs is settled transparently at delivery or adjusted on your order.
            </div>
          </div>

          {/* Gross vs Net & Minimum Wastage */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 font-medium flex items-center gap-1.5">
                <Scissors size={14} className="text-[#0f3d2e]" />
                Pre-Cleaned Gross Weight ({summary.qty}×)
              </span>
              <span className="font-bold text-gray-900">{summary.grossTotalLabel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 font-medium">Cleaning / Minimum Wastage</span>
              <span className="font-bold text-amber-700">{summary.wastageDisplay}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
              <span className="text-gray-700 font-bold">Guaranteed Packed Net Weight</span>
              <span className="font-extrabold text-[#0f3d2e]">{summary.orderedLabel}+ ({summary.fishCoveredDisplay})</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-gray-500 bg-sky-50/50 rounded-xl px-3.5 py-2.5 border border-sky-100">
            <ShieldCheck size={15} className="text-[#0284c7] shrink-0" />
            <span>
              Cleaned fresh after order confirmation using chemical-free ice-chilled handling (0°C to 4°C).
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#0f3d2e] hover:bg-[#13523e] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default WeightInfoModal;
