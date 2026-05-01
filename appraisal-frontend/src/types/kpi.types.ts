/**
 * KPI TypeScript Types
 */

export type KPIStatus = 'draft' | 'active' | 'completed';

export interface KPI {
  id: string;
  name: string;
  description?: string;
  targetValue: number;
  actualValue?: number;
  currentValue?: number;
  unit: string;
  status: KPIStatus;
  weight?: number;
  objectiveId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateKPIRequest {
  name: string;
  description?: string;
  targetValue: number;
  unit: string;
  weight?: number;
  objectiveId: string;
}

export interface UpdateKPIRequest {
  name?: string;
  description?: string;
  targetValue?: number;
  unit?: string;
  status?: KPIStatus;
  weight?: number;
}

export interface UpdateKPIProgressRequest {
  currentValue: number;
}

export type KPIResponse = KPI;

export interface KPIsListResponse {
  data: KPI[];
  total: number;
  skip: number;
  take: number;
}
