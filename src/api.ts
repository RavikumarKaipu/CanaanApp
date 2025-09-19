// src/api.ts
const BASE_URL = "http://localhost:5000";

export const API = {
  // Profile
  getProfile: (email: string) => `${BASE_URL}/api/profile/${email}`,
  updateProfile: () => `${BASE_URL}/api/profile/update`,
  saveProfile: () => `${BASE_URL}/api/profile/save`,

  // Auth
  login: () => `${BASE_URL}/api/auth/login`,
  signup: () => `${BASE_URL}/api/auth/signup`,

  // OTP / Forgot Password
  verifyEmail: () => `${BASE_URL}/api/otp/verify-email`,
  sendOtp: () => `${BASE_URL}/api/otp/send-otp`,
  verifyOtp: () => `${BASE_URL}/api/otp/verify-otp`,
  updatePassword: () => `${BASE_URL}/api/otp/update-password`,
};
