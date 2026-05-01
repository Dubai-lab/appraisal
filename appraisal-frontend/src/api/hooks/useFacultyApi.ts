/**
 * useFacultyApi Hook
 * Custom hook for faculty-related API calls using React Query
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import facultiesApi from '../endpoints/faculties';
import type { CreateFacultyRequest, UpdateFacultyRequest, AssignDeanRequest } from '../../types/faculty.types';

// Get all faculties
export const useFaculties = (params?: { skip?: number; take?: number }) => {
  return useQuery({
    queryKey: ['faculties', params],
    queryFn: () => facultiesApi.getAll(params),
  });
};

// Get single faculty by ID
export const useFacultyById = (id: string) => {
  return useQuery({
    queryKey: ['faculties', id],
    queryFn: () => facultiesApi.getById(id),
    enabled: !!id,
  });
};

// Create faculty mutation
export const useCreateFaculty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateFacultyRequest) => facultiesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faculties'] });
    },
  });
};

// Update faculty mutation
export const useUpdateFaculty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateFacultyRequest }) =>
      facultiesApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['faculties'] });
      queryClient.invalidateQueries({ queryKey: ['faculties', id] });
    },
  });
};

// Delete faculty mutation
export const useDeleteFaculty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => facultiesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faculties'] });
    },
  });
};

// Assign dean mutation
export const useAssignDean = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ facultyId, data }: { facultyId: string; data: AssignDeanRequest }) =>
      facultiesApi.assignDean(facultyId, data),
    onSuccess: (_, { facultyId }) => {
      queryClient.invalidateQueries({ queryKey: ['faculties'] });
      queryClient.invalidateQueries({ queryKey: ['faculties', facultyId] });
    },
  });
};

// Remove dean mutation
export const useRemoveDean = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (facultyId: string) => facultiesApi.removeDean(facultyId),
    onSuccess: (_, facultyId) => {
      queryClient.invalidateQueries({ queryKey: ['faculties'] });
      queryClient.invalidateQueries({ queryKey: ['faculties', facultyId] });
    },
  });
};

// Get departments in faculty
export const useFacultyDepartments = (facultyId: string) => {
  return useQuery({
    queryKey: ['faculties', facultyId, 'departments'],
    queryFn: () => facultiesApi.getDepartments(facultyId),
    enabled: !!facultyId,
  });
};

// Get faculty statistics
export const useFacultyStats = (facultyId: string) => {
  return useQuery({
    queryKey: ['faculties', facultyId, 'stats'],
    queryFn: () => facultiesApi.getStats(facultyId),
    enabled: !!facultyId,
  });
};

// Find faculty by code
export const useFacultyByCode = (code: string) => {
  return useQuery({
    queryKey: ['faculties', 'code', code],
    queryFn: () => facultiesApi.findByCode(code),
    enabled: !!code,
  });
};
