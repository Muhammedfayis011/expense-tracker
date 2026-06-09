const mongoose = require('mongoose');
const { dbState, jsonDb } = require('../config/db');

const TransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

const MongoTransaction = mongoose.model('Transaction', TransactionSchema);

const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const Transaction = {
  async find(query) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      let results = db.transactions;
      
      // Basic filter matching
      if (query.user) {
        results = results.filter(t => t.user === query.user);
      }
      
      // Sort by date descending
      return results.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else {
      return await MongoTransaction.find(query).sort({ date: -1 });
    }
  },

  async create(data) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      const newTx = {
        _id: generateId(),
        user: data.user,
        amount: Number(data.amount),
        type: data.type,
        category: data.category,
        description: data.description || '',
        date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      db.transactions.push(newTx);
      jsonDb.write(db);
      return newTx;
    } else {
      return await MongoTransaction.create(data);
    }
  },

  async findById(id) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      return db.transactions.find(t => t._id === id) || null;
    } else {
      return await MongoTransaction.findById(id);
    }
  },

  async findByIdAndDelete(id) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      const initialLength = db.transactions.length;
      db.transactions = db.transactions.filter(t => t._id !== id);
      if (db.transactions.length !== initialLength) {
        jsonDb.write(db);
        return true;
      }
      return null;
    } else {
      return await MongoTransaction.findByIdAndDelete(id);
    }
  }
};

module.exports = Transaction;
