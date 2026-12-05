const ApiError = require("../../src/utils/ApiError");
const ApiResponse = require("../../src/utils/ApiResponse");

describe("ApiError / ApiResponse", () => {
  it("builds operational errors with status codes", () => {
    const err = ApiError.notFound("Missing");
    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe("Missing");
  });

  it("serializes success responses with pagination", () => {
    const res = ApiResponse.success("ok", { a: 1 }, 200, {
      page: 1,
      limit: 10,
      total: 5,
      totalPages: 1,
    });
    expect(res.statusCode).toBe(200);
    expect(res.data).toEqual({ a: 1 });
    expect(res.pagination.total).toBe(5);
  });
});