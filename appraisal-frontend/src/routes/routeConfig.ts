/**
 * Route Configuration
 * Centralized route definitions for the application
 */

export const routeConfig = {
  auth: {
    login: '/login',
    forgotPassword: '/forgot-password',
    resetPassword: '/reset-password',
  },
  public: {
    home: '/',
  },
  admin: {
    dashboard: '/admin',
    users: '/admin/users',
    createHR: '/admin/users/create-hr',
    createViceChancellor: '/admin/users/create-vice-chancellor',
    createDean: '/admin/users/create-dean',
    createHod: '/admin/users/create-hod',
    approvedUsers: '/admin/approved-users',
    departments: '/admin/departments',
    faculties: '/admin/faculties',
    facultiesNew: '/admin/faculties/new',
    facultiesDetail: (id: string) => `/admin/faculties/${id}`,
    settings: '/admin/settings',
    pendingApprovals: '/admin/pending-approvals',
    analytics: '/admin/analytics',
  },
  dean: {
    dashboard: '/dean',
    reviewAppraisals: '/dean/appraisals/review',
    handleAppeals: '/dean/appeals',
    approveRecommendations: '/dean/recommendations/approve',
    consistencyReports: '/dean/reports/consistency',
    finalReports: '/dean/reports/final',
    departments: '/dean/departments',
    departmentsDetail: (id: string) => `/dean/departments/${id}`,
    reports: '/dean/reports',
    cycles: '/dean/cycles',
    history: '/dean/history',
    reviewCollaboration: (reviewId: string) => `/dean/review-collaboration/${reviewId}`,
  },
  hod: {
    dashboard: '/hod',
    team: '/hod/team',
    transferEmployee: '/hod/team/transfer/:employeeId',
    departmentReports: '/hod/reports',
    reviews: '/hod/reviews',
    reviewsSubmit: '/hod/reviews/submit',
    reviewDeanFeedback: '/hod/reviews/dean-feedback',
    appeals: '/hod/appeals',
    cycles: '/hod/cycles',
    objectives: '/hod/objectives',
    objectivesCreate: '/hod/objectives/create',
    goalsReview: '/hod/goals/review',
    analytics: '/hod/analytics',
    history: '/hod/history',
  },
  hr: {
    dashboard: '/hr',
    appraisals: '/hr/appraisals',
    cycles: '/hr/cycles',
    employees: '/hr/employees',
    employeesNew: '/hr/employees/new',
    employeesDetail: '/hr/employees/:id',
    employeesUpdateDepartment: '/hr/employees/:employeeId/update-department',
    documentsUpload: '/hr/employees/:id/upload-documents',
    reports: '/hr/reports',
    history: '/hr/history',
  },
  manager: {
    dashboard: '/manager',
    team: '/manager/team',
    reviews: '/manager/reviews',
    reviewForm: '/manager/reviews/form',
    employeeProfile: '/manager/employee-profile',
    feedback: '/manager/feedback',
    approvals: '/manager/approvals',
    history: '/manager/history',
  },
  employee: {
    dashboard: '/employee',
    myAppraisals: '/employee/appraisals',
    myReviews: '/employee/reviews',
    goals: '/employee/goals',
    midCycleCheckin: '/employee/checkins',
    history: '/employee/history',
  },
  common: {
    profile: '/profile',
    notifications: '/notifications',
    settings: '/settings',
  },
};

/**
 * Get dashboard path based on user role
 */
export const getDashboardPath = (role: string | undefined): string => {
  if (!role) return routeConfig.public.home;

  let roleUpper = role.toUpperCase().replace(/-/g, '_');
  
  // Backward compatibility: treat 'manager' role as 'VICE_CHANCELLOR'
  if (roleUpper === 'MANAGER') {
    roleUpper = 'VICE_CHANCELLOR';
  }

  switch (roleUpper) {
    case 'ADMIN':
      return routeConfig.admin.dashboard;
    case 'DEAN':
      return routeConfig.dean.dashboard;
    case 'HOD':
      return routeConfig.hod.dashboard;
    case 'HR':
      return routeConfig.hr.dashboard;
    case 'VICE_CHANCELLOR':
      return routeConfig.manager.dashboard;
    case 'EMPLOYEE':
      return routeConfig.employee.dashboard;
    default:
      return routeConfig.public.home;
  }
};

/**
 * Get allowed routes based on user role
 */
export const getAllowedRoutes = (role: string | undefined): string[] => {
  if (!role) return [routeConfig.auth.login];

  let roleUpper = role.toUpperCase().replace(/-/g, '_');
  
  // Backward compatibility: treat 'manager' role as 'VICE_CHANCELLOR'
  if (roleUpper === 'MANAGER') {
    roleUpper = 'VICE_CHANCELLOR';
  }

  switch (roleUpper) {
    case 'ADMIN':
      return [
        routeConfig.admin.dashboard,
        routeConfig.admin.users,
        routeConfig.admin.approvedUsers,
        routeConfig.admin.departments,
        routeConfig.admin.faculties,
        routeConfig.admin.settings,
        routeConfig.admin.pendingApprovals,
        routeConfig.admin.analytics,
        routeConfig.common.profile,
        routeConfig.common.notifications,
        routeConfig.common.settings,
      ];
    case 'DEAN':
      return [
        routeConfig.dean.dashboard,
        routeConfig.dean.departments,
        routeConfig.dean.reports,
        routeConfig.dean.cycles,
        routeConfig.dean.handleAppeals,
        routeConfig.dean.history,
        routeConfig.common.profile,
        routeConfig.common.notifications,
        routeConfig.common.settings,
      ];
    case 'HOD':
      return [
        routeConfig.hod.dashboard,
        routeConfig.hod.team,
        routeConfig.hod.departmentReports,
        routeConfig.hod.reviews,
        routeConfig.hod.appeals,
        routeConfig.hod.cycles,
        routeConfig.hod.objectives,
        routeConfig.hod.history,
        routeConfig.common.profile,
        routeConfig.common.notifications,
        routeConfig.common.settings,
      ];
    case 'HR':
      return [
        routeConfig.hr.dashboard,
        routeConfig.hr.appraisals,
        routeConfig.hr.cycles,
        routeConfig.hr.employees,
        routeConfig.hr.reports,
        routeConfig.hr.history,
        routeConfig.common.profile,
        routeConfig.common.notifications,
        routeConfig.common.settings,
      ];
    case 'VICE_CHANCELLOR':
      return [
        routeConfig.manager.dashboard,
        routeConfig.manager.team,
        routeConfig.manager.reviews,
        routeConfig.manager.feedback,
        routeConfig.manager.approvals,
        routeConfig.manager.history,
        routeConfig.common.profile,
        routeConfig.common.notifications,
        routeConfig.common.settings,
      ];
    case 'EMPLOYEE':
      return [
        routeConfig.employee.dashboard,
        routeConfig.employee.myAppraisals,
        routeConfig.employee.myReviews,
        routeConfig.employee.goals,
        routeConfig.employee.midCycleCheckin,
        routeConfig.employee.history,
        routeConfig.common.profile,
        routeConfig.common.notifications,
        routeConfig.common.settings,
      ];
    default:
      return [];
  }
};
