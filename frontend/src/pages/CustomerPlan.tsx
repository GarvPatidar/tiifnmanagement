import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { Customer, APIResponse } from '../types';
import { ClipboardList, ShieldAlert } from 'lucide-react';

export const CustomerPlan: React.FC = () => {
  const [profile, setProfile] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get<APIResponse<Customer>>('/api/auth/profile');
        setProfile(response.data.data || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  const activePlan = profile?.active_plan;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Current Tiffin Plan</h1>
        <p className="mt-2 text-slate-400 text-sm">Review details of your currently assigned subscription and billing cycle.</p>
      </div>

      {activePlan ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-800">
            <div className="h-14 w-14 flex items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
              <ClipboardList size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{activePlan.plan_name}</h2>
              <span className={`inline-block mt-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                activePlan.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
              }`}>
                {activePlan.status} Subscription
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Plan Billing Rate</p>
              <div className="flex items-baseline gap-1 text-white font-bold text-lg">
                <span>₹{activePlan.price}</span>
                <span className="text-xs font-normal text-slate-500 capitalize">/ {activePlan.type}</span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cycle Duration</p>
              <p className="text-sm font-semibold text-slate-200 capitalize">{activePlan.type} Cycle</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cycle Start Date</p>
              <p className="text-sm font-semibold text-slate-200">
                {new Date(activePlan.start_date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cycle Expiration Date</p>
              <p className="text-sm font-semibold text-slate-200">
                {new Date(activePlan.end_date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-4">
          <ShieldAlert size={36} className="text-amber-500/80" />
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-slate-300">No Assigned Plan</h3>
            <p className="text-sm">You do not have any active tiffin subscription. Please contact the owner to assign you a plan.</p>
          </div>
        </div>
      )}
    </div>
  );
};
export default CustomerPlan;
