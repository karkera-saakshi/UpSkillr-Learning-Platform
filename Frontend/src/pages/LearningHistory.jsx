
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext.jsx";

export default function LearningHistory() {
  const { t } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await api("/courses/history");
        setHistory(response.data || []);
      } catch (err) {
        setError(err.message || "Unable to load learning history.");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  if (loading) {
    return (
      <div className="page">
        <p>{t("loading")}</p>
      </div>
    );
  }

  if (error) {
    return <div className="page"><p>{error}</p></div>;
  }

  return (
    <div className="page">
      <h1>{t("learningHistoryTitle")}</h1>
      <p>{t("trackLearning")}</p>

      {history.length === 0 ? (
        <div className="card">
          <h3>{t("noHistory")}</h3>
          <p>{t("enrolledCoursesAppear")}</p>
          <Link to="/courses">{t("browseCoursesButton")}</Link>
        </div>
      ) : (
        <div className="grid">
          {history.map((item) => (
            <div className="card" key={item.enrolmentId}>
              {item.course.image && (
                <img
                  src={item.course.image}
                  alt={item.course.name}
                  style={{
                    width: "100%",
                    maxHeight: "180px",
                    objectFit: "cover",
                  }}
                />
              )}

              <h3>{item.course.name}</h3>
              <p>{item.course.description}</p>

              <p>
                {t("level")}: {item.course.level || t("notSpecified")}
              </p>

              <p>
                {t("progress")}: {item.completedLessons} / {item.totalLessons} {t("lessons")}
              </p>

              <div
                style={{
                  background: "#e5e7eb",
                  height: "8px",
                  borderRadius: "8px",
                }}
              >
                <div
                  style={{
                    background: "#2563eb",
                    width: `${item.percentage}%`,
                    height: "8px",
                    borderRadius: "8px",
                  }}
                />
              </div>

              <p>{item.percentage}% {t("completed")}</p>

              <p>
                {t("status")}: {item.status}
              </p>

              <p>
                {t("enrolledDate")}:{" "}
                {item.enrolledAt
                  ? new Date(item.enrolledAt).toLocaleDateString()
                  : t("notAvailable")}
              </p>

              <Link to={`/learn/${item.course._id}`}>
                {t("openCourse")}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
