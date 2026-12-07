import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../Context/AppContext';
import toast from 'react-hot-toast';
import { Receipt, Mail, Lock, ArrowRight, Loader } from 'lucide-react';
import AuthCardShell from '../../Components/AuthCardShell';
import GoogleSignInButton from '../../Components/GoogleSignInButton';

function BillingLogin() {
  const { axios } = useAppContext();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios
      .get('/api/seller/billing-is-auth')
      .then(({ data }) => {
        if (data.success) navigate('/billing');
      })
      .catch(() => {});
  }, [axios, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post('/api/seller/billing-login', { email, password });
      if (data.success) {
        if (data.billingToken) {
          try { localStorage.setItem('nr_billing_token', data.billingToken); } catch {}
        }
        toast.success(data.message || 'Billing Portal Logged In');
        navigate('/billing');
      } else {
        toast.error(data.message || 'Invalid credentials');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBillingGoogleLogin = async (credential) => {
    setLoading(true);
    try {
      const { data } = await axios.post('/api/seller/billing-google-login', { credential });
      if (data.success) {
        if (data.billingToken) {
          try { localStorage.setItem('nr_billing_token', data.billingToken); } catch {}
        }
        toast.success(data.message || 'Billing Portal Logged In');
        navigate('/billing');
      } else {
        toast.error(data.message || 'Unauthorized Google account');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Google login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCardShell
      portalBadge="Billing Counter Portal"
      title="Billing Staff Sign In"
      subtitle="Sign in to generate bills, POS receipts, and invoices"
      icon={Receipt}
      footerNote={
        <p className="text-xs text-gray-500">
          Default Staff ID: <span className="font-mono font-bold text-gray-800">billing@nrseafood.com</span> /{' '}
          <span className="font-mono font-bold text-gray-800">billing123</span>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">Billing Email</label>
          <div className="relative">
            <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="billing@nrseafood.com"
              className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-[#42cbf5] focus:bg-white transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-[#42cbf5] focus:bg-white transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-[#42cbf5] hover:bg-[#1dc1f2] text-black font-bold text-sm shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <Loader className="animate-spin h-5 w-5" />
          ) : (
            <>
              <span>Login to Billing</span>
              <ArrowRight size={18} />
            </>
          )}
        </button>

        <GoogleSignInButton
          onCredential={handleBillingGoogleLogin}
          disabled={loading}
          dividerLabel="or staff Google sign in"
        />
      </form>
    </AuthCardShell>
  );
}

export default BillingLogin;
