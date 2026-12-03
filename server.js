const express = require('express');
const cors = require('cors');

const authRoutes = require('./backend/routes/auth.routes');
const schoolRoutes = require('./backend/routes/school.routes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(__dirname));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', schoolRoutes);

app.get('/admin', (req, res) => {
    res.redirect('/pages/admin-login.html');
});
module.exports = app;
