import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Generic data-fetching hook: { data, loading, error, refetch }.
 * - `fetcher(signal)` must return a Promise.
 * - Re-runs when `deps` change.
 * - Previous request is aborted AND its result ignored (request id), so a slow old
 *   response can never overwrite a newer one.
 */
export function useFetch(fetcher, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const [tick, setTick] = useState(0);
  const latest = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    if (!enabled) return undefined;
    const id = ++latest.current;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcherRef.current(controller.signal)
      .then((data) => {
        if (id === latest.current) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError' || id !== latest.current) return;
        setState({ data: null, loading: false, error });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, enabled]);

  const refetch = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, refetch };
}
