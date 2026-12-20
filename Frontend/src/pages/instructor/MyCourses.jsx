import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../Toast.jsx";
import { courses } from "../../courseApi.js";

export default function MyCourses() {
  const notify = useToast();
  const [list, setList] = useState(null);
  const load = () => courses.mine().then(setList).catch((e) => { notify(e.message, "error"); setList([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line

  const publish = async (c) => {
    try { await courses.publish(c._id); notify("Course published"); load(); } catch (e) { notify(e.message, "error"); }
  };
  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.name}" and all its lessons? This cannot be undone.`)) return;
    try { await courses.remove(c._id); notify("Course deleted"); load(); } catch (e) { notify(e.message, "error"); }
  };

  if (!list) return <p className="muted">Loading courses…</p>;
  return (
    <>
      <div className="row wrap">
        <h1>Upload course</h1>
        <Link className="btn teal" to="/instructor/courses/new">＋ New course</Link>
      </div>
      {list.length === 0 && <div className="card empty"><h2>No courses yet</h2><p className="muted">Create your first course, then add lessons, resources and tests to it.</p></div>}
      <div className="grid-3">
        {list.map((c) => (
          <article className="card c-card" key={c._id}>
            <div className="thumb" style={c.image ? { backgroundImage: `url(${c.image})` } : undefined} />
            <div className="row">
              <span className={`badge ${(c.level || "").toLowerCase()}`}>{c.level}</span>
              <span className={`badge ${c.status === "published" ? "completed" : "intermediate"}`}>{c.status === "published" ? "Published" : "Draft"}</span>
            </div>
            <h3>{c.name}</h3>
            <p className="muted small">{c.lessons?.length || 0} lessons · {c.resources?.length || 0} resources · {c.assessments?.length || 0} tests</p>
            <div className="c-actions">
              <Link className="btn teal" to={`/instructor/courses/${c._id}`}>Manage</Link>
              {c.status !== "published" && <button className="btn ghost" onClick={() => publish(c)}>Publish</button>}
              <button className="btn ghost" onClick={() => remove(c)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
