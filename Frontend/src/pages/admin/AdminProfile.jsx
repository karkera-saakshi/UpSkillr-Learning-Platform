import { useState } from "react";
import { useAuth } from "../../AuthContext.jsx";
import { useToast } from "../../Toast.jsx";
import { api } from "../../api.js";

export default function AdminProfile() {
  const { user, updateUser } = useAuth();
  const notify = useToast();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");

  const startEdit = () => {
    setName(user.name || "");
    setMobile(user.mobile || "");
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!name.trim()) return notify("Name is required", "error");
    setBusy(true);
    try {
      await api("/profile", { method: "PUT", body: { name: name.trim(), mobile: mobile.trim() || undefined } });
      updateUser({ name: name.trim(), mobile: mobile.trim() || user.mobile });
      notify("Profile saved");
      setEditing(false);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <>
        <h1>Edit profile</h1>
        <form className="card form-grid" onSubmit={save}>
          <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>Email<input value={user.email} disabled /></label>
          <label>Phone number<input value={mobile} onChange={(e) => setMobile(e.target.value)} /></label>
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
            {(user.name || "A").charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 200, overflowWrap: "anywhere" }}>
            <h2 style={{ fontSize: 26 }}>{user.name}</h2>
            <div style={{ marginTop: 16, display: "grid", gap: 8 }}>
              <div>{user.email}</div>
              {user.mobile && <div><strong>Phone number:</strong> {user.mobile}</div>}
            </div>
          </div>
          <button type="button" className="btn teal" onClick={startEdit}>Edit</button>
        </div>
      </div>
    </>
  );
}