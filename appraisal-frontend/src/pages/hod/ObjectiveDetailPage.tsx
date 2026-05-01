/**
 * ObjectiveDetailPage.tsx
 * Page for viewing and managing individual objectives (both personal and department)
 * Allows admins to approve/activate draft objectives
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import { useAuth } from '../../hooks/useAuth';
import { useObjectiveById, useUpdateObjective } from '../../api/hooks/useObjectivesApi';
import styles from './hod.module.css';

export const ObjectiveDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const { user } = useAuth();

  const { data: objective, isLoading, error, refetch } = useObjectiveById(id!);
  const updateObjectiveMutation = useUpdateObjective();

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    targetValue: '',
    unit: '',
    weight: '',
  });

  const getStatusColor = (approvalStatus?: string): string => {
    switch (approvalStatus) {
      case 'draft':
        return '#f59e0b';
      case 'pending-approval':
        return '#3b82f6';
      case 'approved':
        return '#10b981';
      case 'final':
        return '#059669';
      case 'revision-requested':
        return '#ef4444';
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

  const handleActivateObjective = async () => {
    if (!objective) return;

    try {
      await updateObjectiveMutation.mutateAsync({
        id: objective.id,
        data: {
          approvalStatus: 'approved' as const,
        },
      });
      addNotification('Objective activated successfully', 'success');
      await refetch();
    } catch (error) {
      addNotification('Failed to activate objective', 'error');
      console.error('Error activating objective:', error);
    }
  };

  const handleSaveChanges = async () => {
    if (!objective) return;

    try {
      await updateObjectiveMutation.mutateAsync({
        id: objective.id,
        data: {
          title: editForm.title,
          description: editForm.description,
          targetValue: editForm.targetValue ? parseFloat(editForm.targetValue) : undefined,
          unit: editForm.unit || undefined,
          weight: editForm.weight ? parseFloat(editForm.weight) : undefined,
        },
      });
      addNotification('Objective updated successfully', 'success');
      setIsEditing(false);
      await refetch();
    } catch (error) {
      addNotification('Failed to update objective', 'error');
      console.error('Error updating objective:', error);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    if (objective) {
      setEditForm({
        title: objective.title,
        description: objective.description || '',
        targetValue: objective.targetValue?.toString() || '',
        unit: objective.unit || '',
        weight: objective.weight?.toString() || '',
      });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const canEdit = user?.role?.name === 'ADMIN' || user?.role?.name === 'HOD';
  const isDraft = objective?.approvalStatus === 'draft';
  
  // HOD can activate their own department objectives, ADMIN can activate any
  const canActivate = user?.role?.name === 'ADMIN' || 
    (user?.role?.name === 'HOD' && objective?.objectiveType === 'department');
  
  // Debug logging
  useEffect(() => {
    console.log('User:', user);
    console.log('Objective:', objective);
    console.log('canEdit:', canEdit, 'canActivate:', canActivate, 'isDraft:', isDraft);
  }, [user, objective, canEdit, canActivate, isDraft]);

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.loadingState}>
            <p>Loading objective details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !objective) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.emptyState}>
            <p>⚠️ Objective not found</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
              The objective you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <button
              className={styles.primaryButton}
              onClick={() => navigate(-1)}
              style={{ marginTop: '1rem' }}
            >
              Go Back
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Objective Details</h1>
            <p>
              {objective.objectiveType === 'department' ? 'Department' : 'Personal'} Objective
              {objective.employee && ` • ${objective.employee.firstName} ${objective.employee.lastName}`}
              {objective.department && ` • ${objective.department.name}`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {isDraft && (
              <button
                className={styles.primaryButton}
                onClick={handleActivateObjective}
                disabled={updateObjectiveMutation.isPending}
              >
                ✓ Activate
              </button>
            )}
            {!isEditing && (
              <button
                className={styles.secondaryButton}
                onClick={() => {
                  if (objective) {
                    setEditForm({
                      title: objective.title,
                      description: objective.description || '',
                      targetValue: objective.targetValue?.toString() || '',
                      unit: objective.unit || '',
                      weight: objective.weight?.toString() || '',
                    });
                  }
                  setIsEditing(true);
                }}
              >
                ✏️ Edit
              </button>
            )}
            <button
              className={styles.deleteButton}
              onClick={() => navigate(-1)}
              style={{ background: '#6b7280' }}
            >
              ← Back
            </button>
          </div>
        </div>

        {/* Objective Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          {/* Main Content */}
          <div>
            <Card>
              <CardHeader>
                <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>
                  Objective Information
                </h2>
              </CardHeader>
              <CardBody>
                {isEditing ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Title *
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={editForm.title}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>

                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={editForm.description}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{
                          marginTop: '0.5rem',
                          width: '100%',
                          minHeight: '100px',
                          resize: 'vertical',
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                          Target Value
                        </label>
                        <input
                          type="number"
                          name="targetValue"
                          value={editForm.targetValue}
                          onChange={handleInputChange}
                          className={styles.searchInput}
                          style={{ marginTop: '0.5rem', width: '100%' }}
                        />
                      </div>
                      <div>
                        <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                          Unit
                        </label>
                        <input
                          type="text"
                          name="unit"
                          value={editForm.unit}
                          onChange={handleInputChange}
                          className={styles.searchInput}
                          style={{ marginTop: '0.5rem', width: '100%' }}
                        />
                      </div>
                      <div>
                        <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                          Weight (%)
                        </label>
                        <input
                          type="number"
                          name="weight"
                          value={editForm.weight}
                          onChange={handleInputChange}
                          className={styles.searchInput}
                          style={{ marginTop: '0.5rem', width: '100%' }}
                          min="0"
                          max="100"
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                      <button
                        className={styles.deleteButton}
                        onClick={handleCancelEdit}
                        style={{ background: '#6b7280' }}
                      >
                        Cancel
                      </button>
                      <button
                        className={styles.primaryButton}
                        onClick={handleSaveChanges}
                        disabled={updateObjectiveMutation.isPending}
                      >
                        {updateObjectiveMutation.isPending ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                        Title
                      </h3>
                      <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                        {objective.title}
                      </p>
                    </div>

                    {objective.description && (
                      <div>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                          Description
                        </h3>
                        <p style={{ margin: 0, fontSize: '1rem', color: '#374151', lineHeight: '1.5' }}>
                          {objective.description}
                        </p>
                      </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                      {objective.targetValue && (
                        <div>
                          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                            Target
                          </h3>
                          <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                            {objective.targetValue}
                            {objective.unit && ` ${objective.unit}`}
                          </p>
                        </div>
                      )}

                      {objective.weight && (
                        <div>
                          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                            Weight
                          </h3>
                          <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                            {objective.weight}%
                          </p>
                        </div>
                      )}

                      <div>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                          Category
                        </h3>
                        <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                          {objective.category || 'Other'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Sidebar */}
          <div>
            <Card>
              <CardHeader>
                <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>
                  Status & Details
                </h2>
              </CardHeader>
              <CardBody>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                      Status
                    </h3>
                    <span
                      className={styles.statusBadge}
                      style={{
                        backgroundColor: `${getStatusColor(objective.approvalStatus)}20`,
                        color: getStatusColor(objective.approvalStatus),
                      }}
                    >
                      {getStatusLabel(objective.approvalStatus)}
                    </span>
                  </div>

                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                      Type
                    </h3>
                    <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                      {objective.objectiveType === 'department' ? 'Department Objective' : 'Personal Objective'}
                    </p>
                  </div>

                  {objective.employee && (
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                        Employee
                      </h3>
                      <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                        {objective.employee.firstName} {objective.employee.lastName}
                      </p>
                    </div>
                  )}

                  {objective.department && (
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                        Department
                      </h3>
                      <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                        {objective.department.name}
                      </p>
                    </div>
                  )}

                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                      Created
                    </h3>
                    <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                      {new Date(objective.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {objective.dueDate && (
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1f2937' }}>
                        Due Date
                      </h3>
                      <p style={{ margin: 0, fontSize: '1rem', color: '#374151' }}>
                        {new Date(objective.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};