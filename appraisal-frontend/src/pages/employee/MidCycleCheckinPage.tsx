import React, { useState, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useActiveCycleForHod } from '../../hooks/useHod';
import {
  useGetEmployeeCheckins,
  useCreateCheckin,
  useUpdateCheckin,
} from '../../hooks/useCheckins';
import { useGetFormTemplatesByCycle } from '../../api/hooks/useFormTemplatesApi';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import styles from './MidCycleCheckinPage.module.css';
import type { MidCycleCheckin } from '../../types/checkin.types';
import { useNotification } from '../../hooks/useNotification';

// Helper to format date
const formatDateShort = (date: Date | string): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

interface CheckinForm {
  employeeProgress: string;
  challenges: string;
  supportNeeded: string;
}

// Simple Button component
interface ButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary';
}

const SimpleButton: React.FC<ButtonProps> = ({
  onClick,
  disabled,
  children,
  className,
  variant = 'primary',
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={className}
    style={{
      padding: '0.75rem 1.5rem',
      borderRadius: '0.375rem',
      fontWeight: 600,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.6 : 1,
      backgroundColor: variant === 'primary' ? '#3b82f6' : '#f3f4f6',
      color: variant === 'primary' ? 'white' : '#374151',
      border: variant === 'primary' ? 'none' : '1px solid #e5e7eb',
      transition: 'background-color 0.2s',
    }}
  >
    {children}
  </button>
);

const MidCycleCheckinPage: React.FC = () => {
  const { user } = useAuth();
  const { data: activeCycle } = useActiveCycleForHod();
  const { addNotification } = useNotification();

  const [showForm, setShowForm] = useState(false);
  const [isEditingId, setIsEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CheckinForm>({
    employeeProgress: '',
    challenges: '',
    supportNeeded: '',
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [dynamicFormData, setDynamicFormData] = useState<Record<string, any>>({});

  // Get employee's check-ins
  const { data: checkins = [], isLoading } = useGetEmployeeCheckins(
    user?.id || '',
    activeCycle?.id || '',
  );

  // Get form templates for the active cycle
  const { data: templates, isLoading: templatesLoading } = useGetFormTemplatesByCycle(
    activeCycle?.id || null,
  );
  const currentTemplate = templates && templates.length > 0 ? templates[0] : null;

  const createMutation = useCreateCheckin();
  const updateMutation = useUpdateCheckin();

  // Calculate statistics
  const stats = useMemo(() => {
    const checkinsData = (checkins || []) as unknown[];
    return {
      total: checkinsData.length,
      completed: checkinsData.filter((c: unknown) => {
        const checkin = c as MidCycleCheckin;
        return checkin.status === 'completed';
      }).length,
      pending: checkinsData.filter((c: unknown) => {
        const checkin = c as MidCycleCheckin;
        return checkin.status === 'scheduled';
      }).length,
      postponed: checkinsData.filter((c: unknown) => {
        const checkin = c as MidCycleCheckin;
        return checkin.status === 'postponed';
      }).length,
    };
  }, [checkins]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDynamicFieldChange = (fieldId: string, value: any) => {
    setDynamicFormData((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderFormField = (question: any) => {
    const value = dynamicFormData[question.id] || '';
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
      case 'radio':
        return (
          <div key={question.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {question.options?.map((opt: string) => (
              <label
                key={opt}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name={question.id}
                  value={opt}
                  checked={value === opt}
                  onChange={() => handleDynamicFieldChange(question.id, opt)}
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        );
      default:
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

  const handleSubmitCheckin = async () => {
    if (!user || !activeCycle) {
      addNotification('Missing required information', 'error');
      return;
    }

    // Validate required template fields if using template
    if (currentTemplate && currentTemplate.questions.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const requiredQuestions = currentTemplate.questions.filter((q: any) => q.required);
      for (const q of requiredQuestions) {
        if (!dynamicFormData[q.id]) {
          addNotification(`Please fill in: ${q.label}`, 'error');
          return;
        }
      }
    } else {
      // Fallback form validation
      if (!formData.employeeProgress.trim()) {
        addNotification('Please enter your progress', 'error');
        return;
      }
    }

    try {
      if (isEditingId) {
        // Update existing check-in
        await updateMutation.mutateAsync({
          checkinId: isEditingId,
          updates: {
            employeeProgress: formData.employeeProgress,
            challenges: formData.challenges,
            supportNeeded: formData.supportNeeded,
            formResponses: Object.keys(dynamicFormData).length > 0 ? dynamicFormData : undefined,
            completedDate: new Date(),
            status: 'completed',
          },
        });
        addNotification('Check-in updated successfully', 'success');
        setIsEditingId(null);
      } else {
        // Create new check-in
        const hodId = user?.employee?.department?.hod?.id;
        if (!hodId) {
          addNotification('Unable to find your department HOD. Please contact HR.', 'error');
          return;
        }

        await createMutation.mutateAsync({
          employeeId: user.id,
          cycleId: activeCycle.id,
          hodId: hodId,
          employeeProgress: formData.employeeProgress,
          challenges: formData.challenges,
          supportNeeded: formData.supportNeeded,
          formResponses: Object.keys(dynamicFormData).length > 0 ? dynamicFormData : undefined,
          isOfficial: true,
          scheduledDate: new Date(),
        });
        addNotification('Check-in submitted successfully', 'success');
      }

      // Reset form
      setFormData({
        employeeProgress: '',
        challenges: '',
        supportNeeded: '',
      });
      setDynamicFormData({});
      setShowForm(false);
    } catch (error) {
      const errorMsg =
        typeof error === 'object' &&
        error !== null &&
        'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : 'Failed to submit check-in';
      addNotification(errorMsg || 'Failed to submit check-in', 'error');
    }
  };

  const handleEditCheckin = (checkin: MidCycleCheckin) => {
    setFormData({
      employeeProgress: checkin.employeeProgress || '',
      challenges: checkin.challenges || '',
      supportNeeded: checkin.supportNeeded || '',
    });
    // Load dynamic form data (formResponses) if it exists
    if (checkin.formResponses && Object.keys(checkin.formResponses).length > 0) {
      setDynamicFormData(checkin.formResponses);
    } else {
      setDynamicFormData({});
    }
    setIsEditingId(checkin.id);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setFormData({
      employeeProgress: '',
      challenges: '',
      supportNeeded: '',
    });
    setDynamicFormData({});
    setIsEditingId(null);
    setShowForm(false);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <p>Loading check-ins...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Mid-Cycle Check-In</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Record your mid-cycle progress conversation with your manager
          </p>
        </div>

        {/* Statistics Cards */}
        <div className={styles.statsGrid}>
          <Card>
            <CardBody>
              <div className={styles.statBox}>
                <div className={styles.statValue}>{stats.total}</div>
                <div className={styles.statLabel}>Total Check-ins</div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className={styles.statBox}>
                <div className={styles.statValue} style={{ color: '#10b981' }}>
                  {stats.completed}
                </div>
                <div className={styles.statLabel}>Completed</div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className={styles.statBox}>
                <div className={styles.statValue} style={{ color: '#f59e0b' }}>
                  {stats.pending}
                </div>
                <div className={styles.statLabel}>Pending</div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Submit Form */}
        {showForm && (
          <Card style={{ marginBottom: '2rem' }}>
            <CardHeader>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>
                {isEditingId ? 'Edit Check-In' : 'Submit New Check-In'}
              </h3>
              {currentTemplate && currentTemplate.description && (
                <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                  {currentTemplate.description}
                </p>
              )}
            </CardHeader>
            <CardBody>
              {templatesLoading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <p>Loading form template...</p>
                </div>
              ) : (
                <>
                  {/* Render Template-Based Questions or Fallback Form */}
                  {currentTemplate && currentTemplate.questions.length > 0 ? (
                    <form
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.5rem',
                      }}
                    >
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

                      <div className={styles.formActions}>
                        <SimpleButton
                          onClick={handleSubmitCheckin}
                          disabled={createMutation.isPending || updateMutation.isPending}
                        >
                          {createMutation.isPending || updateMutation.isPending
                            ? 'Submitting...'
                            : isEditingId
                              ? 'Update Check-In'
                              : 'Submit Check-In'}
                        </SimpleButton>
                        <SimpleButton
                          onClick={handleCancelEdit}
                          variant="secondary"
                          disabled={createMutation.isPending || updateMutation.isPending}
                        >
                          Cancel
                        </SimpleButton>
                      </div>
                    </form>
                  ) : (
                    <>
                      {/* Fallback: Default Form */}
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Progress & Accomplishments *</label>
                        <textarea
                          name="employeeProgress"
                          value={formData.employeeProgress}
                          onChange={handleInputChange}
                          placeholder="Describe what you have accomplished so far in this cycle..."
                          className={styles.textarea}
                          rows={4}
                        />
                        <p className={styles.hint}>What goals or milestones have you achieved?</p>
                      </div>

                      <div className={styles.formGroup}>
                        <label className={styles.label}>Challenges & Obstacles</label>
                        <textarea
                          name="challenges"
                          value={formData.challenges}
                          onChange={handleInputChange}
                          placeholder="Describe any obstacles or difficulties you've encountered..."
                          className={styles.textarea}
                          rows={4}
                        />
                        <p className={styles.hint}>What are blocking your progress? (optional)</p>
                      </div>

                      <div className={styles.formGroup}>
                        <label className={styles.label}>Support Needed</label>
                        <textarea
                          name="supportNeeded"
                          value={formData.supportNeeded}
                          onChange={handleInputChange}
                          placeholder="What support or resources do you need from your manager..."
                          className={styles.textarea}
                          rows={4}
                        />
                        <p className={styles.hint}>How can your manager support you? (optional)</p>
                      </div>

                      <div className={styles.formActions}>
                        <SimpleButton
                          onClick={handleSubmitCheckin}
                          disabled={createMutation.isPending || updateMutation.isPending}
                        >
                          {createMutation.isPending || updateMutation.isPending
                            ? 'Submitting...'
                            : isEditingId
                              ? 'Update Check-In'
                              : 'Submit Check-In'}
                        </SimpleButton>
                        <SimpleButton
                          onClick={handleCancelEdit}
                          variant="secondary"
                          disabled={createMutation.isPending || updateMutation.isPending}
                        >
                          Cancel
                        </SimpleButton>
                      </div>
                    </>
                  )}
                </>
              )}
            </CardBody>
          </Card>
        )}

        {/* Submit Button */}
        {!showForm && (
          <div style={{ marginBottom: '2rem' }}>
            <SimpleButton onClick={() => setShowForm(true)}>
              + Submit New Check-In
            </SimpleButton>
          </div>
        )}

        {/* Check-ins List */}
        <Card>
          <CardHeader>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>
              Your Check-Ins {activeCycle && `(${activeCycle.name})`}
            </h3>
          </CardHeader>
          <CardBody>
            {checkins.length === 0 ? (
              <p className={styles.emptyState}>No check-ins yet. Submit your first check-in above.</p>
            ) : (
              <div className={styles.checkinsGrid}>
                {(checkins as unknown[]).map((checkinItem: unknown) => {
                  const checkin = checkinItem as MidCycleCheckin;
                  return (
                    <Card key={checkin.id} className={styles.checkinCard}>
                      <CardBody>
                        <div className={styles.checkinHeader}>
                          <div className={styles.checkinStatus}>
                            <span className={`${styles.badge} ${styles[`badge-${checkin.status}`]}`}>
                              {checkin.status.charAt(0).toUpperCase() + checkin.status.slice(1)}
                            </span>
                          </div>
                          <div className={styles.checkinDate}>
                            {checkin.completedDate
                              ? formatDateShort(new Date(checkin.completedDate))
                              : 'Pending'}
                          </div>
                        </div>

                        <div className={styles.checkinContent}>
                          <div className={styles.section}>
                            <h4 className={styles.sectionTitle}>Progress</h4>
                            <p className={styles.sectionText}>
                              {checkin.employeeProgress || 'No progress recorded'}
                            </p>
                          </div>

                          {checkin.challenges && (
                            <div className={styles.section}>
                              <h4 className={styles.sectionTitle}>Challenges</h4>
                              <p className={styles.sectionText}>{checkin.challenges}</p>
                            </div>
                          )}

                          {checkin.supportNeeded && (
                            <div className={styles.section}>
                              <h4 className={styles.sectionTitle}>Support Needed</h4>
                              <p className={styles.sectionText}>{checkin.supportNeeded}</p>
                            </div>
                          )}

                          {checkin.hodFeedback && (
                            <div className={styles.section} style={{ backgroundColor: '#f0f9ff' }}>
                              <h4 className={styles.sectionTitle}>Manager Feedback</h4>
                              <p className={styles.sectionText}>{checkin.hodFeedback}</p>
                            </div>
                          )}

                          {checkin.adjustmentsDiscussed && (
                            <div className={styles.section} style={{ backgroundColor: '#f0fdf4' }}>
                              <h4 className={styles.sectionTitle}>Goal Adjustments</h4>
                              <p className={styles.sectionText}>{checkin.adjustmentsDiscussed}</p>
                            </div>
                          )}
                        </div>

                        {checkin.status !== 'completed' && (
                          <div className={styles.checkinActions}>
                            <SimpleButton
                              variant="secondary"
                              onClick={() => handleEditCheckin(checkin)}
                            >
                              Edit
                            </SimpleButton>
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};

export default MidCycleCheckinPage;
