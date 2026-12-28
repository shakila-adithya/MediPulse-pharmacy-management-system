import { useEffect, useState } from "react";

/** Returns `value` once it has stopped changing, so typing does not send a request per key. */
export default function useDebounced(value, delay = 250) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timerId = window.setTimeout(() => setSettled(value), delay);
    return () => window.clearTimeout(timerId);
  }, [value, delay]);
  return settled;
}
