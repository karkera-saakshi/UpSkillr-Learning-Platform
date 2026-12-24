import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";

import {
  browseCourses,
  enrolInCourse,
  getCourseContent,
  markLessonComplete,
  getDashboard,
  getLearningHistory,
  rateCourse,
  getCourseReviews,
  getSavedCourses,
  addSavedCourse,
  removeSavedCourse,
  getUserPreferences,
  updateUserPreferences,
} from "../controllers/userController.js";

const router = express.Router();

router.get("/", browseCourses);

router.get("/dashboard", protect, authorize("learner"), getDashboard);
router.get("/history", protect, authorize("learner"), getLearningHistory);
router.get("/saved", protect, authorize("learner"), getSavedCourses);

router.get("/preferences", protect, authorize("learner", "instructor", "admin"), getUserPreferences);
router.put("/preferences", protect, authorize("learner", "instructor", "admin"), updateUserPreferences);

router.post("/:courseId/save", protect, authorize("learner"), addSavedCourse);
router.delete("/:courseId/save", protect, authorize("learner"), removeSavedCourse);
router.post("/:courseId/enrol", protect, authorize("learner"), enrolInCourse);
router.get("/:courseId/learn", protect, authorize("learner"), getCourseContent);
router.post("/:courseId/lessons/:lessonId/complete", protect, authorize("learner"), markLessonComplete);
router.post("/:courseId/rate", protect, authorize("learner"), rateCourse);
router.get("/:courseId/reviews", protect, getCourseReviews);

console.log("Preferences: all roles allowed");

export default router;