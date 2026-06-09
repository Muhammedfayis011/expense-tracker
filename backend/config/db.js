const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const FALLBACK_FILE = path.join(__dirname, '../db_fallback.json');
let dbState = {
  useFallback: false,
  type: 'mongo', // 'mongo' or 'json'
};

// Initialize fallback JSON file if not exists
function initFallbackFile() {
  if (!fs.existsSync(FALLBACK_FILE)) {
    const initialState = {
      users: [],
      transactions: [],
      budgets: []
    };
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(initialState, null, 2), 'utf8');
  }
}

// Local JSON file DB helper
const jsonDb = {
  read() {
    initFallbackFile();
    try {
      const data = fs.readFileSync(FALLBACK_FILE, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      console.error('Error reading fallback JSON database, resetting:', err);
      const initialState = { users: [], transactions: [], budgets: [] };
      fs.writeFileSync(FALLBACK_FILE, JSON.stringify(initialState, null, 2), 'utf8');
      return initialState;
    }
  },
  write(data) {
    try {
      fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
      console.error('Error writing to fallback JSON database:', err);
    }
  }
};

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/expense_tracker';
  
  console.log('Attempting to connect to MongoDB at:', mongoURI);
  try {
    // Set a connection timeout so we don't hang indefinitely if Mongo is not running
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log('MongoDB Connected Successfully!');
    dbState.useFallback = false;
    dbState.type = 'mongo';
  } catch (err) {
    console.warn('\n================================================================');
    console.warn('WARNING: Failed to connect to MongoDB.');
    console.warn('Error details:', err.message);
    console.warn('Falling back to local JSON database storage:', FALLBACK_FILE);
    console.warn('================================================================\n');
    
    dbState.useFallback = true;
    dbState.type = 'json';
    initFallbackFile();
  }
};

module.exports = {
  connectDB,
  dbState,
  jsonDb
};
