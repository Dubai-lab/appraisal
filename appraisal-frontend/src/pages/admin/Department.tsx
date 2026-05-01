/**
 * Department Management Page
 * Admin page for managing departments - create, update, assign HODs, and delete departments
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAdmin } from '../../hooks/useAdmin';
import { useForm } from '../../hooks/useForm';
import { useNotification } from '../../hooks/useNotification';
import { useFaculties } from '../../api/hooks/useFacultyApi';
import type { Department, CreateDepartmentRequest, UpdateDepartmentRequest } from '../../types/department.types';
import type { User } from '../../types/user.types';
import type { Faculty } from '../../types/faculty.types';
import usersApi from '../../api/endpoints/users';
import styles from './admin.module.css';

interface FormData {
  name: string;
  code: string;
  description: string;
  facultyId: string;
  hodId: string;
}

export const DepartmentPage = () => {
  const { addNotification } = useNotification();
  const { createDepartment, updateDepartment, deleteDepartment, getDepartments, isLoading } =
    useAdmin();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [hods, setHods] = useState<User[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: facultiesData } = useFaculties();

  const { values, errors, setValues, resetForm } = useForm<FormData>({
    initialValues: {
      name: '',
      code: '',
      description: '',
      facultyId: '',
      hodId: '',
    },
    validate: (values) => {
      const newErrors: Record<string, string> = {};
      if (!values.name.trim()) newErrors.name = 'Department name is required';
      if (!values.code.trim()) newErrors.code = 'Department code is required';
      return newErrors;
    },
  });

  // Update faculties when data changes
  useEffect(() => {
    if (facultiesData?.data) {
      setFaculties(facultiesData.data);
    }
  }, [facultiesData]);

  // Load departments and users on mount
  useEffect(() => {
    const initLoad = async () => {
      setIsLoadingData(true);
      try {
        const data = await getDepartments();
        setDepartments(data);
      } catch (error) {
        console.error('Failed to load departments:', error);
        addNotification('Failed to load departments', 'error');
      } finally {
        setIsLoadingData(false);
      }

      setIsLoadingUsers(true);
      try {
        // Fetch HODs
        const hodResponse = await usersApi.getAll(0, 100, { role: 'hod' });
        setHods(hodResponse.data);
      } catch (error) {
        console.error('Failed to load users:', error);
        addNotification('Failed to load users', 'error');
      } finally {
        setIsLoadingUsers(false);
      }
    };
    initLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDepartments = async () => {
    setIsLoadingData(true);
    try {
      const data = await getDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Failed to load departments:', error);
      addNotification('Failed to load departments', 'error');
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleAddClick = () => {
    resetForm();
    setEditingId(null);
    setShowForm(true);
  };

  const handleEditClick = (department: Department) => {
    setValues({
      name: department.name,
      code: department.code,
      description: department.description || '',
      facultyId: department.faculty?.id || '',
      hodId: department.hods?.[0]?.id || '',
    });
    setEditingId(department.id);
    setShowForm(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (Object.keys(errors).length > 0) {
      addNotification('Please fix the errors in the form', 'error');
      return;
    }

    try {
      const payload: CreateDepartmentRequest = {
        name: values.name,
        code: values.code,
        description: values.description,
        facultyId: values.facultyId || undefined,
        hodId: values.hodId || undefined,
      };

      if (editingId) {
        await updateDepartment(editingId, payload as UpdateDepartmentRequest);
      } else {
        await createDepartment(payload);
      }

      await loadDepartments();
      setShowForm(false);
      resetForm();
      setEditingId(null);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleDeleteClick = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete department "${name}"?`)) {
      try {
        await deleteDepartment(id);
        await loadDepartments();
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    resetForm();
    setEditingId(null);
  };

  const filteredDepartments = departments.filter(
    (dept) =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Header Section */}
        <div className={styles.headerSection}>
          <div>
            <h1>Department Management</h1>
            <p>Create, update, and manage company departments</p>
          </div>
          <button className={styles.btnPrimary} onClick={handleAddClick} disabled={isLoading}>
            + Add Department
          </button>
        </div>

        {/* Search Bar */}
        <Card>
          <CardBody>
            <div className={styles.searchContainer}>
              <input
                type="text"
                placeholder="Search by department name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </CardBody>
        </Card>

        {/* Form Section */}
        {showForm && (
          <Card>
            <CardHeader>
              <h2>{editingId ? 'Edit Department' : 'Create New Department'}</h2>
            </CardHeader>
            <CardBody>
              <form onSubmit={handleFormSubmit} className={styles.form}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="name">Department Name *</label>
                    <input
                      id="name"
                      type="text"
                      value={values.name}
                      onChange={(e) => setValues({ ...values, name: e.target.value })}
                      className={errors.name ? styles.inputError : ''}
                      placeholder="e.g., Engineering"
                    />
                    {errors.name && <span className={styles.errorText}>{errors.name}</span>}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="code">Department Code *</label>
                    <input
                      id="code"
                      type="text"
                      value={values.code}
                      onChange={(e) => setValues({ ...values, code: e.target.value.toUpperCase() })}
                      className={errors.code ? styles.inputError : ''}
                      placeholder="e.g., ENG"
                    />
                    {errors.code && <span className={styles.errorText}>{errors.code}</span>}
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    value={values.description}
                    onChange={(e) => setValues({ ...values, description: e.target.value })}
                    placeholder="Department description..."
                    rows={3}
                  />
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="facultyId">Faculty</label>
                    <select
                      id="facultyId"
                      value={values.facultyId}
                      onChange={(e) => setValues({ ...values, facultyId: e.target.value })}
                    >
                      <option value="">-- Select Faculty --</option>
                      {faculties.map((faculty) => (
                        <option key={faculty.id} value={faculty.id}>
                          {faculty.name} ({faculty.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="hodId">Assign HOD</label>
                    <select
                      id="hodId"
                      value={values.hodId}
                      onChange={(e) => setValues({ ...values, hodId: e.target.value })}
                      disabled={isLoadingUsers}
                    >
                      <option value="">-- Select HOD --</option>
                      {hods.map((hod) => (
                        <option key={hod.id} value={hod.id}>
                          {hod.firstName} {hod.lastName} ({hod.email})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                
                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    onClick={handleCancelForm}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.btnPrimary}
                    disabled={isLoading || Object.keys(errors).length > 0}
                  >
                    {isLoading ? 'Saving...' : editingId ? 'Update Department' : 'Create Department'}
                  </button>
                </div>
              </form>
            </CardBody>
          </Card>
        )}

        {/* Departments List */}
        <Card>
          <CardHeader>
            <h2>Departments ({filteredDepartments.length})</h2>
          </CardHeader>
          <CardBody>
            {isLoadingData ? (
              <div className={styles.loadingContainer}>
                <p>Loading departments...</p>
              </div>
            ) : filteredDepartments.length === 0 ? (
              <div className={styles.emptyState}>
                <p>
                  {searchTerm
                    ? 'No departments found matching your search'
                    : 'No departments created yet. Create your first department!'}
                </p>
              </div>
            ) : (
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Code</th>
                      <th>Faculty</th>
                      <th>HOD</th>
                      <th>Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDepartments.map((department) => (
                      <tr key={department.id}>
                        <td className={styles.fontWeight500}>{department.name}</td>
                        <td>
                          <span className={styles.badge}>{department.code}</span>
                        </td>
                        <td className={styles.textSmall}>
                          {department.faculty ? (
                            <span>{department.faculty.name} ({department.faculty.code})</span>
                          ) : (
                            <span className={styles.textMuted}>Not assigned</span>
                          )}
                        </td>
                        <td>
                          {department.hods && department.hods.length > 0 ? (
                            <div>
                              {department.hods.map((hod) => (
                                <div key={hod.id}>
                                  <p className={styles.fontWeight500}>
                                    {hod.firstName} {hod.lastName}
                                  </p>
                                  <p className={styles.textSmall}>{hod.email}</p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className={styles.textMuted}>Not assigned</span>
                          )}
                        </td>
                        <td className={styles.textSmall}>
                          {department.description || <span className={styles.textMuted}>No description</span>}
                        </td>
                        <td>
                          <div className={styles.actionButtons}>
                            <button
                              className={styles.btnSmallSecondary}
                              onClick={() => handleEditClick(department)}
                              disabled={isLoading}
                            >
                              Edit
                            </button>
                            <button
                              className={styles.btnSmallDanger}
                              onClick={() => handleDeleteClick(department.id, department.name)}
                              disabled={isLoading}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
