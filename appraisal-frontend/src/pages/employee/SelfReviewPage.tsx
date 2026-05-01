/**
 * SelfReviewPage.tsx
 * Employee page to submit their self-review/self-assessment
 */

import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { useCyclesByDepartment } from '../../api/hooks/useCyclesApi';
import { useApprovedObjectivesForActiveCycle } from '../../api/hooks/useObjectivesApi';
import { useCreateSelfReview, useSubmitSelfReviewDraft, useUpdateSelfReview, useSelfReview } from '../../api/hooks/useReviewApi';
import { useGetFormTemplatesByCycle } from '../../api/hooks/useFormTemplatesApi';
import { QuestionFileUpload } from '../../components/forms/QuestionFileUpload';
import styles from '../hr/hr.module.css';

export const SelfReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const cycleId = searchParams.get('cycleId');

  // State
  const [formData, setFormData] = useState({
    narrative: '',
    achievements: '',
    challenges: '',
    trainingRequests: '',
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [dynamicFormData, setDynamicFormData] = useState<Record<string, any>>({});
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [isAlreadySubmitted, setIsAlreadySubmitted] = useState(false);

  // Hooks
  const employeeId = user?.employee?.id;
  const departmentId = user?.employee?.department?.id;
  const { data: cycles } = useCyclesByDepartment(departmentId || '');
  const { data: objectives } = useApprovedObjectivesForActiveCycle(employeeId || '');
  const { data: existingDraft } = useSelfReview(employeeId || ''); // Fetch existing draft/review
  const { mutate: createSelfReview } = useCreateSelfReview();
  const { mutate: updateSelfReview } = useUpdateSelfReview();
  const { mutate: submitDraft } = useSubmitSelfReviewDraft();
  const { data: templates, isLoading: templatesLoading } = useGetFormTemplatesByCycle(
    cycleId
  );

  const currentCycle = cycles?.find((c) => c.id === cycleId);
  const currentTemplate = templates && templates.length > 0 ? templates[0] : null;

  // Debug logging
  React.useEffect(() => {
    console.log('[SelfReviewPage] Current Cycle:', currentCycle);
    console.log('[SelfReviewPage] Current Template:', currentTemplate);
    console.log('[SelfReviewPage] Templates Loading:', templatesLoading);
    console.log('[SelfReviewPage] Cycle ID:', cycleId);
    if (currentTemplate) {
      console.log('[SelfReviewPage] Template Questions:', currentTemplate.questions);
      console.log('[SelfReviewPage] Question Count:', currentTemplate.questions?.length || 0);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      currentTemplate.questions?.forEach((q: any, i: number) => {
        console.log(`[SelfReviewPage] Q${i+1}:`, { id: q.id, label: q.label, type: q.type });
      });
    }
  }, [currentTemplate, currentCycle, templatesLoading, cycleId]);

  // Load draft data into form when component mounts
  React.useEffect(() => {
    if (existingDraft && (existingDraft.status === 'draft' || existingDraft.status === 'submitted')) {
      setFormData({
        narrative: existingDraft.narrative || '',
        achievements: existingDraft.achievements || '',
        challenges: existingDraft.challenges || '',
        trainingRequests: existingDraft.trainingRequests || '',
      });
      setDraftId(existingDraft.id);

      // Check if already submitted
      if (existingDraft.status === 'submitted') {
        setIsAlreadySubmitted(true);
      }

      // Load dynamic form data if it exists
      if (existingDraft.formResponses && Object.keys(existingDraft.formResponses).length > 0) {
        setDynamicFormData(existingDraft.formResponses);
      }

      // Load attachment IDs if they exist
      if (existingDraft.evidenceIds && existingDraft.evidenceIds.length > 0) {
        setAttachmentIds(existingDraft.evidenceIds);
      }
    }
  }, [existingDraft]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDynamicFieldChange = (questionId: string, value: any) => {
    setDynamicFormData((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderFormField = (question: any) => {
    const value = dynamicFormData[question.id] || '';
    console.log(`[renderFormField] Question: id=${question.id}, type=${question.type}, label=${question.label}, typeOfType=${typeof question.type}`);
    const baseStyle = {
      width: '100%',
      padding: '0.75rem',
      border: '1px solid #d1d5db',
      borderRadius: '0.5rem',
      fontFamily: 'inherit',
      fontSize: '0.95rem',
    };

    switch (question.type) {
      case 'textarea':
        return (
          <textarea
            key={question.id}
            value={value}
            onChange={(e) => handleDynamicFieldChange(question.id, e.target.value)}
            placeholder={question.helpText || 'Enter your response...'}
            rows={4}
            required={question.required}
            style={baseStyle}
          />
        );
      case 'rating':
        return (
          <div key={question.id} style={{ display: 'flex', gap: '0.5rem' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => handleDynamicFieldChange(question.id, star)}
                style={{
                  padding: '0.5rem',
                  fontSize: '1.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  opacity: value >= star ? 1 : 0.3,
                }}
              >
                ★
              </button>
            ))}
          </div>
        );
      case 'select':
        return (
          <select
            key={question.id}
            value={value}
            onChange={(e) => handleDynamicFieldChange(question.id, e.target.value)}
            required={question.required}
            style={{ ...baseStyle, cursor: 'pointer' }}
          >
            <option value="">Select an option</option>
            {question.options?.map((opt: string) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );
      case 'checkbox':
        return (
          <label
            key={question.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={!!value}
              onChange={(e) => handleDynamicFieldChange(question.id, e.target.checked)}
            />
            <span>{question.label}</span>
          </label>
        );
      case 'number':
        return (
          <input
            key={question.id}
            type="number"
            value={value}
            onChange={(e) => handleDynamicFieldChange(question.id, e.target.value)}
            placeholder={question.helpText || 'Enter a number...'}
            required={question.required}
            style={baseStyle}
          />
        );
      default: // text
        return (
          <input
            key={question.id}
            type="text"
            value={value}
            onChange={(e) => handleDynamicFieldChange(question.id, e.target.value)}
            placeholder={question.helpText || 'Enter your response...'}
            required={question.required}
            style={baseStyle}
          />
        );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate based on form type
    const isUsingTemplate = currentTemplate && currentTemplate.questions.length > 0;
    
    if (!employeeId || !cycleId) {
      addNotification('Missing employee or cycle information', 'error');
      return;
    }

    // When using template, validate required template fields
    if (isUsingTemplate) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const requiredQuestions = currentTemplate.questions.filter((q: any) => q.required);
      const missingRequired = requiredQuestions.some(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (q: any) => {
          const value = dynamicFormData[q.id];
          if (q.type === 'file') {
            // For file questions, check if array has at least one attachment
            return !value || !Array.isArray(value) || value.length === 0;
          } else {
            // For other questions, check if value exists and is not empty
            return !value || value === '';
          }
        }
      );
      if (missingRequired) {
        addNotification('Please fill in all required fields', 'error');
        return;
      }
    } else {
      // When using fallback form, validate standard fields
      if (!formData.narrative || !formData.achievements) {
        addNotification('Please fill in all required fields', 'error');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (draftId) {
        // Submit existing draft
        submitDraft(employeeId, {
          onSuccess: () => {
            addNotification('Self-review submitted successfully!', 'success');
            setTimeout(() => {
              navigate('/employee/dashboard');
            }, 1500);
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onError: (error: any) => {
            const errorMessage =
              error?.response?.data?.message || 'Failed to submit self-review';
            addNotification(errorMessage, 'error');
          },
        });
      } else {
        // Create and submit directly
        createSelfReview(
          {
            employeeId,
            cycleId: cycleId || '',
            narrative: formData.narrative,
            achievements: formData.achievements,
            challenges: formData.challenges,
            trainingRequests: formData.trainingRequests,
            evidenceIds: attachmentIds.length > 0 ? attachmentIds : undefined,
            // 📋 Include all approved objectives (department + personal)
            objectiveIds: objectives && objectives.length > 0 ? objectives.map(obj => obj.id) : undefined,
            formResponses: Object.keys(dynamicFormData).length > 0 ? dynamicFormData : undefined,
            status: 'submitted' as const,
          },
          {
            onSuccess: () => {
              addNotification('Self-review submitted successfully!', 'success');
              setTimeout(() => {
                navigate('/employee/dashboard');
              }, 1500);
            },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onError: (error: any) => {
              const errorMessage =
                error?.response?.data?.message || 'Failed to submit self-review';
              addNotification(errorMessage, 'error');
            },
          }
        );
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      addNotification('An error occurred while submitting', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAsDraft = async () => {
    if (!employeeId || !cycleId) {
      addNotification('Missing employee or cycle information', 'error');
      return;
    }

    setIsSavingDraft(true);

    try {
      const payload = {
        employeeId,
        cycleId: cycleId || '',
        narrative: formData.narrative,
        achievements: formData.achievements,
        challenges: formData.challenges,
        trainingRequests: formData.trainingRequests,
        evidenceIds: attachmentIds.length > 0 ? attachmentIds : undefined,
        // 📋 Include all approved objectives (department + personal)
        objectiveIds: objectives && objectives.length > 0 ? objectives.map(obj => obj.id) : undefined,
        formResponses: Object.keys(dynamicFormData).length > 0 ? dynamicFormData : undefined,
        status: 'draft' as const,
      };

      if (draftId) {
        // Update existing draft
        await new Promise((resolve, reject) => {
          updateSelfReview(
            { employeeId, data: payload },
            {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onSuccess: (response: any) => {
                addNotification('Self-review draft saved successfully!', 'success');
                resolve(response);
              },
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onError: (error: any) => {
                const errorMessage =
                  error?.response?.data?.message || 'Failed to save draft';
                addNotification(errorMessage, 'error');
                reject(error);
              },
            }
          );
        });
      } else {
        // Create new draft
        await new Promise((resolve, reject) => {
          createSelfReview(payload, {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onSuccess: (response: any) => {
              setDraftId(response.id);
              addNotification('Self-review draft saved successfully!', 'success');
              resolve(response);
            },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onError: (error: any) => {
              const errorMessage =
                error?.response?.data?.message || 'Failed to save draft';
              addNotification(errorMessage, 'error');
              reject(error);
            },
          });
        });
      }
    } catch (error) {
      console.error('Draft save error:', error);
      // Error notification already shown in the callbacks
    } finally {
      setIsSavingDraft(false);
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Self-Assessment</h1>
            <p>Complete your self-review for the current appraisal cycle</p>
          </div>
        </div>

        {/* Cycle Info Card */}
        {currentCycle && (
          <Card style={{ marginBottom: '2rem', backgroundColor: '#f0f9ff', borderLeft: '4px solid #3b82f6' }}>
            <CardBody>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>{currentCycle.name}</h3>
                  <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>
                    Review Period: {new Date(currentCycle.startDate).toLocaleDateString()} to{' '}
                    {new Date(currentCycle.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Self-Review Form - Now includes objectives as context section */}
        <Card>
          <CardHeader>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <img
                src="/logo.png"
                alt="University Logo"
                style={{ height: '50px', width: 'auto', marginBottom: '0.5rem' }}
              />
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '600' }}>
                  {currentTemplate
                    ? `${currentTemplate.name} Form`
                    : 'Self-Review Form'}
                </h2>
                {currentTemplate && currentTemplate.description && (
                  <p style={{ margin: '0.75rem 0 0 0', color: '#6b7280', fontSize: '0.875rem', lineHeight: '1.4' }}>
                    {currentTemplate.description}
                  </p>
                )}
              </div>
            </div>
          </CardHeader>
          <CardBody>
            {templatesLoading ? (
              <div className={styles.loadingState}>
                <p>Loading form template...</p>
              </div>
            ) : (
              <>
                {/* Submitted Status Banner */}
                {isAlreadySubmitted && (
                  <div
                    style={{
                      marginBottom: '1.5rem',
                      padding: '1rem',
                      backgroundColor: '#dcfce7',
                      borderLeft: '4px solid #10b981',
                      borderRadius: '0.375rem',
                    }}
                  >
                    <p style={{ margin: 0, color: '#065f46', fontWeight: '500' }}>
                      ✓ Your self-review has been submitted successfully. You can no longer edit this submission.
                    </p>
                    <p style={{ margin: '0.5rem 0 0 0', color: '#065f46', fontSize: '0.875rem' }}>
                      View your submission history or wait for manager feedback.
                    </p>
                  </div>
                )}

                {/* Objectives Context Section - Inside Form Card */}
                {objectives && objectives.length > 0 && (
                  <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '2px solid #e5e7eb' }}>
                    <h3 style={{ margin: '0 0 1.5rem 0', color: '#1f2937', fontSize: '1rem' }}>📋 Your Objectives (Context)</h3>
                    <div style={{ display: 'grid', gap: '2rem' }}>
                      {/* Personal Objectives */}
                      {objectives.filter(o => o.objectiveType === 'personal').length > 0 && (
                        <div>
                          <h4 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '0.95rem' }}>Personal Objectives</h4>
                          <div style={{ display: 'grid', gap: '1rem' }}>
                            {objectives.filter(o => o.objectiveType === 'personal').map((obj) => (
                              <div
                                key={obj.id}
                                style={{
                                  padding: '1rem',
                                  backgroundColor: '#fef3c7',
                                  borderRadius: '0.5rem',
                                  borderLeft: '4px solid #f59e0b',
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                  <div style={{ flex: 1 }}>
                                    <h5 style={{ margin: '0 0 0.5rem 0', color: '#1f2937', fontSize: '0.95rem' }}>{obj.title}</h5>
                                    <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>{obj.description}</p>
                                  </div>
                                  <div
                                    style={{
                                      padding: '0.25rem 0.75rem',
                                      backgroundColor: '#fcd34d',
                                      color: '#92400e',
                                      borderRadius: '0.25rem',
                                      fontSize: '0.75rem',
                                      fontWeight: '500',
                                      whiteSpace: 'nowrap',
                                      marginLeft: '1rem',
                                    }}
                                  >
                                    {obj.weight}%
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Department Objectives */}
                      {objectives.filter(o => o.objectiveType === 'department').length > 0 && (
                        <div>
                          <h4 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '0.95rem' }}>Department Objectives</h4>
                          <div style={{ display: 'grid', gap: '1rem' }}>
                            {objectives.filter(o => o.objectiveType === 'department').map((obj) => (
                              <div
                                key={obj.id}
                                style={{
                                  padding: '1rem',
                                  backgroundColor: '#d1fae5',
                                  borderRadius: '0.5rem',
                                  borderLeft: '4px solid #10b981',
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                  <div style={{ flex: 1 }}>
                                    <h5 style={{ margin: '0 0 0.5rem 0', color: '#1f2937', fontSize: '0.95rem' }}>{obj.title}</h5>
                                    <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>{obj.description}</p>
                                  </div>
                                  <div
                                    style={{
                                      padding: '0.25rem 0.75rem',
                                      backgroundColor: '#a7f3d0',
                                      color: '#065f46',
                                      borderRadius: '0.25rem',
                                      fontSize: '0.75rem',
                                      fontWeight: '500',
                                      whiteSpace: 'nowrap',
                                      marginLeft: '1rem',
                                    }}
                                  >
                                    {obj.weight}%
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Form Questions Section */}
                <h3 style={{ margin: '0 0 1.5rem 0', color: '#1f2937', fontSize: '1rem' }}>✍️ Your Self-Review Response</h3>

                <form
                  onSubmit={handleSubmit}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem',
                    opacity: isAlreadySubmitted ? 0.6 : 1,
                    pointerEvents: isAlreadySubmitted ? 'none' : 'auto',
                  }}
                >
                {/* Render Template-Based Questions or Fallback Form */}
                {currentTemplate && currentTemplate.questions.length > 0 ? (
                  <>
                    {currentTemplate.questions.map((question) => (
                      <div key={question.id}>
                        <label
                          style={{
                            display: 'block',
                            fontWeight: '600',
                            marginBottom: '0.5rem',
                            color: '#1f2937',
                          }}
                        >
                          {question.label}
                          {question.required && (
                            <span style={{ color: '#ef4444' }}>*</span>
                          )}
                        </label>
                        {question.helpText && (
                          <p
                            style={{
                              margin: '0 0 0.5rem 0',
                              color: '#6b7280',
                              fontSize: '0.875rem',
                            }}
                          >
                            {question.helpText}
                          </p>
                        )}
                        {renderFormField(question)}
                      </div>
                    ))}
                    
                    {/* Attachment Upload Section */}
                    <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '2px solid #e5e7eb' }}>
                      <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '0.95rem' }}>📎 Attach Supporting Documents</h3>
                      <p style={{ margin: '0 0 1rem 0', color: '#6b7280', fontSize: '0.875rem' }}>Upload any files to support your self-review (optional)</p>
                      <QuestionFileUpload
                        ownerType="review"
                        ownerId={draftId || employeeId || ''}
                        questionAttachments={attachmentIds}
                        onAttachmentsChange={setAttachmentIds}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Fallback: Original Static Form */}
                    {/* Narrative */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontWeight: '600',
                          marginBottom: '0.5rem',
                          color: '#1f2937',
                        }}
                      >
                        Overall Narrative{' '}
                        <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <textarea
                        value={formData.narrative}
                        onChange={(e) =>
                          handleInputChange('narrative', e.target.value)
                        }
                        placeholder="Provide an overview of your performance and contributions during this period..."
                        rows={4}
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.5rem',
                          fontFamily: 'inherit',
                          fontSize: '0.95rem',
                        }}
                      />
                    </div>

                    {/* Achievements */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontWeight: '600',
                          marginBottom: '0.5rem',
                          color: '#1f2937',
                        }}
                      >
                        Key Achievements{' '}
                        <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <textarea
                        value={formData.achievements}
                        onChange={(e) =>
                          handleInputChange('achievements', e.target.value)
                        }
                        placeholder="List your major accomplishments and successes during this period..."
                        rows={4}
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.5rem',
                          fontFamily: 'inherit',
                          fontSize: '0.95rem',
                        }}
                      />
                    </div>

                    {/* Challenges */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontWeight: '600',
                          marginBottom: '0.5rem',
                          color: '#1f2937',
                        }}
                      >
                        Challenges & Areas for Improvement
                      </label>
                      <textarea
                        value={formData.challenges}
                        onChange={(e) =>
                          handleInputChange('challenges', e.target.value)
                        }
                        placeholder="Describe any challenges you faced and areas where you would like to improve..."
                        rows={4}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.5rem',
                          fontFamily: 'inherit',
                          fontSize: '0.95rem',
                        }}
                      />
                    </div>

                    {/* Training Requests */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontWeight: '600',
                          marginBottom: '0.5rem',
                          color: '#1f2937',
                        }}
                      >
                        Training & Development Needs
                      </label>
                      <textarea
                        value={formData.trainingRequests}
                        onChange={(e) =>
                          handleInputChange(
                            'trainingRequests',
                            e.target.value
                          )
                        }
                        placeholder="Outline any training, certifications, or development programs you would like to pursue..."
                        rows={3}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.5rem',
                          fontFamily: 'inherit',
                          fontSize: '0.95rem',
                        }}
                      />
                    </div>

                    {/* Attachment Upload Section */}
                    <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '2px solid #e5e7eb' }}>
                      <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '0.95rem' }}>📎 Attach Supporting Documents</h3>
                      <p style={{ margin: '0 0 1rem 0', color: '#6b7280', fontSize: '0.875rem' }}>Upload any files to support your self-review (optional)</p>
                      <QuestionFileUpload
                        ownerType="review"
                        ownerId={draftId || employeeId || ''}
                        questionAttachments={attachmentIds}
                        onAttachmentsChange={setAttachmentIds}
                      />
                    </div>
                  </>
                )}

                {/* Action Buttons */}
                <div
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    justifyContent: 'flex-end',
                    marginTop: '1rem',
                    opacity: isAlreadySubmitted ? 0.5 : 1,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => navigate('/employee/dashboard')}
                    className={styles.viewButton}
                  >
                    Cancel
                  </button>
                  {!isAlreadySubmitted && (
                    <>
                      <button
                        type="button"
                        disabled={isSavingDraft || isSubmitting}
                        onClick={handleSaveAsDraft}
                        className={styles.primaryButton}
                        style={{ 
                          opacity: isSavingDraft || isSubmitting ? 0.6 : 1,
                          backgroundColor: '#6b7280',
                        }}
                      >
                        {isSavingDraft
                          ? 'Saving...'
                          : 'Save as Draft'}
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || isSavingDraft}
                        className={styles.primaryButton}
                        style={{ opacity: isSubmitting || isSavingDraft ? 0.6 : 1 }}
                      >
                        {isSubmitting
                          ? 'Submitting...'
                          : 'Submit Self-Review'}
                      </button>
                    </>
                  )}
                  {isAlreadySubmitted && (
                    <button
                      type="button"
                      onClick={() => navigate('/employee/cycle-history')}
                      className={styles.primaryButton}
                      style={{ backgroundColor: '#10b981' }}
                    >
                      View Submission History →
                    </button>
                  )}
                </div>
                </form>
              </>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
