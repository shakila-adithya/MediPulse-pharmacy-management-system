import apiClient from "./apiClient";

export const customerService = {
  listReservations: () => apiClient.get("/reservations"),
  reserve: (inventoryId, quantity) => apiClient.post("/reservations", { inventoryId, quantity }),
  cancelReservation: (id) => apiClient.post(`/reservations/${id}/cancel`),
  listAlerts: () => apiClient.get("/alerts"),
  createAlert: (inventoryId) => apiClient.post("/alerts", { inventoryId }),
  deleteAlert: (inventoryId) => apiClient.delete(`/alerts/${inventoryId}`),
};
