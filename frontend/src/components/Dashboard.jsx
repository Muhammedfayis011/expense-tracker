import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Plus, 
  Calendar,
  Layers,
  ArrowRight,
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis,
  Legend
} from 'recharts';

const COLORS = ['#818cf8', '#34d399', '#fbbf24', '#f472b6', '#22d3ee', '#c084fc', '#fb923c', '#f87171'];
const DEFAULT_CATEGORIES = ['Food', 'Rent', 'Salary', 'Utilities', 'Entertainment', 'Transport', 'Shopping', 'Other'];

const Dashboard = ({ setActiveTab }) => {
  const { user, summary, transactions, addTransaction, budgets } = useApp();
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [formLoading, setFormLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: false });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', isError: false });

    const amt = parseFloat(formData.amount);
    if (isNaN(amt) || amt <= 0) {
      setMessage({ text: 'Please enter a valid amount greater than 0', isError: true });
      return;
    }

    setFormLoading(true);
    const success = await addTransaction({
      amount: amt,
      type: formData.type,
      category: formData.category,
      description: formData.description,
      date: formData.date
    });
    setFormLoading(false);

    if (success) {
      // Check budget warnings
      const limitObj = budgets.find(b => b.category.toLowerCase() === formData.category.toLowerCase());
      if (limitObj && formData.type === 'expense') {
        const catSpent = summary.categoryBreakdown.find(c => c.name.toLowerCase() === formData.category.toLowerCase())?.value || 0;
        const totalWithNew = catSpent + amt;
        if (totalWithNew > limitObj.monthlyLimit) {
          setMessage({ 
            text: `Added successfully! Warning: You have exceeded your ₹${limitObj.monthlyLimit} budget for ${formData.category} (Spent: ₹${totalWithNew.toFixed(2)})!`, 
            isError: false 
          });
        } else if (totalWithNew >= limitObj.monthlyLimit * 0.85) {
          setMessage({
            text: `Added successfully! Note: You've reached ${(totalWithNew / limitObj.monthlyLimit * 100).toFixed(0)}% of your ${formData.category} budget!`,
            isError: false
          });
        } else {
          setMessage({ text: 'Transaction added successfully!', isError: false });
        }
      } else {
        setMessage({ text: 'Transaction added successfully!', isError: false });
      }
      
      setFormData({
        amount: '',
        type: 'expense',
        category: 'Food',
        description: '',
        date: new Date().toISOString().split('T')[0]
      });

      // Clear successful message after 4s
      setTimeout(() => {
        setMessage({ text: '', isError: false });
      }, 4000);
    } else {
      setMessage({ text: 'Failed to add transaction. Please check server.', isError: true });
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(val);
  };

  // Prepare trend data labels
  const formattedTrendHistory = (summary.trendHistory || []).map(item => {
    const [year, month] = item.month.split('-');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return {
      name: `${monthNames[parseInt(month) - 1]} ${year.slice(2)}`,
      Income: item.income,
      Expense: item.expense
    };
  });

  return (
    <div className="space-y-6 select-none">
      {/* Upper Dashboard Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-white m-0">Hello, {user?.name || 'Guest User'}!</h3>
          <p className="text-slate-400 text-sm mt-1">Get real-time insights into your income, expenses, and visual budgets.</p>
        </div>
        <div className="flex items-center gap-2 text-xs bg-slate-900/60 border border-slate-800/40 rounded-xl px-4 py-2 text-slate-400 self-start md:self-auto">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>Today is {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Balance Card */}
        <div className="glass-panel glass-panel-glow rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[120px]">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl translate-x-4 -translate-y-4"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Net Balance</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/15">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className={`text-2xl sm:text-3xl font-extrabold tracking-tight truncate ${summary.balance >= 0 ? 'text-white text-glow-primary' : 'text-rose-400 text-glow-danger'}`}>
              {formatCurrency(summary.balance || 0)}
            </h3>
          </div>
        </div>

        {/* Income Card */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[120px] border-l-2 border-l-emerald-500/40">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl translate-x-4 -translate-y-4"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Total Income</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/15">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-400 truncate text-glow-success">
              {formatCurrency(summary.totalIncome || 0)}
            </h3>
          </div>
        </div>

        {/* Expenses Card */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[120px] border-l-2 border-l-rose-500/40">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-xl translate-x-4 -translate-y-4"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider">Total Expenses</span>
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg border border-rose-500/15">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-rose-400 truncate text-glow-danger">
              {formatCurrency(summary.totalExpense || 0)}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Charts & Add Form Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Charts (2 cols on large screen) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Monthly Comparison Bar Chart */}
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Cash Flow History</h3>
            <div className="h-[250px] w-full">
              {formattedTrendHistory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={formattedTrendHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.06)', borderRadius: '12px' }}
                      labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={30} />
                    <Bar dataKey="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
                  <Info className="w-6 h-6 text-slate-600" />
                  <span>Not enough monthly cash flow data to plot. Add some transactions!</span>
                </div>
              )}
            </div>
          </div>

          {/* Spending Breakdown by Category */}
          <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2">Category Breakdown</h3>
              <p className="text-xs text-slate-500">Visualize where your money goes. Configure budgets in the budget tab.</p>
              
              {/* Custom Legend list for category percentages */}
              <div className="mt-4 space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {summary.categoryBreakdown && summary.categoryBreakdown.length > 0 ? (
                  summary.categoryBreakdown.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                        <span className="text-slate-300 font-medium">{item.name}</span>
                      </div>
                      <span className="text-slate-400 font-semibold">{formatCurrency(item.value)}</span>
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No expense distributions.</span>
                )}
              </div>
            </div>

            <div className="h-[180px] w-full flex items-center justify-center">
              {summary.categoryBreakdown && summary.categoryBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary.categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {summary.categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.06)', borderRadius: '12px', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-slate-500 text-xs flex flex-col items-center gap-2">
                  <Layers className="w-6 h-6 text-slate-600" />
                  <span>No expense categories tracked.</span>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Quick Add Form (1 col) */}
        <div className="space-y-6">
          <div className="glass-panel glass-panel-glow rounded-2xl p-5 border border-indigo-500/10">
            <h3 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Quick Add Transaction
            </h3>
            
            {message.text && (
              <div className={`mb-4 p-3 rounded-xl text-xs border ${
                message.isError 
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Type toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900/80 rounded-xl border border-slate-800/40">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'expense' })}
                  className={`py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                    formData.type === 'expense'
                      ? 'bg-rose-500 text-white shadow-[0_2px_10px_rgba(244,63,94,0.3)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'income' })}
                  className={`py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                    formData.type === 'income'
                      ? 'bg-emerald-500 text-white shadow-[0_2px_10px_rgba(16,185,129,0.3)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Income
                </button>
              </div>

              {/* Amount input */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl text-white placeholder-slate-500 text-sm outline-none transition-colors"
                />
              </div>

              {/* Category selector */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl text-white text-sm outline-none transition-colors"
                >
                  {DEFAULT_CATEGORIES.map(cat => (
                    <option key={cat} value={cat} className="bg-slate-950 text-slate-200">{cat}</option>
                  ))}
                </select>
              </div>

              {/* Date Input */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl text-white text-sm outline-none transition-colors"
                />
              </div>

              {/* Description input */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Description</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Dinner, salary bonus, utility bill..."
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl text-white placeholder-slate-500 text-sm outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={formLoading}
                className="w-full py-3 mt-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700 text-white rounded-xl font-semibold text-sm shadow-[0_4px_15px_rgba(99,102,241,0.2)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer flex items-center justify-center"
              >
                {formLoading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  'Add Transaction'
                )}
              </button>
            </form>
          </div>

          {/* Mini Recent Transactions */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider m-0">Recent Entries</h3>
              <button 
                onClick={() => setActiveTab('transactions')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 bg-transparent border-none cursor-pointer p-0"
              >
                View all
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="space-y-3">
              {transactions.slice(0, 4).map(t => (
                <div key={t._id || t.id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-900/40 transition-colors">
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-slate-200 truncate m-0">{t.description || t.category}</h4>
                    <span className="text-[10px] text-slate-500 font-medium block mt-0.5">{t.category} • {new Date(t.date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                  </div>
                  <span className={`text-xs font-bold ${t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {t.type === 'income' ? '+' : '-'}₹{Number(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
              {transactions.length === 0 && (
                <span className="text-xs text-slate-500 block text-center py-4">No transactions.</span>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
