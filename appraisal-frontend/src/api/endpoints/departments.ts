/**
 * Departments API Endpoints
 * Handles department-related API calls
 */

import api from '../axiosConfig';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import type {
  CreateDepartmentRequest,
  UpdateDepartmentRequest,
  Department,
} from '../../types/department.types';

const departmentsApi = {
  // Get all departments
  list: (): Promise<Department[]> =>
    api.get(API_ENDPOINTS.DEPARTMENTS.LIST).then((res) => res.data),

  // Get HOD's own department
  getMyDepartment: (): Promise<Department> =>
    api.get('/departments/my-department').then((res) => res.data),

  // Get ALL departments where HOD is assigned (support for multiple departments)
  getMyDepartments: (): Promise<Department[]> =>
    api.get('/departments/my-departments/all').then((res) => res.data).catch(() => []),

  // Get departments by faculty (for HOD)
  getByFaculty: (facultyId: string): Promise<Department[]> =>
    api.get(`/departments/faculty/${facultyId}`).then((res) => res.data),

  // Get single department
  getOne: (id: string): Promise<Department> =>
    api.get(API_ENDPOINTS.DEPARTMENTS.GET_ONE(id)).then((res) => res.data),

  // Create department
  create: (payload: CreateDepartmentRequest): Promise<Department> =>
    api.post(API_ENDPOINTS.DEPARTMENTS.CREATE, payload).then((res) => res.data),

  // Update department
  update: (id: string, payload: UpdateDepartmentRequest): Promise<Department> =>
    api.patch(API_ENDPOINTS.DEPARTMENTS.UPDATE(id), payload).then((res) => res.data),

  // Delete department
  delete: (id: string): Promise<{ message: string }> =>
    api.delete(API_ENDPOINTS.DEPARTMENTS.DELETE(id)).then((res) => res.data),
};

export default departmentsApi;
