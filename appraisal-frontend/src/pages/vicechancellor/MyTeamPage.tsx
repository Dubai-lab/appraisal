/**
 * MyTeamPage.tsx
 * Vice Chancellor page to view and manage their team members
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import { useMyEmployees } from '../../api/hooks/useManagerApi';
// import { routeConfig } from '../../routes/routeConfig';
import styles from '../hr/hr.module.css';

export const MyTeamPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: employees, isLoading, error } = useMyEmployees();

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div>Loading team members...</div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div>Error loading team members</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>My Team</h1>
            <p>Manage and review your team members</p>
          </div>
        </div>

        {/* Team Members */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Team Members ({employees?.length || 0})</h2>
          </CardHeader>
          <CardBody>
            {employees && employees.length > 0 ? (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {employees.map((employee) => (
                  <div
                    key={employee.id}
                    style={{
                      padding: '1rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      backgroundColor: '#fff',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem' }}>
                        {employee.firstName} {employee.lastName}
                      </h3>
                      <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>
                        {employee.jobTitle} • {employee.department?.name}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <StatusBadge status={employee.approvalStatus === 'approved' ? 'active' : 'pending'} />
                      <button
                        onClick={() => navigate(`/manager/reviews?employeeId=${employee.id}`)}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                        }}
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No team members found.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};