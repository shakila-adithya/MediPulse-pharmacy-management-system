import { useState } from "react";
import { LocateFixed } from "lucide-react";
import { getLocation, requestLocation } from "../../utils/location";

/** Says where distances are measured from, and lets the visitor use their own location. */
export default function LocationNote({ onChange }) {
  const [isShared, setIsShared] = useState(() => getLocation().lat !== undefined);
  const [error, setError] = useState("");

  const share = async () => {
    setError("");
    try {
      await requestLocation();
      setIsShared(true);
      onChange();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
      Distances are measured from {isShared ? "your location" : "central Colombo"}.
      {!isShared && (
        <button type="button" onClick={share} className="inline-flex items-center gap-1 font-semibold text-primary-600 hover:text-primary-700">
          <LocateFixed className="h-3.5 w-3.5" /> Use my location
        </button>
      )}
      {error && <span role="alert" className="text-danger-700">{error}</span>}
    </p>
  );
}
