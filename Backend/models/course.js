import mongoose from 'mongoose';


const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    required: true,
  },
  videoUrl: {
    type: String,
    required: true,
  },
});

const resourceSchema = new mongoose.Schema({
  title: { type: String, trim: true, required: true },
  fileUrl: { type: String, required: true },
});

const assessmentSchema = new mongoose.Schema({
  title: { type: String, trim: true, required: true },
  fileUrl: { type: String },
  link: { type: String },
});

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      trim: true,
    },
    level: {
      type: String,
      required: [true, 'Course level is required'],
      enum: {
        values: ['Beginner', 'Intermediate', 'Advanced'],
        message: '{VALUE} is not a valid level',
      },
    },
    image: {
      type: String,
      default: '',
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Instructor is required'],
    },
    status: {
      type: String,
      required: [true, 'Course status is required'],
      enum: {
        values: ['draft', 'published', 'unpublished'],
        message: '{VALUE} is not a valid status',
      },
      default: 'draft',
    },
    lessons: {
      type: [lessonSchema],
      default: [],
    },
    resources: {
      type: [resourceSchema],
      default: [],
    },
    assessments: {
      type: [assessmentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Course = mongoose.model('Course', courseSchema);

export default Course;