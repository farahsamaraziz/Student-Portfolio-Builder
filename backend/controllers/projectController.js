const fs = require("fs");
const path = require("path");
const { nanoid } = require("nanoid");
const Project = require("../models/Project");

const SERVER_URL = process.env.SERVER_URL || "http://localhost:5000";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// Build absolute URLs for uploaded image filenames
const toImageObjects = (files = []) =>
  files.map((file) => ({
    filename: file.filename,
    url: `${SERVER_URL}/uploads/${file.filename}`,
  }));

// Remove image files from disk (used on delete / update-replace)
const removeImageFiles = (images = []) => {
  images.forEach((img) => {
    const filePath = path.join(__dirname, "..", "uploads", img.filename);
    fs.unlink(filePath, (err) => {
      if (err && err.code !== "ENOENT") {
        console.error(`Failed to remove file ${filePath}:`, err.message);
      }
    });
  });
};

// @desc    Create a new project
// @route   POST /api/projects
exports.createProject = async (req, res) => {
  try {
    const { title, internName, role, description, tags, githubLink, liveLink } = req.body;

    if (!title || !internName || !description) {
      return res.status(400).json({
        success: false,
        message: "Title, intern name, and description are required",
      });
    }

    const parsedTags = Array.isArray(tags)
      ? tags
      : typeof tags === "string" && tags.length
      ? tags.split(",")
      : [];

    const project = await Project.create({
      title,
      internName,
      role,
      description,
      tags: parsedTags,
      githubLink,
      liveLink,
      images: toImageObjects(req.files),
      shareId: nanoid(10),
    });

    return res.status(201).json({ success: true, data: project });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all projects (supports ?search=&tag=)
// @route   GET /api/projects
exports.getProjects = async (req, res) => {
  try {
    const { search, tag } = req.query;
    const query = { isPublished: true };

    if (search) {
      query.$text = { $search: search };
    }
    if (tag) {
      query.tags = tag.toLowerCase();
    }

    const projects = await Project.find(query).sort({ createdAt: -1 });
    return res.json({
      success: true,
      count: projects.length,
      data: projects.map((p) => ({ ...p.toObject(), shareUrl: `${CLIENT_URL}/share/${p.shareId}` })),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single project by its Mongo ID (for editing)
// @route   GET /api/projects/:id
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    return res.json({
      success: true,
      data: { ...project.toObject(), shareUrl: `${CLIENT_URL}/share/${project.shareId}` },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Project not found" });
  }
};

// @desc    Get a single project by its public shareId (for public viewing)
// @route   GET /api/projects/share/:shareId
exports.getProjectByShareId = async (req, res) => {
  try {
    const project = await Project.findOne({
      shareId: req.params.shareId,
      isPublished: true,
    });
    if (!project) {
      return res.status(404).json({ success: false, message: "This project link is invalid or unpublished" });
    }
    return res.json({ success: true, data: project });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update an existing project. New images are appended; removedImages (JSON array of filenames) are deleted.
// @route   PUT /api/projects/:id
exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const { title, internName, role, description, tags, githubLink, liveLink, removedImages, isPublished } = req.body;

    if (title !== undefined) project.title = title;
    if (internName !== undefined) project.internName = internName;
    if (role !== undefined) project.role = role;
    if (description !== undefined) project.description = description;
    if (githubLink !== undefined) project.githubLink = githubLink;
    if (liveLink !== undefined) project.liveLink = liveLink;
    if (isPublished !== undefined) project.isPublished = isPublished === "true" || isPublished === true;

    if (tags !== undefined) {
      project.tags = Array.isArray(tags) ? tags : typeof tags === "string" && tags.length ? tags.split(",") : [];
    }

    // Remove any images the user deleted in the editor
    if (removedImages) {
      const toRemove = typeof removedImages === "string" ? JSON.parse(removedImages) : removedImages;
      const removedSet = new Set(toRemove);
      const imagesToDelete = project.images.filter((img) => removedSet.has(img.filename));
      removeImageFiles(imagesToDelete);
      project.images = project.images.filter((img) => !removedSet.has(img.filename));
    }

    // Append any newly uploaded images
    if (req.files && req.files.length) {
      project.images = [...project.images, ...toImageObjects(req.files)];
    }

    await project.save();
    return res.json({ success: true, data: project });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a project and its image files
// @route   DELETE /api/projects/:id
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    removeImageFiles(project.images);
    await project.deleteOne();
    return res.json({ success: true, message: "Project deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
