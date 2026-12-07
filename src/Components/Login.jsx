import React, { useState } from 'react';
import { useAppContext } from '../Context/AppContext';
import toast from 'react-hot-toast';
import { useLocation, Link } from 'react-router-dom';
import { User, Mail, Phone, Lock, KeyRound, ArrowRight, X, ShieldCheck, CheckSquare } from 'lucide-react';
import { assets } from '../assets/assets';
import GoogleSignInButton from './GoogleSignInButton';

function Login() {
  const { setShowUserLogin, axios, navigate, fetchUser } = useAppContext();
  const location = useLocation();

  const [state, setState] = useState("login"); // login, register, login-otp
  const [name, setName] = useState("");
  const [email, setEmail] = useState(""); // Acts as 'identifier' for login (Email or Mobile)
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");

  // Required customer acceptance checkboxes for account creation ONLY
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptCancellation, setAcceptCancellation] = useState(false);
  const [acceptObligations, setAcceptObligations] = useState(false);
  const allPoliciesAccepted = acceptTerms && acceptCancellation && acceptObligations;

  // OTP States
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpMobile, setOtpMobile] = useState("");

  const toggleAllPolicies = () => {
    const next = !allPoliciesAccepted;
    setAcceptTerms(next);
    setAcceptCancellation(next);
    setAcceptObligations(next);
  };

  async function handleGoogleLogin(credential) {
    if (state === 'register' && !allPoliciesAccepted) {
      return toast.error("Please accept all Terms, Cancellation Policy, and Customer Obligations first.");
    }
    try {
      const { data } = await axios.post('/api/user/google-login', {
        credential,
        ...(state === 'register' ? { acceptedPolicies: allPoliciesAccepted } : {}),
      });
      if (data.success) {
        await fetchUser();
        setShowUserLogin(false);
        toast.success(data.message || "Signed in with Google");
        if (location.state?.from) {
          navigate(location.state.from);
        } else {
          navigate('/');
        }
      } else {
        toast.error(data.message || "Google sign-in failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Google sign-in failed");
    }
  }

  async function onSubmitHandler(event) {
    try {
      event.preventDefault();

      // --- LOGIN WITH OTP FLOW ---
      if (state === "login-otp") {
        if (!isOtpSent) {
          if (otpMobile.length !== 10) {
            toast.error("Please enter a valid 10-digit mobile number");
            return;
          }
          const { data } = await axios.post('/api/user/login-otp-init', { mobile: otpMobile });
          if (data.success) {
            toast.success(data.message);
            setIsOtpSent(true);
          } else {
            toast.error(data.message);
          }
        } else {
          const { data } = await axios.post('/api/user/login-otp-verify', { mobile: otpMobile, otp });
          if (data.success) {
            await fetchUser();
            setShowUserLogin(false);
            toast.success(data.message);
            if (location.state?.from) {
              navigate(location.state.from);
            } else {
              navigate('/');
            }
          } else {
            toast.error(data.message);
          }
        }
        return;
      }

      // --- CUSTOMER ACCOUNT REGISTRATION GUARD ---
      if (state === "register") {
        if (mobile.length !== 10) {
          toast.error("Mobile number must be 10 digits");
          return;
        }
        if (!allPoliciesAccepted) {
          toast.error("Please read and accept all Terms, Cancellation Policy, and Customer Obligations to create your account.");
          return;
        }
      }

      const payload = state === "login"
        ? { email, password }
        : { name, email, mobile, password, acceptedPolicies: allPoliciesAccepted };

      const { data } = await axios.post(`/api/user/${state}`, payload);

      if (data.success) {
        await fetchUser();
        setShowUserLogin(false);
        toast.success(data.message);

        if (state === "login" && location.state?.from) {
          navigate(location.state.from);
        } else {
          navigate('/');
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  }

  return (
    <div onClick={() => setShowUserLogin(false)} className='fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm text-sm text-gray-600'>
      <form
        onSubmit={onSubmitHandler}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[92vh] flex flex-col bg-white/98 rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.4)] border border-white/30 overflow-hidden animate-fade-in-up"
      >
        {/* Top Ocean-Emerald Brand Header matching AuthCardShell */}
        <div className="bg-gradient-to-r from-[#0f3d2e] to-[#134e3b] px-6 py-4 text-white flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={assets.Logo}
              alt="NR Fish Market"
              className="w-11 h-11 rounded-full object-contain bg-white/10 p-1"
            />
            <div>
              <p className="brand-font text-xl text-white leading-none">NR Fish Market</p>
              <span className="inline-block mt-1 text-xs font-bold text-[#42cbf5]">
                Customer Account
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowUserLogin(false)}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close login modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 sm:p-7 space-y-4 overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {state === "login" ? "Welcome Back" : state === "register" ? "Create Customer Account" : "OTP Sign In"}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {state === "login" ? "Sign in to order fresh coastal catch." : state === "register" ? "Customer registration · Accept all policies to register." : "Verify quickly with a 6-digit SMS code."}
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#42cbf5]/15 text-[#0f3d2e] flex items-center justify-center shrink-0">
              {state === "login-otp" ? <KeyRound size={20} /> : <User size={20} />}
            </div>
          </div>

          {/* Mode Switch Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-gray-100 border border-gray-200">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Sign Up' },
              { id: 'login-otp', label: 'Mobile OTP' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setState(tab.id);
                  if (tab.id === 'login-otp') {
                    setIsOtpSent(false);
                    setOtpMobile('');
                    setOtp('');
                  }
                }}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  state === tab.id
                    ? 'bg-white text-[#0f3d2e] shadow-xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Instant Google Sign-In / Sign-Up Right at Top */}
          {state !== 'login-otp' && (
            <div className="space-y-2">
              {state === 'register' && (
                <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-gray-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allPoliciesAccepted}
                    onChange={toggleAllPolicies}
                    className="accent-[#0f3d2e] cursor-pointer"
                  />
                  <span>
                    I accept all <strong className="text-[#0f3d2e]">NR Fish Market Policies</strong> (required for Google Sign-Up)
                  </span>
                </label>
              )}
              <GoogleSignInButton
                onCredential={handleGoogleLogin}
                disabled={state === 'register' && !allPoliciesAccepted}
                text={state === 'register' ? 'signup_with' : 'signin_with'}
                dividerLabel="or use email / mobile below"
                dividerPosition="bottom"
                helperText={
                  state === 'register' && !allPoliciesAccepted
                    ? 'Tick above (or the 3 policies below) to enable Google Sign-Up.'
                    : ''
                }
              />
            </div>
          )}

          {/* REGISTER FIELDS */}
          {state === "register" && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input onChange={(e) => setName(e.target.value)} value={name} placeholder="Enter your full name" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all" type="text" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    if (val.length <= 10) setMobile(val);
                  }} value={mobile} placeholder="10-digit mobile number" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all" type="text" required />
                </div>
              </div>
            </div>
          )}

          {/* STANDARD LOGIN FIELDS */}
          {(state === "login" || state === "register") && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  {state === "login" ? "Email or Mobile Number" : "Email Address"}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input onChange={(e) => setEmail(e.target.value)} value={email} placeholder={state === "login" ? "Enter email or mobile" : "you@example.com"} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all" type={state === "login" ? "text" : "email"} required />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input onChange={(e) => setPassword(e.target.value)} value={password} placeholder="••••••••" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all" type="password" required />
                </div>
              </div>
            </div>
          )}

          {/* MANDATORY TERMS & POLICIES ACCEPTANCE (Account Creation Only) */}
          {state === "register" && (
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/75 to-sky-50/60 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 border-b border-emerald-200/70 pb-2">
                <span className="text-xs font-bold text-[#0f3d2e] flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[#0284c7]" />
                  Accept All Policies (Required)
                </span>
                <button
                  type="button"
                  onClick={toggleAllPolicies}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284c7] hover:text-[#0f3d2e] cursor-pointer"
                >
                  <CheckSquare size={12} />
                  <span>{allPoliciesAccepted ? 'Uncheck All' : 'Accept All'}</span>
                </button>
              </div>

              <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 accent-[#0f3d2e] cursor-pointer"
                />
                <span>
                  I confirm I am 18+ and accept the NR Fish Market{' '}
                  <Link
                    to="/terms-and-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#0284c7] underline"
                  >
                    Terms & Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptCancellation}
                  onChange={(e) => setAcceptCancellation(e.target.checked)}
                  className="mt-0.5 accent-[#0f3d2e] cursor-pointer"
                />
                <span>
                  I accept the <strong>Cancellation Policy</strong>: Scheduled orders cancelled <strong>≥ 6 hrs</strong> before delivery receive <strong>100% refund</strong>; cancelled <strong>before 3 hrs</strong> (3–6 hrs) receive <strong>50% refund</strong>.
                </span>
              </label>

              <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptObligations}
                  onChange={(e) => setAcceptObligations(e.target.checked)}
                  className="mt-0.5 accent-[#0f3d2e] cursor-pointer"
                />
                <span>
                  I accept <strong>Customer Obligations</strong> (authentic address/details, minor cut weight variance, and lawful usage).
                </span>
              </label>
            </div>
          )}

          {/* OTP LOGIN FIELDS */}
          {state === "login-otp" && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (val.length <= 10) setOtpMobile(val);
                    }}
                    value={otpMobile}
                    placeholder="10-digit mobile number"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all"
                    type="text"
                    required
                    disabled={isOtpSent}
                  />
                </div>
              </div>
              {isOtpSent && (
                <div className="animate-fade-in">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Enter 6-Digit OTP</label>
                  <input
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (val.length <= 6) setOtp(val);
                    }}
                    value={otp}
                    placeholder="000000"
                    className="w-full py-3 rounded-xl border-2 border-gray-200 focus:border-[#42cbf5] bg-gray-50/70 focus:bg-white outline-none text-center text-2xl tracking-[0.4em] font-black font-mono"
                    type="text"
                    required
                  />
                </div>
              )}
            </div>
          )}

          <button
            disabled={state === "register" && !allPoliciesAccepted}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0f3d2e] to-[#134e3a] hover:from-[#134e3a] hover:to-[#0f3d2e] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-[#0f3d2e]/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
          >
            <span>{state === "register" ? "Create Account" : state === "login-otp" ? (isOtpSent ? "Verify & Sign In" : "Send OTP") : "Sign In"}</span>
            <ArrowRight className="w-4 h-4 text-[#42cbf5]" />
          </button>

          {/* TOGGLE LINKS */}
          <div className="pt-3 border-t border-gray-100 text-xs text-center space-y-1.5 text-gray-500">
            {state === "login" ? (
              <>
                <p>New to NR Fish Market? <span onClick={() => setState("register")} className="text-[#0284c7] font-bold cursor-pointer hover:underline">Create account</span></p>
                <p>Prefer quick code? <span onClick={() => { setState("login-otp"); setIsOtpSent(false); setOtpMobile(""); setOtp(""); }} className="text-[#0f3d2e] font-bold cursor-pointer hover:underline">Sign in via OTP</span></p>
              </>
            ) : state === "register" ? (
              <p>Already have an account? <span onClick={() => setState("login")} className="text-[#0284c7] font-bold cursor-pointer hover:underline">Sign in here</span></p>
            ) : (
              <p>Back to <span onClick={() => setState("login")} className="text-[#0284c7] font-bold cursor-pointer hover:underline">Password Sign In</span></p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

export default Login;
