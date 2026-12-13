// Yeh file login/signup/profile wale saare URLs batati hai.
// Sab URLs ke aage /api/auth lagta hai (server.js me set hai).

const express = require("express");
const { signup, login, logout, getMe, updateProfile } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);

module.exports = router;
