const express = require('express');
const app = express();

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
  });
});

// Home route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Node.js Demo App!',
    description: 'This app is deployed via GitHub Actions CI/CD pipeline to Docker Hub.',
    endpoints: {
      home: 'GET /',
      health: 'GET /health',
      greet: 'GET /greet/:name',
      calculate: 'POST /calculate',
    },
  });
});

// Greet endpoint
app.get('/greet/:name', (req, res) => {
  const { name } = req.params;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Name parameter is required' });
  }
  res.status(200).json({
    message: `Hello, ${name}! 👋`,
    timestamp: new Date().toISOString(),
  });
});

// Simple calculator endpoint
app.post('/calculate', (req, res) => {
  const { a, b, operation } = req.body;

  if (typeof a !== 'number' || typeof b !== 'number') {
    return res.status(400).json({ error: 'Both a and b must be numbers' });
  }

  const allowedOps = ['add', 'subtract', 'multiply', 'divide'];
  if (!allowedOps.includes(operation)) {
    return res.status(400).json({ error: `Operation must be one of: ${allowedOps.join(', ')}` });
  }

  let result;
  switch (operation) {
    case 'add':      result = a + b; break;
    case 'subtract': result = a - b; break;
    case 'multiply': result = a * b; break;
    case 'divide':
      if (b === 0) return res.status(400).json({ error: 'Division by zero is not allowed' });
      result = a / b;
      break;
  }

  res.status(200).json({ a, b, operation, result });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

module.exports = app;
