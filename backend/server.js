const express = require("express");
const cors = require("cors");
const path = require('path');
const adminModel = require("./models/adminModel");
const studentModel = require("./models/studentModel");

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");

// Use auth and student routes
// Serve frontend static files from the frontend folder at project root
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use("/api", authRoutes);
app.use("/api", studentRoutes);

// Fallback for SPA routes: serve index.html for unknown GET paths
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

async function startServer() {
    await adminModel.init();
    await studentModel.init();

    const HOST = process.env.HOST || '0.0.0.0';
    app.listen(PORT, HOST, () => {
        console.log(`Server running on ${HOST}:${PORT}`);
    });
}

startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
});