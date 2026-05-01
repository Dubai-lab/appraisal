/**
 * Users API Endpoints
 * Handles user management API calls
 */

import api from '../axiosConfig';
import type { User, UpdateUserRequest } from '../../types/user.types';

const usersApi = {
  // Get current logged-in user profile
  getProfile: (): Promise<User> =>
    api.get('/users/me').then((res) => res.data),

  // Update current logged-in user profile
  updateProfile: (payload: UpdateUserRequest): Promise<User> =>
    api.patch('/users/me', payload).then((res) => res.data),

  // Get all users (admin only) with optional filters (e.g., role)
  getAll: (
    skip = 0,
    take = 25,
    params?: { role?: string; search?: string; departmentId?: string }
  ): Promise<{ data: User[]; total: number }> =>
    api.get('/users', {
      params: {
        skip,
        take,
        ...(params ? { ...params, role: params.role ? params.role.toLowerCase() : undefined } : {}),
      },
    }).then((res) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const payload = res.data as any;
      // Normalize backend { items, total } to frontend { data, total }
      if (payload && Array.isArray(payload.items)) {
        return { data: payload.items as User[], total: payload.total ?? payload.items.length };
      }
      // Fallbacks for potential shapes
      if (payload && Array.isArray(payload.data)) {
        return { data: payload.data as User[], total: payload.total ?? payload.data.length };
      }
      if (Array.isArray(payload)) {
        return { data: payload as User[], total: payload.length };
      }
      return { data: [], total: 0 };
    }),

  // Get single user by ID
  getById: (id: string): Promise<User> =>
    api.get(`/users/${id}`).then((res) => res.data),

  // Update user (admin only)
  update: (id: string, payload: Partial<UpdateUserRequest>): Promise<User> =>
    api.patch(`/users/${id}`, payload).then((res) => res.data),

  // Delete user (admin only)
  delete: (id: string): Promise<{ message: string }> =>
    api.delete(`/users/${id}`).then((res) => res.data),
};

export default usersApi;
