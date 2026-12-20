import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useToast } from "../Toast.jsx";
import { ProgressBar } from "./Dashboard.jsx";
import { Stars, StarInput } from "../components/Stars.jsx";

const BASE = import.meta.env.VITE_API_URL || "";
// turns "/uploads/abc.pdf" or "uploads\abc.pdf" into a full backend URL; leaves https:// links alone
const toAbs = (p) => (!p ? "#" : /^https?:/i.test(p) ? p : `${BASE}/${String(p).replace(/\\/g, "/").replace(/^\/+/, "")}`);
const fileLink = (f) => f.link || toAbs(f.url || f.fileUrl || f.secure_url || f.path);
const fileName = (f, i) => f.title || f.name || f.originalName || f.originalname || `File ${i + 1}`;

export default function Learn() {
  const { courseId } = useParams();
  const notify = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reviews, setReviews] = useState(null);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  const loadReviews = () =>
    api(`/courses/${courseId}/reviews`).then((d) => setReviews(d.data)).catch(() => {});

  useEffect(() => {
    api(`/courses/${courseId}/learn`)
      .then((d) => {
        setData(d.data);
        const first = d.data.lessons.find((l) => !l.completed) || d.data.lessons[0];
        setActiveId(first?._id || null);
      })
      .catch((e) => setError(e.message));
    loadReviews();
  }, [courseId]); // eslint-disable-line

  if (error) return <div className="card empty"><p>{error}</p><Link className="btn" to="/courses">Back to courses</Link></div>;
  if (!data) return <p className="muted">Loading course…</p>;

  const { course, lessons, resources, assessments, progress } = data;
  console.log("resources:", resources, "assessments:", assessments);
  const active = lessons.find((l) => l._id === activeId);

  const complete = async () => {
    setBusy(true);
    try {
      const r = await api(`/courses/${courseId}/lessons/${active._id}/complete`, { method: "POST" });
      setData({
        ...data,
        lessons: lessons.map((l) => (l._id === active._id ? { ...l, completed: true } : l)),
        progress: { ...progress, completedLessons: r.data.completedLessons, percentage: r.data.percentage, status: r.data.status },
      });
      notify(r.data.status === "completed" ? "🎉 Course completed!" : "Lesson marked complete");
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const submitRating = async (e) => {
    e.preventDefault();
    if (!rating) return notify("Please choose a star rating", "error");
    try {
      await api(`/courses/${courseId}/rate`, { method: "POST", body: { rating, feedback } });
      notify("Thanks for your feedback!");
      setFeedback("");
      loadReviews();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  return (
    <>
      <Link to="/dashboard" className="small">← My learning</Link>
      <h1>{course.name}</h1>
      <p className="muted">By {course.instructor?.name} · {course.level}</p>
      <ProgressBar value={progress.percentage} />
      <p className="small muted">
        {progress.completedLessons}/{progress.totalLessons} lessons · {progress.percentage}%
        {progress.status === "completed" && " · Course complete ✓"}
      </p>
      <div className="learn">
        <div>
          <section className="card player">
            {active ? (
              <>
                {active.videoUrl ? <video key={active._id} src={toAbs(active.videoUrl)} controls /> : <div className="novideo">No video for this lesson</div>}
                <div className="player-bar">
                  <h3>{active.title}</h3>
                  <button className="btn teal" disabled={busy || active.completed} onClick={complete}>
                    {active.completed ? "Completed ✓" : busy ? "Saving…" : "Mark as complete"}
                  </button>
                </div>
              </>
            ) : <p className="muted">This course has no lessons yet.</p>}
            <p className="muted">{course.description}</p>
          </section>

          <section className="card reviews">
            <h3>Ratings &amp; feedback {reviews?.averageRating ? <span className="muted">· <Stars value={reviews.averageRating} /> {reviews.averageRating}</span> : null}</h3>
            {progress.status === "completed" ? (
              <form onSubmit={submitRating}>
                <StarInput value={rating} onChange={setRating} />
                <label>Your feedback (optional)
                  <input value={feedback} maxLength={500} onChange={(e) => setFeedback(e.target.value)} />
                </label>
                <button className="btn teal">Submit rating</button>
              </form>
            ) : <p className="muted small">Complete all lessons to rate this course.</p>}
            {reviews?.reviews?.map((r, i) => (
              <div key={i} className="review"><Stars value={r.rating} />{r.feedback && <p>{r.feedback}</p>}</div>
            ))}
          </section>
        </div>

        <aside className="card side">
          <h3>Lessons</h3>
          <ul className="lessons">
            {lessons.map((l, i) => (
              <li key={l._id}>
                <button className={l._id === activeId ? "active" : ""} onClick={() => setActiveId(l._id)}>
                  <span className={`dot ${l.completed ? "done" : ""}`}>{l.completed ? "✓" : i + 1}</span>
                  {l.title}
                </button>
              </li>
            ))}
          </ul>
          {[["Resources", resources], ["Assessments", assessments]].map(([label, list]) =>
            list.length > 0 && (
              <div key={label}>
                <h3>{label}</h3>
                <ul className="files">
                  {list.map((f, i) => <li key={i}><a href={fileLink(f)} target="_blank" rel="noreferrer">{fileName(f, i)}</a></li>)}
                </ul>
              </div>
            )
          )}
        </aside>
      </div>
    </>
  );
}
