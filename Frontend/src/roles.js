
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
    { to: "/instructor/profile", label: "Profile" },
  ],
  admin: [
    { to: "/admin", label: "Admin" },
    { to: "/courses", label: "Browse" },
    { to: "/profile", label: "Profile" },
  ],
};

export const homeFor = (role) => NAV[role]?.[0]?.to || "/courses";
