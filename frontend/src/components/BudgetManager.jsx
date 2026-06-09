import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Wallet, AlertTriangle, CheckCircle, Info, Sparkles } from 'lucide-react';

const CATEGORIES = ['Food', 'Rent', 'Utilities', 'Entertainment', 'Transport', 'Shopping', 'Other'];

const BudgetManager = () => {
  const { budgets, summary, setBudget } = useApp();
  const [formData, setFormData] = useState({
    category: 'Food',
    monthlyLimit: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const limit = parseFloat(formData.monthlyLimit);
    if (isNaN(limit) || limit < 0) {
      setMessage('Please enter a valid positive number for the budget limit.');
      return;
    }

    setLoading(true);
    const success = await setBudget(formData.category, limit);
    setLoading(false);

    if (success) {
      setMessage(`Budget for ${formData.category} updated to ₹${limit.toFixed(2)} successfully!`);
      setFormData({ category: 'Food', monthlyLimit: '' });
      setTimeout(() => setMessage(''), 3000);
    } else {
      setMessage('Failed to update budget. Check backend server.');
    }
  };

  // Helper to get total spent in a category from transaction summary
  const getCategorySpent = (catName) => {
    const catObj = summary.categoryBreakdown.find(
      c => c.name.toLowerCase() === catName.toLowerCase()
    );
    return catObj ? catObj.value : 0;
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(val);
  };

  return (
    <div className="space-y-6 select-none">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white m-0">Category Budgets</h2>
        <p className="text-slate-400 text-sm mt-1">Set monthly limits per category and track your spending alerts.</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Form: Set Budgets (1 col) */}
        <div>
          <div className="glass-panel glass-panel-glow rounded-2xl p-5 border border-indigo-500/10 sticky top-24">
            <h3 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-float" />
              Set Monthly Limit
            </h3>

            {message && (
              <div className={`mb-4 p-3 rounded-xl text-xs border ${
                message.includes('failed') || message.includes('valid')
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              }`}>
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Category Select */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Expense Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl text-white text-sm outline-none transition-colors"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat} className="bg-slate-950 text-slate-200">{cat}</option>
                  ))}
                </select>
              </div>

              {/* Limit Input */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Monthly Limit (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  name="monthlyLimit"
                  value={formData.monthlyLimit}
                  onChange={handleChange}
                  placeholder="e.g. 500.00"
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl text-white placeholder-slate-500 text-sm outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 mt-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700 text-white rounded-xl font-semibold text-sm shadow-[0_4px_15px_rgba(99,102,241,0.2)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer flex items-center justify-center"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  'Configure Budget'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right list: Budget status (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-5">Monthly Budget Trackers</h3>

            <div className="space-y-6">
              {budgets.map((b) => {
                const limit = Number(b.monthlyLimit);
                const spent = getCategorySpent(b.category);
                const pct = limit > 0 ? (spent / limit) * 100 : 0;
                
                // Color codes based on usage percentages
                let progressColor = 'bg-indigo-600 shadow-[0_0_10px_rgba(99,102,241,0.3)]';
                let textColor = 'text-slate-400';
                let Icon = Info;
                let borderBg = 'border-slate-800/60';

                if (pct >= 100) {
                  progressColor = 'bg-rose-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]';
                  textColor = 'text-rose-400 font-semibold';
                  Icon = AlertTriangle;
                  borderBg = 'border-rose-500/25 bg-rose-500/5';
                } else if (pct >= 80) {
                  progressColor = 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]';
                  textColor = 'text-amber-400 font-semibold';
                  Icon = AlertTriangle;
                  borderBg = 'border-amber-500/20 bg-amber-500/2';
                } else {
                  Icon = CheckCircle;
                  textColor = 'text-emerald-400 font-semibold';
                }

                const remaining = limit - spent;

                return (
                  <div key={b._id || b.id} className={`p-4 rounded-2xl border ${borderBg} transition-all duration-200`}>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-200 text-sm">{b.category}</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800/40">Budget</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        <Icon className="w-4 h-4 text-current" style={{ color: pct >= 100 ? '#f43f5e' : pct >= 80 ? '#fbbf24' : '#10b981' }} />
                        <span className={textColor}>
                          {pct >= 100 
                            ? 'Over Limit' 
                            : pct >= 80 
                              ? 'Nearing Limit' 
                              : 'Within Limit'}
                        </span>
                      </div>
                    </div>

                    {/* Progress details */}
                    <div className="flex justify-between items-baseline text-xs mb-3">
                      <span className="text-slate-400">
                        Spent: <strong className="text-slate-200">{formatCurrency(spent)}</strong> of {formatCurrency(limit)}
                      </span>
                      <span className="text-slate-300 font-semibold">
                        {remaining >= 0 
                          ? `${formatCurrency(remaining)} left` 
                          : `${formatCurrency(Math.abs(remaining))} over`}
                      </span>
                    </div>

                    {/* Progress Bar container */}
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-950">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}

              {budgets.length === 0 && (
                <div className="text-center py-12 space-y-3">
                  <div className="p-3 inline-flex bg-slate-900 border border-slate-800 rounded-2xl">
                    <Wallet className="w-8 h-8 text-slate-600" />
                  </div>
                  <h4 className="text-slate-400 font-semibold m-0 text-sm">No Budgets Configured</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Select a category and input a monthly budget limit on the left to start tracking spending indicators.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default BudgetManager;
