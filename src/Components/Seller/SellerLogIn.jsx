import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../Context/AppContext';
import toast from 'react-hot-toast';
import { ShieldCheck, Mail, Lock, ArrowRight, KeyRound, RefreshCw, ArrowLeft } from 'lucide-react';
import AuthCardShell from '../AuthCardShell';
import GoogleSignInButton from '../GoogleSignInButton';

function SellerLogIn() {
  const { isSeller, setIsSeller, navigate, axios } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Two-Step Verification State
  const [step, setStep] = useState(1); // 1 = credentials, 2 = 2FA OTP
  const [challengeToken, setChallengeToken] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [resending, setResending] = useState(false);

  async function onSubmitCredentials(event) {
    event.preventDefault();
    try {
      setLoading(true);
      const { data } = await axios.post('/api/seller/login', { email, password });
      if (data.success && data.requiresTwoStep) {
        setChallengeToken(data.challengeToken);
        setDevOtpHint(data.devOtp || '');
        setOtp('');
        setStep(2);
        toast.success(data.message || 'Enter 2-Step Verification code');
      } else if (data.success) {
        setIsSeller(true);
        navigate('/seller');
      } else {
        toast.error(data.message || 'Invalid Credentials');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit2FA(event) {
    event.preventDefault();
    if (!otp || otp.trim().length !== 6) {
      return toast.error('Please enter the 6-digit verification code.');
    }
    try {
      setLoading(true);
      const { data } = await axios.post('/api/seller/verify-2fa', {
        challengeToken,
        otp: otp.trim(),
      });
      if (data.success) {
        if (data.sellerToken) {
          try { localStorage.setItem('nr_seller_token', data.sellerToken); } catch {}
        }
        toast.success(data.message || 'Verified & Logged In');
        setIsSeller(true);
        navigate('/seller');
      } else {
        toast.error(data.message || 'Verification failed');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend2FA() {
    try {
      setResending(true);
      const { data } = await axios.post('/api/seller/resend-2fa', { challengeToken });
      if (data.success) {
        setChallengeToken(data.challengeToken);
        setDevOtpHint(data.devOtp || '');
        toast.success('Fresh 6-digit code sent');
      } else {
        toast.error(data.message || 'Could not resend code');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Resend failed');
    } finally {
      setResending(false);
    }
  }

  async function handleAdminGoogleLogin(credential) {
    try {
      setLoading(true);
      const { data } = await axios.post('/api/seller/google-login', { credential });
      if (data.success && data.requiresTwoStep) {
        if (data.email) setEmail(data.email);
        setChallengeToken(data.challengeToken);
        setDevOtpHint(data.devOtp || '');
        setOtp('');
        setStep(2);
        toast.success(data.message || 'Enter 2-Step Verification code');
      } else {
        toast.error(data.message || 'Admin Google sign-in denied');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Admin Google sign-in failed');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isSeller) {
      navigate('/seller');
    }
  }, [isSeller, navigate]);

  return (
    !isSeller && (
      <AuthCardShell
        portalBadge={step === 1 ? 'Store Admin Portal' : '2-Step Verification (2FA)'}
        title={step === 1 ? 'Admin Sign In' : 'Verify Admin Identity'}
        subtitle={
          step === 1
            ? 'Manage fresh inventory, orders, delivery partners, and store billings.'
            : `Enter the 6-digit security code issued for ${email}.`
        }
        icon={ShieldCheck}
        footerNote="Protected by Two-Step Verification for authorized NR Fish Market administrators."
      >
        {step === 1 ? (
          <form onSubmit={onSubmitCredentials} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  type="email"
                  placeholder="admin@gmail.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  type="password"
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-sm font-medium text-gray-800 transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0f3d2e] to-[#134e3a] hover:from-[#134e3a] hover:to-[#0f3d2e] text-white font-bold text-sm shadow-lg shadow-[#0f3d2e]/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60"
            >
              <span>{loading ? 'Checking Credentials...' : 'Continue to 2-Step Verification'}</span>
              {!loading && <ArrowRight className="w-4 h-4 text-[#42cbf5]" />}
            </button>

            <GoogleSignInButton
              onCredential={handleAdminGoogleLogin}
              disabled={loading}
              dividerLabel="or authorized admin Google"
            />
          </form>
        ) : (
          <form onSubmit={onSubmit2FA} className="space-y-4">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#0f3d2e] font-medium">
              Step 1 passed. A 6-digit 2FA verification code (valid 5 mins) is required to unlock the Admin Portal.
            </div>

            {devOtpHint && (
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-2 text-xs text-sky-900">
                <span>
                  Local Dev 2FA Code: <strong className="font-mono text-sm">{devOtpHint}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtp(devOtpHint)}
                  className="px-2.5 py-1 rounded-lg bg-[#42cbf5] text-black font-bold hover:bg-[#1dc1f2] cursor-pointer"
                >
                  Auto-fill
                </button>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#42cbf5] focus:ring-2 focus:ring-[#42cbf5]/25 outline-none text-base font-mono tracking-[0.35em] font-bold text-gray-900 transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0f3d2e] to-[#134e3a] hover:from-[#134e3a] hover:to-[#0f3d2e] text-white font-bold text-sm shadow-lg shadow-[#0f3d2e]/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60"
            >
              <span>{loading ? 'Verifying Code...' : 'Verify & Unlock Admin'}</span>
              {!loading && <ShieldCheck className="w-4 h-4 text-[#42cbf5]" />}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp('');
                  setDevOtpHint('');
                }}
                className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-800 font-semibold cursor-pointer"
              >
                <ArrowLeft size={13} />
                Back
              </button>

              <button
                type="button"
                onClick={handleResend2FA}
                disabled={resending}
                className="inline-flex items-center gap-1 text-[#0284c7] hover:underline font-bold cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={13} className={resending ? 'animate-spin' : ''} />
                {resending ? 'Sending...' : 'Resend Code'}
              </button>
            </div>
          </form>
        )}
      </AuthCardShell>
    )
  );
}

export default SellerLogIn;
