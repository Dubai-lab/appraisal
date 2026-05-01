/**
 * useHistory Hook
 * Handles history page data fetching for completed appraisal cycles
 */

import { useQuery } from '@tanstack/react-query';
import reviewsApi from '../api/endpoints/reviews';
import cyclesApi from '../api/endpoints/cycles';
import { useAuth } from './useAuth';

/**
 * Hook to fetch employee's history of self-reviews from completed cycles
 */
export const useEmployeeSelfReviewHistory = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['history', 'self-reviews', user?.id],
    queryFn: () => reviewsApi.getEmployeeSelfReviewHistory(),
    staleTime: 0, // Always fetch fresh data
    gcTime: 1000 * 60 * 30, // 30 minutes (formerly cacheTime)
    enabled: !!user?.id,
  });
};

/**
 * Hook to fetch reviewer's (HOD/Dean) history of reviews they submitted
 */
export const useReviewerHistorySubmissions = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['history', 'reviewer-submissions', user?.id],
    queryFn: () => reviewsApi.getReviewerHistorySubmissions(),
    staleTime: 0, // Always fetch fresh data
    gcTime: 1000 * 60 * 30, // 30 minutes
    enabled: !!user?.id,
  });
};

/**
 * Hook to fetch all closed appraisal cycles (for HR history page)
 */
export const useClosedAppraisalCycles = (skip?: number, take?: number) => {
  return useQuery({
    queryKey: ['cycles', 'closed', { skip, take }],
    queryFn: () =>
      cyclesApi.getAll({
        status: 'closed',
        skip: skip ?? 0,
        take: take ?? 25,
      }),
    staleTime: 1000 * 60 * 10, // 10 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
  });
};
