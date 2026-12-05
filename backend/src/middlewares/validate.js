const { ZodError } = require("zod");
const ApiError = require("../utils/ApiError");

const formatZodError = (error) =>
  error.issues.map((issue) => ({
    field: issue.path.join(".") || issue.code,
    message: issue.message,
  }));

const validate = (schema) => (req, res, next) => {
  try {
    const result = {};
    for (const key of ["body", "query", "params"]) {
      if (schema[key]) {
        const parsed = schema[key].safeParse(req[key]);
        if (!parsed.success) {
          throw ApiError.unprocessable("Validation failed", formatZodError(parsed.error));
        }
        result[key] = parsed.data;
      }
    }
    Object.assign(req, result);
    return next();
  } catch (err) {
    return next(err);
  }
};

const validateBody = (schema) => validate({ body: schema });

module.exports = { validate, validateBody, formatZodError, ZodError };