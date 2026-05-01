/**
 * useManagerApi Hook
 * Custom hook for manager-related API calls using React Query
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import managerApi from '../endpoints/manager';

export const useMyEmployees = () => {
  return useQuery({
    queryKey: ['manager', 'employees'],
    queryFn: () => managerApi.getMyEmployees(),
    retry: false,
  });
};

export const useEmployeeDetails = (employeeId: string) => {
  return useQuery({
    queryKey: ['manager', 'employee', employeeId],
    queryFn: () => managerApi.getEmployee(employeeId),
    enabled: !!employeeId,
    retry: false,
  });
};

export const usePendingReviews = () => {
  return useQuery({
    queryKey: ['manager', 'pending-reviews'],
    queryFn: () => managerApi.getPendingReviews(),
    retry: false,
  });
};

export const useEmployeeManagerReviews = (employeeId: string) => {
  return useQuery({
    queryKey: ['manager', 'employee-reviews', employeeId],
    queryFn: () => managerApi.getEmployeeManagerReviews(employeeId),
    enabled: !!employeeId,
    retry: false,
  });
};

export const useEmployeeSelfReview = (employeeId: string) => {
  return useQuery({
    queryKey: ['manager', 'self-review', employeeId],
    queryFn: () => managerApi.viewSelfReview(employeeId),
    enabled: !!employeeId,
    retry: false,
  });
};

export const useSubmitManagerReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      selfReviewId,
      data,
    }: {
      selfReviewId: string;
      data: { rating: number; comments?: string; recommendation?: string };
    }) => managerApi.submitReview(selfReviewId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['manager'] });
    },
  });
};