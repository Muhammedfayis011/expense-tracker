const Transaction = require('../models/Transaction');

// @desc    Get all transactions for logged in user (with optional filter/search)
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
  const userId = req.user._id || req.user.id;
  
  try {
    let transactions = await Transaction.find({ user: userId });
    
    // Process search & filters in memory/js level to ensure consistency across MongoDB and JSON fallback
    const { type, category, search, startDate, endDate } = req.query;

    if (type && type !== 'all') {
      transactions = transactions.filter(t => t.type === type);
    }

    if (category && category !== 'all') {
      transactions = transactions.filter(t => t.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const searchLower = search.toLowerCase();
      transactions = transactions.filter(
        t => 
          (t.description && t.description.toLowerCase().includes(searchLower)) ||
          t.category.toLowerCase().includes(searchLower)
      );
    }

    if (startDate) {
      transactions = transactions.filter(t => new Date(t.date) >= new Date(startDate));
    }

    if (endDate) {
      // Set end date boundary to end of the day
      const endBoundary = new Date(endDate);
      endBoundary.setHours(23, 59, 59, 999);
      transactions = transactions.filter(t => new Date(t.date) <= endBoundary);
    }

    res.status(200).json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error retrieving transactions' });
  }
};

// @desc    Add a transaction
// @route   POST /api/transactions
// @access  Private
const addTransaction = async (req, res) => {
  const userId = req.user._id || req.user.id;
  const { amount, type, category, description, date } = req.body;

  if (!amount || !type || !category) {
    return res.status(400).json({ message: 'Please provide amount, type, and category' });
  }

  if (amount <= 0) {
    return res.status(400).json({ message: 'Amount must be a positive number' });
  }

  if (type !== 'income' && type !== 'expense') {
    return res.status(400).json({ message: 'Type must be income or expense' });
  }

  try {
    const transaction = await Transaction.create({
      user: userId,
      amount: Number(amount),
      type,
      category,
      description,
      date: date || new Date()
    });

    res.status(201).json(transaction);
  } catch (error) {
    console.error('Add transaction error:', error);
    res.status(500).json({ message: 'Server error adding transaction' });
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res) => {
  const userId = req.user._id || req.user.id;
  const transactionId = req.params.id;

  try {
    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Verify ownership (string comparison for ID safety)
    const transactionUser = transaction.user.toString();
    const currentUserId = userId.toString();

    if (transactionUser !== currentUserId) {
      return res.status(401).json({ message: 'User not authorized to delete this transaction' });
    }

    await Transaction.findByIdAndDelete(transactionId);

    res.status(200).json({ id: transactionId, message: 'Transaction removed successfully' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ message: 'Server error deleting transaction' });
  }
};

// @desc    Get statistics/summary for user dashboard
// @route   GET /api/transactions/summary
// @access  Private
const getTransactionSummary = async (req, res) => {
  const userId = req.user._id || req.user.id;

  try {
    const transactions = await Transaction.find({ user: userId });

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals = {};

    transactions.forEach(t => {
      const amount = Number(t.amount);
      if (t.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpense += amount;
        // Aggregate expense categories
        const cat = t.category;
        categoryTotals[cat] = (categoryTotals[cat] || 0) + amount;
      }
    });

    const balance = totalIncome - totalExpense;

    // Convert category totals object to sorted array for easier Recharts consumption
    const categoryBreakdown = Object.keys(categoryTotals).map(cat => ({
      name: cat,
      value: categoryTotals[cat]
    })).sort((a, b) => b.value - a.value);

    // Get weekly/monthly history for trend charts (last 6 months or similar)
    // We group by month (YYYY-MM)
    const monthlyHistoryMap = {};
    transactions.forEach(t => {
      const date = new Date(t.date);
      const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyHistoryMap[yearMonth]) {
        monthlyHistoryMap[yearMonth] = { month: yearMonth, income: 0, expense: 0 };
      }
      
      if (t.type === 'income') {
        monthlyHistoryMap[yearMonth].income += Number(t.amount);
      } else {
        monthlyHistoryMap[yearMonth].expense += Number(t.amount);
      }
    });

    const trendHistory = Object.values(monthlyHistoryMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6); // Last 6 months of trends

    res.status(200).json({
      balance,
      totalIncome,
      totalExpense,
      categoryBreakdown,
      trendHistory
    });
  } catch (error) {
    console.error('Get summary stats error:', error);
    res.status(500).json({ message: 'Server error loading transaction summary stats' });
  }
};

module.exports = {
  getTransactions,
  addTransaction,
  deleteTransaction,
  getTransactionSummary
};
