import React from 'react';
import { Calendar, Clock, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function getLocalTodayDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTime12h(time24) {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}

/**
 * Validates delivery mode selection and returns { valid, deliverySlot, error }.
 * Immediate does not require date/time; Schedule requires a future date & time.
 */
export function validateDeliverySlot({ deliveryMode, scheduledDate, scheduledTime }) {
  if (!deliveryMode) {
    return { valid: false, error: 'Please select a delivery time option (Immediate or Schedule)' };
  }
  if (deliveryMode === 'immediate') {
    return { valid: true, deliverySlot: 'Immediate Delivery' };
  }
  if (!scheduledDate) {
    return { valid: false, error: 'Please select a scheduled delivery date' };
  }
  if (!scheduledTime) {
    return { valid: false, error: 'Please select a scheduled delivery time' };
  }
  const chosen = new Date(`${scheduledDate}T${scheduledTime}`);
  if (isNaN(chosen.getTime()) || chosen <= new Date()) {
    return { valid: false, error: 'Please choose a future date and time' };
  }
  return {
    valid: true,
    deliverySlot: `Scheduled: ${scheduledDate} at ${formatTime12h(scheduledTime)}`,
  };
}

/**
 * Required delivery slot selector offering Immediate (no date/time required)
 * or Schedule (required date + time inputs).
 */
function DeliverySlotPicker({
  deliveryMode,
  setDeliveryMode,
  scheduledDate,
  setScheduledDate,
  scheduledTime,
  setScheduledTime,
  slotError,
  setSlotError,
}) {
  const todayStr = getLocalTodayDate();

  const isWithinTwoHours = (() => {
    if (deliveryMode !== 'schedule' || !scheduledDate || !scheduledTime) return false;
    const chosen = new Date(`${scheduledDate}T${scheduledTime}`);
    if (isNaN(chosen.getTime())) return false;
    const diffHours = (chosen.getTime() - Date.now()) / (1000 * 60 * 60);
    return diffHours > 0 && diffHours < 2;
  })();

  return (
    <div
      className={`pt-4 border-t border-gray-200 space-y-4 rounded-xl transition-all ${
        slotError ? 'ring-2 ring-red-400 bg-red-50/30 p-3' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
          <Clock size={16} className="text-[#42cbf5]" />
          Delivery Time Slot
          <span className="text-red-500 font-bold">*</span>
        </span>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#42cbf5]/15 text-[#0f3d2e]">
          Required
        </span>
      </div>

      {/* Option Cards: Immediate vs Schedule */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setDeliveryMode('immediate');
            setSlotError?.(false);
          }}
          className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
            deliveryMode === 'immediate'
              ? 'border-[#42cbf5] bg-[#42cbf5]/10 shadow-sm'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <div
            className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
              deliveryMode === 'immediate' ? 'border-[#0f3d2e]' : 'border-gray-400'
            }`}
          >
            {deliveryMode === 'immediate' && <div className="w-2 h-2 rounded-full bg-[#0f3d2e]" />}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <Zap size={14} className="text-[#0f3d2e]" />
              Immediate
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Deliver ASAP (no date or time required)
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setDeliveryMode('schedule');
            setSlotError?.(false);
          }}
          className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
            deliveryMode === 'schedule'
              ? 'border-[#42cbf5] bg-[#42cbf5]/10 shadow-sm'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <div
            className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
              deliveryMode === 'schedule' ? 'border-[#0f3d2e]' : 'border-gray-400'
            }`}
          >
            {deliveryMode === 'schedule' && <div className="w-2 h-2 rounded-full bg-[#0f3d2e]" />}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <Calendar size={14} className="text-[#0f3d2e]" />
              Schedule
            </p>
            <p className="text-xs text-gray-500 mt-0.5">Select preferred date & time</p>
            <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#0f3d2e] border border-emerald-200">
              Online Payment Only (No COD)
            </span>
          </div>
        </button>
      </div>

      {/* Required Date & Time Picker when Schedule is selected */}
      <AnimatePresence>
        {deliveryMode === 'schedule' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Delivery Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={scheduledDate}
                    onChange={(e) => {
                      setScheduledDate(e.target.value);
                      setSlotError?.(false);
                    }}
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 outline-none focus:border-[#42cbf5] focus:bg-white transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Delivery Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => {
                      setScheduledTime(e.target.value);
                      setSlotError?.(false);
                    }}
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 outline-none focus:border-[#42cbf5] focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-gray-500 font-medium">Quick Times:</span>
                {[
                  { val: '10:00', label: '10:00 AM' },
                  { val: '13:00', label: '1:00 PM' },
                  { val: '17:00', label: '5:00 PM' },
                  { val: '19:30', label: '7:30 PM' },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => {
                      if (!scheduledDate) setScheduledDate(todayStr);
                      setScheduledTime(preset.val);
                      setSlotError?.(false);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      scheduledTime === preset.val
                        ? 'bg-[#42cbf5] border-[#42cbf5] text-black'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-[#42cbf5]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {isWithinTwoHours && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2">
                  <p className="font-semibold leading-relaxed">
                    Your order is scheduled within 2 hours, so the cancellation refund policy is not applicable. Order <strong>Immediate Delivery</strong> for fastest delivery within time.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDeliveryMode('immediate');
                      setSlotError?.(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#0f3d2e] text-white font-bold text-[11px] hover:bg-[#134e3b] transition cursor-pointer"
                  >
                    Switch to Immediate Delivery
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DeliverySlotPicker;
