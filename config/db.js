// Yeh file MongoDB database se connect karti hai.
// MONGO_URI ki value .env file se aati hai.

const mongoose = require("mongoose");

async function connectDB() {
  try {
    const connection = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connect ho gaya: ${connection.connection.host}`);
  } catch (error) {
    console.error("MongoDB se connect nahi ho paya:", error.message);
    console.error("Check karein ki MongoDB chal raha hai aur .env me MONGO_URI sahi hai.");
    process.exit(1); // Database ke bina server chalane ka fayda nahi, isliye band kar do
  }
}

module.exports = connectDB;
