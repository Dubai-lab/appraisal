/**
 * Appraisal Cycles API Endpoints
 * Handles appraisal cycle management API calls
 */

import api from '../axiosConfig';
import type { AppraisalCycle, CreateAppraisalCycleRequest, UpdateAppraisalCycleRequest, AppraisalCyclesListResponse } from '../../types/appraisal-cycle.types';

const cyclesApi = {
  // Create new appraisal cycle (admin only)
  create: (payload: CreateAppraisalCycleRequest): Promise<AppraisalCycle> =>
    api.post('/appraisal-cycles', payload).then((res) => res.data),

  // Get all cycles with filters
  getAll: (params?: { status?: string; skip?: number; take?: number }): Promise<AppraisalCyclesListResponse> =>
    api.get('/appraisal-cycles', { params }).then((res) => res.data),

  // Get active cycle
  getActive: (): Promise<AppraisalCycle> =>
    api.get('/appraisal-cycles/active').then((res) => res.data),

  // Get single cycle by ID
  getById: (id: string): Promise<AppraisalCycle> =>
    api.get(`/appraisal-cycles/${id}`).then((res) => res.data),

  // Get cycles by department (for employees)
  getCyclesByDepartment: (departmentId: string): Promise<AppraisalCycle[]> =>
    api.get(`/appraisal-cycles/department/${departmentId}`).then((res) => res.data),

  // Update cycle (admin only)
  update: (id: string, payload: UpdateAppraisalCycleRequest): Promise<AppraisalCycle> =>
    api.patch(`/appraisal-cycles/${id}`, payload).then((res) => res.data),

  // Activate cycle (admin only)
  activate: (id: string): Promise<AppraisalCycle> =>
    api.post(`/appraisal-cycles/${id}/activate`, {}).then((res) => res.data),

  // Close cycle (admin only)
  close: (id: string): Promise<AppraisalCycle> =>
    api.post(`/appraisal-cycles/${id}/close`, {}).then((res) => res.data),

  // Delete cycle (admin only)
  delete: (id: string): Promise<{ message: string }> =>
    api.delete(`/appraisal-cycles/${id}`).then((res) => res.data),
};

export default cyclesApi;
