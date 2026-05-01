/**
 * Review TypeScript Types
 */

export type ReviewStatus = 'draft' | 'submitted' | 'approved' | 'rejected';
export type ReviewType = 'self' | 'manager' | 'peer';

export interface SelfReview {
  id: string;
  narrative: string;
  achievements: string;
  challenges: string;
  trainingRequests?: string;
  evidenceIds?: string[];
  // 📋 Multiple objectives (both department and personal)
  objectiveIds?: string[];
  formResponses?: Record<string, unknown>;
  status: ReviewStatus;
  employeeId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  employee?: any; // Add employee object when relations are included
  cycleId: string;
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSelfReviewRequest {
  employeeId: string;
  narrative: string;
  achievements: string;
  challenges: string;
  trainingRequests?: string;
  cycleId: string;
  evidenceIds?: string[];
  // 📋 Multiple objectives (both department and personal)
  objectiveIds?: string[];
  formResponses?: Record<string, unknown>;
  status?: ReviewStatus;
}

export interface UpdateSelfReviewRequest {
  narrative?: string;
  achievements?: string;
  challenges?: string;
  trainingRequests?: string;
  // 📋 Multiple objectives (both department and personal)
  objectiveIds?: string[];
  formResponses?: Record<string, unknown>;
  status?: ReviewStatus;
}

export interface ManagerReview {
  id: string;
  rating?: number; // 1-5
  comments: string;
  recommendation?: string; // promote, retain, train, pip
  strengths?: string;
  areasForImprovement?: string;
  developmentAreas?: string; // Backend uses this name
  status: ReviewStatus;
  managerId: string;
  objectiveId: string;
  employeeId: string;
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateManagerReviewRequest {
  selfReviewId: string;
  rating?: number;
  comments?: string;
  recommendation?: string;
  strengths?: string;
  areasForImprovement?: string;
}

export interface UpdateManagerReviewRequest {
  rating?: number;
  comments?: string;
  strengths?: string;
  areasForImprovement?: string;
  status?: ReviewStatus;
}

export interface PeerReview {
  id: string;
  rating?: number; // 1-5
  comments: string;
  status: ReviewStatus;
  reviewerId: string;
  objectiveId: string;
  employeeId: string;
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePeerReviewRequest {
  rating?: number;
  comments: string;
  objectiveId: string;
  employeeId: string;
}

export interface UpdatePeerReviewRequest {
  rating?: number;
  comments?: string;
  status?: ReviewStatus;
}

export interface ReviewResponse {
  self?: SelfReview;
  manager?: ManagerReview;
  peers?: PeerReview[];
}

export interface ReviewsListResponse {
  data: (SelfReview | ManagerReview | PeerReview)[];
  total: number;
  skip: number;
  take: number;
}
