/**
 * Auth API Endpoints
 * Handles authentication-related API calls
 */

import api from '../axiosConfig';
import type { LoginRequest, LoginResponse, ForgotPasswordRequest, ResetPasswordRequest, ChangePasswordRequest, ChangePasswordResponse, OtpResponse } from '../../types/user.types';

const authApi = {
  // Login
  login: (payload: LoginRequest): Promise<LoginResponse> =>
    api.post('/auth/login', payload).then((res) => res.data),

  // Change password (for authenticated users)
  changePassword: (payload: ChangePasswordRequest): Promise<ChangePasswordResponse> =>
    api.post('/auth/change-password', payload).then((res) => res.data),

  // Request password reset OTP
  forgotPassword: (payload: ForgotPasswordRequest): Promise<OtpResponse> =>
    api.post('/auth/forgot-password', payload).then((res) => res.data),

  // Reset password with OTP
  resetPassword: (payload: ResetPasswordRequest): Promise<ChangePasswordResponse> =>
    api.post('/auth/reset-password', payload).then((res) => res.data),
};

export default authApi;
