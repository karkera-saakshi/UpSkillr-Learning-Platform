
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { NAV, homeFor } from "../roles.js";
import Logo from "./Logo.jsx";

const navigationKeys = {
  Dashboard: "dashboard",
  "Browse Courses": "browseCourses",
  "My Learning": "myLearning",
  "Learning History": "learningHistory",
  "Saved Courses": "savedCourses",
  Profile: "profile",
  Preferences: "preferences",
  "Student Questions": "questions",
  "Admin Dashboard": "admin",
};

export default function Layout() {
  const { user, logout, t } = useAuth();
  const links = NAV[user.role] || NAV.learner;

  return (
    <div className="app-shell">
      <a href="#main" className="skip">Skip to content</a>

      <header className="app-topbar">
        <Logo to={homeFor(user.role)} />

        <div className="nav-user">
          <span className="role-chip">{user.role}</span>
          <span className="hello">{user.name.split(" ")[0]}</span>
          <button className="btn ghost" onClick={logout}>
            {t("logout")}
          </button>
        </div>
      </header>

      <aside className="app-sidebar">
        <nav aria-label="Main navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end}>
              {t(navigationKeys[link.label] || link.label)}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main id="main" className="app-main">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
