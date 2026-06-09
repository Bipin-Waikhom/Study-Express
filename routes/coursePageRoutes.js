const express = require("express");

const {
  getCoursesPage,
  getMyCoursesPage,
  getCreateCoursePage,
  createCoursePage,
  getSingleCoursePage,
  getEditCoursePage,
  updateCoursePage,
  uploadCourseThumbnailPage,
  deleteCoursePage,
} = require("../controllers/coursePageController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const { uploadCourseThumbnail } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/courses", getCoursesPage);

router.get("/my-courses", protect, adminOnly, getMyCoursesPage);

router.get("/courses/new", protect, adminOnly, getCreateCoursePage);
router.post("/courses", protect, adminOnly, createCoursePage);

router.get("/courses/:id", getSingleCoursePage);

router.get("/courses/:id/edit", protect, adminOnly, getEditCoursePage);
router.post("/courses/:id/edit", protect, adminOnly, updateCoursePage);
router.post(
  "/courses/:id/thumbnail",
  protect,
  adminOnly,
  uploadCourseThumbnail.single("thumbnail"),
  uploadCourseThumbnailPage,
);

router.post("/courses/:id/delete", protect, adminOnly, deleteCoursePage);

module.exports = router;
