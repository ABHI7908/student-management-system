const express = require("express");
const cors = require("cors");
const adminModel = require("./models/adminModel");
const studentModel = require("./models/studentModel");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");

// Use auth and student routes
app.use("/api", authRoutes);
app.use("/api", studentRoutes);

app.get("/", (req, res) => {
    res.send("Student Management Backend Running");
});

async function startServer() {
    await adminModel.init();
    await studentModel.init();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
});