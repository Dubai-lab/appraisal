/**
 * Admin TypeScript Types
 * Aligned with admin backend endpoints and functionalities
 */

import type { Employee } from './employee.types';
import type { User } from './user.types';

/**
 * HR Creation DTO
 */
export interface CreateHRRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface CreateHRResponse {
  message: string;
  user: User;
}

/**
 * Manager Creation DTO (Deprecated - use ViceChancellor instead)
 */
export interface CreateManagerRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface CreateManagerResponse {
  message: string;
  user: User;
}

/**
 * Vice Chancellor Creation DTO
 */
export interface CreateViceChancellorRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface CreateViceChancellorResponse {
  message: string;
  user: User;
}

/**
 * DEAN Creation DTO
 */
export interface CreateDeanRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface CreateDeanResponse {
  message: string;
  user: User;
}

/**
 * HOD Creation DTO
 */
export interface CreateHodRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface CreateHodResponse {
  message: string;
  user: User;
}

/**
 * Employee Approval/Rejection
 */
export interface EmployeeDetailsResponse {
  employee: Employee;
  attachments: Attachment[];
}

export interface ApproveEmployeeRequest {
  welcomeMessage?: string;
}

export interface ApproveEmployeeResponse {
  message: string;
  employee: Employee;
}

export interface RejectEmployeeRequest {
  reason: string;
}

export interface RejectEmployeeResponse {
  message: string;
  employee: Employee;
}

/**
 * Pending Employees List
 */
export interface PendingEmployeesResponse {
  data: Employee[];
  total: number;
}

/**
 * Attachment entity for documents
 */
export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize?: number;
  mimeType?: string;
  ownerType: string;
  ownerId: string;
  uploadedBy?: User;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Admin Statistics
 */
export interface AdminStatsResponse {
  totalEmployees: number;
  pendingEmployees: number;
  approvedEmployees: number;
  rejectedEmployees: number;
  totalDepartments: number;
  totalManagers: number;
  totalHRs: number;
}
