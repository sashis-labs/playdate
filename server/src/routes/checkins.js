const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const { approvedFriendIds } = require("../lib/friends");

// A check-in counts as "active" while going/arrived and updated within this window.
const ACTIVE_HOURS = 6;

function activeWindowFilter() {
  const since = new Date(Date.now() - ACTIVE_HOURS * 60 * 60 * 1000);
  return { status: { in: ["going", "arrived"] }, updatedAt: { gte: since } };
}

const includeKidPark = { kid: true, park: true };

// All currently-active check-ins
router.get("/active", async (_req, res) => {
  try {
    const checkIns = await prisma.checkIn.findMany({
      where: activeWindowFilter(),
      include: includeKidPark,
      orderBy: { updatedAt: "desc" },
    });
    res.json(checkIns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Active check-ins of a kid's approved friends (the alert feed)
router.get("/friends/:kidId", async (req, res) => {
  try {
    const ids = await approvedFriendIds(req.params.kidId);
    const checkIns = await prisma.checkIn.findMany({
      where: { kidId: { in: ids }, ...activeWindowFilter() },
      include: includeKidPark,
      orderBy: { updatedAt: "desc" },
    });
    res.json(checkIns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Who's active at a specific park
router.get("/park/:parkId", async (req, res) => {
  try {
    const checkIns = await prisma.checkIn.findMany({
      where: { parkId: req.params.parkId, ...activeWindowFilter() },
      include: includeKidPark,
      orderBy: { updatedAt: "desc" },
    });
    res.json(checkIns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// A kid's current active check-in (if any)
router.get("/kid/:kidId/active", async (req, res) => {
  try {
    const checkIn = await prisma.checkIn.findFirst({
      where: { kidId: req.params.kidId, ...activeWindowFilter() },
      include: includeKidPark,
      orderBy: { updatedAt: "desc" },
    });
    res.json(checkIn || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check in ("I'm going to the park"). Closes any prior active check-in first.
router.post("/", async (req, res) => {
  try {
    const { kidId, parkId, status, note } = req.body;
    if (!kidId || !parkId) {
      return res.status(400).json({ error: "kidId and parkId are required" });
    }
    await prisma.checkIn.updateMany({
      where: { kidId, status: { in: ["going", "arrived"] } },
      data: { status: "left" },
    });
    const checkIn = await prisma.checkIn.create({
      data: {
        kidId,
        parkId,
        status: status && ["going", "arrived"].includes(status) ? status : "going",
        note: note || null,
      },
      include: includeKidPark,
    });
    res.status(201).json(checkIn);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a check-in's status (arrived / left)
router.patch("/:id", async (req, res) => {
  try {
    const { status, note } = req.body;
    const data = {};
    if (status !== undefined) {
      if (!["going", "arrived", "left"].includes(status)) {
        return res.status(400).json({ error: "invalid status" });
      }
      data.status = status;
    }
    if (note !== undefined) data.note = note;
    const checkIn = await prisma.checkIn.update({
      where: { id: req.params.id },
      data,
      include: includeKidPark,
    });
    res.json(checkIn);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
