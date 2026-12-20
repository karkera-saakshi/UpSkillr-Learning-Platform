import { NavLink, Outlet } from "react-router-dom";
import "../instructor.css";

const TABS = [
  ["/instructor", "Dashboard", true],
  ["/instructor/courses", "Upload course"],
  ["/instructor/tests", "Tests"],
  ["/instructor/questions", "Student questions"],
  ["/instructor/profile", "Profile"],
];

export default function InstructorLayout() {
  return (
    <>
      <nav className="ins-nav" aria-label="Instructor">
        {TABS.map(([to, label, end]) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "active" : "")}>{label}</NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  );
}
