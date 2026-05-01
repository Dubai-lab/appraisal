/**
 * useReviewApi Hook
 * Custom hook for review-related API calls using React Query
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import reviewsApi from '../endpoints/reviews';
import type {
  CreateSelfReviewRequest,
  UpdateSelfReviewRequest,
  CreateManagerReviewRequest,
  UpdateManagerReviewRequest,
  CreatePeerReviewRequest,
  UpdatePeerReviewRequest,
} from '../../types/review.types';

export const useSelfReview = (employeeId: string) => {
  return useQuery({
    queryKey: ['reviews', 'self', employeeId],
    queryFn: () => reviewsApi.getSelfReview(employeeId),
    enabled: !!employeeId,
    retry: false,
  });
};

export const useCreateSelfReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSelfReviewRequest) => reviewsApi.createSelfReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'self'] });
    },
  });
};

export const useUpdateSelfReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ employeeId, data }: { employeeId: string; data: UpdateSelfReviewRequest }) =>
      reviewsApi.updateSelfReview(employeeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'self'] });
    },
  });
};

export const useSubmitSelfReviewDraft = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (employeeId: string) => reviewsApi.submitSelfReviewDraft(employeeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'self'] });
    },
  });
};

export const useManagerReviewsForEmployee = (employeeId: string) => {
  return useQuery({
    queryKey: ['reviews', 'manager', employeeId],
    queryFn: () => reviewsApi.getManagerReviewsByEmployee(employeeId),
    enabled: !!employeeId,
    retry: false,
  });
};

export const useCreateManagerReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateManagerReviewRequest) => reviewsApi.createManagerReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'manager'] });
    },
  });
};

export const useUpdateManagerReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ selfReviewId, data }: { selfReviewId: string; data: UpdateManagerReviewRequest }) =>
      reviewsApi.updateManagerReview(selfReviewId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'manager'] });
    },
  });
};

export const usePeerReviewsForEmployee = (employeeId: string) => {
  return useQuery({
    queryKey: ['reviews', 'peer', employeeId],
    queryFn: () => reviewsApi.getPeerReviewsByEmployee(employeeId),
    enabled: !!employeeId,
  });
};

export const useCreatePeerReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePeerReviewRequest) => reviewsApi.createPeerReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'peer'] });
    },
  });
};

export const useUpdatePeerReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reviewId, data }: { reviewId: string; data: UpdatePeerReviewRequest }) =>
      reviewsApi.updatePeerReview(reviewId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'peer'] });
    },
  });
};

export const useAllReviewsForObjective = (objectiveId: string) => {
  return useQuery({
    queryKey: ['reviews', 'all', objectiveId],
    queryFn: () => reviewsApi.getAllReviewsForObjective(objectiveId),
    enabled: !!objectiveId,
  });
};

export const useHodSubmittedReviews = () => {
  return useQuery({
    queryKey: ['reviews', 'hod-submitted'],
    queryFn: () => reviewsApi.getHodSubmittedReviews(),
  });
};
