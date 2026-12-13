// Yeh file test karne ke liye database me sample data dalti hai (1 admin, 2 users aur kuch tasks).
// Dhyan dein: chalane par purane saare users aur tasks mit jayenge. Chalane ke liye: npm run seed

require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");
const Task = require("./models/Task");

// Aaj se kuch din aage/peeche ki date banata hai
function daysFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connect ho gaya, purana data hata rahe hain...");

    await Task.deleteMany({});
    await User.deleteMany({});

    // User.create se password apne aap hash hota hai
    const admin = await User.create({ name: "Admin", email: "admin@example.com", password: "admin123", role: "admin" });
    const rahul = await User.create({ name: "Rahul Sharma", email: "rahul@example.com", password: "user123" });
    const priya = await User.create({ name: "Priya Verma", email: "priya@example.com", password: "user123" });

    await Task.create([
      { title: "Project report likhna", description: "College project ki final report banani hai", status: "in-progress", priority: "high", dueDate: daysFromToday(2), user: rahul._id },
      { title: "Grocery lana", description: "Doodh, bread, sabzi", status: "todo", priority: "low", dueDate: daysFromToday(1), user: rahul._id },
      { title: "Bijli ka bill bharna", description: "Online payment karna hai", status: "todo", priority: "high", dueDate: daysFromToday(-1), user: rahul._id },
      { title: "Gym join karna", description: "Paas wale gym ki fees poochni hai", status: "done", priority: "medium", user: rahul._id },
      { title: "React seekhna", description: "Hooks aur React Router ka practice", status: "in-progress", priority: "medium", dueDate: daysFromToday(7), user: priya._id },
      { title: "Resume update karna", description: "Naye projects add karne hain", status: "todo", priority: "high", dueDate: daysFromToday(3), user: priya._id },
      { title: "Team meeting notes", description: "Monday meeting ke notes sabko bhejna", status: "done", priority: "low", user: admin._id },
    ]);

    console.log("Sample data dal gaya!");
    console.log("Admin login : admin@example.com / admin123");
    console.log("User login  : rahul@example.com / user123");
    console.log("User login  : priya@example.com / user123");
  } catch (error) {
    console.error("Seed me galti hui:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
