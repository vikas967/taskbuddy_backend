// Yeh backend ki main file hai. Yeh settings padhti hai, database se judti hai aur server start karti hai.
// Chalane ke liye: npm run dev (ya npm start)

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// Zaroori settings check karo
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("MONGO_URI aur JWT_SECRET .env file me hone chahiye. .env.example dekhein.");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Frontend (CLIENT_URL) ko backend se baat karne ki ijazat
const allowedOrigins = (process.env.CLIENT_URL || "https://taskbuddy-frontend-6gtb.onrender.com").split(",").map((url) => url.trim());
app.use(cors({ origin: allowedOrigins }));

// Body me aaya JSON padhne ke liye
app.use(express.json({ limit: "1mb" }));

// Check karne ke liye ki server chal raha hai
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Server chal raha hai", data: null });
});

// Saare API routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/admin", adminRoutes);

// Galat URL aur baaki errors (yeh hamesha sabse last me)
app.use(notFound);
app.use(errorHandler);

// Pehle database, phir server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server chal raha hai: http://localhost:${PORT}`);
  });
});
