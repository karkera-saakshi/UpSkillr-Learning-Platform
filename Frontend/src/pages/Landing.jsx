import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo.jsx";

const STEPS = [
  { n: 1, title: "Create an account", text: "Sign up as a learner to study, or as an instructor to teach." },
  { n: 2, title: "Find or build a course", text: "Learners browse and enrol in one click. Instructors create and publish courses." },
  { n: 3, title: "Learn and track progress", text: "Complete lessons, watch your progress grow and finish courses." },
];

const LEARNER = ["Browse and search published courses", "Enrol in a course with a single click", "Watch lessons and download resources", "Track lesson-by-lesson progress", "Rate and review courses you complete"];
const INSTRUCTOR = ["Create, edit and publish courses", "Upload video lessons", "Share resources and assessments", "Control what learners can see", "Reach learners on any device"];

function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="art-circle" />
      <div className="art-window">
        <div className="dots"><i /><i /><i /></div>
        <strong className="art-title">My Learning</strong>
        {[["Web Development Basics", 100], ["Intro to Data Analysis", 64], ["UI Design Fundamentals", 30]].map(([n, p]) => (
          <div key={n} className="art-row">
            <div className="row"><span>{n}</span><b>{p}%</b></div>
            <div className="bar"><div style={{ width: `${p}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="art-milestone"><small>Lesson complete ✓</small><strong>Course progress saved</strong></div>
      <div className="art-cert"><small>Course completed</small><span>🏅</span></div>
    </div>
  );
}

export default function Landing() {
  const [open, setOpen] = useState(false);
  return (
    <div className="landing">
      <header className="pub-nav">
        <Logo />
        <button className="burger" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /><span /></button>
        <div className={`menu ${open ? "open" : ""}`}>
          <nav aria-label="Main">
            <a href="#how">How it works</a>
            <a href="#roles">For learners</a>
            <a href="#roles">For instructors</a>
          </nav>
          <div className="nav-user">
            <Link to="/login" className="link">Log In</Link>
            <Link to="/register" className="btn teal">Get Started →</Link>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="pill">ONLINE LEARNING &amp; SKILL DEVELOPMENT PLATFORM</span>
          <h1>Learn new skills. <em>Teach what you know.</em></h1>
          <p>UpSkillr connects instructors who create short courses with learners who want to grow. Enrol, learn at your own pace and track your progress, all in one place.</p>
          <div className="cta">
            <Link to="/register" className="btn teal lg">Start Learning →</Link>
            <Link to="/register" className="btn outline-gold lg">Become an Instructor</Link>
          </div>
          <div className="partners">
            <small>EVERYTHING IN ONE PLATFORM</small>
            <div><span>Courses</span><span>Lessons</span><span>Resources</span><span>Assessments</span></div>
          </div>
        </div>
        <HeroArt />
      </section>

      <section id="how" className="section">
        <h2>How it works</h2>
        <div className="steps">
          {STEPS.map((s) => (
            <div key={s.n} className="card step">
              <span className="num">{s.n}</span>
              <h3>{s.title}</h3>
              <p className="muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="roles" className="section">
        <div className="two">
          <div className="role-card mint">
            <h2>For learners</h2>
            <ul>{LEARNER.map((t) => <li key={t}>{t}</li>)}</ul>
            <Link to="/register" className="btn teal">Join as a learner</Link>
          </div>
          <div className="role-card gold">
            <h2>For instructors</h2>
            <ul>{INSTRUCTOR.map((t) => <li key={t}>{t}</li>)}</ul>
            <Link to="/register" className="btn outline-gold">Join as an instructor</Link>
          </div>
        </div>
      </section>

      <footer className="foot">© {new Date().getFullYear()} UpSkillr · Online Learning &amp; Skill Development Platform</footer>
    </div>
  );
}
