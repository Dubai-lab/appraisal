/**
 * Submit Manager Reviews Page
 * HOD submits performance reviews for department employees
 */

import { useState, useMemo } from 'react';
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import api from '../../api/axiosConfig';
import { useGetAttachments, useDownloadAttachment } from '../../api/hooks/useAttachmentsApi';
import { useGetFormTemplatesByCycle } from '../../api/hooks/useFormTemplatesApi';
import { useApprovedObjectivesForActiveCycle } from '../../api/hooks/useObjectivesApi';
import {
  useHodDepartments,
  useHodTeamMembers,
  useActiveCycleForHod,
  useSubmitManagerReview,
} from '../../hooks/useHod';
import { useHodSubmittedReviews } from '../../api/hooks/useReviewApi';
// Note: Still imported to track submitted reviews by HOD
import styles from './hod.module.css';
import type { Employee } from '../../types/employee.types';
import type { SelfReview } from '../../types/review.types';

interface ReviewForm {
  rating: number;
  comments: string;
  recommendation: 'promote' | 'retain' | 'train' | 'pip';
  strengths: string;
  areasForImprovement: string;
}

export const SubmitManagerReviewsPage = () => {
  const { addNotification } = useNotification();
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState<'all' | 'reviewed' | 'pending'>('pending');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [reviewForm, setReviewForm] = useState<ReviewForm>({
    rating: 3,
    comments: '',
    recommendation: 'retain',
    strengths: '',
    areasForImprovement: '',
  });

  // Fetch data
  const { data: hodDepartments } = useHodDepartments();
  const { data: employees, isLoading: employeesLoading } = useHodTeamMembers();
  const { data: activeCycle } = useActiveCycleForHod();
  const { data: hodSubmittedReviews } = useHodSubmittedReviews();
  const { data: attachments } = useGetAttachments('review', selectedEmployee?.id || '');
  const { data: templates } = useGetFormTemplatesByCycle(activeCycle?.id || null);
  const download = useDownloadAttachment();
  const submitReviewMutation = useSubmitManagerReview();
  
  // Fetch objectives for selected employee
  const { data: employeeObjectives } = useApprovedObjectivesForActiveCycle(selectedEmployee?.id || '');

  // Fetch self-reviews from all HOD departments via API
  const fetchAllDepartmentSelfReviews = async () => {
    if (!hodDepartments || hodDepartments.length === 0 || !activeCycle) {
      console.log('[SubmitManagerReviewsPage] Skipping fetch: hodDepts={hodDepartments?.length}, activeCycle={activeCycle?.id}');
      return [];
    }
    try {
      const allReviews: SelfReview[] = [];
      for (const dept of hodDepartments) {
        const deptReviews = await api.get(`/reviews/self/department/${dept.id}?cycleId=${activeCycle.id}`).then((res) => res.data);
        if (Array.isArray(deptReviews)) {
          allReviews.push(...deptReviews);
        }
      }
      console.log('[SubmitManagerReviewsPage] Fetched', allReviews.length, 'self-reviews from', hodDepartments.length, 'departments');
      return allReviews;
    } catch (error) {
      console.error('[SubmitManagerReviewsPage] Error fetching self-reviews:', error);
      return [];
    }
  };

  // Fetch self-reviews on component mount and when cycle changes
  const [allSelfReviews, setAllSelfReviews] = useState<SelfReview[]>([]);
  
  React.useEffect(() => {
    fetchAllDepartmentSelfReviews().then(setAllSelfReviews);
  }, [hodDepartments, activeCycle]);

  const employeesList = useMemo(() => {
    if (!Array.isArray(employees)) return [];
    return employees;
  }, [employees]);

  // Get employee IDs who have submitted self-reviews
  const employeesWithSelfReviews = useMemo(() => {
    if (!allSelfReviews || allSelfReviews.length === 0) return new Set<string>();
    return new Set(allSelfReviews.map(review => review.employee.id));
  }, [allSelfReviews]);

  // Helper to check if employee has a review for the active cycle
  const getEmployeeReviewStatus = (emp: Employee): boolean => {
    if (!activeCycle || !allSelfReviews || allSelfReviews.length === 0) return false;
    // Find the self-review for this employee in current cycle
    const empSelfReview = allSelfReviews.find(
      (sr) => sr.employee.id === emp.id
    );
    if (!empSelfReview) return false;
    // Check if there's a manager review for this self-review using HOD submitted reviews
    // This checks all reviews submitted by the HOD, not just the selected employee
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const submittedReviewsData = Array.isArray(hodSubmittedReviews) ? hodSubmittedReviews : hodSubmittedReviews?.data || [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return !!(submittedReviewsData && submittedReviewsData.some(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (mr: any) => mr.selfReview?.id === empSelfReview.id
    ));
  };

  // Filter employees: only show those with self-reviews in the active cycle
  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const filteredEmployees = useMemo(() => {
    if (!activeCycle) return [];

    // First, filter to only employees who have submitted self-reviews
    const employeesWithReviews = employeesList.filter(employee =>
      employeesWithSelfReviews.has(employee.id)
    );

    // Then apply status filter using the helper
    return employeesWithReviews.filter((emp) => {
      const hasReview = getEmployeeReviewStatus(emp);
      if (filterStatus === 'reviewed') return hasReview;    // Only show those WITH reviews
      if (filterStatus === 'pending') return !hasReview;    // Only show those WITHOUT reviews
      return true;  // Show all
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeesList, employeesWithSelfReviews, filterStatus, activeCycle, allSelfReviews, hodSubmittedReviews]);

  // Create a map of question ID to question details for easy lookup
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

  // Get selfReview from allSelfReviews instead of using useEmployeeSelfReview
  // (useEmployeeSelfReview has security restrictions preventing HOD access)
  const selfReview = useMemo(() => {
    if (!selectedEmployee || !allSelfReviews) return undefined;
    return allSelfReviews.find(sr => sr.employee?.id === selectedEmployee.id);
  }, [selectedEmployee, allSelfReviews]);

  const handleOpenReview = (employee: Employee) => {
    setSelectedEmployee(employee);
    setReviewForm({
      rating: 3,
      comments: '',
      recommendation: 'retain',
      strengths: '',
      areasForImprovement: '',
    });
    setShowReviewModal(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setReviewForm((prev) => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value,
    }));
  };

  const handleSubmitReview = async () => {
    if (!selectedEmployee || !activeCycle || !selfReview) {
      addNotification('Missing required information', 'error');
      return;
    }

    if (!reviewForm.comments.trim() || reviewForm.comments.length < 50) {
      addNotification('Comments must be at least 50 characters', 'error');
      return;
    }

    try {
      await submitReviewMutation.mutateAsync({
        selfReviewId: selfReview.id,
        rating: reviewForm.rating,
        comments: reviewForm.comments,
        recommendation: reviewForm.recommendation,
        strengths: reviewForm.strengths,
        areasForImprovement: reviewForm.areasForImprovement,
      });

      // Force refresh of all manager reviews queries and refetch self-reviews
      await queryClient.refetchQueries({ queryKey: ['reviews', 'manager'] });
      await queryClient.refetchQueries({ queryKey: ['reviews', 'hod-submitted'] });
      await fetchAllDepartmentSelfReviews().then(setAllSelfReviews);
      
      // Close modal and reset form
      setShowReviewModal(false);
      setSelectedEmployee(null);
      setReviewForm({
        rating: 3,
        comments: '',
        recommendation: 'retain',
        strengths: '',
        areasForImprovement: '',
      });
      addNotification(`Manager review submitted for ${selectedEmployee?.firstName}`, 'success');
    } catch (err) {
      const errorMsg = typeof err === 'object' && err !== null && 'response' in err 
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Failed to submit review';
      addNotification(
        errorMsg || 'Failed to submit review',
        'error'
      );
    }
  };

  // Count pending and reviewed employees
  const pendingCount = useMemo(() => {
    if (!activeCycle) return 0;
    // Count from ALL employees with self-reviews, not just filtered ones
    const allEmployeesWithSelfReviews = employeesList.filter(employee =>
      employeesWithSelfReviews.has(employee.id)
    );
    return allEmployeesWithSelfReviews.filter((emp) => !getEmployeeReviewStatus(emp)).length;
  }, [employeesList, employeesWithSelfReviews, activeCycle, allSelfReviews, hodSubmittedReviews]);

  const reviewedCount = useMemo(() => {
    if (!activeCycle) return 0;
    // Count from ALL employees with self-reviews, not just filtered ones
    const allEmployeesWithSelfReviews = employeesList.filter(employee =>
      employeesWithSelfReviews.has(employee.id)
    );
    return allEmployeesWithSelfReviews.filter((emp) => getEmployeeReviewStatus(emp)).length;
  }, [employeesList, employeesWithSelfReviews, activeCycle, allSelfReviews, hodSubmittedReviews]);

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Submit Manager Reviews</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Rate and evaluate your department employees' performance
          </p>
        </div>

        {/* Active Cycle Info */}
        {activeCycle ? (
          <Card style={{ marginBottom: '1.5rem', backgroundColor: '#ecfdf5', borderLeft: '4px solid #10b981' }}>
            <CardBody>
              <p style={{ margin: 0, color: '#065f46' }}>
                <strong>Active Cycle:</strong> {activeCycle.name}
              </p>
            </CardBody>
          </Card>
        ) : (
          <Card style={{ marginBottom: '1.5rem', backgroundColor: '#fef3c7', borderLeft: '4px solid #f59e0b' }}>
            <CardBody>
              <p style={{ margin: 0, color: '#92400e' }}>
                ⚠️ No active appraisal cycle. You cannot submit reviews at this time.
              </p>
            </CardBody>
          </Card>
        )}

        {/* Summary Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <Card>
            <CardBody>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6', textAlign: 'center' }}>
                {filteredEmployees.length}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', textAlign: 'center' }}>Total Employees</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b', textAlign: 'center' }}>
                {pendingCount}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', textAlign: 'center' }}>Pending Review</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981', textAlign: 'center' }}>
                {reviewedCount}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', textAlign: 'center' }}>Completed</div>
            </CardBody>
          </Card>
        </div>

        {/* Filter Buttons */}
        <Card style={{ marginBottom: '1.5rem' }}>
          <CardBody>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setFilterStatus('pending')}
                style={{
                  padding: '0.5rem 1rem',
                  border: 'none',
                  background: filterStatus === 'pending' ? '#f5576c' : '#f3f4f6',
                  color: filterStatus === 'pending' ? 'white' : '#6b7280',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: filterStatus === 'pending' ? '600' : '500',
                }}
              >
                Pending ({pendingCount})
              </button>
              <button
                onClick={() => setFilterStatus('reviewed')}
                style={{
                  padding: '0.5rem 1rem',
                  border: 'none',
                  background: filterStatus === 'reviewed' ? '#10b981' : '#f3f4f6',
                  color: filterStatus === 'reviewed' ? 'white' : '#6b7280',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: filterStatus === 'reviewed' ? '600' : '500',
                }}
              >
                Reviewed ({reviewedCount})
              </button>
              <button
                onClick={() => setFilterStatus('all')}
                style={{
                  padding: '0.5rem 1rem',
                  border: 'none',
                  background: filterStatus === 'all' ? '#3b82f6' : '#f3f4f6',
                  color: filterStatus === 'all' ? 'white' : '#6b7280',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: filterStatus === 'all' ? '600' : '500',
                }}
              >
                All Employees
              </button>
            </div>
          </CardBody>
        </Card>

        {/* Employees List */}
        <Card>
          <CardHeader>
            <h3>Department Employees</h3>
          </CardHeader>
          <CardBody>
            {!activeCycle ? (
              <p style={{ color: '#6b7280' }}>⚠️ No active appraisal cycle. You cannot submit reviews at this time.</p>
            ) : employeesLoading ? (
              <p>Loading employees...</p>
            ) : filteredEmployees.length > 0 ? (
              <div style={{
                overflowX: 'auto',
              }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#6b7280' }}>Employee</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#6b7280' }}>Email</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#6b7280' }}>Status</th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#6b7280' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((employee: Employee) => {
                      const hasReview = getEmployeeReviewStatus(employee);
                      return (
                        <tr key={employee.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                          <td style={{ padding: '1rem' }}>
                            <div>
                              <p style={{ margin: 0, fontWeight: '500', color: '#1f2937' }}>
                                {employee.firstName} {employee.lastName}
                              </p>
                              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                              {(employee as any)?.designation && (
                                <p style={{ margin: '0.25rem 0 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                  {(employee as any).designation}
                                </p>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: '1rem', color: '#6b7280' }}>{employee.email}</td>
                          <td style={{ padding: '1rem' }}>
                            {hasReview ? (
                              <span style={{
                                display: 'inline-block',
                                padding: '0.25rem 0.75rem',
                                backgroundColor: '#dcfce7',
                                color: '#166534',
                                borderRadius: '0.375rem',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                              }}>
                                ✓ Completed
                              </span>
                            ) : (
                              <span style={{
                                display: 'inline-block',
                                padding: '0.25rem 0.75rem',
                                backgroundColor: '#fef3c7',
                                color: '#92400e',
                                borderRadius: '0.375rem',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                              }}>
                                ⏳ Pending
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            <button
                              onClick={() => handleOpenReview(employee)}
                              style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: hasReview ? '#3b82f6' : '#f5576c',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.375rem',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                              }}
                            >
                              {hasReview ? 'Edit Review' : 'Submit Review'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: '#6b7280' }}>No employees to display</p>
            )}
          </CardBody>
        </Card>

        {/* Review Modal */}
        {showReviewModal && selectedEmployee && (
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
              overflowY: 'auto',
              padding: '1rem',
            }}
            onClick={() => setShowReviewModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '90%',
                maxWidth: '700px',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              <Card>
                <CardHeader>
                  <h3 style={{ margin: 0 }}>
                    Manager Review: {selectedEmployee.firstName} {selectedEmployee.lastName}
                  </h3>
                </CardHeader>
                <CardBody>
                  {/* Employee Submission - Full Form Display */}
                  {selfReview && (
                    <div style={{ marginBottom: '2rem' }}>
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
                      {employeeObjectives && employeeObjectives.length > 0 ? (
                        <div style={{ marginBottom: '1.5rem', backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: '0.375rem', borderLeft: '4px solid #6b7280' }}>
                          <h5 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '0.95rem' }}>📋 Employee Objectives ({employeeObjectives.length})</h5>
                          <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {/* Personal Objectives */}
                            {employeeObjectives.filter(o => o.objectiveType === 'personal').length > 0 && (
                              <div>
                                <h6 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontSize: '0.85rem', fontWeight: '600' }}>Personal Objectives</h6>
                                <div style={{ display: 'grid', gap: '0.5rem' }}>
                                  {employeeObjectives.filter(o => o.objectiveType === 'personal').map((obj) => (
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
                            {employeeObjectives.filter(o => o.objectiveType === 'department').length > 0 && (
                              <div>
                                <h6 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontSize: '0.85rem', fontWeight: '600' }}>Department Objectives</h6>
                                <div style={{ display: 'grid', gap: '0.5rem' }}>
                                  {employeeObjectives.filter(o => o.objectiveType === 'department').map((obj) => (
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

                      {/* Self Review Display */}
                      <div style={{ marginBottom: '1.5rem', backgroundColor: '#f0f9ff', padding: '1rem', borderRadius: '0.375rem' }}>
                        <h5 style={{ margin: '0 0 0.5rem 0', color: '#0369a1' }}>Employee Self-Review</h5>
                        {/* Designed Form Responses */}
                        {selfReview.formResponses && Object.keys(selfReview.formResponses).length > 0 && (
                          <div style={{ marginBottom: '1rem' }}>
                            <h6 style={{ margin: '0 0 0.5rem 0', color: '#0369a1', fontSize: '0.875rem' }}>Form Responses:</h6>
                            {Object.entries(selfReview.formResponses).map(([questionId, answer]) => {
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              const question = questionMap.get(questionId) as any;
                              const questionLabel = question?.label || question?.question || questionId;
                              return (
                                <div key={questionId} style={{ marginBottom: '0.75rem', paddingLeft: '0.5rem', borderLeft: '3px solid #0369a1' }}>
                                  <p style={{ margin: '0.25rem 0', color: '#0369a1', fontSize: '0.875rem', fontWeight: '500' }}>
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
                        {/* Generic Fields */}
                        {selfReview.achievements && (
                          <p style={{ margin: '0.5rem 0', color: '#334155', fontSize: '0.875rem' }}>
                            <strong>Achievements:</strong> {selfReview.achievements}
                          </p>
                        )}
                        {selfReview.challenges && (
                          <p style={{ margin: '0.5rem 0', color: '#334155', fontSize: '0.875rem' }}>
                            <strong>Challenges:</strong> {selfReview.challenges}
                          </p>
                        )}
                        {selfReview.narrative && (
                          <p style={{ margin: '0.5rem 0', color: '#334155', fontSize: '0.875rem' }}>
                            <strong>Narrative:</strong> {selfReview.narrative}
                          </p>
                        )}
                        {selfReview.trainingRequests && (
                          <p style={{ margin: '0.5rem 0', color: '#334155', fontSize: '0.875rem' }}>
                            <strong>Training Requests:</strong> {selfReview.trainingRequests}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Supporting Documents Display */}
                  {attachments && attachments.length > 0 && (
                    <div style={{ marginBottom: '1.5rem', backgroundColor: '#fef3c7', padding: '1rem', borderRadius: '0.375rem', border: '1px solid #fcd34d' }}>
                      <h5 style={{ margin: '0 0 0.5rem 0', color: '#92400e' }}>📎 Supporting Documents</h5>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {attachments.map((attachment) => (
                          <li
                            key={attachment.id}
                            style={{
                              padding: '0.5rem',
                              marginBottom: '0.5rem',
                              backgroundColor: 'white',
                              borderRadius: '0.25rem',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontSize: '0.875rem',
                            }}
                          >
                            <span>📄 {attachment.fileName}</span>
                            <button
                              type="button"
                              onClick={() => download(attachment.id, attachment.fileName)}
                              style={{
                                padding: '0.25rem 0.75rem',
                                backgroundColor: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.25rem',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                              }}
                            >
                              Download
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Rating */}
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Performance Rating (1-5) *
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          onClick={() => setReviewForm((prev) => ({ ...prev, rating }))}
                          style={{
                            width: '2.5rem',
                            height: '2.5rem',
                            borderRadius: '0.375rem',
                            border: reviewForm.rating === rating ? '2px solid #f5576c' : '1px solid #d1d5db',
                            backgroundColor: reviewForm.rating === rating ? '#f5576c' : '#ffffff',
                            color: reviewForm.rating === rating ? 'white' : '#6b7280',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '1rem',
                          }}
                        >
                          {rating}
                        </button>
                      ))}
                    </div>
                    <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.75rem' }}>
                      1 = Below Expectations | 5 = Exceeds Expectations
                    </p>
                  </div>

                  {/* Comments */}
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Performance Comments (min 50 chars) *
                    </label>
                    <textarea
                      name="comments"
                      value={reviewForm.comments}
                      onChange={handleInputChange}
                      placeholder="Provide detailed feedback on employee's performance..."
                      style={{
                        width: '100%',
                        minHeight: '100px',
                        padding: '0.5rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #d1d5db',
                        fontFamily: 'inherit',
                      }}
                    />
                    <p style={{ margin: '0.25rem 0 0 0', color: '#6b7280', fontSize: '0.75rem' }}>
                      {reviewForm.comments.length} / 50 characters
                    </p>
                  </div>

                  {/* Strengths */}
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Key Strengths
                    </label>
                    <textarea
                      name="strengths"
                      value={reviewForm.strengths}
                      onChange={handleInputChange}
                      placeholder="Highlight employee's key strengths..."
                      style={{
                        width: '100%',
                        minHeight: '80px',
                        padding: '0.5rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #d1d5db',
                        fontFamily: 'inherit',
                      }}
                    />
                  </div>

                  {/* Areas for Improvement */}
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Areas for Improvement
                    </label>
                    <textarea
                      name="areasForImprovement"
                      value={reviewForm.areasForImprovement}
                      onChange={handleInputChange}
                      placeholder="Suggest areas for professional development..."
                      style={{
                        width: '100%',
                        minHeight: '80px',
                        padding: '0.5rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #d1d5db',
                        fontFamily: 'inherit',
                      }}
                    />
                  </div>

                  {/* Recommendation */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Recommendation *
                    </label>
                    <select
                      name="recommendation"
                      value={reviewForm.recommendation}
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #d1d5db',
                      }}
                    >
                      <option value="promote">🚀 Promote</option>
                      <option value="retain">✓ Retain</option>
                      <option value="train">📚 Training Required</option>
                      <option value="pip">⚠️ Performance Improvement Plan</option>
                    </select>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => setShowReviewModal(false)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#f3f4f6',
                        color: '#1f2937',
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitReview}
                      disabled={
                        submitReviewMutation.isPending ||
                        !reviewForm.comments.trim() ||
                        reviewForm.comments.length < 50
                      }
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#f5576c',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontWeight: '500',
                        opacity:
                          submitReviewMutation.isPending ||
                          !reviewForm.comments.trim() ||
                          reviewForm.comments.length < 50
                            ? 0.6
                            : 1,
                      }}
                    >
                      {submitReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default SubmitManagerReviewsPage;
