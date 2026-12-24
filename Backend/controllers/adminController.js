import mongoose from "mongoose";
import User from "../models/user.js";
import Course from "../models/course.js";
import Enrolment from "../models/enrolment.js";

const HIDDEN_USER_FIELDS =
  "-password -resetOtp -resetOtpExpiry -resetOtpAttempts -resetVerified -resetToken -resetTokenExpiry -loginOtp -loginOtpExpiry -loginOtpAttempts -resetOtpBlockedUntil";

const parsePaging = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 12, 1), 50);
  return { page, limit };
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getSystemStats = async (req, res) => {
  try {
    const [
      totalUsers,
      learners,
      instructors,
      admins,
      totalCourses,
      publishedCourses,
      draftCourses,
      totalEnrolments,
      completedEnrolments,
      recentUsers,
      recentCourses,
      recentEnrolments,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "learner" }),
      User.countDocuments({ role: "instructor" }),
      User.countDocuments({ role: "admin" }),
      Course.countDocuments(),
      Course.countDocuments({ status: "published" }),
      Course.countDocuments({ status: "draft" }),
      Enrolment.countDocuments(),
      Enrolment.countDocuments({ "progress.status": "completed" }),
      User.find()
        .select("name email role createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Course.find()
        .select("name status instructor createdAt")
        .populate("instructor", "name")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Enrolment.find()
        .populate("learner", "name")
        .populate("course", "name")
        .sort({ enrolledAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          learners,
          instructors,
          admins,
        },
        courses: {
          total: totalCourses,
          published: publishedCourses,
          draft: draftCourses,
        },
        enrolments: {
          total: totalEnrolments,
          completed: completedEnrolments,
          inProgress: totalEnrolments - completedEnrolments,
        },
        recentActivity: {
          newUsers: recentUsers,
          newCourses: recentCourses,
          newEnrolments: recentEnrolments.map((enrolment) => ({
            _id: enrolment._id,
            learner: enrolment.learner ? enrolment.learner.name : null,
            course: enrolment.course ? enrolment.course.name : null,
            enrolledAt: enrolment.enrolledAt,
            status: enrolment.progress ? enrolment.progress.status : null,
          })),
        },
      },
    });
  } catch (error) {
    console.error("getSystemStats error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load system statistics at this time.",
    });
  }
};

export const getAllCourses = async (req, res) => {
  try {
    const { status = "", search = "" } = req.query;
    const { page, limit } = parsePaging(req.query);

    const filter = {};

    if (status) {
      if (!["draft", "published", "unpublished"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid course status.",
        });
      }
      filter.status = status;
    }

    if (search.trim()) {
      filter.name = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };
    }

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .select(
          "name description level image status instructor lessons resources assessments createdAt"
        )
        .populate("instructor", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Course.countDocuments(filter),
    ]);

    const enrolmentCounts = await Promise.all(
      courses.map((course) =>
        Enrolment.countDocuments({ course: course._id })
      )
    );

    const data = courses.map((course, index) => ({
      _id: course._id,
      name: course.name,
      description: course.description,
      level: course.level,
      image: course.image,
      status: course.status,
      instructor: course.instructor,
      createdAt: course.createdAt,
      lessonsCount: (course.lessons || []).length,
      resourcesCount: (course.resources || []).length,
      assessmentsCount: (course.assessments || []).length,
      enrolmentCount: enrolmentCounts[index],
    }));

    return res.status(200).json({
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("getAllCourses error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch courses at this time.",
    });
  }
};

export const getCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id.",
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

    const [enrolmentCount, completedCount] = await Promise.all([
      Enrolment.countDocuments({ course: courseId }),
      Enrolment.countDocuments({
        course: courseId,
        "progress.status": "completed",
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        ...course,
        enrolmentCount,
        completedCount,
      },
    });
  } catch (error) {
    console.error("getCourseDetails error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch the course at this time.",
    });
  }
};

export const unpublishCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course id.",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (course.status !== "published") {
      return res.status(400).json({
        success: false,
        message: "This course is already unpublished.",
      });
    }

    course.status = "unpublished";
    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course unpublished successfully.",
      data: {
        _id: course._id,
        name: course.name,
        status: course.status,
      },
    });
  } catch (error) {
    console.error("unpublishCourse error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to unpublish the course at this time.",
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { role = "", search = "" } = req.query;
    const { page, limit } = parsePaging(req.query);

    const filter = {};

    if (role) {
      if (!["learner", "instructor", "admin"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Role must be learner, instructor or admin.",
        });
      }

      filter.role = role;
    }

    if (search.trim()) {
      const pattern = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { name: pattern },
        { email: pattern },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(HIDDEN_USER_FIELDS)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    let data = users;

    if (role === "learner") {
      data = await Promise.all(
        users.map(async (user) => {
          const enrolments = await Enrolment.find({
            learner: user._id,
          })
            .populate("course", "name lessons")
            .sort({ updatedAt: -1 })
            .lean();

          const courses = enrolments.map((enrolment) => {
            const totalLessons = enrolment.course?.lessons?.length || 0;
            const completedLessons =
              enrolment.progress?.completedLessons?.length || 0;

            const pct = totalLessons
              ? Math.min(
                  100,
                  Math.round((completedLessons / totalLessons) * 100)
                )
              : 0;

            return {
              name: enrolment.course?.name || "Deleted course",
              pct,
              status: enrolment.progress?.status || "in-progress",
              enrolledAt: enrolment.enrolledAt,
              updatedAt: enrolment.updatedAt,
            };
          });

          const avgProgress = courses.length
            ? Math.round(
                courses.reduce((sum, course) => sum + course.pct, 0) /
                  courses.length
              )
            : 0;

          const lastActivity = enrolments.reduce(
            (latest, enrolment) => {
              const activityDate =
                enrolment.updatedAt || enrolment.enrolledAt;

              if (!activityDate) return latest;

              return !latest || new Date(activityDate) > new Date(latest)
                ? activityDate
                : latest;
            },
            null
          );

          return {
            ...user,
            courses,
            avgProgress,
            enrolledCourses: enrolments.length,
            completedCourses: enrolments.filter(
              (enrolment) =>
                enrolment.progress?.status === "completed"
            ).length,
            lastActivity,
          };
        })
      );
    }

    if (role === "instructor") {
      data = await Promise.all(
        users.map(async (user) => {
          const courses = await Course.find({
            instructor: user._id,
          })
            .select("name status lessons assessments")
            .lean();

          const courseDetails = await Promise.all(
            courses.map(async (course) => {
              const learnerCount = await Enrolment.countDocuments({
                course: course._id,
              });

              return {
                id: course._id,
                name: course.name,
                status: course.status,
                lessonsCount: course.lessons?.length || 0,
                testsCount: course.assessments?.length || 0,
                learners: learnerCount,
              };
            })
          );

          const learners = await Enrolment.distinct("learner", {
            course: { $in: courses.map((course) => course._id) },
          });

          return {
            ...user,
            courses: courseDetails,
            totalCourses: courses.length,
            totalLearners: learners.length,
            totalTests: courseDetails.reduce((sum, course) => sum + course.testsCount, 0),
          };
        })
      );
    }

    return res.status(200).json({
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("getAllUsers error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch users at this time.",
    });
  }
};
