/**
 * Faculty TypeScript Types
 * Aligned with backend Faculty entity
 */

import type { User } from './user.types';
import type { Department } from './department.types';

export interface Faculty {
  id: string;
  name: string;
  code: string;
  description?: string;
  dean?: User;
  departments?: Department[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFacultyRequest {
  name: string;
  code: string;
  description?: string;
  deanId?: string;
}

export interface UpdateFacultyRequest {
  name?: string;
  code?: string;
  description?: string;
  deanId?: string;
}

export interface AssignDeanRequest {
  userId: string;
}

export interface FacultiesListResponse {
  data: Faculty[];
  total: number;
  skip: number;
  take: number;
}

export interface FacultyDepartmentsResponse {
  faculty: Omit<Faculty, 'departments'>;
  departments: Department[];
  total: number;
}

export interface FacultyStats {
  totalDepartments: number;
  totalEmployees: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FacultyMetrics {
  faculty: Omit<Faculty, 'departments'>;
  statistics: FacultyStats;
}
