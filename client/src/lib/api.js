import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true, // sends the httpOnly refresh cookie
});

// The access token lives in memory only (not localStorage), safer against XSS
let accessToken = null;
export const getAccessToken = () => accessToken;
export const setAccessToken = (t) => {
  accessToken = t;
};

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// On 401: refresh once, then retry the original request. Parallel requests share one refresh call.
let refreshing = null;
const SKIP_REFRESH = /^\/auth\/(login|signup|refresh|logout)/;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && original && !original._retry && !SKIP_REFRESH.test(original.url || "")) {
      original._retry = true;
      try {
        refreshing =
          refreshing ||
          api.post("/auth/refresh").finally(() => {
            refreshing = null;
          });
        const { data } = await refreshing;
        setAccessToken(data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (e) {
        setAccessToken(null);
        window.dispatchEvent(new Event("auth:logout"));
        return Promise.reject(e);
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (err) =>
  err?.response?.data?.errors?.[0]?.message || err?.response?.data?.message || err?.message || "Something went wrong";

export default api;
