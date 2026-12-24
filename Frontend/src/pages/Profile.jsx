import { useAuth } from "../AuthContext.jsx";
import { useState } from "react";
import { useToast } from "../Toast.jsx";
import { api } from "../api.js";

export default function Profile() {
  const { user, updateUser } = useAuth();
const notify = useToast();
const [editing, setEditing] = useState(false);
const [busy, setBusy] = useState(false);
const [form, setForm] = useState({ name: "", mobile: "" });

const startEdit = () => {
  setForm({ name: user.name || "", mobile: user.mobile || "" });
  setEditing(true);
};

const save = async (e) => {
  e.preventDefault();
  const name = form.name.trim();
  const mobile = form.mobile.trim();
  if (!name) return notify("Name is required", "error");
  setBusy(true);
  try {
    await api("/profile", { method: "PUT", body: { name, mobile: mobile || undefined } });
    updateUser({ name, mobile: mobile || user.mobile });
    notify("Profile saved");
    setEditing(false);
  } catch (err) {
    notify(err.message, "error");
  } finally {
    setBusy(false);
  }
};

  if (!user) {
    return (
      <div className="page">
        <p>Please log in to view your profile.</p>
      </div>
    );
  }

  const name = user.name || "User";
  const role = user.role || "Not specified";
  if (editing) {
  return (
    <div className="page" style={{ maxWidth: "850px", margin: "0 auto" }}>
      <h1>Edit profile</h1>
      <form className="card form-grid" onSubmit={save}>
        <label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input value={user.email || ""} disabled /></label>
        <label>Phone number<input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></label>
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn teal" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
          <button type="button" className="btn ghost" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

  return (
    <div
      className="page"
      style={{
        maxWidth: "850px",
        margin: "0 auto",
      }}
    >
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ color: "#0f2a43", marginBottom: "6px" }}>
          My Profile
        </h1>
        <p style={{ color: "#718096", margin: 0 }}>
          View your personal account information.
        </p>
      </div>

      <div
        className="card"
        style={{
          padding: "30px",
          borderRadius: "14px",
          border: "1px solid #e5ebf0",
          boxShadow: "0 4px 18px rgba(15,42,67,0.06)",
          background: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            paddingBottom: "25px",
            borderBottom: "1px solid #e8edf2",
            marginBottom: "25px",
          }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              minWidth: "72px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#0f2a43",
              color: "#ffffff",
              fontSize: "30px",
              fontWeight: "600",
            }}
          >
            {name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2
              style={{
                margin: "0 0 8px",
                color: "#0f2a43",
                fontSize: "23px",
              }}
            >
              {name}
            </h2>

            <span
              style={{
                display: "inline-block",
                padding: "5px 13px",
                borderRadius: "20px",
                background: "#eaf1f7",
                color: "#123a5c",
                fontSize: "13px",
                fontWeight: "600",
                textTransform: "capitalize",
              }}
            >
              {role}
            </span>
          </div>
          <button type="button" className="btn teal" style={{ marginLeft: "auto" }} onClick={startEdit}>
            Edit
          </button>
        </div>

        <h3
          style={{
            color: "#0f2a43",
            fontSize: "17px",
            marginBottom: "20px",
          }}
        >
          Account Information
        </h3>

        <div
          className="profile-details"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
          }}
        >
          <div
            style={{
              background: "#f5f8fb",
              padding: "18px",
              borderRadius: "10px",
            }}
          >
            <strong style={{ color: "#718096", fontSize: "12px" }}>
              FULL NAME
            </strong>
            <p style={{ color: "#0f2a43", fontWeight: "600", marginBottom: 0 }}>
              {name}
            </p>
          </div>

          <div
            style={{
              background: "#f5f8fb",
              padding: "18px",
              borderRadius: "10px",
            }}
          >
            <strong style={{ color: "#718096", fontSize: "12px" }}>
              EMAIL ADDRESS
            </strong>
            <p
              style={{
                color: "#0f2a43",
                fontWeight: "600",
                marginBottom: 0,
                overflowWrap: "anywhere",
              }}
            >
              {user.email || "Not available"}
            </p>
          </div>

          <div style={{ background: "#f5f8fb", padding: "18px", borderRadius: "10px" }}>
            <strong style={{ color: "#718096", fontSize: "12px" }}>PHONE NUMBER</strong>
            <p style={{ color: "#0f2a43", fontWeight: "600", marginBottom: 0 }}>
              {user.mobile || "Not added"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
