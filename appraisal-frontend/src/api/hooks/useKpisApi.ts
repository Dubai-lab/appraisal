/**
 * useKpisApi Hook
 * Custom hook for KPI-related API calls using React Query
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import kpisApi from '../endpoints/kpis';
import type { CreateKPIRequest, UpdateKPIRequest, UpdateKPIProgressRequest } from '../../types/kpi.types';

export const useKpis = (params?: { skip?: number; take?: number }) => {
  return useQuery({
    queryKey: ['kpis', params],
    queryFn: () => kpisApi.getAll(params),
  });
};

export const useKpisByObjective = (objectiveId: string) => {
  return useQuery({
    queryKey: ['kpis', 'objective', objectiveId],
    queryFn: () => kpisApi.getByObjective(objectiveId),
    enabled: !!objectiveId,
  });
};

export const useKpiById = (id: string) => {
  return useQuery({
    queryKey: ['kpis', id],
    queryFn: () => kpisApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateKpi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateKPIRequest) => kpisApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
    },
  });
};

export const useUpdateKpi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateKPIRequest }) =>
      kpisApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
    },
  });
};

export const useUpdateKpiProgress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateKPIProgressRequest }) =>
      kpisApi.updateProgress(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
    },
  });
};

export const useDeleteKpi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => kpisApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
    },
  });
};
