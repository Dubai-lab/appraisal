/**
 * useAuthApi Hook
 * Custom hook for auth-related API calls using React Query
 */

import { useMutation } from '@tanstack/react-query';
import authApi from '../endpoints/auth';
import type { LoginRequest, ChangePasswordRequest, ForgotPasswordRequest, ResetPasswordRequest } from '../../types/user.types';

export const useLogin = () => {
  return useMutation({
    mutationFn: (credentials: LoginRequest) => authApi.login(credentials),
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => authApi.changePassword(data),
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) => authApi.forgotPassword(data),
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: (data: ResetPasswordRequest) => authApi.resetPassword(data),
  });
};
