import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Fish,
  Globe,
  Link2,
  Copy,
  Check,
  ShieldCheck,
  Snowflake,
  ChefHat,
  ArrowRight,
  Award,
  BookOpen,
} from 'lucide-react';

const SITE_ORIGIN = typeof window !== 'undefined' ? window.location.origin : 'https://nrfishmarket.com';

const SEO_CATEGORIES = [
  {
    title: 'Fresh Marine Fish & Coastal Seafood',
    slug: '/products/Seafood',
    keywords: 'Fresh sea fish online, Vanjaram Seer steaks, Long Rayed Silver Biddy, Wild catch coastal fish',
    desc: 'Harvested daily from coastal landing centers and chilled immediately between 0°C and 4°C without ammonia or formalin.',
  },
  {
    title: 'Artisanal Custom Fish Cuts',
    slug: '/products/FreshCuts',
    keywords: 'Boneless fish fillet, Curry cut fish online, Cube cut fish delivery, Whole cleaned fish',
    desc: 'Cleaned, descaled, and custom cut into Whole Cleaned, Curry Cut, Cube Cut, Steaks, or Skinless Boneless Fillets.',
  },
  {
    title: 'Farm-Fresh Country Poultry & Tender Mutton',
    slug: '/products/Poultry',
    keywords: 'Fresh chicken curry cut, Antibiotic free poultry, Tender goat mutton cubes online',
    desc: 'Traceable antibiotic-residue-free poultry and pasture-raised goat cuts chilled hygienically for evening delivery.',
  },
  {
    title: 'Chef-Style Ready-to-Cook Marinades',
    slug: '/products/ReadyToCook',
    keywords: 'Marinated fish fry ready to cook, Coastal masala tawa fish, Quick seafood dinner packs',
    desc: 'Traditional South Indian spiced seafood marinades crafted without artificial preservatives.',
  },
];

const BACKLINK_SNIPPETS = [
  {
    label: 'Primary Storefront Backlink (High Authority Anchor)',
    anchorText: 'NR Fish Market — Fresh Coastal Seafood & Custom Fish Cuts Delivered',
    url: `${SITE_ORIGIN}/`,
  },
  {
    label: 'Seafood Category Backlink',
    anchorText: 'Buy Fresh Sea Fish & Coastal Catch Online at NR Fish Market',
    url: `${SITE_ORIGIN}/products/Seafood`,
  },
  {
    label: 'Fresh Catch Sourcing & Cut Standards Guide',
    anchorText: 'NR Fish Market Seafood Sourcing, Cut Guide & Cold-Chain Standards',
    url: `${SITE_ORIGIN}/fish-market-guide`,
  },
];

const FISH_GUIDES = [
  {
    heading: 'Small Count-Based Fish vs. Big Whole Fish Cuts',
    body: 'Small reef & coastal species like Mathi (Sardine), Nethili (Anchovy), and Pulli Motha (Long Rayed Silver Biddy) are portioned by fish count per kilogram (e.g., 10–12 pcs/kg). Larger catch such as Vanjaram (Seer), Snapper, and Reef Cod (1.0 kg – 2.3 kg+ whole) are sliced into even steaks, curry cuts, or boneless fillets with natural whole-piece weight variance.',
  },
  {
    heading: 'Zero-Chemical Ice-Chilled Cold Chain (0°C to 4°C)',
    body: 'Every catch undergoes multi-point freshness checks — clear eyes, bright crimson gills, and firm sea-fresh flesh — before custom cutting in sanitized stainless steel rooms.',
  },
  {
    heading: 'Transparent Net Weight & Wastage Disclosure',
    body: 'We publish both pre-cleaned Gross Weight, guaranteed Net Pack Weight, and expected cleaning trim/wastage upfront on every product card so families always know exact edible portions.',
  },
];

function FishMarketBacklinks() {
  const [copiedIdx, setCopiedIdx] = useState(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'NR Fish Market Directory, Seafood Sourcing Guide & Backlinks | Fresh Seafood Online';
    window.scrollTo(0, 0);
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const copySnippet = (html, idx) => {
    navigator.clipboard.writeText(html).then(() => {
      setCopiedIdx(idx);
      toast.success('SEO backlink HTML copied!');
      setTimeout(() => setCopiedIdx(null), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/50 via-white to-emerald-50/30 py-10 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* HERO SEO BANNER */}
        <header className="rounded-3xl bg-gradient-to-r from-[#0f3d2e] via-[#134e3b] to-[#0c4a6e] text-white p-8 sm:p-10 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-[#42cbf5]">
              <Globe size={14} />
              NR Fish Market Authority Directory &amp; Seafood Guide
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              Coastal Fresh Catch, Custom Cuts &amp; Verified Seafood Backlink Resource
            </h1>
            <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed">
              Official NR Fish Market coastal seafood encyclopedia, internal category hub, and partner backlink center designed for culinary bloggers, local food guides, and seafood lovers across India.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#42cbf5] hover:bg-[#1dc1f2] text-gray-900 font-bold text-sm transition"
              >
                Explore Today&apos;s Catch <ArrowRight size={15} />
              </Link>
              <Link
                to="/delivery-information"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm border border-white/25 transition"
              >
                Delivery Zones &amp; Slots
              </Link>
            </div>
          </div>
        </header>

        {/* TRUST HIGHLIGHTS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon: Snowflake, title: '0°C – 4°C Cold-Chain', text: 'Chemical-free ice handling from harbor dock to doorstep.' },
            { icon: ChefHat, title: 'Cut-to-Order Precision', text: 'Whole Cleaned, Curry Cut, Cube Cut, Steaks, & Boneless Fillet.' },
            { icon: ShieldCheck, title: 'FSSAI Quality Verified', text: 'Full transparent Net Weight, Gross Weight & Min. Wastage metrics.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs space-y-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0f3d2e] flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <h2 className="font-bold text-gray-900 text-base">{item.title}</h2>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{item.text}</p>
              </div>
            );
          })}
        </section>

        {/* CATEGORY DEEP LINKS FOR INTERNAL SEO AUTHORITY */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-6">
          <div className="flex items-center gap-2">
            <Fish size={22} className="text-[#0284c7]" />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Shop Fresh Seafood &amp; Meat Categories (Direct Internal Links)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SEO_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={cat.slug}
                className="group p-5 rounded-2xl border border-gray-200 hover:border-[#42cbf5] hover:bg-sky-50/30 transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="font-bold text-lg text-[#0f3d2e] group-hover:text-[#0284c7] flex items-center justify-between">
                    {cat.title}
                    <ArrowRight size={16} className="opacity-70 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">{cat.desc}</p>
                </div>
                <p className="text-[11px] font-semibold text-gray-400">
                  Keywords: {cat.keywords}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* FISH MARKET KNOWLEDGE & SEO CONTENT */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <BookOpen size={22} className="text-[#0f3d2e]" />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Seafood Buying, Portion Sizing &amp; Culinary Reference Guide
            </h2>
          </div>
          <div className="space-y-4">
            {FISH_GUIDES.map((g) => (
              <article key={g.heading} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <h3 className="font-bold text-base text-gray-900 mb-1">{g.heading}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{g.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* PARTNER & MEDIA BACKLINK SNIPPETS */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Link2 size={22} className="text-[#0284c7]" />
                NR Fish Market Official Backlinks &amp; Partner Anchors
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Ready-to-embed semantic backlinks for food blogs, coastal recipe features, culinary portals, and local business directories.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-[#0f3d2e] border border-emerald-200 text-xs font-bold">
              <Award size={13} /> Verified Publisher Links
            </span>
          </div>

          <div className="space-y-3">
            {BACKLINK_SNIPPETS.map((item, idx) => {
              const htmlSnippet = `<a href="${item.url}" title="${item.anchorText}">${item.anchorText}</a>`;
              return (
                <div key={item.label} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0f3d2e]">{item.label}</p>
                    <code className="block text-xs text-sky-900 bg-white px-3 py-2 rounded-xl border border-gray-200 overflow-x-auto">
                      {htmlSnippet}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => copySnippet(htmlSnippet, idx)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3b] text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    {copiedIdx === idx ? <Check size={14} className="text-[#42cbf5]" /> : <Copy size={14} />}
                    {copiedIdx === idx ? 'Copied!' : 'Copy HTML'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export default FishMarketBacklinks;
