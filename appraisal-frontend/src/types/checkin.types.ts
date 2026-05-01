/**
 * Mid-Cycle Checkin TypeScript Types
 * 
 * Represents informal progress conversations between employees and HODs
 * at the midpoint of an appraisal cycle for coaching and support
 */

export type CheckinStatus = 'scheduled' | 'completed' | 'postponed';

export interface MidCycleCheckin {
  id: string;
  employeeId: string;
  cycleId: string;
  hodUserId: string;
  employeeProgress?: string; // What has employee accomplished so far
  challenges?: string; // What obstacles have they faced
  supportNeeded?: string; // What help do they need
  hodFeedback?: string; // Coaching feedback from HOD
  adjustmentsDiscussed?: string; // Any goal adjustments discussed
  formResponses?: Record<string, any>; // Responses to custom form template questions
  status: CheckinStatus; // scheduled, completed, postponed
  scheduledDate?: Date | string;
  completedDate?: Date | string;
  isOfficial: boolean; // Is this formally recorded
  createdAt: Date;
  updatedAt: Date;
  // Relations
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    department?: {
      id: string;
      name: string;
    };
  };
  cycle?: {
    id: string;
    name: string;
    status?: string;
  };
  hod?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
}

export interface CreateMidCycleCheckinRequest {
  employeeId: string;
  cycleId: string;
  hodId: string;
  employeeProgress?: string;
  challenges?: string;
  supportNeeded?: string;
  hodFeedback?: string;
  adjustmentsDiscussed?: string;
  formResponses?: Record<string, any>; // Responses to custom form template questions
  isOfficial?: boolean;
  scheduledDate?: Date | string;
}

export interface UpdateMidCycleCheckinRequest {
  employeeProgress?: string;
  challenges?: string;
  supportNeeded?: string;
  hodFeedback?: string;
  adjustmentsDiscussed?: string;
  formResponses?: Record<string, any>; // Responses to custom form template questions
  status?: CheckinStatus;
  completedDate?: Date | string;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface MidCycleCheckinResponse extends MidCycleCheckin {}

export interface CheckinListResponse {
  data: MidCycleCheckin[];
  total: number;
}

export interface CheckinStatsResponse {
  total: number;
  completed: number;
  pending: number;
  postponed: number;
}
