import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../Toast.jsx";
import { courses, fileUrl } from "../../courseApi.js";

export default function Tests() {
  const notify = useToast();
  const [list, setList] = useState(null);
  const [cid, setCid] = useState("");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => courses.mine().then((l) => { setList(l); setCid((c) => c || l[0]?._id || ""); }).catch((e) => { notify(e.message, "error"); setList([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line

  if (!list) return <p className="muted">Loading tests…</p>;
  if (list.length === 0) return <div className="card empty"><h2>Create a course first</h2><p className="muted">Tests belong to a course. <Link className="link" to="/instructor/courses/new">Upload your first course</Link>.</p></div>;

  const course = list.find((c) => c._id === cid);
    const del = async (a, i) => {
    if (!window.confirm(`Delete "${a.title}"? Any uploaded file will also be removed from storage.`)) return;
    try { await courses.deleteTest(cid, a._id ?? i); notify("Test deleted"); load(); } catch (err) { notify(err.message, "error"); }
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return notify("Give the test a title", "error");
    if (!file && !link.trim()) return notify("Upload a file or paste a link", "error");
    setBusy(true);
    try {
      await courses.addTest(cid, title.trim(), link.trim(), file);
      notify("Test added");
      setTitle(""); setLink(""); setFile(null); e.target.reset(); load();
    } catch (err) { notify(err.message, "error"); } finally { setBusy(false); }
  };

  return (
    <>
      <h1>Tests</h1>
      <div className="two ins-cols">
        <form className="card form-grid" onSubmit={submit}>
          <h2>Add a test</h2>
          <label>Course<select value={cid} onChange={(e) => setCid(e.target.value)}>{list.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></label>
          <label>Test title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Module 1 quiz" /></label>
          <label>Test file (optional if you add a link)<input type="file" onChange={(e) => setFile(e.target.files[0] || null)} /></label>
          <label>Test link (optional if you add a file)<input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://forms.gle/…" /></label>
          <div><button className="btn teal" disabled={busy}>{busy ? "Adding…" : "Add test"}</button></div>
        </form>

        <section className="card">
          <h2>Tests in {course?.name}</h2>
          {(course?.assessments || []).length === 0 && <p className="muted">No tests added to this course yet.</p>}
          {(course?.assessments || []).map((a, i) => (
            <div className="item-row" key={a._id || i}>
              <b>{a.title}</b>
              <span className="c-actions" style={{ margin: 0 }}>
                <a className="link small" target="_blank" rel="noreferrer" href={a.link || fileUrl(a.fileUrl)}>{a.link ? "Open link" : "Open file"}</a>
                <button type="button" className="btn ghost" onClick={() => del(a, i)}>Delete</button>
              </span>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
