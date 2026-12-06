import api from "./api";

export const authAPI = {
  signup: (payload) => api.post("/auth/signup", payload),
  login: (payload) => api.post("/auth/login", payload),
  refresh: () => api.post("/auth/refresh"),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
};

export const servicesAPI = {
  list: (params) => api.get("/services", { params }),
  create: (payload) => api.post("/services", payload),
  update: (id, payload) => api.patch(`/services/${id}`, payload),
};

export const providersAPI = {
  list: (params) => api.get("/providers", { params }),
  me: () => api.get("/providers/me"),
  apply: (formData) =>
    api.post("/providers/apply", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  reviews: (id, params) => api.get(`/providers/${id}/reviews`, { params }),
};

export const bookingsAPI = {
  create: (payload) => api.post("/bookings", payload),
  list: (params) => api.get("/bookings", { params }),
  getOne: (id) => api.get(`/bookings/${id}`),
  updateStatus: (id, payload) => api.patch(`/bookings/${id}/status`, payload),
  pay: (id, idempotencyKey) =>
    api.post(
      `/bookings/${id}/pay`,
      {},
      { headers: { "Idempotency-Key": idempotencyKey } }
    ),
  receipt: (id) => api.get(`/bookings/${id}/receipt`),
  review: (id, payload) => api.post(`/bookings/${id}/review`, payload),
};

export const walletAPI = {
  get: (params) => api.get("/wallet", { params }),
  topup: (amount) => api.post("/wallet/topup", { amount }),
};

export const notificationsAPI = {
  list: (params) => api.get("/notifications", { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
};

export const adminAPI = {
  stats: (params) => api.get("/admin/stats", { params }),
  users: (params) => api.get("/admin/users", { params }),
  bookings: (params) => api.get("/admin/bookings", { params }),
  exportBookingsCsv: (params) =>
    api.get("/admin/bookings/export.csv", { params, responseType: "blob" }),
  providers: (params) => api.get("/admin/providers", { params }),
  verifyProvider: (id) => api.patch(`/admin/providers/${id}/verify`),
  rejectProvider: (id, reason) => api.patch(`/admin/providers/${id}/reject`, { reason }),
};

export const publicAPI = {
  track: (trackingNumber) => api.get(`/public/track/${encodeURIComponent(trackingNumber)}`),
};
