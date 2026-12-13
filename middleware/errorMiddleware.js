// Yeh file galtiyon (errors) ko sambhalti hai taaki server crash na ho.
// Har error ka jawab ek saaf JSON me jata hai: { success: false, message, data: null }

// Jab koi aisa URL maanga jaye jo bana hi nahi hai
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Yeh API nahi mili: ${req.method} ${req.originalUrl}`,
    data: null,
  });
}

// Saari bachi hui galtiyan yahan aati hain
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = "Server me kuch gadbad ho gayi, thodi der baad try karein";

  if (err.type === "entity.parse.failed") {
    // Body me galat JSON bheja gaya
    statusCode = 400;
    message = "Bheja gaya data (JSON) sahi format me nahi hai";
  } else if (err.name === "CastError") {
    // Galat MongoDB ID, jaise /api/tasks/abc
    statusCode = 400;
    message = "Galat ID bheji gayi hai";
  } else if (err.name === "ValidationError") {
    // Schema ke rules toote, jaise title khali hai
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  } else if (err.code === 11000) {
    // Duplicate value, jaise same email dobara
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0];
    message = field === "email" ? "Is email se pehle hi account bana hua hai" : `${field} pehle se use ho raha hai`;
  } else if (statusCode < 500 && err.message) {
    message = err.message;
  }

  if (statusCode >= 500) {
    console.error("Server error:", err);
  }

  res.status(statusCode).json({ success: false, message, data: null });
}

module.exports = { notFound, errorHandler };
