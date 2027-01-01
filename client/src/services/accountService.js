import apiClient from "./apiClient";

export const accountService = {
  updateProfile: (payload) => apiClient.patch("/auth/profile", payload),
  changePassword: (payload) => apiClient.post("/auth/password", payload),
  listNotifications: () => apiClient.get("/notifications"),
  markRead: (id) => apiClient.post(`/notifications/${id}/read`),
  markAllRead: () => apiClient.post("/notifications/read-all"),
};
