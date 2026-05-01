/**
 * Admin API Endpoints
 * Handles admin-related API calls including HR/Manager creation, Department management, and Employee approval
 */

import api from '../axiosConfig';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import type {
  CreateHRRequest,
  CreateHRResponse,
  CreateViceChancellorRequest,
  CreateViceChancellorResponse,
  CreateManagerRequest,
  CreateManagerResponse,
  CreateDeanRequest,
  CreateDeanResponse,
  CreateHodRequest,
  CreateHodResponse,
  EmployeeDetailsResponse,
  ApproveEmployeeResponse,
  RejectEmployeeRequest,
  RejectEmployeeResponse,
} from '../../types/admin.types';
import type { CreateDepartmentRequest } from '../../types/department.types';
import type { Employee } from '../../types/employee.types';

// Types for dashboard
export interface DashboardStatistics {
  totalUsers: number;
  totalFaculties: number;
  totalDepartments: number;
  deans: number;
  hods: number;
  hrs: number;
  managers: number;
  employees: number;
  approvedEmployees: number;
  pendingEmployees: number;
  rejectedEmployees: number;
}

export interface SystemOverview {
  statistics: DashboardStatistics;
  recentUsers: any[];
  recentEmployees: Employee[];
  timestamp: Date;
}

const adminApi = {
  // ==========================================
  // HR MANAGEMENT
  // ==========================================
  createHR: (payload: CreateHRRequest): Promise<CreateHRResponse> =>
    api.post(API_ENDPOINTS.ADMIN.CREATE_HR, payload).then((res) => res.data),

  // ==========================================
  // VICE CHANCELLOR MANAGEMENT
  // ==========================================
  createViceChancellor: (payload: CreateViceChancellorRequest): Promise<CreateViceChancellorResponse> =>
    api.post(API_ENDPOINTS.ADMIN.CREATE_VICE_CHANCELLOR, payload).then((res) => res.data),

  // ==========================================
  // MANAGER MANAGEMENT (deprecated)
  // ==========================================
  createManager: (payload: CreateManagerRequest): Promise<CreateManagerResponse> =>
    api.post(API_ENDPOINTS.ADMIN.CREATE_MANAGER, payload).then((res) => res.data),

  // ==========================================
  // DEAN MANAGEMENT
  // ==========================================
  createDean: (payload: CreateDeanRequest): Promise<CreateDeanResponse> =>
    api.post(API_ENDPOINTS.ADMIN.CREATE_DEAN, payload).then((res) => res.data),

  // ==========================================
  // HOD MANAGEMENT
  // ==========================================
  createHod: (payload: CreateHodRequest): Promise<CreateHodResponse> =>
    api.post(API_ENDPOINTS.ADMIN.CREATE_HOD, payload).then((res) => res.data),

  // ==========================================
  // DEPARTMENT MANAGEMENT
  // ==========================================
  createDepartment: (payload: CreateDepartmentRequest) =>
    api.post(API_ENDPOINTS.ADMIN.CREATE_DEPARTMENT, payload).then((res) => res.data),

  // ==========================================
  // EMPLOYEE APPROVAL & VALIDATION
  // ==========================================
  getPendingEmployees: (): Promise<Employee[]> =>
    api.get(API_ENDPOINTS.ADMIN.PENDING_EMPLOYEES).then((res) => res.data),

  getEmployeeDetails: (id: string): Promise<EmployeeDetailsResponse> =>
    api.get(API_ENDPOINTS.ADMIN.EMPLOYEE_DETAILS(id)).then((res) => res.data),

  approveEmployee: (id: string, welcomeMessage?: string): Promise<ApproveEmployeeResponse> =>
    api.post(API_ENDPOINTS.ADMIN.APPROVE_EMPLOYEE(id), { welcomeMessage }).then((res) => res.data),

  rejectEmployee: (id: string, payload: RejectEmployeeRequest): Promise<RejectEmployeeResponse> =>
    api.post(API_ENDPOINTS.ADMIN.REJECT_EMPLOYEE(id), payload).then((res) => res.data),

  // ==========================================
  // DASHBOARD & ANALYTICS
  // ==========================================
  getDashboardStatistics: (): Promise<DashboardStatistics> =>
    api.get(API_ENDPOINTS.ADMIN.DASHBOARD_STATISTICS).then((res) => res.data),

  getSystemOverview: (): Promise<SystemOverview> =>
    api.get(API_ENDPOINTS.ADMIN.DASHBOARD_OVERVIEW).then((res) => res.data),

  getAllUsers: (skip: number = 0, take: number = 50, role?: string) => {
    const params = new URLSearchParams();
    params.append('skip', skip.toString());
    params.append('take', take.toString());
    if (role) params.append('role', role);
    return api
      .get(`${API_ENDPOINTS.ADMIN.USERS_LIST}?${params.toString()}`)
      .then((res) => res.data);
  },

  // ==========================================
  // ADMIN SETTINGS
  // ==========================================
  getSettings: () =>
    api.get(API_ENDPOINTS.ADMIN.SETTINGS).then((res) => res.data),

  updateSettings: (payload: any) =>
    api.put(API_ENDPOINTS.ADMIN.SETTINGS, payload).then((res) => res.data),

  getEmailSettings: () =>
    api.get(API_ENDPOINTS.ADMIN.EMAIL_SETTINGS).then((res) => res.data),

  updateEmailSettings: (payload: any) =>
    api.put(API_ENDPOINTS.ADMIN.EMAIL_SETTINGS, payload).then((res) => res.data),

  getAppraisalSettings: () =>
    api.get(API_ENDPOINTS.ADMIN.APPRAISAL_SETTINGS).then((res) => res.data),

  updateAppraisalSettings: (payload: any) =>
    api.put(API_ENDPOINTS.ADMIN.APPRAISAL_SETTINGS, payload).then((res) => res.data),

  getAppearanceSettings: () =>
    api.get(API_ENDPOINTS.ADMIN.APPEARANCE_SETTINGS).then((res) => res.data),

  updateAppearanceSettings: (payload: any) =>
    api.put(API_ENDPOINTS.ADMIN.APPEARANCE_SETTINGS, payload).then((res) => res.data),

  getSecuritySettings: () =>
    api.get(API_ENDPOINTS.ADMIN.SECURITY_SETTINGS).then((res) => res.data),

  updateSecuritySettings: (payload: any) =>
    api.put(API_ENDPOINTS.ADMIN.SECURITY_SETTINGS, payload).then((res) => res.data),
};

export default adminApi;
