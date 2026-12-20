import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useToast } from "../../Toast.jsx";
import { courses, fileUrl } from "../../courseApi.js";
import { timeAgo } from "../../qaApi.js";

const TABS = [["details", "Course details"], ["lessons", "Lessons"], ["resources", "Resources"], ["reviews", "Reviews"]];
// const LEVELS = ["beginner", "intermediate", "advanced"]; // change if your Course schema uses other values
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
export default function CourseEditor() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const nav = useNavigate();
  const notify = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "details";
  const [course, setCourse] = useState(isNew ? {} : null);

  // backend has no "get one course" endpoint, so we load my-courses and pick this one
  const load = () => courses.mine().then((l) => {
    const c = l.find((x) => x._id === id);
    if (!c) { notify("Course not found", "error"); nav("/instructor/courses"); } else setCourse(c);
  }).catch((e) => notify(e.message, "error"));
  useEffect(() => { if (!isNew) load(); }, [id]); // eslint-disable-line

  if (!course) return <p className="muted">Loading course…</p>;

  const publish = async () => {
    try { await courses.publish(id); notify("Course published"); load(); } catch (e) { notify(e.message, "error"); }
  };

  return (
    <>
      <Link className="link small back" to="/instructor/courses">← All courses</Link>
      <div className="row wrap">
        <h1>{isNew ? "New course" : course.name}</h1>
        {!isNew && course.status !== "published" && <button className="btn teal" onClick={publish}>Publish course</button>}
        {!isNew && course.status === "published" && <span className="badge completed">Published</span>}
      </div>

      {isNew ? <Details course={course} isNew nav={nav} notify={notify} /> : (
        <>
          <div className="chips" role="tablist">
            {TABS.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={`chip ${tab === k ? "on" : ""}`} onClick={() => setParams({ tab: k })}>{l}</button>
            ))}
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            {tab === "details" && <Details course={course} nav={nav} notify={notify} reload={load} />}
            {tab === "lessons" && <Content kind="lessons" course={course} notify={notify} reload={load} />}
            {tab === "resources" && <Content kind="resources" course={course} notify={notify} reload={load} />}
            {tab === "reviews" && <Reviews id={id} />}
          </div>
        </>
      )}
    </>
  );
}

function Details({ course, isNew, nav, notify, reload }) {
  const [f, setF] = useState({ name: course.name || "", description: course.description || "", level: course.level || "Beginner", image: course.image || "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim() || !f.description.trim()) return notify("Course name and description are required", "error");
    setBusy(true);
    try {
      if (isNew) {
        const c = await courses.create({ ...f, status: "draft" });
        notify("Course created. Now add your lessons.");
        nav(`/instructor/courses/${c._id}?tab=lessons`);
      } else {
        await courses.edit(course._id, f);
        notify("Course updated");
        reload();
      }
    } catch (err) { notify(err.message, "error"); } finally { setBusy(false); }
  };

  const body = (
    <form className="form-grid" onSubmit={submit}>
      <label>Course name<input value={f.name} onChange={set("name")} placeholder="e.g. Core Java Fundamentals" /></label>
      <label>Course details<textarea rows={5} value={f.description} onChange={set("description")} placeholder="What will students learn? Who is it for?" /></label>
      <label>Level
        {/* <select value={f.level} onChange={set("level")}>{LEVELS.map((l) => <option key={l} value={l}>{l[0].toUpperCase() + l.slice(1)}</option>)}</select> */}
        <select value={f.level} onChange={set("level")}>{LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
      </label>
      <label>Cover image URL (optional)<input type="url" value={f.image} onChange={set("image")} placeholder="https://…" /></label>
      <div><button className="btn teal" disabled={busy}>{busy ? "Saving…" : isNew ? "Create course and continue" : "Save changes"}</button></div>
    </form>
  );
  return isNew ? <div className="card">{body}</div> : body;
}

const KIND = {
  lessons: { one: "lesson", field: "Video file", accept: "video/*", url: "videoUrl", add: courses.addLesson },
  resources: { one: "resource", field: "PDF file", accept: "application/pdf", url: "fileUrl", add: courses.addResource },
};

function Content({ kind, course, notify, reload }) {
  const k = KIND[kind];
  const items = course[kind] || [];
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return notify(`Give the ${k.one} a title`, "error");
    if (!file) return notify(`Choose a ${k.field.toLowerCase()} to upload`, "error");
    setBusy(true);
    try {
      await k.add(course._id, title.trim(), file);
      notify(`${k.one[0].toUpperCase() + k.one.slice(1)} uploaded`);
      setTitle(""); setFile(null); e.target.reset(); reload();
    } catch (err) { notify(err.message, "error"); } finally { setBusy(false); }
  };
    const del = async (l, i) => {
    if (!window.confirm(`Delete "${l.title}"? The file will also be removed from storage.`)) return;
    try {
      if (kind === "lessons") await courses.deleteLesson(course._id, l._id);
      else await courses.deleteResource(course._id, l._id ?? i); // older items have no _id, so use their position
      notify(`${k.one[0].toUpperCase() + k.one.slice(1)} deleted`);
      reload();
    } catch (err) { notify(err.message, "error"); }
  };

  return (
    <>
      <form className="form-grid" onSubmit={submit}>
        <h2>Add a {k.one}</h2>
        <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label>{k.field}<input type="file" accept={k.accept} onChange={(e) => setFile(e.target.files[0] || null)} /></label>
        <div><button className="btn teal" disabled={busy}>{busy ? "Uploading… please wait" : `Upload ${k.one}`}</button></div>
      </form>
      <h2 style={{ marginTop: 28 }}>Uploaded {kind} ({items.length})</h2>
      {items.length === 0 && <p className="muted">Nothing uploaded yet.</p>}
      {items.map((l, i) => (
        <div className="item-row" key={l._id || i}>
          <span><b>{kind === "lessons" ? `${i + 1}. ` : ""}{l.title}</b></span>
          <span className="c-actions" style={{ margin: 0 }}>
            <a className="link small" href={fileUrl(l[k.url])} target="_blank" rel="noreferrer">Open</a>
            {<button type="button" className="btn ghost" onClick={() => del(l, i)}>Delete</button>}
          </span>
        </div>
      ))}
    </>
  );
}

function Reviews({ id }) {
  const [list, setList] = useState(null);
  useEffect(() => { courses.reviews(id).then(setList); }, [id]);
  if (!list) return <p className="muted">Loading reviews…</p>;
  const avg = list.length ? (list.reduce((n, r) => n + (r.rating || 0), 0) / list.length).toFixed(1) : null;
  return (
    <>
      <div className="row"><h2>Student reviews</h2>{avg && <span><b>{avg}</b> <span className="stars">★</span> <span className="muted small">({list.length})</span></span>}</div>
      {list.length === 0 && <p className="muted">No reviews yet. When learners review this course, their comments appear here.</p>}
      {list.map((r) => (
        <div className="review" key={r._id}>
          <div className="row"><b>{r.user?.name || "Student"}</b><span className="muted small">{r.createdAt && timeAgo(r.createdAt)}</span></div>
          {r.rating > 0 && <span className="stars" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>}
          <p>{r.comment}</p>
        </div>
      ))}
    </>
  );
}
