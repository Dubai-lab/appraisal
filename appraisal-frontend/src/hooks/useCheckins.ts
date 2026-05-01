import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  CreateMidCycleCheckinRequest,
  UpdateMidCycleCheckinRequest,
  CheckinStatsResponse,
} from '../types/checkin.types';
import type { MidCycleCheckin } from '../types/checkin.types';
import { createCheckin, getCycleCheckinStats, getEmployeeCheckins, getHodCheckins, updateCheckin } from '../api/endpoints/checkins';

/**
 * React Query hooks for mid-cycle check-ins
 */

/**
 * Create a new mid-cycle check-in
 */
export const useCreateCheckin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMidCycleCheckinRequest) => createCheckin(data),
    onSuccess: (data: unknown) => {
      const checkin = data as MidCycleCheckin;
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['checkins', checkin.employeeId, checkin.cycleId] });
      queryClient.invalidateQueries({ queryKey: ['checkins', 'stats', checkin.cycleId] });
    },
  });
};

/**
 * Get all check-ins for an employee in a specific cycle
 */
export const useGetEmployeeCheckins = (employeeId: string, cycleId: string) => {
  return useQuery({
    queryKey: ['checkins', employeeId, cycleId],
    queryFn: () => getEmployeeCheckins(employeeId, cycleId),
    enabled: !!employeeId && !!cycleId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Get all check-ins conducted by an HOD in a specific cycle
 */
export const useGetHodCheckins = (hodId: string, cycleId: string) => {
  return useQuery({
    queryKey: ['checkins', 'hod', hodId, cycleId],
    queryFn: () => getHodCheckins(hodId, cycleId),
    enabled: !!hodId && !!cycleId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Update a check-in record
 */
export const useUpdateCheckin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ checkinId, updates }: { checkinId: string; updates: UpdateMidCycleCheckinRequest }) =>
      updateCheckin(checkinId, updates),
    onSuccess: (data: unknown) => {
      const checkin = data as MidCycleCheckin;
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['checkins', checkin.employeeId, checkin.cycleId] });
      queryClient.invalidateQueries({ queryKey: ['checkins', 'stats', checkin.cycleId] });
    },
  });
};

/**
 * Get check-in statistics for a cycle
 */
export const useGetCheckinStats = (cycleId: string) => {
  return useQuery({
    queryKey: ['checkins', 'stats', cycleId],
    queryFn: (): Promise<CheckinStatsResponse> => getCycleCheckinStats(cycleId),
    enabled: !!cycleId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};
