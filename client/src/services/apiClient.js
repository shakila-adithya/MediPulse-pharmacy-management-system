/**
 * Central API client.
 *
 * Shared client for the backend API. Every service module uses it.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

// Sent when the session has ended, so the app can return to the login page.
export const SESSION_ENDED_EVENT = "medipulse:session-ended";

async function request(method, path, { params, body } = {}) {
  const url = new URL(BASE_URL + path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, value);
      }
    });
  }

  const requestOptions = {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (method !== "GET" && body) {
    requestOptions.body = JSON.stringify(body);
  }

  const response = await fetch(url.toString(), requestOptions);

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("/auth/")) window.dispatchEvent(new Event(SESSION_ENDED_EVENT));
    const error = await response.json().catch(() => ({ message: response.statusText }));
    const requestError = new Error(error.message || "Request failed");
    requestError.status = response.status;
    requestError.fields = error.fields || {};
    throw requestError;
  }

  if (response.status === 204) return null;
  return response.json();
}

const apiClient = {
  get: (path, params) => request("GET", path, { params }),
  post: (path, body) => request("POST", path, { body }),
  put: (path, body) => request("PUT", path, { body }),
  patch: (path, body) => request("PATCH", path, { body }),
  delete: (path) => request("DELETE", path),
};

export default apiClient;
