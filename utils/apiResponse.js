import { HTTPSTATUS } from "../config/constants.js";

class ApiResponse {
  constructor(statusCode = HTTPSTATUS.OK, data, message = "Success") {
    this.success = statusCode < 400;
    this.data = data;
    this.message = message;
  }
}

export default ApiResponse;
