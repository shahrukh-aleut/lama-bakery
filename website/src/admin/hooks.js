import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

/* Page, search and filters live in the address bar, so links and Back work */
export function useListParams() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const get = (key) => params.get(key) || "";

  const update = useCallback(
    (changes) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(changes)) {
            if (value === "" || value == null || (key === "page" && value === 1)) next.delete(key);
            else next.set(key, String(value));
          }
          return next;
        },
        { replace: true }
      ),
    [setParams]
  );

  return { page, get, update };
}

/* Loads one admin API address; reload() fetches it again */
export function useAdminData(admin, path, { refreshMs } = {}) {
  const { session, request } = admin;
  const [state, setState] = useState({ json: null, error: "", loading: true, updatedAt: null });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const ticket = ++latest.current;
    setState((s) => ({ ...s, loading: true }));
    try {
      const json = await request(path);
      // a newer request (another page or filter) replaces this one
      if (ticket === latest.current) setState({ json, error: "", loading: false, updatedAt: new Date() });
    } catch (err) {
      if (ticket === latest.current) setState((s) => ({ ...s, error: err.message, loading: false }));
    }
  }, [request, path]);

  useEffect(() => {
    if (!session) return undefined;
    reload();
    if (!refreshMs) return undefined;
    const timer = window.setInterval(reload, refreshMs);
    return () => window.clearInterval(timer);
  }, [session, reload, refreshMs]);

  const setError = useCallback((error) => setState((s) => ({ ...s, error })), []);

  return {
    data: state.json?.data,
    pagination: state.json?.pagination,
    error: state.error,
    loading: state.loading,
    updatedAt: state.updatedAt,
    reload,
    setError,
  };
}

/* Steps back when the current page no longer exists, e.g. after a delete */
export function useValidPage(page, pagination, update) {
  useEffect(() => {
    if (pagination && pagination.page === page && page > 1 && page > pagination.totalPages) {
      update({ page: Math.max(1, pagination.totalPages) });
    }
  }, [page, pagination, update]);
}
