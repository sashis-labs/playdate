import { useEffect, useState, useCallback } from "react";
import { api } from "./api";
import ParkPanel from "./components/ParkPanel";
import CalendarPanel from "./components/CalendarPanel";
import FriendsPanel from "./components/FriendsPanel";
import ProfilePanel from "./components/ProfilePanel";
import KidForm from "./components/KidForm";

const TABS = [
  { id: "park", label: "🏞️ Park" },
  { id: "calendar", label: "📅 Calendar" },
  { id: "friends", label: "🧑‍🤝‍🧑 Friends" },
  { id: "profile", label: "🪪 Profile" },
];

export default function App() {
  const [kids, setKids] = useState([]);
  const [currentId, setCurrentId] = useState(() => localStorage.getItem("playdate.kidId") || "");
  const [tab, setTab] = useState("park");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadKids = useCallback(async () => {
    const list = await api.listKids();
    setKids(list);
    setLoading(false);
    return list;
  }, []);

  useEffect(() => {
    loadKids();
  }, [loadKids]);

  useEffect(() => {
    if (currentId) localStorage.setItem("playdate.kidId", currentId);
  }, [currentId]);

  // Ensure a valid current kid is selected once kids load.
  useEffect(() => {
    if (loading) return;
    if (kids.length && !kids.find((k) => k.id === currentId)) {
      setCurrentId(kids[0].id);
    }
  }, [kids, currentId, loading]);

  const current = kids.find((k) => k.id === currentId) || null;

  async function handleCreated(kid) {
    await loadKids();
    setCurrentId(kid.id);
    setCreating(false);
    setTab("profile");
  }

  if (loading) return <div className="app"><p className="empty">Loading…</p></div>;

  // First run / explicit add: no kid yet.
  if (!current || creating) {
    return (
      <div className="app">
        <div className="topbar">
          <div className="brand">🧸 Playdate</div>
        </div>
        <div className="card">
          <h2>{kids.length ? "Add a child" : "Welcome! Create a child profile"}</h2>
          <p className="sub">Set up a profile so friends can find playdates together.</p>
          <KidForm onSaved={handleCreated} />
          {kids.length > 0 && (
            <button className="btn ghost" style={{ marginTop: 8 }} onClick={() => setCreating(false)}>
              Cancel
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand">🧸 Playdate</div>
        <div className="whoami">
          <span className="av">{current.avatar}</span>
          <select value={currentId} onChange={(e) => {
            if (e.target.value === "__add__") setCreating(true);
            else setCurrentId(e.target.value);
          }}>
            {kids.map((k) => (
              <option key={k.id} value={k.id}>{k.name}</option>
            ))}
            <option value="__add__">+ Add child…</option>
          </select>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "park" && <ParkPanel kid={current} />}
      {tab === "calendar" && <CalendarPanel kid={current} />}
      {tab === "friends" && <FriendsPanel kid={current} allKids={kids} />}
      {tab === "profile" && <ProfilePanel kid={current} onUpdated={loadKids} />}
    </div>
  );
}
