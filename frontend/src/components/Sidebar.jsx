import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  ReceiptText, 
  Wallet, 
  LogOut, 
  Database,
  User as UserIcon
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, dbStatus }) => {
  const { user, logout } = useApp();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ReceiptText },
    { id: 'budgets', label: 'Category Budgets', icon: Wallet },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-slate-800/60 h-screen sticky top-0 p-6 select-none z-10">
        {/* Brand Logo */}
        <div className="px-2 py-4 mb-8">
          <h1 className="font-extrabold text-lg tracking-tight text-white m-0">Expense Tracker</h1>
          <span className="text-xs text-indigo-400 font-semibold tracking-wider uppercase">Financial Dashboard</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] border border-indigo-500/30 font-semibold scale-[1.02]' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom User Info & Logout */}
        <div className="pt-6 border-t border-slate-800/80 space-y-4">
          {/* Database Mode Indicator */}
          {dbStatus && (
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-900/50 border border-slate-800/40 text-xs">
              <Database className={`w-3.5 h-3.5 ${dbStatus.fallback ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}`} />
              <span className="text-slate-400">
                Engine: <strong className="text-slate-300 uppercase font-bold">{dbStatus.database}</strong>
              </span>
            </div>
          )}

          {/* User profile brief */}
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700 text-white font-semibold">
              <UserIcon className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-slate-200 truncate m-0 leading-tight">
                {user?.name}
              </h4>
              <p className="text-xs text-slate-500 truncate m-0 leading-tight">
                {user?.email}
              </p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-rose-500/20 hover:border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 text-sm font-semibold transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Navigation */}
      <header className="md:hidden flex items-center justify-between glass-panel border-b border-slate-800/60 p-4 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white tracking-tight">Expense Tracker</span>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={logout}
            className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-slate-800/60 px-4 py-2 flex justify-around items-center z-20 select-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                isActive ? 'text-indigo-400 scale-105' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};

export default Sidebar;
