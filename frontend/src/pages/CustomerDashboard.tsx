import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { Customer, Payment, APIResponse } from '../types';
import { ClipboardList, User, AlertCircle, CheckCircle } from 'lucide-react';

export const CustomerDashboard: React.FC = () => {
  const [profile, setProfile] = useState<Customer | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, payRes] = await Promise.all([
          api.get<APIResponse<Customer>>('/api/auth/profile'),
          api.get<APIResponse<Payment[]>>('/api/payments')
        ]);
        setProfile(profRes.data.data || null);
        setPayments(payRes.data.data || []);
      } catch (err) {
        console.error('Failed to load customer profile details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  const activePlan = profile?.active_plan;
  const pendingPayments = payments.filter(p => p.status === 'pending');
  const isAllPaid = pendingPayments.length === 0;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Welcome, {profile?.name}!</h1>
        <p className="mt-2 text-slate-400 text-sm">Here is the summary of your tiffin plan and payment status.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Payment Status Summary Card */}
        <div className={`rounded-2xl border bg-gradient-to-br p-6 shadow-xl backdrop-blur-md ${
          isAllPaid 
            ? 'from-emerald-500/10 to-emerald-600/5 border-emerald-500/20 text-emerald-400' 
            : 'from-amber-500/10 to-amber-600/5 border-amber-500/20 text-amber-400'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Payment Status</span>
            {isAllPaid ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
          </div>
          <p className="mt-4 text-2xl font-bold text-white">
            {isAllPaid ? 'All Dues Clear' : `${pendingPayments.length} Payment(s) Pending`}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {isAllPaid ? 'Thank you for timely payments!' : 'Please clear your dues with the tiffin owner.'}
          </p>
        </div>

        {/* Current Active Plan Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md text-slate-400">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Current Plan</span>
            <ClipboardList size={24} className="text-indigo-400" />
          </div>
          <p className="mt-4 text-2xl font-bold text-white">
            {activePlan ? activePlan.plan_name : 'No Active Plan'}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {activePlan ? `${activePlan.type.toUpperCase()} PLAN • ₹${activePlan.price}` : 'Assign a plan to start receiving food.'}
          </p>
        </div>

        {/* Delivery Status Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md text-slate-400">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Delivery Address</span>
            <User size={24} className="text-blue-400" />
          </div>
          <p className="mt-4 text-sm font-semibold text-white truncate">
            {profile?.address || 'No address registered.'}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Contact: {profile?.phone || 'No phone registered.'}
          </p>
        </div>
      </div>

      {/* Plan Details */}
      {activePlan && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl">
          <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-4">Tiffin Subscription Details</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Start Date</p>
              <p className="mt-1 text-sm font-medium text-slate-200">{new Date(activePlan.start_date).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Expiry Date</p>
              <p className="mt-1 text-sm font-medium text-slate-200">{new Date(activePlan.end_date).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Billing Amount</p>
              <p className="mt-1 text-sm font-semibold text-indigo-400">₹{activePlan.price}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Status</p>
              <span className={`inline-block mt-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                activePlan.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
              }`}>
                {activePlan.status}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default CustomerDashboard;
