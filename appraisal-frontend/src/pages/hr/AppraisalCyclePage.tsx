/**
 * AppraisalCyclePage.tsx
 * HR page for managing appraisal cycles with faculty and department selection
 */

import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody, CardFooter } from '../../components/ui/Card';
import { FormBuilder } from '../../components/forms/FormBuilder';
import { useNotification } from '../../hooks/useNotification';
import {
  useAllCycles,
  useCreateCycle,
  useUpdateCycle,
  useDeleteCycle,
  useActivateCycle,
  useCloseCycle,
} from '../../api/hooks/useCyclesApi';
import { useCreateFormTemplate } from '../../api/hooks/useFormTemplatesApi';
import { useFaculties } from '../../api/hooks/useFacultyApi';
import { useDepartments } from '../../hooks/useDepartments';
import styles from './hr.module.css';
import type { AppraisalCycle, Faculty } from '../../types/appraisal-cycle.types';
import type { FormTemplate } from '../../types/form-template.types';

export const AppraisalCyclePage = () => {
  const { addNotification } = useNotification();
  const { data: cyclesResponse, isLoading: cyclesLoading } = useAllCycles();
  const { data: facultiesData } = useFaculties();
  const { data: departmentsData } = useDepartments();

  const createCycleMutation = useCreateCycle();
  const updateCycleMutation = useUpdateCycle();
  const deleteCycleMutation = useDeleteCycle();
  const activateCycleMutation = useActivateCycle();
  const closeCycleMutation = useCloseCycle();
  const createFormTemplateMutation = useCreateFormTemplate();

  const [selectedCycle, setSelectedCycle] = useState<AppraisalCycle | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFormBuilder, setShowFormBuilder] = useState(false);
  const [currentCycleForTemplate, setCurrentCycleForTemplate] = useState<AppraisalCycle | null>(null);
  const [editingCycle, setEditingCycle] = useState<AppraisalCycle | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    selfReviewDeadline: '',
    managerReviewDeadline: '',
    appealDeadline: '',
    departmentIds: [] as string[],
    facultyIds: [] as string[],
  });

  const cycles = cyclesResponse?.items || [];
  const faculties = facultiesData?.data || [];
  const departments = departmentsData || [];

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'active':
        return '#10b981';
      case 'draft':
        return '#f59e0b';
      case 'closed':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const getStatusLabel = (status: string): string => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const handleCreateCycle = () => {
    setFormData({
      name: '',
      startDate: '',
      endDate: '',
      selfReviewDeadline: '',
      managerReviewDeadline: '',
      appealDeadline: '',
      departmentIds: [],
      facultyIds: [],
    });
    setShowCreateModal(true);
  };

  const handleViewDetails = (cycle: AppraisalCycle) => {
    setSelectedCycle(cycle);
  };

  const handleCloseModal = () => {
    setSelectedCycle(null);
    setShowCreateModal(false);
    setShowEditModal(false);
    setShowFormBuilder(false);
    setCurrentCycleForTemplate(null);
    setEditingCycle(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDepartmentToggle = (deptId: string) => {
    setFormData((prev) => ({
      ...prev,
      departmentIds: prev.departmentIds.includes(deptId)
        ? prev.departmentIds.filter((id) => id !== deptId)
        : [...prev.departmentIds, deptId],
    }));
  };

  const handleFacultyToggle = (facultyId: string) => {
    setFormData((prev) => ({
      ...prev,
      facultyIds: prev.facultyIds.includes(facultyId)
        ? prev.facultyIds.filter((id) => id !== facultyId)
        : [...prev.facultyIds, facultyId],
    }));
  };

  const handleSaveCycle = async () => {
    if (!formData.name.trim()) {
      addNotification('Cycle name is required', 'error');
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      addNotification('Start and end dates are required', 'error');
      return;
    }

    if (formData.departmentIds.length === 0 && formData.facultyIds.length === 0) {
      addNotification('Please select at least one faculty or department', 'error');
      return;
    }

    try {
      await createCycleMutation.mutateAsync({
        name: formData.name,
        startDate: formData.startDate,
        endDate: formData.endDate,
        selfReviewDeadline: formData.selfReviewDeadline || undefined,
        managerReviewDeadline: formData.managerReviewDeadline || undefined,
        appealDeadline: formData.appealDeadline || undefined,
        departmentIds: formData.departmentIds,
        facultyIds: formData.facultyIds,
      });
      addNotification('✅ Appraisal cycle created successfully', 'success');
      handleCloseModal();
    } catch {
      addNotification('Failed to create appraisal cycle', 'error');
    }
  };

  const handleUpdateCycle = async () => {
    if (!editingCycle) return;

    if (!formData.name.trim()) {
      addNotification('Cycle name is required', 'error');
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      addNotification('Start and end dates are required', 'error');
      return;
    }

    if (formData.departmentIds.length === 0 && formData.facultyIds.length === 0) {
      addNotification('Please select at least one faculty or department', 'error');
      return;
    }

    try {
      await updateCycleMutation.mutateAsync({
        id: editingCycle.id,
        data: {
          name: formData.name,
          startDate: formData.startDate,
          endDate: formData.endDate,
          selfReviewDeadline: formData.selfReviewDeadline || undefined,
          managerReviewDeadline: formData.managerReviewDeadline || undefined,
          appealDeadline: formData.appealDeadline || undefined,
          departmentIds: formData.departmentIds,
          facultyIds: formData.facultyIds,
        },
      });
      addNotification('✅ Appraisal cycle updated successfully', 'success');
      handleCloseModal();
    } catch {
      addNotification('Failed to update appraisal cycle', 'error');
    }
  };

  const handleActivateCycle = async (cycleId: string) => {
    try {
      console.log(`[handleActivateCycle] Starting activation for cycle: ${cycleId}`);
      await activateCycleMutation.mutateAsync(cycleId);
      console.log(`[handleActivateCycle] Activation successful`);
      addNotification('✅ Appraisal cycle activated! Notifications sent to all stakeholders.', 'success');
      setSelectedCycle(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('[handleActivateCycle] Error details:', error);
      const errorMessage = 
        error?.response?.data?.message || 
        error?.message || 
        'Failed to activate appraisal cycle';
      console.error(`[handleActivateCycle] Error message: ${errorMessage}`);
      addNotification(errorMessage, 'error');
    }
  };

  const handleCloseCycle = async (cycleId: string) => {
    try {
      await closeCycleMutation.mutateAsync(cycleId);
      addNotification('Appraisal cycle closed successfully', 'success');
      setSelectedCycle(null);
    } catch {
      addNotification('Failed to close appraisal cycle', 'error');
    }
  };

  const handleDeleteCycle = async (cycleId: string) => {
    // Find the cycle to check its status
    const cycle = cycles.find(c => c.id === cycleId);
    if (!cycle) {
      addNotification('Cycle not found', 'error');
      return;
    }

    // Check if cycle can be deleted (only draft and closed cycles)
    if (cycle.status === 'active') {
      addNotification(`Cannot delete an active cycle. Only draft and closed cycles can be deleted.`, 'error');
      return;
    }

    const confirmMessage = cycle.status === 'closed'
      ? 'Are you sure you want to delete this closed cycle? This will permanently remove all associated data including reviews, objectives, and forms.'
      : 'Are you sure you want to delete this draft cycle?';

    if (window.confirm(confirmMessage)) {
      try {
        await deleteCycleMutation.mutateAsync(cycleId);
        addNotification('Appraisal cycle deleted successfully', 'success');
      } catch {
        addNotification('Failed to delete appraisal cycle', 'error');
      }
    }
  };

  const handleEditCycle = (cycle: AppraisalCycle) => {
    setEditingCycle(cycle);
    setFormData({
      name: cycle.name,
      startDate: cycle.startDate ? new Date(cycle.startDate).toISOString().split('T')[0] : '',
      endDate: cycle.endDate ? new Date(cycle.endDate).toISOString().split('T')[0] : '',
      selfReviewDeadline: cycle.selfReviewDeadline ? new Date(cycle.selfReviewDeadline).toISOString().split('T')[0] : '',
      managerReviewDeadline: cycle.managerReviewDeadline ? new Date(cycle.managerReviewDeadline).toISOString().split('T')[0] : '',
      appealDeadline: cycle.appealDeadline ? new Date(cycle.appealDeadline).toISOString().split('T')[0] : '',
      departmentIds: cycle.departments ? cycle.departments.map(d => d.id) : [],
      facultyIds: [],
    });
    setShowEditModal(true);
  };

  const handleDesignFormTemplate = (cycle: AppraisalCycle) => {
    setCurrentCycleForTemplate(cycle);
    setShowFormBuilder(true);
  };

  const handleSaveFormTemplate = async (template: FormTemplate) => {
    if (!currentCycleForTemplate?.id) {
      addNotification('Cycle not selected', 'error');
      return;
    }

    try {
      // Log the incoming template
      console.log('[handleSaveFormTemplate] Incoming template:', template);
      console.log('[handleSaveFormTemplate] Questions:', template.questions);
      template.questions.forEach((q, i) => {
        console.log(`[handleSaveFormTemplate] Q${i+1}: label="${q.label}", type=${q.type}`);
      });

      // Ensure all questions have required fields
      const questionsWithDefaults = template.questions.map((q, index) => ({
        id: q.id || `q-${Date.now()}-${index}`,
        label: q.label,
        type: (q.type || 'textarea') as 'text' | 'textarea' | 'number' | 'rating' | 'checkbox' | 'select',
        required: q.required ?? false,
        order: q.order ?? (index + 1),
        options: q.options || [],
        helpText: q.helpText,
        validation: q.validation,
      }));

      console.log('[handleSaveFormTemplate] Questions with defaults:', questionsWithDefaults);
      questionsWithDefaults.forEach((q, i) => {
        console.log(`[handleSaveFormTemplate] Sending Q${i+1}: label="${q.label}", type=${q.type}`);
      });
      
      await createFormTemplateMutation.mutateAsync({
        cycleId: currentCycleForTemplate.id,
        data: {
          name: template.name,
          description: template.description,
          questions: questionsWithDefaults,
        },
      });
      
      addNotification(
        `✅ Form template "${template.name}" created successfully with ${template.questions.length} questions`,
        'success'
      );
      setShowFormBuilder(false);
      setCurrentCycleForTemplate(null);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to save form template';
      addNotification(errorMsg, 'error');
    }
  };

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Appraisal Cycles</h1>
            <p>Manage and monitor appraisal cycles for your organization</p>
          </div>
          <button className={styles.primaryButton} onClick={handleCreateCycle}>
            + Create Cycle
          </button>
        </div>

        {/* Cycles Overview Stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>
                  {cycles.length}
                </div>
                <div style={{ color: '#6b7280', marginTop: '0.5rem' }}>Total Cycles</div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
                  {cycles.filter((c) => c.status === 'active').length}
                </div>
                <div style={{ color: '#6b7280', marginTop: '0.5rem' }}>Active Cycles</div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>
                  {cycles.filter((c) => c.status === 'closed').length}
                </div>
                <div style={{ color: '#6b7280', marginTop: '0.5rem' }}>Closed</div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Cycles List */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Appraisal Cycles</h2>
          </CardHeader>
          <CardBody>
            {cyclesLoading ? (
              <div className={styles.loadingState}>
                <p>Loading cycles...</p>
              </div>
            ) : cycles.length > 0 ? (
              <div className={styles.employeeTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Cycle Name</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Status</th>
                      <th>Departments</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cycles.map((cycle) => (
                      <tr key={cycle.id}>
                        <td>
                          <strong>{cycle.name}</strong>
                        </td>
                        <td>{formatDate(cycle.startDate)}</td>
                        <td>{formatDate(cycle.endDate)}</td>
                        <td>
                          <span
                            className={styles.statusBadge}
                            style={{
                              backgroundColor: `${getStatusColor(cycle.status)}20`,
                              color: getStatusColor(cycle.status),
                            }}
                          >
                            {getStatusLabel(cycle.status)}
                          </span>
                        </td>
                        <td>
                          <small>
                            {cycle.departments && cycle.departments.length > 0
                              ? cycle.departments.map((d) => d.name).join(', ')
                              : 'No departments'}
                          </small>
                        </td>
                        <td>
                          <button
                            className={styles.viewButton}
                            onClick={() => handleViewDetails(cycle)}
                            style={{ marginRight: '0.5rem' }}
                          >
                            View
                          </button>
                          {cycle.status === 'draft' && (
                            <>
                              <button
                                className={styles.editButton}
                                onClick={() => handleEditCycle(cycle)}
                                style={{ marginRight: '0.5rem' }}
                              >
                                Edit Cycle
                              </button>
                              <button
                                className={styles.editButton}
                                onClick={() => handleDesignFormTemplate(cycle)}
                                style={{ marginRight: '0.5rem' }}
                              >
                                Design Form
                              </button>
                            </>
                          )}
                          {cycle.status !== 'active' && (
                            <button
                              className={styles.deleteButton}
                              onClick={() => handleDeleteCycle(cycle.id)}
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>📭 No appraisal cycles found</p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Cycle Details Modal */}
        {selectedCycle && (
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
            onClick={handleCloseModal}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <Card
                style={{
                  width: '90%',
                  maxWidth: '600px',
                  maxHeight: '80vh',
                  overflowY: 'auto',
                }}
              >
                <CardHeader>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>
                    {selectedCycle.name}
                  </h2>
                </CardHeader>
                <CardBody>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Status
                    </label>
                    <div style={{ marginTop: '0.5rem' }}>
                      <span
                        className={styles.statusBadge}
                        style={{
                          backgroundColor: `${getStatusColor(selectedCycle.status)}20`,
                          color: getStatusColor(selectedCycle.status),
                          padding: '0.5rem 1rem',
                          borderRadius: '0.375rem',
                          display: 'inline-block',
                        }}
                      >
                        {getStatusLabel(selectedCycle.status)}
                      </span>
                    </div>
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
                        Start Date
                      </label>
                      <p style={{ margin: '0.5rem 0 0 0', color: '#1f2937', fontWeight: '500' }}>
                        {formatDate(selectedCycle.startDate)}
                      </p>
                    </div>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        End Date
                      </label>
                      <p style={{ margin: '0.5rem 0 0 0', color: '#1f2937', fontWeight: '500' }}>
                        {formatDate(selectedCycle.endDate)}
                      </p>
                    </div>
                  </div>

                  {selectedCycle.selfReviewDeadline && (
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Self-Review Deadline
                      </label>
                      <p style={{ margin: '0.5rem 0 0 0', color: '#1f2937' }}>
                        {formatDate(selectedCycle.selfReviewDeadline)}
                      </p>
                    </div>
                  )}

                  {selectedCycle.managerReviewDeadline && (
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Manager Review Deadline
                      </label>
                      <p style={{ margin: '0.5rem 0 0 0', color: '#1f2937' }}>
                        {formatDate(selectedCycle.managerReviewDeadline)}
                      </p>
                    </div>
                  )}

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      📚 Assigned Faculties
                    </label>
                    <div style={{ margin: '0.5rem 0 0 0', color: '#1f2937' }}>
                      {selectedCycle.faculties && selectedCycle.faculties.length > 0 ? (
                        <ul style={{ margin: '0.25rem 0', paddingLeft: '1.5rem' }}>
                          {selectedCycle.faculties.map((fac: Faculty) => (
                            <li key={fac.id}>{fac.name}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>No faculties assigned</p>
                      )}
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      🏢 Assigned Departments
                    </label>
                    <div style={{ margin: '0.5rem 0 0 0', color: '#1f2937' }}>
                      {selectedCycle.departments && selectedCycle.departments.length > 0 ? (
                        <ul style={{ margin: '0.25rem 0', paddingLeft: '1.5rem' }}>
                          {selectedCycle.departments.map((dept) => (
                            <li key={dept.id}>{dept.name}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>No departments assigned</p>
                      )}
                    </div>
                  </div>
                </CardBody>
                <CardFooter>
                  <div
                    style={{
                      borderTop: '1px solid #e5e7eb',
                      paddingTop: '1rem',
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: '0.5rem',
                    }}
                  >
                    <button className={styles.secondaryButton} onClick={handleCloseModal}>
                      Close
                    </button>
                    {selectedCycle.status === 'draft' && (
                      <button
                        className={styles.primaryButton}
                        onClick={() => handleActivateCycle(selectedCycle.id)}
                        disabled={activateCycleMutation.isPending}
                      >
                        Activate
                      </button>
                    )}
                    {selectedCycle.status === 'active' && (
                      <button
                        className={styles.deleteButton}
                        onClick={() => handleCloseCycle(selectedCycle.id)}
                        disabled={closeCycleMutation.isPending}
                      >
                        Close
                      </button>
                    )}
                  </div>
                </CardFooter>
              </Card>
            </div>
          </div>
        )}

        {/* Create Cycle Modal */}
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
            onClick={handleCloseModal}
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
                    Create New Appraisal Cycle
                  </h2>
                </CardHeader>
                <CardBody>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Cycle Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., 2025 Annual Appraisal"
                      className={styles.searchInput}
                      style={{ marginTop: '0.5rem' }}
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
                        Start Date *
                      </label>
                      <input
                        type="date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        End Date *
                      </label>
                      <input
                        type="date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr',
                      gap: '1rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Self-Review Deadline
                      </label>
                      <input
                        type="date"
                        name="selfReviewDeadline"
                        value={formData.selfReviewDeadline}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Manager Review Deadline
                      </label>
                      <input
                        type="date"
                        name="managerReviewDeadline"
                        value={formData.managerReviewDeadline}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Appeal Deadline
                      </label>
                      <input
                        type="date"
                        name="appealDeadline"
                        value={formData.appealDeadline}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>
                      📚 Assign to Faculties
                    </label>
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: '0.375rem', padding: '1rem', maxHeight: '150px', overflowY: 'auto' }}>
                      {faculties.length > 0 ? (
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        faculties.map((faculty: any) => (
                          <label
                            key={faculty.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              marginBottom: '0.5rem',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={formData.facultyIds.includes(faculty.id)}
                              onChange={() => handleFacultyToggle(faculty.id)}
                              style={{ marginRight: '0.5rem' }}
                            />
                            <span>{faculty.name}</span>
                          </label>
                        ))
                      ) : (
                        <p style={{ color: '#6b7280', margin: 0 }}>No faculties available</p>
                      )}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                      💡 Tip: Select faculties to notify all Deans and their departments
                    </p>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>
                      🏢 Assign to Departments
                    </label>
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: '0.375rem', padding: '1rem', maxHeight: '150px', overflowY: 'auto' }}>
                      {departments.length > 0 ? (
                        departments.map((dept) => (
                          <label
                            key={dept.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              marginBottom: '0.5rem',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={formData.departmentIds.includes(dept.id)}
                              onChange={() => handleDepartmentToggle(dept.id)}
                              style={{ marginRight: '0.5rem' }}
                            />
                            <span>{dept.name}</span>
                          </label>
                        ))
                      ) : (
                        <p style={{ color: '#6b7280', margin: 0 }}>No departments available</p>
                      )}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                      💡 Tip: Select departments to notify HODs and their employees
                    </p>
                  </div>
                </CardBody>
                <CardFooter>
                  <div
                    style={{
                      borderTop: '1px solid #e5e7eb',
                      paddingTop: '1rem',
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: '0.5rem',
                    }}
                  >
                    <button className={styles.secondaryButton} onClick={handleCloseModal}>
                      Cancel
                    </button>
                    <button
                      className={styles.primaryButton}
                      onClick={handleSaveCycle}
                      disabled={createCycleMutation.isPending}
                    >
                      {createCycleMutation.isPending ? 'Creating...' : 'Create Cycle'}
                    </button>
                  </div>
                </CardFooter>
              </Card>
            </div>
          </div>
        )}

        {/* Edit Cycle Modal */}
        {showEditModal && editingCycle && (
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
            onClick={handleCloseModal}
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
                    Edit Appraisal Cycle
                  </h2>
                </CardHeader>
                <CardBody>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Cycle Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., 2025 Annual Appraisal"
                      className={styles.searchInput}
                      style={{ marginTop: '0.5rem' }}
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
                        Start Date *
                      </label>
                      <input
                        type="date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        End Date *
                      </label>
                      <input
                        type="date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr',
                      gap: '1rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Self-Review Deadline
                      </label>
                      <input
                        type="date"
                        name="selfReviewDeadline"
                        value={formData.selfReviewDeadline}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Manager Review Deadline
                      </label>
                      <input
                        type="date"
                        name="managerReviewDeadline"
                        value={formData.managerReviewDeadline}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                        Appeal Deadline
                      </label>
                      <input
                        type="date"
                        name="appealDeadline"
                        value={formData.appealDeadline}
                        onChange={handleInputChange}
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>
                      📚 Assign to Faculties
                    </label>
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: '0.375rem', padding: '1rem', maxHeight: '150px', overflowY: 'auto' }}>
                      {faculties.length > 0 ? (
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        faculties.map((faculty: any) => (
                          <label
                            key={faculty.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              marginBottom: '0.5rem',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={formData.facultyIds.includes(faculty.id)}
                              onChange={() => handleFacultyToggle(faculty.id)}
                              style={{ marginRight: '0.5rem' }}
                            />
                            <span>{faculty.name}</span>
                          </label>
                        ))
                      ) : (
                        <p style={{ color: '#6b7280', margin: 0 }}>No faculties available</p>
                      )}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                      💡 Tip: Select faculties to notify all Deans and their departments
                    </p>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>
                      🏢 Assign to Departments
                    </label>
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: '0.375rem', padding: '1rem', maxHeight: '150px', overflowY: 'auto' }}>
                      {departments.length > 0 ? (
                        departments.map((dept) => (
                          <label
                            key={dept.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              marginBottom: '0.5rem',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={formData.departmentIds.includes(dept.id)}
                              onChange={() => handleDepartmentToggle(dept.id)}
                              style={{ marginRight: '0.5rem' }}
                            />
                            <span>{dept.name}</span>
                          </label>
                        ))
                      ) : (
                        <p style={{ color: '#6b7280', margin: 0 }}>No departments available</p>
                      )}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                      💡 Tip: Select departments to notify HODs and their employees
                    </p>
                  </div>
                </CardBody>
                <CardFooter>
                  <div
                    style={{
                      borderTop: '1px solid #e5e7eb',
                      paddingTop: '1rem',
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: '0.5rem',
                    }}
                  >
                    <button className={styles.secondaryButton} onClick={handleCloseModal}>
                      Cancel
                    </button>
                    <button
                      className={styles.primaryButton}
                      onClick={handleUpdateCycle}
                      disabled={updateCycleMutation.isPending}
                    >
                      {updateCycleMutation.isPending ? 'Updating...' : 'Update Cycle'}
                    </button>
                  </div>
                </CardFooter>
              </Card>
            </div>
          </div>
        )}

        {/* Form Template Builder Modal */}
        {showFormBuilder && currentCycleForTemplate && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              zIndex: 1001,
              padding: '1rem',
              overflowY: 'auto',
            }}
            onClick={handleCloseModal}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '90%',
                maxWidth: '900px',
                marginTop: '2rem',
                marginBottom: '2rem',
              }}
            >
              <FormBuilder
                cycleId={currentCycleForTemplate.id}
                onSave={handleSaveFormTemplate}
                onCancel={handleCloseModal}
              />
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
