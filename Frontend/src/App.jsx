import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { homeFor } from "./roles.js";
import Layout from "./components/Layout.jsx";
import RoleGuard from "./components/RoleGuard.jsx";
import Landing from "./pages/Landing.jsx";
import Auth from "./pages/Auth.jsx";
import Browse from "./pages/Browse.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Learn from "./pages/Learn.jsx";
import Profile from "./pages/Profile.jsx";
import InstructorHome from "./pages/instructor/InstructorHome.jsx";
import InstructorLayout from "./components/InstructorLayout.jsx";
import MyCourses from "./pages/instructor/MyCourses.jsx";
import CourseEditor from "./pages/instructor/CourseEditor.jsx";
import Tests from "./pages/instructor/Tests.jsx";
import InstructorProfile from "./pages/instructor/InstructorProfile.jsx";
import AdminHome from "./pages/admin/AdminHome.jsx";
import LearningHistory from "./pages/LearningHistory.jsx";
import SavedCourses from "./pages/SavedCourses.jsx";
import UserPreferences from "./pages/UserPreferences.jsx";
import AdminProfile from "./pages/admin/AdminProfile.jsx";
import RolePreferences from "./pages/RolePreferences.jsx";

function Protected() {
  const { user } = useAuth();
  return user ? <Layout /> : <Navigate to="/login" replace />;
}

export default function App() {
  const { user } = useAuth();
  const home = user ? homeFor(user.role) : "/login";
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={home} replace /> : <Landing />} />
      <Route path="/login" element={user ? <Navigate to={home} replace /> : <Auth mode="login" />} />
      <Route path="/register" element={user ? <Navigate to={home} replace /> : <Auth mode="register" />} />

      <Route element={<Protected />}>
        <Route path="/courses" element={<Browse />} />
        <Route path="/profile" element={user?.role === "admin" ? <AdminProfile /> : <Profile />} />
        <Route path="/dashboard" element={<RoleGuard allow={["learner"]}><Dashboard /></RoleGuard>} />
        <Route path="/history" element={<RoleGuard allow={["learner"]}><LearningHistory /></RoleGuard>} />
        <Route path="/saved" element={<RoleGuard allow={["learner"]}><SavedCourses /></RoleGuard>} />
        <Route path="/preferences" element={user?.role === "learner" ? <UserPreferences /> : <RolePreferences />} />
        <Route path="/learn/:courseId" element={<RoleGuard allow={["learner"]}><Learn /></RoleGuard>} />
        {/* Instructor workspace: separate from admin; only the instructor role can enter */}
        <Route path="/instructor" element={<RoleGuard allow={["instructor"]}><InstructorLayout /></RoleGuard>}>
          <Route index element={<InstructorHome />} />
          <Route path="courses" element={<MyCourses />} />
          <Route path="courses/:id" element={<CourseEditor />} />
          <Route path="tests" element={<Tests />} />
          <Route path="profile" element={<InstructorProfile />} />
        </Route>
        {/* Admin: replace this placeholder with the real pages */}
        {["dashboard", "students", "instructors", "activity"].map((view) => (
          <Route
            key={view}
            path={view === "dashboard" ? "/admin" : `/admin/${view}`}
            element={<RoleGuard allow={["admin"]}><AdminHome view={view} /></RoleGuard>}
          />
        ))}
      </Route>

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}

