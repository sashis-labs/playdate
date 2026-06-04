const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const { approvedFriendIds } = require("../lib/friends");

const VALID_STATUS = ["free", "class", "looking", "host"];

// A kid's own weekly availability
router.get("/:kidId", async (req, res) => {
  try {
    const slots = await prisma.availability.findMany({
      where: { kidId: req.params.kidId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });
    res.json(slots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Friends who are looking-for-playdate or can-host (respecting showToFriends)
router.get("/:kidId/friends", async (req, res) => {
  try {
    const ids = await approvedFriendIds(req.params.kidId);
    const visibleFriends = await prisma.kid.findMany({
      where: { id: { in: ids }, showToFriends: true },
      select: { id: true },
    });
    const visibleIds = visibleFriends.map((k) => k.id);
    const slots = await prisma.availability.findMany({
      where: { kidId: { in: visibleIds }, status: { in: ["looking", "host"] } },
      include: { kid: true },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });
    res.json(slots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add an availability slot
router.post("/", async (req, res) => {
  try {
    const { kidId, dayOfWeek, startTime, endTime, status, label } = req.body;
    if (kidId == null || dayOfWeek == null || !startTime || !endTime || !status) {
      return res.status(400).json({ error: "kidId, dayOfWeek, startTime, endTime, status are required" });
    }
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({ error: `status must be one of ${VALID_STATUS.join(", ")}` });
    }
    const slot = await prisma.availability.create({
      data: { kidId, dayOfWeek: Number(dayOfWeek), startTime, endTime, status, label: label || null },
    });
    res.status(201).json(slot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a slot
router.patch("/:id", async (req, res) => {
  try {
    const { dayOfWeek, startTime, endTime, status, label } = req.body;
    const data = {};
    if (dayOfWeek !== undefined) data.dayOfWeek = Number(dayOfWeek);
    if (startTime !== undefined) data.startTime = startTime;
    if (endTime !== undefined) data.endTime = endTime;
    if (status !== undefined) {
      if (!VALID_STATUS.includes(status)) {
        return res.status(400).json({ error: `status must be one of ${VALID_STATUS.join(", ")}` });
      }
      data.status = status;
    }
    if (label !== undefined) data.label = label;
    const slot = await prisma.availability.update({ where: { id: req.params.id }, data });
    res.json(slot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a slot
router.delete("/:id", async (req, res) => {
  try {
    await prisma.availability.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
