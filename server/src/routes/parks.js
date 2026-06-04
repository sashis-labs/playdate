const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");

// List parks
router.get("/", async (_req, res) => {
  try {
    const parks = await prisma.park.findMany({ orderBy: { name: "asc" } });
    res.json(parks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a neighborhood park
router.post("/", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });
    const park = await prisma.park.create({ data: { name } });
    res.status(201).json(park);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "A park with that name already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
