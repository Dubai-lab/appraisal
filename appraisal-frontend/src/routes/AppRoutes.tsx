import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage, ForgotPasswordPage, ResetPasswordPage, HomePage } from '../pages';
import { AdminDashboard } from '../pages/dashboard/AdminDashboard';
import { ViceChancellorDashboard } from '../pages/dashboard/ViceChancellorDashboard';
import { EmployeeDashboard } from '../pages/dashboard/EmployeeDashboard';
import { ProfilePage } from '../pages/common/ProfilePage';
import { NotificationsPage } from '../pages/common/NotificationsPage';
import { SettingsPage } from '../pages/common/SettingsPage';
import { PendingApprovalsPage, ApprovedUsersPage, AdminAnalyticsPage, AdminSettingsPage } from '../pages/admin';
import { CreateUserPage } from '../pages/admin/CreateUserPage';
import { EditUserPage } from '../pages/admin/EditUserPage';
import { AuditLogsPage } from '../pages/admin/AuditLogsPage';
import { DepartmentPage } from '../pages/admin/Department';
import { FacultyManagementPage } from '../pages/admin/FacultyManagementPage';
import { PrivateRoute } from './PrivateRoute';
import { RoleRoute } from './RoleRoute';
import { routeConfig } from './routeConfig';
import {
  HrDashboard,
  EmployeeDirectoryPage,
  EmployeeDetailPage,
  CreateEmployeePage,
  DocumentsUploadPage,
  PerformanceReviewsPage,
  HrReportsPage,
  AppraisalCyclePage,
  HrHistoryPage,
  UpdateEmployeeDepartmentPage,
} from '../pages/hr';
import {
  AppraisalCyclesPage,
  AppraisalCycleDetailPage,
  SelfReviewPage,
  MyReviewsPage,
  GoalsPage,
  MidCycleCheckinPage,
  EmployeeHistoryPage,
} from '../pages/employee';
import {
  ViceChancellorTeamPage,
  ViceChancellorReviewsPage,
  ViceChancellorReviewFormPage,
  EmployeeProfilePage,
  ApprovalPage,
  FeedbackPage,
  MonitoringPage,
  EmployeeMonitoringDetailPage,
  ReviewerHistoryPage as ViceChancellorReviewerHistoryPage,
} from '../pages/vicechancellor';
import { DepartmentObjectivesPage, HodDashboardPage, DepartmentTeamPage, ObjectiveDetailPage, ReviewEmployeeGoalsPage, SubmitManagerReviewsPage, DepartmentAnalyticsPage, ReviewDeanFeedbackListPage, HodAppealsPage, ReviewerHistoryPage, TransferEmployeePage } from '../pages/hod';
import { DeanDashboardPage, ReviewAppraisalsPage, HandleAppealPage, ApproveRecommendationsPage, ConsistencyReportsPage, ReviewCollaborationPage, ReviewerHistoryPage as DeanReviewerHistoryPage } from '../pages/dean';

/**
 * AppRoutes Component
 * Main routing configuration for the application
 * Handles public routes, protected routes, and role-based routes
 */
export const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path={routeConfig.auth.login} element={<LoginPage />} />
        <Route path={routeConfig.auth.forgotPassword} element={<ForgotPasswordPage />} />
        <Route path={routeConfig.auth.resetPassword} element={<ResetPasswordPage />} />

        {/* Home/Dashboard Route */}
        <Route
          path={routeConfig.public.home}
          element={
            <PrivateRoute>
              <HomePage />
            </PrivateRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path={routeConfig.admin.dashboard}
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.admin.users}
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <CreateUserPage />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/users/:userId/edit"
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <EditUserPage />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/audit-logs"
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <AuditLogsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.admin.departments}
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <DepartmentPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.admin.faculties}
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <FacultyManagementPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.admin.pendingApprovals}
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <PendingApprovalsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.admin.approvedUsers}
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <ApprovedUsersPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.admin.analytics}
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <AdminAnalyticsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.admin.settings}
          element={
            <RoleRoute allowedRoles={['ADMIN']}>
              <AdminSettingsPage />
            </RoleRoute>
          }
        />

        {/* Dean Routes */}
        <Route
          path={routeConfig.dean.dashboard}
          element={
            <RoleRoute allowedRoles={['DEAN']}>
              <DeanDashboardPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.dean.reviewAppraisals}
          element={
            <RoleRoute allowedRoles={['DEAN']}>
              <ReviewAppraisalsPage />
            </RoleRoute>
          }
        />

        <Route
          path="/dean/review-collaboration/:managerReviewId"
          element={
            <RoleRoute allowedRoles={['DEAN', 'HOD']}>
              <ReviewCollaborationPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.dean.handleAppeals}
          element={
            <RoleRoute allowedRoles={['DEAN']}>
              <HandleAppealPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.dean.approveRecommendations}
          element={
            <RoleRoute allowedRoles={['DEAN']}>
              <ApproveRecommendationsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.dean.consistencyReports}
          element={
            <RoleRoute allowedRoles={['DEAN']}>
              <ConsistencyReportsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.dean.history}
          element={
            <RoleRoute allowedRoles={['DEAN']}>
              <DeanReviewerHistoryPage />
            </RoleRoute>
          }
        />

        {/* HR Routes */}
        <Route
          path={routeConfig.hr.dashboard}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <HrDashboard />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.employees}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <EmployeeDirectoryPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.employeesDetail}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <EmployeeDetailPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.employeesNew}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <CreateEmployeePage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.documentsUpload}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <DocumentsUploadPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.appraisals}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <PerformanceReviewsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.reports}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <HrReportsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.cycles}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <AppraisalCyclePage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.history}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <HrHistoryPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hr.employeesUpdateDepartment}
          element={
            <RoleRoute allowedRoles={['HR']}>
              <UpdateEmployeeDepartmentPage />
            </RoleRoute>
          }
        />

        {/* HOD Routes */}
        <Route
          path={routeConfig.hod.dashboard}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <HodDashboardPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.team}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <DepartmentTeamPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.transferEmployee}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <TransferEmployeePage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.objectives}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <DepartmentObjectivesPage />
            </RoleRoute>
          }
        />

        <Route
          path="/hod/objectives/:id"
          element={
            <RoleRoute allowedRoles={['HOD', 'ADMIN']}>
              <ObjectiveDetailPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.goalsReview}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <ReviewEmployeeGoalsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.reviewsSubmit}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <SubmitManagerReviewsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.analytics}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <DepartmentAnalyticsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.reviewDeanFeedback}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <ReviewDeanFeedbackListPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.appeals}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <HodAppealsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.hod.history}
          element={
            <RoleRoute allowedRoles={['HOD']}>
              <ReviewerHistoryPage />
            </RoleRoute>
          }
        />

        {/* Vice Chancellor Routes */}
        <Route
          path={routeConfig.manager.dashboard}
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <ViceChancellorDashboard />
            </RoleRoute>
          }
        />
        <Route
          path={routeConfig.manager.team}
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <ViceChancellorTeamPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.manager.reviews}
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <ViceChancellorReviewsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.manager.reviewForm}
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <ViceChancellorReviewFormPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.manager.employeeProfile}
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <EmployeeProfilePage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.manager.feedback}
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <FeedbackPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.manager.approvals}
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <ApprovalPage />
            </RoleRoute>
          }
        />

        <Route
          path="/vicechancellor/monitoring"
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <MonitoringPage />
            </RoleRoute>
          }
        />

        <Route
          path="/vicechancellor/employee-detail/:employeeId"
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <EmployeeMonitoringDetailPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.manager.history}
          element={
            <RoleRoute allowedRoles={['VICE_CHANCELLOR']}>
              <ViceChancellorReviewerHistoryPage />
            </RoleRoute>
          }
        />

        {/* Employee Routes */}
        <Route
          path={routeConfig.employee.dashboard}
          element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <EmployeeDashboard />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.employee.myAppraisals}
          element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <AppraisalCyclesPage />
            </RoleRoute>
          }
        />

        <Route
          path="/employee/self-review"
          element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <SelfReviewPage />
            </RoleRoute>
          }
        />

        <Route
          path="/employee/cycle/:cycleId"
          element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <AppraisalCycleDetailPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.employee.myReviews}
          element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <MyReviewsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.employee.goals}
          element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <GoalsPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.employee.midCycleCheckin}
          element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <MidCycleCheckinPage />
            </RoleRoute>
          }
        />

        <Route
          path={routeConfig.employee.history}
          element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <EmployeeHistoryPage />
            </RoleRoute>
          }
        />

        {/* Common Routes */}
        <Route
          path={routeConfig.common.profile}
          element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          }
        />

        <Route
          path={routeConfig.common.notifications}
          element={
            <PrivateRoute>
              <NotificationsPage />
            </PrivateRoute>
          }
        />

        <Route
          path={routeConfig.common.settings}
          element={
            <PrivateRoute>
              <SettingsPage />
            </PrivateRoute>
          }
        />

        {/* Catch-all: redirect to home */}
        <Route path="*" element={<Navigate to={routeConfig.public.home} replace />} />
      </Routes>
    </Router>
  );
};
