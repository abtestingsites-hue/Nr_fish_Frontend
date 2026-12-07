import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../Context/AppContext';
import {
    Truck, Lock, Phone, ArrowRight, Loader, Mail, User,
    Camera, FileCheck2, ShieldAlert, IdCard, UserPlus, CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';
import AuthCardShell from '../../Components/AuthCardShell';
import GoogleSignInButton from '../../Components/GoogleSignInButton';

function PartnerLogin() {
    const navigate = useNavigate();
    const { axios } = useAppContext();

    // 'signin' | 'signup' | 'complete-profile'
    const [mode, setMode] = useState('signin');

    // Sign-In States
    const [mobile, setMobile] = useState(''); // Accepts Mobile OR Email ID
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otpChannel, setOtpChannel] = useState('mobile');
    const [otpIdentifier, setOtpIdentifier] = useState('');

    // Sign-Up / Profile Completion States
    const [signupStep, setSignupStep] = useState(1); // 1: Mail/Credentials, 2: Mandatory Profile & Docs
    const [onboardingToken, setOnboardingToken] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [signupMobile, setSignupMobile] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [vehicleType, setVehicleType] = useState('Bike / Scooter');
    const [vehicleNo, setVehicleNo] = useState('');
    const [licenseNo, setLicenseNo] = useState('');

    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState('');
    const [licenseFile, setLicenseFile] = useState(null);
    const [licensePreview, setLicensePreview] = useState('');

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        return () => {
            if (photoPreview) URL.revokeObjectURL(photoPreview);
            if (licensePreview) URL.revokeObjectURL(licensePreview);
        };
    }, [photoPreview, licensePreview]);

    const enterProfileCompletion = ({ token = '', profile = {} }) => {
        setOnboardingToken(token);
        if (profile.name) setFullName(profile.name);
        if (profile.email) setEmail(profile.email);
        if (profile.mobile) setSignupMobile(String(profile.mobile).replace(/\D/g, '').slice(-10));
        if (profile.vehicle_no) setVehicleNo(profile.vehicle_no);
        if (profile.vehicle_type) setVehicleType(profile.vehicle_type);
        if (profile.license_no) setLicenseNo(profile.license_no);
        setOtpSent(false);
        setMode('complete-profile');
        setSignupStep(2);
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (photoPreview) URL.revokeObjectURL(photoPreview);
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const handleLicenseChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (licensePreview) URL.revokeObjectURL(licensePreview);
        setLicenseFile(file);
        setLicensePreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : '');
    };

    // Standard Sign-In Handler (Mobile/Email -> OTP OR Profile Completion Gate)
    const handleSignInSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (!otpSent) {
                const { data } = await axios.post('/api/delivery/login', { mobile: mobile.trim(), password });
                if (data.success) {
                    if (data.requiresProfileCompletion) {
                        toast(data.message || "Please complete your partner profile first.");
                        enterProfileCompletion({
                            token: data.onboardingToken,
                            profile: data.partnerProfile || {},
                        });
                        return;
                    }
                    setOtpChannel(data.channel || (mobile.includes('@') ? 'email' : 'mobile'));
                    setOtpIdentifier(data.identifier || mobile.trim());
                    toast.success(data.message);
                    setOtpSent(true);
                    if (data.logic_otp) console.log("OTP:", data.logic_otp);
                } else {
                    toast.error(data.message);
                }
            } else {
                const { data } = await axios.post('/api/delivery/login-verify', {
                    identifier: otpIdentifier || mobile.trim(),
                    mobile: otpIdentifier || mobile.trim(),
                    otp,
                });
                if (data.success) {
                    toast.success("Login Successful!");
                    localStorage.setItem('dToken', data.token);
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

    // Google OAuth Handler (existing complete partner -> Login; new Mail ID / incomplete profile -> Profile Setup!)
    const handlePartnerGoogleLogin = async (credential) => {
        setLoading(true);
        try {
            const { data } = await axios.post('/api/delivery/google-login', { credential });
            if (data.success) {
                if (data.requiresProfileCompletion) {
                    toast.success(data.message || "Mail verified! Complete your profile to finish registration.");
                    enterProfileCompletion({
                        token: data.onboardingToken,
                        profile: data.googleUser || {},
                    });
                    return;
                }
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

    // Step 1 of Manual Email Create New Account -> advances to Mandatory Profile & Document Upload
    const handleSignupStep1Next = (e) => {
        e.preventDefault();
        if (!fullName.trim()) return toast.error("Please enter your full name");
        if (!email.trim() || !email.includes('@')) return toast.error("Please enter a valid Mail ID");
        if (signupMobile.length !== 10) return toast.error("Please enter a valid 10-digit mobile number");
        if (signupPassword.length < 6) return toast.error("Password must be at least 6 characters");
        setSignupStep(2);
    };

    // Step 2 (both Email Sign-Up and Google Mail Onboarding): Submit Profile + Photo + Driver License
    const handleCompleteRegistration = async (e) => {
        e.preventDefault();
        if (!fullName.trim()) return toast.error("Full Name is required");
        if (!email.trim() || !email.includes('@')) return toast.error("Valid Mail ID is required");
        if (signupMobile.length !== 10) return toast.error("Valid 10-digit Mobile Number is required");
        if (!vehicleNo.trim()) return toast.error("Vehicle Registration Number is required");
        if (!licenseNo.trim()) return toast.error("Driving License Number is required");
        if (!photoFile) return toast.error("Please upload your Partner Profile Photo");
        if (!licenseFile) return toast.error("Please upload your Driver's License photo/document");

        setLoading(true);
        try {
            const formData = new FormData();
            if (onboardingToken) formData.append('onboardingToken', onboardingToken);
            formData.append('name', fullName.trim());
            formData.append('email', email.trim());
            formData.append('mobile', signupMobile);
            if (!onboardingToken) {
                formData.append('password', signupPassword);
            }
            formData.append('vehicle_type', vehicleType);
            formData.append('vehicle_no', vehicleNo.trim().toUpperCase());
            formData.append('license_no', licenseNo.trim().toUpperCase());
            formData.append('photo', photoFile);
            formData.append('licenseDoc', licenseFile);

            const { data } = await axios.post('/api/delivery/register', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (data.success) {
                if (data.requiresOtp) {
                    const targetId = data.identifier || email.trim();
                    setMode('signin');
                    setSignupStep(1);
                    setOnboardingToken('');
                    setOtp('');
                    setOtpChannel(data.channel || 'email');
                    setOtpIdentifier(targetId);
                    setMobile(targetId);
                    setOtpSent(true);
                    toast.success(data.message || "Enter the 6-digit OTP sent to your Mail ID to verify & sign in.");
                    return;
                }
                toast.success(data.message || "Delivery Partner Account Created!");
                localStorage.setItem('dToken', data.token);
                localStorage.setItem('partnerInfo', JSON.stringify(data.partner));
                navigate('/delivery/dashboard');
            } else {
                toast.error(data.message || "Registration failed");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to complete partner profile");
        } finally {
            setLoading(false);
        }
    };

    const isOnboardingProfileView =
        mode === 'complete-profile' || (mode === 'signup' && signupStep === 2);

    const cardTitle =
        mode === 'complete-profile'
            ? 'Complete Partner Profile'
            : mode === 'signup'
                ? signupStep === 2
                    ? 'Upload Documents & Photo'
                    : 'Create Partner Account'
                : 'Partner Sign In';

    const cardSubtitle =
        mode === 'complete-profile'
            ? 'Mail verified! Upload your profile photo & driver’s license to activate your account.'
            : mode === 'signup'
                ? signupStep === 2
                    ? 'Step 2 of 2: Upload your photo & driver’s license first to join our fleet.'
                    : 'Join NR Fish Market delivery fleet using your Mail ID or Google.'
                : 'Login to view assigned deliveries, navigation routes, and cash collection.';

    return (
        <AuthCardShell
            portalBadge="Delivery Partner Portal"
            title={cardTitle}
            subtitle={cardSubtitle}
            icon={isOnboardingProfileView ? IdCard : mode === 'signup' ? UserPlus : Truck}
            maxWidthClass={isOnboardingProfileView ? 'sm:max-w-lg' : 'sm:max-w-md'}
            footerNote={
                mode === 'complete-profile' ? (
                    <button
                        type="button"
                        onClick={() => {
                            setMode('signin');
                            setSignupStep(1);
                            setOnboardingToken('');
                            setOtpSent(false);
                        }}
                        className="text-xs text-[#0284c7] font-bold hover:underline cursor-pointer"
                    >
                        Back to Partner Sign In
                    </button>
                ) : (
                    <p className="text-xs text-gray-400">
                        {mode === 'signin'
                            ? 'Switch to Create New Account above to join our delivery fleet.'
                            : 'Profile photo & driver’s license are reviewed by Admin.'}
                    </p>
                )
            }
        >
            {/* Mode Switcher Tabs (Sign In / Create New Account) */}
            {mode !== 'complete-profile' && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-100 border border-gray-200 mb-5">
                    {[
                        { id: 'signin', label: 'Sign In' },
                        { id: 'signup', label: 'Create New Account' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                                setMode(tab.id);
                                setSignupStep(1);
                                setOnboardingToken('');
                                setOtpSent(false);
                            }}
                            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                mode === tab.id
                                    ? 'bg-white text-[#0f3d2e] shadow-xs'
                                    : 'text-gray-500 hover:text-gray-800'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            )}

            {/* ===================== SIGN IN MODE ===================== */}
            {mode === 'signin' && (
                <form className="space-y-4" onSubmit={handleSignInSubmit}>
                    {!otpSent ? (
                        <>
                            <div>
                                <label htmlFor="mobile" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                                    Mobile Number or Mail ID
                                </label>
                                <div className="relative">
                                    <Phone className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        id="mobile"
                                        name="mobile"
                                        type="text"
                                        required
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all"
                                        placeholder="Enter mobile number or mail ID"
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
                                Enter OTP sent to your {otpChannel === 'email' ? 'Mail ID' : 'Mobile'} ({otpIdentifier || mobile})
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
                                    Change Login Details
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
                            text="signin_with"
                            dividerLabel="or partner Google sign in"
                        />
                    )}
                </form>
            )}

            {/* ===================== SIGN UP STEP 1 (MAIL ID OR GOOGLE) ===================== */}
            {mode === 'signup' && signupStep === 1 && (
                <div className="space-y-4">
                    <GoogleSignInButton
                        onCredential={handlePartnerGoogleLogin}
                        disabled={loading}
                        text="signup_with"
                        dividerLabel="or sign up with your mail ID"
                        dividerPosition="bottom"
                    />

                    <form className="space-y-3.5" onSubmit={handleSignupStep1Next}>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Full Name</label>
                            <div className="relative">
                                <User className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800"
                                    placeholder="Enter your full name"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Mail ID</label>
                            <div className="relative">
                                <Mail className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800"
                                    placeholder="partner@gmail.com"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Mobile Number</label>
                                <div className="relative">
                                    <Phone className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="tel"
                                        required
                                        maxLength={10}
                                        value={signupMobile}
                                        onChange={(e) => setSignupMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800"
                                        placeholder="10-digit mobile"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Password</label>
                                <div className="relative">
                                    <Lock className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={signupPassword}
                                        onChange={(e) => setSignupPassword(e.target.value)}
                                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800"
                                        placeholder="Min 6 chars"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900">
                            <ShieldAlert size={15} className="text-amber-600 shrink-0 mt-0.5" />
                            <span>Next step: you must upload your <strong>Partner Photo</strong> &amp; <strong>Driver’s License</strong> to complete your profile.</span>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0f3d2e] to-[#134e3a] hover:from-[#134e3a] hover:to-[#0f3d2e] text-white font-bold text-sm shadow-lg shadow-[#0f3d2e]/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
                        >
                            <span>Continue to Profile &amp; Documents</span>
                            <ArrowRight className="w-4 h-4 text-[#42cbf5]" />
                        </button>
                    </form>
                </div>
            )}

            {/* ===================== STEP 2 / COMPLETE PROFILE (MANDATORY PHOTO + DRIVER'S LICENSE) ===================== */}
            {isOnboardingProfileView && (
                <form className="space-y-4 animate-in fade-in duration-200" onSubmit={handleCompleteRegistration}>
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 size={16} className="text-[#0f3d2e] shrink-0" />
                            <div className="min-w-0">
                                <p className="font-bold text-[#0f3d2e]">
                                    {onboardingToken ? 'Google Mail Verified' : 'Mail ID Account'}
                                </p>
                                <p className="text-gray-600 truncate">{email}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setMode('signup');
                                setSignupStep(1);
                                setOnboardingToken('');
                            }}
                            className="text-[11px] font-bold text-[#0284c7] hover:underline shrink-0 cursor-pointer"
                        >
                            Change
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Full Name</label>
                            <input
                                type="text"
                                required
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] outline-none text-sm font-medium text-gray-800"
                                placeholder="Full Name"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Mobile Number</label>
                            <input
                                type="tel"
                                required
                                maxLength={10}
                                value={signupMobile}
                                onChange={(e) => setSignupMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] outline-none text-sm font-medium text-gray-800"
                                placeholder="10-digit mobile"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Vehicle Type</label>
                            <select
                                value={vehicleType}
                                onChange={(e) => setVehicleType(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] outline-none text-sm font-medium text-gray-800"
                            >
                                <option value="Bike / Scooter">Bike / Scooter</option>
                                <option value="Electric Two-Wheeler">Electric Two-Wheeler</option>
                                <option value="Van / Insulated Box">Van / Insulated Box</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Vehicle Number</label>
                            <input
                                type="text"
                                required
                                value={vehicleNo}
                                onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] outline-none text-sm font-bold text-gray-800 uppercase"
                                placeholder="TN-09-AB-1234"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Driving License Number</label>
                        <input
                            type="text"
                            required
                            value={licenseNo}
                            onChange={(e) => setLicenseNo(e.target.value.toUpperCase())}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] outline-none text-sm font-bold text-gray-800 uppercase"
                            placeholder="TN01 20220012345"
                        />
                    </div>

                    {/* Mandatory Photo & Driver's License Upload Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <label className="flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50 cursor-pointer transition-colors text-center min-h-[124px]">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                            {photoPreview ? (
                                <div className="space-y-1.5 flex flex-col items-center">
                                    <img
                                        src={photoPreview}
                                        alt="Partner preview"
                                        className="w-16 h-16 rounded-full object-cover border-2 border-[#0f3d2e] shadow-sm"
                                    />
                                    <span className="text-[11px] font-bold text-[#0f3d2e] truncate max-w-[150px]">
                                        {photoFile?.name}
                                    </span>
                                </div>
                            ) : (
                                <>
                                    <div className="w-10 h-10 rounded-full bg-[#0f3d2e]/10 text-[#0f3d2e] flex items-center justify-center mb-2">
                                        <Camera size={18} />
                                    </div>
                                    <p className="text-xs font-bold text-gray-800">Upload Partner Photo *</p>
                                    <p className="text-[10px] text-gray-500 mt-0.5">Clear face photo (JPG / PNG)</p>
                                </>
                            )}
                        </label>

                        <label className="flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/40 hover:bg-sky-50 cursor-pointer transition-colors text-center min-h-[124px]">
                            <input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={handleLicenseChange}
                                className="hidden"
                            />
                            {licenseFile ? (
                                <div className="space-y-1.5 flex flex-col items-center">
                                    {licensePreview ? (
                                        <img
                                            src={licensePreview}
                                            alt="License preview"
                                            className="w-24 h-14 rounded-lg object-cover border border-sky-300 shadow-sm"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                                            <FileCheck2 size={20} />
                                        </div>
                                    )}
                                    <span className="text-[11px] font-bold text-sky-800 truncate max-w-[150px]">
                                        {licenseFile.name}
                                    </span>
                                </div>
                            ) : (
                                <>
                                    <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center mb-2">
                                        <FileCheck2 size={18} />
                                    </div>
                                    <p className="text-xs font-bold text-gray-800">Upload Driver’s License *</p>
                                    <p className="text-[10px] text-gray-500 mt-0.5">Front image or PDF</p>
                                </>
                            )}
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0f3d2e] to-[#134e3a] hover:from-[#134e3a] hover:to-[#0f3d2e] text-white font-bold text-sm shadow-lg shadow-[#0f3d2e]/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60"
                    >
                        {loading ? <Loader className="animate-spin h-5 w-5" /> : (
                            <>
                                <span>Complete Profile &amp; Create Account</span>
                                <ArrowRight className="w-4 h-4 text-[#42cbf5]" />
                            </>
                        )}
                    </button>
                </form>
            )}
        </AuthCardShell>
    );
}

export default PartnerLogin;
