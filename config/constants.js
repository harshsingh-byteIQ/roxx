const httpConfig = () => ({
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
});

export const HTTPSTATUS = httpConfig();

export const USER_TYPES = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  EMPLOYEE: 'Employee',
  // GENERAL: 'General',
  CLIENT: 'Client',
  VENDOR: 'Vendor',
  CUSTOMER: 'Customer',
  PRIVATE: 'Private'
};

export const CONTACT_TYPES = {
  CLIENT: 'Client',
  VENDOR: 'Vendor',
  EMPLOYEE: 'Employee',
  CUSTOMER: 'Customer',
  PRIVATE: 'Private',
  MANAGER: 'Manager'
};

export const OTP_CONFIG = {
  LENGTH: 6,
  EXPIRY: 300
};

export const MPIN_CONFIG = {
  LENGTH: 6,
  EXPIRY: 86400
};