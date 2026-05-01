/**
 * ReviewerHistoryPage.tsx
 * History page for HOD to view all performance reviews they submitted in completed cycles
 * Displays both employee's self-review and HOD's manager review side by side
 */

import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useReviewerHistorySubmissions } from '../../hooks/useHistory';

interface ManagerReviewRecord {
  id: string;
  selfReview: {
    id: string;
    submittedAt: string;
    narrative?: string;
    achievements?: string;
    challenges?: string;
    trainingRequests?: string;
    formResponses?: Record<string, string | string[] | number | boolean>;
    evidenceIds?: string[];
    cycle?: {
      id: string;
      name: string;
      startDate: string;
      endDate: string;
      formTemplates?: Array<{
        id: string;
        name: string;
        questions: Array<{
          id: string;
          text: string;
          type: string;
          required?: boolean;
          options?: string[];
        }>;
      }>;
    };
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    department?: {
      name: string;
    };
  };
  rating?: number;
  comments?: string;
  recommendation?: string;
  submittedAt: string;
  strengths?: string;
  developmentAreas?: string;
}

export const ReviewerHistoryPage = () => {
  const { data: historyReviews, isLoading, error } = useReviewerHistorySubmissions();
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);
  const [filterRecommendation, setFilterRecommendation] = useState<string>('all');
  const [expandedCycleId, setExpandedCycleId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Layout>
        <div style={{ padding: '2rem' }}>
          <h1>Closed Cycles History</h1>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div style={{ padding: '2rem' }}>
          <h1>Closed Cycles History</h1>
          <Card style={{ borderColor: '#ef4444', marginTop: '1rem' }}>
            <CardBody>
              <p style={{ color: '#ef4444' }}>
                Error loading history. Please try again.
              </p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  const reviews = (historyReviews || []) as ManagerReviewRecord[];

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
    if (numRating >= 4.5) return '#10b981';
    if (numRating >= 3.5) return '#3b82f6';
    if (numRating >= 2.5) return '#f59e0b';
    return '#ef4444';
  };

  const getRatingLabel = (rating?: number | string) => {
    const numRating = Number(rating) || 0;
    if (!numRating) return 'Not Rated';
    if (numRating >= 4.5) return 'Excellent';
    if (numRating >= 3.5) return 'Good';
    if (numRating >= 2.5) return 'Satisfactory';
    if (numRating >= 1.5) return 'Needs Improvement';
    return 'Poor';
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

  // Helper function to get question text from ID
  const getQuestionText = (questionId: string, formTemplates?: Array<{ id: string; name: string; questions: Array<{ id: string; text: string; type: string; required?: boolean; options?: string[] }> }>) => {
    if (!formTemplates) return questionId;
    
    for (const template of formTemplates) {
      const question = template.questions?.find((q) => q.id === questionId);
      if (question) return question.text;
    }
    
    return questionId;
  };

  // Group reviews by cycle
  const reviewsByCycle = reviews.reduce(
    (acc, review) => {
      const cycleId: string = review.selfReview?.cycle?.id || 'unknown';
      if (!acc[cycleId]) {
        acc[cycleId] = {
          cycle: review.selfReview?.cycle,
          reviews: [],
        };
      }
      acc[cycleId].reviews.push(review);
      return acc;
    },
    {} as Record<string, { cycle?: { id: string; name: string; startDate: string; endDate: string }; reviews: ManagerReviewRecord[] }>
  );

  // Calculate statistics
  const stats = {
    total: reviews.length,
    byCycle: Object.keys(reviewsByCycle).length,
    byRecommendation: {
      promote: reviews.filter((r) => r.recommendation?.toLowerCase() === 'promote').length,
      retain: reviews.filter((r) => r.recommendation?.toLowerCase() === 'retain').length,
      train: reviews.filter((r) => r.recommendation?.toLowerCase() === 'train').length,
      pip: reviews.filter((r) => r.recommendation?.toLowerCase() === 'pip').length,
    },
  };

  if (reviews.length === 0) {
    return (
      <Layout>
        <div style={{ padding: '2rem' }}>
          <h1>Closed Cycles History</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            View employee self-reviews and your manager reviews for closed cycles
          </p>
          <Card style={{ marginTop: '2rem' }}>
            <CardBody>
              <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
                No closed cycles available yet. When appraisal cycles are closed by HR, you will see all employee self-reviews and the manager reviews you submitted.
              </p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Closed Cycles History</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            View employee self-reviews and your manager reviews for closed cycles in your department(s)
          </p>
        </div>

        {/* Statistics Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{stats.byCycle}</div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Closed Cycles</div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{stats.total}</div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total Reviews</div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '600', color: '#10b981' }}>
                  {stats.byRecommendation.promote}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Promote</div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '600', color: '#3b82f6' }}>
                  {stats.byRecommendation.retain}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Retain</div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '600', color: '#f59e0b' }}>
                  {stats.byRecommendation.train}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Train</div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '600', color: '#ef4444' }}>
                  {stats.byRecommendation.pip}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>PIP</div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Filter */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: '500' }}>
            Filter by Recommendation:
          </label>
          <select
            value={filterRecommendation}
            onChange={(e) => setFilterRecommendation(e.target.value)}
            style={{
              marginLeft: '0.5rem',
              padding: '0.5rem 0.75rem',
              borderRadius: '0.375rem',
              border: '1px solid #d1d5db',
              fontSize: '0.875rem',
            }}
          >
            <option value="all">All Recommendations</option>
            <option value="promote">Promote</option>
            <option value="retain">Retain</option>
            <option value="train">Train</option>
            <option value="pip">Performance Improvement Plan</option>
          </select>
        </div>

        {/* Cycles and Reviews */}
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {Object.values(reviewsByCycle)
            .sort((a, b) => new Date(b.cycle?.endDate || 0).getTime() - new Date(a.cycle?.endDate || 0).getTime())
            .filter((cycleGroup) => cycleGroup.cycle) // Filter out groups without cycle
            .map((cycleGroup) => (
              <Card key={cycleGroup.cycle?.id}>
                <CardHeader>
                  <div
                    style={{
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                    onClick={() =>
                      setExpandedCycleId(
                        expandedCycleId === cycleGroup.cycle?.id ? null : cycleGroup.cycle?.id || null
                      )
                    }
                  >
                    <div>
                      <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>
                        {cycleGroup.cycle?.name}
                      </h3>
                      <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                        {formatDate(cycleGroup.cycle?.startDate)} -{' '}
                        {formatDate(cycleGroup.cycle?.endDate)}
                      </p>
                    </div>
                    <div style={{ fontSize: '1.25rem', color: '#6b7280' }}>
                      {expandedCycleId === cycleGroup.cycle?.id ? '−' : '+'}
                    </div>
                  </div>
                </CardHeader>

                {expandedCycleId === cycleGroup.cycle?.id && (
                  <CardBody>
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                      {cycleGroup.reviews
                        .filter(
                          (r) =>
                            filterRecommendation === 'all' ||
                            r.recommendation?.toLowerCase() === filterRecommendation
                        )
                        .map((review) => (
                          <div
                            key={review.id}
                            style={{
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.375rem',
                              overflow: 'hidden',
                            }}
                          >
                            {/* Employee Info Header */}
                            <div
                              style={{
                                padding: '1rem',
                                backgroundColor: '#f3f4f6',
                                borderBottom: '1px solid #e5e7eb',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <div>
                                <div style={{ fontWeight: '600', fontSize: '1rem' }}>
                                  {review.employee?.firstName} {review.employee?.lastName}
                                </div>
                                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                  {review.employee?.email}
                                </div>
                                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                                  Department: {review.employee?.department?.name || 'N/A'}
                                </div>
                              </div>
                              <button
                                onClick={() =>
                                  setExpandedReviewId(
                                    expandedReviewId === review.id ? null : review.id
                                  )
                                }
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  fontSize: '1.5rem',
                                  cursor: 'pointer',
                                  color: '#6b7280',
                                }}
                              >
                                {expandedReviewId === review.id ? '−' : '+'}
                              </button>
                            </div>

                            {expandedReviewId === review.id && (
                              <div style={{ padding: '1rem' }}>
                                {/* Two Column Layout */}
                                <div
                                  style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: '1.5rem',
                                  }}
                                >
                                  {/* Left Column: Self Review */}
                                  <div>
                                    <h4 style={{ margin: '0 0 1rem 0', color: '#1f2937', borderBottom: '2px solid #dbeafe', paddingBottom: '0.5rem' }}>
                                      📝 Employee Self-Review
                                    </h4>

                                    <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
                                      Submitted: {formatDate(review.selfReview?.submittedAt)}
                                    </div>

                                    {/* Display Form Responses */}
                                    {review.selfReview?.formResponses && Object.keys(review.selfReview.formResponses).length > 0 ? (
                                      <div>
                                        {Object.entries(review.selfReview.formResponses).map(([key, value]) => (
                                          <div key={key} style={{ marginBottom: '1rem' }}>
                                            <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                              {getQuestionText(key, review.selfReview?.cycle?.formTemplates)}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                                              {Array.isArray(value) ? value.join(', ') : String(value)}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <div>
                                        {review.selfReview?.narrative && (
                                          <div style={{ marginBottom: '1rem' }}>
                                            <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                              Narrative
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                                              {review.selfReview.narrative}
                                            </div>
                                          </div>
                                        )}

                                        {review.selfReview?.achievements && (review.selfReview.achievements?.trim().length ?? 0) > 0 && (
                                          <div style={{ marginBottom: '1rem' }}>
                                            <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                              Key Achievements
                                            </div>
                                            <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem', color: '#374151' }}>
                                              {(review.selfReview.achievements || '').split(/\n|,/).map((achievement: string, idx: number) => (
                                                achievement.trim() && (
                                                  <li key={idx} style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                                    {achievement.trim()}
                                                  </li>
                                                )
                                              ))}
                                            </ul>
                                          </div>
                                        )}

                                        {review.selfReview?.challenges && (review.selfReview.challenges?.trim().length ?? 0) > 0 && (
                                          <div style={{ marginBottom: '1rem' }}>
                                            <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                              Challenges Faced
                                            </div>
                                            <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem', color: '#374151' }}>
                                              {(review.selfReview.challenges || '').split(/\n|,/).map((challenge: string, idx: number) => (
                                                challenge.trim() && (
                                                  <li key={idx} style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                                    {challenge.trim()}
                                                  </li>
                                                )
                                              ))}
                                            </ul>
                                          </div>
                                        )}

                                        {review.selfReview?.trainingRequests && (review.selfReview.trainingRequests?.trim().length ?? 0) > 0 && (
                                          <div>
                                            <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                              Training Requests
                                            </div>
                                            <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem', color: '#374151' }}>
                                              {(review.selfReview.trainingRequests || '').split(/\n|,/).map((training: string, idx: number) => (
                                                training.trim() && (
                                                  <li key={idx} style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                                    {training.trim()}
                                                  </li>
                                                )
                                              ))}
                                            </ul>
                                          </div>
                                        )}

                                        {review.selfReview?.evidenceIds && review.selfReview.evidenceIds.length > 0 && (
                                          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                                            <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                              📎 Attachments ({review.selfReview.evidenceIds.length})
                                            </div>
                                            <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem', color: '#6b7280' }}>
                                              {review.selfReview.evidenceIds.map((id, idx) => (
                                                <li key={idx} style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                                  Document ID: {id.substring(0, 8)}...
                                                </li>
                                              ))}
                                            </ul>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  {/* Right Column: Manager Review */}
                                  <div>
                                    <h4 style={{ margin: '0 0 1rem 0', color: '#1f2937', borderBottom: '2px solid #ddd6fe', paddingBottom: '0.5rem' }}>
                                      ⭐ Your Manager Review
                                    </h4>

                                    <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
                                      Submitted: {formatDate(review.submittedAt)}
                                    </div>

                                    {/* Rating and Recommendation */}
                                    <div style={{ marginBottom: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                      {review.rating && (
                                        <div style={{ padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem' }}>
                                          <div style={{ fontSize: '0.75rem', fontWeight: '500', color: '#6b7280', marginBottom: '0.5rem' }}>
                                            Rating
                                          </div>
                                          <div
                                            style={{
                                              fontSize: '1.75rem',
                                              fontWeight: '600',
                                              color: getRatingColor(review.rating),
                                            }}
                                          >
                                            {(Number(review.rating) || 0).toFixed(1)}/5
                                          </div>
                                          <div style={{ fontSize: '0.875rem', color: getRatingColor(review.rating) }}>
                                            {getRatingLabel(Number(review.rating) || 0)}
                                          </div>
                                        </div>
                                      )}

                                      {review.recommendation && (
                                        <div style={{ padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem' }}>
                                          <div style={{ fontSize: '0.75rem', fontWeight: '500', color: '#6b7280', marginBottom: '0.5rem' }}>
                                            Recommendation
                                          </div>
                                          <div
                                            style={{
                                              display: 'inline-block',
                                              padding: '0.5rem 0.75rem',
                                              borderRadius: '0.375rem',
                                              backgroundColor: getRecommendationColor(review.recommendation),
                                              color: 'white',
                                              fontSize: '0.875rem',
                                              fontWeight: '500',
                                              textTransform: 'capitalize',
                                            }}
                                          >
                                            {review.recommendation}
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    {review.strengths && (
                                      <div style={{ marginBottom: '1rem' }}>
                                        <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                          Strengths
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                                          {review.strengths}
                                        </div>
                                      </div>
                                    )}

                                    {review.developmentAreas && (
                                      <div style={{ marginBottom: '1rem' }}>
                                        <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                          Development Areas
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                                          {review.developmentAreas}
                                        </div>
                                      </div>
                                    )}

                                    {review.comments && (
                                      <div>
                                        <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }}>
                                          Comments
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                                          {review.comments}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </CardBody>
                )}
              </Card>
            ))}
        </div>
      </div>
    </Layout>
  );
};
