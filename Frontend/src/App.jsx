
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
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
import LearningHistory from "./pages/LearningHistory.jsx";
import SavedCourses from "./pages/SavedCourses.jsx";
import UserPreferences from "./pages/UserPreferences.jsx";
import InstructorHome from "./pages/instructor/InstructorHome.jsx";
import Questions from "./pages/instructor/Questions.jsx";
import AdminHome from "./pages/admin/AdminHome.jsx";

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
        <Route path="/profile" element={<Profile />} />

        <Route path="/dashboard" element={
          <RoleGuard allow={["learner"]}>
            <Dashboard />
          </RoleGuard>
        } />

        <Route path="/history" element={
          <RoleGuard allow={["learner"]}>
            <LearningHistory />
          </RoleGuard>
        } />

        <Route path="/saved" element={
          <RoleGuard allow={["learner"]}>
            <SavedCourses />
          </RoleGuard>
        } />

        <Route path="/preferences" element={
          <RoleGuard allow={["learner"]}>
            <UserPreferences />
          </RoleGuard>
        } />

        <Route path="/learn/:courseId" element={
          <RoleGuard allow={["learner"]}>
            <Learn />
          </RoleGuard>
        } />

        <Route path="/instructor" element={<RoleGuard allow={["instructor"]}><Outlet /></RoleGuard>}>
          <Route index element={<InstructorHome />} />
          <Route path="questions" element={<Questions />} />
          <Route path="questions/:id" element={<Questions />} />
        </Route>

        <Route path="/admin" element={<RoleGuard allow={["admin"]}><AdminHome /></RoleGuard>} />
      </Route>

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}
