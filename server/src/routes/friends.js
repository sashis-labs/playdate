const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const { approvedFriendIds } = require("../lib/friends");

// Approved friends of a kid
router.get("/:kidId", async (req, res) => {
  try {
    const ids = await approvedFriendIds(req.params.kidId);
    const friends = await prisma.kid.findMany({
      where: { id: { in: ids } },
      orderBy: { name: "asc" },
    });
    res.json(friends);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Pending requests a parent must approve (this kid is the addressee)
router.get("/:kidId/pending", async (req, res) => {
  try {
    const pending = await prisma.friendship.findMany({
      where: { addresseeId: req.params.kidId, status: "pending" },
      include: { requester: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(pending);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send a friend request
router.post("/", async (req, res) => {
  try {
    const { requesterId, addresseeId } = req.body;
    if (!requesterId || !addresseeId) {
      return res.status(400).json({ error: "requesterId and addresseeId are required" });
    }
    if (requesterId === addresseeId) {
      return res.status(400).json({ error: "Cannot friend yourself" });
    }
    // Avoid duplicate edge in either direction
    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId, addresseeId },
          { requesterId: addresseeId, addresseeId: requesterId },
        ],
      },
    });
    if (existing) {
      return res.status(409).json({ error: "A friendship or request already exists", friendship: existing });
    }
    const friendship = await prisma.friendship.create({
      data: { requesterId, addresseeId },
      include: { requester: true, addressee: true },
    });
    res.status(201).json(friendship);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Parent approves / declines a request
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "declined"].includes(status)) {
      return res.status(400).json({ error: "status must be 'approved' or 'declined'" });
    }
    const friendship = await prisma.friendship.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json(friendship);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
