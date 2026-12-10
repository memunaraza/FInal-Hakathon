import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "./api";

// const { data, loading, error, reload } = useFetch("/bookings", { status: "Completed" })
// reload() refreshes silently without a loading flash.
export function useFetch(url, params, enabled = true) {
  const [state, setState] = useState({ data: null, loading: enabled, error: "" });
  const key = JSON.stringify([url, params]);

  const load = useCallback(
    async (silent = false) => {
      if (!url) return;
      if (!silent) setState((s) => ({ ...s, loading: true, error: "" }));
      try {
        const { data } = await api.get(url, { params });
        setState({ data, loading: false, error: "" });
      } catch (e) {
        setState((s) => ({ ...s, loading: false, error: getErrorMessage(e), status: e?.response?.status }));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );

  useEffect(() => {
    if (enabled) load();
  }, [load, enabled]);

  return { ...state, reload: () => load(true) };
}
