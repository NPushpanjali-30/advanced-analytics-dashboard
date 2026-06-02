
const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

router.post("/track", async (req, res) => {
  const body = req.body;

  const { data, error } = await supabase
    .from("event_logs")
    .insert([body]);

  if (error) return res.status(500).json(error);

  res.json(data);
});

router.get("/history", async (req, res) => {
  const { data, error } = await supabase
    .from("event_logs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json(error);

  res.json(data);
});

module.exports = router;
