
import mongoose from "mongoose";
import Course from "../models/course.js";
import Enrolment from "../models/enrolment.js";
import User from "../models/user.js";
import jwt from "jsonwebtoken";

export const browseCourses = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 12 } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 50);

    const filter = { status: "published" };

    if (search.trim()) {
      filter.name = { $regex: search.trim(), $options: "i" };
    }

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .select("name description level image instructor createdAt")
        .populate("instructor", "name email")
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Course.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: courses,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    console.error("browseCourses error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch courses at this time.",
    });
  }
};

export const enrolInCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const learnerId = req.user && req.user.id;
    const role = req.user && req.user.role;

    if (!learnerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (role !== "learner") {
      return res.status(403).json({
        success: false,
        message: "Only learners can enrol in courses.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id.",
      });
    }

    const course = await Course.findById(courseId).lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (course.status !== "published") {
      return res.status(400).json({
        success: false,
        message: "This course is not currently available for enrolment.",
      });
    }

    const existingEnrolment = await Enrolment.findOne({
      learner: learnerId,
      course: courseId,
    });

    if (existingEnrolment) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course.",
        data: existingEnrolment,
      });
    }

    const enrolment = await Enrolment.create({
      learner: learnerId,
      course: courseId,
      enrolledAt: new Date(),
      progress: {
        completedLessons: [],
        status: "in-progress",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Enrolled successfully.",
      data: enrolment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course.",
      });
    }

    console.error("enrolInCourse error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to complete enrolment at this time.",
    });
  }
};

const buildProgress = (course, completedLessonIds) => {
  const lessonIds = (course.lessons || [])
    .filter((lesson) => lesson._id)
    .map((lesson) => String(lesson._id));

  const completedSet = new Set(
    (completedLessonIds || []).map((id) => String(id))
  );

  const completedIds = lessonIds.filter((id) => completedSet.has(id));
  const totalLessons = lessonIds.length;
  const completedCount = completedIds.length;

  const percentage =
    totalLessons === 0
      ? 0
      : Math.round((completedCount / totalLessons) * 100);

  const status =
    totalLessons > 0 && completedCount === totalLessons
      ? "completed"
      : "in-progress";

  return {
    totalLessons,
    completedCount,
    percentage,
    status,
    completedIds,
  };
};

export const getCourseContent = async (req, res) => {
  try {
    const { courseId } = req.params;
    const learnerId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id.",
      });
    }

    const enrolment = await Enrolment.findOne({
      learner: learnerId,
      course: courseId,
    }).lean();

    if (!enrolment) {
      return res.status(403).json({
        success: false,
        message: "You must enrol in this course to view its lessons.",
      });
    }

    const course = await Course.findById(courseId)
      .populate("instructor", "name email")
      .lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (course.status !== "published") {
      return res.status(403).json({
        success: false,
        message: "This course is currently unavailable.",
      });
    }

    const progress = buildProgress(
      course,
      enrolment.progress.completedLessons
    );

    const completedSet = new Set(progress.completedIds);

    const lessons = (course.lessons || []).map((lesson) => ({
      _id: lesson._id,
      title: lesson.title,
      videoUrl: lesson.videoUrl?.startsWith("http")
        ? `/api/stream/${courseId}/${lesson._id}?t=${jwt.sign(
            { lessonId: String(lesson._id) },
            process.env.JWT_SECRET + "stream",
            { expiresIn: "2h" }
          )}`
        : lesson.videoUrl,
      completed: completedSet.has(String(lesson._id)),
    }));

    return res.status(200).json({
      success: true,
      data: {
        course: {
          _id: course._id,
          name: course.name,
          description: course.description,
          level: course.level,
          image: course.image,
          instructor: course.instructor,
        },
        lessons,
        resources: course.resources || [],
        assessments: course.assessments || [],
        progress: {
          totalLessons: progress.totalLessons,
          completedLessons: progress.completedCount,
          percentage: progress.percentage,
          status: progress.status,
        },
      },
    });
  } catch (error) {
    console.error("getCourseContent error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load course content at this time.",
    });
  }
};

export const markLessonComplete = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const learnerId = req.user.id;

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id or lesson id.",
      });
    }

    const course = await Course.findById(courseId)
      .select("lessons")
      .lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const lessonExists = (course.lessons || []).some(
      (lesson) => lesson._id && String(lesson._id) === String(lessonId)
    );

    if (!lessonExists) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found in this course.",
      });
    }

    const enrolment = await Enrolment.findOne({
      learner: learnerId,
      course: courseId,
    });

    if (!enrolment) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course.",
      });
    }

    const alreadyDone = enrolment.progress.completedLessons.some(
      (id) => String(id) === String(lessonId)
    );

    if (!alreadyDone) {
      enrolment.progress.completedLessons.push(lessonId);
    }

    const progress = buildProgress(
      course,
      enrolment.progress.completedLessons
    );

    enrolment.progress.status = progress.status;

    await enrolment.save();

    return res.status(200).json({
      success: true,
      message: alreadyDone
        ? "Lesson was already marked as complete."
        : "Lesson marked as complete.",
      data: {
        courseId,
        lessonId,
        totalLessons: progress.totalLessons,
        completedLessons: progress.completedCount,
        percentage: progress.percentage,
        status: progress.status,
      },
    });
  } catch (error) {
    console.error("markLessonComplete error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update lesson progress at this time.",
    });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const learnerId = req.user.id;

    const enrolments = await Enrolment.find({
      learner: learnerId,
    })
      .populate({
        path: "course",
        select: "name description level image instructor lessons",
        populate: {
          path: "instructor",
          select: "name",
        },
      })
      .sort({ enrolledAt: -1 })
      .lean();

    const courses = enrolments
      .filter((enrolment) => enrolment.course)
      .map((enrolment) => {
        const course = enrolment.course;

        const progress = buildProgress(
          course,
          enrolment.progress.completedLessons
        );

        return {
          enrolmentId: enrolment._id,
          enrolledAt: enrolment.enrolledAt,
          course: {
            _id: course._id,
            name: course.name,
            description: course.description,
            level: course.level,
            image: course.image,
            instructor: course.instructor,
          },
          totalLessons: progress.totalLessons,
          completedLessons: progress.completedCount,
          percentage: progress.percentage,
          status: progress.status,
          rating: enrolment.rating ?? null,
          feedback: enrolment.feedback || "",
        };
      });

    const completedCourses = courses.filter(
      (course) => course.status === "completed"
    ).length;

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalCourses: courses.length,
          completedCourses,
          inProgressCourses: courses.length - completedCourses,
        },
        courses,
      },
    });
  } catch (error) {
    console.error("getDashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load your dashboard at this time.",
    });
  }
};

export const getLearningHistory = async (req, res) => {
  try {
    const learnerId = req.user.id;

    const enrolments = await Enrolment.find({
      learner: learnerId,
    })
      .populate({
        path: "course",
        select: "name description level image instructor lessons",
        populate: {
          path: "instructor",
          select: "name",
        },
      })
      .sort({ updatedAt: -1 })
      .lean();

    const history = enrolments
      .filter((enrolment) => enrolment.course)
      .map((enrolment) => {
        const course = enrolment.course;

        const progress = buildProgress(
          course,
          enrolment.progress.completedLessons
        );

        return {
          enrolmentId: enrolment._id,
          course: {
            _id: course._id,
            name: course.name,
            description: course.description,
            level: course.level,
            image: course.image,
            instructor: course.instructor,
          },
          enrolledAt: enrolment.enrolledAt,
          lastUpdated: enrolment.updatedAt,
          totalLessons: progress.totalLessons,
          completedLessons: progress.completedCount,
          percentage: progress.percentage,
          status: progress.status,
          rating: enrolment.rating ?? null,
          feedback: enrolment.feedback || "",
        };
      });

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("getLearningHistory error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load learning history.",
    });
  }
};

export const getSavedCourses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: "savedCourses",
        match: { status: "published" },
        select: "name description level image instructor",
        populate: {
          path: "instructor",
          select: "name",
        },
      })
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: user.savedCourses || [],
    });
  } catch (error) {
    console.error("getSavedCourses error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load saved courses.",
    });
  }
};

export const addSavedCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id.",
      });
    }

    const course = await Course.findOne({
      _id: courseId,
      status: "published",
    }).lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Published course not found.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { savedCourses: courseId } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course saved successfully.",
      data: user.savedCourses,
    });
  } catch (error) {
    console.error("addSavedCourse error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save course.",
    });
  }
};

export const removeSavedCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { savedCourses: courseId } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course removed from saved courses.",
      data: user.savedCourses,
    });
  } catch (error) {
    console.error("removeSavedCourse error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove saved course.",
    });
  }
};

export const getUserPreferences = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("preferences");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: user.preferences,
    });
  } catch (error) {
    console.error("getUserPreferences error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load user preferences.",
    });
  }
};

export const updateUserPreferences = async (req, res) => {
  try {
    const {
      theme,
      learningGoal,
      emailNotifications,
      preferredCategories,
      language,
    } = req.body || {};

    const allowedThemes = ["light", "dark"];
    const allowedGoals = [
      "30 minutes daily",
      "1 hour daily",
      "2 hours daily",
    ];
    const allowedLanguages = ["English", "Hindi", "Marathi"];

    if (theme !== undefined && !allowedThemes.includes(theme)) {
      return res.status(400).json({
        success: false,
        message: "Invalid theme selection.",
      });
    }

    if (
      learningGoal !== undefined &&
      !allowedGoals.includes(learningGoal)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid learning goal.",
      });
    }

    if (
      emailNotifications !== undefined &&
      typeof emailNotifications !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Email notifications must be true or false.",
      });
    }

    if (
      preferredCategories !== undefined &&
      (!Array.isArray(preferredCategories) ||
        !preferredCategories.every(
          (category) => typeof category === "string"
        ))
    ) {
      return res.status(400).json({
        success: false,
        message: "Preferred categories must be a list of text values.",
      });
    }

    if (
      language !== undefined &&
      !allowedLanguages.includes(language)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid language selection.",
      });
    }

    const updates = {};

    if (theme !== undefined) {
      updates["preferences.theme"] = theme;
    }

    if (learningGoal !== undefined) {
      updates["preferences.learningGoal"] = learningGoal;
    }

    if (emailNotifications !== undefined) {
      updates["preferences.emailNotifications"] = emailNotifications;
    }

    if (preferredCategories !== undefined) {
      updates["preferences.preferredCategories"] = [
        ...new Set(
          preferredCategories
            .map((category) => category.trim())
            .filter(Boolean)
        ),
      ];
    }

    if (language !== undefined) {
      updates["preferences.language"] = language;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid preferences were provided.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("preferences");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Preferences updated successfully.",
      data: user.preferences,
    });
  } catch (error) {
    console.error("updateUserPreferences error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update user preferences.",
    });
  }
};

const MAX_FEEDBACK_LENGTH = 1000;

export const rateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const learnerId = req.user.id;
    const { rating, feedback } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id.",
      });
    }

    const ratingValue =
      typeof rating === "string" && rating.trim() !== ""
        ? Number(rating)
        : rating;

    if (
      !Number.isInteger(ratingValue) ||
      ratingValue < 1 ||
      ratingValue > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number from 1 to 5.",
      });
    }

    let feedbackText = "";

    if (feedback !== undefined && feedback !== null) {
      if (typeof feedback !== "string") {
        return res.status(400).json({
          success: false,
          message: "Feedback must be text.",
        });
      }

      feedbackText = feedback.trim();

      if (feedbackText.length > MAX_FEEDBACK_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `Feedback must be ${MAX_FEEDBACK_LENGTH} characters or fewer.`,
        });
      }
    }

    const course = await Course.findById(courseId)
      .select("lessons")
      .lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const enrolment = await Enrolment.findOne({
      learner: learnerId,
      course: courseId,
    });

    if (!enrolment) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course.",
      });
    }

    const progress = buildProgress(
      course,
      enrolment.progress.completedLessons
    );

    if (progress.status !== "completed") {
      return res.status(403).json({
        success: false,
        message: "You can rate a course only after completing all of its lessons.",
      });
    }

    const alreadyRated =
      enrolment.rating !== null && enrolment.rating !== undefined;

    enrolment.rating = ratingValue;
    enrolment.feedback = feedbackText;
    enrolment.ratedAt = new Date();

    await enrolment.save();

    return res.status(200).json({
      success: true,
      message: alreadyRated
        ? "Your rating was updated."
        : "Thank you! Your rating was submitted.",
      data: {
        courseId,
        rating: enrolment.rating,
        feedback: enrolment.feedback,
        ratedAt: enrolment.ratedAt,
      },
    });
  } catch (error) {
    console.error("rateCourse error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save your rating at this time.",
    });
  }
};

export const getCourseReviews = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id.",
      });
    }

    const course = await Course.findById(courseId)
      .select("name")
      .lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const rated = await Enrolment.find({
      course: courseId,
      rating: { $ne: null },
    })
      .populate("learner", "name")
      .sort({ ratedAt: -1 })
      .lean();

    const totalRatings = rated.length;

    const averageRating =
      totalRatings === 0
        ? null
        : Math.round(
            (rated.reduce((sum, item) => sum + item.rating, 0) /
              totalRatings) *
              10
          ) / 10;

    const reviews = rated.slice(0, 50).map((item) => ({
      rating: item.rating,
      feedback: item.feedback || "",
      learner: item.learner ? item.learner.name : "Former learner",
      ratedAt: item.ratedAt,
    }));

    return res.status(200).json({
      success: true,
      data: {
        course: {
          _id: course._id,
          name: course.name,
        },
        averageRating,
        totalRatings,
        reviews,
      },
    });
  } catch (error) {
    console.error("getCourseReviews error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load reviews at this time.",
    });
  }
};
