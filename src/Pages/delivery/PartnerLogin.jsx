import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../Context/AppContext';
import { Truck, Lock, Phone, ArrowRight, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthCardShell from '../../Components/AuthCardShell';
import GoogleSignInButton from '../../Components/GoogleSignInButton';

function PartnerLogin() {
    const navigate = useNavigate();
    const { axios, setToken } = useAppContext();
    // NOTE: Depending on how AppContext handles tokens, we might need a separate state or 
    // ensure it doesn't conflict with User/Seller tokens if stored in same key.
    // For this implementation, I'll assume we store it in localStorage 'dToken' 
    // and maybe AppContext needs adjustment or we just manage it locally/cleanly.
    // Actually, standard practice here is likely using a different token key or redirecting to a different layout.

    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (!otpSent) {
                // Step 1: Request OTP
                const { data } = await axios.post('/api/delivery/login', { mobile, password });
                if (data.success) {
                    toast.success(data.message);
                    setOtpSent(true);
                    if (data.logic_otp) console.log("OTP:", data.logic_otp); // For testing
                } else {
                    toast.error(data.message);
                }
            } else {
                // Step 2: Verify OTP
                const { data } = await axios.post('/api/delivery/login-verify', { mobile, otp });
                if (data.success) {
                    toast.success("Login Successful!");
                    localStorage.setItem('dToken', data.token); // Store Delivery Token
                    localStorage.setItem('partnerInfo', JSON.stringify(data.partner));
                    navigate('/delivery/dashboard');
                } else {
                    toast.error(data.message);
                }
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Login Failed");
        } finally {
            setLoading(false);
        }
    };

    const handlePartnerGoogleLogin = async (credential) => {
        setLoading(true);
        try {
            const { data } = await axios.post('/api/delivery/google-login', { credential });
            if (data.success) {
                toast.success(data.message || "Signed in with Google!");
                localStorage.setItem('dToken', data.token);
                localStorage.setItem('partnerInfo', JSON.stringify(data.partner));
                navigate('/delivery/dashboard');
            } else {
                toast.error(data.message || "Google sign-in denied");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Partner Google sign-in failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthCardShell
            portalBadge="Delivery Partner Portal"
            title="Partner Sign In"
            subtitle="Login to view assigned deliveries, navigation routes, and cash collection."
            icon={Truck}
            footerNote="Contact Admin if you forgot your password or need a partner account."
        >
            <form className="space-y-4" onSubmit={handleSubmit}>
                {!otpSent ? (
                    <>
                        <div>
                            <label htmlFor="mobile" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                                Mobile Number
                            </label>
                            <div className="relative">
                                <Phone className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    id="mobile"
                                    name="mobile"
                                    type="tel"
                                    required
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all"
                                    placeholder="Enter your mobile number"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="animate-in fade-in zoom-in duration-300">
                        <label htmlFor="otp" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 text-center">
                            Enter OTP sent to {mobile}
                        </label>
                        <input
                            id="otp"
                            name="otp"
                            type="text"
                            required
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            className="block w-full text-center text-3xl font-black tracking-[0.5em] py-3.5 rounded-xl border-2 border-gray-200 focus:border-[#42cbf5] bg-gray-50/70 focus:bg-white outline-none font-mono mb-3"
                            placeholder="000000"
                            maxLength={6}
                            autoFocus
                        />
                        <div className="text-center">
                            <button type="button" onClick={() => setOtpSent(false)} className="text-xs text-[#0284c7] font-bold hover:underline cursor-pointer">
                                Change Mobile Number
                            </button>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0f3d2e] to-[#134e3a] hover:from-[#134e3a] hover:to-[#0f3d2e] text-white font-bold text-sm shadow-lg shadow-[#0f3d2e]/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60"
                >
                    {loading ? <Loader className="animate-spin h-5 w-5" /> : (
                        <>
                            <span>{otpSent ? 'Verify & Sign In' : 'Send OTP'}</span>
                            <ArrowRight className="w-4 h-4 text-[#42cbf5]" />
                        </>
                    )}
                </button>

                {!otpSent && (
                    <GoogleSignInButton
                        onCredential={handlePartnerGoogleLogin}
                        disabled={loading}
                        dividerLabel="or partner Google sign in"
                    />
                )}
            </form>
        </AuthCardShell>
    );
}

export default PartnerLogin;
