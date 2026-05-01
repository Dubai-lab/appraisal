/**
 * useAppeals Hook
 * Custom hook for appeal-related operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNotification } from './useNotification';
import { useAuth } from './useAuth';
import api from '../api/axiosConfig';
import type { AxiosError } from 'axios';

// Types for Appeal operations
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

/**
 * Submit appeal (Employee)
 */
export const useSubmitAppeal = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: {
      managerReviewId: string;
      statement: string;
    }) => {
      const response = await api.post('/appeals', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appeals'] });
      addNotification('Appeal submitted successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to submit appeal', 'error');
    },
  });
};

/**
 * Get appeals for employee
 */
export const useEmployeeAppeals = (filters: { skip: number; take: number; status?: string }) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['appeals', 'employee', filters, user?.id],
    queryFn: async () => {
      try {
        const response = await api.get('/appeals/employee', {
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
 * Get appeals for HOD
 */
export const useHodAppeals = (filters: { skip: number; take: number; status?: string }) => {
  return useQuery({
    queryKey: ['appeals', 'hod', filters],
    queryFn: async () => {
      try {
        const response = await api.get('/appeals/hod', {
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
 * Get appeals for Dean
 */
export const useDeanAppeals = (filters: { skip: number; take: number; status?: string }) => {
  return useQuery({
    queryKey: ['appeals', 'dean', filters],
    queryFn: async () => {
      try {
        const response = await api.get('/appeals/dean', {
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
 * HOD provides feedback on appeal
 */
export const useProvideHodFeedback = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: {
      appealId: string;
      feedback: string;
    }) => {
      const { appealId, ...payload } = data;
      const response = await api.post(`/appeals/${appealId}/hod-feedback`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appeals'] });
      addNotification('HOD feedback submitted successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to submit HOD feedback', 'error');
    },
  });
};

/**
 * Dean makes decision on appeal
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
 * HOD agrees with Dean's decision
 */
export const useProvideHodAgreement = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: async (data: {
      appealId: string;
      agreed: boolean;
      comments?: string;
    }) => {
      const { appealId, ...payload } = data;
      const response = await api.post(`/appeals/${appealId}/hod-agreement`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appeals'] });
      addNotification('HOD agreement submitted successfully', 'success');
    },
    onError: (error: AxiosError<Record<string, unknown>>) => {
      const errorMsg = error.response?.data?.message;
      addNotification(typeof errorMsg === 'string' ? errorMsg : 'Failed to submit HOD agreement', 'error');
    },
  });
};

/**
 * Get pending appeal count for Dean
 */
export const usePendingAppealsCountForDean = () => {
  return useQuery({
    queryKey: ['appeals', 'pending-count', 'dean'],
    queryFn: async () => {
      try {
        const response = await api.get('/appeals/pending-count/dean');
        return response.data;
      } catch {
        return { count: 0 };
      }
    },
  });
};

/**
 * Get pending appeal count for HOD
 */
export const usePendingAppealsCountForHod = () => {
  return useQuery({
    queryKey: ['appeals', 'pending-count', 'hod'],
    queryFn: async () => {
      try {
        const response = await api.get('/appeals/pending-count/hod');
        return response.data;
      } catch {
        return { count: 0 };
      }
    },
  });
};