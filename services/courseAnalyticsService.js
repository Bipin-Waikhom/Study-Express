const Course = require("../models/Course");

const getCourseAnalyticsData = async () => {
  const [
    statusStats,
    categoryStats,
    levelStats,
    priceStats,
    topCreators,
    latestCourses,
  ] = await Promise.all([
    Course.aggregate([
      {
        $group: {
          _id: "$isPublished",
          count: { $sum: 1 },
        },
      },
    ]),
    Course.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          averagePrice: { $avg: "$price" },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Course.aggregate([
      {
        $group: {
          _id: "$level",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Course.aggregate([
      {
        $group: {
          _id: null,
          totalCourses: { $sum: 1 },
          averagePrice: { $avg: "$price" },
          highestPrice: { $max: "$price" },
          lowestPrice: { $min: "$price" },
          totalListedValue: { $sum: "$price" },
        },
      },
    ]),
    Course.aggregate([
      {
        $group: {
          _id: "$createdBy",
          totalCourses: { $sum: 1 },
          publishedCourses: {
            $sum: {
              $cond: ["$isPublished", 1, 0],
            },
          },
        },
      },
      { $sort: { totalCourses: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "creator",
        },
      },
      { $unwind: "$creator" },
      {
        $project: {
          _id: 0,
          creatorId: "$creator._id",
          name: "$creator.name",
          email: "$creator.email",
          totalCourses: 1,
          publishedCourses: 1,
        },
      },
    ]),
    Course.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const priceSummary = priceStats[0] || {
    totalCourses: 0,
    averagePrice: 0,
    highestPrice: 0,
    lowestPrice: 0,
    totalListedValue: 0,
  };

  return {
    totalCourses: priceSummary.totalCourses,
    publishedCourses:
      statusStats.find((item) => item._id === true)?.count || 0,
    draftCourses: statusStats.find((item) => item._id === false)?.count || 0,
    averagePrice: Math.round(priceSummary.averagePrice || 0),
    highestPrice: priceSummary.highestPrice || 0,
    lowestPrice: priceSummary.lowestPrice || 0,
    totalListedValue: priceSummary.totalListedValue || 0,
    categories: categoryStats.map((item) => ({
      category: item._id || "uncategorized",
      count: item.count,
      averagePrice: Math.round(item.averagePrice || 0),
    })),
    levels: levelStats.map((item) => ({
      level: item._id || "unknown",
      count: item.count,
    })),
    topCreators,
    latestCourses,
  };
};

module.exports = {
  getCourseAnalyticsData,
};
