/**
 * Objectives API Endpoints
 * Handles objective management API calls
 */

import api from '../axiosConfig';
import type { Objective, CreateObjectiveRequest, UpdateObjectiveRequest, ObjectivesListResponse } from '../../types/objective.types';

const objectivesApi = {
  // Create new objective
  create: (payload: CreateObjectiveRequest): Promise<Objective> =>
    api.post('/objectives', payload).then((res) => res.data),

  // Get all objectives with filters
  getAll: (params?: { cycleId?: string; employeeId?: string; status?: string; skip?: number; take?: number }): Promise<ObjectivesListResponse> =>
    api.get('/objectives', { params }).then((res) => res.data),

  // Get objectives for current active cycle
  getForActiveCycle: (employeeId: string): Promise<Objective[]> =>
    api.get(`/objectives/cycle/active/${employeeId}`).then((res) => res.data),

  // Get approved objectives for current active cycle (for appraisal review)
  getApprovedForActiveCycle: (employeeId: string): Promise<Objective[]> =>
    api.get(`/objectives/cycle/active-approved/${employeeId}`).then((res) => res.data),

  // Get single objective by ID
  getById: (id: string): Promise<Objective> =>
    api.get(`/objectives/${id}`).then((res) => res.data),

  // Submit personal objective for HOD review
  submit: (payload: { title: string; description?: string; category: string; weight?: number; targetValue?: number; unit?: string; dueDate?: string }): Promise<Objective> =>
    api.post('/objectives/submit', payload).then((res) => res.data),

  // Submit multiple personal objectives at once for HOD review
  submitBulk: (payload: { objectives: Array<{ title: string; description?: string; category: string; weight?: number; targetValue?: number; unit?: string; dueDate?: string }> }): Promise<Objective[]> =>
    api.post('/objectives/submit/bulk', payload).then((res) => res.data),

  // Get pending review objectives for HOD
  getPendingReviewForHOD: (params?: { skip?: number; take?: number; employeeId?: string }): Promise<{ data: Objective[]; total: number; skip: number; take: number }> =>
    api.get('/objectives/hod/pending-for-review', { params }).then((res) => res.data),

  // Get approved objectives for HOD (HOD-managed employees who submitted approved goals)
  getApprovedReviewForHOD: (params?: { skip?: number; take?: number; employeeId?: string }): Promise<{ data: Objective[]; total: number; skip: number; take: number }> =>
    api.get('/objectives/hod/approved', { params }).then((res) => res.data),

  // Get revision-requested objectives for HOD
  getRevisionRequestedForHOD: (params?: { skip?: number; take?: number; employeeId?: string }): Promise<{ data: Objective[]; total: number; skip: number; take: number }> =>
    api.get('/objectives/hod/revision-requested', { params }).then((res) => res.data),

  // Review employee goal (HOD)
  review: (id: string, payload: { action: 'approve' | 'request-revision'; comment?: string }): Promise<Objective> =>
    api.patch(`/objectives/${id}/review`, payload).then((res) => res.data),

  // Update objective
  update: (id: string, payload: UpdateObjectiveRequest): Promise<Objective> =>
    api.patch(`/objectives/${id}`, payload).then((res) => res.data),

  // Delete objective
  delete: (id: string): Promise<{ message: string }> =>
    api.delete(`/objectives/${id}`).then((res) => res.data),
};

export default objectivesApi;
