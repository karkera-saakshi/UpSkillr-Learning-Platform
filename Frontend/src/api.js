import axios from "axios";

const BASE = import.meta.env.VITE_API_URL || "";
const client = axios.create({ baseURL: `${BASE}/api` });

export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  try {
    const res = await client.request({
      url: path,
      method,
      data: body,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return res.data;
  } catch (e) {
    const status = e.response?.status;
    const data = e.response?.data || {};
    if (status === 401 && token) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    const unreachable = !e.response || (status >= 500 && !data.message);
    const err = new Error(
      data.message ||
        (unreachable ? "Cannot reach the backend (is it running on port 5000?)" : "Something went wrong")
    );
    err.status = status;
    throw err;
  }
}