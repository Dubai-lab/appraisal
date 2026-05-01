/**
 * EmployeeHistoryPage.tsx
 * Employee page to view personal history of self-reviews submitted in completed appraisal cycles
 */

import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useEmployeeSelfReviewHistory } from '../../hooks/useHistory';

interface FormQuestion {
  id: string;
  label: string;
  type: string;
  required?: boolean;
  helpText?: string;
  options?: string[];
}

interface FormTemplate {
  id: string;
  name: string;
  questions: FormQuestion[];
}

interface SelfReviewRecord {
  id: string;
  cycle: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    status: string;
  };
  employee: {
    id: string;
    firstName: string;
    lastName: string;
  };
  submittedAt: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formResponses?: Record<string, any>;
  narrative?: string;
  achievements?: string[];
  challenges?: string[];
  trainingRequests?: string[];
  evidenceIds?: string[];
  formTemplate?: FormTemplate;
}

export const EmployeeHistoryPage = () => {
  const { data: historyReviews, isLoading, error } = useEmployeeSelfReviewHistory();
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Layout>
        <div style={{ padding: '2rem' }}>
          <h1>My Self-Review History</h1>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div style={{ padding: '2rem' }}>
          <h1>My Self-Review History</h1>
          <Card style={{ borderColor: '#ef4444', marginTop: '1rem' }}>
            <CardBody>
              <p style={{ color: '#ef4444' }}>
                Error loading self-review history. Please try again.
              </p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  const reviews = (historyReviews || []) as SelfReviewRecord[];

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (reviews.length === 0) {
    return (
      <Layout>
        <div style={{ padding: '2rem' }}>
          <h1>My Self-Review History</h1>
          <Card style={{ marginTop: '1rem' }}>
            <CardBody>
              <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
                No self-reviews in history yet. Your submitted self-reviews from completed cycles will appear here.
              </p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  // Group reviews by cycle
  const reviewsByCycle = reviews.reduce(
    (acc, review) => {
      const cycleId = review.cycle?.id;
      if (!acc[cycleId]) {
        acc[cycleId] = {
          cycle: review.cycle,
          reviews: [],
        };
      }
      acc[cycleId].reviews.push(review);
      return acc;
    },
    {} as Record<string, { cycle: { id: string; name: string; startDate: string; endDate: string; status: string }; reviews: SelfReviewRecord[] }>
  );

  // Render form field value based on question type
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderQuestionAnswer = (question: FormQuestion, answer: any) => {
    if (answer === undefined || answer === null) return 'Not answered';
    
    switch (question.type) {
      case 'rating':
        return `${answer}/5 stars`;
      case 'checkbox':
        return Array.isArray(answer) ? answer.join(', ') : String(answer);
      case 'textarea':
        return <div style={{ whiteSpace: 'pre-wrap' }}>{String(answer)}</div>;
      case 'text':
        return String(answer);
      case 'select':
        return String(answer);
      default:
        return String(answer);
    }
  };

  return (
    <Layout>
      <div style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>My Self-Review History</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            View the self-reviews you submitted in completed appraisal cycles
          </p>
        </div>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {Object.values(reviewsByCycle).map((cycleGroup) => (
            <Card key={cycleGroup.cycle.id}>
              <CardHeader>
                <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>
                  {cycleGroup.cycle.name}
                </h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                  {formatDate(cycleGroup.cycle.startDate)} -{' '}
                  {formatDate(cycleGroup.cycle.endDate)}
                </p>
              </CardHeader>

              <CardBody>
                {cycleGroup.reviews.map((review) => (
                  <div
                    key={review.id}
                    style={{
                      padding: '1rem',
                      marginBottom: '1rem',
                      backgroundColor: '#f9fafb',
                      borderRadius: '0.375rem',
                      borderLeft: '4px solid #3b82f6',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onClick={() =>
                      setExpandedReviewId(
                        expandedReviewId === review.id ? null : review.id
                      )
                    }
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLDivElement).style.backgroundColor =
                        '#f3f4f6';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLDivElement).style.backgroundColor =
                        '#f9fafb';
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'start',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                          Self-Review Submitted
                        </div>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          Submitted: {formatDate(review.submittedAt)}
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'inline-block',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '0.375rem',
                          backgroundColor: '#dbeafe',
                          color: '#1e40af',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                        }}
                      >
                        Closed
                      </div>
                    </div>

                    {expandedReviewId === review.id && (
                      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                        {/* Form Template Questions */}
                        {review.formTemplate && review.formTemplate.questions && review.formTemplate.questions.length > 0 && (
                          <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f0f9ff', borderRadius: '0.375rem', borderLeft: '4px solid #3b82f6' }}>
                            <h4 style={{ margin: '0 0 1rem 0', color: '#1e40af' }}>📋 Self-Assessment Form</h4>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
                              Form: {review.formTemplate.name}
                            </div>
                            {review.formTemplate.questions.map((question, idx) => (
                              <div key={question.id} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #dbeafe' }}>
                                <div style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1f2937' }}>
                                  {idx + 1}. {question.label}
                                </div>
                                {question.helpText && (
                                  <div style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem', fontStyle: 'italic' }}>
                                    {question.helpText}
                                  </div>
                                )}
                                <div style={{ fontSize: '0.9rem', color: '#374151', backgroundColor: '#fff', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #e5e7eb' }}>
                                  {renderQuestionAnswer(question, review.formResponses?.[question.id])}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Narrative */}
                        {review.narrative && (
                          <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1f2937' }}>
                              📝 Narrative
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                              {review.narrative}
                            </div>
                          </div>
                        )}

                        {/* Achievements */}
                        {review.achievements && (
                          <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1f2937' }}>
                              🏆 Key Achievements
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                              {review.achievements}
                            </div>
                          </div>
                        )}

                        {/* Challenges */}
                        {review.challenges && (
                          <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1f2937' }}>
                              ⚠️ Challenges Faced
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                              {review.challenges}
                            </div>
                          </div>
                        )}

                        {/* Training Requests */}
                        {review.trainingRequests && (
                          <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1f2937' }}>
                              📚 Training Requests
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#374151', whiteSpace: 'pre-wrap', backgroundColor: '#f9fafb', padding: '0.75rem', borderRadius: '0.375rem' }}>
                              {review.trainingRequests}
                            </div>
                          </div>
                        )}

                        <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                          ✓ Submitted: {formatDate(review.submittedAt)}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};
