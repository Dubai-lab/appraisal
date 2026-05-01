/**
 * useDean Hook
 * Custom hook for Dean-related operations and data fetching
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNotification } from './useNotification';
import api from '../api/axiosConfig';
import type { AxiosError } from 'axios';

// Types for Dean operations
export interface DeanReview {
  id: string;
  managerReview: Record<string, unknown>;
  submittedBy: Record<string, unknown>;
  comments: string;
  consistencyCheck: 'consistent' | 'rating-too-high' | 'rating-too-low' | 'recommendation-harsh' | 'other';
  recommendationOverride?: 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss';
  overrideJustification?: string;
  flagForAppeal: boolean;
  flagForHRAction: boolean;
  status: 'submitted' | 'under-review' | 'completed';
  submittedAt: Date;
  updatedAt: Date;
}

export interface Appeal {
  id: string;
  managerReview: Record<string, unknown>;
  submittedBy: Record<string, unknown>;
  statement: string;
  status: 'pending-hod-feedback' | 'pending-dean-decision' | 'pending-hod-agreement' | 'finalized' | 'overturned';
  // HOD feedback fields
  hodFeedback?: string;
  hodFeedbackBy?: Record<string, unknown>;
  hodFeedbackAt?: Date;
  // Dean decision fields
  deanDecision?: string;
  deanAction?: 'uphold' | 'overturn' | 'modify';
  deanDecidedBy?: Record<string, unknown>;
  deanDecidedAt?: Date;
  // HOD agreement fields
  hodAgreedWithDean?: boolean;
  hodAgreementComments?: string;
  hodAgreedBy?: Record<string, unknown>;
  hodAgreedAt?: Date;
  // Final decision
  newRating?: number;
  newRecommendation?: 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss';
  finalDecisionJustification?: string;
  submittedAt: Date;
  updatedAt: Date;
}

export interface Approval {
  id: string;
  managerReview: Record<string, unknown>;
  actionType: 'promote' | 'PIP' | 'dismiss' | 'transfer';
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: Record<string, unknown>;
  approvalNotes?: string;
  rejectionReason?: string;
  requestedAt: Date;
  decidedAt?: Date;
  updatedAt: Date;
}

/**
 * Get dashboard stats for Dean
 */
export const useDeanDashboardStats = () => {
  return useQuery({
    queryKey: ['dean', 'dashboard', 'stats'],
    queryFn: async () => {
      try {
        const response = await api.get('/reviews/dean/dashboard-stats');
        return response.data;
      } catch {
        return {
          totalEmployees: 0,
          selfReviewsSubmitted: 0,
          managerReviewsSubmitted: 0,
          deanReviewsPending: 0,
          pendingAppeals: 0,
          pendingApprovals: 0,
        };
      }
    },
  });
};

/**
 * Get all manager reviews for Dean to review (across all departments)
 */
export const useAllManagerReviews = (filters: { skip: number; take: number; status?: string; rating?: number }) => {
  return useQuery({
    queryKey: ['reviews', 'all-manager', filters],
    queryFn: async () => {
      try {
        const response = await api.get('/reviews/dean/manager-reviews', {
          params: filters,
        });
        return response.data;
      } catch { // intentionally empty
        return { data: [], total: 0 };
      }
    },
  });
};

/**
 * Get single manager review for detailed review
 */
export const useManagerReviewDetail = (reviewId?: string) => {
  return useQuery({
    queryKey: ['reviews', 'manager-detail', reviewId],
    queryFn: () => {
      if (!reviewId) return Promise.resolve(null);
      return api.get(`/reviews/dean/manager-reviews/${reviewId}`).then((res) => res.data);
    },
    enabled: !!reviewId,
  });
};

/**
 * Create Dean Review
 */
export const useCreateDeanReview = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: {
      managerReviewId: string;
      comments: string;
      consistencyCheck: string;
      recommendationOverride?: string;
      overrideJustification?: string;
      flagForAppeal: boolean;
      flagForHRAction: boolean;
    }) => {
      const response = await api.post('/reviews/dean', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['dean'] });
      addNotification('Dean review submitted successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to submit dean review', 'error');
    },
  });
};

/**
 * Get all pending appeals
 */
export const usePendingAppeals = (filters: { skip: number; take: number; status?: string }) => {
  return useQuery({
    queryKey: ['appeals', 'pending', filters],
    queryFn: async () => {
      try {
        const response = await api.get('/appeals/dean', {
          params: { status: filters.status || 'pending', ...filters },
        });
        return response.data;
      } catch { // intentionally empty
        return { data: [], total: 0 };
      }
    },
  });
};

/**
 * Get appeal detail
 */
export const useAppealDetail = (appealId?: string) => {
  return useQuery({
    queryKey: ['appeals', 'detail', appealId],
    queryFn: () => {
      if (!appealId) return Promise.resolve(null);
      return api.get(`/appeals/${appealId}`).then((res) => res.data);
    },
    enabled: !!appealId,
  });
};

/**
 * Make Dean decision on appeal
 */
export const useMakeDeanDecision = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: {
      appealId: string;
      decision: string;
      action: 'uphold' | 'overturn' | 'modify';
      newRating?: number;
      newRecommendation?: string;
      finalJustification: string;
    }) => {
      const { appealId, ...payload } = data;
      const response = await api.post(`/appeals/${appealId}/dean-decision`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appeals'] });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      addNotification('Dean decision submitted successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to submit dean decision', 'error');
    },
  });
};

/**
 * Legacy decide appeal (for backward compatibility)
 */
export const useDecideAppeal = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: {
      appealId: string;
      status: 'approved' | 'rejected' | 'overturned' | 'under-review';
      decisionJustification: string;
      newRating?: number;
      newRecommendation?: string;
    }) => {
      const { appealId, ...payload } = data;
      const response = await api.post(`/appeals/${appealId}/decision`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appeals'] });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      addNotification('Appeal decision submitted successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to submit appeal decision', 'error');
    },
  });
};

/**
 * Get pending approvals (promotions, PIPs, dismissals)
 */
export const usePendingApprovals = (filters: {
  skip: number;
  take: number;
  actionType?: 'promote' | 'PIP' | 'dismiss' | 'transfer';
}) => {
  return useQuery({
    queryKey: ['approvals', 'pending', filters],
    queryFn: async () => {
      try {
        const response = await api.get('/approvals/dean/pending', {
          params: filters,
        });
        return response.data;
      } catch { // intentionally empty
        return { data: [], total: 0 };
      }
    },
  });
};

/**
 * Get approval detail
 */
export const useApprovalDetail = (approvalId?: string) => {
  return useQuery({
    queryKey: ['approvals', 'detail', approvalId],
    queryFn: () => {
      if (!approvalId) return Promise.resolve(null);
      return api.get(`/approvals/${approvalId}`).then((res) => res.data);
    },
    enabled: !!approvalId,
  });
};

/**
 * Decide on approval
 */
export const useDecideApproval = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: {
      approvalId: string;
      status: 'approved' | 'rejected';
      approvalNotes?: string;
      rejectionReason?: string;
    }) => {
      const { approvalId, ...payload } = data;
      const response = await api.post(`/approvals/${approvalId}/decision`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      addNotification('Approval decision submitted successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to submit approval decision', 'error');
    },
  });
};

/**
 * Get consistency report data
 */
export const useConsistencyReport = () => {
  return useQuery({
    queryKey: ['reports', 'consistency'],
    queryFn: async () => {
      try {
        const response = await api.get('/reports/dean/consistency');
        return response.data;
      } catch {
        return {
          departmentAnalysis: [],
          ratingDistribution: {},
          appealTrends: [],
          anomalies: [],
        };
      }
    },
  });
};

/**
 * Get all appeals with different statuses for tabs
 */
export const useAllAppeals = (filters: { skip: number; take: number }) => {
  return useQuery({
    queryKey: ['appeals', 'all', filters],
    queryFn: async () => {
      try {
        const response = await api.get('/appeals/dean/all', {
          params: filters,
        });
        return response.data;
      } catch {
        return { data: [], total: 0 };
      }
    },
  });
};

/**
 * Get all approvals with different statuses
 */
export const useAllApprovals = (filters: { skip: number; take: number; status?: string }) => {
  return useQuery({
    queryKey: ['approvals', 'all', filters],
    queryFn: async () => {
      try {
        const response = await api.get('/approvals/dean/all', {
          params: filters,
        });
        return response.data;
      } catch { // intentionally empty
        return { data: [], total: 0 };
      }
    },
  });
};

/**
 * Generate final appraisal report
 */
export const useGenerateFinalReport = () => {
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: { format: 'pdf' | 'excel' | 'csv' }) => {
      const response = await api.get('/reports/dean/final-appraisal', {
        params: data,
        responseType: data.format === 'pdf' ? 'blob' : 'json',
      });
      return response.data;
    },
    onSuccess: (data, variables) => {
      // Handle file download
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `final-appraisal-report.${variables.format}`);
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
      addNotification('Report generated successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to generate report', 'error');
    },
  });
};

/**
 * Get summary statistics for all departments
 */
export const useDepartmentSummaryStats = () => {
  return useQuery({
    queryKey: ['dean', 'department-stats'],
    queryFn: async () => {
      try {
        const response = await api.get('/reviews/dean/department-stats');
        return response.data;
      } catch { // intentionally empty
        return [];
      }
    },
  });
};

/**
 * Flag an employee for special attention
 */
export const useFlagEmployee = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: {
      managerReviewId: string;
      flagType: 'appeal' | 'hr-action' | 'both';
      notes?: string;
    }) => {
      const response = await api.post(`/reviews/dean/${data.managerReviewId}/flag`, {
        flagType: data.flagType,
        notes: data.notes,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      addNotification('Employee flagged successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to flag employee', 'error');
    },
  });
};

/**
 * Search reviews with advanced filters
 */
export const useSearchReviews = (searchParams: {
  query?: string;
  department?: string;
  rating?: number;
  recommendation?: string;
  skip: number;
  take: number;
}) => {
  return useQuery({
    queryKey: ['reviews', 'search', searchParams],
    queryFn: async () => {
      try {
        const response = await api.get('/reviews/dean/search', {
          params: searchParams,
        });
        return response.data;
      } catch {
        return { data: [], total: 0 };
      }
    },
  });
};
