import apiClient from "./apiClient";
import { getLocation } from "../utils/location";

export const medicineService = {
  getCategories: () => apiClient.get("/medicines/categories"),
  searchListings: (filters = {}) => apiClient.get("/medicines/listings", { ...filters, ...getLocation() }),
  getMedicineById: (id) => apiClient.get(`/medicines/${encodeURIComponent(id)}`, getLocation()),
};
