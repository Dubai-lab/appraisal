/**
 * Manager API Endpoints
 * Handles manager-specific API calls
 */

import api from '../axiosConfig';
import type { Employee } from '../../types/employee.types';
import type { SelfReview } from '../../types/review.types';

const managerApi = {
  // Get employees under this manager
  getMyEmployees: (): Promise<Employee[]> =>
    api.get('/manager/employees').then((res) => res.data),

  // Get employee details
  getEmployee: (employeeId: string): Promise<Employee> =>
    api.get(`/manager/employee/${employeeId}`).then((res) => res.data),

  // Get pending objectives for manager review
  getPendingReviews: (): Promise<any[]> =>
    api.get('/manager/pending-reviews').then((res) => res.data),

  // Get manager reviews for an employee
  getEmployeeManagerReviews: (employeeId: string): Promise<any[]> =>
    api.get(`/manager/employee/${employeeId}/reviews`).then((res) => res.data),

  // View employee self-review
  viewSelfReview: (employeeId: string): Promise<SelfReview[]> =>
    api.get(`/manager/self-review/${employeeId}`).then((res) => res.data),

  // Submit manager review for a self-review
  submitReview: (
    selfReviewId: string,
    payload: { rating: number; comments?: string; recommendation?: string },
  ): Promise<any> =>
    api
      .post(`/manager/review/${selfReviewId}`, payload)
      .then((res) => res.data),
};

export default managerApi;