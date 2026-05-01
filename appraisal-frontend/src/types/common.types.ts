/**
 * Common TypeScript Types
 */

export interface PaginationParams {
  skip?: number;
  take?: number;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  statusCode?: number;
  timestamp?: string;
  path?: string;
}

export interface ErrorResponse {
  message: string;
  statusCode: number;
  error?: string;
}

export interface ListResponse<T> {
  data: T[];
  total: number;
  skip: number;
  take: number;
}

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface FilterParams {
  search?: string;
  skip?: number;
  take?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestConfig {
  headers?: Record<string, string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
}
