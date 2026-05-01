/**
 * ManagerDashboardSimple.tsx
 * Simple manager dashboard with direct access to reviews
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { routeConfig } from '../../routes/routeConfig';
import styles from '../dashboard/dashboard.module.css';

export const ManagerDashboardSimple: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Layout pageTitle="Manager Dashboard" pageDescription="Manage your team and reviews">
      <div className={styles.dashboardContainer}>
        {/* Quick Start Guide */}
        <Card variant="elevated" style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Manager Functions</h2>
            <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
              Click below to access your manager functions
            </p>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              {/* My Team */}
              <div
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#eff6ff',
                  borderRadius: '0.5rem',
                  border: '2px solid #3b82f6',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => navigate(routeConfig.manager.team)}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor = '#dbeafe';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor = '#eff6ff';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
                  My Team
                </h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                  View employees you manage and their profile information
                </p>
              </div>

              {/* Pending Reviews */}
              <div
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#fef3c7',
                  borderRadius: '0.5rem',
                  border: '2px solid #f59e0b',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => navigate(routeConfig.manager.reviews)}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor = '#fde68a';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor = '#fef3c7';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
                  Pending Reviews
                </h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                  See self-assessments from employees waiting for your review
                </p>
              </div>

              {/* Submit Review */}
              <div
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#dcfce7',
                  borderRadius: '0.5rem',
                  border: '2px solid #10b981',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => navigate(routeConfig.manager.reviews)}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor = '#bbf7d0';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor = '#dcfce7';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✍️</div>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
                  Provide Reviews
                </h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                  Rate employees and provide feedback on their performance
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Instructions */}
        <Card variant="elevated">
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>How to Use This System</h2>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ paddingBottom: '1rem', borderBottom: '1px solid #e5e7eb' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>1. View Your Team</h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                  Click "My Team" to see all employees you manage. View their profiles and existing reviews.
                </p>
              </div>

              <div style={{ paddingBottom: '1rem', borderBottom: '1px solid #e5e7eb' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>2. See Pending Reviews</h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                  Click "Pending Reviews" to see self-assessments from employees that need your feedback.
                </p>
              </div>

              <div style={{ paddingBottom: '1rem', borderBottom: '1px solid #e5e7eb' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>3. Provide Ratings & Feedback</h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                  For each objective, rate the employee (1-5), add comments, and recommendations.
                </p>
              </div>

              <div>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>4. Submit Your Review</h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                  Click "Submit Review" to save your feedback. It will be visible to HR and the employee.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
