import { useEffect, useState, useCallback } from "react";
import { api } from "../api";

export default function FriendsPanel({ kid, allKids }) {
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [addId, setAddId] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const [f, p] = await Promise.all([api.listFriends(kid.id), api.listPending(kid.id)]);
    setFriends(f);
    setPending(p);
  }, [kid.id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Candidates: everyone except self and existing friends.
  const friendIds = new Set(friends.map((f) => f.id));
  const pendingIds = new Set(pending.map((p) => p.requesterId));
  const candidates = allKids.filter((k) => k.id !== kid.id && !friendIds.has(k.id) && !pendingIds.has(k.id));

  async function sendRequest(e) {
    e.preventDefault();
    if (!addId) return;
    setBusy(true);
    setMsg("");
    try {
      await api.requestFriend(kid.id, addId);
      setMsg("Request sent — their parent needs to approve it.");
      setAddId("");
      await refresh();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function respond(id, status) {
    setBusy(true);
    try {
      await api.respondFriend(id, status);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {pending.length > 0 && (
        <div className="card">
          <h2>🔔 Parent approval needed</h2>
          <p className="sub">New friend requests for {kid.name}. A parent should review these.</p>
          {pending.map((p) => (
            <div className="list-item" key={p.id}>
              <span className="av">{p.requester.avatar}</span>
              <div className="grow">
                <div className="name">{p.requester.name}</div>
                <div className="meta">Parent: {p.requester.parentName}</div>
              </div>
              <button className="btn sm" disabled={busy} onClick={() => respond(p.id, "approved")}>Approve</button>
              <button className="btn sm danger" disabled={busy} onClick={() => respond(p.id, "declined")}>Decline</button>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h2>🧑‍🤝‍🧑 {kid.name}'s friends</h2>
        <p className="sub">Approved friends can see park check-ins and playdate availability.</p>
        {friends.length === 0 ? (
          <p className="empty">No friends yet. Send a request below!</p>
        ) : (
          friends.map((f) => (
            <div className="list-item" key={f.id}>
              <span className="av">{f.avatar}</span>
              <div className="grow">
                <div className="name">{f.name}</div>
                <div className="meta">
                  Parent: {f.parentName}
                  {f.dietary?.length ? ` · ${f.dietary.join(", ")}` : ""}
                </div>
              </div>
              <span className="badge" style={{ background: "#dcfce7", color: "#166534" }}>Friends</span>
            </div>
          ))
        )}
      </div>

      <form className="card" onSubmit={sendRequest}>
        <h2>➕ Add a friend</h2>
        <p className="sub">The other child's parent must approve before they're connected.</p>
        {candidates.length === 0 ? (
          <p className="empty">No one new to add right now.</p>
        ) : (
          <div className="row">
            <select value={addId} onChange={(e) => setAddId(e.target.value)}>
              <option value="">Choose a child…</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>{c.avatar} {c.name} (parent: {c.parentName})</option>
              ))}
            </select>
            <button className="btn" disabled={busy || !addId} style={{ flex: "0 0 auto" }}>Send request</button>
          </div>
        )}
        {msg && <p className="sub" style={{ marginTop: 10, color: "var(--primary-dark)" }}>{msg}</p>}
      </form>
    </>
  );
}
