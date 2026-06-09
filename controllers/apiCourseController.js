const Course = require("../models/Course");
const asyncHandler = require("../utils/asyncHandler");
const { getCourseAnalyticsData } = require("../services/courseAnalyticsService");
const { sendSuccess, sendError } = require("../utils/apiResponse");
const {
  isValidObjectId,
  buildCourseData,
  buildCourseListQuery,
  getCourseSort,
  canManageCourse,
  parseBoolean,
  formatCourse,
} = require("../utils/courseUtils");
const {
  getPagination,
  getFields,
  buildRangeFilter,
  buildPaginationMeta,
} = require("../utils/apiFeatures");

const getApiCourses = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const rangeFilter = buildRangeFilter(req.query, ["price"]);
  const query = {
    ...buildCourseListQuery(req.query, { isPublished: true }),
    ...rangeFilter,
  };
  const sort = getCourseSort(req.query.sort);
  const fields = getFields(req.query);

  const [courses, total] = await Promise.all([
    Course.find(query)
      .populate("createdBy", "name email")
      .select(fields)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Course.countDocuments(query),
  ]);

  return sendSuccess(
    res,
    200,
    "Courses fetched successfully.",
    {
      courses: courses.map(formatCourse),
    },
    buildPaginationMeta(page, limit, total),
  );
});

const getApiCourseStats = asyncHandler(async (req, res) => {
  const analytics = await getCourseAnalyticsData();

  return sendSuccess(res, 200, "Course analytics fetched successfully.", {
    analytics,
  });
});

const getMyApiCourses = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const rangeFilter = buildRangeFilter(req.query, ["price"]);
  const query = {
    ...buildCourseListQuery(req.query, {
      createdBy: req.user._id,
    }),
    ...rangeFilter,
  };
  const sort = getCourseSort(req.query.sort);
  const fields = getFields(req.query);

  const [courses, total] = await Promise.all([
    Course.find(query)
      .populate("createdBy", "name email")
      .select(fields)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Course.countDocuments(query),
  ]);

  return sendSuccess(
    res,
    200,
    "Your courses fetched successfully.",
    {
      courses: courses.map(formatCourse),
    },
    buildPaginationMeta(page, limit, total),
  );
});

const getApiCourse = asyncHandler(async (req, res) => {
  const courseId = req.params.id;

  if (!isValidObjectId(courseId)) {
    return sendError(res, 400, "Invalid course ID.");
  }

  const course = await Course.findById(courseId).populate(
    "createdBy",
    "name email",
  );

  if (!course) {
    return sendError(res, 404, "Course not found.");
  }

  if (!course.isPublished && !canManageCourse(course, req.user)) {
    return sendError(res, 403, "This course is not published.");
  }

  return sendSuccess(res, 200, "Course fetched successfully.", {
    course: formatCourse(course),
  });
});

const createApiCourse = asyncHandler(async (req, res) => {
  const courseData = buildCourseData(req.body);

  const course = await Course.create({
    ...courseData,
    createdBy: req.user._id,
  });

  await course.populate("createdBy", "name email");

  return sendSuccess(res, 201, "Course created successfully.", {
    course: formatCourse(course),
  });
});

const updateApiCourse = asyncHandler(async (req, res) => {
  const courseId = req.params.id;

  if (!isValidObjectId(courseId)) {
    return sendError(res, 400, "Invalid course ID.");
  }

  const course = await Course.findById(courseId);

  if (!course) {
    return sendError(res, 404, "Course not found.");
  }

  if (!canManageCourse(course, req.user)) {
    return sendError(res, 403, "You are not allowed to update this course.");
  }

  Object.assign(course, buildCourseData(req.body, { partial: true }));

  await course.save();
  await course.populate("createdBy", "name email");

  return sendSuccess(res, 200, "Course updated successfully.", {
    course: formatCourse(course),
  });
});

const publishApiCourse = asyncHandler(async (req, res) => {
  const courseId = req.params.id;

  if (!isValidObjectId(courseId)) {
    return sendError(res, 400, "Invalid course ID.");
  }

  const course = await Course.findById(courseId);

  if (!course) {
    return sendError(res, 404, "Course not found.");
  }

  if (!canManageCourse(course, req.user)) {
    return sendError(
      res,
      403,
      "You are not allowed to change this course status.",
    );
  }

  course.isPublished = parseBoolean(req.body.isPublished);
  await course.save();
  await course.populate("createdBy", "name email");

  return sendSuccess(res, 200, "Course status updated successfully.", {
    course: formatCourse(course),
  });
});

const uploadApiCourseThumbnail = asyncHandler(async (req, res) => {
  const courseId = req.params.id;

  if (!isValidObjectId(courseId)) {
    return sendError(res, 400, "Invalid course ID.");
  }

  if (!req.file) {
    return sendError(res, 400, "Thumbnail image is required.");
  }

  const course = await Course.findById(courseId);

  if (!course) {
    return sendError(res, 404, "Course not found.");
  }

  if (!canManageCourse(course, req.user)) {
    return sendError(
      res,
      403,
      "You are not allowed to upload this course thumbnail.",
    );
  }

  course.thumbnail = `/uploads/course-thumbnails/${req.file.filename}`;

  await course.save();
  await course.populate("createdBy", "name email");

  return sendSuccess(res, 200, "Course thumbnail uploaded successfully.", {
    course: formatCourse(course),
  });
});

const deleteApiCourse = asyncHandler(async (req, res) => {
  const courseId = req.params.id;

  if (!isValidObjectId(courseId)) {
    return sendError(res, 400, "Invalid course ID.");
  }

  const course = await Course.findById(courseId);

  if (!course) {
    return sendError(res, 404, "Course not found.");
  }

  if (!canManageCourse(course, req.user)) {
    return sendError(res, 403, "You are not allowed to delete this course.");
  }

  await Course.findByIdAndDelete(courseId);

  return sendSuccess(res, 200, "Course deleted successfully.");
});

module.exports = {
  getApiCourses,
  getApiCourseStats,
  getMyApiCourses,
  getApiCourse,
  createApiCourse,
  updateApiCourse,
  publishApiCourse,
  uploadApiCourseThumbnail,
  deleteApiCourse,
};
