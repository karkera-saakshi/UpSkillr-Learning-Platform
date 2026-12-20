
import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext.jsx";

const defaultPreferences = {
  theme: "light",
  learningGoal: "1 hour daily",
  emailNotifications: true,
  preferredCategories: [],
  language: "English",
};

const learningGoalLabels = {
  "30 minutes daily": {
    English: "30 minutes daily",
    Hindi: "रोज़ाना 30 मिनट",
    Marathi: "दररोज 30 मिनिटे",
  },
  "1 hour daily": {
    English: "1 hour daily",
    Hindi: "रोज़ाना 1 घंटा",
    Marathi: "दररोज 1 तास",
  },
  "2 hours daily": {
    English: "2 hours daily",
    Hindi: "रोज़ाना 2 घंटे",
    Marathi: "दररोज 2 तास",
  },
};

export default function UserPreferences() {
  const { t } = useAuth();

  const [preferences, setPreferences] = useState(defaultPreferences);
  const [categories, setCategories] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const response = await api("/courses/preferences");
        const data = response.data || defaultPreferences;

        setPreferences({
          ...defaultPreferences,
          ...data,
        });

        setCategories((data.preferredCategories || []).join(", "));
      } catch (err) {
        setError(err.message || "Unable to load preferences.");
      } finally {
        setLoading(false);
      }
    };

    loadPreferences();
  }, []);

  useEffect(() => {
    if (!message) return;

    const timeout = setTimeout(() => {
      setMessage("");
    }, 3000);

    return () => clearTimeout(timeout);
  }, [message]);

  const updatePreference = (field, value) => {
    setPreferences((current) => ({
      ...current,
      [field]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    const updatedPreferences = {
      ...preferences,
      preferredCategories: categories
        .split(",")
        .map((category) => category.trim())
        .filter(Boolean),
    };

    try {
      const response = await api("/courses/preferences", {
        method: "PUT",
        body: updatedPreferences,
      });

      const saved = {
        ...defaultPreferences,
        ...(response.data || updatedPreferences),
      };

      setPreferences(saved);
      setCategories(saved.preferredCategories.join(", "));
      setMessage("saved");

      window.dispatchEvent(
        new CustomEvent("preferencesUpdated", {
          detail: saved,
        })
      );
    } catch (err) {
      setError(err.message || "Unable to save preferences.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <p>{t("loading")}</p>
      </div>
    );
  }

  return (
    <div className="page preferences-page">
      <div className="preferences-header">
        <div>
          <h1>{t("preferences")}</h1>
          <p>{t("customize")}</p>
        </div>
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
              <select
                className="preferences-control"
                value={preferences.theme}
                onChange={(event) =>
                  updatePreference("theme", event.target.value)
                }
              >
                <option value="light">{t("light")}</option>
                <option value="dark">{t("dark")}</option>
              </select>
            </label>
          </div>

          <div className="preferences-card">
            <div className="preferences-card-title">
              <span className="preferences-icon">◷</span>
              <h3>{t("learningGoal")}</h3>
            </div>

            <label className="preferences-field">
              <span>{t("learningGoal")}</span>
              <select
                className="preferences-control"
                value={preferences.learningGoal}
                onChange={(event) =>
                  updatePreference("learningGoal", event.target.value)
                }
              >
                {Object.keys(learningGoalLabels).map((goal) => (
                  <option key={goal} value={goal}>
                    {learningGoalLabels[goal][preferences.language]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="preferences-card">
            <div className="preferences-card-title">
              <span className="preferences-icon">✉</span>
              <h3>{t("notifications")}</h3>
            </div>

            <label className="preferences-toggle">
              <span>{t("receiveNotifications")}</span>
              <input
                type="checkbox"
                checked={preferences.emailNotifications}
                onChange={(event) =>
                  updatePreference(
                    "emailNotifications",
                    event.target.checked
                  )
                }
              />
              <span className="preferences-switch"></span>
            </label>
          </div>

          <div className="preferences-card">
            <div className="preferences-card-title">
              <span className="preferences-icon">▤</span>
              <h3>{t("categories")}</h3>
            </div>

            <p className="preferences-description">
              {t("categoriesHint")}
            </p>

            <input
              className="preferences-control"
              type="text"
              value={categories}
              onChange={(event) => {
                setCategories(event.target.value);
                setMessage("");
                setError("");
              }}
              placeholder="Web Development, Java, AI"
            />
          </div>

          <div className="preferences-card">
            <div className="preferences-card-title">
              <span className="preferences-icon">文</span>
              <h3>{t("language")}</h3>
            </div>

            <label className="preferences-field">
              <span>{t("preferredLanguage")}</span>
              <select
                className="preferences-control"
                value={preferences.language}
                onChange={(event) =>
                  updatePreference("language", event.target.value)
                }
              >
                <option value="English">English</option>
                <option value="Hindi">हिन्दी</option>
                <option value="Marathi">मराठी</option>
              </select>
            </label>
          </div>
        </div>

        {message && (
          <div className="toasts">
            <div className="toast">{t(message)}</div>
          </div>
        )}

        {error && <p className="warn">{error}</p>}

        <div className="preferences-actions">
          <button
            className="btn teal"
            type="submit"
            disabled={saving}
          >
            {saving ? t("saving") : t("save")}
          </button>
        </div>
      </form>
    </div>
  );
}
