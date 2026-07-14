const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    internName: {
      type: String,
      required: [true, "Intern name is required"],
      trim: true,
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    role: {
      type: String,
      trim: true,
      maxlength: [80, "Role cannot exceed 80 characters"],
      default: "",
    },
    description: {
      type: String,
      required: [true, "Project description is required"],
      maxlength: [4000, "Description cannot exceed 4000 characters"],
    },
    tags: {
      type: [String],
      default: [],
      set: (tags) =>
        (tags || [])
          .map((t) => t.trim().toLowerCase())
          .filter((t) => t.length > 0)
          .slice(0, 15),
    },
    images: {
      type: [imageSchema],
      default: [],
    },
    githubLink: { type: String, trim: true, default: "" },
    liveLink: { type: String, trim: true, default: "" },
    shareId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Text index to support simple keyword search across key fields
projectSchema.index({ title: "text", description: "text", tags: "text" });

module.exports = mongoose.model("Project", projectSchema);
