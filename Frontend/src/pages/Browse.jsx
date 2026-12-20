
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext.jsx";
import { useToast } from "../Toast.jsx";

export default function Browse() {
  const { user, t } = useAuth();
  const notify = useToast();
  const nav = useNavigate();
  const [params] = useSearchParams();

  const isLearner = user.role === "learner";
  const isAdmin = user.role === "admin";

  const [search, setSearch] = useState(params.get("search") || "");
  const [page, setPage] = useState(1);
  const [courses, setCourses] = useState([]);
  const [pages, setPages] = useState(1);
  const [enrolled, setEnrolled] = useState(new Set());
  const [saved, setSaved] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    if (!isLearner) return;

    api("/courses/dashboard")
      .then((d) =>
        setEnrolled(new Set(d.data.courses.map((c) => c.course._id)))
      )
      .catch(() => {});

    api("/courses/saved")
      .then((d) => setSaved(new Set((d.data || []).map((c) => c._id))))
      .catch(() => {});
  }, [isLearner]);

  useEffect(() => {
    setLoading(true);

    const timeout = setTimeout(() => {
      const endpoint = isAdmin ? "/admin/courses" : "/courses";

      api(
        `${endpoint}?search=${encodeURIComponent(search)}&page=${page}&limit=9`
      )
        .then((d) => {
          setCourses(d.data || []);
          setPages(d.pagination?.totalPages || 1);
        })
        .catch((e) => notify(e.message, "error"))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(timeout);
  }, [search, page, isAdmin]);

  const enrol = async (id) => {
    setBusyId(id);

    try {
      await api(`/courses/${id}/enrol`, { method: "POST" });
      setEnrolled((current) => new Set(current).add(id));
      notify(t("enrolledSuccessfully"));
    } catch (e) {
      if (e.status === 409) {
        setEnrolled((current) => new Set(current).add(id));
      }

      notify(e.message, e.status === 409 ? "success" : "error");
    } finally {
      setBusyId(null);
    }
  };

  const toggleSaved = async (id) => {
    setSavingId(id);

    try {
      if (saved.has(id)) {
        await api(`/courses/${id}/save`, { method: "DELETE" });

        setSaved((current) => {
          const updated = new Set(current);
          updated.delete(id);
          return updated;
        });

        notify(t("courseRemoved"));
      } else {
        await api(`/courses/${id}/save`, { method: "POST" });
        setSaved((current) => new Set(current).add(id));
        notify(t("courseSaved"));
      }
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setSavingId(null);
    }
  };

  const unpublishCourse = async (id) => {
    setBusyId(id);

    try {
      await api(`/admin/courses/${id}/unpublish`, {
        method: "PATCH",
      });

      setCourses((current) =>
        current.map((course) =>
          course._id === id
            ? { ...course, status: "unpublished" }
            : course
        )
      );

      notify("Course unpublished successfully.");
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <h1>{isAdmin ? "Manage Courses" : t("exploreCourses")}</h1>

      <input
        className="search"
        type="search"
        placeholder={t("searchCourses")}
        aria-label={t("searchCourses")}
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {loading ? (
        <p className="muted">{t("loadingCourses")}</p>
      ) : courses.length === 0 ? (
        <p className="muted">{t("noCoursesFound")}</p>
      ) : (
        <div className="grid">
          {courses.map((c) => (
            <article key={c._id} className="card course">
              <div
                className="thumb"
                style={
                  c.image
                    ? { backgroundImage: `url(${c.image})` }
                    : undefined
                }
              >
                {!c.image && c.name?.[0]}
              </div>

              <div className="body">
                <span
                  className={`badge ${
                    isAdmin ? c.status : (c.level || "").toLowerCase()
                  }`}
                >
                  {isAdmin ? c.status : c.level}
                </span>

                <h3>{c.name}</h3>

                <p className="muted clamp">{c.description}</p>

                <p className="small muted">
                  {t("by")} {c.instructor?.name || t("instructor")}
                </p>

                {isLearner && (
                  <>
                    <button
                      className="btn"
                      disabled={savingId === c._id}
                      onClick={() => toggleSaved(c._id)}
                    >
                      {savingId === c._id
                        ? t("updating")
                        : saved.has(c._id)
                          ? t("removeSaved")
                          : t("saveCourse")}
                    </button>

                    {enrolled.has(c._id) ? (
                      <button
                        className="btn"
                        onClick={() => nav(`/learn/${c._id}`)}
                      >
                        {t("continue")}
                      </button>
                    ) : (
                      <button
                        className="btn teal"
                        disabled={busyId === c._id}
                        onClick={() => enrol(c._id)}
                      >
                        {busyId === c._id
                          ? t("enrolling")
                          : t("enrol")}
                      </button>
                    )}
                  </>
                )}

                {isAdmin && c.status === "published" && (
                  <button
                    className="btn"
                    disabled={busyId === c._id}
                    onClick={() => unpublishCourse(c._id)}
                  >
                    {busyId === c._id
                      ? "Updating..."
                      : "Unpublish Course"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="pager">
          <button
            className="btn"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            {t("previous")}
          </button>

          <span>
            {t("page")} {page} {t("of")} {pages}
          </span>

          <button
            className="btn"
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
          >
            {t("next")}
          </button>
        </div>
      )}
    </>
  );
}
