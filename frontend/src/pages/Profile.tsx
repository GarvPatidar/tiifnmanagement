import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Mail } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Owner Profile</h1>
        <p className="mt-2 text-slate-400 text-sm">Manage your profile credentials and application role.</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 shadow-2xl backdrop-blur-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-800">
          <div className="h-20 w-20 flex items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 font-bold text-3xl uppercase">
            {user.name.slice(0, 2)}
          </div>
          <div className="text-center sm:text-left space-y-1.5">
            <h2 className="text-2xl font-bold text-white">{user.name}</h2>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
              <Shield size={12} />
              <span>{user.role}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Email Address</p>
            <div className="flex items-center gap-2.5 text-slate-200">
              <Mail size={16} className="text-slate-500" />
              <span>{user.email}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Security Access</p>
            <div className="flex items-center gap-2.5 text-slate-200">
              <Shield size={16} className="text-slate-500" />
              <span>Full System Administration</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Profile;
