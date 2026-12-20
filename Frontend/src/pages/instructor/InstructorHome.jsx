
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../Toast.jsx";
import { courses } from "../../courseApi.js";

export default function InstructorHome() {
  const notify = useToast();
  const [list, setList] = useState(null);

  useEffect(() => {
    courses.mine()
      .then(setList)
      .catch((e) => {
        notify(e.message, "error");
        setList([]);
      });
  }, []);

  if (!list) return <p className="muted">Loading your courses…</p>;

  const published = list.filter((c) => c.status === "published").length;
  const lessons = list.reduce(
    (n, c) => n + (c.lessons?.length || 0),
    0
  );

  return (
    <>
      <div className="stats">
        <div className="card stat">
          <b>{list.length}</b>
          <span>Courses</span>
        </div>

        <div className="card stat">
          <b>{published}</b>
          <span>Published</span>
        </div>

        <div className="card stat">
          <b>{lessons}</b>
          <span>Lessons uploaded</span>
        </div>
      </div>

      <section className="card">
        <div className="row">
          <h2>Your courses</h2>
          <Link className="link small" to="/instructor/courses">
            Manage all
          </Link>
        </div>

        {list.length === 0 && (
          <p className="muted">
            You haven't uploaded a course yet. Start with{" "}
            <Link className="link" to="/instructor/courses/new">
              Upload new course
            </Link>.
          </p>
        )}

        {list.slice(0, 5).map((c) => (
          <div className="item-row" key={c._id}>
            <div>
              <Link to={`/instructor/courses/${c._id}`}>
                <strong>{c.name}</strong>
              </Link>

              <div className="muted small">
                {c.lessons?.length || 0} lessons ·{" "}
                {c.resources?.length || 0} resources ·{" "}
                {c.assessments?.length || 0} tests
              </div>
            </div>

            <span
              className={`badge ${
                c.status === "published" ? "completed" : "intermediate"
              }`}
            >
              {c.status === "published" ? "Published" : "Draft"}
            </span>
          </div>
        ))}
      </section>
    </>
  );
}
