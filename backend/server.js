const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB, dbState } = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Simple logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Import routes
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);

// Health check endpoint with DB state reporting
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: dbState.type,
    fallback: dbState.useFallback,
    timestamp: new Date().toISOString()
  });
});

// Serve static assets if in production (optional, we keep frontend separate for development)
app.get('/', (req, res) => {
  res.send('Expense Tracker API is running...');
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5000;

// Connect to Database and start server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n=================================================`);
    console.log(`Server running in development mode on port ${PORT}`);
    console.log(`Database engine in use: ${dbState.type.toUpperCase()}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(`=================================================\n`);
  });
};

startServer();
