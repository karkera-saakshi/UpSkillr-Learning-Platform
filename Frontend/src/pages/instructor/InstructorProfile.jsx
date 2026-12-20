import { useState } from "react";
import { useAuth } from "../../AuthContext.jsx";
import { useToast } from "../../Toast.jsx";
import { api } from "../../api.js";

// Instructor profile: no career-goals / interests questions, only teaching info.
export default function InstructorProfile() {
  const { user, updateUser } = useAuth();
  const notify = useToast();
  const [f, setF] = useState({ name: user.name || "", phone: user.phone || "", headline: user.headline || "", expertise: user.expertise || "", bio: user.bio || "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return notify("Name is required", "error");
    setBusy(true);
    try {
      // TODO: point this at your real profile-update endpoint
      try { await api("/auth/profile", { method: "PUT", body: f }); } catch (err) { if (err.status !== 404) throw err; }
      updateUser(f);
      notify("Profile saved");
    } catch (err) { notify(err.message, "error"); } finally { setBusy(false); }
  };

  return (
    <>
      <h1>Profile</h1>
      <form className="card form-grid" onSubmit={save}>
        <label>Full name<input value={f.name} onChange={set("name")} /></label>
        <label>Email<input value={user.email} disabled /></label>
        <label>Phone<input value={f.phone} onChange={set("phone")} /></label>
        <label>Headline<input value={f.headline} onChange={set("headline")} placeholder="e.g. Senior Java developer and trainer" /></label>
        <label>Areas of expertise<input value={f.expertise} onChange={set("expertise")} placeholder="Java, Spring Boot, Microservices" /></label>
        <label>About you<textarea rows={4} value={f.bio} onChange={set("bio")} maxLength={600} placeholder="Shown to learners on your courses" /></label>
        <div><button className="btn teal" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button></div>
      </form>
    </>
  );
}