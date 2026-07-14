const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const {
  createProject,
  getProjects,
  getProjectById,
  getProjectByShareId,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

// Public share route must come before the /:id route so "share" isn't parsed as an ID
router.get("/share/:shareId", getProjectByShareId);

router.route("/").get(getProjects).post(upload.array("images", 3), createProject);

router
  .route("/:id")
  .get(getProjectById)
  .put(upload.array("images", 3), updateProject)
  .delete(deleteProject);

module.exports = router;
