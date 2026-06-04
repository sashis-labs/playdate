import { useEffect, useState, useCallback } from "react";
import { api } from "../api";
import { DAYS, AVAIL_STATUS } from "../constants";

export default function CalendarPanel({ kid }) {
  const [slots, setSlots] = useState([]);
  const [friendSlots, setFriendSlots] = useState([]);
  const [day, setDay] = useState(1);
  const [startTime, setStartTime] = useState("15:00");
  const [endTime, setEndTime] = useState("17:00");
  const [status, setStatus] = useState("free");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const [mine, friends] = await Promise.all([
      api.myAvailability(kid.id),
      api.friendAvailability(kid.id),
    ]);
    setSlots(mine);
    setFriendSlots(friends);
  }, [kid.id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function addSlot(e) {
    e.preventDefault();
    if (endTime <= startTime) return;
    setBusy(true);
    try {
      await api.addSlot({ kidId: kid.id, dayOfWeek: day, startTime, endTime, status, label: label.trim() || null });
      setLabel("");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removeSlot(id) {
    await api.deleteSlot(id);
    await refresh();
  }

  const slotsByDay = (d) =>
    slots.filter((s) => s.dayOfWeek === d).sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <>
      <div className="card">
        <h2>📅 {kid.name}'s week</h2>
        <p className="sub">Mark free time, classes, looking for a playdate, or able to host.</p>
        <div className="cal">
          {DAYS.map((d, i) => (
            <div className="col" key={d}>
              <h4>{d}</h4>
              {slotsByDay(i).map((s) => {
                const meta = AVAIL_STATUS[s.status];
                return (
                  <div className="slot" key={s.id} style={{ background: meta.color }} title={meta.label}>
                    <span className="x" onClick={() => removeSlot(s.id)}>×</span>
                    <div className="t">{meta.icon} {s.startTime}</div>
                    <div>{s.label || meta.label}</div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <form className="card" onSubmit={addSlot}>
        <h2>➕ Add a time slot</h2>
        <div className="row">
          <label className="field">
            Day
            <select value={day} onChange={(e) => setDay(Number(e.target.value))}>
              {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </label>
          <label className="field">
            From
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </label>
          <label className="field">
            To
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </label>
        </div>
        <label className="field">
          Status
          <div className="chips" style={{ marginTop: 6 }}>
            {Object.entries(AVAIL_STATUS).map(([key, m]) => (
              <span key={key} className={`chip ${status === key ? "on" : ""}`} onClick={() => setStatus(key)}>
                {m.icon} {m.label}
              </span>
            ))}
          </div>
        </label>
        <label className="field">
          Label (optional)
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Soccer practice" />
        </label>
        <button className="btn" disabled={busy || endTime <= startTime}>Add slot</button>
        {endTime <= startTime && <span style={{ marginLeft: 12, color: "#b91c1c" }}>End must be after start</span>}
      </form>

      <div className="card">
        <h2>🤝 Friends free for a playdate</h2>
        <p className="sub">Friends who are looking for a playdate or able to host (and chose to share).</p>
        {friendSlots.length === 0 ? (
          <p className="empty">No friends have shared playdate availability yet.</p>
        ) : (
          friendSlots.map((s) => {
            const meta = AVAIL_STATUS[s.status];
            return (
              <div className="list-item" key={s.id}>
                <span className="av">{s.kid.avatar}</span>
                <div className="grow">
                  <div className="name">{s.kid.name}</div>
                  <div className="meta">{DAYS[s.dayOfWeek]} · {s.startTime}–{s.endTime}{s.label ? ` · ${s.label}` : ""}</div>
                </div>
                <span className="badge" style={{ background: meta.color, color: "white" }}>
                  {meta.icon} {meta.label}
                </span>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
