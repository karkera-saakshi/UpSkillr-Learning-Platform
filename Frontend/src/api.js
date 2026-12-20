const BASE = import.meta.env.VITE_API_URL || "";
 
// body can be a plain object (sent as JSON) or a FormData (file uploads, sent as multipart)
export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    const fallback = res.status >= 500 && !data.message
      ? "Cannot reach the backend (is it running on port 5000?). For a no-backend preview run: npm run demo"
      : "Something went wrong";
    const err = new Error(data.message || fallback);
    err.status = res.status;
    throw err;
  }
  return data;
}