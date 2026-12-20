import { api } from "./api";

const COURSES = "/courseAdmin"; // backend: app.use("/api/courseAdmin", courseRoutes)

const form = (fields, file, fileField) => {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => v !== undefined && v !== "" && fd.append(k, v));
  if (file) fd.append(fileField, file);
  return fd;
};

export const courses = {
  mine: () => api(`${COURSES}/my-courses`).then((d) => d.courses),
  create: (body) => api(COURSES, { method: "POST", body }).then((d) => d.course),
  edit: (id, body) => api(`${COURSES}/${id}`, { method: "PUT", body }).then((d) => d.course),
  publish: (id) => api(`${COURSES}/${id}/publish`, { method: "PATCH" }).then((d) => d.course),
  remove: (id) => api(`${COURSES}/${id}`, { method: "DELETE" }),
  addLesson: (id, title, video) =>
    api(`${COURSES}/${id}/lessons`, { method: "POST", body: form({ title }, video, "video") }).then((d) => d.course),
  deleteLesson: (id, lessonId) => api(`${COURSES}/${id}/lessons/${lessonId}`, { method: "DELETE" }),
  deleteResource: (id, itemId) => api(`${COURSES}/${id}/resources/${itemId}`, { method: "DELETE" }),
  deleteTest: (id, itemId) => api(`${COURSES}/${id}/assessments/${itemId}`, { method: "DELETE" }),
  addResource: (id, title, file) =>
    api(`${COURSES}/${id}/resources`, { method: "POST", body: form({ title }, file, "file") }).then((d) => d.course),
  addTest: (id, title, link, file) =>
    api(`${COURSES}/${id}/assessments`, { method: "POST", body: form({ title, link }, file, "file") }).then((d) => d.course),
  reviews: (id) =>
    api(`/courses/${id}/reviews`)
      .then((d) => (d.data?.reviews || []).map((r, i) => ({ _id: i, rating: r.rating, comment: r.feedback, user: { name: r.learner }, createdAt: r.ratedAt })))
      .catch(() => []),
};

export const fileUrl = (p) => (p ? (/^https?:/.test(p) ? p : `${import.meta.env.VITE_API_URL || ""}/${String(p).replace(/\\/g, "/")}`) : "#");