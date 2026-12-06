import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

// Access token lives strictly in memory (protected from XSS localStorage reads)
let accessToken = null;
const tokenListeners = new Set();

export const getAccessToken = () => accessToken;

export const setAccessToken = (token) => {
  accessToken = token;
  tokenListeners.forEach((cb) => {
    try {
      cb(token);
    } catch {
      // ignore listener errors
    }
  });
};

export const onAccessTokenChange = (cb) => {
  tokenListeners.add(cb);
  return () => tokenListeners.delete(cb);
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = original?.url || "";
    const isAuthRoute =
      url.startsWith("/auth/login") ||
      url.startsWith("/auth/signup") ||
      url.startsWith("/auth/refresh") ||
      url.startsWith("/auth/logout");

    if (status === 401 && original && !original._retry && !isAuthRoute) {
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
      } catch (refreshErr) {
        setAccessToken(null);
        window.dispatchEvent(new Event("auth:logout"));
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export function getErrorMessage(err) {
  if (!err) return "Something went wrong";
  if (err.code === "ERR_NETWORK" || !err.response) {
    return "Unable to reach Sahulat server. Please check your connection.";
  }
  const status = err.response.status;
  const data = err.response.data;

  if (data?.errors?.length) {
    const first = data.errors[0];
    return first.field ? `${first.field}: ${first.message}` : first.message;
  }
  if (data?.message) return data.message;

  if (status === 401) return "Session expired. Please log in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "Requested resource was not found.";
  if (status === 422) return "Please check the submitted fields and try again.";
  if (status >= 500) return "Server error. Please try again in a moment.";
  return "Something went wrong";
}

export { API_BASE_URL };
export default api;
