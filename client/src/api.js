// Thin fetch wrapper around the /api endpoints.
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data;
}

export const api = {
  // kids
  listKids: () => request("/kids"),
  getKid: (id) => request(`/kids/${id}`),
  createKid: (body) => request("/kids", { method: "POST", body: JSON.stringify(body) }),
  updateKid: (id, body) => request(`/kids/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  // friends
  listFriends: (kidId) => request(`/friends/${kidId}`),
  listPending: (kidId) => request(`/friends/${kidId}/pending`),
  requestFriend: (requesterId, addresseeId) =>
    request("/friends", { method: "POST", body: JSON.stringify({ requesterId, addresseeId }) }),
  respondFriend: (id, status) =>
    request(`/friends/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),

  // parks
  listParks: () => request("/parks"),
  addPark: (name) => request("/parks", { method: "POST", body: JSON.stringify({ name }) }),

  // check-ins
  activeCheckins: () => request("/checkins/active"),
  friendCheckins: (kidId) => request(`/checkins/friends/${kidId}`),
  parkCheckins: (parkId) => request(`/checkins/park/${parkId}`),
  myCheckin: (kidId) => request(`/checkins/kid/${kidId}/active`),
  checkIn: (kidId, parkId, note) =>
    request("/checkins", { method: "POST", body: JSON.stringify({ kidId, parkId, note }) }),
  updateCheckin: (id, body) => request(`/checkins/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  // availability
  myAvailability: (kidId) => request(`/availability/${kidId}`),
  friendAvailability: (kidId) => request(`/availability/${kidId}/friends`),
  addSlot: (body) => request("/availability", { method: "POST", body: JSON.stringify(body) }),
  updateSlot: (id, body) => request(`/availability/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteSlot: (id) => request(`/availability/${id}`, { method: "DELETE" }),
};
