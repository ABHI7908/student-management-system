// server.js
// -----------------------------------------------------------------------
// APP ENTRY POINT
// -----------------------------------------------------------------------
// Rule: server.js only creates the app, applies middleware, mounts
// routers under their base path, and starts listening. It never contains
// business logic or SQL - that discipline is what makes this codebase
// safe to hand to another developer or drop into a CI/CD pipeline.

require('dotenv').config();

const express = require('express');
const cors = require('cors');

const studentModel = require('./models/studentModel');
const adminModel = require('./models/adminModel');
const studentRoutes = require('./routes/studentRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// Initialize database tables (creates them if they don't exist yet)
studentModel.init();
adminModel.init();

// Mount routers under /api
app.use('/api', authRoutes);
app.use('/api', studentRoutes);

// Basic health check - useful for AWS load balancer / ECS health checks
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Student Management System backend running on port ${PORT}`);
});
