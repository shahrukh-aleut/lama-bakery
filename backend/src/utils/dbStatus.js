// Whether the database could be reached at start-up. /health shows it, so a
// wrong password or a blocked host is visible in the browser instead of a bare 503.
// tables: null (not asked for), "creating", "ready" or "failed" (see AUTO_MIGRATE).
const state = { connected: false, errorCode: null, attempts: 0, tables: null, tablesErrorCode: null };
module.exports = state;
