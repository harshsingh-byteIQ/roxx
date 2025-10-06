import { HTTPSTATUS } from "../config/constants.js";

class ApiError extends Error {
  constructor(statusCode = HTTPSTATUS.INTERNAL_SERVER_ERROR, message = "Internal Server Error") {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
