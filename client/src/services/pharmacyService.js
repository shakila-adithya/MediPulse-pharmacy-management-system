import apiClient from "./apiClient";
import { getLocation } from "../utils/location";

export const pharmacyService = {
  getCities: () => apiClient.get("/pharmacies/cities"),
  searchPharmacies: (filters = {}) => apiClient.get("/pharmacies", { ...filters, ...getLocation() }),
  getPharmacyById: (id) => apiClient.get(`/pharmacies/${encodeURIComponent(id)}`, getLocation()),
};
