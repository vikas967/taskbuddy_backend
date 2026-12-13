// Yeh file admin wale URLs batati hai. Sab URLs ke aage /api/admin lagta hai.
// Login + admin role dono zaroori hain.

const express = require("express");
const { getUsers, updateUserRole, deleteUser } = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, adminOnly);

router.get("/users", getUsers);
router.put("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

module.exports = router;
