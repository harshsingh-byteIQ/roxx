import { HTTPSTATUS } from "../config/constants.js";

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(error => error.message);
    return res.status(HTTPSTATUS.BAD_REQUEST).json({
      success: false,
      message: 'Validation error',
      errors
    });
  }
  
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(HTTPSTATUS.BAD_REQUEST).json({
      success: false,
      message: `Duplicate field value: ${field}. Please use another value.`
    });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Invalid token. Please log in again.'
    });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Token expired. Please log in again.'
    });
  }
  
  const statusCode = err.statusCode || HTTPSTATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
    statusCode
  });
};

export default errorHandler;