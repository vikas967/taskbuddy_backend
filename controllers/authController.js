// Yeh file signup, login, logout aur profile ka logic rakhti hai.
// Har function chhota hai aur ek hi kaam karta hai.

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Check karta hai ki value khali nahi hai aur text (string) hai
function isText(value) {
  return typeof value === "string" && value.trim() !== "";
}

// User ki ID se login token banata hai
function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// User ka sirf woh data jo frontend ko bhejna safe hai (password nahi)
function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/signup  -> naya account banata hai
async function signup(req, res) {
  const { name, email, password } = req.body || {};

  if (!isText(name) || !isText(email) || !isText(password)) {
    return res.status(400).json({ success: false, message: "Naam, email aur password teeno zaroori hain", data: null });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: "Password kam se kam 6 akshar ka hona chahiye", data: null });
  }

  const cleanEmail = email.trim().toLowerCase();
  const alreadyExists = await User.findOne({ email: cleanEmail });
  if (alreadyExists) {
    return res.status(400).json({ success: false, message: "Is email se pehle hi account bana hua hai", data: null });
  }

  // Role hamesha "user" hi rahega, koi signup karke admin nahi ban sakta
  const user = await User.create({ name: name.trim(), email: cleanEmail, password });

  res.status(201).json({
    success: true,
    message: "Account ban gaya",
    data: { user: publicUser(user), token: createToken(user._id) },
  });
}

// POST /api/auth/login  -> email aur password check karke token deta hai
async function login(req, res) {
  const { email, password } = req.body || {};

  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ success: false, message: "Email aur password dono likhein", data: null });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: "Email ya password galat hai", data: null });
  }

  res.json({
    success: true,
    message: "Login ho gaya",
    data: { user: publicUser(user), token: createToken(user._id) },
  });
}

// POST /api/auth/logout  -> token frontend se hatta hai, server sirf "ok" bolta hai
function logout(req, res) {
  res.json({ success: true, message: "Logout ho gaya", data: null });
}

// GET /api/auth/me  -> logged-in user ki jankari
function getMe(req, res) {
  res.json({ success: true, message: "User mil gaya", data: { user: publicUser(req.user) } });
}

// PUT /api/auth/profile  -> naam, email ya password badalna
async function updateProfile(req, res) {
  const { name, email, password } = req.body || {};
  const user = await User.findById(req.user._id);

  if (name !== undefined) {
    if (!isText(name)) {
      return res.status(400).json({ success: false, message: "Naam khali nahi ho sakta", data: null });
    }
    user.name = name.trim();
  }

  if (email !== undefined) {
    if (!isText(email)) {
      return res.status(400).json({ success: false, message: "Email khali nahi ho sakta", data: null });
    }
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail !== user.email) {
      const taken = await User.findOne({ email: cleanEmail });
      if (taken) {
        return res.status(400).json({ success: false, message: "Yeh email kisi aur ke account me hai", data: null });
      }
      user.email = cleanEmail;
    }
  }

  // Password sirf tab badlega jab naya password likha ho
  if (password !== undefined && password !== "") {
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ success: false, message: "Naya password kam se kam 6 akshar ka ho", data: null });
    }
    user.password = password;
  }

  await user.save();
  res.json({ success: true, message: "Profile update ho gayi", data: { user: publicUser(user) } });
}

module.exports = { signup, login, logout, getMe, updateProfile };
