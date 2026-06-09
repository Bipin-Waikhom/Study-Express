const apiDocs = require("../docs/openapi.json");

const getApiDocsJson = (req, res) => {
  res.json(apiDocs);
};

const getApiDocsPage = (req, res) => {
  res.render("api-docs", {
    title: "API Docs",
    apiDocs,
  });
};

module.exports = {
  getApiDocsJson,
  getApiDocsPage,
};
