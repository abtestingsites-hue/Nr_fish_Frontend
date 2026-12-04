import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import {
  X,
  QrCode,
  MessageCircle,
  Copy,
  Check,
  Smartphone,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

/**
 * Dynamic WhatsApp UPI QR Payment Modal used during temporary WhatsApp QR online checkout.
 */
function QrPaymentModal({
  isOpen,
  paymentData,
  currency = '₹',
  axios,
  onResendSuccess,
  onSubmitted,
  onPayLater,
}) {
  const [utrNumber, setUtrNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  if (!isOpen || !paymentData) return null;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(paymentData.upiId || '').then(() => {
      setCopiedUpi(true);
      toast.success('UPI ID copied!');
      setTimeout(() => setCopiedUpi(false), 2000);
    });
  };

  const handleResendWhatsApp = async () => {
    try {
      setResending(true);
      const { data } = await axios.post('/api/payment/resend-qr', {
        orderId: paymentData.internalOrderId,
      });
      if (data.success) {
        toast.success(data.message || 'Payment QR resent to WhatsApp!');
        if (onResendSuccess) onResendSuccess(data);
      } else {
        toast.error(data.message || 'Failed to resend WhatsApp QR');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not resend QR');
    } finally {
      setResending(false);
    }
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const { data } = await axios.post('/api/payment/verify', {
        orderId: paymentData.order_id,
        utrNumber: utrNumber.trim(),
        mode: 'whatsapp_qr',
      });
      if (data.success) {
        toast.success(data.message || 'Payment submitted for verification!');
        if (onSubmitted) onSubmitted(data);
      } else {
        toast.error(data.message || 'Could not submit payment verification');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 backdrop-blur-md p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-payment-modal-title"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-emerald-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0f3d2e] via-[#134e3b] to-[#0c4a6e] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
              <QrCode size={20} className="text-[#42cbf5]" />
            </div>
            <div>
              <h2 id="qr-payment-modal-title" className="text-base sm:text-lg font-bold leading-tight">
                Scan &amp; Pay via WhatsApp QR
              </h2>
              <p className="text-xs text-sky-100/90">
                Order #{paymentData.internalOrderId} • Amount: {currency}{Number(paymentData.amount || 0).toFixed(2)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onPayLater}
            aria-label="Close payment modal"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {/* WhatsApp Dispatch Notice */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-emerald-950">
              <MessageCircle size={17} className="text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#0f3d2e]">
                  Dynamic Payment QR Sent on WhatsApp
                </p>
                <p className="text-emerald-800 mt-0.5">
                  Dispatched to <strong>{paymentData.customerPhone || 'your mobile'}</strong> with exact bill amount {currency}{Number(paymentData.amount || 0).toFixed(2)}.
                </p>
              </div>
            </div>
            {paymentData.whatsappShareUrl && (
              <a
                href={paymentData.whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 transition"
              >
                Open WhatsApp <ExternalLink size={11} />
              </a>
            )}
          </div>

          {/* QR Code Showcase */}
          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-b from-slate-50 to-sky-50/50 border border-gray-200">
            <div className="p-3 rounded-2xl bg-white shadow-md border border-gray-100">
              <img
                src={paymentData.qrDataUrl}
                alt={`Dynamic UPI Payment QR for Order #${paymentData.internalOrderId}`}
                className="w-48 h-48 sm:w-52 sm:h-52 object-contain"
              />
            </div>

            <p className="text-xs font-bold text-gray-800 mt-3">
              Payable Amount:{' '}
              <span className="text-base text-[#0f3d2e] font-extrabold">
                {currency}{Number(paymentData.amount || 0).toFixed(2)}
              </span>
            </p>

            {/* UPI ID + Copy + Mobile App Intent */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3 w-full">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs">
                <span className="font-mono font-bold text-gray-800">{paymentData.upiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="text-[#0284c7] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedUpi ? <Check size={12} /> : <Copy size={12} />}
                  {copiedUpi ? 'Copied' : 'Copy'}
                </button>
              </div>

              {paymentData.upiLink && (
                <a
                  href={paymentData.upiLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#42cbf5] hover:bg-[#1dc1f2] text-gray-900 text-xs font-bold transition"
                >
                  <Smartphone size={13} />
                  Open UPI App
                </a>
              )}

              <button
                type="button"
                onClick={handleResendWhatsApp}
                disabled={resending}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={12} className={resending ? 'animate-spin' : ''} />
                Resend QR
              </button>
            </div>
          </div>

          {/* Submit Payment Confirmation Form */}
          <form onSubmit={handleConfirmPayment} className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                UPI Transaction / UTR Reference (Optional)
              </label>
              <input
                type="text"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                placeholder="e.g. 433912345678"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/20 outline-none text-sm font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#0f3d2e] hover:bg-[#13523e] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 size={16} className="text-[#42cbf5]" />
              {submitting ? 'Submitting Confirmation...' : 'I Have Paid • Confirm Order Payment'}
            </button>
          </form>

          <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck size={13} className="text-[#0284c7]" />
              Admin verifies &amp; confirms immediately
            </span>
            <button
              type="button"
              onClick={onPayLater}
              className="text-gray-600 hover:underline font-semibold cursor-pointer"
            >
              View in My Orders →
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default QrPaymentModal;
