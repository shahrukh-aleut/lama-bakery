const parsePagination = (query = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 12, 1), 100);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

const buildPagination = ({ page, limit, total }) => {
  const totalPages = Math.ceil(total / limit) || 0;
  return { page, limit, total, totalPages };
};

const allowedSort = (sort, allowed = []) => {
  if (!sort || !allowed.includes(sort)) return null;
  return sort;
};

module.exports = { parsePagination, buildPagination, allowedSort };