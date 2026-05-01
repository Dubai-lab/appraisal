/**
 * useMonitoringApi Hook
 * Custom hook for Vice Chancellor monitoring API calls
 */

import { useQuery } from '@tanstack/react-query';
import monitoringApi from '../endpoints/monitoring';

export const useMonitoringDashboard = () => {
  return useQuery({
    queryKey: ['monitoring', 'dashboard'],
    queryFn: () => monitoringApi.getSystemMonitoringDashboard(),
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
    retry: false,
  });
};

export const useEmployeesProgress = () => {
  return useQuery({
    queryKey: ['monitoring', 'employees-progress'],
    queryFn: () => monitoringApi.getAllEmployeesProgress(),
    refetchInterval: 45000, // Refetch every 45 seconds
    retry: false,
  });
};

export const useEmployeeMonitoring = (employeeId: string) => {
  return useQuery({
    queryKey: ['monitoring', 'employee', employeeId],
    queryFn: () => monitoringApi.getEmployeeMonitoring(employeeId),
    enabled: !!employeeId,
    refetchInterval: 30000,
    retry: false,
  });
};
