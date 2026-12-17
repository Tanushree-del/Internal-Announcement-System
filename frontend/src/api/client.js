import axios from "axios";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/$/, "");

export const TOKEN_STORAGE_KEY = "announcement_portal_auth";

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(authData) {
  if (!authData) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } else {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(authData));
  }
}

export class ApiError extends Error {
  constructor(message, status = 500, fieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

client.interceptors.request.use((config) => {
  const auth = getStoredAuth();
  if (auth?.accessToken) {
    config.headers.Authorization = `Bearer ${auth.accessToken}`;
  }
  return config;
});

let isRefreshing = false;
let pendingQueue = [];

function processQueue(error, newToken = null) {
  pendingQueue.forEach((p) => (error ? p.reject(error) : p.resolve(newToken)));
  pendingQueue = [];
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes("/api/auth/")
    ) {
      const stored = getStoredAuth();
      if (stored?.refreshToken) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            pendingQueue.push({ resolve, reject });
          }).then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return client(originalRequest);
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const res = await axios.post(`${BASE_URL}/api/auth/refresh`, {
            refreshToken: stored.refreshToken,
          });
          const refreshed = res.data?.data;
          setStoredAuth(refreshed);
          processQueue(null, refreshed.accessToken);
          originalRequest.headers.Authorization = `Bearer ${refreshed.accessToken}`;
          return client(originalRequest);
        } catch (refreshErr) {
          processQueue(refreshErr, null);
          setStoredAuth(null);
          window.dispatchEvent(new Event("auth:expired"));
        } finally {
          isRefreshing = false;
        }
      }
    }

    const payload = error.response?.data;
    const message =
      payload?.message ||
      error.message ||
      "Unable to connect to server";
    const fieldErrors = payload?.errors || {};

    return Promise.reject(new ApiError(message, status || 0, fieldErrors));
  }
);

export function unwrap(response) {
  return response.data?.data;
}

export default client;
