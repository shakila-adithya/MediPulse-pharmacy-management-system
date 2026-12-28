import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Loads data when the page opens and whenever `load` changes (wrap it in useCallback).
 * reload() refreshes quietly, keeping the current data on screen.
 */
export default function useLoad(load) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true });
  const latest = useRef(0);

  const run = useCallback(async (quiet) => {
    const requestNumber = ++latest.current;
    const isLatest = () => requestNumber === latest.current;
    if (!quiet) setState((previous) => ({ ...previous, error: null, isLoading: true }));
    try {
      const data = await load();
      if (isLatest()) setState({ data, error: null, isLoading: false });
    } catch (error) {
      if (isLatest()) setState((previous) => ({ ...previous, error: error.message, isLoading: false }));
    }
  }, [load]);

  useEffect(() => {
    const timerId = window.setTimeout(() => run(false), 0);
    return () => window.clearTimeout(timerId);
  }, [run]);

  const reload = useCallback(() => run(true), [run]);
  return { ...state, reload };
}
