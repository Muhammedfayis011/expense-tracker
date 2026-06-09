const mongoose = require('mongoose');
const { dbState, jsonDb } = require('../config/db');

const BudgetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true },
  monthlyLimit: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

const MongoBudget = mongoose.model('Budget', BudgetSchema);

const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const Budget = {
  async find(query) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      let results = db.budgets;
      if (query.user) {
        results = results.filter(b => b.user === query.user);
      }
      return results;
    } else {
      return await MongoBudget.find(query);
    }
  },

  async findOneAndUpdate({ user, category }, { monthlyLimit }, options = {}) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      let budget = db.budgets.find(b => b.user === user && b.category.toLowerCase() === category.toLowerCase());
      
      if (budget) {
        budget.monthlyLimit = Number(monthlyLimit);
      } else if (options.upsert) {
        budget = {
          _id: generateId(),
          user,
          category,
          monthlyLimit: Number(monthlyLimit),
          createdAt: new Date().toISOString()
        };
        db.budgets.push(budget);
      } else {
        return null;
      }
      
      jsonDb.write(db);
      return budget;
    } else {
      return await MongoBudget.findOneAndUpdate(
        { user, category },
        { monthlyLimit },
        { upsert: true, new: true }
      );
    }
  }
};

module.exports = Budget;
