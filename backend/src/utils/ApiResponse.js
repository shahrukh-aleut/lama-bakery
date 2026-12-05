class ApiResponse {
  constructor(statusCode, message, data = null, pagination = null) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    if (pagination) this.pagination = pagination;
  }

  static success(message, data = null, statusCode = 200, pagination = null) {
    return new ApiResponse(statusCode, message, data, pagination);
  }

  send(res) {
    return res.status(this.statusCode).json({
      success: true,
      message: this.message,
      data: this.data,
      ...(this.pagination ? { pagination: this.pagination } : {}),
    });
  }
}

module.exports = ApiResponse;