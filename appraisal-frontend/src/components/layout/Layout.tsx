/**
 * Layout.tsx
 * Main application layout component with Sidebar, Navbar, and Footer
 * Handles role-based navigation and user profile display
 */

import React, { useState, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { routeConfig } from '../../routes/routeConfig';
import { NotificationPanel } from './NotificationPanel';
import { Toast } from '../ui/Toast';
import styles from './layout.module.css';

interface LayoutProps {
  children: React.ReactNode;
  pageTitle?: string;
  pageDescription?: string;
}

/**
 * Get role-specific navigation items
 */
const getNavItems = (role: string | undefined) => {
  if (!role) return [];

  // Normalize role name - remove hyphens and convert to uppercase
  const roleUpper = (role || '').toUpperCase().replace(/-/g, '_');

  switch (roleUpper) {
    case 'ADMIN':
      return [
        { path: routeConfig.admin.dashboard, label: 'Dashboard', icon: '📊' },
        { path: routeConfig.admin.pendingApprovals, label: 'Pending Approvals', icon: '⏳' },
        { path: routeConfig.admin.users, label: 'Users', icon: '👥' },
        { path: routeConfig.admin.departments, label: 'Departments', icon: '🏢' },
        { path: routeConfig.admin.faculties, label: 'Faculties', icon: '🎓' },
        { path: routeConfig.admin.approvedUsers, label: 'Approved Users', icon: '✓' },
        { path: '/admin/audit-logs', label: 'Audit Logs', icon: '📋' },
        { path: routeConfig.admin.settings, label: 'Settings', icon: '⚙️' },
      ];
    case 'HR':
      return [
        { path: routeConfig.hr.dashboard, label: 'Dashboard', icon: '📊' },
        { path: routeConfig.hr.employees, label: 'Employees', icon: '👨‍💼' },
        { path: routeConfig.hr.cycles, label: 'Cycles', icon: '📅' },
        { path: routeConfig.hr.appraisals, label: 'Appraisals', icon: '📝' },
        { path: routeConfig.hr.reports, label: 'Reports', icon: '📈' },
        { path: routeConfig.hr.history, label: 'History', icon: '📜' },
      ];
    case 'DEAN':
      return [
        { path: routeConfig.dean.dashboard, label: 'Dashboard', icon: '📊' },
        { path: routeConfig.dean.reviewAppraisals, label: 'Review Appraisals', icon: '📋' },
        { path: routeConfig.dean.handleAppeals, label: 'Handle Appeals', icon: '🔔' },
        { path: routeConfig.dean.approveRecommendations, label: 'Approve Actions', icon: '✓' },
        { path: routeConfig.dean.consistencyReports, label: 'Reports', icon: '📈' },
        { path: routeConfig.dean.history, label: 'History', icon: '📜' },
      ];
    case 'HOD':
      return [
        { path: routeConfig.hod.dashboard, label: 'Dashboard', icon: '📊' },
        { path: routeConfig.hod.team, label: 'My Team', icon: '👥' },
        { path: routeConfig.hod.goalsReview, label: 'Review Goals', icon: '📋' },
        { path: routeConfig.hod.reviewsSubmit, label: 'Submit Reviews', icon: '⭐' },
        { path: routeConfig.hod.objectives, label: 'Objectives', icon: '🎯' },
        { path: routeConfig.hod.analytics, label: 'Analytics', icon: '📈' },
        { path: routeConfig.hod.history, label: 'History', icon: '📜' },
      ];
    case 'MANAGER':
      return [
        { path: routeConfig.manager.dashboard, label: 'Dashboard', icon: '📊' },
        { path: routeConfig.manager.team, label: 'My Team', icon: '👫' },
        { path: routeConfig.manager.reviews, label: 'Reviews', icon: '⭐' },
        { path: routeConfig.manager.feedback, label: 'Feedback', icon: '💬' },
      ];
    case 'VICE_CHANCELLOR':
      return [
        { path: routeConfig.manager.dashboard, label: 'Dashboard', icon: '📊' },
        { path: '/vicechancellor/monitoring', label: 'System Monitoring', icon: '👁️' },
        { path: routeConfig.manager.team, label: 'Departments', icon: '🏢' },
        { path: routeConfig.manager.reviews, label: 'Reviews', icon: '⭐' },
        { path: routeConfig.manager.feedback, label: 'Feedback', icon: '💬' },
        { path: routeConfig.manager.history, label: 'History', icon: '📜' },
      ];
    case 'EMPLOYEE':
      return [
        { path: routeConfig.employee.dashboard, label: 'Dashboard', icon: '📊' },
        { path: routeConfig.employee.myAppraisals, label: 'My Appraisals', icon: '📋' },
        { path: routeConfig.employee.myReviews, label: 'My Reviews', icon: '⭐' },
        { path: routeConfig.employee.goals, label: 'Goals', icon: '🎯' },
        { path: routeConfig.employee.history, label: 'History', icon: '📜' },
      ];
    default:
      return [];
  }
};

/**
 * Get role badge color
 */
const getRoleBadgeColor = (role: string | undefined): string => {
  if (!role) return 'var(--color-primary)';

  // Normalize role name - remove hyphens and convert to uppercase
  const roleUpper = (role || '').toUpperCase().replace(/-/g, '_');

  switch (roleUpper) {
    case 'ADMIN':
      return '#EF4444'; // Red
    case 'DEAN':
      return '#8B5CF6'; // Purple
    case 'HR':
      return '#3B82F6'; // Blue
    case 'HOD':
      return '#F59E0B'; // Amber
    case 'MANAGER':
      return '#06B6D4'; // Cyan
    case 'VICE_CHANCELLOR':
      return '#EC4899'; // Pink
    case 'EMPLOYEE':
      return '#10B981'; // Green
    default:
      return 'var(--color-primary)';
  }
};

/**
 * Get user initials for avatar
 */
const getUserInitials = (firstName?: string, lastName?: string): string => {
  const first = firstName?.charAt(0)?.toUpperCase() || '';
  const last = lastName?.charAt(0)?.toUpperCase() || '';
  return (first + last) || 'U';
};

export const Layout: React.FC<LayoutProps> = ({ children, pageTitle, pageDescription }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const navItems = getNavItems(user?.role?.name);
  const isNavItemActive = (path: string) => location.pathname === path || location.pathname.startsWith(path);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  const handleNavigate = (path: string) => {
    navigate(path);
    setProfileMenuOpen(false);
  };

  const toggleProfileMenu = () => {
    setProfileMenuOpen(!profileMenuOpen);
  };

  // Close profile menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(`.${styles.profileMenu}`)) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className={styles.layoutContainer}>
      <Toast />
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.sidebarLogo}>Appraisal</div>
        </div>

        <nav className={styles.sidebarNav}>
          {navItems && navItems.length > 0 ? (
            navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`${styles.navItem} ${isNavItemActive(item.path) ? styles.active : ''}`}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))
          ) : (
            <div style={{ padding: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
              {user?.role?.name ? `Role: ${user.role.name}` : 'No role assigned'}
            </div>
          )}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <div
              className={styles.userAvatar}
              style={{ backgroundColor: getRoleBadgeColor(user?.role?.name) }}
            >
              {getUserInitials(user?.firstName, user?.lastName)}
            </div>
            <div className={styles.userDetails}>
              <div className={styles.userName}>
                {user?.firstName} {user?.lastName}
              </div>
              <div className={styles.userRole}>{user?.role?.name}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Navbar */}
        <header className={styles.navbar}>
          <div className={styles.navbarLeft}>
            <div className={styles.breadcrumb}>
              {/* You can add breadcrumb here if needed */}
              <span style={{ color: 'var(--color-text-secondary)' }}>
                Welcome, {user?.firstName}
              </span>
            </div>
          </div>

          <div className={styles.navbarRight}>
            <div className={styles.searchBox}>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search..."
              />
              <span className={styles.searchIcon}>🔍</span>
            </div>

            <div className={styles.navbarActions}>
              <NotificationPanel />

              <div className={`${styles.profileMenu} ${profileMenuOpen ? styles.active : ''}`}>
                <button
                  className={styles.profileButton}
                  onClick={toggleProfileMenu}
                  title="Profile Menu"
                >
                  <div
                    className={styles.userAvatar}
                    style={{
                      backgroundColor: getRoleBadgeColor(user?.role?.name),
                      width: '32px',
                      height: '32px',
                      fontSize: '12px',
                    }}
                  >
                    {getUserInitials(user?.firstName, user?.lastName)}
                  </div>
                  <span style={{ fontSize: 'var(--font-size-sm)' }}>⬇️</span>
                </button>

                <div className={`${styles.dropdown} ${profileMenuOpen ? styles.active : ''}`}>
                  <button
                    className={styles.dropdownItem}
                    onClick={() => handleNavigate(routeConfig.common.profile)}
                  >
                    <span>👤</span>
                    <span>My Profile</span>
                  </button>
                  <button
                    className={styles.dropdownItem}
                    onClick={() => handleNavigate(routeConfig.common.settings)}
                  >
                    <span>⚙️</span>
                    <span>Settings</span>
                  </button>
                  <button
                    className={`${styles.dropdownItem} ${styles.danger}`}
                    onClick={handleLogout}
                  >
                    <span>🚪</span>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className={styles.content}>
          {(pageTitle || pageDescription) && (
            <div className={styles.pageHeader}>
              {pageTitle && <h1 className={styles.pageTitle}>{pageTitle}</h1>}
              {pageDescription && <p className={styles.pageDescription}>{pageDescription}</p>}
            </div>
          )}
          {children}
        </main>

        {/* Footer */}
        <footer className={styles.footer}>
          <p>
            &copy; 2025 Appraisal System. All rights reserved. | Built with React & NestJS
          </p>
        </footer>
      </div>
    </div>
  );
};
