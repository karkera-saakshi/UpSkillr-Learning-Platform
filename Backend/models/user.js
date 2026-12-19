
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["learner", "instructor", "admin"],
      default: "learner",
    },

    interests: {
      type: [String],
      default: [],
    },

    savedCourses: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Course",
        },
      ],
      default: [],
    },

    preferences: {
      theme: {
        type: String,
        enum: ["light", "dark"],
        default: "light",
      },
      learningGoal: {
        type: String,
        enum: ["30 minutes daily", "1 hour daily", "2 hours daily"],
        default: "1 hour daily",
      },
      emailNotifications: {
        type: Boolean,
        default: true,
      },
      preferredCategories: {
        type: [String],
        default: [],
      },
      language: {
        type: String,
        enum: ["English", "Hindi", "Marathi"],
        default: "English",
      },
    },

    careerGoal: {
      type: String,
      default: "",
    },

    resetOtp: {
      type: String,
      default: null,
    },

    resetOtpExpiry: {
      type: Date,
      default: null,
    },

    resetOtpAttempts: {
      type: Number,
      default: 0,
    },

    resetVerified: {
      type: Boolean,
      default: false,
    },

    resetToken: {
      type: String,
      default: null,
    },

    resetTokenExpiry: {
      type: Date,
      default: null,
    },

    loginOtp: {
      type: String,
      default: null,
    },

    loginOtpExpiry: {
      type: Date,
      default: null,
    },

    loginOtpAttempts: {
      type: Number,
      default: 0,
    },

    resetOtpBlockedUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
