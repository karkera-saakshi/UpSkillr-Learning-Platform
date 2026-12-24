export const NAV = {
  learner: [
    { to: "/dashboard", label: "My Learning" },
    { to: "/history", label: "Learning History" },
    { to: "/saved", label: "Saved Courses" },
    { to: "/preferences", label: "Preferences" },
    { to: "/courses", label: "Browse" },
    { to: "/profile", label: "Profile" },
  ],
  instructor: [
    { to: "/instructor", label: "Dashboard", end: true },
    { to: "/instructor/courses", label: "Upload course" },
    { to: "/instructor/tests", label: "Tests" },
    { to: "/preferences", label: "Preferences" },
    { to: "/instructor/profile", label: "Profile" },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", end: true },
    { to: "/admin/students", label: "Students" },
    { to: "/admin/instructors", label: "Instructors" },
    { to: "/admin/activity", label: "Activity" },
    { to: "/courses", label: "Courses" },
    { to: "/preferences", label: "Preferences" },
    { to: "/profile", label: "Profile" },
  ],
};

export const homeFor = (role) => NAV[role]?.[0]?.to || "/courses";