/**
 * Employee TypeScript Types
 * Aligned with backend Employee entity from src/modules/employees/entities/employee.entity.ts
 */

/**
 * Employee TypeScript Types
 * Aligned with backend Employee entity from src/modules/employees/entities/employee.entity.ts
 */
import type { User } from './user.types';
import type { Department } from './department.types';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type EmploymentType = 'full-time' | 'part-time' | 'contract';

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle?: string;
  employmentType?: EmploymentType;
  salaryLevel?: number;
  dateOfHire?: Date;
  dateOfBirth?: Date;
  address?: string;
  nationalId?: string;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  user?: User;
  department?: Department;
  manager?: User;
  createdBy?: User;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  employeeCode: string;
  jobTitle?: string;
  employmentType?: EmploymentType;
  salaryLevel?: number;
  dateOfHire?: Date;
  dateOfBirth?: Date;
  address?: string;
  nationalId?: string;
  departmentId?: string;
  managerId?: string;
}

export interface UpdateEmployeeRequest {
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  employmentType?: EmploymentType;
  salaryLevel?: number;
  dateOfBirth?: Date;
  address?: string;
  departmentId?: string;
  managerId?: string;
}

export type EmployeeResponse = Employee;

export interface EmployeesListResponse {
  data: Employee[];
  total: number;
  skip: number;
  take: number;
}

export interface EmployeeStatsResponse {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface MyProfile extends Employee {}
