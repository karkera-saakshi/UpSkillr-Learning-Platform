import { useState } from "react";
import { useAuth } from "../../AuthContext.jsx";
import { useToast } from "../../Toast.jsx";
import { api } from "../../api.js";

export default function InstructorProfile() {
  const { user, updateUser } = useAuth();
  const notify = useToast();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Fill the form with the latest saved values each time Edit is clicked
  const startEdit = () => {
    setF({ name: user.name || "", mobile: user.mobile || "", headline: user.headline || "", expertise: user.expertise || "", bio: user.bio || "" });
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return notify("Name is required", "error");
    setBusy(true);
    try {
      await api("/profile", { method: "PUT", body: { name: f.name.trim(), mobile: f.mobile.trim() || undefined } });
      updateUser({ ...f, name: f.name.trim(), mobile: f.mobile.trim() || user.mobile });
      notify("Profile saved");
      setEditing(false);
    } catch (err) { notify(err.message, "error"); } finally { setBusy(false); }
  };

  if (editing) {
    return (
      <>
        <h1>Edit profile</h1>
        <form className="card form-grid" onSubmit={save}>
          <label>Full name<input value={f.name} onChange={set("name")} /></label>
          <label>Email<input value={user.email} disabled /></label>
          <label>Phone<input value={f.mobile} onChange={set("mobile")} /></label>
          <label>Headline<input value={f.headline} onChange={set("headline")} placeholder="e.g. Senior Java developer and trainer" /></label>
          <label>Areas of expertise<input value={f.expertise} onChange={set("expertise")} placeholder="Java, Spring Boot, Microservices" /></label>
          <label>About you<textarea rows={4} value={f.bio} onChange={set("bio")} maxLength={600} /></label>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn teal" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
            <button type="button" className="btn ghost" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      </>
    );
  }

    return (
    <>
      <h1>My Profile</h1>
      <div className="card">
        <div style={{ display: "flex", alignItems: "flex-start", flexWrap: "wrap", gap: 18 }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", display: "grid", placeItems: "center", background: "#226192", color: "#fff", fontSize: 30, fontWeight: 600 }}>
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 200, overflowWrap: "anywhere" }}>
            <h2 style={{ fontSize: 26 }}>{user.name}</h2>
            {user.headline && <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>{user.headline}</div>}
            {user.bio && <div style={{ fontSize: 14, marginTop: 6, whiteSpace: "pre-line" }}>{user.bio}</div>}
            <div style={{ marginTop: 20, display: "grid", gap: 8 }}>
              <div><strong>Email:</strong> {user.email}</div>
              {user.mobile && <div><strong>Phone number:</strong> {user.mobile}</div>}
              {user.expertise && <div><strong>Areas of expertise:</strong> {user.expertise}</div>}
            </div>
          </div>
          <button type="button" className="btn teal" onClick={startEdit}>Edit</button>
        </div>
      </div>
    </>
  );
}