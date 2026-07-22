import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { Payment, Customer, APIResponse } from '../types';
import { Plus, ArrowRightLeft, X, ShieldAlert } from 'lucide-react';

export const OwnerPayments: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending'>('all');

  // Form State
  const [customerId, setCustomerId] = useState<number | ''>('');
  const [amount, setAmount] = useState<number | ''>('');
  const [status, setStatus] = useState<'paid' | 'pending'>('pending');
  const [remarks, setRemarks] = useState('');
  const [formError, setFormError] = useState('');

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const response = await api.get<APIResponse<Payment[]>>('/api/payments');
      setPayments(response.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await api.get<APIResponse<Customer[]>>('/api/customers');
      setCustomers(response.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchCustomers();
  }, []);

  const handleToggleStatus = async (p: Payment) => {
    const newStatus = p.status === 'paid' ? 'pending' : 'paid';
    try {
      await api.put<APIResponse<Payment>>(`/api/payments/${p.id}`, { status: newStatus });
      fetchPayments();
    } catch (err) {
      alert('Failed to update payment status.');
    }
  };

  const openAddModal = () => {
    setCustomerId('');
    setAmount('');
    setStatus('pending');
    setRemarks('');
    setFormError('');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerId) {
      setFormError('Please select a customer.');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setFormError('Please enter a valid amount.');
      return;
    }

    const payload = {
      customer_id: Number(customerId),
      amount: Number(amount),
      status,
      remarks,
    };

    try {
      await api.post<APIResponse<Payment>>('/api/payments', payload);
      setShowModal(false);
      fetchPayments();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to record payment.');
    }
  };

  const filteredPayments = payments.filter((p) => {
    if (filterStatus === 'all') return true;
    return p.status === filterStatus;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Payment Ledger</h1>
          <p className="mt-2 text-slate-400 text-sm">View billing histories, update statuses, and log offline payments.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all duration-200"
        >
          <Plus size={18} />
          <span>Record Payment</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-px">
        {(['all', 'paid', 'pending'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterStatus(tab)}
            className={`px-6 py-3 text-sm font-semibold border-b-2 capitalize transition-all duration-200 ${
              filterStatus === tab
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Payments Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-slate-950/40 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Transaction Date</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Billing Plan</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    <div className="flex justify-center items-center gap-2">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"></div>
                      <span>Loading transactions...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No transactions recorded under this filter.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-850/40 transition-colors duration-150">
                    <td className="px-6 py-4 text-slate-300">
                      {new Date(p.payment_date).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-100">{p.customer_name}</div>
                      <div className="text-xs text-slate-500">{p.customer_email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-200">{p.plan_name || 'Direct Payment'}</div>
                      {p.remarks && <div className="text-xs text-slate-500">{p.remarks}</div>}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-100">₹{p.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        p.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleStatus(p)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                          p.status === 'paid'
                            ? 'border-slate-850 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                            : 'border-indigo-500/30 text-indigo-400 hover:border-indigo-500 hover:bg-indigo-950/20'
                        }`}
                      >
                        <ArrowRightLeft size={12} />
                        <span>Toggle Status</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form for Recording offline Payments */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-white">Record Offline Payment</h2>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200">
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="flex items-center gap-3 rounded-2xl bg-rose-950/30 border border-rose-500/20 p-4 text-sm text-rose-300">
                <ShieldAlert className="flex-shrink-0" size={18} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Customer
                </label>
                <select
                  required
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value === '' ? '' : Number(e.target.value))}
                  className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  <option value="" className="bg-slate-900">Select Customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900">
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. 2000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e: any) => setStatus(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="pending" className="bg-slate-900">Pending</option>
                    <option value="paid" className="bg-slate-900">Paid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Remarks / Notes
                </label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g. Cash payment for July"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-2xl border border-slate-800 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-2xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all duration-200"
                >
                  Record Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default OwnerPayments;
