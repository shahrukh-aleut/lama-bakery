import { Navigate, useLocation } from "react-router-dom";
import { useShop } from "../context/ShopContext";

/* Sends signed-out visitors to the login page and brings them back after */
export default function RequireCustomer({ children }) {
  const { session } = useShop();
  const { pathname } = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: pathname }} />;
  return children;
}
