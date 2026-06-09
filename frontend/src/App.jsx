import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import AuthCard from './components/AuthCard';
import Dashboard from './components/Dashboard';
import TransactionsList from './components/TransactionsList';
import BudgetManager from './components/BudgetManager';
import { Loader2 } from 'lucide-react';

const AppContent = () => {
  const { user, loading } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dbStatus, setDbStatus] = useState(null);

  // Fetch backend DB health state
  useEffect(() => {
    const fetchDbStatus = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/health');
        if (res.ok) {
          const data = await res.json();
          setDbStatus(data);
        }
      } catch (err) {
        console.warn('Could not connect to backend health check:', err.message);
      }
    };
    
    if (user) {
      fetchDbStatus();
      // Periodically refresh database status
      const interval = setInterval(fetchDbStatus, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center select-none gap-4">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <span className="text-slate-400 text-xs font-semibold tracking-wider uppercase">Syncing financial records...</span>
      </div>
    );
  }

  // Auth Gate
  if (!user) {
    return <AuthCard />;
  }

  // Active Screen Selector
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'transactions':
        return <TransactionsList />;
      case 'budgets':
        return <BudgetManager />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Navigation panel */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} dbStatus={dbStatus} />
      
      {/* Main app panel */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full pb-24 md:pb-8">
        {renderTabContent()}
      </main>
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
