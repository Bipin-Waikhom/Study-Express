const { getCourseAnalyticsData } = require("../services/courseAnalyticsService");

const getAnalyticsPage = async (req, res, next) => {
  try {
    const analytics = await getCourseAnalyticsData();

    res.render("admin/analytics", {
      title: "Course Analytics",
      analytics,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalyticsPage,
};
