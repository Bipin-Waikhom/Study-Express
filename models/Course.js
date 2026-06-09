const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
      minlength: [3, "Course title must be at least 3 characters long"],
      maxlength: [120, "Course title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Course description is required"],
      trim: true,
      minlength: [10, "Course description must be at least 10 characters long"],
    },
    price: {
      type: Number,
      required: [true, "Course price is required"],
      min: [0, "Course price cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Course category is required"],
      trim: true,
      lowercase: true,
    },
    level: {
      type: String,
      required: [true, "Course level is required"],
      enum: ["beginner", "intermediate", "advanced"],
      lowercase: true,
    },
    duration: {
      type: String,
      trim: true,
      default: "Not specified",
    },
    thumbnail: {
      type: String,
      trim: true,
      default: "",
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Course creator is required"],
    },
  },
  {
    timestamps: true,
  },
);

const Course = mongoose.model("Course", courseSchema);

module.exports = Course;
