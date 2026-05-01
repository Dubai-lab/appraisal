/**
 * MyReviewsPage.tsx
 * Employee page to view their reviews and feedback
 * Displays reviews in an expandable accordion format grouped by cycle
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardBody } from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { useManagerReviewsForEmployee } from '../../api/hooks/useReviewApi';
import { useActiveCycle } from '../../api/hooks/useCyclesApi';
import { useEmployeeAppeals, useSubmitAppeal } from '../../hooks/useAppeals';

interface Review {
  id: string;
  rating?: number;
  comments?: string;
  strengths?: string;
  developmentAreas?: string;
  recommendation?: string;
  submittedAt?: string;
  selfReview?: {
    id: string;
    cycle?: {
      id: string;
      name: string;
      startDate?: string;
      endDate?: string;
    };
  };
}

interface CycleGroup {
  cycle: {
    id: string;
    name: string;
    startDate?: string;
    endDate?: string;
  } | undefined;
  cycleName: string;
  reviews: Review[];
}

export const MyReviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const employeeId = user?.employee?.id;
  const { data: managerReviews, isLoading, error } = useManagerReviewsForEmployee(employeeId || '');
  const { data: activeCycle } = useActiveCycle();
  const { data: appealsData } = useEmployeeAppeals({ skip: 0, take: 50 });
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [appealStatement, setAppealStatement] = useState('');
  const [expandedCycleId, setExpandedCycleId] = useState<string | null>(null);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  const submitAppeal = useSubmitAppeal();
  const appeals = appealsData?.data || [];

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRatingColor = (rating?: number | string) => {
    const numRating = Number(rating) || 0;
    if (!numRating) return '#6b7280';
    if (numRating >= 4) return '#10b981';
    if (numRating >= 3) return '#f59e0b';
    return '#ef4444';
  };

  const getRatingLabel = (rating?: number | string) => {
    const numRating = Number(rating) || 0;
    if (!numRating) return 'Not Rated';
    if (numRating >= 4) return 'Exceeds Expectations';
    if (numRating >= 3) return 'Meets Expectations';
    return 'Needs Improvement';
  };

  const getRecommendationColor = (recommendation?: string) => {
    const colors: Record<string, string> = {
      promote: '#10b981',
      retain: '#3b82f6',
      train: '#f59e0b',
      pip: '#ef4444',
    };
    return colors[recommendation?.toLowerCase() || ''] || '#6b7280';
  };

  const getRecommendationLabel = (recommendation?: string) => {
    const labels: Record<string, string> = {
      promote: '🚀 Promote',
      retain: '✓ Retain',
      train: '📚 Training Required',
      pip: '⚠️ Performance Improvement Plan',
    };
    return labels[recommendation?.toLowerCase() || ''] || recommendation || 'N/A';
  };

  if (isLoading) {
    return (
      <Layout>
        <div style={{ padding: '2rem' }}>
          <h1>My Reviews</h1>
          <Card>
            <CardBody>
              <p style={{ textAlign: 'center' }}>Loading reviews...</p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div style={{ padding: '2rem' }}>
          <h1>My Reviews</h1>
          <Card style={{ borderColor: '#ef4444', marginTop: '1rem' }}>
            <CardBody>
              <p style={{ color: '#ef4444' }}>
                Error loading reviews. Please try again.
              </p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  const reviews = (managerReviews || []) as Review[];

  // Group reviews by cycle
  const reviewsByCycle = reviews.reduce(
    (acc, review: Review) => {
      const cycleId = review.selfReview?.cycle?.id || 'unknown';
      const cycleName = review.selfReview?.cycle?.name || 'Unknown Cycle';
      if (!acc[cycleId]) {
        acc[cycleId] = {
          cycle: review.selfReview?.cycle,
          cycleName: cycleName,
          reviews: [],
        };
      }
      acc[cycleId].reviews.push(review);
      return acc;
    },
    {} as Record<string, CycleGroup>,
  );

  const cycles = Object.values(reviewsByCycle);

  return (
    <Layout pageTitle="My Reviews" pageDescription="View feedback from your manager">
      <div style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, marginBottom: '0.5rem' }}>My Reviews</h1>
            <p style={{ color: '#6b7280', margin: 0 }}>
              View all feedback and reviews from your manager across appraisal cycles
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#f3f4f6',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            ← Back
          </button>
        </div>

        {cycles.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Statistics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
              <Card>
                <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{reviews.length}</div>
                  <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Total Reviews</div>
                </div>
              </Card>
              <Card>
                <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{cycles.length}</div>
                  <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Appraisal Cycles</div>
                </div>
              </Card>
              <Card>
                <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>
                    {reviews.length > 0 
                      ? (reviews.reduce((sum, r: Review) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
                      : 'N/A'}
                  </div>
                  <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Avg Rating</div>
                </div>
              </Card>
            </div>

            {/* Cycles Accordion */}
            {cycles.map((cycleGroup: CycleGroup) => (
              <Card key={cycleGroup.cycle?.id || 'unknown'}>
                {/* Cycle Header - Clickable to expand */}
                <div
                  onClick={() => setExpandedCycleId(expandedCycleId === cycleGroup.cycle?.id ? null : cycleGroup.cycle?.id || null)}
                  style={{
                    padding: '1.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: expandedCycleId === cycleGroup.cycle?.id ? '#f3f4f6' : 'white',
                    transition: 'background-color 0.2s',
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: 0, marginBottom: '0.5rem', fontSize: '1.1rem', fontWeight: '600' }}>
                      {cycleGroup.cycleName}
                    </h3>
                    <div style={{ display: 'flex', gap: '2rem', fontSize: '0.85rem', color: '#6b7280' }}>
                      <span>📅 {cycleGroup.cycle?.startDate ? `${formatDate(cycleGroup.cycle.startDate)} - ${formatDate(cycleGroup.cycle.endDate)}` : 'N/A'}</span>
                      <span>📝 {cycleGroup.reviews.length} review{cycleGroup.reviews.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: '1.5rem', marginLeft: '1rem', transform: expandedCycleId === cycleGroup.cycle?.id ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>
                    ▼
                  </div>
                </div>

                {/* Expanded Content */}
                {expandedCycleId === cycleGroup.cycle?.id && (
                  <div style={{ borderTop: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {cycleGroup.reviews.map((review: Review, index: number) => (
                        <div key={review.id}>
                          {/* Review Item - Clickable to expand */}
                          <div
                            onClick={() => setExpandedReviewId(expandedReviewId === review.id ? null : review.id)}
                            style={{
                              padding: '1.5rem',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              backgroundColor: expandedReviewId === review.id ? '#f9fafb' : 'white',
                              borderBottom: index < cycleGroup.reviews.length - 1 ? '1px solid #f0f0f0' : 'none',
                              transition: 'background-color 0.2s',
                              gap: '1rem',
                            }}
                          >
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '500' }}>
                                  👔 Manager Review
                                </h4>
                                <div
                                  style={{
                                    padding: '0.25rem 0.75rem',
                                    backgroundColor: getRatingColor(review.rating),
                                    color: 'white',
                                    borderRadius: '0.375rem',
                                    fontSize: '0.8rem',
                                    fontWeight: '600',
                                  }}
                                >
                                  {review.rating}/5
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '2rem', fontSize: '0.85rem', color: '#6b7280' }}>
                                <span>⭐ {getRatingLabel(review.rating)}</span>
                                <span>📅 {formatDate(review.submittedAt)}</span>
                              </div>
                            </div>
                            <div style={{ fontSize: '1.5rem', transform: expandedReviewId === review.id ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>
                              ▶
                            </div>
                          </div>

                          {/* Review Details - Expanded */}
                          {expandedReviewId === review.id && (
                            <div style={{ padding: '1.5rem', backgroundColor: '#f9fafb', borderBottom: index < cycleGroup.reviews.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
                              {/* Manager Comments */}
                              {review.comments && (
                                <div style={{ marginBottom: '1.5rem' }}>
                                  <h5 style={{ margin: '0 0 0.75rem 0', color: '#374151', fontWeight: '500' }}>💬 Manager Comments</h5>
                                  <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: '0.375rem', borderLeft: '4px solid #3b82f6', color: '#1f2937', lineHeight: '1.6' }}>
                                    {review.comments}
                                  </div>
                                </div>
                              )}

                              {/* Strengths */}
                              {review.strengths && (
                                <div style={{ marginBottom: '1.5rem' }}>
                                  <h5 style={{ margin: '0 0 0.75rem 0', color: '#374151', fontWeight: '500' }}>💪 Key Strengths</h5>
                                  <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: '0.375rem', borderLeft: '4px solid #10b981', color: '#1f2937', lineHeight: '1.6' }}>
                                    {review.strengths}
                                  </div>
                                </div>
                              )}

                              {/* Development Areas */}
                              {review.developmentAreas && (
                                <div style={{ marginBottom: '1.5rem' }}>
                                  <h5 style={{ margin: '0 0 0.75rem 0', color: '#374151', fontWeight: '500' }}>📈 Areas for Improvement</h5>
                                  <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: '0.375rem', borderLeft: '4px solid #f59e0b', color: '#1f2937', lineHeight: '1.6' }}>
                                    {review.developmentAreas}
                                  </div>
                                </div>
                              )}

                              {/* Recommendation */}
                              {review.recommendation && (
                                <div style={{ marginBottom: '1.5rem' }}>
                                  <h5 style={{ margin: '0 0 0.75rem 0', color: '#374151', fontWeight: '500' }}>🎯 Recommendation</h5>
                                  <div
                                    style={{
                                      display: 'inline-block',
                                      padding: '0.75rem 1rem',
                                      backgroundColor: getRecommendationColor(review.recommendation),
                                      color: 'white',
                                      borderRadius: '0.375rem',
                                      fontWeight: '600',
                                    }}
                                  >
                                    {getRecommendationLabel(review.recommendation)}
                                  </div>
                                </div>
                              )}

                              {/* Appeal Section */}
                              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <h5 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontWeight: '500' }}>Appeal Status</h5>
                                    {(() => {
                                      const existingAppeal = appeals.find((a: { managerReview?: { id?: string } }) => a.managerReview?.id === review.id);
                                      if (existingAppeal) {
                                        const statusColors: Record<string, string> = {
                                          'pending-hod-feedback': '#fef3c7',
                                          'pending-dean-decision': '#dbeafe',
                                          'pending-hod-agreement': '#e0e7ff',
                                          'finalized': '#d1fae5',
                                          'overturned': '#fee2e2',
                                        };
                                        const statusText: Record<string, string> = {
                                          'pending-hod-feedback': 'Waiting for HOD Feedback',
                                          'pending-dean-decision': 'Waiting for Dean Decision',
                                          'pending-hod-agreement': 'Waiting for HOD Agreement',
                                          'finalized': 'Appeal Finalized',
                                          'overturned': 'Appeal Overturned',
                                        };
                                        return (
                                          <span
                                            style={{
                                              padding: '0.35rem 0.75rem',
                                              backgroundColor: statusColors[existingAppeal.status] || '#f3f4f6',
                                              color: existingAppeal.status === 'overturned' ? '#991b1b' : existingAppeal.status === 'finalized' ? '#065f46' : '#374151',
                                              borderRadius: '0.375rem',
                                              fontSize: '0.85rem',
                                              fontWeight: '500',
                                            }}
                                          >
                                            {statusText[existingAppeal.status] || existingAppeal.status}
                                          </span>
                                        );
                                      } else {
                                        return (
                                          <span
                                            style={{
                                              padding: '0.35rem 0.75rem',
                                              backgroundColor: '#f3f4f6',
                                              color: '#6b7280',
                                              borderRadius: '0.375rem',
                                              fontSize: '0.85rem',
                                            }}
                                          >
                                            No appeal submitted
                                          </span>
                                        );
                                      }
                                    })()}
                                  </div>
                                  {(() => {
                                    const existingAppeal = appeals.find((a: { managerReview?: { id?: string } }) => a.managerReview?.id === review.id);
                                    const appealDeadlineInfo = activeCycle?.appealDeadline
                                      ? {
                                          isExpired: new Date() > new Date(activeCycle.appealDeadline),
                                        }
                                      : null;

                                    if (!existingAppeal && !appealDeadlineInfo?.isExpired) {
                                      return (
                                        <button
                                          onClick={() => {
                                            setSelectedReviewId(review.id);
                                            setShowAppealModal(true);
                                          }}
                                          style={{
                                            padding: '0.5rem 1rem',
                                            backgroundColor: '#3b82f6',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '0.375rem',
                                            fontSize: '0.875rem',
                                            fontWeight: '500',
                                            cursor: 'pointer',
                                          }}
                                        >
                                          Submit Appeal
                                        </button>
                                      );
                                    }
                                    return null;
                                  })()}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⭐</div>
                <h3 style={{ color: '#1f2937', marginBottom: '0.5rem' }}>No reviews yet</h3>
                <p style={{ color: '#6b7280' }}>
                  Reviews from your manager will appear here once they submit their feedback during an active appraisal cycle.
                </p>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Appeal Modal */}
        {showAppealModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}
            onClick={() => {
              setShowAppealModal(false);
              setSelectedReviewId(null);
              setAppealStatement('');
            }}
          >
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '0.5rem',
                padding: '2rem',
                maxWidth: '500px',
                width: '90%',
                maxHeight: '80vh',
                overflow: 'auto',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 style={{ marginTop: 0, color: '#1f2937' }}>Submit Appeal</h2>
              <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                Please explain why you disagree with your review and what changes you would like to see.
              </p>

              <div style={{ marginBottom: '1.5rem' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontWeight: '500',
                    color: '#374151',
                  }}
                >
                  Appeal Statement *
                </label>
                <textarea
                  value={appealStatement}
                  onChange={(e) => setAppealStatement(e.target.value)}
                  placeholder="Explain your appeal in detail..."
                  style={{
                    width: '100%',
                    minHeight: '120px',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    resize: 'vertical',
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => {
                    setShowAppealModal(false);
                    setSelectedReviewId(null);
                    setAppealStatement('');
                  }}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (!selectedReviewId || !appealStatement.trim()) {
                      alert('Please provide an appeal statement');
                      return;
                    }

                    try {
                      await submitAppeal.mutateAsync({
                        managerReviewId: selectedReviewId,
                        statement: appealStatement.trim(),
                      });
                      setShowAppealModal(false);
                      setSelectedReviewId(null);
                      setAppealStatement('');
                      // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    } catch (error) {
                      // Error is handled by the mutation
                    }
                  }}
                  disabled={submitAppeal.isPending}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: submitAppeal.isPending ? 'not-allowed' : 'pointer',
                    opacity: submitAppeal.isPending ? 0.6 : 1,
                  }}
                >
                  {submitAppeal.isPending ? 'Submitting...' : 'Submit Appeal'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
