require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const helmet     = require("helmet");
const morgan     = require("morgan");
const rateLimit  = require("express-rate-limit");
const mongoose   = require("mongoose");

const authRoutes     = require("./routes/auth");
const electionRoutes = require("./routes/elections");
const voteRoutes     = require("./routes/votes");

const app  = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true }));
app.use(morgan("dev"));
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: "Too many requests." }));

// Routes
app.use("/api/auth",      authRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/votes",     voteRoutes);

// Health check
app.get("/api/health", (_, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

// 404
app.use((_, res) => res.status(404).json({ error: "Route not found" }));

// Error handler
app.use((err, _, res, __) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// DB + Start
const MONGO = process.env.MONGODB_URI || "mongodb://localhost:27017/blockchain_voting";
mongoose.connect(MONGO)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error("❌ MongoDB connection failed:", err.message);
    console.log("⚠️  Starting without DB (read-only blockchain data only)...");
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  });
