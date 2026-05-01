/**
 * Dean Dashboard Page
 * Main dashboard for DEAN role showing university-wide appraisal overview
 */

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { useDeanDashboardStats } from '../../hooks/useDean';
import { routeConfig } from '../../routes/routeConfig';
import styles from './dean.module.css';

export const DeanDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: statsData, isLoading: statsLoading } = useDeanDashboardStats();

  const metrics = useMemo(() => {
    return {
      totalEmployees: statsData?.totalEmployees || 0,
      selfReviewsSubmitted: statsData?.selfReviewsSubmitted || 0,
      managerReviewsSubmitted: statsData?.managerReviewsSubmitted || 0,
      deanReviewsPending: statsData?.deanReviewsPending || 0,
      pendingAppeals: statsData?.pendingAppeals || 0,
      pendingApprovals: statsData?.pendingApprovals || 0,
    };
  }, [statsData]);

  // Calculate percentages
  const selfReviewPercentage = metrics.totalEmployees > 0 
    ? Math.round((metrics.selfReviewsSubmitted / metrics.totalEmployees) * 100) 
    : 0;
  
  const managerReviewPercentage = metrics.totalEmployees > 0
    ? Math.round((metrics.managerReviewsSubmitted / metrics.totalEmployees) * 100)
    : 0;

  if (statsLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Dean Dashboard</h1>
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
          <h1>Dean Dashboard</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            University-wide Appraisal Administration & Quality Assurance
          </p>
        </div>

        {/* Welcome Card */}
        <div className={styles.welcomeCard}>
          <Card>
            <CardBody>
              <h2 style={{ color: '#1f2937', marginBottom: '1rem' }}>
                Welcome, {user?.firstName} {user?.lastName}
              </h2>
              <p style={{ color: '#374151' }}>
                You have oversight of all appraisals across the university. Review consistency, handle appeals, and approve final recommendations.
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Key Metrics */}
        <div className={styles.metricsGrid}>
          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{metrics.totalEmployees}</div>
              <div className={styles.metricLabel}>Total Employees</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div>
                  <div className={styles.metricValue}>{metrics.selfReviewsSubmitted}</div>
                  <div className={styles.metricLabel}>Self-Reviews</div>
                </div>
                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                  {selfReviewPercentage}%
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div>
                  <div className={styles.metricValue}>{metrics.managerReviewsSubmitted}</div>
                  <div className={styles.metricLabel}>Manager Reviews</div>
                </div>
                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                  {managerReviewPercentage}%
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue} style={{ color: '#dc2626' }}>
                {metrics.deanReviewsPending}
              </div>
              <div className={styles.metricLabel}>Dean Reviews Pending</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue} style={{ color: '#ea580c' }}>
                {metrics.pendingAppeals}
              </div>
              <div className={styles.metricLabel}>Pending Appeals</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue} style={{ color: '#f59e0b' }}>
                {metrics.pendingApprovals}
              </div>
              <div className={styles.metricLabel}>Pending Approvals</div>
            </CardBody>
          </Card>
        </div>

        {/* Quick Action Cards */}
        <div className={styles.quickActionsGrid}>
          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s' }}
            onClick={() => navigate(routeConfig.dean.reviewAppraisals)}
          >
            <CardBody className={styles.actionCard}>
              <h3 style={{ marginBottom: '0.5rem' }}>Review Appraisals</h3>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                Review all manager evaluations for consistency and quality
              </p>
              <div style={{ fontSize: '0.9rem', color: '#0ea5e9' }}>
                {metrics.deanReviewsPending} pending
              </div>
            </CardBody>
          </Card>

          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s' }}
            onClick={() => navigate(routeConfig.dean.handleAppeals)}
          >
            <CardBody className={styles.actionCard}>
              <h3 style={{ marginBottom: '0.5rem' }}>Handle Appeals</h3>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                Review and decide on employee appeals and disputes
              </p>
              <div style={{ fontSize: '0.9rem', color: '#ea580c' }}>
                {metrics.pendingAppeals} pending
              </div>
            </CardBody>
          </Card>

          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s' }}
            onClick={() => navigate(routeConfig.dean.approveRecommendations)}
          >
            <CardBody className={styles.actionCard}>
              <h3 style={{ marginBottom: '0.5rem' }}>Approve Recommendations</h3>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                Authorize promotions, PIPs, and dismissals
              </p>
              <div style={{ fontSize: '0.9rem', color: '#f59e0b' }}>
                {metrics.pendingApprovals} pending
              </div>
            </CardBody>
          </Card>

          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s' }}
            onClick={() => navigate(routeConfig.dean.consistencyReports)}
          >
            <CardBody className={styles.actionCard}>
              <h3 style={{ marginBottom: '0.5rem' }}>Consistency Reports</h3>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                View department analysis and identify anomalies
              </p>
              <div style={{ fontSize: '0.9rem', color: '#8b5cf6' }}>
                View reports
              </div>
            </CardBody>
          </Card>

          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s' }}
            onClick={() => navigate(routeConfig.dean.finalReports)}
          >
            <CardBody className={styles.actionCard}>
              <h3 style={{ marginBottom: '0.5rem' }}>Final Reports</h3>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                Generate official appraisal records and export data
              </p>
              <div style={{ fontSize: '0.9rem', color: '#10b981' }}>
                Download reports
              </div>
            </CardBody>
          </Card>

          <Card
            style={{ cursor: 'pointer', transition: 'all 0.3s' }}
            onClick={() => navigate(routeConfig.dean.reviewAppraisals)}
          >
            <CardBody className={styles.actionCard}>
              <h3 style={{ marginBottom: '0.5rem' }}>Review Collaborations</h3>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                View ongoing discussions with HODs and provide feedback
              </p>
              <div style={{ fontSize: '0.9rem', color: '#8b5cf6' }}>
                View discussions
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Progress Overview */}
        <Card>
          <CardHeader>
            <h3>Appraisal Completion Progress</h3>
          </CardHeader>
          <CardBody>
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Self-Reviews Submitted</span>
                <span style={{ fontWeight: 'bold' }}>{selfReviewPercentage}%</span>
              </div>
              <div style={{
                width: '100%',
                height: '8px',
                backgroundColor: '#e5e7eb',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${selfReviewPercentage}%`,
                  height: '100%',
                  backgroundColor: '#3b82f6',
                  transition: 'width 0.3s'
                }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Manager Reviews Submitted</span>
                <span style={{ fontWeight: 'bold' }}>{managerReviewPercentage}%</span>
              </div>
              <div style={{
                width: '100%',
                height: '8px',
                backgroundColor: '#e5e7eb',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${managerReviewPercentage}%`,
                  height: '100%',
                  backgroundColor: '#10b981',
                  transition: 'width 0.3s'
                }} />
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Information Section */}
        <Card>
          <CardHeader>
            <h3>Dean Responsibilities</h3>
          </CardHeader>
          <CardBody>
            <ul style={{ lineHeight: '1.8' }}>
              <li><strong>Quality Assurance:</strong> Validate consistency of HOD evaluations across departments</li>
              <li><strong>Appeal Management:</strong> Review and decide on employee appeals</li>
              <li><strong>Approvals:</strong> Authorize promotions, performance improvement plans, and dismissals</li>
              <li><strong>System Integrity:</strong> Monitor for inconsistencies and flag anomalies</li>
              <li><strong>Documentation:</strong> Generate official appraisal records for archival</li>
            </ul>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};

export default DeanDashboardPage;
