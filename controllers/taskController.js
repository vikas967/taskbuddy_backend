// Yeh file tasks ka saara logic rakhti hai: add, list, search/filter, ek task dekhna, edit, delete aur dashboard numbers.
// Normal user sirf apne tasks dekh sakta hai, admin sabke tasks dekh sakta hai.

const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/User");

const VALID_STATUS = ["todo", "in-progress", "done"];
const VALID_PRIORITY = ["low", "medium", "high"];

function isText(value) {
  return typeof value === "string" && value.trim() !== "";
}

// Admin ko saare tasks, normal user ko sirf apne tasks
function ownerFilter(user) {
  return user.role === "admin" ? {} : { user: user._id };
}

// Kya yeh user is task ko dekh/badal sakta hai?
function canAccess(task, user) {
  if (user.role === "admin") return true;
  const ownerId = task.user && task.user._id ? task.user._id : task.user;
  return ownerId.toString() === user._id.toString();
}

// Search ke text me special characters ko safe banata hai
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Form se aaya data check karta hai. Galti ho to { error } deta hai, warna { data }
function readTaskInput(body, isNew) {
  const data = {};

  if (isNew || body.title !== undefined) {
    if (!isText(body.title)) return { error: "Task ka title likhna zaroori hai" };
    data.title = body.title.trim();
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") return { error: "Description text me honi chahiye" };
    data.description = body.description.trim();
  }

  if (body.status !== undefined) {
    if (!VALID_STATUS.includes(body.status)) return { error: "Status sirf todo, in-progress ya done ho sakta hai" };
    data.status = body.status;
  }

  if (body.priority !== undefined) {
    if (!VALID_PRIORITY.includes(body.priority)) return { error: "Priority sirf low, medium ya high ho sakti hai" };
    data.priority = body.priority;
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === "") {
      data.dueDate = null;
    } else {
      const date = new Date(body.dueDate);
      if (Number.isNaN(date.getTime())) return { error: "Due date sahi nahi hai" };
      data.dueDate = date;
    }
  }

  return { data };
}

// ID check + task dhoondna + permission check. Galti par response bhej deta hai aur null lautata hai
async function findTaskForUser(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ success: false, message: "Galat task ID bheji gayi hai", data: null });
    return null;
  }

  const task = await Task.findById(id).populate("user", "name email");
  if (!task) {
    res.status(404).json({ success: false, message: "Task nahi mila", data: null });
    return null;
  }

  if (!canAccess(task, req.user)) {
    res.status(403).json({ success: false, message: "Aap is task ko nahi dekh sakte", data: null });
    return null;
  }

  return task;
}

// GET /api/tasks?search=&status=&priority=  -> tasks ki list
async function getTasks(req, res) {
  const filter = ownerFilter(req.user);
  const { search, status, priority } = req.query;

  if (isText(search)) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }
  if (VALID_STATUS.includes(status)) filter.status = status;
  if (VALID_PRIORITY.includes(priority)) filter.priority = priority;

  const tasks = await Task.find(filter).sort({ createdAt: -1 }).populate("user", "name email");

  res.json({ success: true, message: "Tasks mil gaye", data: { tasks, count: tasks.length } });
}

// GET /api/tasks/stats  -> dashboard ke numbers aur haal ke 5 tasks
async function getTaskStats(req, res) {
  const filter = ownerFilter(req.user);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [total, todo, inProgress, done, overdue, recentTasks] = await Promise.all([
    Task.countDocuments(filter),
    Task.countDocuments({ ...filter, status: "todo" }),
    Task.countDocuments({ ...filter, status: "in-progress" }),
    Task.countDocuments({ ...filter, status: "done" }),
    Task.countDocuments({ ...filter, status: { $ne: "done" }, dueDate: { $ne: null, $lt: startOfToday } }),
    Task.find(filter).sort({ createdAt: -1 }).limit(5).populate("user", "name email"),
  ]);

  const stats = { total, todo, inProgress, done, overdue };

  // Admin ko total users bhi dikhte hain
  if (req.user.role === "admin") {
    stats.totalUsers = await User.countDocuments();
  }

  res.json({ success: true, message: "Dashboard data mil gaya", data: { stats, recentTasks } });
}

// GET /api/tasks/:id  -> ek task ki puri jankari
async function getTaskById(req, res) {
  const task = await findTaskForUser(req, res);
  if (!task) return;
  res.json({ success: true, message: "Task mil gaya", data: { task } });
}

// POST /api/tasks  -> naya task banana
async function createTask(req, res) {
  const { data, error } = readTaskInput(req.body || {}, true);
  if (error) {
    return res.status(400).json({ success: false, message: error, data: null });
  }

  const task = await Task.create({ ...data, user: req.user._id });
  await task.populate("user", "name email");

  res.status(201).json({ success: true, message: "Task ban gaya", data: { task } });
}

// PUT /api/tasks/:id  -> task badalna
async function updateTask(req, res) {
  const task = await findTaskForUser(req, res);
  if (!task) return;

  const { data, error } = readTaskInput(req.body || {}, false);
  if (error) {
    return res.status(400).json({ success: false, message: error, data: null });
  }

  Object.assign(task, data);
  await task.save();

  res.json({ success: true, message: "Task update ho gaya", data: { task } });
}

// DELETE /api/tasks/:id  -> task hatana
async function deleteTask(req, res) {
  const task = await findTaskForUser(req, res);
  if (!task) return;

  await task.deleteOne();
  res.json({ success: true, message: "Task delete ho gaya", data: { id: task._id } });
}

module.exports = { getTasks, getTaskStats, getTaskById, createTask, updateTask, deleteTask };
