/**
 * Monitoring API Endpoints
 * Handles Vice Chancellor monitoring API calls
 */

import api from '../axiosConfig';

const monitoringApi = {
  // Get system-wide monitoring dashboard
  getSystemMonitoringDashboard: (): Promise<any> =>
    api.get('/monitoring/dashboard').then((res) => res.data),

  // Get all employees with progress
  getAllEmployeesProgress: (): Promise<any> =>
    api.get('/monitoring/employees-progress').then((res) => res.data),

  // Get detailed employee monitoring data
  getEmployeeMonitoring: (employeeId: string): Promise<any> =>
    api.get(`/monitoring/employee/${employeeId}`).then((res) => res.data),
};

export default monitoringApi;
