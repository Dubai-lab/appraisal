/**
 * useHR Hook
 * Custom hook to manage HR operations including employee creation, document uploads, and directory management
 */

import { useState, useCallback } from 'react';
import { useNotification } from './useNotification';
import hrApi from '../api/endpoints/hr';
import type { Employee, UpdateEmployeeRequest, EmployeesListResponse } from '../types/employee.types';
import type { AxiosError } from 'axios';

interface UseHROptions {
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

export const useHR = (options?: UseHROptions) => {
  const { addNotification } = useNotification();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ==========================================
  // EMPLOYEE CREATION
  // ==========================================
  const createEmployee = useCallback(
    async (payload: {
      employeeCode: string;
      firstName: string;
      lastName: string;
      email: string;
      nationalId: string;
      address?: string;
      jobTitle?: string;
      departmentId: string;
      dateOfBirth?: string;
      dateOfHire?: string;
    }) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await hrApi.createEmployee(payload);
        const message = `Employee "${payload.firstName} ${payload.lastName}" created successfully. Pending admin approval.`;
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
  // DOCUMENT UPLOADS
  // ==========================================
  const uploadDocuments = useCallback(
    async (employeeId: string, files: File[]) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await hrApi.uploadDocuments(employeeId, files);
        const message = `${files.length} document(s) uploaded successfully`;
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
  // GET MY EMPLOYEES
  // ==========================================
  const getMyEmployees = useCallback(async (): Promise<Employee[]> => {
    setIsLoading(true);
    setError(null);
    try {
      return await hrApi.getMyEmployees();
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==========================================
  // GET ALL EMPLOYEES (Directory)
  // ==========================================
  const getAllEmployees = useCallback(
    async (params?: {
      search?: string;
      departmentId?: string;
      approvalStatus?: string;
      skip?: number;
      take?: number;
    }): Promise<EmployeesListResponse> => {
      setIsLoading(true);
      setError(null);
      try {
        return await hrApi.getAllEmployees(params);
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // ==========================================
  // GET APPROVED EMPLOYEES ONLY
  // ==========================================
  const getApprovedEmployees = useCallback(
    async (params?: {
      departmentId?: string;
      skip?: number;
      take?: number;
    }): Promise<EmployeesListResponse> => {
      setIsLoading(true);
      setError(null);
      try {
        return await hrApi.getApprovedEmployees(params);
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // ==========================================
  // GET SINGLE EMPLOYEE
  // ==========================================
  const getEmployeeDetails = useCallback(async (id: string): Promise<Employee> => {
    setIsLoading(true);
    setError(null);
    try {
      return await hrApi.getEmployeeDetails(id);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==========================================
  // UPDATE EMPLOYEE
  // ==========================================
  const updateEmployee = useCallback(
    async (id: string, payload: UpdateEmployeeRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await hrApi.updateEmployee(id, payload);
        const message = `Employee updated successfully`;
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
  // GET EMPLOYEES BY DEPARTMENT
  // ==========================================
  const getByDepartment = useCallback(async (departmentId: string): Promise<Employee[]> => {
    setIsLoading(true);
    setError(null);
    try {
      return await hrApi.getByDepartment(departmentId);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==========================================
  // SEARCH EMPLOYEES
  // ==========================================
  const searchEmployees = useCallback(async (term: string): Promise<Employee[]> => {
    setIsLoading(true);
    setError(null);
    try {
      return await hrApi.searchEmployees(term);
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    setError,
    // Employee operations
    createEmployee,
    uploadDocuments,
    getMyEmployees,
    getAllEmployees,
    getApprovedEmployees,
    getEmployeeDetails,
    updateEmployee,
    getByDepartment,
    searchEmployees,
  };
};
