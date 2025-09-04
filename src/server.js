// src/server.js
import express from "express";
import { connectMongo } from "./db/mongo.js";
import "dotenv/config";
import googleAuthRoutes from "./routes/googleAuth.js";
import userRoutes from "./routes/UserRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Routes
app.use("/users", userRoutes);
app.use("/auth", googleAuthRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

// Connect to MongoDB, then start server with port error handling
connectMongo()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.log(`❌ Port ${PORT} in use, retrying...`);
        setTimeout(() => {
          process.exit(1); // nodemon will restart automatically
        }, 1000);
      } else {
        throw err;
      }
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err);
    process.exit(1);
  });
