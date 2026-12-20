// Sample data for the admin tracking dashboard (frontend only, no backend).
// Replace with API calls later; shapes are kept simple on purpose.
const d = (days) => new Date(Date.now() - days * 864e5).toISOString();

export const STUDENTS = [
  { id: "s1", name: "Aarav Mehta", email: "aarav@example.com", joined: d(40), lastActive: d(0), streak: 12,
    courses: [{ name: "Core Java Fundamentals", pct: 72 }, { name: "Spring Boot Essentials", pct: 18 }], quizAvg: 84, questions: 4 },
  { id: "s2", name: "Sneha Kulkarni", email: "sneha@example.com", joined: d(33), lastActive: d(1), streak: 7,
    courses: [{ name: "Spring Boot Essentials", pct: 55 }], quizAvg: 91, questions: 2 },
  { id: "s3", name: "Rohan Patil", email: "rohan@example.com", joined: d(28), lastActive: d(9), streak: 0,
    courses: [{ name: "Core Java Fundamentals", pct: 38 }], quizAvg: 62, questions: 5 },
  { id: "s4", name: "Priya Nair", email: "priya@example.com", joined: d(60), lastActive: d(0), streak: 21,
    courses: [{ name: "Java Streams & Lambdas", pct: 100 }, { name: "Core Java Fundamentals", pct: 100 }], quizAvg: 95, questions: 1 },
  { id: "s5", name: "Kabir Shah", email: "kabir@example.com", joined: d(21), lastActive: d(3), streak: 2,
    courses: [{ name: "Spring Boot Essentials", pct: 44 }, { name: "Java Streams & Lambdas", pct: 10 }], quizAvg: 70, questions: 3 },
  { id: "s6", name: "Isha Deshmukh", email: "isha@example.com", joined: d(14), lastActive: d(15), streak: 0,
    courses: [{ name: "Core Java Fundamentals", pct: 12 }], quizAvg: 48, questions: 0 },
  { id: "s7", name: "Vihaan Joshi", email: "vihaan@example.com", joined: d(9), lastActive: d(0), streak: 6,
    courses: [{ name: "Java Streams & Lambdas", pct: 63 }], quizAvg: 88, questions: 1 },
  { id: "s8", name: "Meera Iyer", email: "meera@example.com", joined: d(5), lastActive: d(2), streak: 3,
    courses: [{ name: "Core Java Fundamentals", pct: 25 }], quizAvg: 77, questions: 2 },
];

export const INSTRUCTORS = [
  { id: "i1", name: "Anita Rao", email: "anita@example.com", courses: ["Core Java Fundamentals", "Java Streams & Lambdas"], learners: 6, answered: 11, pending: 2, avgReplyHrs: 3.5, rating: 4.8, lastActive: d(0) },
  { id: "i2", name: "Suresh Kamat", email: "suresh@example.com", courses: ["Spring Boot Essentials"], learners: 3, answered: 7, pending: 3, avgReplyHrs: 9.2, rating: 4.4, lastActive: d(1) },
];

export const ACTIVITY = [
  { id: 1, at: d(0), who: "Aarav Mehta", role: "learner", text: "completed lesson 'Object-Oriented Basics'" },
  { id: 2, at: d(0), who: "Anita Rao", role: "instructor", text: "replied to 'Difference between abstract class and interface?'" },
  { id: 3, at: d(0), who: "Vihaan Joshi", role: "learner", text: "scored 90% on 'Lambda syntax' quiz" },
  { id: 4, at: d(1), who: "Sneha Kulkarni", role: "learner", text: "asked a question in Spring Boot Essentials" },
  { id: 5, at: d(1), who: "Suresh Kamat", role: "instructor", text: "uploaded a resource to Spring Boot Essentials" },
  { id: 6, at: d(2), who: "Meera Iyer", role: "learner", text: "enrolled in Core Java Fundamentals" },
  { id: 7, at: d(3), who: "Kabir Shah", role: "learner", text: "completed lesson 'REST controllers'" },
  { id: 8, at: d(9), who: "Rohan Patil", role: "learner", text: "last seen — no activity since" },
];

export const daysAgo = (iso) => Math.floor((Date.now() - new Date(iso)) / 864e5);
export const ago = (iso) => { const n = daysAgo(iso); return n === 0 ? "today" : n === 1 ? "yesterday" : `${n}d ago`; };
export const avgPct = (s) => Math.round(s.courses.reduce((a, c) => a + c.pct, 0) / s.courses.length);
// "at risk" = inactive 7+ days or low progress/quiz
export const statusOf = (s) => (daysAgo(s.lastActive) >= 7 ? "inactive" : s.quizAvg < 60 ? "at-risk" : avgPct(s) === 100 ? "completed" : "active");
