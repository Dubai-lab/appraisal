/**
 * KPIs API Endpoints
 * Handles KPI management API calls
 */

import api from '../axiosConfig';
import type { KPI, CreateKPIRequest, UpdateKPIRequest, UpdateKPIProgressRequest, KPIsListResponse } from '../../types/kpi.types';

const kpisApi = {
  // Create new KPI
  create: (payload: CreateKPIRequest): Promise<KPI> =>
    api.post('/kpis', payload).then((res) => res.data),

  // Get all KPIs with filters
  getAll: (params?: { skip?: number; take?: number }): Promise<KPIsListResponse> =>
    api.get('/kpis', { params }).then((res) => res.data),

  // Get KPIs for specific objective
  getByObjective: (objectiveId: string): Promise<KPI[]> =>
    api.get(`/kpis/objective/${objectiveId}`).then((res) => res.data),

  // Get single KPI by ID
  getById: (id: string): Promise<KPI> =>
    api.get(`/kpis/${id}`).then((res) => res.data),

  // Update KPI
  update: (id: string, payload: UpdateKPIRequest): Promise<KPI> =>
    api.patch(`/kpis/${id}`, payload).then((res) => res.data),

  // Update KPI progress
  updateProgress: (id: string, payload: UpdateKPIProgressRequest): Promise<KPI> =>
    api.patch(`/kpis/${id}/progress`, payload).then((res) => res.data),

  // Delete KPI
  delete: (id: string): Promise<{ message: string }> =>
    api.delete(`/kpis/${id}`).then((res) => res.data),
};

export default kpisApi;
