import apiClient from "./apiClient";

export const adminService = {
  getSummary: () => apiClient.get("/admin/summary"),
  listActivity: () => apiClient.get("/admin/activity"),
  listUsers: (filters) => apiClient.get("/admin/users", filters),
  setUserStatus: (id, status) => apiClient.patch(`/admin/users/${id}/status`, { status }),
  resetPassword: (id) => apiClient.post(`/admin/users/${id}/reset-password`),
  listPharmacies: () => apiClient.get("/admin/pharmacies"),
  setPharmacyStatus: (id, status) => apiClient.patch(`/admin/pharmacies/${id}/status`, { status }),
  listMedicines: () => apiClient.get("/admin/medicines"),
  createMedicine: (payload) => apiClient.post("/admin/medicines", payload),
  updateMedicine: (id, payload) => apiClient.put(`/admin/medicines/${id}`, payload),
};
