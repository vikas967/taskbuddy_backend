// Yeh file private routes ki security sambhalti hai.
// protect = login token check karta hai, adminOnly = sirf admin ko aage jane deta hai.

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Header me "Authorization: Bearer <token>" check karta hai
async function protect(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Pehle login karein", data: null });
  }

  const token = header.split(" ")[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Login session khatam ho gaya, dobara login karein",
      data: null,
    });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res.status(401).json({ success: false, message: "Yeh user ab maujood nahi hai", data: null });
  }

  req.user = user; // Aage ke controllers req.user use kar sakte hain
  next();
}

// Sirf admin role wale user ko aage jane deta hai (protect ke baad lagana hai)
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Yeh kaam sirf admin kar sakta hai", data: null });
  }
  next();
}

module.exports = { protect, adminOnly };
