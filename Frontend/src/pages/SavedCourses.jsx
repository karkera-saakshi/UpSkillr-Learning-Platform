
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext.jsx";

export default function SavedCourses() {
  const { t } = useAuth();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const loadSavedCourses = async () => {
      try {
        const response = await api("/courses/saved");
        setCourses(response.data || []);
      } catch (err) {
        setError(err.message || t("unableLoadSaved"));
      } finally {
        setLoading(false);
      }
    };

    loadSavedCourses();
  }, []);

  const removeSavedCourse = async (courseId) => {
    setRemovingId(courseId);
    setError("");

    try {
      await api(`/courses/${courseId}/save`, {
        method: "DELETE",
      });

      setCourses((current) =>
        current.filter((course) => course._id !== courseId)
      );
    } catch (err) {
      setError(err.message || t("unableRemoveSaved"));
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <p>{t("loadingSavedCourses")}</p>
      </div>
    );
  }

  if (error && courses.length === 0) {
    return (
      <div className="page">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>{t("savedCoursesTitle")}</h1>
      <p>{t("savedCoursesDescription")}</p>

      {error && <p className="warn">{error}</p>}

      {courses.length === 0 ? (
        <div className="card">
          <h3>{t("noSavedCourses")}</h3>
          <p>{t("savedCoursesAppear")}</p>
          <Link to="/courses">{t("browseCoursesButton")}</Link>
        </div>
      ) : (
        <div className="grid">
          {courses.map((course) => (
            <div className="card" key={course._id}>
              {course.image && (
                <img
                  src={course.image}
                  alt={course.name}
                  style={{
                    width: "100%",
                    maxHeight: "180px",
                    objectFit: "cover",
                  }}
                />
              )}

              <h3>{course.name}</h3>
              <p>{course.description}</p>

              <p>
                {t("level")}: {course.level || t("notSpecified")}
              </p>

              <Link to={`/learn/${course._id}`}>
                {t("openCourse")}
              </Link>

              <button
                type="button"
                disabled={removingId === course._id}
                onClick={() => removeSavedCourse(course._id)}
                style={{ marginLeft: "12px" }}
              >
                {removingId === course._id
                  ? t("removing")
                  : t("remove")}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
