/**
 * Faculties API Endpoints
 * Handles faculty management API calls
 */

import api from '../axiosConfig';
import type {
  Faculty,
  CreateFacultyRequest,
  UpdateFacultyRequest,
  AssignDeanRequest,
  FacultiesListResponse,
  FacultyDepartmentsResponse,
  FacultyMetrics,
} from '../../types/faculty.types';

const facultiesApi = {
  // Get all faculties with pagination
  getAll: (params?: { skip?: number; take?: number }): Promise<FacultiesListResponse> =>
    api.get('/faculties', { params }).then((res) => res.data),

  // Get single faculty by ID
  getById: (id: string): Promise<Faculty> =>
    api.get(`/faculties/${id}`).then((res) => res.data),

  // Create new faculty
  create: (payload: CreateFacultyRequest): Promise<Faculty> =>
    api.post('/faculties', payload).then((res) => res.data),

  // Update faculty
  update: (id: string, payload: UpdateFacultyRequest): Promise<Faculty> =>
    api.patch(`/faculties/${id}`, payload).then((res) => res.data),

  // Delete faculty
  delete: (id: string): Promise<{ message: string }> =>
    api.delete(`/faculties/${id}`).then((res) => res.data),

  // Assign dean to faculty
  assignDean: (id: string, payload: AssignDeanRequest): Promise<Faculty> =>
    api.post(`/faculties/${id}/assign-dean`, payload).then((res) => res.data),

  // Remove dean from faculty
  removeDean: (id: string): Promise<{ message: string }> =>
    api.post(`/faculties/${id}/remove-dean`, {}).then((res) => res.data),

  // Get departments in faculty
  getDepartments: (facultyId: string): Promise<FacultyDepartmentsResponse> =>
    api.get(`/faculties/${facultyId}/departments`).then((res) => res.data),

  // Get faculty statistics
  getStats: (facultyId: string): Promise<FacultyMetrics> =>
    api.get(`/faculties/${facultyId}/stats`).then((res) => res.data),

  // Find faculty by code
  findByCode: (code: string): Promise<Faculty> =>
    api.get(`/faculties/code/${code}`).then((res) => res.data),
};

export default facultiesApi;
