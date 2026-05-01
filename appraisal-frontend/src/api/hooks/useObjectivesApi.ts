/**
 * useObjectivesApi Hook
 * Custom hook for objectives-related API calls using React Query
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import objectivesApi from '../endpoints/objectives';
import type { CreateObjectiveRequest, UpdateObjectiveRequest } from '../../types/objective.types';

export const useObjectives = (params?: { cycleId?: string; employeeId?: string; status?: string; skip?: number; take?: number }) => {
  return useQuery({
    queryKey: ['objectives', params],
    queryFn: () => objectivesApi.getAll(params),
  });
};

export const useObjectiveById = (id: string) => {
  return useQuery({
    queryKey: ['objectives', id],
    queryFn: () => objectivesApi.getById(id),
    enabled: !!id,
  });
};

export const useObjectivesForActiveCycle = (employeeId: string) => {
  return useQuery({
    queryKey: ['objectives', 'active', employeeId],
    queryFn: () => objectivesApi.getForActiveCycle(employeeId),
    enabled: !!employeeId,
  });
};

export const useApprovedObjectivesForActiveCycle = (employeeId: string) => {
  return useQuery({
    queryKey: ['objectives', 'active-approved', employeeId],
    queryFn: () => objectivesApi.getApprovedForActiveCycle(employeeId),
    enabled: !!employeeId,
  });
};

export const useCreateObjective = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateObjectiveRequest) => objectivesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['objectives'] });
    },
  });
};

export const useUpdateObjective = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateObjectiveRequest }) =>
      objectivesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['objectives'] });
    },
  });
};

export const useDeleteObjective = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => objectivesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['objectives'] });
    },
  });
};

export const useSubmitObjective = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { title: string; description?: string; category: string; weight?: number; targetValue?: number; unit?: string; dueDate?: string }) =>
      objectivesApi.submit(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['objectives'] });
    },
  });
};

export const useSubmitObjectivesBulk = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { objectives: Array<{ title: string; description?: string; category: string; weight?: number; targetValue?: number; unit?: string; dueDate?: string }> }) =>
      objectivesApi.submitBulk(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['objectives'] });
    },
  });
};

export const useGetPendingReviewForHOD = (params?: { skip?: number; take?: number; employeeId?: string }) => {
  return useQuery({
    queryKey: ['objectives', 'hod-pending', params],
    queryFn: () => objectivesApi.getPendingReviewForHOD(params),
  });
};
