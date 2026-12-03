import React, { useContext, useEffect, useState, useRef } from 'react';
import { AppContext } from '../Context/AppContext';
import { toast } from 'react-hot-toast';
import { FishSkeletonLoader } from '../Components/LoadingScreen';
import LiveOrderMap from '../Components/LiveOrderMap';
import OrderDeliveredCelebration from '../Components/OrderDeliveredCelebration';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
    ChevronDown,
    ChevronUp,
    CheckCircle,
    Fish,
    Bike,
    ChefHat,
    Snowflake,
    ReceiptText,
    Anchor,
    BadgeCheck,
    MapPin,
    XCircle,
    Clock,
    CreditCard,
    User,
    Phone,
    Navigation,
    ArrowRight,
    Calendar
} from 'lucide-react';
import { assets } from '../assets/assets';
import { motion, AnimatePresence } from 'framer-motion';

const TrackOrder = () => {
    const { user, setShowUserLogin, axios, currency } = useContext(AppContext);
    const navigate = useNavigate();
    const location = useLocation();
    const { orderId } = useParams(); // Get orderId from URL

    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showDetailedSteps, setShowDetailedSteps] = useState(false);
    const pollingInterval = useRef(null);
    const prevOrderStatusRef = useRef(null);

    // Compact 5-Stage Swiggy-Style Tracking Steps with domain-specific Seafood & Courier icons
    const compactStages = [
        { key: 'placed', label: 'Placed', title: 'Order Placed', desc: 'Your fresh catch order is confirmed.', icon: Anchor },
        { key: 'preparing', label: 'Preparing', title: 'Cleaning & Ice Packing', desc: 'Freshly cleaned, cut & vacuum-sealed cold.', icon: ChefHat },
        { key: 'ontheway', label: 'On the Way', title: 'Express Rider En Route', desc: 'Rider is heading toward your doorstep.', icon: Bike },
        { key: 'near', label: 'At Door', title: 'Arrived Nearby', desc: 'Delivery partner has arrived at your pin.', icon: MapPin },
        { key: 'delivered', label: 'Delivered', title: 'Order Delivered', desc: 'Delivered fresh! Enjoy your coastal meal.', icon: BadgeCheck },
    ];

    // Detailed Sub-Stages (optional expandable view)
    const timelineSteps = [
        { status: 'Order Placed', label: 'Order Placed', desc: 'Order received.', icon: ReceiptText },
        { status: 'Order Confirmed', label: 'Order Confirmed', desc: 'Store confirmed catch.', icon: Anchor },
        { status: 'Preparing', label: 'Cleaning & Cutting', desc: 'Freshly cut & cleaned.', icon: ChefHat },
        { status: 'Packing', label: 'Ice-Chilled Packing', desc: 'Vacuum packed & iced.', icon: Snowflake },
        { status: 'Out for Delivery', label: 'Rider Assigned', desc: 'Assigned to delivery partner.', icon: Bike },
        { status: 'Shipping', label: 'En Route', desc: 'Chilled box on the way.', icon: Bike },
        { status: 'Destination Reached', label: 'Destination Reached', desc: 'Rider arrived at drop.', icon: MapPin },
        { status: 'Waiting for Customer', label: 'Handover & 360° Check', desc: 'Waiting for handover.', icon: User },
        { status: 'Payment Verification', label: 'Payment Verification', desc: 'Verifying payment.', icon: CreditCard },
        { status: 'Delivered', label: 'Order Delivered', desc: 'Handed over fresh.', icon: BadgeCheck },
        { status: 'Completed', label: 'Order Completed', desc: 'Transaction closed.', icon: CheckCircle },
    ];

    const getCompactStageIndex = (status) => {
        const s = (status || '').toLowerCase();
        if (s.includes('completed') || s.includes('delivered')) return 4;
        if (s.includes('waiting') || s.includes('destination') || s.includes('payment verification')) return 3;
        if (s.includes('shipping') || s.includes('out for delivery')) return 2;
        if (s.includes('packing') || s.includes('preparing')) return 1;
        return 0;
    };

    const getActiveStepIndex = (status) => {
        const index = timelineSteps.findIndex(step => step.status === status);
        return index !== -1 ? index : 0;
    };

    // Fetch Single Order details (Polled)
    const fetchSingleOrder = async ({ silent = false } = {}) => {
        try {
            const { data } = await axios.post('/api/order/single', { orderId }, silent ? { skipLoader: true } : undefined);
            if (data.success) {
                const nextOrder = data.order;
                const prevStatus = (prevOrderStatusRef.current || '').toLowerCase();
                const nextStatus = (nextOrder?.status || '').toLowerCase();
                const wasDelivered = prevStatus.includes('delivered') || prevStatus.includes('completed');
                const nowDelivered = nextStatus.includes('delivered') || nextStatus.includes('completed');
                if (prevStatus && !wasDelivered && nowDelivered) {
                    toast.success('Order Delivered! Your fresh catch has arrived.');
                }
                prevOrderStatusRef.current = nextOrder?.status || null;
                setSelectedOrder(nextOrder);
            }
        } catch (error) {
            console.error("Polling Error:", error);
        }
    };

    // Initial Load & Auth Check
    useEffect(() => {
        if (!user) {
            toast.error("Please login to track orders");
            setShowUserLogin(true);
            navigate('/');
            return;
        }

        const init = async () => {
            setLoading(true);
            try {
                if (orderId) {
                    await fetchSingleOrder();
                    pollingInterval.current = setInterval(() => fetchSingleOrder({ silent: true }), 5000);
                } else {
                    const { data } = await axios.get('/api/order/user');
                    if (data.success) {
                        setOrders(data.orders);
                    } else {
                        toast.error("Failed to fetch orders");
                    }
                }
            } catch (error) {
                console.error(error);
                toast.error("Error loading order data");
            } finally {
                setLoading(false);
            }
        };

        if (user) init();

        return () => {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
        };
    }, [user, navigate, setShowUserLogin, axios, orderId]);


    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <FishSkeletonLoader label="Tracking your order..." />
        </div>
    );

    // --- VIEW: SINGLE ORDER TRACKING (Swiggy-Style Live Map + Compact Timeline) ---
    if (orderId && selectedOrder) {
        const activeIndex = getActiveStepIndex(selectedOrder.status);
        const compactIndex = getCompactStageIndex(selectedOrder.status);
        const currentStage = compactStages[compactIndex] || compactStages[0];
        const isDelivered = compactIndex === 4;

        return (
            <div className="pt-24 pb-16 px-4 md:px-8 bg-gradient-to-b from-blue-50/40 via-white to-gray-50 min-h-screen font-sans">
                <div className="max-w-[1320px] mx-auto">
                    {/* Compact Header Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 bg-white/90 backdrop-blur-md p-3.5 md:p-4 rounded-3xl border border-blue-100/70 shadow-[0_8px_28px_rgba(66,203,245,0.06)]">
                        <div className="flex items-center gap-3.5">
                            <button
                                onClick={() => navigate('/my-orders')}
                                className="w-10 h-10 rounded-2xl bg-gray-50 hover:bg-[#42cbf5] hover:text-black border border-gray-200/80 flex items-center justify-center transition-all shadow-sm active:scale-95 group cursor-pointer"
                            >
                                <ArrowRight className="rotate-180 text-gray-700 group-hover:text-black w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
                            </button>
                            <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="text-xl md:text-2xl font-black text-gray-900">
                                        Order #{String(selectedOrder.order_id).slice(0, 8)}
                                    </h1>
                                    <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#42cbf5]/15 text-[#0284c7] border border-[#42cbf5]/30">
                                        {selectedOrder.status || 'Order Placed'}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500 font-medium mt-0.5">
                                    Placed on {new Date(selectedOrder.created_at || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    {selectedOrder.delivery_slot ? ` • ${selectedOrder.delivery_slot}` : ''}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto">
                            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-xs font-bold">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                                Live Updates
                            </div>
                        </div>
                    </div>

                    {/* HAPPY FISH JUMP CELEBRATION (Appears once order is delivered) */}
                    {isDelivered && (
                        <OrderDeliveredCelebration
                            orderId={selectedOrder.order_id}
                            agentName={selectedOrder.delivery_agent_name}
                            className="mb-5"
                        />
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-[1.618fr_1fr] gap-5 items-start">

                        {/* LEFT COLUMN (62%): COMPACT SWIGGY ORDER TIMELINE + LIVE MAP */}
                        <div className="space-y-4">

                            {/* 1. COMPACT SWIGGY-STYLE HORIZONTAL ORDER TIMELINE (Above Map so both fit cleanly) */}
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-3xl shadow-[0_10px_32px_rgba(0,0,0,0.04)] border border-gray-100 p-4 md:p-5"
                            >
                                {/* Current Stage Summary Strip */}
                                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#42cbf5] to-[#0284c7] text-white flex items-center justify-center shadow-md shrink-0">
                                            <currentStage.icon size={19} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-base md:text-lg font-bold text-gray-900 leading-tight">
                                                    {currentStage.title}
                                                </h3>
                                                <span className="w-2 h-2 rounded-full bg-[#42cbf5] animate-ping"></span>
                                            </div>
                                            <p className="text-xs text-gray-500 font-medium mt-0.5">
                                                {currentStage.desc}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setShowDetailedSteps((v) => !v)}
                                        className="text-xs font-bold text-[#0284c7] hover:text-black bg-sky-50 hover:bg-[#42cbf5]/30 px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors cursor-pointer"
                                    >
                                        <span>{showDetailedSteps ? 'Hide Details' : 'All Steps'}</span>
                                        {showDetailedSteps ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                    </button>
                                </div>

                                {/* Horizontal 5-Milestone Stepper */}
                                <div className="relative px-2">
                                    {/* Background Track */}
                                    <div className="absolute left-7 right-7 top-5 h-1.5 bg-gray-100 rounded-full"></div>
                                    {/* Active Progress Fill */}
                                    <motion.div
                                        className="absolute left-7 top-5 h-1.5 bg-gradient-to-r from-[#0f3d2e] via-[#0284c7] to-[#42cbf5] rounded-full shadow-[0_0_10px_rgba(66,203,245,0.6)]"
                                        initial={{ width: 0 }}
                                        animate={{
                                            width: `calc(${(compactIndex / (compactStages.length - 1)) * 100}% - ${compactIndex === compactStages.length - 1 ? 56 : 28}px)`,
                                        }}
                                        transition={{ duration: 0.8, ease: 'easeOut' }}
                                    />

                                    <div className="relative z-10 grid grid-cols-5 gap-1">
                                        {compactStages.map((stage, idx) => {
                                            const done = idx < compactIndex;
                                            const current = idx === compactIndex;
                                            return (
                                                <div key={stage.key} className="flex flex-col items-center text-center">
                                                    <div
                                                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                                                            current
                                                                ? 'bg-[#42cbf5] border-white text-black shadow-lg scale-110 ring-4 ring-[#42cbf5]/25'
                                                                : done
                                                                    ? 'bg-[#0f3d2e] border-white text-white shadow-sm'
                                                                    : 'bg-gray-50 border-gray-200 text-gray-300'
                                                        }`}
                                                    >
                                                        {done ? <CheckCircle size={17} /> : <stage.icon size={17} />}
                                                    </div>
                                                    <span
                                                        className={`mt-2 text-xs font-bold leading-tight ${
                                                            current
                                                                ? 'text-[#0f3d2e]'
                                                                : done
                                                                    ? 'text-gray-800'
                                                                    : 'text-gray-400 font-medium'
                                                        }`}
                                                    >
                                                        {stage.label}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Optional Collapsible Detailed Log */}
                                <AnimatePresence>
                                    {showDetailedSteps && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="mt-4 pt-3.5 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                {timelineSteps.map((step, i) => {
                                                    const isDone = i <= activeIndex;
                                                    return (
                                                        <div
                                                            key={step.status}
                                                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs ${
                                                                i === activeIndex
                                                                    ? 'bg-sky-50 border-[#42cbf5]/50 text-[#0f3d2e] font-bold'
                                                                    : isDone
                                                                        ? 'bg-gray-50 border-gray-200 text-gray-700'
                                                                        : 'bg-white border-gray-100 text-gray-400'
                                                            }`}
                                                        >
                                                            <step.icon size={14} className={isDone ? 'text-[#0284c7]' : 'text-gray-300'} />
                                                            <span className="truncate">{step.label}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>

                            {/* 2. LIVE INTERACTIVE GOOGLE MAP */}
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.08 }}
                            >
                                <LiveOrderMap
                                    order={selectedOrder}
                                    stageIndex={compactIndex}
                                    totalStages={compactStages.length}
                                />
                            </motion.div>
                        </div>

                        {/* RIGHT COLUMN (38%): RIDER STATUS, ADDRESS & ORDER SUMMARY */}
                        <div className="space-y-5">

                            {/* 1. Delivery Partner Live Strip (Always visible in Swiggy style) */}
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-gradient-to-br from-sky-50 via-white to-blue-50/40 rounded-3xl shadow-[0_10px_32px_rgba(66,203,245,0.1)] border border-[#42cbf5]/35 p-5 relative overflow-hidden"
                            >
                                <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-sky-100">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-9 h-9 rounded-xl bg-[#42cbf5] text-black flex items-center justify-center shadow-sm">
                                            <Bike size={18} />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">Delivery Partner</h3>
                                    </div>
                                    <span className="text-xs font-bold text-[#0284c7] bg-sky-100/80 px-2.5 py-0.5 rounded-full">
                                        {selectedOrder.delivery_agent_name ? 'Live Rider' : 'Standby'}
                                    </span>
                                </div>

                                {selectedOrder.delivery_agent_name ? (
                                    <div className="space-y-3">
                                        <div className="flex gap-3 items-center bg-white p-3 rounded-2xl border border-sky-100 shadow-xs">
                                            <div className="w-11 h-11 rounded-2xl bg-gray-900 text-[#42cbf5] flex items-center justify-center font-bold text-lg shrink-0">
                                                {selectedOrder.delivery_agent_name.charAt(0)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-bold text-gray-900 text-base truncate">{selectedOrder.delivery_agent_name}</p>
                                                <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5 mt-0.5">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                                    {selectedOrder.delivery_live_status || 'On the way to you'}
                                                </p>
                                            </div>
                                            {selectedOrder.delivery_agent_phone && (
                                                <a
                                                    href={`tel:${selectedOrder.delivery_agent_phone}`}
                                                    className="px-3.5 py-2 bg-[#42cbf5] hover:bg-[#1dc1f2] text-black rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
                                                >
                                                    <Phone size={14} /> Call
                                                </a>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-2 gap-2.5 text-xs">
                                            <div className="bg-white/90 p-2.5 rounded-xl border border-sky-100">
                                                <span className="text-gray-400 font-semibold block">Vehicle</span>
                                                <span className="font-mono font-bold text-gray-900">{selectedOrder.delivery_vehicle_no || 'TN-15-AK-1534'}</span>
                                            </div>
                                            <div className="bg-white/90 p-2.5 rounded-xl border border-sky-100">
                                                <span className="text-gray-400 font-semibold block">Phone</span>
                                                <span className="font-mono font-bold text-gray-900">{selectedOrder.delivery_agent_phone || 'Verified Partner'}</span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3 bg-white/80 rounded-2xl border border-sky-100 p-3.5">
                                        <div className="w-10 h-10 rounded-full bg-sky-100 text-[#0284c7] flex items-center justify-center shrink-0">
                                            <Bike size={18} className="animate-pulse" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">Assigning nearest delivery partner...</p>
                                            <p className="text-xs text-gray-500">Live rider details & call link appear once dispatched.</p>
                                        </div>
                                    </div>
                                )}
                            </motion.div>

                            {/* 2. Delivery Address & Slot Card */}
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 }}
                                className="bg-white rounded-3xl shadow-[0_10px_32px_rgba(0,0,0,0.04)] border border-gray-100 p-5"
                            >
                                <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-gray-100">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-9 h-9 rounded-xl bg-[#42cbf5]/15 text-[#0284c7] flex items-center justify-center border border-[#42cbf5]/30">
                                            <MapPin size={18} />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">Delivery Details</h3>
                                    </div>
                                    {selectedOrder.delivery_slot && (
                                        <span className="text-xs font-bold text-[#0f3d2e] bg-[#42cbf5]/15 px-2.5 py-1 rounded-full flex items-center gap-1">
                                            <Calendar size={12} />
                                            {selectedOrder.delivery_slot}
                                        </span>
                                    )}
                                </div>

                                <div className="space-y-3 text-xs">
                                    <div className="flex gap-3 items-start p-3 rounded-2xl bg-gray-50/70 border border-gray-100">
                                        <User size={16} className="text-[#0284c7] mt-0.5 shrink-0" />
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">
                                                {selectedOrder.address?.first_name} {selectedOrder.address?.last_name}
                                            </p>
                                            <p className="text-gray-600 font-semibold flex items-center gap-1 mt-0.5">
                                                <Phone size={12} className="text-[#0284c7]" />
                                                {selectedOrder.address?.phone}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 items-start p-3 rounded-2xl bg-gray-50/70 border border-gray-100">
                                        <Navigation size={16} className="text-[#0284c7] mt-0.5 shrink-0" />
                                        <p className="text-gray-700 leading-relaxed font-medium">
                                            {selectedOrder.address?.address}, {selectedOrder.address?.city}, {selectedOrder.address?.state} -{' '}
                                            <span className="font-bold text-gray-900">{selectedOrder.address?.pincode}</span>
                                        </p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* 3. Order Items & Bill Summary Card */}
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-white rounded-3xl shadow-[0_10px_32px_rgba(0,0,0,0.04)] border border-gray-100 p-5"
                            >
                                <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-gray-100">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-9 h-9 rounded-xl bg-[#42cbf5]/15 text-[#0284c7] flex items-center justify-center border border-[#42cbf5]/30">
                                            <Fish size={18} />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">Catch Items</h3>
                                    </div>
                                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                        {selectedOrder.products.length} {selectedOrder.products.length === 1 ? 'item' : 'items'}
                                    </span>
                                </div>

                                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1 custom-scrollbar">
                                    {selectedOrder.products.map((item, idx) => (
                                        <div key={idx} className="flex gap-3 p-2.5 rounded-2xl bg-gray-50/70 border border-gray-100 items-center">
                                            <div className="w-14 h-14 rounded-xl bg-white overflow-hidden border border-gray-200/70 shrink-0">
                                                <img
                                                    src={item.image ? (Array.isArray(item.image) ? item.image[0] : item.image) : assets.upload_area}
                                                    alt={item.product_name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => { e.target.src = 'https://placehold.co/100x100?text=Fish' }}
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-gray-900 text-sm truncate">{item.product_name}</p>
                                                <p className="text-xs text-gray-500">Qty: <span className="font-bold text-gray-700">{item.quantity}</span></p>
                                            </div>
                                            <p className="font-bold text-sm text-[#0284c7]">{currency}{item.price * item.quantity}</p>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-dashed border-gray-200 mt-4 pt-3 flex justify-between items-center">
                                    <div>
                                        <span className="font-bold text-base text-gray-900 block">Total ({selectedOrder.payment_type || 'COD'})</span>
                                        <span className="text-xs text-gray-400">Inclusive of taxes</span>
                                    </div>
                                    <span className="font-bold text-2xl text-[#0284c7]">{currency}{selectedOrder.amount}</span>
                                </div>
                            </motion.div>
                        </div>

                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: ORDER LIST (Fallback) ---
    return (
        <div className="pt-32 pb-16 px-4 md:px-12 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold text-center mb-10 text-gray-800">Track Your Orders</h1>
            <div className="max-w-4xl mx-auto space-y-6">
                {orders.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center text-gray-500 py-10"
                    >
                        <Fish size={48} className="mx-auto mb-4 opacity-25 text-[#0f3d2e]" />
                        You have no orders to track.
                    </motion.div>
                ) : (
                    orders.map((order, index) => (
                        <motion.div
                            key={order.order_id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ scale: 1.01, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                            onClick={() => navigate(`/track-order/${order.order_id}`)}
                            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 cursor-pointer transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                        >
                            <div>
                                <p className="font-bold text-lg">Order #{String(order.order_id).slice(0, 8)}</p>
                                <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()} • {new Date(order.created_at).toLocaleTimeString()}</p>
                            </div>
                            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 w-full md:w-auto">
                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold w-full md:w-auto text-center flex items-center justify-center gap-2
                                    ${(order.is_delivered || (order.status || '').toLowerCase().includes('delivered') || (order.status || '').toLowerCase().includes('completed')) ? 'bg-green-100 text-green-700' :
                                        order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                            'bg-blue-100 text-blue-800'}
                                `}>
                                    {order.status === 'Delivered' ? <CheckCircle size={14} /> : order.status === 'Cancelled' ? <XCircle size={14} /> : <Clock size={14} />}
                                    {order.status || 'Processing'}
                                </span>
                                <div className="text-right w-full md:w-auto">
                                    <p className="font-bold text-lg text-gray-900">{currency}{order.amount}</p>
                                    <p className="text-xs text-gray-400">{order.payment_type}</p>
                                </div>
                                <div className="bg-[#42cbf5] p-2 rounded-full shadow-lg hidden md:block">
                                    <ArrowRight size={18} className="text-black" />
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TrackOrder;
