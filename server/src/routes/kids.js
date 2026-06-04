const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");

// List all kids (for the "who are you" picker)
router.get("/", async (_req, res) => {
  try {
    const kids = await prisma.kid.findMany({ orderBy: { name: "asc" } });
    res.json(kids);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a kid profile
router.post("/", async (req, res) => {
  try {
    const { name, age, avatar, parentName, parentContact, dietary, showToFriends } = req.body;
    if (!name || !parentName) {
      return res.status(400).json({ error: "name and parentName are required" });
    }
    const kid = await prisma.kid.create({
      data: {
        name,
        age: age != null ? Number(age) : null,
        avatar: avatar || undefined,
        parentName,
        parentContact: parentContact || null,
        dietary: dietary || [],
        showToFriends: showToFriends !== undefined ? !!showToFriends : undefined,
      },
    });
    res.status(201).json(kid);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get one kid
router.get("/:id", async (req, res) => {
  try {
    const kid = await prisma.kid.findUniqueOrThrow({ where: { id: req.params.id } });
    res.json(kid);
  } catch (err) {
    res.status(404).json({ error: "Kid not found" });
  }
});

// Update a kid profile
router.patch("/:id", async (req, res) => {
  try {
    const { name, age, avatar, parentName, parentContact, dietary, showToFriends } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (age !== undefined) data.age = age != null ? Number(age) : null;
    if (avatar !== undefined) data.avatar = avatar;
    if (parentName !== undefined) data.parentName = parentName;
    if (parentContact !== undefined) data.parentContact = parentContact;
    if (dietary !== undefined) data.dietary = dietary;
    if (showToFriends !== undefined) data.showToFriends = !!showToFriends;
    const kid = await prisma.kid.update({ where: { id: req.params.id }, data });
    res.json(kid);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
