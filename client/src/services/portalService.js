// Pharmacy staff area. The API limits every call to the signed-in owner's pharmacy.
import apiClient from "./apiClient";

export const portalService = {
  getProfile: () => apiClient.get("/pharmacy/profile"),
  saveProfile: (payload) => apiClient.put("/pharmacy/profile", payload),
  getSummary: () => apiClient.get("/pharmacy/summary"),
  listInventory: () => apiClient.get("/pharmacy/inventory"),
  listAddableMedicines: () => apiClient.get("/pharmacy/inventory/addable"),
  addInventory: (payload) => apiClient.post("/pharmacy/inventory", payload),
  updateInventory: (id, payload) => apiClient.patch(`/pharmacy/inventory/${id}`, payload),
  removeInventory: (id) => apiClient.delete(`/pharmacy/inventory/${id}`),
  listReservations: () => apiClient.get("/pharmacy/reservations"),
  updateReservation: (id, status, reason) => apiClient.patch(`/pharmacy/reservations/${id}`, { status, reason }),
};
