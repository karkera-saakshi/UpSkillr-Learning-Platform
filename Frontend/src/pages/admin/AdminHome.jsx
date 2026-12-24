import { Fragment, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../AuthContext.jsx";
import { api } from "../../api.js";
import { ProgressBar } from "../Dashboard.jsx";

const getDaysAgo = (date) => {
  if (!date) return null;
  return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
};

const ago = (date) => {
  if (!date) return "No activity recorded";

  const days = getDaysAgo(date);

  if (days === null || Number.isNaN(days)) return "Unknown";
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";

  return `${days} days ago`;
};

export default function AdminHome({ view = "dashboard" }) {
  const { user } = useAuth();

  const [query, setQuery] = useState("");
  const [instructorQuery, setInstructorQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [open, setOpen] = useState(null);

  const [students, setStudents] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        setLoading(true);
        setError("");

        const [statsResponse, studentsResponse, instructorsResponse] =
          await Promise.all([
            api("/admin/stats"),
            api("/admin/users?role=learner&limit=50"),
            api("/admin/users?role=instructor&limit=50"),
          ]);

        setStats(statsResponse.data);
        setStudents(studentsResponse.data || []);
        setInstructors(instructorsResponse.data || []);

        const recent = [];

        (statsResponse.data?.recentActivity?.newUsers || []).forEach((item) => {
          recent.push({
            id: `user-${item._id}`,
            at: item.createdAt,
            who: item.name,
            role: item.role,
            text: "registered on the platform",
          });
        });

        (statsResponse.data?.recentActivity?.newCourses || []).forEach((item) => {
          recent.push({
            id: `course-${item._id}`,
            at: item.createdAt,
            who: item.name,
            role: "course",
            text: `was added as a ${item.status} course`,
          });
        });

        (statsResponse.data?.recentActivity?.newEnrolments || []).forEach((item) => {
          recent.push({
            id: `enrolment-${item._id}`,
            at: item.enrolledAt,
            who: item.learner || "A learner",
            role: "learner",
            text: `enrolled in ${item.course || "a course"}`,
          });
        });

        recent.sort((a, b) => new Date(b.at) - new Date(a.at));

        setActivity(recent);
      } catch (err) {
        setError(err.message || "Unable to load Admin Dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, []);

  const rows = useMemo(
    () =>
      students.map((student) => ({
        ...student,
        id: student._id,
        pct: student.avgProgress || 0,
      })),
    [students]
  );

  const avgProgress = rows.length
    ? Math.round(
        rows.reduce((total, student) => total + student.pct, 0) / rows.length
      )
    : 0;

  const shown = useMemo(() => {
    return rows
      .filter(
        (student) =>
          !query.trim() ||
          `${student.name} ${student.email}`
            .toLowerCase()
            .includes(query.trim().toLowerCase())
      )
      .sort((a, b) => {
        if (sort === "progress") return b.pct - a.pct;
        if (sort === "name") return a.name.localeCompare(b.name);

        const dateA = new Date(a.lastActivity || a.createdAt || 0);
        const dateB = new Date(b.lastActivity || b.createdAt || 0);

        return dateB - dateA;
      });
  }, [rows, query, sort]);

      const shownInstructors = instructors.filter((instructor) =>
      `${instructor.name} ${instructor.email}`
        .toLowerCase()
        .includes(instructorQuery.trim().toLowerCase())
    );
  const toggle = (id) => setOpen(open === id ? null : id);

  // Makes a table row open and close on click or Enter
  const rowProps = (id) => ({
    className: "clickable",
    tabIndex: 0,
    "aria-expanded": open === id,
    onClick: () => toggle(id),
    onKeyDown: (event) => {
      if (event.key === "Enter") toggle(id);
    },
  });

  if (loading) {
    return (
      <section className="card">
        <p className="muted">Loading Admin Dashboard...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="card">
        <h2>Unable to load dashboard</h2>
        <p className="muted">{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </section>
    );
  }

  const titles = { students: "Students", instructors: "Instructors", activity: "Activity" };

  return (
    <>
      {view === "dashboard" ? (
        <>
          <section className="ins-hero adm-hero">
            <span className="pill">ADMIN CONSOLE</span>
            <h1>Welcome, {user?.name?.split(" ")[0] || "Admin"}</h1>
            <p>One place to track every student and instructor across the platform.</p>
          </section>

          <div className="stats">
            <div className="card stat"><b>{stats?.users?.learners ?? 0}</b><span>Students</span></div>
            <div className="card stat"><b>{stats?.users?.instructors ?? 0}</b><span>Instructors</span></div>
            <div className="card stat"><b>{avgProgress}%</b><span>Avg. progress</span></div>
            <div className="card stat"><b>{stats?.enrolments?.total ?? 0}</b><span>Total enrolments</span></div>
          </div>
        </>
      ) : (
        <h1>{titles[view]}</h1>
      )}

      {view === "students" && (
        <section className="card">
          <div className="adm-tools">
            <input
              className="search"
              type="search"
              placeholder="Search student name or email..."
              aria-label="Search students"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />

            <select
              aria-label="Sort students"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="recent">Recently active</option>
              <option value="progress">Progress</option>
              <option value="name">Name</option>
            </select>
          </div>

          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Progress</th>
                  <th>Courses</th>
                  <th>Completed</th>
                  <th>Last active</th>
                </tr>
              </thead>

              <tbody>
                {shown.length === 0 && (
                  <tr>
                    <td colSpan="5" className="muted center">
                      No students match.
                    </td>
                  </tr>
                )}

                {shown.map((student) => (
                  <Fragment key={student.id}>
                    <tr {...rowProps(student.id)}>
                      <td>
                        <b>{student.name}</b>
                        <br />
                        <span className="muted small">{student.email}</span>
                      </td>

                      <td className="w-prog">
                        <ProgressBar value={student.pct} />
                        <span className="small muted">{student.pct}%</span>
                      </td>

                      <td>{student.enrolledCourses || 0}</td>
                      <td>{student.completedCourses || 0}</td>
                      <td>{ago(student.lastActivity || student.createdAt)}</td>
                    </tr>

                    {open === student.id && (
                      <tr className="detail-row">
                        <td colSpan="5">
                          <div className="detail">
                            <div>
                              <h3>Enrolled Courses</h3>

                              {student.courses.length === 0 && (
                                <p className="small muted">No courses enrolled yet.</p>
                              )}

                              {student.courses.map((course, index) => (
                                <div key={`${course.name}-${index}`} className="art-row">
                                  <div className="row">
                                    <span>{course.name}</span>
                                    <b>{course.pct}%</b>
                                  </div>

                                  <ProgressBar value={course.pct} />
                                </div>
                              ))}
                            </div>

                            <div>
                              <h3>Engagement</h3>

                              <p className="small">
                                Courses enrolled: <b>{student.enrolledCourses || 0}</b>
                              </p>
                              <p className="small">
                                Courses completed: <b>{student.completedCourses || 0}</b>
                              </p>
                              <p className="small">
                                Joined: <b>{ago(student.createdAt)}</b>
                              </p>
                              <p className="small">
                                Last activity: <b>{ago(student.lastActivity)}</b>
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {view === "instructors" && (
        <section className="card">
          <div className="adm-tools">
          <input
            className="search"
            type="search"
            placeholder="Search instructor name or email..."
            aria-label="Search instructors"
            value={instructorQuery}
            onChange={(event) => setInstructorQuery(event.target.value)}
          />
        </div>
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Courses</th>
                  <th>Tests</th>
                </tr>
              </thead>

              <tbody>
                {shownInstructors.length === 0 && (
                  <tr>
                    <td colSpan="4" className="muted center">
                      No instructors found.
                    </td>
                  </tr>
                )}

                {shownInstructors.map((instructor) => (
                  <Fragment key={instructor._id}>
                    <tr {...rowProps(instructor._id)}>
                      <td><b>{instructor.name}</b></td>
                      <td>{instructor.email}</td>
                      <td>{instructor.totalCourses || 0}</td>
                      <td>{instructor.totalTests || 0}</td>
                    </tr>

                    {open === instructor._id && (
                      <tr className="detail-row">
                        <td colSpan="4">
                          <h3>Courses</h3>

                          {!instructor.courses?.length && (
                            <p className="small muted">No courses added yet.</p>
                          )}

                          {instructor.courses?.map((course) => (
                            <div key={course.id} className="art-row">
                              <div className="row">
                                <span>{course.name}</span>
                                <b>
                                  {course.lessonsCount} {course.lessonsCount === 1 ? "lesson" : "lessons"}
                                </b>
                              </div>
                            </div>
                          ))}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {view === "activity" && (
        <section className="card">
          <h2>Platform activity</h2>

          {activity.length === 0 && (
            <p className="muted">No recent activity found.</p>
          )}

          <ul className="feed">
            {activity.map((item) => (
              <li key={item.id}>
                <span
                  className={`status-dot ${item.role === "instructor" ? "answered" : ""}`}
                />

                <span>
                  <b>{item.who}</b>{" "}
                  <span className="role-chip">{item.role}</span>{" "}
                  {item.text}
                  <br />
                  <span className="muted small">{ago(item.at)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}