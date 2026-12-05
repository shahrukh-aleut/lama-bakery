const logger = require("./logger");

// A serverless host may freeze the process once the response is sent, so work
// that continues afterwards (email, WhatsApp) has to be handed to the platform.
let waitUntil;
if (process.env.VERCEL) {
  ({ waitUntil } = require("@vercel/functions"));
}

module.exports = (task) => {
  const done = Promise.resolve(task).catch((err) =>
    logger.warn(`Background task failed: ${err.message}`)
  );
  if (waitUntil) waitUntil(done);
  return done;
};
