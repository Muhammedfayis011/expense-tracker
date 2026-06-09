import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, 
  Trash2, 
  TrendingUp, 
  TrendingDown,
  ShoppingBag,
  Filter,
  Calendar
} from 'lucide-react';

const CATEGORIES = ['All', 'Food', 'Rent', 'Salary', 'Utilities', 'Entertainment', 'Transport', 'Shopping', 'Other'];

const TransactionsList = () => {
  const { transactions, deleteTransaction, getTransactions } = useApp();
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  // Trigger api fetch on filters change
  useEffect(() => {
    const fetchFiltered = async () => {
      setLoading(true);
      await getTransactions(null, {
        type,
        category,
        search,
        startDate,
        endDate
      });
      setLoading(false);
    };

    const delayDebounce = setTimeout(() => {
      fetchFiltered();
    }, 300); // Debounce search typings

    return () => clearTimeout(delayDebounce);
  }, [search, type, category, startDate, endDate]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      await deleteTransaction(id);
    }
  };

  const getCategoryColor = (cat) => {
    switch (cat.toLowerCase()) {
      case 'food': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'rent': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'salary': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'utilities': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'entertainment': return 'bg-pink-500/10 text-pink-400 border-pink-500/20';
      case 'transport': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'shopping': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white m-0">Transactions Ledger</h2>
        <p className="text-slate-400 text-sm mt-1">Audit, search, and filter your historical transaction logs.</p>
      </div>

      {/* Search & Filters Controls */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search descriptions..."
              className="w-full pl-11 pr-4 py-2.5 bg-slate-900/60 hover:bg-slate-900/80 focus:bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl text-white placeholder-slate-500 text-sm outline-none transition-all duration-200"
            />
          </div>

          {/* Type Filter */}
          <div className="relative">
            <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl text-white text-sm outline-none appearance-none transition-colors"
            >
              <option value="all" className="bg-slate-950 text-slate-200">All Types</option>
              <option value="income" className="bg-slate-950 text-slate-200">Income Only</option>
              <option value="expense" className="bg-slate-950 text-slate-200">Expenses Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="relative">
            <ShoppingBag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl text-white text-sm outline-none appearance-none transition-colors"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat} className="bg-slate-950 text-slate-200">{cat === 'All' ? 'All Categories' : cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Ranges Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-4 pt-2 border-t border-slate-900">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Filter className="w-3.5 h-3.5 text-indigo-400" />
            <span>DATE BOUNDS</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">From</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-3 py-1.5 bg-slate-900/60 border border-slate-800 rounded-xl text-white text-xs outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">To</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-3 py-1.5 bg-slate-900/60 border border-slate-800 rounded-xl text-white text-xs outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {(startDate || endDate) && (
            <button
              onClick={() => { setStartDate(''); setEndDate(''); }}
              className="text-xs text-rose-400 hover:text-rose-300 font-semibold underline underline-offset-2 ml-auto cursor-pointer bg-transparent border-none p-0"
            >
              Clear dates
            </button>
          )}
        </div>
      </div>

      {/* Ledger Table Panel */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <span className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></span>
          </div>
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-900 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-900/20">
                  <th className="py-4 px-6">Entry</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Date</th>
                  <th className="py-4 px-4 text-right">Amount</th>
                  <th className="py-4 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/50 text-sm">
                {transactions.map((tx) => (
                  <tr key={tx._id || tx.id} className="hover:bg-slate-900/30 transition-colors">
                    {/* Description / Type icon */}
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        tx.type === 'income' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {tx.type === 'income' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      </div>
                      <span className="font-semibold text-slate-200 truncate max-w-[200px] sm:max-w-xs">
                        {tx.description || tx.category}
                      </span>
                    </td>

                    {/* Category pill */}
                    <td className="py-4 px-4">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-bold rounded-full border ${getCategoryColor(tx.category)}`}>
                        {tx.category}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-4 text-slate-400 font-medium">
                      <span className="flex items-center gap-1.5 text-xs">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {new Date(tx.date).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className={`py-4 px-4 text-right font-bold tracking-tight ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'}₹{Number(tx.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Action remove */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => handleDelete(tx._id || tx.id)}
                        className="p-2 text-rose-400/70 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/10 rounded-xl transition-all duration-200 cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-20 space-y-2">
            <Search className="w-10 h-10 text-slate-700 mx-auto" />
            <h4 className="text-slate-400 font-semibold m-0 text-sm">No transactions found</h4>
            <p className="text-xs text-slate-600">Try loosening your search terms or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionsList;
