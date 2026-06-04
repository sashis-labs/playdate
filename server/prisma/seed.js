require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const prisma = require("../src/lib/prisma");

async function main() {
  const parkNames = ["Maple Street Park", "Sunnyside Playground", "Riverside Green", "Oakwood Commons"];
  for (const name of parkNames) {
    await prisma.park.upsert({ where: { name }, update: {}, create: { name } });
  }

  const kidsData = [
    { name: "Ava", age: 7, avatar: "🦄", parentName: "Priya", dietary: ["nut-free"] },
    { name: "Leo", age: 8, avatar: "🦖", parentName: "Marcus", dietary: [] },
    { name: "Mia", age: 6, avatar: "🐱", parentName: "Sara", dietary: ["vegetarian"] },
    { name: "Noah", age: 7, avatar: "⚽", parentName: "Tom", dietary: ["gluten-free"] },
  ];
  const kids = {};
  for (const k of kidsData) {
    // No natural unique key on name; only create if missing.
    const existing = await prisma.kid.findFirst({ where: { name: k.name, parentName: k.parentName } });
    kids[k.name] = existing || (await prisma.kid.create({ data: k }));
  }

  // Approved friendships so the alert/calendar friend views have data.
  const pairs = [
    ["Ava", "Leo"],
    ["Ava", "Mia"],
    ["Leo", "Noah"],
  ];
  for (const [a, b] of pairs) {
    const requesterId = kids[a].id;
    const addresseeId = kids[b].id;
    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId, addresseeId },
          { requesterId: addresseeId, addresseeId: requesterId },
        ],
      },
    });
    if (!existing) {
      await prisma.friendship.create({ data: { requesterId, addresseeId, status: "approved" } });
    }
  }

  console.log("Seeded parks, kids, and friendships.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
