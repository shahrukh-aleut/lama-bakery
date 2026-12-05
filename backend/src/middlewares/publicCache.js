// For answers that are the same for every visitor (catalogue, shop settings).
// Only Vercel's CDN keeps a copy near the visitor: for 30 seconds, then it is
// refreshed in the background for another minute. Browsers always ask again, so
// a change made by the admin is never held back on the visitor's own device.
const publicCache = (req, res, next) => {
  res.set({
    "Cache-Control": "public, max-age=0, must-revalidate",
    "Vercel-CDN-Cache-Control": "max-age=30, stale-while-revalidate=60",
  });
  next();
};

module.exports = publicCache;
