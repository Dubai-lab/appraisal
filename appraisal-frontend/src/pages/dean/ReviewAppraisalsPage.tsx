/**
 * Dean Review Appraisals Page
 * Page for Dean to review all manager reviews for consistency and quality
 */

import { useState, useMemo } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAllManagerReviews, useManagerReviewDetail, useCreateDeanReview } from '../../hooks/useDean';
import { useGetFormTemplatesByCycle } from '../../api/hooks/useFormTemplatesApi';
import { useGetAttachments, useDownloadAttachment } from '../../api/hooks/useAttachmentsApi';
import { useApprovedObjectivesForActiveCycle } from '../../api/hooks/useObjectivesApi';
import styles from './dean.module.css';

interface DeanReviewFormData {
  comments: string;
  consistencyCheck: 'consistent' | 'rating-too-high' | 'rating-too-low' | 'recommendation-harsh' | 'other';
  recommendationOverride?: 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss';
  overrideJustification?: string;
  flagForAppeal: boolean;
  flagForHRAction: boolean;
}

export const ReviewAppraisalsPage = () => {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    status: 'pending-dean-review',
    rating: undefined as number | undefined,
    recommendation: undefined as string | undefined,
  });
  const [selectedReviewId, setSelectedReviewId] = useState<string | undefined>();
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [formData, setFormData] = useState<DeanReviewFormData>({
    comments: '',
    consistencyCheck: 'consistent',
    flagForAppeal: false,
    flagForHRAction: false,
  });

  const itemsPerPage = 50;
  const { data: reviewsData, isLoading } = useAllManagerReviews({
    skip: (page - 1) * itemsPerPage,
    take: itemsPerPage,
    status: filters.status,
  });

  const { data: selectedReview } = useManagerReviewDetail(selectedReviewId);
  
  // Extract selfReview from selectedReview (already fetched with relations)
  const selfReview = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (selectedReview as any)?.selfReview || null;
  }, [selectedReview]);
  
  const { data: attachments } = useGetAttachments('review', selectedReview?.employee?.id || '');
  const { data: templates } = useGetFormTemplatesByCycle(selectedReview?.cycleId || null);
  const { data: objectives } = useApprovedObjectivesForActiveCycle(selectedReview?.employee?.id || '');
  const download = useDownloadAttachment();
  const createDeanReview = useCreateDeanReview();

  // Build question map from template
  const questionMap = useMemo(() => {
    if (!templates || templates.length === 0) return new Map();
    const template = templates[0];
    if (!template.questions) return new Map();
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const map = new Map<string, any>();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    template.questions.forEach((question: any) => {
      map.set(question.id, question);
    });
    return map;
  }, [templates]);

  const reviews = reviewsData?.data || [];
  const totalReviews = reviewsData?.total || 0;
  const totalPages = Math.ceil(totalReviews / itemsPerPage);

  const handleOpenReview = (reviewId: string) => {
    setSelectedReviewId(reviewId);
    setShowReviewModal(true);
    setFormData({
      comments: '',
      consistencyCheck: 'consistent',
      flagForAppeal: false,
      flagForHRAction: false,
    });
  };

  const handleCloseReview = () => {
    setShowReviewModal(false);
    setSelectedReviewId(undefined);
  };

  const handleSubmitReview = async () => {
    if (!selectedReviewId || !formData.comments.trim()) {
      alert('Please provide comments for your review');
      return;
    }

    if (formData.recommendationOverride && !formData.overrideJustification?.trim()) {
      alert('Please provide justification for override');
      return;
    }

    try {
      await createDeanReview.mutateAsync({
        managerReviewId: selectedReviewId,
        ...formData,
      });
      handleCloseReview();
    } catch (error) {
      console.error('Error submitting review:', error);
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return '#10b981';
    if (rating >= 3) return '#f59e0b';
    return '#dc2626';
  };

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Review Appraisals</h1>
          <Card>
            <CardBody>
              <p>Loading reviews...</p>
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
          <h1>Review All Appraisals</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Review manager evaluations across all departments for consistency
          </p>
        </div>

        {/* Filters */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h3>Filters</h3>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => {
                    setFilters({ ...filters, status: e.target.value });
                    setPage(1);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                  }}
                >
                  <option value="pending-dean-review">Pending Review</option>
                  <option value="approved">Approved</option>
                  <option value="flagged-for-appeal">Flagged for Appeal</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Rating
                </label>
                <select
                  value={filters.rating || ''}
                  onChange={(e) => {
                    setFilters({ ...filters, rating: e.target.value ? parseInt(e.target.value) : undefined });
                    setPage(1);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                  }}
                >
                  <option value="">All Ratings</option>
                  <option value="1">1 - Needs Improvement</option>
                  <option value="2">2 - Below Expectations</option>
                  <option value="3">3 - Meets Expectations</option>
                  <option value="4">4 - Exceeds Expectations</option>
                  <option value="5">5 - Outstanding</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Recommendation
                </label>
                <select
                  value={filters.recommendation || ''}
                  onChange={(e) => {
                    setFilters({ ...filters, recommendation: e.target.value || undefined });
                    setPage(1);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                  }}
                >
                  <option value="">All Recommendations</option>
                  <option value="promote">Promote</option>
                  <option value="retain">Retain</option>
                  <option value="train">Training Required</option>
                  <option value="pip">Performance Plan</option>
                </select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Reviews Table */}
        <Card>
          <CardHeader>
            <h3>
              Manager Reviews ({totalReviews} total)
            </h3>
          </CardHeader>
          <CardBody>
            {reviews.length > 0 ? (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Employee</th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Department</th>
                        <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>Rating</th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Recommendation</th>
                        <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>Status</th>
                        <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviews.map((review: Record<string, unknown>) => {
                        const reviewId = review.id as React.Key;
                        const rating = (review.rating as number) || 0;
                        const recommendation = String(review.recommendation || '');
                        const employee = review.employee as Record<string, unknown> | undefined;
                        const department = (employee?.department as Record<string, unknown>) || {};
                        const firstName = String(employee?.firstName || '');
                        const lastName = String(employee?.lastName || '');
                        const employeeCode = String(employee?.employeeCode || '');
                        const departmentName = String(department.name || '-');
                        
                        return (
                          <tr key={reviewId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                            <td style={{ padding: '1rem' }}>
                              <div>
                                <div style={{ fontWeight: '500' }}>
                                  {firstName} {lastName}
                                </div>
                                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                                  {employeeCode}
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '1rem', color: '#6b7280' }}>
                              {departmentName}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <span
                                style={{
                                  backgroundColor: getRatingColor(rating),
                                  color: 'white',
                                  padding: '0.25rem 0.75rem',
                                  borderRadius: '4px',
                                  fontSize: '0.9rem',
                                  fontWeight: '500',
                                }}
                              >
                                {rating}/5
                              </span>
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <span style={{
                                backgroundColor: '#e0e7ff',
                                color: '#4f46e5',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '4px',
                                fontSize: '0.9rem',
                              }}>
                                {recommendation}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <span style={{
                                backgroundColor: '#fef3c7',
                                color: '#b45309',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '4px',
                                fontSize: '0.85rem',
                              }}>
                                Pending
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <button
                                onClick={() => handleOpenReview(String(review.id))}
                                style={{
                                  backgroundColor: '#3b82f6',
                                  color: 'white',
                                  border: 'none',
                                  padding: '0.5rem 1rem',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '0.9rem',
                                }}
                              >
                                Review
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    style={{
                      padding: '0.5rem 1rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      backgroundColor: page === 1 ? '#f3f4f6' : 'white',
                      cursor: page === 1 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    Previous
                  </button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>Page {page} of {totalPages}</span>
                  </div>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    style={{
                      padding: '0.5rem 1rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      backgroundColor: page === totalPages ? '#f3f4f6' : 'white',
                      cursor: page === totalPages ? 'not-allowed' : 'pointer',
                    }}
                  >
                    Next
                  </button>
                </div>
              </>
            ) : (
              <p style={{ textAlign: 'center', color: '#6b7280' }}>No reviews found</p>
            )}
          </CardBody>
        </Card>

        {/* Review Modal */}
        {showReviewModal && selectedReview && (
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
            onClick={handleCloseReview}
          >
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                width: '90%',
                maxWidth: '800px',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ padding: '2rem', borderBottom: '1px solid #e5e7eb' }}>
                <h2>Review Appraisal - {selectedReview.employee?.firstName} {selectedReview.employee?.lastName}</h2>
              </div>

              <div style={{ padding: '2rem' }}>
                {/* Form Template Header */}
                {templates && templates.length > 0 && templates[0] && (
                  <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '2px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                      <img
                        src="/logo.png"
                        alt="University Logo"
                        style={{ height: '50px', width: 'auto', marginBottom: '0.5rem' }}
                      />
                      <div style={{ textAlign: 'center' }}>
                        <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '600' }}>
                          {templates[0].name} Form
                        </h2>
                        {templates[0].description && (
                          <p style={{ margin: '0.75rem 0 0 0', color: '#6b7280', fontSize: '0.875rem', lineHeight: '1.4' }}>
                            {templates[0].description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Employee Objectives Context - NOW WITH FULL DETAILS */}
                {objectives && objectives.length > 0 ? (
                  <div style={{ marginBottom: '1.5rem', backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: '0.375rem', borderLeft: '4px solid #6b7280' }}>
                    <h5 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '0.95rem' }}>📋 Employee Objectives ({objectives.length})</h5>
                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                      {/* Personal Objectives */}
                      {objectives.filter(o => o.objectiveType === 'personal').length > 0 && (
                        <div>
                          <h6 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontSize: '0.85rem', fontWeight: '600' }}>Personal Objectives</h6>
                          <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {objectives.filter(o => o.objectiveType === 'personal').map((obj) => (
                              <div key={obj.id} style={{ padding: '0.75rem', backgroundColor: '#fef3c7', borderRadius: '0.25rem', borderLeft: '3px solid #f59e0b' }}>
                                <p style={{ margin: '0 0 0.25rem 0', color: '#1f2937', fontSize: '0.85rem', fontWeight: '500' }}>
                                  {obj.title} <span style={{ color: '#f59e0b', fontWeight: '700' }}>({obj.weight}%)</span>
                                </p>
                                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.8rem' }}>
                                  {obj.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Department Objectives */}
                      {objectives.filter(o => o.objectiveType === 'department').length > 0 && (
                        <div>
                          <h6 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontSize: '0.85rem', fontWeight: '600' }}>Department Objectives</h6>
                          <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {objectives.filter(o => o.objectiveType === 'department').map((obj) => (
                              <div key={obj.id} style={{ padding: '0.75rem', backgroundColor: '#d1fae5', borderRadius: '0.25rem', borderLeft: '3px solid #10b981' }}>
                                <p style={{ margin: '0 0 0.25rem 0', color: '#1f2937', fontSize: '0.85rem', fontWeight: '500' }}>
                                  {obj.title} <span style={{ color: '#10b981', fontWeight: '700' }}>({obj.weight}%)</span>
                                </p>
                                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.8rem' }}>
                                  {obj.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div style={{ marginBottom: '1.5rem', backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: '0.375rem', borderLeft: '4px solid #6b7280' }}>
                    <h5 style={{ margin: '0 0 0.75rem 0', color: '#374151', fontSize: '0.95rem' }}>📋 Employee Objectives</h5>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>
                      (0 objectives - loading or no objectives set)
                    </p>
                  </div>
                )}

                {/* Employee Self-Review */}
                {selectedReview && (
                  <div style={{ marginBottom: '2rem', backgroundColor: '#f0fdf4', padding: '1rem', borderRadius: '6px', borderLeft: '4px solid #10b981' }}>
                    <h3 style={{ marginBottom: '1rem', color: '#15803d' }}>📋 Employee Self-Review (Submitted)</h3>
                    
                    {selfReview ? (
                      <>
                    {/* Form Responses */}
                    {selfReview.formResponses && Object.keys(selfReview.formResponses).length > 0 && (
                      <div style={{ marginBottom: '1rem' }}>
                        <h6 style={{ margin: '0 0 0.5rem 0', color: '#15803d', fontSize: '0.875rem', fontWeight: '500' }}>Form Responses:</h6>
                        {Object.entries(selfReview.formResponses).map(([questionId, answer]) => {
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          const question = questionMap.get(questionId) as any;
                          const questionLabel = question?.label || question?.question || questionId;
                          return (
                            <div key={questionId} style={{ marginBottom: '0.75rem', paddingLeft: '0.5rem', borderLeft: '3px solid #10b981' }}>
                              <p style={{ margin: '0.25rem 0', color: '#15803d', fontSize: '0.875rem', fontWeight: '500' }}>
                                Q: {questionLabel}
                              </p>
                              <p style={{ margin: '0.25rem 0', color: '#334155', fontSize: '0.875rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                A: {typeof answer === 'object' ? JSON.stringify(answer) : String(answer)}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    
                    {/* Self-Review Narrative */}
                    {selfReview.narrative && (
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Self-Assessment Narrative</div>
                        <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                          {selfReview.narrative}
                        </div>
                      </div>
                    )}

                    {/* Achievements */}
                    {selfReview.achievements && (
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Key Achievements</div>
                        <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                          {selfReview.achievements}
                        </div>
                      </div>
                    )}

                    {/* Challenges */}
                    {selfReview.challenges && (
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Challenges Faced</div>
                        <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                          {selfReview.challenges}
                        </div>
                      </div>
                    )}

                    {/* Training Requests */}
                    {selfReview.trainingRequests && (
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Training/Development Requests</div>
                        <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                          {selfReview.trainingRequests}
                        </div>
                      </div>
                    )}

                    <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.75rem' }}>
                      ✓ Submitted: {selfReview.submittedAt ? new Date(selfReview.submittedAt).toLocaleDateString() : 'Recently'}
                    </div>
                      </>
                    ) : (
                      <div style={{ padding: '1rem', backgroundColor: 'white', borderRadius: '4px', color: '#6b7280', textAlign: 'center' }}>
                        Loading employee self-review information...
                      </div>
                    )}
                  </div>
                )}

                {/* Supporting Documents */}
                {attachments && attachments.length > 0 && (
                  <div style={{ marginBottom: '2rem', backgroundColor: '#fef3c7', padding: '1rem', borderRadius: '6px', border: '1px solid #fcd34d', borderLeft: '4px solid #f59e0b' }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#92400e', fontSize: '1rem' }}>📎 Supporting Documents</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {attachments.map((attachment) => (
                        <li
                          key={attachment.id}
                          style={{
                            padding: '0.75rem',
                            marginBottom: '0.5rem',
                            backgroundColor: 'white',
                            borderRadius: '4px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <span style={{ fontSize: '0.9rem' }}>📄 {attachment.fileName}</span>
                          <button
                            type="button"
                            onClick={() => download(attachment.id, attachment.fileName)}
                            style={{
                              padding: '0.4rem 0.75rem',
                              backgroundColor: '#3b82f6',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.8rem',
                              fontWeight: '500',
                            }}
                          >
                            Download
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Manager Review Summary */}
                <div style={{ marginBottom: '2rem', backgroundColor: '#fef3c7', padding: '1rem', borderRadius: '6px', borderLeft: '4px solid #f59e0b' }}>
                  <h3 style={{ marginBottom: '1rem', color: '#b45309' }}>👔 HOD/Manager Review</h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Rating Given</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: getRatingColor(selectedReview.rating) }}>
                        {selectedReview.rating}/5
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Recommendation</div>
                      <div style={{ fontSize: '1rem', fontWeight: '500', backgroundColor: 'white', padding: '0.5rem', borderRadius: '4px' }}>
                        {selectedReview.recommendation}
                      </div>
                    </div>
                  </div>

                  {/* Manager Comments */}
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Manager Comments</div>
                    <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                      {selectedReview.comments}
                    </div>
                  </div>

                  {/* Strengths */}
                  {selectedReview.strengths && (
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Identified Strengths</div>
                      {Array.isArray(selectedReview.strengths) ? (
                        <ul style={{ backgroundColor: 'white', padding: '0.75rem 0.75rem 0.75rem 1.5rem', borderRadius: '4px', margin: 0 }}>
                          {(selectedReview.strengths as string[]).map((strength, idx) => (
                            <li key={idx} style={{ marginBottom: '0.5rem', lineHeight: '1.5' }}>
                              {strength}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                          {selectedReview.strengths as string}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Development Areas */}
                  {selectedReview.developmentAreas && (
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Areas for Development</div>
                      {Array.isArray(selectedReview.developmentAreas) ? (
                        <ul style={{ backgroundColor: 'white', padding: '0.75rem 0.75rem 0.75rem 1.5rem', borderRadius: '4px', margin: 0 }}>
                          {(selectedReview.developmentAreas as string[]).map((area, idx) => (
                            <li key={idx} style={{ marginBottom: '0.5rem', lineHeight: '1.5' }}>
                              {area}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div style={{ backgroundColor: 'white', padding: '0.75rem', borderRadius: '4px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                          {selectedReview.developmentAreas as string}
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ fontSize: '0.85rem', color: '#92400e', marginTop: '0.75rem' }}>
                    ✓ Submitted: {selectedReview.submittedAt ? new Date(selectedReview.submittedAt).toLocaleDateString() : 'Recently'}
                  </div>
                </div>

                {/* Dean Review Form */}
                <div style={{ backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: '6px' }}>
                  <h3 style={{ marginBottom: '0.5rem' }}>Your Dean Review</h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    ℹ️ Based on the employee's self-review and the HOD's feedback above, please provide your consistency check and any necessary corrections.
                  </p>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Consistency Check *
                    </label>
                    <select
                      value={formData.consistencyCheck}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          consistencyCheck: e.target.value as 'consistent' | 'rating-too-high' | 'rating-too-low' | 'recommendation-harsh' | 'other',
                        })
                      }
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                      }}
                    >
                      <option value="consistent">Consistent with manager recommendation</option>
                      <option value="rating-too-high">Rating seems too high - request revision</option>
                      <option value="rating-too-low">Rating seems too low - upgrade recommended</option>
                      <option value="recommendation-harsh">Recommendation seems harsh - appeal likely</option>
                      <option value="other">Other - requires investigation</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Dean Comments *
                    </label>
                    <textarea
                      value={formData.comments}
                      onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                      placeholder="Provide your detailed review comments (minimum 50 characters)"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        fontFamily: 'inherit',
                        minHeight: '120px',
                      }}
                    />
                    <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.25rem' }}>
                      {formData.comments.length} characters
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Override Recommendation (Optional)
                    </label>
                    <select
                      value={formData.recommendationOverride || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          recommendationOverride: (e.target.value || undefined) as 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss' | undefined,
                        })
                      }
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                      }}
                    >
                      <option value="">Keep manager recommendation</option>
                      <option value="promote">Promote</option>
                      <option value="retain">Retain</option>
                      <option value="train">Training Required</option>
                      <option value="PIP">Performance Improvement Plan</option>
                      <option value="dismiss">Dismiss</option>
                    </select>
                  </div>

                  {formData.recommendationOverride && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Justification for Override *
                      </label>
                      <textarea
                        value={formData.overrideJustification || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, overrideJustification: e.target.value })
                        }
                        placeholder="Explain why you're overriding the manager's recommendation"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '4px',
                          fontFamily: 'inherit',
                          minHeight: '100px',
                        }}
                      />
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={formData.flagForAppeal}
                        onChange={(e) =>
                          setFormData({ ...formData, flagForAppeal: e.target.checked })
                        }
                      />
                      <span>Flag for Appeal</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={formData.flagForHRAction}
                        onChange={(e) =>
                          setFormData({ ...formData, flagForHRAction: e.target.checked })
                        }
                      />
                      <span>Flag for HR Action</span>
                    </label>
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '2rem',
                  borderTop: '1px solid #e5e7eb',
                  display: 'flex',
                  gap: '1rem',
                  justifyContent: 'flex-end',
                }}
              >
                <button
                  onClick={handleCloseReview}
                  style={{
                    padding: '0.75rem 1.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitReview}
                  disabled={createDeanReview.isPending}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: createDeanReview.isPending ? 'not-allowed' : 'pointer',
                    opacity: createDeanReview.isPending ? 0.6 : 1,
                  }}
                >
                  {createDeanReview.isPending ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ReviewAppraisalsPage;
