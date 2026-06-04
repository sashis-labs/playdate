import { useState } from "react";
import { api } from "../api";
import { AVATAR_CHOICES, DIETARY_CHOICES } from "../constants";

export default function ProfilePanel({ kid, onUpdated }) {
  const [name, setName] = useState(kid.name);
  const [age, setAge] = useState(kid.age ?? "");
  const [avatar, setAvatar] = useState(kid.avatar);
  const [parentName, setParentName] = useState(kid.parentName);
  const [parentContact, setParentContact] = useState(kid.parentContact ?? "");
  const [dietary, setDietary] = useState(kid.dietary || []);
  const [showToFriends, setShowToFriends] = useState(kid.showToFriends);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleDiet(d) {
    setDietary((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await api.updateKid(kid.id, {
        name: name.trim(),
        age: age === "" ? null : Number(age),
        avatar,
        parentName: parentName.trim(),
        parentContact: parentContact.trim() || null,
        dietary,
        showToFriends,
      });
      await onUpdated();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={save}>
      <h2>{kid.avatar} {kid.name}'s profile</h2>
      <p className="sub">Keep this up to date so playdate hosts know about allergies.</p>

      <label className="field">
        Avatar
        <div className="avatar-grid" style={{ marginTop: 6 }}>
          {AVATAR_CHOICES.map((a) => (
            <button type="button" key={a} className={`opt ${avatar === a ? "on" : ""}`} onClick={() => setAvatar(a)}>
              {a}
            </button>
          ))}
        </div>
      </label>

      <div className="row">
        <label className="field">
          Child's name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field" style={{ maxWidth: 120 }}>
          Age
          <input type="number" min="0" max="18" value={age} onChange={(e) => setAge(e.target.value)} />
        </label>
      </div>

      <div className="row">
        <label className="field">
          Parent's name
          <input value={parentName} onChange={(e) => setParentName(e.target.value)} />
        </label>
        <label className="field">
          Parent contact
          <input value={parentContact} onChange={(e) => setParentContact(e.target.value)} />
        </label>
      </div>

      <label className="field">
        Dietary restrictions
        <div className="chips" style={{ marginTop: 6 }}>
          {DIETARY_CHOICES.map((d) => (
            <span key={d} className={`chip ${dietary.includes(d) ? "on" : ""}`} onClick={() => toggleDiet(d)}>
              {d}
            </span>
          ))}
        </div>
      </label>

      <label className="field" style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <input
          type="checkbox"
          style={{ width: "auto" }}
          checked={showToFriends}
          onChange={(e) => setShowToFriends(e.target.checked)}
        />
        Let friends see when {kid.name} is looking for a playdate or can host
      </label>

      <button className="btn" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
      {saved && <span style={{ marginLeft: 12, color: "#16a34a", fontWeight: 700 }}>Saved ✓</span>}
    </form>
  );
}
