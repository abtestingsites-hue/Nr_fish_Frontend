import React, { useEffect, useState } from 'react'
import { useAppContext } from '../../Context/AppContext'
import toast from 'react-hot-toast';
import { ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';
import AuthCardShell from '../AuthCardShell';

function SellerLogIn() {

    const {isSeller,setIsSeller, navigate, axios} = useAppContext();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function onSubmitHandler (event) {
      try {
        event.preventDefault();
        setLoading(true);
        const {data} =await axios.post('/api/seller/login', {email, password})
        if(data.success){
            setIsSeller(true)
            navigate('/seller')
        }else{
            toast.error(data.message)
        }
      } catch (error) {
        toast.error(error.response?.data?.message || error.message)
      } finally {
        setLoading(false);
      }
        
    }

    useEffect(()=>{
        if(isSeller){
            navigate("/seller")
        }
    },[isSeller])

  return !isSeller && (
    <AuthCardShell
      portalBadge="Store Admin Portal"
      title="Admin Sign In"
      subtitle="Manage fresh inventory, orders, delivery partners, and store billings."
      icon={ShieldCheck}
      footerNote="Restricted to authorized NR Fish Market administrators."
    >
      <form onSubmit={onSubmitHandler} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
            Admin Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              onChange={(e)=>setEmail(e.target.value)}
              value={email}
              type="email"
              placeholder="admin@nrseafood.com"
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
              onChange={(e)=>setPassword(e.target.value)}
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
          <span>{loading ? 'Signing in...' : 'Sign In to Admin'}</span>
          {!loading && <ArrowRight className="w-4 h-4 text-[#42cbf5]" />}
        </button>
      </form>
    </AuthCardShell>
  )
}

export default SellerLogIn