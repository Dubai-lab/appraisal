/**
 * Faculty Management Page
 * Admin page for managing faculties - create, update, assign deans, and delete faculties
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useForm } from '../../hooks/useForm';
import { useNotification } from '../../hooks/useNotification';
import {
  useFaculties,
  useCreateFaculty,
  useUpdateFaculty,
  useDeleteFaculty,
  useAssignDean,
} from '../../api/hooks/useFacultyApi';
import usersApi from '../../api/endpoints/users';
import type { Faculty, CreateFacultyRequest, UpdateFacultyRequest } from '../../types/faculty.types';
import type { User } from '../../types/user.types';
import styles from './admin.module.css';

interface FormData {
  name: string;
  code: string;
  description: string;
  deanId: string;
}

export const FacultyManagementPage = () => {
  const { addNotification } = useNotification();
  const { data: facultiesData, isLoading: isLoadingFaculties, refetch } = useFaculties();
  const createFacultyMutation = useCreateFaculty();
  const updateFacultyMutation = useUpdateFaculty();
  const deleteFacultyMutation = useDeleteFaculty();
  const assignDeanMutation = useAssignDean();

  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [deans, setDeans] = useState<User[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isLoadingDeans, setIsLoadingDeans] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { values, errors, setValues, resetForm } = useForm<FormData>({
    initialValues: {
      name: '',
      code: '',
      description: '',
      deanId: '',
    },
    validate: (values) => {
      const newErrors: Record<string, string> = {};
      if (!values.name.trim()) newErrors.name = 'Faculty name is required';
      if (!values.code.trim()) newErrors.code = 'Faculty code is required';
      return newErrors;
    },
  });

  // Update faculties when data changes
  useEffect(() => {
    if (facultiesData?.data) {
      setFaculties(facultiesData.data);
    }
  }, [facultiesData]);

  // Load deans on mount
  useEffect(() => {
    const loadDeans = async () => {
      setIsLoadingDeans(true);
      try {
        const response = await usersApi.getAll(0, 100, { role: 'dean' });
        setDeans(response.data);
      } catch (error) {
        console.error('Failed to load deans:', error);
        addNotification('Failed to load deans', 'error');
      } finally {
        setIsLoadingDeans(false);
      }
    };
    loadDeans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      addNotification('Please fix errors in the form', 'error');
      return;
    }

    try {
      if (editingId) {
        const updateData: UpdateFacultyRequest = {
          name: values.name || undefined,
          code: values.code || undefined,
          description: values.description || undefined,
          deanId: values.deanId || undefined,
        };
        await updateFacultyMutation.mutateAsync({ id: editingId, data: updateData });
        addNotification('Faculty updated successfully', 'success');
      } else {
        const createData: CreateFacultyRequest = {
          name: values.name,
          code: values.code,
          description: values.description,
          deanId: values.deanId || undefined,
        };
        await createFacultyMutation.mutateAsync(createData);
        addNotification('Faculty created successfully', 'success');
      }
      resetForm();
      setShowForm(false);
      setEditingId(null);
      refetch();
    } catch (error) {
      console.error('Error saving faculty:', error);
      addNotification(
        editingId ? 'Failed to update faculty' : 'Failed to create faculty',
        'error'
      );
    }
  };

  const handleEdit = (faculty: Faculty) => {
    setEditingId(faculty.id);
    setValues({
      name: faculty.name,
      code: faculty.code,
      description: faculty.description || '',
      deanId: faculty.dean?.id || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this faculty?')) {
      try {
        await deleteFacultyMutation.mutateAsync(id);
        addNotification('Faculty deleted successfully', 'success');
        refetch();
      } catch (error) {
        console.error('Error deleting faculty:', error);
        addNotification('Failed to delete faculty', 'error');
      }
    }
  };

  const handleAssignDean = async (facultyId: string, userId: string) => {
    try {
      await assignDeanMutation.mutateAsync({
        facultyId,
        data: { userId },
      });
      addNotification('Dean assigned successfully', 'success');
      refetch();
    } catch (error) {
      console.error('Error assigning dean:', error);
      addNotification('Failed to assign dean', 'error');
    }
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
    setEditingId(null);
  };

  const filteredFaculties = faculties.filter(
    (faculty) =>
      faculty.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faculty.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <h1>Faculty Management</h1>

        <Card>
          <CardHeader>
            <div className={styles.headerActions}>
              <div style={{ flex: 1 }}>
                <input
                  type="text"
                  placeholder="Search by name or code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={styles.input}
                  style={{ width: '100%', maxWidth: '300px' }}
                />
              </div>
              <button
                onClick={() => {
                  resetForm();
                  setEditingId(null);
                  setShowForm(!showForm);
                }}
                className={styles.primaryButton}
              >
                {showForm ? 'Cancel' : '+ New Faculty'}
              </button>
            </div>
          </CardHeader>

          <CardBody>
            {showForm && (
              <form onSubmit={handleSubmit} className={styles.form}>
                <h3>{editingId ? 'Edit Faculty' : 'Create New Faculty'}</h3>

                <div className={styles.formGroup}>
                  <label>Faculty Name *</label>
                  <input
                    type="text"
                    value={values.name}
                    onChange={(e) => setValues({ ...values, name: e.target.value })}
                    className={styles.input}
                    placeholder="e.g., Faculty of Computing & Information Sciences"
                  />
                  {errors.name && <span className={styles.errorText}>{errors.name}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label>Faculty Code *</label>
                  <input
                    type="text"
                    value={values.code}
                    onChange={(e) => setValues({ ...values, code: e.target.value })}
                    className={styles.input}
                    placeholder="e.g., FCIS"
                  />
                  {errors.code && <span className={styles.errorText}>{errors.code}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label>Description</label>
                  <textarea
                    value={values.description}
                    onChange={(e) => setValues({ ...values, description: e.target.value })}
                    className={styles.input}
                    placeholder="Faculty description"
                    rows={3}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Assign Dean</label>
                  <select
                    value={values.deanId}
                    onChange={(e) => setValues({ ...values, deanId: e.target.value })}
                    className={styles.input}
                    disabled={isLoadingDeans}
                  >
                    <option value="">-- Select Dean (Optional) --</option>
                    {deans.map((dean) => (
                      <option key={dean.id} value={dean.id}>
                        {dean.firstName} {dean.lastName} ({dean.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formActions}>
                  <button type="submit" className={styles.primaryButton} disabled={Object.keys(errors).length > 0}>
                    {editingId ? 'Update Faculty' : 'Create Faculty'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className={styles.secondaryButton}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {isLoadingFaculties ? (
              <p>Loading faculties...</p>
            ) : filteredFaculties.length === 0 ? (
              <p>No faculties found. Create one to get started!</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Code</th>
                    <th>Description</th>
                    <th>Dean</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFaculties.map((faculty) => (
                    <tr key={faculty.id}>
                      <td>{faculty.name}</td>
                      <td>{faculty.code}</td>
                      <td>{faculty.description || '-'}</td>
                      <td>
                        {faculty.dean ? (
                          <span>
                            {faculty.dean.firstName} {faculty.dean.lastName}
                          </span>
                        ) : (
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value) {
                                handleAssignDean(faculty.id, e.target.value);
                              }
                            }}
                            className={styles.input}
                            style={{ width: '100%' }}
                          >
                            <option value="">Assign Dean</option>
                            {deans.map((dean) => (
                              <option key={dean.id} value={dean.id}>
                                {dean.firstName} {dean.lastName}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleEdit(faculty)}
                          className={styles.editBtn}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(faculty.id)}
                          className={styles.deleteBtn}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};

export default FacultyManagementPage;
