/**
 * HrDashboard.tsx
 * Main dashboard for HR users - displays live overview, pending approvals, cycle status, and quick actions
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useHR } from '../../hooks/useHR';
import { useNotification } from '../../hooks/useNotification';
import { useNavigate } from 'react-router-dom';
import { routeConfig } from '../../routes/routeConfig';
import { useAllCycles } from '../../api/hooks/useCyclesApi';
import type { AppraisalCycle, AppraisalCyclesListResponse } from '../../types/appraisal-cycle.types';
import styles from './hr.module.css';

interface StatCard {
  label: string;
  value: number;
  icon: string;
  color: string;
}

interface PendingApproval {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  employeeCode: string;
  department: string;
  createdAt: string;
  status: string;
}

export const HrDashboard = () => {
  const navigate = useNavigate();
  const { getMyEmployees } = useHR();
  const { addNotification } = useNotification();
  const { data: cyclesData } = useAllCycles() as { data?: AppraisalCyclesListResponse };

  const [stats, setStats] = useState<StatCard[]>([
    { label: 'Total Employees Created', value: 0, icon: '👥', color: '#3b82f6' },
    { label: 'Pending Admin Approval', value: 0, icon: '⏳', color: '#f59e0b' },
    { label: 'Approved Employees', value: 0, icon: '✅', color: '#10b981' },
    { label: 'Active Cycles', value: 0, icon: '📅', color: '#8b5cf6' },
  ]);

  const [cycleStats, setCycleStats] = useState({
    draft: 0,
    active: 0,
    closed: 0,
  });

  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setIsLoading(true);
        
        // Load employees data
        const myEmployees = await getMyEmployees();
        const totalCreated = myEmployees.length;
        const approved = myEmployees.filter((e) => e.approvalStatus === 'approved').length;
        const pending = myEmployees.filter((e) => e.approvalStatus === 'pending').length;

        // Load cycle data
        const cycles: AppraisalCycle[] = cyclesData?.items || [];
        const activeCycles = cycles.filter((c: AppraisalCycle) => c.status === 'active').length;
        const draftCycles = cycles.filter((c: AppraisalCycle) => c.status === 'draft').length;
        const closedCycles = cycles.filter((c: AppraisalCycle) => c.status === 'closed').length;

        setCycleStats({
          draft: draftCycles,
          active: activeCycles,
          closed: closedCycles,
        });

        setStats([
          { label: 'Total Employees Created', value: totalCreated, icon: '👥', color: '#3b82f6' },
          { label: 'Pending Admin Approval', value: pending, icon: '⏳', color: '#f59e0b' },
          { label: 'Approved Employees', value: approved, icon: '✅', color: '#10b981' },
          { label: 'Active Cycles', value: activeCycles, icon: '📅', color: '#8b5cf6' },
        ]);

        // Set pending approvals (first 5)
        setPendingApprovals(
          myEmployees
            .filter((e) => e.approvalStatus === 'pending')
            .slice(0, 5)
            .map((e) => ({
              id: e.id,
              firstName: e.firstName,
              lastName: e.lastName,
              email: e.email,
              employeeCode: e.employeeCode,
              department: e.department?.name || 'N/A',
              createdAt: new Date(e.createdAt).toLocaleDateString(),
              status: 'pending',
            })),
        );
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        addNotification('Failed to load dashboard data', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [getMyEmployees, cyclesData, addNotification]);

  const handleCreateEmployee = () => {
    navigate(routeConfig.hr.employees);
  };

  const handleViewDetails = (employeeId: string) => {
    navigate(`${routeConfig.hr.employees}/${employeeId}`);
  };

  const handleViewCycles = () => {
    navigate(routeConfig.hr.cycles);
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>HR Dashboard</h1>
            <p>Monitor employees, manage appraisal cycles, and track organizational performance</p>
          </div>
          <button className={styles.primaryButton} onClick={handleCreateEmployee}>
            + Create New Employee
          </button>
        </div>

        {/* Main Stats Cards */}
        <div className={styles.statsGrid}>
          {stats.map((stat, index) => (
            <Card key={index} className={styles.statCard}>
              <CardBody className={styles.statCardBody}>
                <div className={styles.statIcon} style={{ color: stat.color }}>
                  {stat.icon}
                </div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>{stat.label}</p>
                  <h3 className={styles.statValue}>{stat.value}</h3>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        {/* Cycle Status Overview */}
        <div className={styles.statsGrid}>
          <Card className={styles.statCard}>
            <CardBody className={styles.statCardBody}>
              <div className={styles.statIcon} style={{ color: '#f59e0b' }}>
                📝
              </div>
              <div className={styles.statContent}>
                <p className={styles.statLabel}>Draft Cycles</p>
                <h3 className={styles.statValue}>{cycleStats.draft}</h3>
              </div>
            </CardBody>
          </Card>
          <Card className={styles.statCard}>
            <CardBody className={styles.statCardBody}>
              <div className={styles.statIcon} style={{ color: '#10b981' }}>
                ✓
              </div>
              <div className={styles.statContent}>
                <p className={styles.statLabel}>Closed Cycles</p>
                <h3 className={styles.statValue}>{cycleStats.closed}</h3>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Quick Actions</h2>
          </CardHeader>
          <CardBody className={styles.quickActionsBody}>
            <button
              className={`${styles.actionButton} ${styles.actionButtonPrimary}`}
              onClick={() => navigate(routeConfig.hr.employees)}
            >
              📋 Employee Directory
            </button>
            <button
              className={`${styles.actionButton} ${styles.actionButtonSecondary}`}
              onClick={handleViewCycles}
            >
              📅 Manage Cycles
            </button>
            <button
              className={`${styles.actionButton} ${styles.actionButtonSecondary}`}
              onClick={() => navigate(routeConfig.hr.appraisals)}
            >
              📊 Monitor Reviews
            </button>
            <button
              className={`${styles.actionButton} ${styles.actionButtonSecondary}`}
              onClick={() => navigate(routeConfig.hr.reports)}
            >
              📈 View Reports
            </button>
          </CardBody>
        </Card>

        {/* Pending Approvals Section */}
        <Card>
          <CardHeader>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Pending Admin Approvals</h2>
              <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
                {pendingApprovals.length} of {stats[0].value} employees pending approval
              </p>
            </div>
          </CardHeader>
          <CardBody>
            {isLoading ? (
              <div className={styles.loadingState}>
                <p>⏳ Loading approval data...</p>
              </div>
            ) : pendingApprovals.length > 0 ? (
              <>
                <div className={styles.pendingApprovalsTable}>
                  <table>
                    <thead>
                      <tr>
                        <th>Employee Code</th>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Submitted Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingApprovals.map((approval) => (
                        <tr key={approval.id}>
                          <td>
                            <span className={styles.badge}>{approval.employeeCode}</span>
                          </td>
                          <td>
                            <strong>
                              {approval.firstName} {approval.lastName}
                            </strong>
                          </td>
                          <td>{approval.email}</td>
                          <td>{approval.department}</td>
                          <td>{approval.createdAt}</td>
                          <td>
                            <button
                              className={styles.viewButton}
                              onClick={() => handleViewDetails(approval.id)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {pendingApprovals.length < stats[1].value && (
                  <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: '1rem', textAlign: 'center' }}>
                    Showing first 5 of {stats[1].value} pending approvals
                  </p>
                )}
              </>
            ) : (
              <div className={styles.emptyState}>
                <p>✨ All employees approved! Great work.</p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Cycle Management Quick Stats */}
        {cycleStats.active > 0 && (
          <Card>
            <CardHeader>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Active Appraisal Cycles</h2>
              <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
                {cycleStats.active} cycle(s) currently running
              </p>
            </CardHeader>
            <CardBody>
              <div style={{ 
                padding: '1.5rem', 
                backgroundColor: '#f0fdf4', 
                borderRadius: '0.5rem',
                border: '1px solid #86efac'
              }}>
                <p style={{ color: '#166534', fontWeight: '500', margin: 0 }}>
                  ✓ Active cycles will send notifications to Deans, HODs, and Employees
                </p>
                <button
                  className={styles.primaryButton}
                  onClick={handleViewCycles}
                  style={{ marginTop: '1rem' }}
                >
                  View Active Cycles
                </button>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
};
