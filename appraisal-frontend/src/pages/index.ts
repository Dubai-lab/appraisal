/**
 * Pages Index
 * Central export for all page components
 */

// Auth pages
export { LoginPage, ForgotPasswordPage, ResetPasswordPage } from './auth';

// Home pages
export { HomePage } from './home';

// Admin pages
export {
  UsersListPage,
  CreateUserPage,
  EditUserPage,
  AuditLogsPage,
  AdminSettingsPage,
} from './admin';

// Dashboard pages
export {
  AdminDashboard,
  ViceChancellorDashboard,
  EmployeeDashboard,
} from './dashboard';

// Common pages
export {
  ProfilePage,
  NotificationsPage,
  SettingsPage,
} from './common';
