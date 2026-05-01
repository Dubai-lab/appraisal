/**
 * HR API Endpoints
 * Handles HR-related API calls including employee creation, document uploads, and HR-specific operations
 */

import api from '../axiosConfig';
import type { Employee, UpdateEmployeeRequest, EmployeesListResponse } from '../../types/employee.types';

const hrApi = {
  // ==========================================
  // EMPLOYEE CREATION
  // ==========================================
  createEmployee: (payload: {
    employeeCode: string;
    firstName: string;
    lastName: string;
    email: string;
    nationalId: string;
    address?: string;
    jobTitle?: string;
    departmentId: string;
    dateOfBirth?: string;
    dateOfHire?: string;
  }): Promise<Employee> =>
    api.post('/hr/employee', payload).then((res) => res.data),

  // ==========================================
  // DOCUMENT UPLOADS
  // ==========================================
  uploadDocuments: (employeeId: string, files: File[]): Promise<{ message: string }> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    return api.post(`/hr/upload/${employeeId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }).then((res) => res.data);
  },

  // ==========================================
  // MY EMPLOYEES (Created by this HR)
  // ==========================================
  getMyEmployees: (): Promise<Employee[]> =>
    api.get('/hr/my-employees').then((res) => res.data),

  // ==========================================
  // GET ALL EMPLOYEES (for HR directory)
  // ==========================================
  getAllEmployees: (params?: {
    search?: string;
    departmentId?: string;
    approvalStatus?: string;
    skip?: number;
    take?: number;
  }): Promise<EmployeesListResponse> =>
    api.get('/employees', { params }).then((res) => res.data),

  // ==========================================
  // GET APPROVED EMPLOYEES ONLY
  // ==========================================
  getApprovedEmployees: (params?: {
    departmentId?: string;
    skip?: number;
    take?: number;
  }): Promise<EmployeesListResponse> =>
    api.get('/employees/approved', { params }).then((res) => res.data),

  // ==========================================
  // GET SINGLE EMPLOYEE DETAILS
  // ==========================================
  getEmployeeDetails: (id: string): Promise<Employee> =>
    api.get(`/employees/${id}`).then((res) => res.data),

  // ==========================================
  // UPDATE EMPLOYEE (by HR)
  // ==========================================
  updateEmployee: (id: string, payload: UpdateEmployeeRequest): Promise<Employee> =>
    api.patch(`/employees/${id}`, payload).then((res) => res.data),

  // ==========================================
  // GET EMPLOYEES BY DEPARTMENT
  // ==========================================
  getByDepartment: (departmentId: string): Promise<Employee[]> =>
    api.get(`/employees/department/${departmentId}`).then((res) => res.data),

  // ==========================================
  // SEARCH EMPLOYEES
  // ==========================================
  searchEmployees: (term: string): Promise<Employee[]> =>
    api.get(`/employees/search/${term}`).then((res) => res.data),

  // ==========================================
  // UPDATE EMPLOYEE DEPARTMENT (HR)
  // ==========================================
  updateEmployeeDepartment: (employeeId: string, departmentId: string): Promise<Employee> =>
    api.post(`/hr/employee/${employeeId}/department`, { departmentId }).then((res) => res.data),
};

export default hrApi;
