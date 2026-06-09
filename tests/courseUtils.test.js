const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateCourseData,
  buildCourseData,
  parseBoolean,
} = require("../utils/courseUtils");

test("valid course data passes validation", () => {
  const errors = validateCourseData({
    title: "Express API",
    description: "A detailed backend API course.",
    price: 2999,
    category: "backend",
    level: "beginner",
  });

  assert.deepEqual(errors, []);
});

test("invalid course data returns validation errors", () => {
  const errors = validateCourseData({
    title: "No",
    description: "Short",
    price: "free",
    category: "",
    level: "expert",
  });

  assert.ok(errors.length >= 5);
});

test("partial course update accepts one valid field", () => {
  const errors = validateCourseData(
    {
      price: 4999,
    },
    { partial: true },
  );

  assert.deepEqual(errors, []);
});

test("buildCourseData normalizes string inputs", () => {
  const data = buildCourseData({
    title: " Express Course ",
    description: " Learn Express from scratch ",
    price: "1000",
    category: " Backend ",
    level: " Beginner ",
    duration: "",
    thumbnail: "",
    isPublished: "on",
  });

  assert.equal(data.title, "Express Course");
  assert.equal(data.price, 1000);
  assert.equal(data.category, "backend");
  assert.equal(data.level, "beginner");
  assert.equal(data.duration, "Not specified");
  assert.equal(data.isPublished, true);
});

test("parseBoolean handles API and form values", () => {
  assert.equal(parseBoolean(true), true);
  assert.equal(parseBoolean("true"), true);
  assert.equal(parseBoolean("on"), true);
  assert.equal(parseBoolean("false"), false);
  assert.equal(parseBoolean(undefined), false);
});
