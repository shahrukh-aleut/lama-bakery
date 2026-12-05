import { useCallback, useState } from "react";
import { api } from "../lib/api";
import { readSession, clearSession } from "../lib/session";

/* Admin login state and authenticated requests */
export function useAdmin() {
  const [session, setSession] = useState(() => readSession("admin"));
  const token = session?.token;

  const logout = useCallback(() => {
    clearSession("admin");
    setSession(null);
  }, []);

  const request = useCallback(
    async (path, options) => {
      try {
        return await api(path, { ...options, token });
      } catch (err) {
        if (err.status === 401 || err.status === 403) logout();
        throw err;
      }
    },
    [token, logout]
  );

  return { session, logout, request };
}
