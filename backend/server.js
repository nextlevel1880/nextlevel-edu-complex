// Entry point for the Teaching Backend Server
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth.routes');
const schoolRoutes = require('./routes/school.routes');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve the HTML/CSS/JS frontend from the TEACHING folder
app.use(express.static(path.join(__dirname, '..')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', schoolRoutes);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Nextlevel Teaching Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
