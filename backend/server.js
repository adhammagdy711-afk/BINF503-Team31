
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to CampusMarket API");
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

// Start server after connecting to MongoDB
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`CampusMarket server running on port ${PORT}`);
    });
});
