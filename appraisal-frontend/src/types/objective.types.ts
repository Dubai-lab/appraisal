/**
 * Objective TypeScript Types
 */

export type ObjectiveStatus = 'draft' | 'submitted' | 'approved' | 'in-progress' | 'completed' | 'cancelled';
export type ApprovalStatus = 'draft' | 'pending-approval' | 'approved' | 'revision-requested' | 'final';
export type ObjectiveType = 'personal' | 'department';

export interface Objective {
  id: string;
  title: string;
  description: string;
  targetValue?: number;
  actualValue?: number;
  unit?: string;
  category?: string;
  dueDate?: string | Date;
  status?: ObjectiveStatus;
  approvalStatus?: ApprovalStatus;
  weight?: number;
  employeeId?: string;
  departmentId?: string;
  cycleId: string;
  objectiveType?: ObjectiveType;
  approvalComment?: string;
  submittedAt?: Date;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  linkedDepartmentObjectiveIds?: string[];
  // Goal Locking Fields (Professional Feature)
  isLocked?: boolean; // Once approved, goal becomes immutable
  lockedReason?: string; // Why goal is locked (e.g., "Approved by HOD on...")
  lockedAt?: Date; // When goal was locked
  lockedBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    department?: {
      id: string;
      name: string;
    };
  };
  department?: {
    id: string;
    name: string;
  };
  cycle?: {
    id: string;
    name: string;
    status?: string;
  };
  linkedDepartmentObjectives?: Objective[]; // For populated linked objectives
}

export interface CreateObjectiveRequest {
  title: string;
  description: string;
  targetValue?: number;
  unit?: string;
  weight?: number;
  employeeId?: string;
  departmentId?: string;
  cycleId: string;
  objectiveType?: ObjectiveType;
  linkedDepartmentObjectiveIds?: string[];
}

export interface UpdateObjectiveRequest {
  title?: string;
  description?: string;
  targetValue?: number;
  actualValue?: number;
  unit?: string;
  status?: ObjectiveStatus;
  approvalStatus?: ApprovalStatus;
  weight?: number;
  approvalComment?: string;
}

export type ObjectiveResponse = Objective;

export interface ObjectivesListResponse {
  data: Objective[];
  total: number;
  skip: number;
  take: number;
}
