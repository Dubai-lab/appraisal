/**
 * Reviews API Endpoints
 * Handles review management API calls
 */

import api from '../axiosConfig';
import type {
  SelfReview,
  CreateSelfReviewRequest,
  UpdateSelfReviewRequest,
  ManagerReview,
  CreateManagerReviewRequest,
  UpdateManagerReviewRequest,
  PeerReview,
  CreatePeerReviewRequest,
  UpdatePeerReviewRequest,
  ReviewResponse,
} from '../../types/review.types';

const reviewsApi = {
  // SELF REVIEW ENDPOINTS
  createSelfReview: (payload: CreateSelfReviewRequest): Promise<SelfReview> =>
    api.post('/reviews/self', payload).then((res) => res.data),

  getSelfReview: (employeeId: string): Promise<SelfReview> =>
    api.get(`/reviews/self/${employeeId}`).then((res) => res.data),

  updateSelfReview: (employeeId: string, payload: UpdateSelfReviewRequest): Promise<SelfReview> =>
    api.patch(`/reviews/self/${employeeId}`, payload).then((res) => res.data),

  submitSelfReviewDraft: (employeeId: string): Promise<SelfReview> =>
    api.post(`/reviews/self/${employeeId}/submit`, {}).then((res) => res.data),

  // MANAGER REVIEW ENDPOINTS
  createManagerReview: (payload: CreateManagerReviewRequest): Promise<ManagerReview> =>
    api.post('/reviews/manager', payload).then((res) => res.data),

  getManagerReview: (selfReviewId: string): Promise<ManagerReview> =>
    api.get(`/reviews/manager/self-review/${selfReviewId}`).then((res) => res.data),

  getManagerReviewsByEmployee: (employeeId: string): Promise<ManagerReview[]> =>
    api.get(`/reviews/manager/employee/${employeeId}`).then((res) => res.data),

  updateManagerReview: (selfReviewId: string, payload: UpdateManagerReviewRequest): Promise<ManagerReview> =>
    api.patch(`/reviews/manager/self-review/${selfReviewId}`, payload).then((res) => res.data),

  // PEER REVIEW ENDPOINTS
  createPeerReview: (payload: CreatePeerReviewRequest): Promise<PeerReview> =>
    api.post('/reviews/peer', payload).then((res) => res.data),

  getPeerReviewsForObjective: (objectiveId: string): Promise<PeerReview[]> =>
    api.get(`/reviews/peer/objective/${objectiveId}`).then((res) => res.data),

  getPeerReviewsByEmployee: (employeeId: string): Promise<PeerReview[]> =>
    api.get(`/reviews/peer/employee/${employeeId}`).then((res) => res.data),

  updatePeerReview: (reviewId: string, payload: UpdatePeerReviewRequest): Promise<PeerReview> =>
    api.patch(`/reviews/peer/${reviewId}`, payload).then((res) => res.data),

  // BATCH OPERATIONS
  getAllReviewsForObjective: (objectiveId: string): Promise<ReviewResponse> =>
    api.get(`/reviews/all/objective/${objectiveId}`).then((res) => res.data),

  // HOD FEEDBACK ENDPOINTS
  getHodSubmittedReviews: (params?: { skip?: number; take?: number }): Promise<{ data: any[]; total: number }> =>
    api.get('/reviews/my-reviews', { params }).then((res) => res.data),

  // HISTORY ENDPOINTS - FOR COMPLETED CYCLES
  getEmployeeSelfReviewHistory: (): Promise<any[]> =>
    api.get('/reviews/history/self-reviews').then((res) => res.data),

  getReviewerHistorySubmissions: (): Promise<any[]> =>
    api.get('/reviews/history/reviewer').then((res) => res.data),
};

export default reviewsApi;
