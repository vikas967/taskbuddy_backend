// Yeh file "tasks" collection ka schema batati hai.
// Har task kisi ek user ka hota hai (user field me us user ki ID hoti hai).

const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task ka title likhna zaroori hai"],
      trim: true,
      maxlength: [100, "Title 100 akshar se lamba nahi ho sakta"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Description 1000 akshar se lambi nahi ho sakti"],
    },
    status: {
      type: String,
      enum: {
        values: ["todo", "in-progress", "done"],
        message: "Status sirf todo, in-progress ya done ho sakta hai",
      },
      default: "todo",
    },
    priority: {
      type: String,
      enum: {
        values: ["low", "medium", "high"],
        message: "Priority sirf low, medium ya high ho sakti hai",
      },
      default: "medium",
    },
    dueDate: {
      type: Date,
      default: null,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
