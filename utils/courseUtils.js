const mongoose = require("mongoose");

const allowedLevels = ["beginner", "intermediate", "advanced"];

const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const parseBoolean = (value) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return ["true", "on", "1", "yes"].includes(value.toLowerCase());
  }

  return false;
};

const validateCourseData = (body, options = {}) => {
  const { partial = false } = options;
  const errors = [];
  const fields = ["title", "description", "price", "category", "level"];
  const hasAnyField = fields.some((field) => body[field] !== undefined);

  if (partial && !hasAnyField && body.duration === undefined && body.thumbnail === undefined && body.isPublished === undefined) {
    errors.push("At least one field is required.");
  }

  const title = body.title?.trim();
  const description = body.description?.trim();
  const price = body.price;
  const category = body.category?.trim();
  const level = body.level?.trim()?.toLowerCase();

  if (!partial || body.title !== undefined) {
    if (!title) {
      errors.push("Title is required.");
    } else if (title.length < 3) {
      errors.push("Title must be at least 3 characters long.");
    }
  }

  if (!partial || body.description !== undefined) {
    if (!description) {
      errors.push("Description is required.");
    } else if (description.length < 10) {
      errors.push("Description must be at least 10 characters long.");
    }
  }

  if (!partial || body.price !== undefined) {
    if (price === undefined || price === "") {
      errors.push("Price is required.");
    } else if (Number.isNaN(Number(price))) {
      errors.push("Price must be a valid number.");
    } else if (Number(price) < 0) {
      errors.push("Price cannot be negative.");
    }
  }

  if (!partial || body.category !== undefined) {
    if (!category) {
      errors.push("Category is required.");
    }
  }

  if (!partial || body.level !== undefined) {
    if (!level) {
      errors.push("Level is required.");
    } else if (!allowedLevels.includes(level)) {
      errors.push("Level must be beginner, intermediate, or advanced.");
    }
  }

  return errors;
};

const buildCourseData = (body, options = {}) => {
  const { partial = false } = options;
  const data = {};

  if (!partial || body.title !== undefined) {
    data.title = body.title?.trim();
  }

  if (!partial || body.description !== undefined) {
    data.description = body.description?.trim();
  }

  if (!partial || body.price !== undefined) {
    data.price = Number(body.price);
  }

  if (!partial || body.category !== undefined) {
    data.category = body.category?.trim().toLowerCase();
  }

  if (!partial || body.level !== undefined) {
    data.level = body.level?.trim().toLowerCase();
  }

  if (!partial || body.duration !== undefined) {
    data.duration = body.duration?.trim() || "Not specified";
  }

  if (!partial || body.thumbnail !== undefined) {
    data.thumbnail = body.thumbnail?.trim() || "";
  }

  if (!partial || body.isPublished !== undefined) {
    data.isPublished = parseBoolean(body.isPublished);
  }

  return data;
};

const buildCourseListQuery = (queryParams, baseQuery = {}) => {
  const query = { ...baseQuery };

  if (queryParams.search) {
    const searchRegex = new RegExp(escapeRegex(queryParams.search), "i");

    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { category: searchRegex },
    ];
  }

  if (queryParams.category) {
    query.category = queryParams.category.toLowerCase();
  }

  if (queryParams.level) {
    query.level = queryParams.level.toLowerCase();
  }

  return query;
};

const getCourseSort = (sortValue) => {
  const sortOptions = {
    latest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    "price-low": { price: 1 },
    "price-high": { price: -1 },
    title: { title: 1 },
  };

  return sortOptions[sortValue] || sortOptions.latest;
};

const canManageCourse = (course, user) => {
  if (!user) {
    return false;
  }

  if (user.role === "admin") {
    return true;
  }

  const creatorId = course.createdBy._id || course.createdBy;

  return creatorId.toString() === user._id.toString();
};

const formatCourse = (course) => {
  return {
    id: course._id,
    title: course.title,
    description: course.description,
    price: course.price,
    category: course.category,
    level: course.level,
    duration: course.duration,
    thumbnail: course.thumbnail,
    isPublished: course.isPublished,
    createdBy: course.createdBy
      ? {
          id: course.createdBy._id,
          name: course.createdBy.name,
          email: course.createdBy.email,
        }
      : null,
    createdAt: course.createdAt,
    updatedAt: course.updatedAt,
  };
};

module.exports = {
  isValidObjectId,
  parseBoolean,
  validateCourseData,
  buildCourseData,
  buildCourseListQuery,
  getCourseSort,
  canManageCourse,
  formatCourse,
};
