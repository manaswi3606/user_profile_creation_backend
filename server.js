const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");

dotenv.config();

const app = express();
app.disable("x-powered-by");

// Basic security headers for this API.
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

// Set FRONTEND_URL in the deployment environment.
// Multiple origins can be comma-separated.
const allowedOrigins = [
  ...(process.env.FRONTEND_URL || "https://user-profile-creation-frontend.vercel.app")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  "http://localhost:5175",
];

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header are commonly server-to-server or local tools.
      // CORS is not authentication; write routes still need access control.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/users", userRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const statusCode = err.statusCode || 400;
  res.status(statusCode).json({ error: "Request could not be processed" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

startServer();
