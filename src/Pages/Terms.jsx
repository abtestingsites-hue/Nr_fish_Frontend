import React, { useEffect } from 'react';
import { ShieldCheck, Clock, AlertCircle, RefreshCw, Scale, Lock, Mail } from 'lucide-react';

const Terms = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/40 via-white to-gray-50 pt-24 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white p-7 sm:p-10 md:p-12 shadow-[0_12px_40px_rgba(15,61,46,0.07)] rounded-3xl border border-gray-100">
        <div className="border-b border-gray-100 pb-6 mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-[#0f3d2e] border border-emerald-200 text-xs font-bold mb-3">
            <ShieldCheck size={14} className="text-[#0284c7]" />
            <span>Customer Policy & Legal Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0f3d2e]">Terms, Policies & Cancellation</h1>
          <p className="mt-2 text-sm text-gray-500">
            <strong>NR FISH MARKET FOODS PRIVATE LIMITED (&ldquo;NR Fish Market&rdquo;)</strong> is the owner of{' '}
            <span className="text-[#0284c7] font-semibold">www.nrfishmarket.com</span> and its storefront/delivery platform (&ldquo;Platform&rdquo;).
          </p>
        </div>

        <div className="space-y-8 text-gray-700 leading-relaxed text-sm sm:text-base">
          {/* 1. Customer Registration & Privacy Policy */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5 flex items-center gap-2">
              <Lock size={18} className="text-[#0f3d2e]" />
              1. Customer Registration & Privacy Policy
            </h2>
            <p className="mb-2">
              To create a customer account and serve you better, NR Fish Market collects necessary personally identifiable details: (a) Full Name, (b) Email Address, (c) Mobile Number and contact details, (d) Postal PIN Code & Delivery Address, and (e) Order / Preference profile.
            </p>
            <p>
              By completing registration or placing an order, you agree to receive transactional and promotional updates via SMS, WhatsApp messages, phone calls, and notifications regarding order confirmation, dispatch, delivery OTP, and feedback. We never sell or rent your personal information to third-party marketing companies.
            </p>
          </section>

          {/* 2. Who Can Sign Up */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5">2. Who Can Sign Up (Customer Account Eligibility)</h2>
            <p>
              Any customer competent to enter into a legally binding contract under Section 11 of the Indian Contract Act, 1872 may create a customer account, provided they are at least <strong>18 years of age</strong>, of sound mind, and not disqualified from contracting under applicable law. Account self-registration applies strictly to customer accounts only.
            </p>
          </section>

          {/* 3. Terms of Access */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5">3. Terms of Access to Platform</h2>
            <p className="mb-2">
              NR Fish Market grants customers limited, non-commercial access rights to browse, select cuts, and order products for personal consumption—not to download (except page caching) or modify any portion of the Platform.
            </p>
            <p>
              Use of data mining, bots, automated scraping, unauthorized framing of NR Fish Market trademarks/logos, or commercial resale without express written consent is strictly prohibited and automatically terminates access permission.
            </p>
          </section>

          {/* 4. Pricing, Wastage & Weight */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5 flex items-center gap-2">
              <Scale size={18} className="text-[#0284c7]" />
              4. Pricing, Cut Options & Minimum Wastage
            </h2>
            <p>
              Prices displayed include applicable item offers and exclude taxes calculated at checkout. Fresh catch products are billed at prevailing daily market prices. Every fish or meat product lists its <strong>Product Minimum Wastage</strong> and available <strong>Cutting Ways</strong> (such as Curry Cut, Cube Cut, Steaks, Boneless Fillet, or Whole Cleaned); final net trimmed weight may vary slightly after cleaning, descaling, and custom cutting without damaging piece integrity.
            </p>
          </section>

          {/* 5. Delivery, Handling & Scheduled Payment Rule */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5 flex items-center gap-2">
              <Clock size={18} className="text-[#0f3d2e]" />
              5. Delivery, Handling & Payment Modes
            </h2>
            <p className="mb-2">
              NR Fish Market delivers within verified service PIN codes during express (Immediate) or Scheduled delivery slots. Any unavoidable weather or cold-chain transit delays will be communicated promptly.
            </p>
            <p className="font-semibold text-[#0f3d2e] bg-emerald-50/70 border border-emerald-200 px-4 py-2.5 rounded-xl">
              Scheduled Delivery Payment Rule: All Scheduled Delivery orders require <strong>Online Payment only</strong> at checkout. Cash on Delivery (COD) is available exclusively for Immediate Delivery orders within serviceable PIN codes.
            </p>
          </section>

          {/* 6. Order Cancellation Policy (Custom NR Fish Market Rules) */}
          <section className="rounded-2xl bg-gradient-to-br from-[#f0fdf9] to-[#ecfeff] border border-[#42cbf5]/45 p-5 sm:p-6 shadow-xs">
            <h2 className="text-xl font-bold text-[#0f3d2e] mb-3 flex items-center gap-2">
              <AlertCircle size={20} className="text-[#0284c7]" />
              6. Order Cancellation & Refund Policy
            </h2>
            <ul className="space-y-2.5 text-gray-800">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold shrink-0">
                  ≥ 6 HRS BEFORE
                </span>
                <span>
                  <strong>Full Refund (100%):</strong> If a <strong>Scheduled Order</strong> is cancelled <strong>6 hours or more</strong> before the scheduled delivery time slot, the <strong>full order amount</strong> will be refunded to your original payment method.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-bold shrink-0">
                  3–6 HRS BEFORE
                </span>
                <span>
                  <strong>Half Refund (50%):</strong> If a <strong>Scheduled Order</strong> is cancelled <strong>before 3 hours</strong> (between 3 hours and 6 hours prior to the scheduled delivery slot), <strong>half (50%) of the order amount</strong> will be refunded.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold shrink-0">
                  &lt; 3 HRS / EXPRESS
                </span>
                <span>
                  Scheduled orders cancelled less than <strong>3 hours</strong> before the delivery slot, or Express/Immediate delivery orders already processed and cleaned for dispatch, are non-refundable due to perishable custom preparation.
                </span>
              </li>
            </ul>
            <p className="mt-3 text-xs text-gray-600">
              NR Fish Market reserves the right to cancel an order based on daily catch availability or suspected fraudulent activity (with full refund for prepaid unfulfilled orders). Customers are requested to inspect the package seal during the 360° doorstep handover before confirming Delivery OTP.
            </p>
          </section>

          {/* 7. Returns & Refunds */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5 flex items-center gap-2">
              <RefreshCw size={18} className="text-[#0f3d2e]" />
              7. Return & Quality Refunds
            </h2>
            <p>
              Because fresh seafood and cuts are highly perishable, customers may report any freshness, damage, or missing-item issue with photo proof within <strong>2 to 24 hours</strong> of delivery via <strong>support@nrfishmarket.com</strong> for a verified replacement or refund to the original payment source.
            </p>
          </section>

          {/* 8. Customer Acceptance */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5">8. Customer Acceptance</h2>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              By creating an account or placing an order, you hereby agree to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Pay extra redelivery costs if caused by an incorrect customer name, mobile number, or delivery address.</li>
              <li>Use NR Fish Market strictly for lawful purchases in compliance with all applicable laws and regulations.</li>
              <li>Provide authentic, true information in all instances and authorize NR Fish Market to validate or reject accounts if details are found untrue.</li>
              <li>Ensure your selected delivery PIN code, address details, cut selection, and slot are accurate before checkout.</li>
              <li>Accept minor net-weight variance on custom-cut SKUs (Steaks, Cubes, Curry Cuts) resulting from trimming and minimum wastage so piece shape and quality stay intact.</li>
            </ul>
          </section>

          {/* 9. Obligations of Visitor / Customer */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5">9. Obligations of Visitor / Customer</h2>
            <p className="mb-2">You unconditionally undertake not to use the Platform to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Post or transmit unlawful, harassing, defamatory, obscene, fraudulent, or spam content or reviews.</li>
              <li>Attempt unauthorized access to backend systems, interfere with network security, or upload malicious files.</li>
              <li>Infringe NR Fish Market copyright, trademarks, logos, or brand photography without written permission.</li>
              <li>Impersonate another customer or falsify order feedback, delivery videos, or payment verification details.</li>
            </ul>
          </section>

          {/* 10. Unsubscribe & Contact */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2.5 flex items-center gap-2">
              <Mail size={18} className="text-[#0284c7]" />
              10. Unsubscribe & Grievance Contact
            </h2>
            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200/80 space-y-1.5">
              <p className="font-bold text-gray-900">NR Fish Market Foods Private Limited</p>
              <p className="text-gray-600">Kuniyamuthur, Coimbatore – 641005, Tamil Nadu, India</p>
              <p className="text-gray-600">
                <strong>Customer Care & Unsubscribe Email:</strong> support@nrfishmarket.com
              </p>
              <p className="text-xs text-gray-500 pt-1">
                To opt out of promotional messages while keeping transactional order & OTP alerts, email us at support@nrfishmarket.com.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Terms;
