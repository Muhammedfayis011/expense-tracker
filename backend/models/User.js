const mongoose = require('mongoose');
const { dbState, jsonDb } = require('../config/db');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const MongoUser = mongoose.model('User', UserSchema);

const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const User = {
  async findOne({ email }) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      return user || null;
    } else {
      return await MongoUser.findOne({ email });
    }
  },

  async findById(id) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      const user = db.users.find(u => u._id === id);
      return user || null;
    } else {
      return await MongoUser.findById(id);
    }
  },

  async create({ name, email, password }) {
    if (dbState.useFallback) {
      const db = jsonDb.read();
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = {
        _id: generateId(),
        name,
        email,
        password: hashedPassword,
        createdAt: new Date().toISOString()
      };
      
      db.users.push(newUser);
      jsonDb.write(db);
      return newUser;
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      return await MongoUser.create({ name, email, password: hashedPassword });
    }
  },

  async comparePassword(candidatePassword, hashedPassword) {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  }
};

module.exports = User;
