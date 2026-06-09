import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState({
    balance: 0,
    totalIncome: 0,
    totalExpense: 0,
    categoryBreakdown: [],
    trendHistory: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check auth on startup
  useEffect(() => {
    const checkAuth = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          // Initial data fetch
          fetchUserData(token);
        } else {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        console.error('Auth check error:', err);
        // Server might be down, keep token but mark loading false
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [token]);

  const fetchUserData = async (activeToken) => {
    const jwtToken = activeToken || token;
    if (!jwtToken) return;
    
    setLoading(true);
    try {
      await Promise.all([
        getTransactions(jwtToken),
        getSummary(jwtToken),
        getBudgets(jwtToken)
      ]);
    } catch (err) {
      console.error('Error fetching user data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Auth Operations
  const register = async (name, email, password) => {
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      fetchUserData(data.token);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      fetchUserData(data.token);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setTransactions([]);
    setBudgets([]);
    setSummary({
      balance: 0,
      totalIncome: 0,
      totalExpense: 0,
      categoryBreakdown: [],
      trendHistory: []
    });
  };

  // Transactions Operations
  const getTransactions = async (activeToken, queryParams = {}) => {
    const jwtToken = activeToken || token;
    if (!jwtToken) return;
    try {
      // Build query string
      const query = new URLSearchParams(queryParams).toString();
      const url = `${API_URL}/transactions${query ? `?${query}` : ''}`;
      
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${jwtToken}` }
      });
      if (!res.ok) throw new Error('Failed to fetch transactions');
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  const addTransaction = async (txData) => {
    if (!token) return false;
    try {
      const res = await fetch(`${API_URL}/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(txData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add transaction');
      
      // Refresh list, summary & budget status
      await getTransactions(token);
      await getSummary(token);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const deleteTransaction = async (id) => {
    if (!token) return false;
    try {
      const res = await fetch(`${API_URL}/transactions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete transaction');
      
      // Refresh list, summary & budget status
      await getTransactions(token);
      await getSummary(token);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const getSummary = async (activeToken) => {
    const jwtToken = activeToken || token;
    if (!jwtToken) return;
    try {
      const res = await fetch(`${API_URL}/transactions/summary`, {
        headers: { 'Authorization': `Bearer ${jwtToken}` }
      });
      if (!res.ok) throw new Error('Failed to fetch summary stats');
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Budget Operations
  const getBudgets = async (activeToken) => {
    const jwtToken = activeToken || token;
    if (!jwtToken) return;
    try {
      const res = await fetch(`${API_URL}/budgets`, {
        headers: { 'Authorization': `Bearer ${jwtToken}` }
      });
      if (!res.ok) throw new Error('Failed to fetch budgets');
      const data = await res.json();
      setBudgets(data);
    } catch (err) {
      console.error(err);
    }
  };

  const setBudget = async (category, monthlyLimit) => {
    if (!token) return false;
    try {
      const res = await fetch(`${API_URL}/budgets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ category, monthlyLimit })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update budget');
      
      await getBudgets(token);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const clearError = () => setError(null);

  return (
    <AppContext.Provider value={{
      user,
      token,
      transactions,
      budgets,
      summary,
      loading,
      error,
      register,
      login,
      logout,
      getTransactions,
      addTransaction,
      deleteTransaction,
      getBudgets,
      setBudget,
      clearError,
      fetchUserData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
