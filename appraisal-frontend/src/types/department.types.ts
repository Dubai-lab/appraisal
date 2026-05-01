/**
 * Department TypeScript Types
 * Aligned with backend Department entity
 */

import type { User } from './user.types';
import type { Faculty } from './faculty.types';

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  faculty?: Faculty;
  manager?: User;
  hods?: User[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDepartmentRequest {
  name: string;
  code: string;
  description?: string;
  facultyId?: string;
  managerId?: string;
  hodId?: string;
}

export interface UpdateDepartmentRequest {
  name?: string;
  code?: string;
  description?: string;
  facultyId?: string;
  managerId?: string;
  hodId?: string;
}

export interface DepartmentsListResponse {
  data: Department[];
  total: number;
}
