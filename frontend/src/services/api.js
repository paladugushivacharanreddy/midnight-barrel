import axios from "axios";

function resolveApiBaseUrl() {
  const configuredUrl = (import.meta.env.VITE_API_URL || "").trim();
  const browserHost = window.location.hostname;
  const isLocalBrowser = ["localhost", "127.0.0.1", "::1"].includes(browserHost);

  if (configuredUrl) {
    try {
      const url = new URL(configuredUrl);
      const configuredIsLocal = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
      if (configuredIsLocal && !isLocalBrowser) {
        url.hostname = browserHost;
      }
      return url.toString().replace(/\/+$/, "");
    } catch {
      return configuredUrl.replace(/\/+$/, "");
    }
  }

  return `${window.location.protocol}//${browserHost}:5000/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();
const TOKEN_KEY = "midnight_barrel_token";
const DEV_LOGGING = import.meta.env.DEV;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (DEV_LOGGING) {
    console.info("[Midnight Barrel API] request", {
      method: config.method,
      url: `${config.baseURL}${config.url}`,
    });
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (DEV_LOGGING) {
      console.info("[Midnight Barrel API] response", {
        status: response.status,
        url: `${response.config.baseURL}${response.config.url}`,
      });
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
    }
    console.error("[Midnight Barrel API] error", {
      message: error.message,
      status: error.response?.status,
      url: error.config ? `${error.config.baseURL}${error.config.url}` : undefined,
      data: error.response?.data,
    });
    return Promise.reject(error);
  },
);

export function apiError(error) {
  return error.response?.data?.message || error.message || "Something went wrong";
}

export const authApi = {
  signup: (payload) => api.post("/auth/signup", payload),
  login: (payload) => api.post("/auth/login", payload),
  adminLogin: (payload) => api.post("/auth/admin/login", payload),
  me: () => api.get("/auth/me"),
};

export const drinksApi = {
  categories: () => api.get("/categories"),
  list: (params) => api.get("/drinks", { params }),
  trending: () => api.get("/drinks/trending"),
  details: (id) => api.get(`/drinks/${id}`),
  review: (id, payload) => api.post(`/drinks/${id}/reviews`, payload),
  favorite: (id) => api.post(`/drinks/${id}/favorite`),
  unfavorite: (id) => api.delete(`/drinks/${id}/favorite`),
};

export const ordersApi = {
  list: () => api.get("/orders"),
  place: (items, tableToken) => api.post("/orders", { items, table_token: tableToken }),
  details: (id) => api.get(`/orders/${id}`),
};

export const bookingsApi = {
  create: (payload) => api.post("/bookings", payload),
  list: () => api.get("/bookings"),
};

export const paymentsApi = {
  create: (payload) => api.post("/payments/create", payload),
  success: (payload) => api.post("/payments/success", payload),
  failure: (payload) => api.post("/payments/failure", payload),
  history: () => api.get("/payments/history"),
};

export const userApi = {
  dashboard: () => api.get("/users/dashboard"),
  profile: (payload) => api.put("/users/profile", payload),
  favorites: () => api.get("/favorites"),
  recommendations: () => api.get("/recommendations"),
};

export const experienceApi = {
  loyalty: () => api.get("/loyalty"),
  coupons: () => api.get("/coupons"),
  validateCoupon: (payload) => api.post("/coupons/validate", payload),
  notifications: () => api.get("/notifications"),
  markNotificationRead: (id) => api.patch(`/notifications/${id}/read`),
  aiRecommendations: (payload) => api.post("/ai/recommendations", payload),
  aiSuggestions: (query) => api.get("/ai/suggestions", { params: { q: query } }),
  bartender: (payload) => api.post("/ai/bartender", payload),
  qrTables: () => api.get("/qr/tables"),
  qrTable: (token) => api.get(`/qr/tables/${token}`),
};

export const adminApi = {
  summary: () => api.get("/admin/summary"),
  drinks: () => api.get("/admin/drinks"),
  createDrink: (payload) => api.post("/admin/drinks", payload),
  updateDrink: (id, payload) => api.put(`/admin/drinks/${id}`, payload),
  deleteDrink: (id) => api.delete(`/admin/drinks/${id}`),
  orders: () => api.get("/admin/orders"),
  updateOrderStatus: (id, status) => api.patch(`/admin/orders/${id}/status`, { status }),
  users: () => api.get("/admin/users"),
  inventory: () => api.get("/admin/inventory"),
  updateInventory: (id, payload) => api.put(`/admin/inventory/${id}`, payload),
  bookings: () => api.get("/admin/bookings"),
  updateBookingStatus: (id, payload) => api.patch(`/admin/bookings/${id}/status`, payload),
  payments: () => api.get("/admin/payments"),
  coupons: () => api.get("/admin/coupons"),
  createCoupon: (payload) => api.post("/admin/coupons", payload),
  tables: () => api.get("/admin/tables"),
  createTable: (payload) => api.post("/admin/tables", payload),
  broadcastNotification: (payload) => api.post("/admin/notifications/broadcast", payload),
};

export const analyticsApi = {
  summary: () => api.get("/analytics/summary"),
};

export { TOKEN_KEY };
export default api;
