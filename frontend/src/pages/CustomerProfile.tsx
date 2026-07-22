import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { Customer, APIResponse } from '../types';
import { Mail, Phone, MapPin, Shield, CheckCircle } from 'lucide-react';

export const CustomerProfile: React.FC = () => {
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

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Customer Profile</h1>
        <p className="mt-2 text-slate-400 text-sm">View your personal contact information and delivery address.</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 shadow-2xl backdrop-blur-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-800">
          <div className="h-20 w-20 flex items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 font-bold text-3xl uppercase">
            {profile?.name ? profile.name.slice(0, 2) : 'TF'}
          </div>
          <div className="text-center sm:text-left space-y-2">
            <h2 className="text-2xl font-bold text-white">{profile?.name}</h2>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                <Shield size={12} />
                <span>Customer Account</span>
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                profile?.status === 'active' 
                  ? 'bg-emerald-500/10 text-emerald-400' 
                  : 'bg-rose-500/10 text-rose-400'
              }`}>
                <CheckCircle size={12} />
                <span>{profile?.status} Profile</span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Email Address</p>
            <div className="flex items-center gap-2.5 text-slate-200">
              <Mail size={16} className="text-slate-500" />
              <span>{profile?.email}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Phone Number</p>
            <div className="flex items-center gap-2.5 text-slate-200">
              <Phone size={16} className="text-slate-500" />
              <span>{profile?.phone || 'Not provided'}</span>
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Delivery Address</p>
            <div className="flex items-start gap-2.5 text-slate-200">
              <MapPin size={16} className="text-slate-500 mt-1 flex-shrink-0" />
              <span className="leading-relaxed">{profile?.address || 'Not provided'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CustomerProfile;
