// The visitor's location is kept only in this browser tab and is sent only to sort by distance.
const KEY = "medipulse_location";

export function getLocation() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export function requestLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("This browser cannot share your location."));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const location = { lat: Number(coords.latitude.toFixed(4)), lng: Number(coords.longitude.toFixed(4)) };
        try {
          sessionStorage.setItem(KEY, JSON.stringify(location));
        } catch {
          // Storage is blocked: the caller still gets the location.
        }
        resolve(location);
      },
      () => reject(new Error("Location was not shared. Allow it in your browser and try again.")),
      { timeout: 10000 },
    );
  });
}
