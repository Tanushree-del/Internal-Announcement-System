import client, { unwrap } from "./client";

export const authApi = {
  register: (payload) => client.post("/api/auth/register", payload).then(unwrap),
  login: (payload) => client.post("/api/auth/login", payload).then(unwrap),
  refresh: (refreshToken) => client.post("/api/auth/refresh", { refreshToken }).then(unwrap),
};

export const announcementsApi = {
  getActive: () => client.get("/api/announcements/active").then(unwrap),
  getAll: () => client.get("/api/announcements").then(unwrap),
  create: (payload) => client.post("/api/announcements", payload).then(unwrap),
  update: (id, payload) => client.put(`/api/announcements/${id}`, payload).then(unwrap),
  updateVisibility: (id, active) =>
    client.patch(`/api/announcements/${id}/visibility`, { active }).then(unwrap),
  remove: (id) => client.delete(`/api/announcements/${id}`).then(unwrap),
};

export const adminApi = {
  getDashboard: () => client.get("/api/admin/dashboard").then(unwrap),
  getUsers: () => client.get("/api/admin/users").then(unwrap),
  createUser: (payload) => client.post("/api/admin/users", payload).then(unwrap),
};
