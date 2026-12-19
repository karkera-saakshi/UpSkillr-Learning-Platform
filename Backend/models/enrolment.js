import mongoose from "mongoose";

const enrolmentSchema = new mongoose.Schema(
  {
    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    progress: {
      completedLessons: {
        type: [mongoose.Schema.Types.ObjectId],
        default: [],
      },
      status: {
        type: String,
        enum: ["in-progress", "completed"],
        default: "in-progress",
      },
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    ratedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

enrolmentSchema.index({ learner: 1, course: 1 }, { unique: true });

const Enrolment = mongoose.model("Enrolment", enrolmentSchema);

export default Enrolment;