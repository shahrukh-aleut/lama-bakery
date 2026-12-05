const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const API_ORIGIN = new URL(API_URL, window.location.origin).origin;

export const FALLBACK_IMAGE = "/assets/logo.png";

/* Photos stored by the backend have paths like /images/cake/x.webp */
export function imageUrl(path) {
  if (!path) return FALLBACK_IMAGE;
  return path.startsWith("/images/") ? `${API_ORIGIN}${path}` : path;
}

/* Returns the backend's { data, pagination } or throws an Error with a readable message */
export async function api(path, { method = "GET", body, token } = {}) {
  const isForm = body instanceof FormData;
  const headers = {};
  if (body && !isForm) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  // after any change, product lists must be read again
  if (method !== "GET") catalog.clear();

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Please check that the backend is running.");
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const details = json?.errors?.map((e) => e.message).join(". ");
    const error = new Error(details || json?.message || "Something went wrong. Please try again.");
    error.status = res.status;
    throw error;
  }
  return json;
}

const CATALOG_MS = 60000;
const catalog = new Map();

/* A shop category, kept for a minute so switching pages does not wait for the server */
export function loadCatalog(category) {
  const saved = catalog.get(category);
  if (saved && Date.now() - saved.at < CATALOG_MS) return saved.rows;
  const rows = apiAll(`/products?category=${category}`);
  catalog.set(category, { at: Date.now(), rows });
  rows.catch(() => catalog.delete(category));
  return rows;
}

/* Collects every page of a paginated list */
export async function apiAll(path, options) {
  const joiner = path.includes("?") ? "&" : "?";
  const rows = [];
  let page = 1;
  let totalPages = 1;
  do {
    const json = await api(`${path}${joiner}limit=100&page=${page}`, options);
    rows.push(...json.data);
    totalPages = json.pagination?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);
  return rows;
}
