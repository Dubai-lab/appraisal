/**
 * API Endpoints Configuration
 * Centralized location for all backend API endpoints
 */

export const API_ENDPOINTS = {
  // ==========================================
  // APPRAISAL CYCLES ENDPOINTS
  // ==========================================
  APPRAISAL_CYCLES: {
    LIST: '/appraisal-cycles',
    GET_ONE: (id: string) => `/appraisal-cycles/${id}`,
    CREATE: '/appraisal-cycles',
    UPDATE: (id: string) => `/appraisal-cycles/${id}`,
    DELETE: (id: string) => `/appraisal-cycles/${id}`,
    ACTIVATE: (id: string) => `/appraisal-cycles/${id}/activate`,
    CLOSE: (id: string) => `/appraisal-cycles/${id}/close`,
    ACTIVE: '/appraisal-cycles/active',
    BY_DEPARTMENT: (departmentId: string) =>
      `/appraisal-cycles/department/${departmentId}`,
    // Deadline Status (Professional Feature)
    DEADLINE_STATUS: (cycleId: string) =>
      `/appraisal-cycles/${cycleId}/deadline-status`,
  },

  // ==========================================
  // AUTH ENDPOINTS
  // ==========================================
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh',
    CHANGE_PASSWORD: '/auth/change-password',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================
  ADMIN: {
    // HR Management
    CREATE_HR: '/admin/create-hr',

    // Vice Chancellor Management
    CREATE_VICE_CHANCELLOR: '/admin/create-vice-chancellor',

    // Manager Management (deprecated, use Vice Chancellor)
    CREATE_MANAGER: '/admin/create-manager',

    // DEAN Management
    CREATE_DEAN: '/admin/create-dean',

    // HOD Management
    CREATE_HOD: '/admin/create-hod',

    // Department Management
    CREATE_DEPARTMENT: '/admin/create-department',

    // Employee Approval
    PENDING_EMPLOYEES: '/admin/pending-employees',
    EMPLOYEE_DETAILS: (id: string) => `/admin/employee/${id}`,
    APPROVE_EMPLOYEE: (id: string) => `/admin/employee/${id}/approve`,
    REJECT_EMPLOYEE: (id: string) => `/admin/employee/${id}/reject`,

    // Dashboard & Analytics
    DASHBOARD_STATISTICS: '/admin/dashboard/statistics',
    DASHBOARD_OVERVIEW: '/admin/dashboard/overview',
    USERS_LIST: '/admin/users',

    // Settings
    SETTINGS: '/admin/settings',
    EMAIL_SETTINGS: '/admin/settings/email',
    APPRAISAL_SETTINGS: '/admin/settings/appraisal',
    APPEARANCE_SETTINGS: '/admin/settings/appearance',
    SECURITY_SETTINGS: '/admin/settings/security',
  },

  // ==========================================
  // DEPARTMENT ENDPOINTS
  // ==========================================
  DEPARTMENTS: {
    LIST: '/departments',
    GET_ONE: (id: string) => `/departments/${id}`,
    CREATE: '/departments',
    UPDATE: (id: string) => `/departments/${id}`,
    DELETE: (id: string) => `/departments/${id}`,
  },

  // ==========================================
  // EMPLOYEE ENDPOINTS
  // ==========================================
  EMPLOYEES: {
    MY_PROFILE: '/employees/me',
    LIST: '/employees',
    GET_ONE: (id: string) => `/employees/${id}`,
    APPROVED: '/employees/approved',
    BY_DEPARTMENT: (departmentId: string) =>
      `/employees/department/${departmentId}`,
    BY_MANAGER: (managerId: string) => `/employees/manager/${managerId}`,
    UPDATE: (id: string) => `/employees/${id}`,
    STATS: '/employees/admin/stats',
    SEARCH: (term: string) => `/employees/search/${term}`,
  },

  // ==========================================
  // HR ENDPOINTS
  // ==========================================
  HR: {
    CREATE_EMPLOYEE: '/hr/employee',
    UPLOAD_DOCUMENTS: (employeeId: string) => `/hr/upload/${employeeId}`,
    MY_EMPLOYEES: '/hr/my-employees',
  },

  // ==========================================
  // USERS ENDPOINTS
  // ==========================================
  USERS: {
    LIST: '/users',
    GET_ONE: (id: string) => `/users/${id}`,
    UPDATE: (id: string) => `/users/${id}`,
    DELETE: (id: string) => `/users/${id}`,
    CHANGE_PASSWORD: '/users/change-password',
  },

  // ==========================================
  // AUDIT ENDPOINTS
  // ==========================================
  AUDIT: {
    LIST: '/audit',
    GET_ONE: (id: string) => `/audit/${id}`,
  },

  // ==========================================
  // MID-CYCLE CHECKINS ENDPOINTS (Professional Feature)
  // ==========================================
  CHECKINS: {
    CREATE: '/checkins',
    GET_ONE: (id: string) => `/checkins/${id}`,
    UPDATE: (id: string) => `/checkins/${id}`,
    BY_EMPLOYEE: (employeeId: string, cycleId: string) =>
      `/checkins/employee/${employeeId}/cycle/${cycleId}`,
    BY_HOD: (hodId: string, cycleId: string) =>
      `/checkins/hod/${hodId}/cycle/${cycleId}`,
    CYCLE_STATS: (cycleId: string) => `/checkins/cycle/${cycleId}/stats`,
  },

  // ==========================================
  // FINAL APPRAISAL ENDPOINTS
  // ==========================================
  FINAL_APPRAISAL: {
    MY_APPRAISAL: (cycleId: string) => `/reviews/my-final-appraisal/${cycleId}`,
  },

  // ==========================================
  // HOD DEAN FEEDBACK ENDPOINTS
  // ==========================================
  HOD_FEEDBACK: {
    DEAN_FEEDBACK: (managerReviewId: string) =>
      `/reviews/my-reviews/${managerReviewId}/dean-feedback`,
    RESPOND_TO_FEEDBACK: (managerReviewId: string) =>
      `/reviews/my-reviews/${managerReviewId}/dean-feedback/respond`,
    COLLABORATION: (managerReviewId: string) =>
      `/reviews/collaboration/${managerReviewId}`,
  },
};
