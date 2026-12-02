import { useCallback, useEffect, useReducer, useRef } from "react";

/**
 * The data-view state machine.
 *
 *   idle ──load──▶ loading ──ok──▶ success ──reload──▶ refreshing ──ok──▶ success
 *                     │                                    │
 *                     └────────fail──▶ error ◀────fail─────┘
 *                                        │
 *                                      retry ──▶ loading
 *
 * `refreshing` = we already have data and are fetching newer data.
 * The old data stays on screen; this is what keeps the UI from flashing.
 */
const initial = { status: "idle", data: null, error: null };

function reducer(state, action) {
  switch (action.type) {
    case "start":
      // Have data already? Keep it and mark as refreshing instead of wiping.
      return state.data
        ? { ...state, status: "refreshing", error: null }
        : { status: "loading", data: null, error: null };
    case "ok":
      return { status: "success", data: action.data, error: null };
    case "fail":
      // Keep stale data so the UI can choose between full-page error and a
      // small "couldn't refresh" banner (partial failure).
      return { ...state, status: "error", error: action.error };
    default:
      return state;
  }
}

export function useAsync(fetcher, deps) {
  const [state, dispatch] = useReducer(reducer, initial);
  const requestId = useRef(0);

  const run = useCallback(() => {
    const id = ++requestId.current;
    const controller = new AbortController();
    dispatch({ type: "start" });

    fetcher(controller.signal)
      .then((data) => {
        if (id === requestId.current) dispatch({ type: "ok", data });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        if (id === requestId.current) dispatch({ type: "fail", error });
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => run(), [run]);

  return {
    ...state,
    isLoading: state.status === "loading",
    isRefreshing: state.status === "refreshing",
    isError: state.status === "error",
    retry: run,
  };
}
