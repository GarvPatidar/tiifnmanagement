import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { Customer, Plan, APIResponse } from '../types';
import { Search, UserPlus, Edit2, Trash2, ShieldAlert, X } from 'lucide-react';

export const OwnerCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [planId, setPlanId] = useState<number | ''>('');
  const [formError, setFormError] = useState('');

  const fetchCustomers = async (searchQuery = '') => {
    setLoading(true);
    try {
      const response = await api.get<APIResponse<Customer[]>>(`/api/customers?search=${searchQuery}`);
      setCustomers(response.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      const response = await api.get<APIResponse<Plan[]>>('/api/plans');
      setPlans(response.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCustomers();
    fetchPlans();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers(search);
  };

  const handleClearSearch = () => {
    setSearch('');
    fetchCustomers('');
  };

  const openAddModal = () => {
    setIsEditing(false);
    setSelectedCustomerId(null);
    setName('');
    setEmail('');
    setPassword('');
    setPhone('');
    setAddress('');
    setStatus('active');
    setPlanId('');
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (c: Customer) => {
    setIsEditing(true);
    setSelectedCustomerId(c.id);
    setName(c.name);
    setEmail(c.email);
    setPassword(''); // Leave password empty to not modify on edit
    setPhone(c.phone);
    setAddress(c.address);
    setStatus(c.status);
    setPlanId(c.active_plan ? c.active_plan.plan_id : '');
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this customer? This will also delete their login account and all subscription/payment histories.')) {
      try {
        await api.delete<APIResponse<null>>(`/api/customers/${id}`);
        fetchCustomers(search);
      } catch (err) {
        alert('Failed to delete customer.');
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const payload: any = {
      name,
      email,
      phone,
      address,
      status,
      plan_id: planId === '' ? 0 : Number(planId),
    };

    try {
      if (isEditing && selectedCustomerId) {
        await api.put<APIResponse<Customer>>(`/api/customers/${selectedCustomerId}`, payload);
      } else {
        if (!password || password.length < 6) {
          setFormError('Password must be at least 6 characters long.');
          return;
        }
        payload.password = password;
        await api.post<APIResponse<Customer>>('/api/customers', payload);
      }
      setShowModal(false);
      fetchCustomers(search);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save customer details.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Customers</h1>
          <p className="mt-2 text-slate-400 text-sm">Create, edit, search, and assign tiffin plans to your customers.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all duration-200"
        >
          <UserPlus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Search by name, email, phone, or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-2xl border border-slate-800 bg-slate-900/40 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all duration-200"
          />
        </div>
        <button
          type="submit"
          className="rounded-2xl bg-slate-850 border border-slate-750 px-6 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-all duration-200"
        >
          Search
        </button>
        {search && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="rounded-2xl border border-slate-800 px-6 py-3 text-sm font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-all duration-200"
          >
            Clear
          </button>
        )}
      </form>

      {/* Customers Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-slate-950/40 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Customer Details</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Active Plan</th>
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
                      <span>Loading customers...</span>
                    </div>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No customers found matching criteria.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-850/40 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-100">{c.name}</div>
                      <div className="text-xs text-slate-500">{c.email}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{c.phone || '-'}</td>
                    <td className="px-6 py-4 text-slate-400 max-w-xs truncate">{c.address || '-'}</td>
                    <td className="px-6 py-4">
                      {c.active_plan ? (
                        <div>
                          <span className="font-semibold text-indigo-400">{c.active_plan.plan_name}</span>
                          <div className="text-[10px] text-slate-500">
                            Expires {new Date(c.active_plan.end_date).toLocaleDateString()}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">No Active Plan</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        c.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => openEditModal(c)}
                          className="rounded-lg p-2 text-indigo-400 hover:bg-indigo-950/30 hover:text-indigo-300 transition-colors"
                          title="Edit Customer"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="rounded-lg p-2 text-rose-400 hover:bg-rose-950/30 hover:text-rose-350 transition-colors"
                          title="Delete Customer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form for Add/Edit Customer */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-white">
                {isEditing ? 'Edit Customer' : 'Add New Customer'}
              </h2>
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              {!isEditing && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Password (for Customer Login)
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="••••••••"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="+91 XXXXX XXXXX"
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
                    <option value="active" className="bg-slate-900">Active</option>
                    <option value="inactive" className="bg-slate-900">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Address
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  placeholder="Apartment name, Street, City..."
                />
              </div>

              <div className="border-t border-slate-800 pt-4">
                <label className="block text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-2">
                  Assign Tiffin Plan (Optional)
                </label>
                <select
                  value={planId}
                  onChange={(e) => setPlanId(e.target.value === '' ? '' : Number(e.target.value))}
                  className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  <option value="" className="bg-slate-900">Select Plan (No Subscriptions)</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id} className="bg-slate-900">
                      {p.name} - ₹{p.price} ({p.type})
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[10px] text-slate-500">
                  Assigning a plan creates an active subscription and logs a pending payment for the amount.
                </p>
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
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default OwnerCustomers;
