export const endpoints = {
  login: '/api/v1/login',
  loginOtp: (id) => `/api/v1/login/otp/${id}`,
  session: '/api/v1/session',
  logout: '/api/v1/logout',
  passwordResets: '/api/v1/password-resets',
  passwordResetVerification: '/api/v1/password-resets/verifications',
  currentPassword: '/api/v1/users/current/password',
  trustedDevices: '/api/v1/trusted-devices',
  trustedDevice: (id) => `/api/v1/trusted-devices/${id}`,
  departments: '/api/v1/departments',
  department: (id) => `/api/v1/departments/${id}`,
}
