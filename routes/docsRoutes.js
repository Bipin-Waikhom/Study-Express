const express = require("express");

const { getApiDocsJson, getApiDocsPage } = require("../controllers/docsController");

const router = express.Router();

router.get("/api/docs.json", getApiDocsJson);
router.get("/api-docs", getApiDocsPage);

module.exports = router;
