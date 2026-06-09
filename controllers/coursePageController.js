const Course = require("../models/Course");
const {
  isValidObjectId,
  buildCourseData,
  validateCourseData,
  buildCourseListQuery,
  getCourseSort,
  canManageCourse,
} = require("../utils/courseUtils");

const getCoursesPage = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = 6;
    const skip = (page - 1) * limit;

    const query = buildCourseListQuery(req.query, { isPublished: true });
    const sort = getCourseSort(req.query.sort);

    const [courses, total] = await Promise.all([
      Course.find(query)
        .populate("createdBy", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Course.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.render("courses/index", {
      title: "Courses",
      courses,
      total,
      page,
      totalPages,
      query: req.query,
    });
  } catch (error) {
    next(error);
  }
};

const getMyCoursesPage = async (req, res, next) => {
  try {
    const courses = await Course.find({
      createdBy: req.user._id,
    }).sort({ createdAt: -1 });

    res.render("courses/my-courses", {
      title: "My Courses",
      courses,
    });
  } catch (error) {
    next(error);
  }
};

const getCreateCoursePage = (req, res) => {
  res.render("courses/new", {
    title: "Create Course",
    error: null,
    old: {},
  });
};

const createCoursePage = async (req, res, next) => {
  try {
    const validationErrors = validateCourseData(req.body);

    if (validationErrors.length > 0) {
      return res.status(400).render("courses/new", {
        title: "Create Course",
        error: validationErrors.join(" "),
        old: req.body,
      });
    }

    const courseData = buildCourseData(req.body);

    await Course.create({
      ...courseData,
      createdBy: req.user._id,
    });

    res.redirect("/my-courses");
  } catch (error) {
    next(error);
  }
};

const getSingleCoursePage = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    if (!isValidObjectId(courseId)) {
      const error = new Error("Invalid course ID.");
      error.statusCode = 400;
      return next(error);
    }

    const course = await Course.findById(courseId).populate(
      "createdBy",
      "name email",
    );

    if (!course) {
      const error = new Error("Course not found.");
      error.statusCode = 404;
      return next(error);
    }

    const canManage = canManageCourse(course, req.user);
    res.render("courses/show", {
      title: course.title,
      course,
      canManage,
    });
  } catch (error) {
    next(error);
  }
};

const getEditCoursePage = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    if (!isValidObjectId(courseId)) {
      const error = new Error("Invalid course ID.");
      error.statusCode = 400;
      return next(error);
    }

    const course = await Course.findById(courseId);

    if (!course) {
      const error = new Error("Course not found.");
      error.statusCode = 404;
      return next(error);
    }

    if (!canManageCourse(course, req.user)) {
      const error = new Error("You are not allowed to edit this course.");
      error.statusCode = 403;
      return next(error);
    }

    res.render("courses/edit", {
      title: "Edit Course",
      error: null,
      course,
      old: course,
    });
  } catch (error) {
    next(error);
  }
};

const updateCoursePage = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    if (!isValidObjectId(courseId)) {
      const error = new Error("Invalid course ID.");
      error.statusCode = 400;
      return next(error);
    }

    const course = await Course.findById(courseId);

    if (!course) {
      const error = new Error("Course not found.");
      error.statusCode = 404;
      return next(error);
    }

    if (!canManageCourse(course, req.user)) {
      const error = new Error("You are not allowed to update this course.");
      error.statusCode = 403;
      return next(error);
    }

    const validationErrors = validateCourseData(req.body);

    if (validationErrors.length > 0) {
      return res.status(400).render("courses/edit", {
        title: "Edit Course",
        error: validationErrors.join(" "),
        course,
        old: req.body,
      });
    }

    const courseData = buildCourseData(req.body);

    Object.assign(course, courseData);

    await course.save();

    res.redirect(`/courses/${course._id}`);
  } catch (error) {
    next(error);
  }
};

const deleteCoursePage = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    if (!isValidObjectId(courseId)) {
      const error = new Error("Invalid course ID.");
      error.statusCode = 400;
      return next(error);
    }

    const course = await Course.findById(courseId);

    if (!course) {
      const error = new Error("Course not found.");
      error.statusCode = 404;
      return next(error);
    }

    if (!canManageCourse(course, req.user)) {
      const error = new Error("You are not allowed to delete this course.");
      error.statusCode = 403;
      return next(error);
    }

    await Course.findByIdAndDelete(courseId);

    res.redirect("/my-courses");
  } catch (error) {
    next(error);
  }
};

const uploadCourseThumbnailPage = async (req, res, next) => {
  try {
    const courseId = req.params.id;

    if (!isValidObjectId(courseId)) {
      const error = new Error("Invalid course ID.");
      error.statusCode = 400;
      return next(error);
    }

    const course = await Course.findById(courseId);

    if (!course) {
      const error = new Error("Course not found.");
      error.statusCode = 404;
      return next(error);
    }

    if (!canManageCourse(course, req.user)) {
      const error = new Error("You are not allowed to upload this thumbnail.");
      error.statusCode = 403;
      return next(error);
    }

    if (!req.file) {
      return res.status(400).render("courses/edit", {
        title: "Edit Course",
        error: "Thumbnail image is required.",
        course,
        old: course,
      });
    }

    course.thumbnail = `/uploads/course-thumbnails/${req.file.filename}`;

    await course.save();

    res.redirect(`/courses/${course._id}/edit`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCoursesPage,
  getMyCoursesPage,
  getCreateCoursePage,
  createCoursePage,
  getSingleCoursePage,
  getEditCoursePage,
  updateCoursePage,
  uploadCourseThumbnailPage,
  deleteCoursePage,
};
