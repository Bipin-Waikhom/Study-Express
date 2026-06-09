const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getPagination,
  getFields,
  buildRangeFilter,
  buildPaginationMeta,
} = require("../utils/apiFeatures");

test("getPagination returns safe pagination defaults", () => {
  assert.deepEqual(getPagination({}), {
    page: 1,
    limit: 6,
    skip: 0,
  });
});

test("getPagination caps large limits", () => {
  assert.equal(getPagination({ limit: "500" }).limit, 50);
});

test("getFields converts comma-separated fields to mongoose select string", () => {
  assert.equal(getFields({ fields: "title,price,level" }), "title price level");
});

test("buildRangeFilter creates MongoDB range operators", () => {
  assert.deepEqual(
    buildRangeFilter(
      {
        price: {
          gte: "1000",
          lte: "5000",
        },
      },
      ["price"],
    ),
    {
      price: {
        $gte: 1000,
        $lte: 5000,
      },
    },
  );
});

test("buildPaginationMeta reports next and previous pages", () => {
  assert.deepEqual(buildPaginationMeta(2, 10, 25), {
    page: 2,
    limit: 10,
    total: 25,
    totalPages: 3,
    hasNextPage: true,
    hasPreviousPage: true,
  });
});
