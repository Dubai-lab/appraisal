/**
 * Appraisal Cycle TypeScript Types
 */

import type { Department } from './department.types';
import type { Objective } from './objective.types';

export type CycleStatus = 'planning' | 'active' | 'review' | 'completed' | 'closed' | 'draft';

export interface Faculty {
  id: string;
  name: string;
  code?: string;
  description?: string;
}

export interface AppraisalCycle {
  id: string;
  name: string;
  description?: string;
  startDate: Date | string;
  endDate: Date | string;
  status: CycleStatus; // 'active', 'draft', 'planning', 'review', 'completed', 'closed'
  selfReviewDeadline?: Date | string;
  managerReviewDeadline?: Date | string;
  appealDeadline?: Date | string;
  weights?: Record<string, number>;
  departments?: Department[];
  faculties?: Faculty[];
  objectives?: Objective[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAppraisalCycleRequest {
  name: string;
  description?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  selfReviewDeadline?: Date | string;
  managerReviewDeadline?: Date | string;
  appealDeadline?: Date | string;
  weights?: Record<string, number>;
  departmentIds?: string[];
  facultyIds?: string[];
}

export interface UpdateAppraisalCycleRequest {
  name?: string;
  description?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  status?: CycleStatus;
  selfReviewDeadline?: Date | string;
  managerReviewDeadline?: Date | string;
  appealDeadline?: Date | string;
  weights?: Record<string, number>;
  departmentIds?: string[];
  facultyIds?: string[];
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface AppraisalCycleResponse extends AppraisalCycle {}

export interface AppraisalCyclesListResponse {
  items: AppraisalCycle[];
  total: number;
}

/**
 * Deadline Status Types (Professional Feature)
 * Used for tracking and displaying deadline information
 */
export interface DeadlineInfo {
  date: Date | string | null;
  isExpired: boolean;
  daysRemaining: number;
  message: string;
}

export interface CycleDeadlineStatus {
  cycleId: string;
  cycleName: string;
  cycleStatus: CycleStatus;
  selfReviewDeadline: DeadlineInfo;
  managerReviewDeadline: DeadlineInfo;
}
