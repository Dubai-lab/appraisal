/**
 * DepartmentObjectivesPage.tsx
 * HOD page for managing department performance objectives and KPIs linked to appraisal cycles
 */

import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import { useAllCycles } from '../../api/hooks/useCyclesApi';
import {
  useObjectives,
  useDeleteObjective,
  useCreateObjective,
} from '../../api/hooks/useObjectivesApi';
import { useHodDepartment } from '../../hooks/useHod';
import departmentsApi from '../../api/endpoints/departments';
import styles from './hod.module.css';
import type { Objective } from '../../types/objective.types';
import type { Department } from '../../types/department.types';

export const DepartmentObjectivesPage = () => {
  const { addNotification } = useNotification();
  const { data: cyclesResponse } = useAllCycles();
  const { data: hodDepartment, isLoading: deptLoading, error: deptError } = useHodDepartment();
  const { data: objectivesResponse, isLoading: objectivesLoading, refetch: refetchObjectives } = useObjectives();

  const deleteObjectiveMutation = useDeleteObjective();
  const createObjectiveMutation = useCreateObjective();

  const [selectedCycleId, setSelectedCycleId] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [facultyDepartments, setFacultyDepartments] = useState<Department[]>([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    departmentId: '',
    cycleId: '',
    targetValue: '',
    unit: '',
    weight: '',
  });

  const cycles = cyclesResponse?.items || [];
  
  // Filter for department objectives only (objectiveType === 'department')
  const objectives = (objectivesResponse?.data || []).filter(
    (obj: Objective) => {
      const matchesCycle = !selectedCycleId || obj.cycleId === selectedCycleId;
      const isDepartment = obj.objectiveType === 'department';
      return matchesCycle && isDepartment;
    }
  );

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

  const handleCreateObjective = async () => {
    // Load faculty departments when opening modal
    if (!hodDepartment?.faculty?.id) {
      addNotification('Your department does not have a faculty assigned', 'error');
      return;
    }

    try {
      const facDepts = await departmentsApi.getByFaculty(hodDepartment.faculty.id);
      
      if (!facDepts || facDepts.length === 0) {
        addNotification('No departments found under your faculty', 'error');
        return;
      }
      
      setFacultyDepartments(facDepts);
    } catch (error) {
      console.error('Error loading faculty departments:', error);
      addNotification('Failed to load departments from your faculty', 'error');
      return;
    }
    
    setFormData({
      title: '',
      description: '',
      departmentId: '',
      cycleId: selectedCycleId || '',
      targetValue: '',
      unit: '',
      weight: '',
    });
    setSelectedDepartmentId('');
    setShowCreateModal(true);
  };

  const handleDepartmentSelect = async (deptId: string) => {
    setSelectedDepartmentId(deptId);
    setFormData((prev) => ({
      ...prev,
      departmentId: deptId,
    }));
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setFormData({
      title: '',
      description: '',
      departmentId: '',
      cycleId: '',
      targetValue: '',
      unit: '',
      weight: '',
    });
    setSelectedDepartmentId('');
  };

  const handleCreateObjectiveSubmit = async () => {
    if (!formData.title || !formData.departmentId || !formData.cycleId) {
      addNotification('Please fill in all required fields (Title, Department, Cycle)', 'error');
      return;
    }

    try {
      await createObjectiveMutation.mutateAsync({
        title: formData.title,
        description: formData.description,
        departmentId: formData.departmentId, // Department ID for department objective
        cycleId: formData.cycleId,
        targetValue: formData.targetValue ? parseFloat(formData.targetValue) : undefined,
        unit: formData.unit || undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        objectiveType: 'department', // Set as department objective
      });
      addNotification('Department objective created successfully', 'success');
      handleCloseModal();
      await refetchObjectives();
    } catch (error) {
      addNotification('Failed to create objective', 'error');
      console.error('Error creating objective:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'departmentId') {
      handleDepartmentSelect(value);
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleDeleteObjective = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this department objective?')) {
      try {
        await deleteObjectiveMutation.mutateAsync(id);
        addNotification('Objective deleted successfully', 'success');
        await refetchObjectives();
      } catch {
        addNotification('Failed to delete objective', 'error');
      }
    }
  };

  if (deptLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.loadingState}>
            <p>Loading your department information...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (deptError || !hodDepartment) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.emptyState}>
            <p>⚠️ No department assigned to your account</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
              Please contact administration to be assigned as a department head
            </p>
            {deptError && (
              <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#dc2626', fontFamily: 'monospace' }}>
                Error: {((deptError as Error)?.message) || 'Unknown error'}
              </p>
            )}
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
            <h1>Department Objectives</h1>
            <p>Create and manage department performance objectives and KPIs for departments under {hodDepartment?.faculty?.name || 'your faculty'}</p>
            {hodDepartment && (
              <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                Your Department: {hodDepartment.name}
              </p>
            )}
          </div>
          <button className={styles.primaryButton} onClick={handleCreateObjective}>
            + Create Department Objective
          </button>
        </div>

        {/* Filters */}
        <Card style={{ marginBottom: '1.5rem' }}>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>
                  Filter by Cycle
                </label>
                <select
                  value={selectedCycleId}
                  onChange={(e) => setSelectedCycleId(e.target.value)}
                  className={styles.searchInput}
                  style={{ width: '100%' }}
                >
                  <option value="">All Cycles</option>
                  {cycles.map((cycle) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.name}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
                <div style={{ flex: 1 }}>
                  <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                    Total Objectives: <strong>{objectives.length}</strong>
                  </span>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Objectives Overview Stats */}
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
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                  {objectives.length}
                </div>
                <div style={{ color: '#6b7280', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                  Total
                </div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                  {objectives.filter((o) => o.approvalStatus === 'draft').length}
                </div>
                <div style={{ color: '#6b7280', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                  Draft
                </div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
                  {objectives.filter((o) => o.approvalStatus === 'approved').length}
                </div>
                <div style={{ color: '#6b7280', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                  Approved
                </div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                  {objectives.filter((o) => o.approvalStatus === 'final').length}
                </div>
                <div style={{ color: '#6b7280', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                  Final
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Objectives List */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Department Objectives</h2>
          </CardHeader>
          <CardBody>
            {objectivesLoading ? (
              <div className={styles.loadingState}>
                <p>Loading objectives...</p>
              </div>
            ) : objectives.length > 0 ? (
              <div className={styles.employeeTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Objective Title</th>
                      <th>Department</th>
                      <th>Cycle</th>
                      <th>Weight</th>
                      <th>Target</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {objectives.map((objective) => (
                      <tr key={objective.id}>
                        <td>
                          <strong>{objective.title}</strong>
                          {objective.description && (
                            <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                              {objective.description}
                            </div>
                          )}
                        </td>
                        <td>{objective.department?.name || 'Unknown Department'}</td>
                        <td>{objective.cycle?.name || 'Unknown'}</td>
                        <td>{objective.weight ? `${objective.weight}%` : 'N/A'}</td>
                        <td>
                          {objective.targetValue ? (
                            <span>
                              {objective.targetValue}
                              {objective.unit && ` ${objective.unit}`}
                            </span>
                          ) : (
                            'N/A'
                          )}
                        </td>
                        <td>
                          <span
                            className={styles.statusBadge}
                            style={{
                              backgroundColor: `${getStatusColor(objective.approvalStatus)}20`,
                              color: getStatusColor(objective.approvalStatus),
                            }}
                          >
                            {getStatusLabel(objective.approvalStatus)}
                          </span>
                        </td>
                        <td>
                          <button
                            className={styles.viewButton}
                            onClick={() => {
                              const url = `/hod/objectives/${objective.id}`;
                              window.location.href = url;
                            }}
                            style={{ marginRight: '0.5rem' }}
                          >
                            View
                          </button>
                          <button
                            className={styles.deleteButton}
                            onClick={() => handleDeleteObjective(objective.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>📭 No department objectives found</p>
                {!selectedCycleId && (
                  <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                    Select a cycle or create a new objective to get started
                  </p>
                )}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Create/Edit Objective Modal */}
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
                    Create Department Objective
                  </h2>
                </CardHeader>
                <CardBody>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Select Department *
                    </label>
                    <select
                      name="departmentId"
                      value={selectedDepartmentId}
                      onChange={handleSelectChange}
                      className={styles.searchInput}
                      style={{ marginTop: '0.5rem', width: '100%' }}
                    >
                      <option value="">Select Department</option>
                      {facultyDepartments.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Objective Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Improve Department Efficiency"
                      className={styles.searchInput}
                      style={{ marginTop: '0.5rem', width: '100%' }}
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
                      placeholder="Add details about this objective..."
                      className={styles.searchInput}
                      style={{
                        marginTop: '0.5rem',
                        width: '100%',
                        minHeight: '80px',
                        resize: 'vertical',
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                      Cycle *
                    </label>
                    <select
                      name="cycleId"
                      value={formData.cycleId}
                      onChange={handleSelectChange}
                      className={styles.searchInput}
                      style={{ marginTop: '0.5rem', width: '100%' }}
                    >
                      <option value="">Select Cycle</option>
                      {cycles.map((cycle) => (
                        <option key={cycle.id} value={cycle.id}>
                          {cycle.name}
                        </option>
                      ))}
                    </select>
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
                        Target Value
                      </label>
                      <input
                        type="number"
                        name="targetValue"
                        value={formData.targetValue}
                        onChange={handleInputChange}
                        placeholder="e.g., 95"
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
                        value={formData.unit}
                        onChange={handleInputChange}
                        placeholder="e.g., %"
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
                        value={formData.weight}
                        onChange={handleInputChange}
                        placeholder="e.g., 20"
                        className={styles.searchInput}
                        style={{ marginTop: '0.5rem', width: '100%' }}
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                    <button
                      className={styles.deleteButton}
                      onClick={handleCloseModal}
                      style={{ background: '#6b7280' }}
                    >
                      Cancel
                    </button>
                    <button
                      className={styles.primaryButton}
                      onClick={handleCreateObjectiveSubmit}
                      disabled={createObjectiveMutation.isPending}
                    >
                      {createObjectiveMutation.isPending ? '✓ Creating...' : '+ Create Objective'}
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
