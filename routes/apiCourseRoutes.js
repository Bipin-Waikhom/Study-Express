const express = require("express");

const {
  getApiCourses,
  getApiCourseStats,
  getMyApiCourses,
  getApiCourse,
  createApiCourse,
  updateApiCourse,
  publishApiCourse,
  uploadApiCourseThumbnail,
  deleteApiCourse,
} = require("../controllers/apiCourseController");

const { apiProtect, apiLoadUser } = require("../middleware/apiAuthMiddleware");
const { apiAdminOnly } = require("../middleware/roleMiddleware");
const { uploadCourseThumbnail } = require("../middleware/uploadMiddleware");
const {
  validateApiCourseCreate,
  validateApiCourseUpdate,
} = require("../middleware/apiValidationMiddleware");

const router = express.Router();

router.get("/", getApiCourses);
router.get("/stats", apiProtect, apiAdminOnly, getApiCourseStats);
router.get("/my", apiProtect, getMyApiCourses);
router.get("/:id", apiLoadUser, getApiCourse);

router.post("/", apiProtect, validateApiCourseCreate, createApiCourse);
router.patch("/:id", apiProtect, validateApiCourseUpdate, updateApiCourse);
router.patch("/:id/publish", apiProtect, publishApiCourse);
router.post(
  "/:id/thumbnail",
  apiProtect,
  uploadCourseThumbnail.single("thumbnail"),
  uploadApiCourseThumbnail,
);
router.delete("/:id", apiProtect, deleteApiCourse);

module.exports = router;
