import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { readSession, saveSession, clearSession } from "../lib/session";

const ShopContext = createContext(null);

/* Customer login + cart, shared by the whole site. The cart lives in the database. */
export function ShopProvider({ children }) {
  const [session, setSession] = useState(() => readSession("customer"));
  const [cart, setCart] = useState(null);
  const [cartError, setCartError] = useState("");
  const [cartNotice, setCartNotice] = useState(""); // the cart drawer is open while this is set
  const closeCart = useCallback(() => setCartNotice(""), []);
  const token = session?.token;

  const login = useCallback(({ token: newToken, user }) => {
    const next = { token: newToken, user };
    saveSession("customer", next);
    setSession(next);
  }, []);

  const logout = useCallback(() => {
    clearSession("customer");
    setSession(null);
    setCart(null);
    setCartError("");
    setCartNotice("");
  }, []);

  const updateUser = useCallback((user) => {
    setSession((current) => {
      if (!current) return current;
      const next = { ...current, user: { ...current.user, ...user } };
      saveSession("customer", next);
      return next;
    });
  }, []);

  /* Authenticated request. An expired login signs the customer out. */
  const request = useCallback(
    async (path, options) => {
      try {
        return await api(path, { ...options, token });
      } catch (err) {
        if (err.status === 401) logout();
        throw err;
      }
    },
    [token, logout]
  );

  const cartRequest = useCallback(
    async (path, options) => {
      const { data } = await request(path, options);
      setCart(data);
      setCartError("");
      return data;
    },
    [request]
  );

  const refreshCart = useCallback(async () => {
    if (!token) return;
    try {
      await cartRequest("/cart");
    } catch (err) {
      setCartError(err.message);
    }
  }, [token, cartRequest]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const value = useMemo(
    () => ({
      session,
      login,
      logout,
      updateUser,
      request,
      cart,
      cartError,
      cartCount: cart?.totalItems || 0,
      refreshCart,
      addToCart: (item) => cartRequest("/cart/items", { method: "POST", body: item }),
      setQuantity: (id, quantity) =>
        cartRequest(`/cart/items/${id}`, { method: "PUT", body: { quantity } }),
      cartNotice,
      openCart: setCartNotice,
      closeCart,
      removeItem: (id) => cartRequest(`/cart/items/${id}`, { method: "DELETE" }),
      clearCart: () => cartRequest("/cart/clear", { method: "DELETE" }),
    }),
    [session, login, logout, updateUser, request, cart, cartError, refreshCart, cartRequest, cartNotice, closeCart]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  return useContext(ShopContext);
}
