// 📁 routes/abbreviation.js

const express = require("express");
const Abbreviation = require("../models/achro");
const router = express.Router();

// ✅ Health check routes
router.get("/health", (req, res) => {
  res.json({ status: "ok", route: "GET /api/abbreviations/health" });
});

router.get("/health/post", (req, res) => {
  res.json({ status: "ok", route: "POST /api/abbreviations" });
});

router.get("/health/all", (req, res) => {
  res.json({ status: "ok", route: "GET /api/abbreviations/all" });
});

router.get("/health/:abbr", (req, res) => {
  res.json({ status: "ok", route: `GET /api/abbreviations/health/${req.params.abbr}` });
});

// ✅ POST /api/abbreviations - Single upload
router.post("/", async (req, res) => {
  try {
    const { abbreviation, fullForm } = req.body;
    const newAbbreviation = new Abbreviation({ abbreviation, fullForm });
    const saved = await newAbbreviation.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ✅ GET /api/abbreviations/all - All abbreviations
router.get("/all", async (req, res) => {
  try {
    const data = await Abbreviation.find({});
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ GET /api/abbreviations/:abbr - Search by exact abbreviation
router.get("/:abbr", async (req, res) => {
  try {
    const abbr = req.params.abbr;
    const result = await Abbreviation.findOne({ abbreviation: new RegExp(`^${abbr}$`, "i") });
    if (!result) return res.status(404).json({ error: "Abbreviation not found" });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ PUT /api/abbreviations/:id - Update abbreviation
router.put("/:id", async (req, res) => {
  try {
    const { abbreviation, fullForm } = req.body;
    const updated = await Abbreviation.findByIdAndUpdate(
      req.params.id,
      { abbreviation, fullForm },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Abbreviation not found" });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ POST /api/abbreviations/bulk - Bulk upload
router.post("/bulk", async (req, res) => {
  try {
    const entries = req.body;
    if (!Array.isArray(entries)) return res.status(400).json({ error: "Expected array of objects" });

    const result = await Abbreviation.insertMany(entries);
    res.status(201).json({ message: "Bulk insert successful", inserted: result.length });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ✅ DELETE /api/abbreviations/:id - Delete abbreviation
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Abbreviation.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Abbreviation not found" });
    res.json({ message: "Abbreviation deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
