/**
 * useHod Hook
 * Custom hook for HOD-related operations and data fetching
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNotification } from './useNotification';
import api from '../api/axiosConfig';
import objectivesApi from '../api/endpoints/objectives';
import reviewsApi from '../api/endpoints/reviews';
import employeesApi from '../api/endpoints/employees';
import departmentsApi from '../api/endpoints/departments';
import cyclesApi from '../api/endpoints/cycles';
import type { CreateObjectiveRequest } from '../types/objective.types';
import type { CreateManagerReviewRequest } from '../types/review.types';
import type { AxiosError } from 'axios';

/**
 * Get HOD's own department (with faculty info)
 */
export const useHodDepartment = () => {
  return useQuery({
    queryKey: ['departments', 'my-department'],
    queryFn: () => departmentsApi.getMyDepartment(),
    retry: 1,
    // Don't throw error if department not found, just return null
    throwOnError: false,
  });
};

/**
 * Get ALL departments where HOD is assigned (HOD can manage multiple departments!)
 * Calls the backend endpoint that returns all departments where current HOD is assigned
 */
export const useHodDepartments = () => {
  return useQuery({
    queryKey: ['departments', 'hod-all'],
    queryFn: async () => {
      try {
        console.log('[useHodDepartments] Fetching all departments for HOD');
        // Fetch all departments where current HOD is assigned
        const depts = await departmentsApi.getMyDepartments();
        console.log('[useHodDepartments] Fetched departments:', depts);
        return Array.isArray(depts) ? depts : [];
      } catch (error) {
        console.error('[useHodDepartments] Error fetching HOD departments:', error);
        return [];
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Get all employees from HOD's multiple departments combined
 * Automatically fetches from all departments the HOD manages
 * Returns employees sorted by creation date (newest first)
 */
export const useHodTeamMembers = () => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { data: hodDepartments, isLoading: deptsLoading } = useHodDepartments();

  return useQuery({
    queryKey: ['employees', 'hod-team-all', hodDepartments?.map((d: any) => d.id).join(',')],
    queryFn: async () => {
      console.log('[useHodTeamMembers] Query starting. hodDepartments:', hodDepartments, 'deptsLoading:', deptsLoading);

      if (!Array.isArray(hodDepartments) || hodDepartments.length === 0) {
        console.log('[useHodTeamMembers] No departments found, returning empty array');
        return [];
      }

      try {
        console.log('[useHodTeamMembers] Fetching employees for', hodDepartments.length, 'departments');

        // Fetch employees from all departments the HOD manages
        const employeesByDept = await Promise.all(
          hodDepartments.map((dept: any) => {
            console.log('[useHodTeamMembers] Fetching employees for department:', dept.id, dept.name);
            if (!dept.id) {
              console.log('[useHodTeamMembers] Department has no ID, skipping');
              return Promise.resolve([]);
            }
            return employeesApi
              .getByDepartment(dept.id)
              .then((emps) => {
                console.log('[useHodTeamMembers] Got', emps?.length || 0, 'employees from department', dept.id);
                return emps;
              })
              .catch((err) => {
                console.error('[useHodTeamMembers] Error fetching employees for dept', dept.id, err);
                return [];
              });
          })
        );

        // Flatten and deduplicate by employee ID
        const allEmployees = employeesByDept.flat();
        console.log('[useHodTeamMembers] Total employees before dedup:', allEmployees.length);

        const seen = new Set<string>();
        const uniqueEmployees = allEmployees.filter((emp: any) => {
          if (seen.has(emp.id)) return false;
          seen.add(emp.id);
          return true;
        });

        console.log('[useHodTeamMembers] Unique employees after dedup:', uniqueEmployees.length);

        // Sort by creation date - newest first
        uniqueEmployees.sort((a: any, b: any) => {
          const dateA = new Date(a.createdAt).getTime();
          const dateB = new Date(b.createdAt).getTime();
          return dateB - dateA; // Descending order (newest first)
        });

        console.log('[useHodTeamMembers] Returning', uniqueEmployees.length, 'employees');
        return uniqueEmployees;
      } catch (error) {
        console.error('[useHodTeamMembers] Error fetching HOD team members:', error);
        return [];
      }
    },
    enabled: !!hodDepartments && hodDepartments.length > 0 && !deptsLoading,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Get all employees in HOD's department
 */
export const useDepartmentEmployees = (departmentId?: string) => {
  return useQuery({
    queryKey: ['employees', 'department', departmentId],
    queryFn: async () => {
      if (!departmentId) {
        return [];
      }
      // Fetch only employees from the specific department
      return await employeesApi.getByDepartment(departmentId);
    },
    enabled: !!departmentId,
  });
};

/**
 * Get employees by specific department ID
 */
export const useEmployeesByDepartment = (departmentId?: string) => {
  return useQuery({
    queryKey: ['employees', 'by-department', departmentId],
    queryFn: () => {
      if (!departmentId) return Promise.resolve([]);
      return employeesApi.getByDepartment(departmentId);
    },
    enabled: !!departmentId,
    initialData: [],
  });
};

/**
 * Get department objectives for a specific cycle
 */
export const useDepartmentObjectives = (cycleId?: string) => {
  return useQuery({
    queryKey: ['objectives', 'department', cycleId],
    queryFn: () =>
      objectivesApi.getAll({
        cycleId,
      }),
    enabled: !!cycleId,
  });
};

/**
 * Get pending employee goals for HOD to review
 */
export const usePendingEmployeeGoals = () => {
  return useQuery({
    queryKey: ['objectives', 'pending-review'],
    queryFn: async () => {
      try {
        console.log('[usePendingEmployeeGoals] Fetching pending goals');
        // Call backend endpoint GET /objectives/hod/pending-for-review
        const response = await api.get('/objectives/hod/pending-for-review');
        console.log('[usePendingEmployeeGoals] Response:', response.data);
        return response.data || {
          data: [],
          total: 0,
          skip: 0,
          take: 25,
        };
      } catch (error) {
        console.error('[usePendingEmployeeGoals] Error:', error);
        return {
          data: [],
          total: 0,
          skip: 0,
          take: 25,
        };
      }
    },
  });
};

/**
 * Get all revision-requested goals for HOD to review
 */
export const useRevisionRequestedGoals = () => {
  return useQuery({
    queryKey: ['objectives', 'revision-requested'],
    queryFn: async () => {
      try {
        console.log('[useRevisionRequestedGoals] Fetching revision-requested goals');
        const response = await objectivesApi.getRevisionRequestedForHOD();
        console.log('[useRevisionRequestedGoals] Response:', response);
        return response || {
          data: [],
          total: 0,
          skip: 0,
          take: 25,
        };
      } catch (error) {
        console.error('[useRevisionRequestedGoals] Error:', error);
        return {
          data: [],
          total: 0,
          skip: 0,
          take: 25,
        };
      }
    },
  });
};

/**
 * Get all approved goals for HOD
 */
export const useApprovedGoals = () => {
  return useQuery({
    queryKey: ['objectives', 'approved'],
    queryFn: async () => {
      try {
        console.log('[useApprovedGoals] Fetching approved goals');
        const response = await objectivesApi.getApprovedReviewForHOD();
        console.log('[useApprovedGoals] Response:', response);
        return response || {
          data: [],
          total: 0,
          skip: 0,
          take: 25,
        };
      } catch (error) {
        console.error('[useApprovedGoals] Error:', error);
        return {
          data: [],
          total: 0,
          skip: 0,
          take: 25,
        };
      }
    },
  });
};

/**
 * Get employee self-review
 */
export const useEmployeeSelfReview = (employeeId?: string) => {
  return useQuery({
    queryKey: ['reviews', 'self', employeeId],
    queryFn: () => {
      if (!employeeId) return Promise.resolve(null);
      return reviewsApi.getSelfReview(employeeId);
    },
    enabled: !!employeeId,
    retry: 1,
  });
};

/**
 * Get all self-reviews for department employees
 */
export const useDepartmentSelfReviews = (departmentId?: string, cycleId?: string) => {
  return useQuery({
    queryKey: ['reviews', 'self', 'department', departmentId, cycleId],
    queryFn: () => {
      if (!departmentId) return Promise.resolve([]);
      const params = new URLSearchParams();
      if (cycleId) {
        params.append('cycleId', cycleId);
      }
      const queryString = params.toString();
      return api
        .get(`/reviews/self/department/${departmentId}${queryString ? `?${queryString}` : ''}`)
        .then((res) => res.data);
    },
    enabled: !!departmentId,
  });
};

/**
 * Get manager reviews for an employee
 */
export const useEmployeeManagerReviews = (employeeId?: string) => {
  return useQuery({
    queryKey: ['reviews', 'manager', employeeId],
    queryFn: () => {
      if (!employeeId) return Promise.resolve([]);
      return reviewsApi.getManagerReviewsByEmployee(employeeId);
    },
    enabled: !!employeeId,
    retry: 1,
  });
};

/**
 * Create objective mutation
 */
export const useCreateObjective = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: (data: CreateObjectiveRequest) => objectivesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['objectives'] });
      addNotification('Objective created successfully', 'success');
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      addNotification(
        error?.response?.data?.message || 'Failed to create objective',
        'error'
      );
    },
  });
};

/**
 * Review employee goal (approve or request revision)
 */
export const useReviewEmployeeGoal = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: ({
      objectiveId,
      action,
      comment,
    }: {
      objectiveId: string;
      action: 'approve' | 'request-revision';
      comment?: string;
    }) => {
      return objectivesApi.review(objectiveId, { action, comment });
    },
    onSuccess: () => {
      // Invalidate all goal-related queries to ensure UI updates
      queryClient.invalidateQueries({ queryKey: ['objectives', 'pending-review'] });
      queryClient.invalidateQueries({ queryKey: ['objectives', 'approved'] });
      queryClient.invalidateQueries({ queryKey: ['objectives', 'revision-requested'] });
      addNotification('Goal status updated successfully', 'success');
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      addNotification(
        error?.response?.data?.message || 'Failed to update goal status',
        'error'
      );
    },
  });
};

/**
 * Submit manager review for employee
 */
export const useSubmitManagerReview = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: (data: CreateManagerReviewRequest) =>
      reviewsApi.createManagerReview(data),
    onSuccess: () => {
      // Invalidate both the general manager reviews query and specific employee reviews
      queryClient.invalidateQueries({ queryKey: ['reviews', 'manager'] });
      queryClient.invalidateQueries({ queryKey: ['reviews', 'self', 'department'] });
      addNotification('Manager review submitted successfully', 'success');
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      addNotification(
        error?.response?.data?.message || 'Failed to submit manager review',
        'error'
      );
    },
  });
};

/**
 * Update manager review
 */
export const useUpdateManagerReview = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: ({
      selfReviewId,
      data,
    }: {
      selfReviewId: string;
      data: Record<string, unknown>;
    }) => reviewsApi.updateManagerReview(selfReviewId, data as any), // eslint-disable-line @typescript-eslint/no-explicit-any
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'manager'] });
      addNotification('Manager review updated successfully', 'success');
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      addNotification(
        error?.response?.data?.message || 'Failed to update manager review',
        'error'
      );
    },
  });
};

/**
 * Delete objective
 */
export const useDeleteObjective = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotification();

  return useMutation({
    mutationFn: (objectiveId: string) => objectivesApi.delete(objectiveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['objectives'] });
      addNotification('Objective deleted successfully', 'success');
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      addNotification(
        error?.response?.data?.message || 'Failed to delete objective',
        'error'
      );
    },
  });
};

/**
 * Get active cycle
 */
export const useActiveCycleForHod = () => {
  return useQuery({
    queryKey: ['cycles', 'active'],
    queryFn: async () => {
      try {
        return await cyclesApi.getActive();
      } catch (error) {
        // If no active cycle found, return null instead of throwing error
        if ((error as AxiosError)?.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
  });
};

/**
 * Get department objectives for active cycle
 */
export const useDepartmentObjectivesForActiveCycle = () => {
  const { data: activeCycle } = useActiveCycleForHod();

  return useQuery({
    queryKey: ['objectives', 'department', 'active', activeCycle?.id],
    queryFn: () =>
      objectivesApi.getAll({
        cycleId: activeCycle?.id,
      }),
    enabled: !!activeCycle?.id,
  });
};
