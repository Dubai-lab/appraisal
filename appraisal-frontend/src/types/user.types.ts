/**
 * User TypeScript Types
 * Aligned with backend User entity from src/modules/users/entities/user.entity.ts
 */

export interface Role {
  id: string;
  name: 'ADMIN' | 'HR' | 'VICE_CHANCELLOR' | 'EMPLOYEE' | 'HOD' | 'DEAN';
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  department?: {
    id: string;
    name: string;
    hod?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  profilePhotoUrl?: string;
  role: Role;
  isActive: boolean;
  defaultPasswordUsed: boolean;
  mustChangePassword: boolean;
  lastLoginAt?: Date;
  employee?: Employee;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: User;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export interface OtpResponse {
  message: string;
  email: string;
}

export type UserProfile = User;

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  profilePhotoUrl?: string;
}
