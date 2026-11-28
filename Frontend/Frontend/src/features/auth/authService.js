
import API from "../../services/api";

// Register user
export const registerUser = async (userData) => {
  const response = await API.post("/auth/register", userData);
  return response.data;
};

// Login user
export const loginUser = async (userData) => {
  const response = await API.post("/auth/login", userData);
  return response.data;
};

// Verify registration OTP
export const verifyOtp = async (otpData) => {
  const response = await API.post("/auth/verify-otp", otpData);
  return response.data;
};

// Resend registration OTP
export const resendOtp = async (emailData) => {
  const response = await API.post("/auth/resend-otp", emailData);
  return response.data;
};

// Forgot password
export const forgotPassword = async (emailData) => {
  const response = await API.post("/auth/forgot-password", emailData);
  return response.data;
};

// Verify password reset OTP
export const verifyResetOtp = async (otpData) => {
  const response = await API.post("/auth/verify-reset-otp", otpData);
  return response.data;
};

// Reset password
export const resetPassword = async (passwordData) => {
  const response = await API.post("/auth/reset-password", passwordData);
  return response.data;
};

// Get logged-in user profile
export const getMyProfile = async () => {
  const response = await API.get("/users/me");
  return response.data;
};

// Update logged-in user profile
export const updateMyProfile = async (profileData) => {
  const response = await API.put("/users/me", profileData);
  return response.data;
};
