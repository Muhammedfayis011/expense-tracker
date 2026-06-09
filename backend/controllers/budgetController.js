const Budget = require('../models/Budget');

// @desc    Get all category budgets for logged in user
// @route   GET /api/budgets
// @access  Private
const getBudgets = async (req, res) => {
  const userId = req.user._id || req.user.id;

  try {
    const budgets = await Budget.find({ user: userId });
    res.status(200).json(budgets);
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({ message: 'Server error retrieving budgets' });
  }
};

// @desc    Set or update a budget for a category
// @route   POST /api/budgets
// @access  Private
const setBudget = async (req, res) => {
  const userId = req.user._id || req.user.id;
  const { category, monthlyLimit } = req.body;

  if (!category || monthlyLimit === undefined || monthlyLimit === null) {
    return res.status(400).json({ message: 'Please provide category and monthlyLimit' });
  }

  if (monthlyLimit < 0) {
    return res.status(400).json({ message: 'Monthly limit cannot be negative' });
  }

  try {
    const budget = await Budget.findOneAndUpdate(
      { user: userId, category: category.trim() },
      { monthlyLimit: Number(monthlyLimit) },
      { upsert: true, new: true }
    );

    res.status(200).json(budget);
  } catch (error) {
    console.error('Set budget error:', error);
    res.status(500).json({ message: 'Server error setting budget' });
  }
};

module.exports = {
  getBudgets,
  setBudget
};
