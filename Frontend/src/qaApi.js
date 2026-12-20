// Student-question <-> instructor-reply data layer.
//
// DEMO mode (VITE_DEMO=true): everything is stored in localStorage, seeded with sample data,
// so the whole instructor flow works with no backend.
// REAL mode: calls the endpoints below. Backend needs to implement them (all instructor-only):
//   GET   /api/instructor/questions            -> { data: Question[] }
//   GET   /api/instructor/questions/:id        -> { data: Question }
//   POST  /api/instructor/questions/:id/reply  { body }        -> { data: Question }
//   PATCH /api/instructor/questions/:id/status { status }      -> { data: Question }   ("pending" | "answered")
// Question = { id, course, lesson, student:{name,email}, title, body, createdAt, status,
//              replies:[{ id, from:"student"|"instructor", name, body, createdAt }] }
import { api } from "./api";

export const DEMO = import.meta.env.VITE_DEMO === "true";
const KEY = "demo_questions_v1";
const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString();

const SEED = [
  { id: "q1", course: "Core Java Fundamentals", lesson: "Lesson 4 · Object-Oriented Basics", student: { name: "Aarav Mehta", email: "aarav@example.com" },
    title: "Difference between abstract class and interface?", body: "I keep mixing these up. When should I use an abstract class and when an interface? Both seem to allow abstract methods.", createdAt: ago(3), status: "pending", replies: [] },
  { id: "q2", course: "Spring Boot Essentials", lesson: "Lesson 2 · Dependency Injection", student: { name: "Sneha Kulkarni", email: "sneha@example.com" },
    title: "@Autowired vs constructor injection", body: "My mentor said constructor injection is better. Why? Is @Autowired on fields bad practice?", createdAt: ago(7), status: "pending", replies: [] },
  { id: "q3", course: "Core Java Fundamentals", lesson: "Lesson 7 · Collections", student: { name: "Rohan Patil", email: "rohan@example.com" },
    title: "HashMap vs ConcurrentHashMap", body: "Can I just use HashMap in a multi-threaded program if I only read most of the time?", createdAt: ago(26), status: "pending",
    replies: [{ id: "r0", from: "student", name: "Rohan Patil", body: "Sorry, also: does ConcurrentHashMap allow null keys?", createdAt: ago(20) }] },
  { id: "q4", course: "Java Streams & Lambdas", lesson: "Lesson 1 · Lambda syntax", student: { name: "Priya Nair", email: "priya@example.com" },
    title: "What does the arrow -> mean?", body: "I'm new to lambdas. Can you explain the -> in (a, b) -> a + b?", createdAt: ago(50), status: "answered",
    replies: [{ id: "r1", from: "instructor", name: "You", body: "The arrow separates the parameters (left) from the body (right). (a, b) -> a + b is a function taking a and b and returning their sum.", createdAt: ago(44) }] },
  { id: "q5", course: "Spring Boot Essentials", lesson: "Lesson 5 · REST controllers", student: { name: "Kabir Shah", email: "kabir@example.com" },
    title: "404 on my @GetMapping endpoint", body: "My controller class has @RestController but I get 404 for /api/users. What am I missing?", createdAt: ago(75), status: "answered",
    replies: [{ id: "r2", from: "instructor", name: "You", body: "Check the controller is inside a package scanned by @SpringBootApplication (same package or a sub-package of your main class).", createdAt: ago(70) }] },
];

const load = () => {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(d)) return d; } catch { /* fall through */ }
  localStorage.setItem(KEY, JSON.stringify(SEED));
  return SEED;
};
const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
const delay = (v) => new Promise((r) => setTimeout(() => r(v), 150));
const patch = (id, fn) => {
  const all = load();
  const next = all.map((q) => (q.id === id ? fn(q) : q));
  save(next);
  return next.find((q) => q.id === id);
};

export const qa = {
  list: () => (DEMO ? delay(load()) : api("/instructor/questions").then((d) => d.data)),
  reply: (id, body) =>
    DEMO
      ? delay(patch(id, (q) => ({ ...q, status: "answered",
          replies: [...q.replies, { id: "r" + Date.now(), from: "instructor", name: "You", body, createdAt: new Date().toISOString() }] })))
      : api(`/instructor/questions/${id}/reply`, { method: "POST", body: { body } }).then((d) => d.data),
  setStatus: (id, status) =>
    DEMO
      ? delay(patch(id, (q) => ({ ...q, status })))
      : api(`/instructor/questions/${id}/status`, { method: "PATCH", body: { status } }).then((d) => d.data),
  // demo helper: lets you see a new student question arrive
  simulate: () => {
    const q = { id: "q" + Date.now(), course: "Core Java Fundamentals", lesson: "Lesson 9 · Exceptions", student: { name: "Demo Student", email: "student@example.com" },
      title: "checked vs unchecked exceptions?", body: "When should I throw a checked exception instead of a RuntimeException?", createdAt: new Date().toISOString(), status: "pending", replies: [] };
    save([q, ...load()]);
    return delay(q);
  },
};

export const timeAgo = (iso) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000));
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
};
