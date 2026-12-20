
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useToast } from "../Toast.jsx";
import { useAuth } from "../AuthContext.jsx";

export function ProgressBar({ value }) {
  return (
    <div
      className="bar"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div style={{ width: `${value}%` }} />
    </div>
  );
}

export default function Dashboard() {
  const { t } = useAuth();
  const notify = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/courses/dashboard")
      .then((d) => setData(d.data))
      .catch((e) => {
        setError(e.message);
        notify(e.message, "error");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="muted">{t("loadingDashboard")}</p>;
  }

  if (error) {
    return (
      <p className="muted">
        {t("unableLoadDashboard")}: {error}
      </p>
    );
  }

  if (!data) {
    return <p>{t("noDashboardData")}</p>;
  }

  const { summary, courses } = data;

  return (
    <>
      <h1>{t("myLearningTitle")}</h1>

      <div className="stats">
        <div className="card stat">
          <b>{summary.totalCourses}</b>
          <span>{t("enrolled")}</span>
        </div>

        <div className="card stat">
          <b>{summary.inProgressCourses}</b>
          <span>{t("inProgress")}</span>
        </div>

        <div className="card stat">
          <b>{summary.completedCourses}</b>
          <span>{t("completed")}</span>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="card empty">
          <p>{t("noEnrolledCourses")}</p>
          <Link className="btn teal" to="/courses">
            {t("browseCoursesButton")}
          </Link>
        </div>
      ) : (
        <div className="grid">
          {courses.map((c) => (
            <article key={c.enrolmentId} className="card course">
              <div
                className="thumb"
                style={
                  c.course.image
                    ? { backgroundImage: `url(${c.course.image})` }
                    : undefined
                }
              >
                {!c.course.image && c.course.name[0]}
              </div>

              <div className="body">
                <span className={`badge ${c.status}`}>
                  {c.status === "completed"
                    ? t("completedStatus")
                    : t("inProgress")}
                </span>

                <h3>{c.course.name}</h3>

                <ProgressBar value={c.percentage} />

                <p className="small muted">
                  {c.completedLessons}/{c.totalLessons} {t("lessons")} · {c.percentage}%
                </p>

                <Link className="btn teal" to={`/learn/${c.course._id}`}>
                  {c.status === "completed"
                    ? t("review")
                    : t("continue")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
