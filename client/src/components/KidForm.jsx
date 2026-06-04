import { useState } from "react";
import { api } from "../api";
import { AVATAR_CHOICES, DIETARY_CHOICES } from "../constants";

export default function KidForm({ onSaved }) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [avatar, setAvatar] = useState(AVATAR_CHOICES[0]);
  const [parentName, setParentName] = useState("");
  const [parentContact, setParentContact] = useState("");
  const [dietary, setDietary] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleDiet(d) {
    setDietary((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !parentName.trim()) {
      setError("Child name and parent name are required.");
      return;
    }
    setSaving(true);
    try {
      const kid = await api.createKid({
        name: name.trim(),
        age: age ? Number(age) : null,
        avatar,
        parentName: parentName.trim(),
        parentContact: parentContact.trim() || null,
        dietary,
      });
      onSaved(kid);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <label className="field">
        Pick an avatar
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
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ava" />
        </label>
        <label className="field" style={{ maxWidth: 120 }}>
          Age
          <input type="number" min="0" max="18" value={age} onChange={(e) => setAge(e.target.value)} />
        </label>
      </div>

      <div className="row">
        <label className="field">
          Parent's name
          <input value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="e.g. Priya" />
        </label>
        <label className="field">
          Parent contact (optional)
          <input value={parentContact} onChange={(e) => setParentContact(e.target.value)} placeholder="phone / email" />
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

      {error && <p style={{ color: "#b91c1c", fontSize: "0.85rem" }}>{error}</p>}
      <button className="btn" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
