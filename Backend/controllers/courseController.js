import Course from '../models/course.js';
import mongoose from 'mongoose';
import { deleteCloudinaryAsset, deleteCloudinaryAssets } from '../utils/cloudinaryAssets.js';

export const createCourse = async (req, res) => {
  try {
    const {
      name,
      description,
      level,
      image,
      status,
    } = req.body;

    if (!name || !description || !level) {
      return res.status(400).json({
        success: false,
        message:
          "Name, description and level are required",
      });
    }

    const course = await Course.create({
      name,
      description,
      level,
      image,
      instructor: req.user.id,
      status
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      course,
    });

  } catch (error) {
    console.error("Create Course Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while creating course",
    });
  }
};


export const editCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to edit this course",
      });
    }

    const {
      name,
      description,
      level,
      image,
    } = req.body;

    if (name) course.name = name;
    if (description) course.description = description;
    if (level) course.level = level;
    if (image) course.image = image;

    await course.save();

    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      course,
    });

  } catch (error) {
    console.error("Edit Course Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while updating course",
    });
  }
};


export const publishCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to publish this course",
      });
    }

    if (!course.lessons || course.lessons.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot publish course without at least one lesson",
      });
    }

    course.status = "published";

    await course.save();

    res.status(200).json({
      success: true,
      message: "Course published successfully",
      course,
    });

  } catch (error) {
    console.error("Publish Course Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while publishing course",
    });
  }
};

export const addLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to modify this course",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Video file is required",
      });
    }

    const { title } = req.body;

    if (!title || !title.trim() || title === "") {
      return res.status(400).json({
        success: false,
        message: "Lesson title is required",
      });
    }

    const newLesson = {
      title,
      videoUrl: req.file.path,
    };

    course.lessons.push(newLesson);

    await course.save();

    res.status(201).json({
      success: true,
      message: "Lesson added successfully",
      course,
    });

  } catch (error) {
    console.error("Add Lesson Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while adding lesson",
    });
  }
};


export const addResource = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to modify this course",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required",
      });
    }

    const { title } = req.body;

    if (!title || !title.trim() || title === "") {
      return res.status(400).json({
        success: false,
        message: "Lesson title is required",
      });
    }

    const newResource = {
      _id: new mongoose.Types.ObjectId(),
      title,
       fileUrl: req.file.path,
    }

    course.resources.push(newResource);

    await course.save();

    res.status(201).json({
      success: true,
      message: "Resource added successfully",
      course,
    });

  } catch (error) {
    console.error("Add Resource Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while adding resource",
    });
  }
};

export const addAssessment = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to modify this course",
      });
    }

    const { title, link } = req.body;

    if (!title || !title.trim() || title === "") {
      return res.status(400).json({
        success: false,
        message: "Lesson title is required",
      });
    }


    if (!req.file && !link) {
      return res.status(400).json({
        success: false,
        message: "Provide either a file or a link for the assessment",
      });
    }


    const newAssessment = {
      _id: new mongoose.Types.ObjectId(),
      title,
      fileUrl: req.file ? req.file.path : undefined,
    link: link || undefined,
    }

    course.assessments.push(newAssessment);

    await course.save();

    res.status(201).json({
      success: true,
      message: "Assessment added successfully",
      course,
    });

  } catch (error) {
    console.error("Add Assessment Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while adding assessment",
    });
  }
};

export const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      instructor: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    console.error("Get My Courses Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching your courses",
    });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this course",
      });
    }

    const fileUrls = [
  ...course.lessons.map((lesson) => lesson.videoUrl),
  ...course.resources.map((resource) => resource.fileUrl),
  ...course.assessments.map((assessment) => assessment.fileUrl),
];

try {
  await deleteCloudinaryAssets(fileUrls);
} catch (err) {
  console.error("Cloudinary delete failed:", err.message);
  return res.status(502).json({
    success: false,
    message: "Could not delete all course files. The course was kept, please try again.",
  });
}

await Course.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });

  } catch (error) {
    console.error("Delete Course Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while deleting course",
    });
  }
};

export const deleteLesson = async (req, res) => {
  try {
    const { id, lessonId } = req.params;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to modify this course",
      });
    }

    const lesson = course.lessons.id(lessonId);

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found",
      });
    }

    try {
      await deleteCloudinaryAsset(lesson.videoUrl);
    } catch (err) {
      console.error("Cloudinary delete failed:", err.message);
      return res.status(502).json({
        success: false,
        message: "Could not delete the video from Cloudinary. Nothing was deleted, please try again.",
      });
    }

    lesson.deleteOne();

    await course.save();

    res.status(200).json({
      success: true,
      message: "Lesson deleted successfully",
    });

  } catch (error) {
    console.error("Delete Lesson Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while deleting lesson",
    });
  }
};

// Items uploaded before _id was added have none, so a plain index (0, 1, ...) is also accepted.
const findItemIndex = (list, itemId) => {
  if (/^[a-f\d]{24}$/i.test(itemId)) return list.findIndex((x) => String(x._id) === itemId);
  if (/^\d+$/.test(itemId)) {
    const i = Number(itemId);
    return i < list.length ? i : -1;
  }
  return -1;
};

const deleteCourseItem = (field, label) => async (req, res) => {
  try {
    const { id, itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid course id" });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }
    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "You are not authorized to modify this course" });
    }

    const index = findItemIndex(course[field], itemId);
    if (index === -1) {
      return res.status(404).json({ success: false, message: `${label} not found` });
    }

    try {
      await deleteCloudinaryAsset(course[field][index].fileUrl);
    } catch (err) {
      console.error("Cloudinary delete failed:", err.message);
      return res.status(502).json({
        success: false,
        message: "Could not delete the file from Cloudinary. Nothing was deleted, please try again.",
      });
    }

    course[field].splice(index, 1);
    course.markModified(field);
    await course.save();

    res.status(200).json({ success: true, message: `${label} deleted successfully` });
  } catch (error) {
    console.error(`Delete ${label} Error:`, error);
    res.status(500).json({ success: false, message: `Server error while deleting ${label.toLowerCase()}` });
  }
};

export const deleteResource = deleteCourseItem("resources", "Resource");
export const deleteAssessment = deleteCourseItem("assessments", "Assessment");