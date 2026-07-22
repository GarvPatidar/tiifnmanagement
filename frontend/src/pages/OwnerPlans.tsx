import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { Plan, APIResponse } from '../types';
import { Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

export const OwnerPlans: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [type, setType] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [formError, setFormError] = useState('');

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const response = await api.get<APIResponse<Plan[]>>('/api/plans');
      setPlans(response.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const openAddModal = () => {
    setIsEditing(false);
    setSelectedPlanId(null);
    setName('');
    setDescription('');
    setPrice(0);
    setType('monthly');
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (p: Plan) => {
    setIsEditing(true);
    setSelectedPlanId(p.id);
    setName(p.name);
    setDescription(p.description);
    setPrice(p.price);
    setType(p.type);
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this plan? Customers with this plan will retain their subscription details, but new customers won\'t be able to subscribe to it.')) {
      try {
        await api.delete<APIResponse<null>>(`/api/plans/${id}`);
        fetchPlans();
      } catch (err) {
        alert('Failed to delete plan.');
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (price <= 0) {
      setFormError('Price must be greater than 0.');
      return;
    }

    const payload = {
      name,
      description,
      price: Number(price),
      type,
    };

    try {
      if (isEditing && selectedPlanId) {
        await api.put<APIResponse<Plan>>(`/api/plans/${selectedPlanId}`, payload);
      } else {
        await api.post<APIResponse<Plan>>('/api/plans', payload);
      }
      setShowModal(false);
      fetchPlans();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save plan details.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Tiffin Plans</h1>
          <p className="mt-2 text-slate-400 text-sm">Create and modify diet or standard tiffin plans for customers.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all duration-200"
        >
          <Plus size={18} />
          <span>Create Plan</span>
        </button>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-500">
          No tiffin plans exist. Click "Create Plan" to make one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:scale-[1.01]"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    p.type === 'daily' 
                      ? 'bg-blue-500/10 text-blue-400' 
                      : p.type === 'weekly' 
                      ? 'bg-amber-500/10 text-amber-400' 
                      : 'bg-indigo-500/10 text-indigo-400'
                  }`}>
                    {p.type}
                  </span>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-white">₹{p.price}</p>
                    <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Per Cycle</p>
                  </div>
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-100">{p.name}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{p.description || 'No description provided.'}</p>
              </div>

              <div className="mt-6 flex gap-3 border-t border-slate-850 pt-4">
                <button
                  onClick={() => openEditModal(p)}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-slate-800 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <Edit2 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-rose-950/20 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 transition-colors"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form for Add/Edit Plan */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-6 rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-white">
                {isEditing ? 'Edit Tiffin Plan' : 'Create Tiffin Plan'}
              </h2>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200">
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="flex items-center gap-3 rounded-2xl bg-rose-950/30 border border-rose-500/20 p-4 text-sm text-rose-300">
                <AlertCircle className="flex-shrink-0" size={18} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Plan Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  placeholder="e.g. Monthly High-Protein Tiffin"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. 1500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Billing Cycle
                  </label>
                  <select
                    value={type}
                    onChange={(e: any) => setType(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="daily" className="bg-slate-900">Daily</option>
                    <option value="weekly" className="bg-slate-900">Weekly</option>
                    <option value="monthly" className="bg-slate-900">Monthly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="block w-full rounded-2xl border border-slate-800 bg-slate-950/50 py-3 px-4 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  placeholder="Specify roti count, dal, sabji variety, diet parameters..."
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
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default OwnerPlans;
