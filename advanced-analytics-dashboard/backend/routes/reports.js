
const express = require("express");
const router = express.Router();

router.get("/weekly", async (req, res) => {
  res.json({
    report: "Weekly analytics summary",
    activeUsers: 120,
    newUsers: 32,
    revenue: 4300
  });
});

router.get("/monthly", async (req, res) => {
  res.json({
    report: "Monthly analytics summary",
    activeUsers: 880,
    newUsers: 140,
    revenue: 21000
  });
});

module.exports = router;
