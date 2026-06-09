const getPagination = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 6, 1), 50);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

const getFields = (query) => {
  if (!query.fields) {
    return null;
  }

  return query.fields
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean)
    .join(" ");
};

const buildRangeFilter = (query, allowedFields = []) => {
  const filter = {};

  allowedFields.forEach((field) => {
    const value = query[field];

    if (!value || typeof value !== "object") {
      return;
    }

    const operators = {};

    ["gte", "gt", "lte", "lt"].forEach((operator) => {
      if (value[operator] !== undefined) {
        operators[`$${operator}`] = Number(value[operator]);
      }
    });

    if (Object.keys(operators).length > 0) {
      filter[field] = operators;
    }
  });

  return filter;
};

const buildPaginationMeta = (page, limit, total) => {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
    hasPreviousPage: page > 1,
  };
};

module.exports = {
  getPagination,
  getFields,
  buildRangeFilter,
  buildPaginationMeta,
};
