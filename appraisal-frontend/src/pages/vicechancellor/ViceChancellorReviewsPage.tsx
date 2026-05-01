/**
 * ViceChancellorReviewsPage.tsx
 * Shows all pending reviews across the system that need Vice Chancellor monitoring
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { usePendingReviews } from '../../api/hooks/useManagerApi';
import { routeConfig } from '../../routes/routeConfig';
import styles from '../hr/hr.module.css';

export const ViceChancellorReviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: objectives, isLoading } = usePendingReviews();
  const [filter, setFilter] = useState('');

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.loadingState}>Loading system reviews...</div>
        </div>
      </Layout>
    );
  }

  const filteredObjectives = objectives?.filter((obj) =>
    obj.employee?.firstName?.toLowerCase().includes(filter.toLowerCase()) ||
    obj.employee?.lastName?.toLowerCase().includes(filter.toLowerCase()) ||
    obj.title?.toLowerCase().includes(filter.toLowerCase())
  ) || [];

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>System Reviews</h1>
            <p>Monitor all pending reviews and system-wide assessments</p>
          </div>
          <button
            onClick={() => navigate(routeConfig.manager.team)}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            Back to System Users
          </button>
        </div>

        {/* Filter */}
        {filteredObjectives.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <input
              type="text"
              placeholder="Search by user name or assessment..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{
                width: '100%',
                maxWidth: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
              }}
            />
          </div>
        )}

        {/* No Results */}
        {filteredObjectives.length === 0 && objectives?.length === 0 && (
          <div className={styles.emptyState}>
            <p>No pending system reviews to monitor</p>
          </div>
        )}

        {/* No Filter Results */}
        {filteredObjectives.length === 0 && objectives && objectives.length > 0 && (
          <div className={styles.emptyState}>
            <p>No results matching your search</p>
          </div>
        )}

        {/* Reviews List */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {filteredObjectives.map((objective) => (
            <Card key={objective.id}>
              <CardHeader>
                <h2
                  style={{
                    margin: 0,
                    fontSize: '1.1rem',
                    wordWrap: 'break-word',
                  }}
                >
                  {objective.title}
                </h2>
              </CardHeader>
              <CardBody>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                  }}
                >
                  {/* User Info */}
                  <div
                    style={{
                      paddingBottom: '1rem',
                      borderBottom: '1px solid #e5e7eb',
                    }}
                  >
                    <div style={{ marginBottom: '0.5rem' }}>
                      <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                        User
                      </span>
                      <p
                        style={{
                          margin: '0.25rem 0 0 0',
                          fontWeight: '600',
                          wordWrap: 'break-word',
                        }}
                      >
                        {objective.employee?.firstName}{' '}
                        {objective.employee?.lastName}
                      </p>
                    </div>
                    <div>
                      <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                        Position
                      </span>
                      <p
                        style={{
                          margin: '0.25rem 0 0 0',
                          fontWeight: '600',
                          wordWrap: 'break-word',
                        }}
                      >
                        {objective.employee?.jobTitle}
                      </p>
                    </div>
                  </div>

                  {/* Assessment Details */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: '1rem',
                      paddingBottom: '1rem',
                      borderBottom: '1px solid #e5e7eb',
                    }}
                  >
                    <div>
                      <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                        Category
                      </span>
                      <p
                        style={{
                          margin: '0.25rem 0 0 0',
                          fontWeight: '600',
                          wordWrap: 'break-word',
                        }}
                      >
                        {objective.category}
                      </p>
                    </div>
                    <div>
                      <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                        Weight
                      </span>
                      <p
                        style={{
                          margin: '0.25rem 0 0 0',
                          fontWeight: '600',
                        }}
                      >
                        {objective.weight}%
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                      Description
                    </span>
                    <p
                      style={{
                        margin: '0.25rem 0 0 0',
                        fontSize: '0.95rem',
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {objective.description}
                    </p>
                  </div>

                  {/* Monitor Button */}
                  <button
                    onClick={() =>
                      navigate(
                        `${routeConfig.manager.reviewForm}?employeeId=${objective.employee?.id}&objectiveId=${objective.id}`
                      )
                    }
                    style={{
                      padding: '0.75rem 1rem',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.95rem',
                      width: '100%',
                    }}
                  >
                    Monitor & Review
                  </button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};
