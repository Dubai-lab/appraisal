/**
 * Final Appraisal and Appeal Window Types
 * Employee-facing final appraisal after dean approval
 */

import type { Employee } from './employee.types';
import type { Department } from './department.types';

export interface AppealWindow {
  isOpen: boolean;
  openedAt: Date | string;
  closesAt: Date | string;
  daysRemaining: number;
}

export interface FinalAppraisal {
  managerRating: number | string;
  managerRecommendation: string;
  managerComments: string;
  managerSubmittedAt: Date | string;
  deanConsistencyCheck: string;
  deanRecommendationOverride?: string;
  deanOverrideJustification?: string;
  deanApprovedAt: Date | string;
  finalRating: string;
  finalComments: string;
}

export interface EmployeeFinalAppraisalResponse {
  appraisalCycleId: string;
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    employeeCode: string;
    department: Department;
  };
  finalAppraisal: FinalAppraisal;
  appealWindow: AppealWindow;
  flaggedForAppeal: boolean;
  flaggedForHRAction: boolean;
}

export interface HodDeanFeedbackResponse {
  managerReviewId: string;
  employee: Employee;
  yourRating: number | string;
  yourRecommendation: string;
  yourComments: string;
  deanFeedback: {
    consistencyCheck: string;
    recommendationOverride?: string;
    overrideJustification?: string;
    deanApprovedAt: Date | string;
    deanComments?: string;
  };
  flaggedForAppeal: boolean;
  flaggedForHRAction: boolean;
}
