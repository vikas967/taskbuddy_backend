// Yeh file "users" collection ka schema (dhancha) batati hai.
// Password save hone se pehle apne aap bcryptjs se hash ho jata hai.

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Naam likhna zaroori hai"],
      trim: true,
      maxlength: [50, "Naam 50 akshar se lamba nahi ho sakta"],
    },
    email: {
      type: String,
      required: [true, "Email likhna zaroori hai"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email sahi format me likhein"],
    },
    password: {
      type: String,
      required: [true, "Password likhna zaroori hai"],
      minlength: [6, "Password kam se kam 6 akshar ka hona chahiye"],
      select: false, // Normal query me password wapas nahi aayega
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true } // createdAt aur updatedAt apne aap ban jayenge
);

// Save karne se pehle password ko hash karo (sirf tab jab password badla ho)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Login ke time likha gaya password aur saved hash ko match karta hai
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
