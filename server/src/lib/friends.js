const prisma = require("./prisma");

// Returns the list of kid ids who are approved friends of `kidId`.
async function approvedFriendIds(kidId) {
  const edges = await prisma.friendship.findMany({
    where: {
      status: "approved",
      OR: [{ requesterId: kidId }, { addresseeId: kidId }],
    },
    select: { requesterId: true, addresseeId: true },
  });
  return edges.map((e) => (e.requesterId === kidId ? e.addresseeId : e.requesterId));
}

module.exports = { approvedFriendIds };
