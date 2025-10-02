const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const weatherRoutes = require('./routes/weather');

const app = express();
const PORT = process.env.SERVER_PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/weather', weatherRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Serve static files from the React app build directory in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../build')));

  // Catch all handler: send back React's index.html file for any non-API requests
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../build/index.html'));
  });
} else {
  // Development mode - don't serve static files, let React dev server handle it
  app.get('/{*any}', (req, res) => {
    res.json({ 
      message: 'Delta Dental API Server is running in development mode',
      note: 'Frontend should be served by React dev server at http://localhost:3000',
      api: `API available at http://localhost:${PORT}/api`,
      instructions: 'Run "npm run dev" to start both backend and frontend servers',
      reason: 'It looks like you are not using valid coordinates. Please provide valid latitude and longitude values.'
    });
  });

  // For any non-API routes in development, redirect to React dev server
  app.get('/{*any}', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.redirect('http://localhost:3000' + req.path);
    }
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler for API routes
app.use('/api/{*any}', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  if (process.env.NODE_ENV === 'production') {
    console.log(`🌐 Serving React app from build directory`);
    console.log(`🔗 Application: http://localhost:${PORT}`);
  } else {
    console.log(`🔧 Development mode - API server only`);
    console.log(`🌐 API available at: http://localhost:${PORT}/api`);
    console.log(`💻 React dev server should run at: http://localhost:3000`);
    console.log(`🚀 Use "npm run dev" to start both servers`);
  }
});

module.exports = app;