// Keeps the backend login (JWT + profile) in this browser.
// "customer" and "admin" are stored separately.
const key = (role) => `lama_session_${role}`;

export function readSession(role) {
  try {
    return JSON.parse(localStorage.getItem(key(role)));
  } catch {
    return null;
  }
}

export function saveSession(role, session) {
  try {
    localStorage.setItem(key(role), JSON.stringify(session));
  } catch {
    /* storage blocked: the login lasts only until the page reloads */
  }
}

export function clearSession(role) {
  try {
    localStorage.removeItem(key(role));
  } catch {
    /* nothing stored */
  }
}
