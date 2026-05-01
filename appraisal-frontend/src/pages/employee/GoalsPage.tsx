/**
 * GoalsPage.tsx
 * Employee page to create self-objectives and view assigned department objectives
 */

import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { useObjectivesForActiveCycle, useCreateObjective, useDeleteObjective, useUpdateObjective, useSubmitObjective, useSubmitObjectivesBulk } from '../../api/hooks/useObjectivesApi';
import { useAllCycles } from '../../api/hooks/useCyclesApi';
import { useNotification } from '../../hooks/useNotification';
import styles from '../hr/hr.module.css';
import type { Objective } from '../../types/objective.types';

interface BulkObjectiveForm {
  title: string;
  description?: string;
  category: 'teaching' | 'research' | 'service' | 'admin' | 'other';
  weight?: number;
  targetValue?: number;
  unit?: string;
  dueDate?: string;
}

export const GoalsPage: React.FC = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const { data: cyclesResponse } = useAllCycles();

  const employeeId = user?.employee?.id;
  const { data: objectives, isLoading, refetch } = useObjectivesForActiveCycle(employeeId || '');

  const createObjectiveMutation = useCreateObjective();
  const deleteObjectiveMutation = useDeleteObjective();
  const updateObjectiveMutation = useUpdateObjective();
  const submitObjectiveMutation = useSubmitObjective();
  const submitBulkObjectivesMutation = useSubmitObjectivesBulk();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetValue: '',
    unit: '',
    weight: '',
  });

  const [selectedDepartmentObjectives, setSelectedDepartmentObjectives] = useState<string[]>([]);

  const [bulkObjectives, setBulkObjectives] = useState<BulkObjectiveForm[]>([
    {
      title: '',
      description: '',
      category: 'other',
    },
  ]);

  const cycles = cyclesResponse?.items || [];
  const activeCycle = cycles.find(c => c.status === 'active');

  // Separate objectives by type
  const departmentObjectives = objectives?.filter(obj => obj.objectiveType === 'department') || [];
  const selfObjectives = objectives?.filter(obj => obj.objectiveType === 'personal') || [];

  const handleCreateClick = () => {
    resetForm();
    setEditingId(null);
    setShowCreateModal(true);
  };

  const handleCreateBulkClick = () => {
    setBulkObjectives([
      {
        title: '',
        description: '',
        category: 'other',
      },
    ]);
    setShowBulkModal(true);
  };

  const handleEditClick = (objective: Objective) => {
    setFormData({
      title: objective.title,
      description: objective.description,
      targetValue: objective.targetValue?.toString() || '',
      unit: objective.unit || '',
      weight: objective.weight?.toString() || '',
    });
    setEditingId(objective.id);
    setShowCreateModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      targetValue: '',
      unit: '',
      weight: '',
    });
    setSelectedDepartmentObjectives([]);
  };

  const handleFormSubmit = async () => {
    if (!formData.title.trim()) {
      addNotification('Objective title is required', 'error');
      return;
    }

    if (!activeCycle?.id) {
      addNotification('No active appraisal cycle found', 'error');
      return;
    }

    try {
      if (editingId) {
        // Update existing objective
        await updateObjectiveMutation.mutateAsync({
          id: editingId,
          data: {
            title: formData.title,
            description: formData.description,
            targetValue: formData.targetValue ? parseFloat(formData.targetValue) : undefined,
            unit: formData.unit || undefined,
            weight: formData.weight ? parseFloat(formData.weight) : undefined,
          },
        });
        addNotification('Self-objective updated successfully', 'success');
      } else {
        // Submit new personal objective for HOD review
        const payload: any = {
          title: formData.title,
          category: 'other',
        };
        
        if (formData.description?.trim()) payload.description = formData.description;
        if (formData.targetValue) payload.targetValue = parseFloat(formData.targetValue);
        if (formData.unit?.trim()) payload.unit = formData.unit;
        if (formData.weight) payload.weight = parseFloat(formData.weight);
        if (selectedDepartmentObjectives.length > 0) payload.linkedDepartmentObjectiveIds = selectedDepartmentObjectives;

        console.log('📤 Submitting objective payload:', payload);
        await submitObjectiveMutation.mutateAsync(payload);
        addNotification('Self-objective submitted for HOD review', 'success');
      }

      setShowCreateModal(false);
      resetForm();
      setEditingId(null);
      await refetch();
    } catch (error) {
      addNotification('Failed to save objective', 'error');
      console.error('Error:', error);
    }
  };

  const handleBulkSubmit = async () => {
    // Validate that at least one objective has a title
    const validObjectives = bulkObjectives.filter(obj => obj.title.trim());
    if (validObjectives.length === 0) {
      addNotification('Please provide at least one objective with a title', 'error');
      return;
    }

    if (!activeCycle?.id) {
      addNotification('No active appraisal cycle found', 'error');
      return;
    }

    try {
      const objectivesToSubmit = validObjectives.map(obj => {
        const payload: any = {
          title: obj.title,
          category: obj.category || 'other',
        };
        
        if (obj.description?.trim()) payload.description = obj.description;
        if (obj.weight) payload.weight = parseFloat(obj.weight.toString());
        if (obj.targetValue) payload.targetValue = parseFloat(obj.targetValue.toString());
        if (obj.unit?.trim()) payload.unit = obj.unit;
        if (obj.dueDate?.trim()) payload.dueDate = obj.dueDate;
        
        return payload;
      });

      await submitBulkObjectivesMutation.mutateAsync({
        objectives: objectivesToSubmit,
      });

      addNotification(`${validObjectives.length} objectives submitted for HOD review`, 'success');
      setShowBulkModal(false);
      setBulkObjectives([{ title: '', description: '', category: 'other' }]);
      await refetch();
    } catch (error) {
      addNotification('Failed to submit objectives', 'error');
      console.error('Error:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this objective?')) return;

    try {
      await deleteObjectiveMutation.mutateAsync(id);
      addNotification('Objective deleted successfully', 'success');
      await refetch();
    } catch {
      addNotification('Failed to delete objective', 'error');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBulkObjectiveChange = (index: number, field: keyof BulkObjectiveForm, value: string | number | undefined) => {
    const updated = [...bulkObjectives];
    updated[index] = { ...updated[index], [field]: value };
    setBulkObjectives(updated);
  };

  const addBulkObjectiveField = () => {
    if (bulkObjectives.length < 10) {
      setBulkObjectives([
        ...bulkObjectives,
        { title: '', description: '', category: 'other' },
      ]);
    } else {
      addNotification('Maximum 10 objectives allowed', 'error');
    }
  };

  const removeBulkObjectiveField = (index: number) => {
    setBulkObjectives(bulkObjectives.filter((_, i) => i !== index));
  };

  const getStatusColor = (approvalStatus?: string): string => {
    switch (approvalStatus) {
      case 'draft':
        return '#f59e0b';
      case 'pending-approval':
        return '#3b82f6';
      case 'approved':
        return '#10b981';
      case 'revision-requested':
        return '#ef4444';
      case 'final':
        return '#059669';
      default:
        return '#6b7280';
    }
  };

  const getStatusLabel = (approvalStatus?: string): string => {
    if (!approvalStatus) return 'Unknown';
    return approvalStatus
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const ObjectiveCard = ({ objective, isDepartment }: { objective: Objective; isDepartment: boolean }) => (
    <div
      style={{
        padding: '1rem',
        backgroundColor: '#f9fafb',
        borderRadius: '0.5rem',
        borderLeft: `4px solid ${getStatusColor(objective.approvalStatus)}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'start',
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937' }}>
          {objective.title}
        </div>
        {objective.description && (
          <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
            {objective.description}
          </p>
        )}
        
        {/* Goal Locking Status - Professional Feature */}
        {objective.isLocked && (
          <div style={{
            marginTop: '0.5rem',
            padding: '0.5rem',
            backgroundColor: '#fef3c7',
            borderRadius: '0.25rem',
            border: '1px solid #fcd34d',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <span style={{ fontSize: '1rem' }}>🔒</span>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#92400e' }}>
                Locked Goal - Cannot Edit
              </div>
              {objective.lockedReason && (
                <div style={{ fontSize: '0.7rem', color: '#92400e', marginTop: '0.2rem' }}>
                  {objective.lockedReason}
                </div>
              )}
            </div>
          </div>
        )}
        
        {!isDepartment && objective.linkedDepartmentObjectiveIds && objective.linkedDepartmentObjectiveIds.length > 0 && (
          <div style={{
            marginTop: '0.5rem',
            padding: '0.5rem',
            backgroundColor: '#e0f2fe',
            borderRadius: '0.25rem',
            border: '1px solid #0ea5e9',
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#0c4a6e' }}>
              Supports Department Goals:
            </div>
            <div style={{ fontSize: '0.875rem', color: '#0c4a6e', marginTop: '0.25rem' }}>
              {objective.linkedDepartmentObjectiveIds.length} department objective{objective.linkedDepartmentObjectiveIds.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}
        {!isDepartment && objective.approvalStatus === 'revision-requested' && objective.approvalComment && (
          <div style={{
            marginTop: '0.75rem',
            padding: '0.75rem',
            backgroundColor: '#fee2e2',
            borderRadius: '0.375rem',
            borderLeft: '3px solid #ef4444',
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#991b1b' }}>
              HOD Feedback:
            </div>
            <div style={{ fontSize: '0.875rem', color: '#7f1d1d', marginTop: '0.25rem' }}>
              {objective.approvalComment}
            </div>
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: '500' }}>Status</div>
            <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '0.25rem 0.75rem',
                  backgroundColor: `${getStatusColor(objective.approvalStatus)}20`,
                  color: getStatusColor(objective.approvalStatus),
                  borderRadius: '0.25rem',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                }}
              >
                {getStatusLabel(objective.approvalStatus)}
              </span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: '500' }}>Weight</div>
            <div style={{ fontSize: '0.875rem', color: '#1f2937', marginTop: '0.25rem' }}>
              {objective.weight ? `${objective.weight}%` : 'N/A'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: '500' }}>Target</div>
            <div style={{ fontSize: '0.875rem', color: '#1f2937', marginTop: '0.25rem' }}>
              {objective.targetValue ? `${objective.targetValue}${objective.unit ? ` ${objective.unit}` : ''}` : 'N/A'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: '500' }}>Progress</div>
            <div style={{ fontSize: '0.875rem', color: '#1f2937', marginTop: '0.25rem' }}>
              {objective.actualValue && objective.targetValue
                ? `${((objective.actualValue / objective.targetValue) * 100).toFixed(0)}%`
                : '-'}
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
        {!isDepartment && !objective.isLocked && (objective.approvalStatus === 'draft' || objective.approvalStatus === 'revision-requested') && (
          <>
            <button
              onClick={() => handleEditClick(objective)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: '600',
              }}
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(objective.id)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: '600',
              }}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>My Goals & Objectives</h1>
            <p>Create personal objectives and view assigned department objectives for the current appraisal cycle</p>
            {activeCycle && (
              <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                Current Cycle: <strong>{activeCycle.name}</strong>
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              className={styles.primaryButton}
              onClick={handleCreateBulkClick}
              disabled={!activeCycle}
              title={!activeCycle ? 'No active appraisal cycle' : 'Create multiple objectives at once'}
              style={{
                backgroundColor: '#8b5cf6',
              }}
            >
              + Create Multiple Objectives
            </button>
            <button
              className={styles.primaryButton}
              onClick={handleCreateClick}
              disabled={!activeCycle}
              title={!activeCycle ? 'No active appraisal cycle' : 'Create a single objective'}
            >
              + Create Single Objective
            </button>
          </div>
        </div>

        {/* Self-Objectives Section */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>
              My Self-Objectives ({selfObjectives.length})
            </h2>
          </CardHeader>
          <CardBody>
            {isLoading ? (
              <div className={styles.loadingState}>
                <p>Loading objectives...</p>
              </div>
            ) : selfObjectives.length > 0 ? (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {selfObjectives.map((objective) => (
                  <ObjectiveCard key={objective.id} objective={objective} isDepartment={false} />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
                <p style={{ color: '#6b7280' }}>
                  No self-objectives yet. Create one to outline your goals for this cycle.
                </p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Department Objectives Section */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>
              Department Objectives ({departmentObjectives.length})
            </h2>
          </CardHeader>
          <CardBody>
            {isLoading ? (
              <div className={styles.loadingState}>
                <p>Loading objectives...</p>
              </div>
            ) : departmentObjectives.length > 0 ? (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {departmentObjectives.map((objective) => (
                  <ObjectiveCard key={objective.id} objective={objective} isDepartment={true} />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
                <p style={{ color: '#6b7280' }}>
                  No department objectives assigned yet. Your HOD will create them for your department.
                </p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Create/Edit Single Objective Modal */}
        {showCreateModal && (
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
            onClick={() => setShowCreateModal(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <Card
                style={{
                  width: '90%',
                  maxWidth: '600px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                }}
              >
                <CardHeader>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>
                    {editingId ? 'Edit' : 'Create'} Self-Objective
                  </h2>
                </CardHeader>
                <CardBody>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Objective Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Improve coding skills in TypeScript"
                      style={{
                        marginTop: '0.5rem',
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        fontSize: '0.95rem',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Provide details about what you want to achieve..."
                      style={{
                        marginTop: '0.5rem',
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        fontSize: '0.95rem',
                        minHeight: '100px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '1rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Target Value
                      </label>
                      <input
                        type="number"
                        name="targetValue"
                        value={formData.targetValue}
                        onChange={handleInputChange}
                        placeholder="e.g., 95"
                        style={{
                          marginTop: '0.5rem',
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          fontSize: '0.95rem',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Unit
                      </label>
                      <input
                        type="text"
                        name="unit"
                        value={formData.unit}
                        onChange={handleInputChange}
                        placeholder="e.g., %, hours, projects"
                        style={{
                          marginTop: '0.5rem',
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          fontSize: '0.95rem',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Weight (%)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      placeholder="e.g., 20"
                      min="0"
                      max="100"
                      style={{
                        marginTop: '0.5rem',
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        fontSize: '0.95rem',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  {/* Department Objectives Selection */}
                  {departmentObjectives.length > 0 && !editingId && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Link to Department Objectives (Optional)
                      </label>
                      <p style={{ color: '#6b7280', fontSize: '0.75rem', margin: '0.25rem 0 0.5rem 0' }}>
                        Select department objectives that this personal goal supports
                      </p>
                      <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #d1d5db', borderRadius: '0.375rem', padding: '0.5rem' }}>
                        {departmentObjectives.map((deptObj) => (
                          <label key={deptObj.id} style={{ display: 'block', marginBottom: '0.5rem', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={selectedDepartmentObjectives.includes(deptObj.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedDepartmentObjectives([...selectedDepartmentObjectives, deptObj.id]);
                                } else {
                                  setSelectedDepartmentObjectives(selectedDepartmentObjectives.filter(id => id !== deptObj.id));
                                }
                              }}
                              style={{ marginRight: '0.5rem' }}
                            />
                            <span style={{ fontSize: '0.875rem', color: '#1f2937' }}>
                              {deptObj.title}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => {
                        setShowCreateModal(false);
                        resetForm();
                        setEditingId(null);
                      }}
                      style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#6b7280',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleFormSubmit}
                      disabled={createObjectiveMutation.isPending || updateObjectiveMutation.isPending || submitObjectiveMutation.isPending}
                      style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        opacity: createObjectiveMutation.isPending || updateObjectiveMutation.isPending || submitObjectiveMutation.isPending ? 0.7 : 1,
                      }}
                    >
                      {editingId ? '✓ Update Objective' : '+ Submit Objective'}
                    </button>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        )}

        {/* Create Multiple Objectives Modal */}
        {showBulkModal && (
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
            onClick={() => setShowBulkModal(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <Card
                style={{
                  width: '90%',
                  maxWidth: '700px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                }}
              >
                <CardHeader>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>
                    Create Multiple Objectives ({bulkObjectives.filter(o => o.title.trim()).length}/10)
                  </h2>
                  <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                    Add up to 10 objectives and submit them together for HOD review
                  </p>
                </CardHeader>
                <CardBody>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxHeight: '500px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                    {bulkObjectives.map((obj, index) => (
                      <div
                        key={index}
                        style={{
                          padding: '1rem',
                          backgroundColor: '#f9fafb',
                          borderRadius: '0.375rem',
                          border: '1px solid #e5e7eb',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <h4 style={{ margin: 0, color: '#1f2937' }}>Objective {index + 1}</h4>
                          {bulkObjectives.length > 1 && (
                            <button
                              onClick={() => removeBulkObjectiveField(index)}
                              style={{
                                padding: '0.25rem 0.75rem',
                                backgroundColor: '#fee2e2',
                                color: '#dc2626',
                                border: 'none',
                                borderRadius: '0.25rem',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                              }}
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                            Title *
                          </label>
                          <input
                            type="text"
                            value={obj.title}
                            onChange={(e) => handleBulkObjectiveChange(index, 'title', e.target.value)}
                            placeholder="e.g., Improve team collaboration"
                            style={{
                              marginTop: '0.25rem',
                              width: '100%',
                              padding: '0.5rem',
                              border: '1px solid #d1d5db',
                              borderRadius: '0.25rem',
                              fontSize: '0.875rem',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                            Description
                          </label>
                          <textarea
                            value={obj.description || ''}
                            onChange={(e) => handleBulkObjectiveChange(index, 'description', e.target.value)}
                            placeholder="Brief description..."
                            style={{
                              marginTop: '0.25rem',
                              width: '100%',
                              padding: '0.5rem',
                              border: '1px solid #d1d5db',
                              borderRadius: '0.25rem',
                              fontSize: '0.875rem',
                              minHeight: '60px',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                          <div>
                            <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                              Target Value
                            </label>
                            <input
                              type="number"
                              value={obj.targetValue || ''}
                              onChange={(e) => handleBulkObjectiveChange(index, 'targetValue', e.target.value ? parseFloat(e.target.value) : undefined)}
                              placeholder="e.g., 95"
                              style={{
                                marginTop: '0.25rem',
                                width: '100%',
                                padding: '0.5rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '0.25rem',
                                fontSize: '0.875rem',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>
                          <div>
                            <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                              Unit
                            </label>
                            <input
                              type="text"
                              value={obj.unit || ''}
                              onChange={(e) => handleBulkObjectiveChange(index, 'unit', e.target.value)}
                              placeholder="e.g., %, hours"
                              style={{
                                marginTop: '0.25rem',
                                width: '100%',
                                padding: '0.5rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '0.25rem',
                                fontSize: '0.875rem',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                            Weight (%)
                          </label>
                          <input
                            type="number"
                            value={obj.weight || ''}
                            onChange={(e) => handleBulkObjectiveChange(index, 'weight', e.target.value ? parseFloat(e.target.value) : undefined)}
                            placeholder="e.g., 20"
                            min="0"
                            max="100"
                            style={{
                              marginTop: '0.25rem',
                              width: '100%',
                              padding: '0.5rem',
                              border: '1px solid #d1d5db',
                              borderRadius: '0.25rem',
                              fontSize: '0.875rem',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'space-between' }}>
                    <button
                      onClick={addBulkObjectiveField}
                      disabled={bulkObjectives.length >= 10}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#8b5cf6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: bulkObjectives.length >= 10 ? 'not-allowed' : 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        opacity: bulkObjectives.length >= 10 ? 0.5 : 1,
                      }}
                    >
                      + Add Another Objective
                    </button>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button
                        onClick={() => setShowBulkModal(false)}
                        style={{
                          padding: '0.5rem 1.5rem',
                          backgroundColor: '#6b7280',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '600',
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleBulkSubmit}
                        disabled={submitBulkObjectivesMutation.isPending}
                        style={{
                          padding: '0.5rem 1.5rem',
                          backgroundColor: '#10b981',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '600',
                          opacity: submitBulkObjectivesMutation.isPending ? 0.7 : 1,
                        }}
                      >
                        {submitBulkObjectivesMutation.isPending ? 'Submitting...' : '✓ Submit All Objectives'}
                      </button>
                    </div>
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
