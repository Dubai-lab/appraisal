/**
 * useCyclesApi Hook
 * Custom hook for appraisal cycles API calls using React Query
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import cyclesApi from '../endpoints/cycles';
import type {
  CreateAppraisalCycleRequest,
  UpdateAppraisalCycleRequest,
} from '../../types/appraisal-cycle.types';

export const useAllCycles = (params?: {
  status?: string;
  skip?: number;
  take?: number;
}) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['cycles', params, user?.id],
    queryFn: () => cyclesApi.getAll(params),
    staleTime: 0, // Data is immediately considered stale
    gcTime: 0, // Don't cache the data
    refetchOnMount: true, // Always refetch when component mounts
    enabled: !!user?.id, // Only fetch when user is logged in
  });
};

export const useActiveCycle = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['cycles', 'active', user?.id],
    queryFn: () => cyclesApi.getActive(),
    staleTime: 0, // Data is immediately considered stale
    gcTime: 0, // Don't cache the data
    refetchOnMount: true, // Always refetch when component mounts
    enabled: !!user?.id, // Only fetch when user is logged in
  });
};

export const useCycleById = (id: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['cycles', id, user?.id],
    queryFn: () => cyclesApi.getById(id),
    enabled: !!id && !!user?.id,
    staleTime: 0, // Data is immediately considered stale
    gcTime: 0, // Don't cache the data
    refetchOnMount: true, // Always refetch when component mounts
  });
};

export const useCyclesByDepartment = (departmentId: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['cycles', 'department', departmentId, user?.id],
    queryFn: () => cyclesApi.getCyclesByDepartment(departmentId),
    enabled: !!departmentId && !!user?.id,
    staleTime: 0, // Data is immediately considered stale
    gcTime: 0, // Don't cache the data
    refetchOnMount: true, // Always refetch when component mounts
  });
};

export const useCreateCycle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAppraisalCycleRequest) => cyclesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cycles'] });
    },
  });
};

export const useUpdateCycle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAppraisalCycleRequest }) =>
      cyclesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cycles'] });
    },
  });
};

export const useActivateCycle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cyclesApi.activate(id),
    onSuccess: () => {
      // Invalidate all cycle-related queries to force a fresh fetch
      queryClient.invalidateQueries({ queryKey: ['cycles'] });
      queryClient.invalidateQueries({ queryKey: ['cycles', 'active'] });
      // Clear any specific cycle queries
      queryClient.invalidateQueries({ queryKey: ['cycles'] });
    },
    onError: (error) => {
      console.error('[useActivateCycle] Error:', error);
    },
  });
};

export const useCloseCycle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cyclesApi.close(id),
    onSuccess: () => {
      // Invalidate all cycle-related queries to force a fresh fetch
      queryClient.invalidateQueries({ queryKey: ['cycles'] });
      queryClient.invalidateQueries({ queryKey: ['cycles', 'active'] });
    },
    onError: (error) => {
      console.error('[useCloseCycle] Error:', error);
    },
  });
};

export const useDeleteCycle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cyclesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cycles'] });
    },
  });
};
