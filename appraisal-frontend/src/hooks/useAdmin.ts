import { useState, useCallback } from 'react';
import { useNotification } from './useNotification';
import adminApi, { type DashboardStatistics, type SystemOverview } from '../api/endpoints/admin';
import departmentsApi from '../api/endpoints/departments';
import type {
  CreateHRRequest,
  CreateViceChancellorRequest,
  CreateManagerRequest,
  CreateDeanRequest,
  CreateHodRequest,
} from '../types/admin.types';
import type { CreateDepartmentRequest, UpdateDepartmentRequest, Department } from '../types/department.types';
import type { Employee } from '../types/employee.types';
import type { AxiosError } from 'axios';

interface UseAdminOptions {
  onSuccess?: (message: string) => void;
  onError?: (error: string) => void;
}

interface ErrorResponse {
  message?: string;
  error?: string;
}

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  const axiosError = error as AxiosError<ErrorResponse>;
  if (axiosError.response?.data?.message) {
    return axiosError.response.data.message;
  }
  if (axiosError.response?.data?.error) {
    return axiosError.response.data.error;
  }
  return 'An unexpected error occurred';
};

export const useAdmin = (options?: UseAdminOptions) => {
  const { addNotification } = useNotification();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ==========================================
  // HR OPERATIONS
  // ==========================================
  const createHR = useCallback(
    async (payload: CreateHRRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.createHR(payload);
        const message = `HR "${payload.firstName} ${payload.lastName}" created successfully. Password sent to their email.`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  // ==========================================
  // VICE CHANCELLOR OPERATIONS
  // ==========================================
  const createViceChancellor = useCallback(
    async (payload: CreateViceChancellorRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.createViceChancellor(payload);
        const message = `Vice Chancellor "${payload.firstName} ${payload.lastName}" created successfully. Password sent to their email.`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  // ==========================================
  // MANAGER OPERATIONS (deprecated)
  // ==========================================
  const createManager = useCallback(
    async (payload: CreateManagerRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.createManager(payload);
        const message = `Manager "${payload.firstName} ${payload.lastName}" created successfully. Password sent to their email.`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  // ==========================================
  // DEAN OPERATIONS
  // ==========================================
  const createDean = useCallback(
    async (payload: CreateDeanRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.createDean(payload);
        const message = `DEAN "${payload.firstName} ${payload.lastName}" created successfully. Password sent to their email.`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  // ==========================================
  // HOD OPERATIONS
  // ==========================================
  const createHod = useCallback(
    async (payload: CreateHodRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.createHod(payload);
        const message = `HOD "${payload.firstName} ${payload.lastName}" created successfully. Password sent to their email.`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  // ==========================================
  // DEPARTMENT OPERATIONS
  // ==========================================
  const createDepartment = useCallback(
    async (payload: CreateDepartmentRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await departmentsApi.create(payload);
        const message = `Department "${payload.name}" created successfully`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  const updateDepartment = useCallback(
    async (id: string, payload: UpdateDepartmentRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await departmentsApi.update(id, payload);
        const message = `Department updated successfully`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  const deleteDepartment = useCallback(
    async (id: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await departmentsApi.delete(id);
        const message = `Department deleted successfully`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  const getDepartments = useCallback(async (): Promise<Department[]> => {
    setIsLoading(true);
    setError(null);
    try {
      return await departmentsApi.list();
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==========================================
  // EMPLOYEE APPROVAL OPERATIONS
  // ==========================================
  const getPendingEmployees = useCallback(async (): Promise<Employee[]> => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.getPendingEmployees();
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getEmployeeDetails = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.getEmployeeDetails(id);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const approveEmployee = useCallback(
    async (id: string, welcomeMessage?: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.approveEmployee(id, welcomeMessage);
        const message = `Employee approved successfully. Email with credentials sent to employee.`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  const rejectEmployee = useCallback(
    async (id: string, reason: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.rejectEmployee(id, { reason });
        const message = `Employee rejected successfully. Notification sent to HR.`;
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  // ==========================================
  // DASHBOARD & ANALYTICS OPERATIONS
  // ==========================================
  const getDashboardStatistics = useCallback(
    async (): Promise<DashboardStatistics | null> => {
      setIsLoading(true);
      setError(null);
      try {
        return await adminApi.getDashboardStatistics();
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        console.error('Error loading dashboard statistics:', errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const getSystemOverview = useCallback(
    async (): Promise<SystemOverview | null> => {
      setIsLoading(true);
      setError(null);
      try {
        return await adminApi.getSystemOverview();
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        console.error('Error loading system overview:', errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const getAllUsers = useCallback(
    async (skip: number = 0, take: number = 50, role?: string) => {
      setIsLoading(true);
      setError(null);
      try {
        return await adminApi.getAllUsers(skip, take, role);
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        console.error('Error loading users:', errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // ==========================================
  // ADMIN SETTINGS OPERATIONS
  // ==========================================
  const getSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.getSettings();
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      console.error('Error loading settings:', errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateSettings = useCallback(
    async (payload: any) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.updateSettings(payload);
        const message = 'Settings updated successfully';
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  const getEmailSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.getEmailSettings();
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateEmailSettings = useCallback(
    async (payload: any) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.updateEmailSettings(payload);
        const message = 'Email settings updated successfully';
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  const getAppraisalSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.getAppraisalSettings();
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateAppraisalSettings = useCallback(
    async (payload: any) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.updateAppraisalSettings(payload);
        const message = 'Appraisal settings updated successfully';
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  const getAppearanceSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.getAppearanceSettings();
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateAppearanceSettings = useCallback(
    async (payload: any) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.updateAppearanceSettings(payload);
        const message = 'Appearance settings updated successfully';
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  const getSecuritySettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.getSecuritySettings();
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateSecuritySettings = useCallback(
    async (payload: any) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await adminApi.updateSecuritySettings(payload);
        const message = 'Security settings updated successfully';
        addNotification(message, 'success');
        options?.onSuccess?.(message);
        return response;
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        addNotification(errorMessage, 'error');
        options?.onError?.(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addNotification, options],
  );

  return {
    isLoading,
    error,
    setError,
    // HR operations
    createHR,
    // Vice Chancellor operations
    createViceChancellor,
    // Manager operations (deprecated)
    createManager,
    // DEAN operations
    createDean,
    // HOD operations
    createHod,
    // Department operations
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartments,
    // Employee approval operations
    getPendingEmployees,
    getEmployeeDetails,
    approveEmployee,
    rejectEmployee,
    // Dashboard operations
    getDashboardStatistics,
    getSystemOverview,
    getAllUsers,
    // Settings operations
    getSettings,
    updateSettings,
    getEmailSettings,
    updateEmailSettings,
    getAppraisalSettings,
    updateAppraisalSettings,
    getAppearanceSettings,
    updateAppearanceSettings,
    getSecuritySettings,
    updateSecuritySettings,
  };
};
