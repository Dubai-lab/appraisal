import axiosInstance from '../axiosConfig';
import type {
  MidCycleCheckin,
  CreateMidCycleCheckinRequest,
  UpdateMidCycleCheckinRequest,
  CheckinStatsResponse,
} from '../../types/checkin.types';

/**
 * Checkins API Endpoints
 *
 * Handles mid-cycle check-in operations between employees and HODs
 */

/**
 * Create a new mid-cycle check-in
 */
export const createCheckin = async (
  data: CreateMidCycleCheckinRequest,
): Promise<MidCycleCheckin> => {
  const response = await axiosInstance.post('/checkins', data);
  return response.data;
};

/**
 * Get a specific check-in by ID
 */
export const getCheckin = async (checkinId: string): Promise<MidCycleCheckin> => {
  const response = await axiosInstance.get(`/checkins/${checkinId}`);
  return response.data;
};

/**
 * Get all check-ins for an employee in a specific cycle
 */
export const getEmployeeCheckins = async (
  employeeId: string,
  cycleId: string,
): Promise<MidCycleCheckin[]> => {
  const response = await axiosInstance.get(
    `/checkins/employee/${employeeId}/cycle/${cycleId}`,
  );
  return response.data;
};

/**
 * Get all check-ins conducted by an HOD in a specific cycle
 */
export const getHodCheckins = async (
  hodId: string,
  cycleId: string,
): Promise<MidCycleCheckin[]> => {
  const response = await axiosInstance.get(
    `/checkins/hod/${hodId}/cycle/${cycleId}`,
  );
  return response.data;
};

/**
 * Update a check-in record
 */
export const updateCheckin = async (
  checkinId: string,
  updates: UpdateMidCycleCheckinRequest,
): Promise<MidCycleCheckin> => {
  const response = await axiosInstance.patch(`/checkins/${checkinId}`, updates);
  return response.data;
};

/**
 * Get check-in statistics for a cycle
 */
export const getCycleCheckinStats = async (
  cycleId: string,
): Promise<CheckinStatsResponse> => {
  const response = await axiosInstance.get(`/checkins/cycle/${cycleId}/stats`);
  return response.data;
};
