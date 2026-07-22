import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { Customer, Payment, APIResponse } from '../types';
import { Users, ClipboardList, IndianRupee, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const OwnerDashboard: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, payRes] = await Promise.all([
          api.get<APIResponse<Customer[]>>('/api/customers'),
          api.get<APIResponse<Payment[]>>('/api/payments')
        ]);
        setCustomers(custRes.data.data || []);
        setPayments(payRes.data.data || []);
      } catch (err) {
        console.error('Failed to fetch dashboard metrics', err);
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

  const totalCustomers = customers.length;
  const activeSubscriptions = customers.filter(c => c.active_plan && c.status === 'active').length;
  const totalEarnings = payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingPaymentsCount = payments.filter(p => p.status === 'pending').length;

  const recentPayments = payments.slice(0, 5);
  const recentCustomers = customers.slice(0, 5);

  const stats = [
    {
      title: 'Total Customers',
      value: totalCustomers,
      icon: <Users size={24} />,
      color: 'from-blue-500/20 to-blue-600/5 border-blue-500/30 text-blue-400',
    },
    {
      title: 'Active Subscriptions',
      value: activeSubscriptions,
      icon: <ClipboardList size={24} />,
      color: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/30 text-emerald-400',
    },
    {
      title: 'Total Earnings',
      value: `₹${totalEarnings.toLocaleString('en-IN')}`,
      icon: <IndianRupee size={24} />,
      color: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/30 text-indigo-400',
    },
    {
      title: 'Pending Payments',
      value: pendingPaymentsCount,
      icon: <Clock size={24} />,
      color: 'from-amber-500/20 to-amber-600/5 border-amber-500/30 text-amber-400',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Dashboard Overview</h1>
        <p className="mt-2 text-slate-400 text-sm">Here is a quick look at your tiffin business stats.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className={`rounded-2xl border bg-gradient-to-br ${stat.color} p-6 shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-[1.02]`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">{stat.title}</span>
              <div className="rounded-xl p-2 bg-slate-950/40">{stat.icon}</div>
            </div>
            <p className="mt-4 text-3xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h2 className="text-lg font-bold text-slate-200">Recent Customers</h2>
            <Link to="/owner/customers" className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-slate-800">
            {recentCustomers.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">No customers registered yet.</p>
            ) : (
              recentCustomers.map(c => (
                <div key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-200">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.email}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    c.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                  }`}>
                    {c.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h2 className="text-lg font-bold text-slate-200">Recent Transactions</h2>
            <Link to="/owner/payments" className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-slate-800">
            {recentPayments.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">No payments recorded yet.</p>
            ) : (
              recentPayments.map(p => (
                <div key={p.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-200">{p.customer_name}</p>
                    <p className="text-xs text-slate-500">
                      {p.plan_name ? `${p.plan_name}` : 'Direct Payment'} • {new Date(p.payment_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-200">₹{p.amount}</p>
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      p.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {p.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default OwnerDashboard;
