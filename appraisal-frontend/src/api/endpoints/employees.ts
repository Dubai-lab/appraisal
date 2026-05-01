/**
 * Employees API Endpoints
 * Handles employee management API calls
 */

import api from '../axiosConfig';
import type { Employee, UpdateEmployeeRequest, EmployeesListResponse, EmployeeStatsResponse } from '../../types/employee.types';

const employeesApi = {
  // Get my employee profile
  getMyProfile: (): Promise<Employee> =>
    api.get('/employees/me').then((res) => res.data),

  // Get all employees with filters
  getAll: (params?: { search?: string; departmentId?: string; approvalStatus?: string; skip?: number; take?: number }): Promise<EmployeesListResponse> =>
    api.get('/employees', { params }).then((res) => res.data),

  // Get approved employees
  getApproved: (params?: { departmentId?: string; skip?: number; take?: number }): Promise<EmployeesListResponse> =>
    api.get('/employees/approved', { params }).then((res) => res.data),

  // Get employees by department
  getByDepartment: (departmentId: string): Promise<Employee[]> =>
    api.get(`/employees/department/${departmentId}`).then((res) => res.data),

  // Get employees by manager (direct reports)
  getByManager: (managerId: string): Promise<Employee[]> =>
    api.get(`/employees/manager/${managerId}`).then((res) => res.data),

  // Get single employee by ID
  getById: (id: string): Promise<Employee> =>
    api.get(`/employees/${id}`).then((res) => res.data),

  // Update employee profile
  update: (id: string, payload: UpdateEmployeeRequest): Promise<Employee> =>
    api.patch(`/employees/${id}`, payload).then((res) => res.data),

  // Get employee statistics (admin only)
  getStats: (): Promise<EmployeeStatsResponse> =>
    api.get('/employees/admin/stats').then((res) => res.data),

  // Search employees
  search: (term: string): Promise<Employee[]> =>
    api.get(`/employees/search/${term}`).then((res) => res.data),

  // HOD: Transfer employee to another department
  hodTransferDepartment: (employeeId: string, newDepartmentId: string): Promise<Employee> =>
    api.post(`/employees/${employeeId}/department-transfer`, { newDepartmentId }).then((res) => res.data),
};

export default employeesApi;
