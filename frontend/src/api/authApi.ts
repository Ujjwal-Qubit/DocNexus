import api from "./axios";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  team_id: string;
  role: "Member";
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export const login = async (credentials: LoginRequest) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

export const sendOtp = async (data: RegisterRequest) => {
  const response = await api.post("/auth/send-otp", data);
  return response.data;
};

export const verifyOtp = async (data: VerifyOtpRequest) => {
  const response = await api.post("/auth/verify-otp", data);
  return response.data;
};

export interface ForgotPasswordRequest {
  email: string;
  team_id: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  new_password: string;
}

export const forgotPassword = async (data: ForgotPasswordRequest) => {
  const response = await api.post("/auth/forgot-password", data);
  return response.data;
};

export const resetPassword = (
  data: ResetPasswordRequest
) =>
  api.post(
    "/auth/reset-password",
    data
  );