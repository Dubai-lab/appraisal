/**
 * useEmployeeApi Hook
 * Custom hook for employee-related API calls using React Query
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import employeesApi from '../endpoints/employees';
import type { UpdateEmployeeRequest } from '../../types/employee.types';

export const useMyProfile = () => {
  return useQuery({
    queryKey: ['employees', 'me'],
    queryFn: () => employeesApi.getMyProfile(),
  });
};

export const useEmployees = (params?: { search?: string; departmentId?: string; approvalStatus?: string; skip?: number; take?: number }) => {
  return useQuery({
    queryKey: ['employees', params],
    queryFn: () => employeesApi.getAll(params),
  });
};

export const useEmployeeById = (id: string) => {
  return useQuery({
    queryKey: ['employees', id],
    queryFn: () => employeesApi.getById(id),
    enabled: !!id,
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEmployeeRequest }) =>
      employeesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
};

export const useEmployeeStats = () => {
  return useQuery({
    queryKey: ['employees', 'stats'],
    queryFn: () => employeesApi.getStats(),
  });
};

export const useSearchEmployees = (term: string) => {
  return useQuery({
    queryKey: ['employees', 'search', term],
    queryFn: () => employeesApi.search(term),
    enabled: !!term && term.length > 2,
  });
};
