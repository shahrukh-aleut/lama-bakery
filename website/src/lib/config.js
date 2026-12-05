import { useEffect, useState } from "react";
import { api } from "./api";

const OFF = { onlinePayment: false, whatsappUpdates: false, otpLogin: true };

/* Optional features the backend has switched on (they need API keys there) */
export function useShopConfig() {
  const [config, setConfig] = useState(OFF);

  useEffect(() => {
    let stale = false;
    api("/config")
      .then(({ data }) => !stale && setConfig(data))
      .catch(() => undefined); // cash orders keep working without it
    return () => {
      stale = true;
    };
  }, []);

  return config;
}
