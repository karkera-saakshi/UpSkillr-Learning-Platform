import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useToast } from "../../Toast.jsx";
import { DEMO, qa, timeAgo } from "../../qaApi.js";

const FILTERS = [["all", "All"], ["pending", "Pending"], ["answered", "Answered"]];

export default function Questions() {
  const { id } = useParams();
  const nav = useNavigate();
  const notify = useToast();
  const [params, setParams] = useSearchParams();
  const filter = params.get("f") || "all";
  const [items, setItems] = useState(null);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("all");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => qa.list().then(setItems).catch((e) => { notify(e.message, "error"); setItems([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line
  useEffect(() => setText(""), [id]);

  const courses = useMemo(() => [...new Set((items || []).map((q) => q.course))], [items]);
  const shown = useMemo(() => {
    const s = query.trim().toLowerCase();
    return (items || [])
      .filter((q) => filter === "all" || q.status === filter)
      .filter((q) => course === "all" || q.course === course)
      .filter((q) => !s || [q.title, q.body, q.student.name].some((t) => t.toLowerCase().includes(s)))
      .sort((a, b) => (a.status === b.status ? new Date(b.createdAt) - new Date(a.createdAt) : a.status === "pending" ? -1 : 1));
  }, [items, filter, course, query]);

  if (!items) return <p className="muted">Loading questions…</p>;

  const selected = items.find((q) => q.id === id);
  const pendingCount = items.filter((q) => q.status === "pending").length;
  const replace = (q) => setItems((all) => all.map((x) => (x.id === q.id ? q : x)));

  const send = async (e) => {
    e?.preventDefault();
    const body = text.trim();
    if (body.length < 2) return notify("Write a reply first", "error");
    setBusy(true);
    try {
      replace(await qa.reply(selected.id, body));
      setText("");
      notify("Reply sent to the student");
    } catch (err) { notify(err.message, "error"); } finally { setBusy(false); }
  };

  const toggle = async () => {
    const status = selected.status === "pending" ? "answered" : "pending";
    try {
      replace(await qa.setStatus(selected.id, status));
      notify(status === "answered" ? "Marked as resolved" : "Reopened");
    } catch (err) { notify(err.message, "error"); }
  };

  const simulate = async () => { const q = await qa.simulate(); await load(); nav(`/instructor/questions/${q.id}`); notify("Sample student question added"); };

  return (
    <>
      <div className="row wrap">
        <h1>Student questions <span className="badge">{pendingCount} pending</span></h1>
        {DEMO && <button className="btn ghost" onClick={simulate}>＋ Simulate new student question</button>}
      </div>

      <div className={`qa ${selected ? "has-sel" : ""}`}>
        <aside className="qa-list card">
          <input className="search" type="search" placeholder="Search questions or students…" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="chips" role="tablist">
            {FILTERS.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={filter === k} className={`chip ${filter === k ? "on" : ""}`}
                onClick={() => setParams(k === "all" ? {} : { f: k })}>{l}</button>
            ))}
          </div>
          <select aria-label="Filter by course" value={course} onChange={(e) => setCourse(e.target.value)}>
            <option value="all">All courses</option>
            {courses.map((c) => <option key={c}>{c}</option>)}
          </select>

          <ul className="q-items">
            {shown.length === 0 && <li className="muted small center">No questions match.</li>}
            {shown.map((q) => (
              <li key={q.id}>
                <Link to={`/instructor/questions/${q.id}${params.toString() ? "?" + params : ""}`} className={`q-item ${q.id === id ? "active" : ""}`}>
                  <span className={`status-dot ${q.status}`} title={q.status} />
                  <span className="q-text">
                    <strong className="clamp">{q.title}</strong>
                    <span className="muted small">{q.student.name} · {timeAgo(q.createdAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <section className="qa-detail card" aria-live="polite">
          {!selected ? (
            <div className="empty"><h2>Select a question</h2><p className="muted">Pick a student question on the left to read and reply.</p></div>
          ) : (
            <>
              <Link className="link small back" to={`/instructor/questions${params.toString() ? "?" + params : ""}`}>← All questions</Link>
              <div className="row wrap">
                <span className={`badge ${selected.status === "answered" ? "completed" : "intermediate"}`}>{selected.status === "answered" ? "Answered ✓" : "Waiting for reply"}</span>
                <button className="btn ghost" onClick={toggle}>{selected.status === "pending" ? "Mark resolved" : "Reopen"}</button>
              </div>
              <h2 className="q-title">{selected.title}</h2>
              <p className="muted small">{selected.course} · {selected.lesson}</p>

              <div className="thread">
                <div className="msg student">
                  <div className="msg-h"><b>{selected.student.name}</b><span className="muted small">{selected.student.email} · {timeAgo(selected.createdAt)}</span></div>
                  <p>{selected.body}</p>
                </div>
                {selected.replies.map((r) => (
                  <div key={r.id} className={`msg ${r.from}`}>
                    <div className="msg-h"><b>{r.from === "instructor" ? "You (Instructor)" : r.name}</b><span className="muted small">{timeAgo(r.createdAt)}</span></div>
                    <p>{r.body}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={send} className="reply-form">
                <label>Your reply
                  <textarea rows={5} value={text} placeholder="Explain the concept, add an example, or link a lesson…" maxLength={3000}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === "Enter" && send(e)} />
                </label>
                <div className="row wrap">
                  <span className="muted small">{text.length}/3000 · Ctrl+Enter to send</span>
                  <button className="btn teal" disabled={busy || text.trim().length < 2}>{busy ? "Sending…" : "Send reply"}</button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </>
  );
}
