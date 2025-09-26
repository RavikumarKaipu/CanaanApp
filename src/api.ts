

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export const API = {

  getUsers:()=>`${BASE_URL}/api/users`,
  saveUser:(userId:string | number)=>`${BASE_URL}/api/users/${userId}`,
  deleteUser:(userId:string | number)=>`${BASE_URL}/api/users/${userId}`,
  updateUserRole: (userId: number | string) => `${BASE_URL}/api/users/${userId}/role`,

  getProfile: (id: string | number) => `${BASE_URL}/api/profile/save/${id}`,
  updateProfile: () => `${BASE_URL}/api/profile/update`,
  saveProfile: () => `${BASE_URL}/api/profile/save`,

  // Auth
  login: () => `${BASE_URL}/api/auth/login`,
  signup: () => `${BASE_URL}/api/auth/signup`,
  forgotUsername: () => `${BASE_URL}/api/auth/forgot-username`,


  // OTP / Forgot Password
  verifyEmail: () => `${BASE_URL}/api/otp/verify-email`,
  sendOtp: () => `${BASE_URL}/api/otp/send-otp`,
  verifyOtp: () => `${BASE_URL}/api/otp/verify-otp`,
  updatePassword: () => `${BASE_URL}/api/otp/update-password`,

};
