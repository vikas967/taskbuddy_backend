// Yeh file admin ke kaam rakhti hai: saare users dekhna, role badalna aur user delete karna.
// Yeh routes sirf admin ke liye khulte hain (adminOnly middleware).

const mongoose = require("mongoose");
const User = require("../models/User");
const Task = require("../models/Task");

// GET /api/admin/users  -> saare users aur har user ke tasks ki ginti
async function getUsers(req, res) {
  const users = await User.find().sort({ createdAt: -1 });

  // Har user ke kitne tasks hain, ek hi query me gino
  const counts = await Task.aggregate([{ $group: { _id: "$user", count: { $sum: 1 } } }]);
  const countByUser = {};
  counts.forEach((item) => {
    countByUser[item._id.toString()] = item.count;
  });

  const list = users.map((user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    taskCount: countByUser[user._id.toString()] || 0,
  }));

  res.json({ success: true, message: "Users mil gaye", data: { users: list, count: list.length } });
}

// PUT /api/admin/users/:id/role  -> user ko admin ya normal user banana
async function updateUserRole(req, res) {
  const { id } = req.params;
  const { role } = req.body || {};

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Galat user ID bheji gayi hai", data: null });
  }
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ success: false, message: "Role sirf user ya admin ho sakta hai", data: null });
  }
  if (id === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: "Aap apna khud ka role nahi badal sakte", data: null });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User nahi mila", data: null });
  }

  user.role = role;
  await user.save();

  res.json({
    success: true,
    message: "Role badal gaya",
    data: { user: { _id: user._id, name: user.name, email: user.email, role: user.role } },
  });
}

// DELETE /api/admin/users/:id  -> user aur uske saare tasks hatana
async function deleteUser(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Galat user ID bheji gayi hai", data: null });
  }
  if (id === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: "Aap apna khud ka account yahan se delete nahi kar sakte", data: null });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User nahi mila", data: null });
  }

  await Task.deleteMany({ user: user._id });
  await user.deleteOne();

  res.json({ success: true, message: "User aur uske tasks delete ho gaye", data: { id: user._id } });
}

module.exports = { getUsers, updateUserRole, deleteUser };
