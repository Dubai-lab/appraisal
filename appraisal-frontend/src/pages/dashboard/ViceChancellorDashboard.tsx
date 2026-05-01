/**
 * ViceChancellorDashboard.tsx
 * Vice Chancellor role dashboard with system-wide monitoring and analytics
 */

import React from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNavigate } from 'react-router-dom';
import { routeConfig } from '../../routes/routeConfig';
import { useMonitoringDashboard } from '../../api/hooks/useMonitoringApi';
import styles from '../dashboard/dashboard.module.css';

// TypeScript interfaces for monitoring data
interface DepartmentStats {
  departmentId: string;
  departmentName: string;
  totalEmployees: number;
  selfReviewsCompleted: number;
  selfReviewsCompletionRate: number;
  managerReviewsCompleted: number;
  managerReviewsCompletionRate: number;
}

interface RecentActivity {
  type: 'CYCLE_CREATED' | 'SELF_REVIEW_SUBMITTED' | 'MANAGER_REVIEW_SUBMITTED';
  user: string;
  timestamp: string;
  description: string;
}


export const ViceChancellorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data: monitoringData, isLoading, error } = useMonitoringDashboard();

  // Show loading state while data is being fetched
  if (isLoading) {
    return (
      <Layout pageTitle="Vice Chancellor Dashboard" pageDescription="Real-time system monitoring">
        <div className={styles.dashboardContainer} style={{ textAlign: 'center', padding: '2rem' }}>
          <p>Loading monitoring data...</p>
        </div>
      </Layout>
    );
  }

  const stats = [
    { 
      title: 'Total Employees', 
      value: monitoringData?.summary?.totalEmployees || 0, 
      icon: '👥', 
      trend: 'Active' 
    },
    { 
      title: 'Self-Reviews Submitted', 
      value: `${monitoringData?.summary?.selfReviewsSubmitted || 0}`, 
      icon: '📝', 
      trend: `${Math.round(monitoringData?.summary?.selfReviewsCompletionRate || 0)}%` 
    },
    { 
      title: 'Manager Reviews', 
      value: `${monitoringData?.summary?.managerReviewsCompleted || 0}`, 
      icon: '✅', 
      trend: `${Math.round(monitoringData?.summary?.managerReviewsCompletionRate || 0)}%` 
    },
    {
      title: 'Active Appraisal Cycles',
      value: monitoringData?.summary?.activeCycles || 0,
      icon: '📊',
      trend: 'Running'
    },
  ];

  return (
    <Layout pageTitle="Vice Chancellor Dashboard" pageDescription="Real-time system monitoring">
      <div className={styles.dashboardContainer}>
        {error && (
          <div style={{
            padding: '1rem',
            marginBottom: '1rem',
            backgroundColor: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: '0.5rem',
            color: '#991b1b'
          }}>
            <strong>⚠️ Note:</strong> Some monitoring data may be unavailable.
          </div>
        )}

        {/* Welcome Card */}
        <div style={{ marginBottom: '2rem', padding: '1.5rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
          <h2 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>System Overview</h2>
          <p style={{ margin: 0, color: '#6b7280' }}>Monitor all employees, track appraisal progress, and manage organizational activities</p>
        </div>

        {/* Quick Navigation Sidebar */}
        <div style={{ marginBottom: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s', backgroundColor: '#f0f9ff', borderLeft: '4px solid #3b82f6' }}
            onClick={() => navigate('/vicechancellor/monitoring')}
          >
            <CardBody>
              <div style={{ padding: '1rem' }}>
                <h3 style={{ marginBottom: '0.5rem', color: '#1f2937', fontSize: '1rem' }}>📊 System Monitoring</h3>
                <p style={{ color: '#6b7280', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                  View all employees and their appraisal progress
                </p>
                <div style={{ fontSize: '0.875rem', color: '#0ea5e9', fontWeight: '500' }}>
                  View details →
                </div>
              </div>
            </CardBody>
          </Card>

          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s', backgroundColor: '#fef3f2', borderLeft: '4px solid #ec4899' }}
            onClick={() => navigate(routeConfig.manager.approvals)}
          >
            <CardBody>
              <div style={{ padding: '1rem' }}>
                <h3 style={{ marginBottom: '0.5rem', color: '#1f2937', fontSize: '1rem' }}>✓ Approvals</h3>
                <p style={{ color: '#6b7280', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                  Approve pending recommendations and actions
                </p>
                <div style={{ fontSize: '0.875rem', color: '#ec4899', fontWeight: '500' }}>
                  View details →
                </div>
              </div>
            </CardBody>
          </Card>

          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s', backgroundColor: '#f0fdf4', borderLeft: '4px solid #10b981' }}
            onClick={() => navigate(routeConfig.manager.reviews)}
          >
            <CardBody>
              <div style={{ padding: '1rem' }}>
                <h3 style={{ marginBottom: '0.5rem', color: '#1f2937', fontSize: '1rem' }}>⭐ Reviews</h3>
                <p style={{ color: '#6b7280', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                  Track review submissions and completions
                </p>
                <div style={{ fontSize: '0.875rem', color: '#10b981', fontWeight: '500' }}>
                  View details →
                </div>
              </div>
            </CardBody>
          </Card>

          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s', backgroundColor: '#fef9e7', borderLeft: '4px solid #f59e0b' }}
            onClick={() => navigate(routeConfig.manager.feedback)}
          >
            <CardBody>
              <div style={{ padding: '1rem' }}>
                <h3 style={{ marginBottom: '0.5rem', color: '#1f2937', fontSize: '1rem' }}>💬 Feedback</h3>
                <p style={{ color: '#6b7280', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                  Manage system feedback and recommendations
                </p>
                <div style={{ fontSize: '0.875rem', color: '#f59e0b', fontWeight: '500' }}>
                  View details →
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
        
        {/* Key Metrics */}
        <div className={styles.statsGrid}>
          {stats.map((stat) => (
            <Card key={stat.title} variant="elevated" className={styles.statCard}>
              <div className={styles.statCardContent}>
                <div className={styles.statIcon}>{stat.icon}</div>
                <div className={styles.statInfo}>
                  <div className={styles.statLabel}>{stat.title}</div>
                  <div className={styles.statValue}>{stat.value}</div>
                  <div className={styles.statTrend}>{stat.trend}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Navigation */}
        <div className={styles.actionsRow}>
          <h2 className={styles.sectionTitle}>Monitoring & Actions</h2>
          <div className={styles.actionButtons}>
            <button
              className={styles.actionButton}
              onClick={() => navigate('/vicechancellor/monitoring')}
            >
              📊 Full Monitoring
            </button>
            <button
              className={styles.actionButton}
              onClick={() => navigate('/vicechancellor/employees')}
            >
              👥 All Employees
            </button>
            <button
              className={styles.actionButton}
              onClick={() => navigate(routeConfig.manager.approvals)}
            >
              ✓ Approvals
            </button>
            <button
              className={styles.actionButton}
              onClick={() => navigate(routeConfig.manager.feedback)}
            >
              💬 Feedback
            </button>
          </div>
        </div>

        {/* Department Statistics */}
        {monitoringData?.departmentStats && monitoringData.departmentStats.length > 0 && (
          <Card variant="elevated">
            <CardHeader>
              <h3 className={styles.cardTitle}>Department-wise Progress</h3>
            </CardHeader>
            <CardBody>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Department</th>
                      <th style={{ textAlign: 'center', padding: '0.75rem', fontWeight: '600' }}>Employees</th>
                      <th style={{ textAlign: 'center', padding: '0.75rem', fontWeight: '600' }}>Self-Reviews</th>
                      <th style={{ textAlign: 'center', padding: '0.75rem', fontWeight: '600' }}>Manager Reviews</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monitoringData.departmentStats.map((dept: DepartmentStats) => (
                      <tr key={dept.departmentId} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '0.75rem', fontWeight: '500' }}>{dept.departmentName}</td>
                        <td style={{ textAlign: 'center', padding: '0.75rem' }}>{dept.totalEmployees}</td>
                        <td style={{ textAlign: 'center', padding: '0.75rem' }}>
                          <span style={{
                            backgroundColor: '#dcfce7',
                            color: '#166534',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '0.375rem',
                            fontSize: '0.875rem'
                          }}>
                            {dept.selfReviewsCompleted}/{dept.totalEmployees} ({Math.round(dept.selfReviewsCompletionRate)}%)
                          </span>
                        </td>
                        <td style={{ textAlign: 'center', padding: '0.75rem' }}>
                          <span style={{
                            backgroundColor: '#dbeafe',
                            color: '#1e40af',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '0.375rem',
                            fontSize: '0.875rem'
                          }}>
                            {dept.managerReviewsCompleted}/{dept.selfReviewsCompleted} ({Math.round(dept.managerReviewsCompletionRate)}%)
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Recent Activity */}
        {monitoringData?.recentActivity && monitoringData.recentActivity.length > 0 && (
          <Card variant="elevated">
            <CardHeader>
              <h3 className={styles.cardTitle}>Recent System Activity</h3>
            </CardHeader>
            <CardBody>
              <div className={styles.activityList}>
                {monitoringData.recentActivity.slice(0, 8).map((activity: RecentActivity, idx: number) => (
                  <div key={idx} style={{
                    padding: '0.75rem',
                    borderLeft: activity.type === 'CYCLE_CREATED' ? '4px solid #10b981' : '4px solid #3b82f6',
                    backgroundColor: '#f9fafb',
                    marginBottom: '0.5rem',
                    borderRadius: '0.375rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1f2937' }}>
                          {activity.type === 'CYCLE_CREATED' ? '📊 Cycle Created' :
                           activity.type === 'SELF_REVIEW_SUBMITTED' ? (
                             activity.description.includes('started') ? '✏️ Self-Review Started' : '📝 Self-Review Submitted'
                           ) :
                           '✅ Manager Review Completed'}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                          {activity.description}
                        </div>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                        {new Date(activity.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
};
