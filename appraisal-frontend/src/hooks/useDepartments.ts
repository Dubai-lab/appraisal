/**
 * useDepartments Hook
 * Custom hook for department-related queries
 */

import { useQuery } from '@tanstack/react-query';
import departmentsApi from '../api/endpoints/departments';

export const useDepartments = () => {
  return useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.list(),
  });
};

export const useDepartmentById = (id: string) => {
  return useQuery({
    queryKey: ['departments', id],
    queryFn: () => departmentsApi.getOne(id),
    enabled: !!id,
  });
};
