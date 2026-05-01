/**
 * CycleHistoryPage.tsx
 * Employee page to view their past appraisal cycles and submissions
 * Read-only access to historical appraisals
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { useSelfReview } from '../../api/hooks/useReviewApi';
import styles from '../hr/hr.module.css';
import type { SelfReview } from '../../types/review.types';

type ViewMode = 'list' | 'detail';

export const CycleHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const employeeId = user?.employee?.id;

  // State
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);
  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Hooks
  const { data: selfReviewsData, isLoading } = useSelfReview(employeeId || '');

  const selfReviews = useMemo(
    () => (Array.isArray(selfReviewsData) ? selfReviewsData : []),
    [selfReviewsData]
  );

  // Filter reviews
  const filteredReviews = useMemo(() => {
    return selfReviews.filter((review: SelfReview) => {
      // Filter by year
      if (filterYear !== 'all') {
        const cycleYear = review.createdAt ? new Date(review.createdAt).getFullYear() : 0;
        if (cycleYear.toString() !== filterYear) return false;
      }

      // Filter by status
      if (filterStatus !== 'all') {
        if (filterStatus === 'submitted' && review.status !== 'submitted') return false;
        if (filterStatus === 'draft' && review.status !== 'draft') return false;
      }

      return true;
    });
  }, [selfReviews, filterYear, filterStatus]);

  // Get unique years
  const years = useMemo(() => {
    const uniqueYears = new Set<number>();
    selfReviews.forEach((review: SelfReview) => {
      if (review.createdAt) {
        uniqueYears.add(new Date(review.createdAt).getFullYear());
      }
    });
    return Array.from(uniqueYears).sort((a, b) => b - a);
  }, [selfReviews]);

  const handleViewDetail = (cycleId: string) => {
    setSelectedCycleId(cycleId);
    setViewMode('detail');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedCycleId(null);
  };

  const selectedReview = selfReviews.find(
    (r: SelfReview) => r.cycleId === selectedCycleId
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return { bg: '#dcfce7', color: '#065f46', label: '✓ Submitted' };
      case 'draft':
        return { bg: '#fef3c7', color: '#92400e', label: '📝 Draft' };
      default:
        return { bg: '#f3f4f6', color: '#6b7280', label: status };
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.loadingState}>
            <p>Loading your appraisal history...</p>
          </div>
        </div>
      </Layout>
    );
  }

  // DETAIL VIEW
  if (viewMode === 'detail' && selectedReview) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          {/* Page Header */}
          <div className={styles.pageHeader}>
            <div>
              <h1>Appraisal Self-Review</h1>
              <p>Your self-assessment submission</p>
            </div>
            <button className={styles.secondaryButton} onClick={handleBackToList}>
              ← Back to History
            </button>
          </div>

          {/* Self-Review Card */}
          <Card style={{ marginBottom: '2rem' }}>
            <CardHeader>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>📋 Your Self-Review Submission</h2>
            </CardHeader>
            <CardBody>
              <div style={{ marginBottom: '1.5rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid #e5e7eb',
                  }}
                >
                  <div>
                    <span
                      style={{
                        padding: '0.25rem 0.75rem',
                        backgroundColor: getStatusColor(selectedReview.status).bg,
                        color: getStatusColor(selectedReview.status).color,
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                      }}
                    >
                      {getStatusColor(selectedReview.status).label}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Submitted: {selectedReview.submittedAt ? new Date(selectedReview.submittedAt).toLocaleDateString() : 'Not submitted'}
                  </div>
                </div>
              </div>

              {/* Objectives Section */}
              {selectedReview.objectiveIds && selectedReview.objectiveIds.length > 0 && (
                <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
                  <h3 style={{ margin: '0 0 1rem 0', fontSize: '0.95rem', color: '#1f2937' }}>📋 Objectives Count</h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                    {selectedReview.objectiveIds.length} objective(s) included in this appraisal
                  </p>
                </div>
              )}

              {/* Form Responses */}
              {selectedReview.formResponses && Object.keys(selectedReview.formResponses).length > 0 && (
                <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
                  <h3 style={{ margin: '0 0 1rem 0', fontSize: '0.95rem', color: '#1f2937' }}>✍️ Form Responses</h3>
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    {Object.entries(selectedReview.formResponses).map(([key, value]: [string, unknown]) => (
                      <div key={key} style={{ paddingBottom: '1rem', borderBottom: '1px solid #f3f4f6' }}>
                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
                          Q: {key}
                        </p>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#1f2937', whiteSpace: 'pre-wrap' }}>
                          {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Generic Fields */}
              {selectedReview.narrative && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Self-Assessment Narrative</h4>
                  <p style={{ margin: 0, padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem', fontSize: '0.875rem', color: '#1f2937', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                    {selectedReview.narrative}
                  </p>
                </div>
              )}

              {selectedReview.achievements && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Key Achievements</h4>
                  <p style={{ margin: 0, padding: '0.75rem', backgroundColor: '#f0fdf4', borderRadius: '0.375rem', fontSize: '0.875rem', color: '#1f2937', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                    {selectedReview.achievements}
                  </p>
                </div>
              )}

              {selectedReview.challenges && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Challenges Faced</h4>
                  <p style={{ margin: 0, padding: '0.75rem', backgroundColor: '#fef3c7', borderRadius: '0.375rem', fontSize: '0.875rem', color: '#1f2937', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                    {selectedReview.challenges}
                  </p>
                </div>
              )}

              {selectedReview.trainingRequests && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>Training & Development Requests</h4>
                  <p style={{ margin: 0, padding: '0.75rem', backgroundColor: '#dbeafe', borderRadius: '0.375rem', fontSize: '0.875rem', color: '#1f2937', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                    {selectedReview.trainingRequests}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  // LIST VIEW (Default)
  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>📚 My Appraisal History</h1>
            <p>View and manage your past appraisal cycles</p>
          </div>
          <button className={styles.secondaryButton} onClick={() => navigate('/employee/dashboard')}>
            ← Back to Dashboard
          </button>
        </div>

        {/* Filters */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h3 style={{ margin: 0 }}>Filters</h3>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', fontSize: '0.875rem' }}>Year</label>
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                  }}
                >
                  <option value="all">All Years</option>
                  {years.map((year) => (
                    <option key={year} value={year.toString()}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', fontSize: '0.875rem' }}>Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="submitted">Submitted</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Cycles List */}
        <Card>
          <CardHeader>
            <h3 style={{ margin: 0 }}>Your Cycles ({filteredReviews.length})</h3>
          </CardHeader>
          <CardBody>
            {filteredReviews.length > 0 ? (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {filteredReviews.map((review: SelfReview) => (
                  <div
                    key={review.id}
                    style={{
                      padding: '1.5rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.375rem',
                      backgroundColor: '#fff',
                      transition: 'all 0.2s',
                      cursor: 'pointer',
                    }}
                    onClick={() => handleViewDetail(review.cycleId)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', color: '#1f2937' }}>
                          Appraisal Review
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                          Submitted: {review.submittedAt ? new Date(review.submittedAt).toLocaleDateString() : 'Not submitted'}
                        </p>
                      </div>
                      <span
                        style={{
                          padding: '0.25rem 0.75rem',
                          backgroundColor: getStatusColor(review.status).bg,
                          color: getStatusColor(review.status).color,
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {getStatusColor(review.status).label}
                      </span>
                    </div>

                    {/* Quick Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1rem', paddingTop: '1rem', borderTop: '1px solid #f3f4f6' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>Objectives</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                          {review.objectiveIds?.length || 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>Created</div>
                        <div style={{ fontSize: '0.875rem', color: '#1f2937' }}>
                          {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                    </div>

                    {/* View Button */}
                    <div style={{ marginTop: '1rem' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewDetail(review.cycleId);
                        }}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                        }}
                      >
                        View Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
                <h3 style={{ color: '#1f2937', marginBottom: '0.5rem' }}>No appraisal history yet</h3>
                <p style={{ color: '#6b7280' }}>
                  Your completed and submitted appraisals will appear here.
                </p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};

export default CycleHistoryPage;
