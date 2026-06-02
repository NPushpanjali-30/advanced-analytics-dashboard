
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const eventRoutes = require("./routes/events");
const reportRoutes = require("./routes/reports");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/events", eventRoutes);
app.use("/api/reports", reportRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Advanced Analytics API Running" });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
