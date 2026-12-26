import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import path from "path";
import { streamLesson } from "./controllers/streamController.js";

connectDB();

const app = express();
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use(cors());

app.use(express.json());

app.use("/api/profile",profileRoutes);

app.use("/api/courseAdmin", courseRoutes);

app.use("/api/courses", userRoutes);

app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "All-in-One Learning Platform API is running"
  });
});



app.use(
  "/api/auth",
  authRoutes
);

app.get("/api/stream/:courseId/:lessonId", streamLesson);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});