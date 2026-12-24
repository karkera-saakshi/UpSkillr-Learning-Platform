import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import { useToast } from "../Toast.jsx";
import { api } from "../api.js";

export default function RolePreferences() {
  const { theme, language, t } = useAuth();
  const notify = useToast();
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ theme, language });

  // Show the saved choice once it has loaded
  useEffect(() => setDraft({ theme, language }), [theme, language]);

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await api("/courses/preferences", { method: "PUT", body: draft });
      window.dispatchEvent(new CustomEvent("preferencesUpdated", { detail: response.data || draft }));
      notify(t("saved"));
    } catch (err) {
      notify(err.message || "Unable to save preferences.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page preferences-page">
      <div className="preferences-header">
        <h1>{t("preferences")}</h1>
      </div>

      <form onSubmit={handleSave}>
        <div className="preferences-grid">
          <div className="preferences-card">
            <div className="preferences-card-title">
              <span className="preferences-icon">◐</span>
              <h3>{t("appearance")}</h3>
            </div>

            <label className="preferences-field">
              <span>{t("theme")}</span>
              <select className="preferences-control" value={draft.theme} onChange={(e) => setDraft({ ...draft, theme: e.target.value })}>
                <option value="light">{t("light")}</option>
                <option value="dark">{t("dark")}</option>
              </select>
            </label>
          </div>

          <div className="preferences-card">
            <div className="preferences-card-title">
              <span className="preferences-icon">文</span>
              <h3>{t("language")}</h3>
            </div>

            <label className="preferences-field">
              <span>{t("preferredLanguage")}</span>
              <select className="preferences-control" value={draft.language} onChange={(e) => setDraft({ ...draft, language: e.target.value })}>
                <option value="English">English</option>
                <option value="Hindi">हिन्दी</option>
                <option value="Marathi">मराठी</option>
              </select>
            </label>
          </div>
        </div>

        <div className="preferences-actions">
          <button className="btn teal" type="submit" disabled={saving}>
            {saving ? t("saving") : t("save")}
          </button>
        </div>
      </form>
    </div>
  );
}