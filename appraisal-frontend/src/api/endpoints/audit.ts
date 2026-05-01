/**
 * Audit API Endpoints
 * Handles audit logging and retrieval
 */

import api from '../axiosConfig';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export interface AuditLog {
  id: string;
  action: string;
  actor: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  resource?: string;
  resourceId?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  details?: Record<string, any>;
  timestamp?: Date;
  createdAt?: Date;
  ipAddress?: string;
}

const auditApi = {
  /**
   * Get audit logs with optional filtering
   */
  getLogs: async (
    action?: string,
    actorId?: string,
    skip: number = 0,
    take: number = 50,
  ): Promise<{ items: AuditLog[]; total: number }> => {
    const params = new URLSearchParams();
    if (action) params.append('action', action);
    if (actorId) params.append('actorId', actorId);
    params.append('skip', skip.toString());
    params.append('take', take.toString());

    const response = await api.get(`${API_ENDPOINTS.AUDIT.LIST}?${params.toString()}`);
    return {
      ...response.data,
      items: response.data.items.map((item: any) => ({
        ...item,
        timestamp: item.createdAt || item.timestamp,
      })),
    };
  },

  /**
   * Get specific audit log
   */
  getLog: async (id: string): Promise<AuditLog> => {
    const response = await api.get(API_ENDPOINTS.AUDIT.GET_ONE(id));
    return {
      ...response.data,
      timestamp: response.data.createdAt || response.data.timestamp,
    };
  },
};

export default auditApi;
