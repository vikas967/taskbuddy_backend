// Yeh file tasks wale saare URLs batati hai. Sab URLs ke aage /api/tasks lagta hai.
// Har task route ke liye login zaroori hai.

const express = require("express");
const {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // Neeche ke saare routes ke liye login zaroori

router.get("/", getTasks);
router.get("/stats", getTaskStats); // Yeh "/:id" se pehle hona chahiye
router.get("/:id", getTaskById);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
