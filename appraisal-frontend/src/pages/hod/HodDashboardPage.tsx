/**
 * HOD Dashboard Page
 * Main dashboard for HOD role showing department overview and key metrics
 */

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';
import {
  useHodTeamMembers,
  useActiveCycleForHod,
  usePendingEmployeeGoals,
  useApprovedGoals,
} from '../../hooks/useHod';
import styles from './hod.module.css';

export const HodDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch data
  const { data: teamMembersData, isLoading: teamLoading } = useHodTeamMembers();
  const { data: activeCycle, isLoading: cycleLoading } = useActiveCycleForHod();
  const { data: pendingGoals } = usePendingEmployeeGoals();
  const { data: approvedGoalsData } = useApprovedGoals();

  const approvedGoals = approvedGoalsData?.data || [];
  const employees = useMemo(() => {
    if (!Array.isArray(teamMembersData)) return [];
    return teamMembersData;
  }, [teamMembersData]);
  const pendingGoalsList = pendingGoals?.data || [];

  // Calculate metrics
  const metrics = useMemo(() => {
    return {
      totalEmployees: employees.length,
      goalsApproved: approvedGoals.length,
      goalsPending: pendingGoalsList.length,
      activeCycles: activeCycle ? 1 : 0,
    };
  }, [employees, approvedGoals, pendingGoalsList, activeCycle]);

  if (teamLoading || cycleLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>HOD Dashboard</h1>
          <Card>
            <CardBody>
              <p>Loading dashboard...</p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>HOD Dashboard</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Department Overview & Appraisal Management
          </p>
        </div>

        {/* Welcome Card */}
        <div className={styles.welcomeCard}>
          <Card>
            <CardBody>
              <h2 style={{ color: '#1f2937', marginBottom: '1rem' }}>Welcome back, {user?.firstName} {user?.lastName}</h2>
              {activeCycle ? (
                <>
                  <p style={{ color: '#374151', marginBottom: '0.5rem' }}>
                    Current Cycle: <strong>{activeCycle.name}</strong>
                  </p>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                    {activeCycle.description}
                  </p>
                </>
              ) : (
                <p style={{ color: '#6b7280' }}>No active appraisal cycle at the moment.</p>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Key Metrics */}
        <div className={styles.metricsGrid}>
          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{metrics.totalEmployees}</div>
              <div className={styles.metricLabel}>Department Employees</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{metrics.goalsPending}</div>
              <div className={styles.metricLabel}>Goals Pending Review</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{metrics.goalsApproved}</div>
              <div className={styles.metricLabel}>Goals Approved</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{metrics.activeCycles}</div>
              <div className={styles.metricLabel}>Active Cycle</div>
            </CardBody>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <h3>Quick Actions</h3>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <button
                className={styles.primaryBtn}
                onClick={() => navigate('/hod/goals/review')}
                style={{ width: '100%', padding: '1rem' }}
              >
                📋 Review Employee Goals
              </button>
              <button
                className={styles.primaryBtn}
                onClick={() => navigate('/hod/reviews/submit')}
                style={{ width: '100%', padding: '1rem' }}
              >
                ⭐ Submit Manager Reviews
              </button>
              <button
                className={styles.primaryBtn}
                onClick={() => navigate('/hod/analytics')}
                style={{ width: '100%', padding: '1rem' }}
              >
                📊 View Analytics
              </button>
              <button
                className={styles.primaryBtn}
                onClick={() => navigate('/hod/objectives/create')}
                style={{ width: '100%', padding: '1rem' }}
              >
                🎯 Create Objectives
              </button>
              <button
                className={styles.primaryBtn}
                onClick={() => navigate('/hod/reviews/dean-feedback')}
                style={{ width: '100%', padding: '1rem' }}
              >
                💬 Review Dean Feedback
              </button>
              <button
                className={styles.primaryBtn}
                onClick={() => navigate('/hod/appeals')}
                style={{ width: '100%', padding: '1rem' }}
              >
                ⚖️ Handle Appeals
              </button>
            </div>
          </CardBody>
        </Card>

        {/* Department Team Overview */}
        <Card>
          <CardHeader>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Department Team ({employees.length})</h3>
              <button
                onClick={() => navigate('/hod/team')}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#0d47a1',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                }}
              >
                View Full Team →
              </button>
            </div>
          </CardHeader>
          <CardBody>
            {employees && employees.length > 0 ? (
              <>
                {/* Latest Addition Highlight */}
                <div style={{
                  backgroundColor: '#f0fdf4',
                  border: '2px solid #16a34a',
                  borderRadius: '0.5rem',
                  padding: '1rem',
                }}>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.5rem 0' }}>
                    📌 Latest Addition
                  </p>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#1f2937' }}>
                    {employees[0].firstName} {employees[0].lastName}
                  </h4>
                  <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
                    {employees[0].email}
                  </p>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(employees[0] as any)?.designation && (
                    <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(employees[0] as any).designation}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p style={{ color: '#6b7280' }}>No team members found.</p>
            )}
          </CardBody>
        </Card>

        {/* Pending Goals Status */}
        {metrics.goalsPending > 0 && (
          <Card style={{ borderLeft: '4px solid #f59e0b' }}>
            <CardHeader>
              <h3 style={{ color: '#f59e0b' }}>⚠️ Action Required</h3>
            </CardHeader>
            <CardBody>
              <p>You have <strong>{metrics.goalsPending}</strong> employee goals awaiting your review.</p>
              <button
                className={styles.primaryBtn}
                onClick={() => navigate('/hod/goals/review')}
                style={{ marginTop: '1rem' }}
              >
                Review Goals Now
              </button>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default HodDashboardPage;
