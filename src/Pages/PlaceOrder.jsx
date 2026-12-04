
import React, { useState } from 'react';
import { useAppContext } from '../Context/AppContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { load } from '@cashfreepayments/cashfree-js';
import LoadingScreen from '../Components/LoadingScreen';
import DeliverySlotPicker, { validateDeliverySlot } from '../Components/DeliverySlotPicker';
import QrPaymentModal from '../Components/QrPaymentModal';

function PlaceOrder() {
    const {
        products, currency, cartItems, getCartAmount,
        navigate: appNavigate, axios, user, allowedPincodes, setCartItems, token, backendUrl
    } = useAppContext();

    const navigate = useNavigate();

    const [method, setMethod] = useState('cod');

    const cartAmount = getCartAmount();
    const taxAmount = cartAmount * 0.05; // 5%
    const finalAmount = cartAmount + taxAmount;

    // Load Cashfree SDK
    let cashfree;
    const initializeSDK = async () => {
        cashfree = await load({
            mode: "sandbox" // Change to "production" when live
        });
    }
    initializeSDK();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: user?.email || '',
        street: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India',
        phone: ''
    });

    const onChangeHandler = (event) => {
        const { name, value } = event.target;
        setFormData(data => ({ ...data, [name]: value }));
    };

    const [loading, setLoading] = useState(false);
    const [deliveryMode, setDeliveryMode] = useState('');
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledTime, setScheduledTime] = useState('');
    const [slotError, setSlotError] = useState(false);
    const [qrPaymentData, setQrPaymentData] = useState(null);

    const onSubmitHandler = async () => {
        try {
            if (!allowedPincodes.includes(formData.pincode)) {
                toast.error("Sorry, we do not deliver to this pincode.");
                return;
            }

            if (!formData.street || !formData.city || !formData.state || !formData.pincode || !formData.phone) {
                toast.error("Please fill all delivery details.");
                return;
            }

            const slotValidation = validateDeliverySlot({ deliveryMode, scheduledDate, scheduledTime });
            if (!slotValidation.valid) {
                setSlotError(true);
                toast.error(slotValidation.error);
                return;
            }
            setSlotError(false);

            setLoading(true);

            let orderItems = [];
            for (const itemId in cartItems) {
                if (cartItems[itemId] > 0) {
                    const itemInfo = products.find(product => product.id === itemId);
                    if (itemInfo) {
                        orderItems.push({
                            product: itemInfo.id,
                            quantity: cartItems[itemId]
                        });
                    }
                }
            }

            const addressData = {
                ...formData,
                address: formData.street,
                first_name: formData.firstName,
                last_name: formData.lastName
            };

            // Step 1: Place Order in DB
            const { data } = await axios.post('/api/order/place', {
                items: orderItems,
                address: JSON.stringify(addressData),
                paymentMethod: method, // 'cashfree' or 'cod'
                deliverySlot: slotValidation.deliverySlot
            });

            if (data.success) {
                const { order } = data;

                if (method === 'cod') {
                    setCartItems({});
                    toast.success("Order Placed Successfully");
                    navigate('/my-orders');
                } else if (method === 'cashfree') {
                    // Step 2: Initialize Payment (Dynamic WhatsApp QR or Cashfree)
                    const { data: payData } = await axios.post('/api/payment/initialize', { orderId: order.id });

                    if (payData.success && payData.mode === 'whatsapp_qr') {
                        setQrPaymentData(payData);
                        toast.success(payData.message || 'Payment QR sent to WhatsApp!');
                        setLoading(false);
                    } else if (payData.success) {
                        const checkoutOptions = {
                            paymentSessionId: payData.payment_session_id,
                            redirectTarget: "_modal",
                        };

                        if (!cashfree) {
                            toast.error("Cashfree SDK not loaded");
                            setLoading(false);
                            return;
                        }

                        cashfree.checkout(checkoutOptions).then(async (result) => {
                            if (result.error) {
                                toast.error("Payment Failed or Cancelled");
                                console.log("Cashfree Error:", result.error);
                                setLoading(false);
                            }
                            if (result.redirect) {
                                console.log("Redirecting");
                            }
                            if (result.paymentDetails) {
                                try {
                                    const { data: verifyData } = await axios.post('/api/payment/verify', {
                                        orderId: payData.order_id
                                    });

                                    if (verifyData.success) {
                                        setCartItems({});
                                        toast.success("Payment Successful!");
                                        navigate('/my-orders');
                                    } else {
                                        toast.error("Verification Pending/Failed");
                                        navigate('/my-orders');
                                    }
                                } catch (err) {
                                    console.error(err);
                                    toast.error("Verification Error");
                                    navigate('/my-orders');
                                } finally {
                                    setLoading(false);
                                }
                            }
                        });

                    } else {
                        toast.error("Payment Initialization Failed");
                        setLoading(false);
                    }
                }
            } else {
                toast.error(data.message);
                setLoading(false);
            }

        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Something went wrong");
            setLoading(false);
        }
    };

    return (
        <div className='min-h-[85vh] bg-gray-50/50 py-10 px-4 sm:px-6 lg:px-12'>
            {loading && <LoadingScreen />}
            <div className='max-w-[1280px] mx-auto'>
                
                {/* Page Title */}
                <div className='mb-8 text-center sm:text-left'>
                    <h1 className='text-3xl font-black text-gray-900 tracking-tight'>Checkout & Delivery</h1>
                    <p className='text-gray-500 text-sm mt-1'>Provide your delivery address and choose a payment option</p>
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-8 items-start'>

                    {/* ---------------- LEFT SIDE: DELIVERY FORM ---------------- */}
                    <div className='bg-white p-6 sm:p-8 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col gap-5'>
                        <div className='flex items-center gap-3 pb-4 border-b border-gray-100'>
                            <div className='w-9 h-9 rounded-xl bg-blue-50 text-[#0b8bb0] flex items-center justify-center font-bold'>
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <h2 className='text-xl font-bold text-gray-900'>Delivery Information</h2>
                        </div>

                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                            <div>
                                <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>First Name</label>
                                <input required name='firstName' onChange={onChangeHandler} value={formData.firstName} className='w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#42cbf5] focus:bg-white transition text-sm text-gray-800' type="text" placeholder='First name' />
                            </div>
                            <div>
                                <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>Last Name</label>
                                <input required name='lastName' onChange={onChangeHandler} value={formData.lastName} className='w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#42cbf5] focus:bg-white transition text-sm text-gray-800' type="text" placeholder='Last name' />
                            </div>
                        </div>

                        <div>
                            <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>Email Address</label>
                            <input required name='email' onChange={onChangeHandler} value={formData.email} className='w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#42cbf5] focus:bg-white transition text-sm text-gray-800' type="email" placeholder='Email address' />
                        </div>

                        <div>
                            <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>Street / House / Landmark</label>
                            <input required name='street' onChange={onChangeHandler} value={formData.street} className='w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#42cbf5] focus:bg-white transition text-sm text-gray-800' type="text" placeholder='Street address' />
                        </div>

                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                            <div>
                                <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>City</label>
                                <input required name='city' onChange={onChangeHandler} value={formData.city} className='w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#42cbf5] focus:bg-white transition text-sm text-gray-800' type="text" placeholder='City' />
                            </div>
                            <div>
                                <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>State</label>
                                <input required name='state' onChange={onChangeHandler} value={formData.state} className='w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#42cbf5] focus:bg-white transition text-sm text-gray-800' type="text" placeholder='State' />
                            </div>
                        </div>

                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                            <div>
                                <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>Pincode</label>
                                <input required name='pincode' onChange={onChangeHandler} value={formData.pincode} className='w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#42cbf5] focus:bg-white transition text-sm text-gray-800' type="number" placeholder='6-digit pincode' />
                            </div>
                            <div>
                                <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>Country</label>
                                <input required name='country' onChange={onChangeHandler} value={formData.country} className='w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl outline-none text-sm text-gray-500 cursor-not-allowed' type="text" placeholder='Country' disabled />
                            </div>
                        </div>

                        <div>
                            <label className='block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5'>Phone Number</label>
                            <input required name='phone' onChange={onChangeHandler} value={formData.phone} className='w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#42cbf5] focus:bg-white transition text-sm text-gray-800' type="tel" placeholder='10-digit mobile number' />
                        </div>

                        <DeliverySlotPicker
                            deliveryMode={deliveryMode}
                            setDeliveryMode={setDeliveryMode}
                            scheduledDate={scheduledDate}
                            setScheduledDate={setScheduledDate}
                            scheduledTime={scheduledTime}
                            setScheduledTime={setScheduledTime}
                            slotError={slotError}
                            setSlotError={setSlotError}
                        />
                    </div>

                    {/* ---------------- RIGHT SIDE: CART TOTALS & PAYMENT ---------------- */}
                    <div className='flex flex-col gap-6 sticky top-[100px]'>
                        
                        {/* Order Summary Box */}
                        <div className='bg-white p-6 sm:p-8 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100'>
                            <div className='flex items-center gap-3 pb-4 border-b border-gray-100 mb-5'>
                                <div className='w-8 h-8 rounded-lg bg-blue-50 text-[#0b8bb0] flex items-center justify-center font-bold'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <h2 className='text-lg font-bold text-gray-900'>Order Summary</h2>
                            </div>

                            <div className='space-y-3 text-sm'>
                                <div className='flex justify-between text-gray-600'>
                                    <span>Subtotal</span>
                                    <span className='font-semibold text-gray-800'>{currency}{cartAmount.toFixed(2)}</span>
                                </div>
                                <div className='flex justify-between text-gray-600'>
                                    <span>Shipping Fee</span>
                                    <span className='font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded text-xs'>Free</span>
                                </div>
                                <div className='flex justify-between text-gray-600'>
                                    <span>GST / Taxes (5%)</span>
                                    <span className='font-semibold text-gray-800'>{currency}{taxAmount.toFixed(2)}</span>
                                </div>
                                <div className='flex justify-between text-base font-bold text-gray-900 pt-3 border-t border-dashed border-gray-200'>
                                    <span>Total Amount</span>
                                    <span className='text-xl text-[#0f3d2e]'>{currency}{finalAmount.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Payment Methods */}
                            <div className='mt-8 pt-6 border-t border-gray-100'>
                                <h3 className='text-sm font-bold text-gray-700 uppercase tracking-wider mb-3'>Payment Option</h3>

                                <div className='flex flex-col gap-3'>
                                    <div 
                                        onClick={() => setMethod('cashfree')} 
                                        className={`flex items-center justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                                            method === 'cashfree' ? 'border-[#42cbf5] bg-blue-50/50 shadow-sm' : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <div className='flex items-center gap-3'>
                                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${method === 'cashfree' ? 'border-[#42cbf5]' : 'border-gray-400'}`}>
                                                {method === 'cashfree' && <div className='w-2 h-2 rounded-full bg-[#42cbf5]'></div>}
                                            </div>
                                            <div>
                                                <p className='text-sm font-bold text-gray-800'>Online Payment (WhatsApp QR)</p>
                                                <p className='text-xs text-gray-500'>Dynamic UPI QR sent to your WhatsApp</p>
                                            </div>
                                        </div>
                                        <span className='text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded'>WhatsApp QR</span>
                                    </div>

                                    <div 
                                        onClick={() => setMethod('cod')} 
                                        className={`flex items-center justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                                            method === 'cod' ? 'border-[#42cbf5] bg-blue-50/50 shadow-sm' : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <div className='flex items-center gap-3'>
                                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${method === 'cod' ? 'border-[#42cbf5]' : 'border-gray-400'}`}>
                                                {method === 'cod' && <div className='w-2 h-2 rounded-full bg-[#42cbf5]'></div>}
                                            </div>
                                            <div>
                                                <p className='text-sm font-bold text-gray-800'>Cash on Delivery</p>
                                                <p className='text-xs text-gray-500'>Pay with cash or UPI at your doorstep</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    disabled={loading} 
                                    onClick={onSubmitHandler} 
                                    className='w-full mt-6 bg-[#42cbf5] hover:bg-[#1dc1f2] text-gray-900 font-bold py-4 rounded-xl transition-all shadow-md shadow-blue-100 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
                                >
                                    {loading ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-gray-900" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                            </svg>
                                            <span>Processing Order...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>{method === 'cod' ? 'Place Order' : 'Proceed to Pay'}</span>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <QrPaymentModal
                isOpen={Boolean(qrPaymentData)}
                paymentData={qrPaymentData}
                currency={currency}
                axios={axios}
                onResendSuccess={(updated) => setQrPaymentData((prev) => ({ ...prev, ...updated }))}
                onSubmitted={() => {
                    setQrPaymentData(null);
                    setCartItems({});
                    navigate('/my-orders');
                }}
                onPayLater={() => {
                    setQrPaymentData(null);
                    setCartItems({});
                    navigate('/my-orders');
                }}
            />
        </div>
    )
}

export default PlaceOrder
