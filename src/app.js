import express from 'express';
import productRoutes from './routes/productRoutes.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Stockify Inventory Management API.',
    documentation: 'See README.md for available endpoints.'
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Stockify API is running.'
  });
});

app.use('/api/products', productRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`
  });
});

// Centralized error handler
app.use((error, req, res, next) => {
  console.error(error);

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: 'Validation failed.', errors: messages });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid data format.' });
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ success: false, message: 'Invalid JSON request body.' });
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error.'
  });
});

export default app;
