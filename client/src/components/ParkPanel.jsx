import { useEffect, useState, useCallback } from "react";
import { api } from "../api";

function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs}h ago`;
}

const STATUS_BADGE = {
  going: { text: "On the way", bg: "#fef9c3", fg: "#854d0e" },
  arrived: { text: "At the park", bg: "#dcfce7", fg: "#166534" },
};

export default function ParkPanel({ kid }) {
  const [parks, setParks] = useState([]);
  const [parkId, setParkId] = useState("");
  const [note, setNote] = useState("");
  const [mine, setMine] = useState(null);
  const [friendCheckins, setFriendCheckins] = useState([]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const [me, friends] = await Promise.all([api.myCheckin(kid.id), api.friendCheckins(kid.id)]);
    setMine(me);
    setFriendCheckins(friends);
  }, [kid.id]);

  useEffect(() => {
    api.listParks().then((p) => {
      setParks(p);
      setParkId((cur) => cur || (p[0] ? p[0].id : ""));
    });
  }, []);

  // Poll so check-ins from friends show up live.
  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 15000);
    return () => clearInterval(t);
  }, [refresh]);

  async function goToPark() {
    if (!parkId) return;
    setBusy(true);
    try {
      await api.checkIn(kid.id, parkId, note.trim() || null);
      setNote("");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(status) {
    if (!mine) return;
    setBusy(true);
    try {
      await api.updateCheckin(mine.id, { status });
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  // Group friend check-ins by park for "who's already there".
  const byPark = {};
  for (const c of friendCheckins) {
    (byPark[c.park.name] = byPark[c.park.name] || []).push(c);
  }

  const selectedPark = parks.find((p) => p.id === parkId);
  const friendsAtSelected = friendCheckins.filter((c) => c.parkId === parkId);

  return (
    <>
      <div className="card">
        <h2>🏞️ Heading to the park?</h2>
        <p className="sub">Tell your friends — they'll see you're going and can join.</p>

        {mine ? (
          <>
            <div className="banner">
              <span style={{ fontSize: "1.4rem" }}>{kid.avatar}</span>
              <span>
                You're {mine.status === "arrived" ? "at" : "heading to"} <b>{mine.park.name}</b>
                {mine.note ? ` · "${mine.note}"` : ""}
              </span>
            </div>
            <div className="row">
              {mine.status === "going" && (
                <button className="btn" disabled={busy} onClick={() => setStatus("arrived")}>
                  ✅ I've arrived
                </button>
              )}
              <button className="btn danger" disabled={busy} onClick={() => setStatus("left")}>
                👋 I've left
              </button>
            </div>
          </>
        ) : (
          <>
            <label className="field">
              Which park?
              <select value={parkId} onChange={(e) => setParkId(e.target.value)}>
                {parks.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            {selectedPark && friendsAtSelected.length > 0 && (
              <p className="sub" style={{ color: "var(--primary-dark)", fontWeight: 600 }}>
                🎉 {friendsAtSelected.length} friend{friendsAtSelected.length > 1 ? "s" : ""} already here!
              </p>
            )}
            <label className="field">
              Add a note (optional)
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. bringing a soccer ball" />
            </label>
            <button className="btn" disabled={busy || !parkId} onClick={goToPark}>
              🚗 I'm going to the park!
            </button>
          </>
        )}
      </div>

      <div className="card">
        <h2>👀 Friends out right now</h2>
        <p className="sub">Approved friends who are heading to or at a park.</p>
        {friendCheckins.length === 0 ? (
          <p className="empty">No friends are at a park right now.</p>
        ) : (
          Object.entries(byPark).map(([parkName, list]) => (
            <div key={parkName} style={{ marginBottom: 14 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>📍 {parkName}</div>
              {list.map((c) => {
                const b = STATUS_BADGE[c.status] || STATUS_BADGE.going;
                return (
                  <div className="list-item" key={c.id}>
                    <span className="av">{c.kid.avatar}</span>
                    <div className="grow">
                      <div className="name">{c.kid.name}</div>
                      <div className="meta">{timeAgo(c.updatedAt)}{c.note ? ` · "${c.note}"` : ""}</div>
                    </div>
                    <span className="badge" style={{ background: b.bg, color: b.fg }}>{b.text}</span>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>
    </>
  );
}
