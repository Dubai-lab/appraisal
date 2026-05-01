/**
 * CreateEmployeePage.tsx
 * HR page for creating new employees - will be pending admin approval
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useHR } from '../../hooks/useHR';
import { useAdmin } from '../../hooks/useAdmin';
import { useNotification } from '../../hooks/useNotification';
import { useNavigate } from 'react-router-dom';
import styles from './hr.module.css';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface FormData {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  nationalId: string;
  address: string;
  jobTitle: string;
  departmentId: string;
  dateOfBirth: string;
  dateOfHire: string;
}

export const CreateEmployeePage = () => {
  const navigate = useNavigate();
  const { createEmployee } = useHR();
  const { getDepartments } = useAdmin();
  const { addNotification } = useNotification();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDepartmentsLoading, setIsDepartmentsLoading] = useState(true);
  const [formData, setFormData] = useState<FormData>({
    employeeCode: '',
    firstName: '',
    lastName: '',
    email: '',
    nationalId: '',
    address: '',
    jobTitle: '',
    departmentId: '',
    dateOfBirth: '',
    dateOfHire: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Generate unique employee code
  const generateEmployeeCode = (): string => {
    const timestamp = Date.now().toString().slice(-6); // Last 6 digits of timestamp
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `EMP${timestamp}${random}`;
  };

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        setIsDepartmentsLoading(true);
        const depts = await getDepartments();
        setDepartments(depts);
        // Generate employee code on component mount
        setFormData((prev) => ({
          ...prev,
          employeeCode: generateEmployeeCode(),
        }));
      } catch (error) {
        console.error('Error loading departments:', error);
        addNotification('Failed to load departments', 'error');
      } finally {
        setIsDepartmentsLoading(false);
      }
    };

    loadDepartments();
  }, [getDepartments, addNotification]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.employeeCode.trim()) newErrors.employeeCode = 'Employee code is required';
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.nationalId.trim()) newErrors.nationalId = 'National ID is required';
    if (!formData.jobTitle.trim()) newErrors.jobTitle = 'Job title is required';
    if (!formData.departmentId) newErrors.departmentId = 'Department is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      addNotification('Please fix the errors in the form', 'error');
      return;
    }

    try {
      setIsLoading(true);
      await createEmployee({
        employeeCode: formData.employeeCode.trim(),
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        nationalId: formData.nationalId.trim(),
        address: formData.address.trim() || undefined,
        jobTitle: formData.jobTitle.trim() || undefined,
        departmentId: formData.departmentId,
        dateOfBirth: formData.dateOfBirth || undefined,
        dateOfHire: formData.dateOfHire || undefined,
      });

      // Reset form
      setFormData({
        employeeCode: '',
        firstName: '',
        lastName: '',
        email: '',
        nationalId: '',
        address: '',
        jobTitle: '',
        departmentId: '',
        dateOfBirth: '',
        dateOfHire: '',
      });

      // Navigate back after short delay
      setTimeout(() => {
        navigate('/hr/employees');
      }, 1500);
    } catch (error) {
      console.error('Error creating employee:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div>
          <h1 className={styles.pageTitle}>Create New Employee</h1>
          <p className={styles.pageSubtitle}>
            Create a new employee record - it will be sent for admin approval
          </p>
        </div>

        {/* Form Card */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Employee Information</h2>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} className={styles.form}>
              {/* Row 1: Employee Code & First Name */}
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="employeeCode">
                    Employee Code *
                    <span style={{ fontSize: '0.8rem', color: '#6b7280', marginLeft: '0.5rem' }}>
                      (Auto-generated)
                    </span>
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="text"
                      id="employeeCode"
                      name="employeeCode"
                      value={formData.employeeCode}
                      readOnly
                      style={{
                        backgroundColor: '#f3f4f6',
                        cursor: 'not-allowed',
                        flex: 1,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newCode = generateEmployeeCode();
                        setFormData((prev) => ({
                          ...prev,
                          employeeCode: newCode,
                        }));
                        addNotification('Employee code regenerated', 'info');
                      }}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#e5e7eb',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        (e.target as HTMLButtonElement).style.backgroundColor = '#d1d5db';
                      }}
                      onMouseLeave={(e) => {
                        (e.target as HTMLButtonElement).style.backgroundColor = '#e5e7eb';
                      }}
                    >
                      🔄 Regenerate
                    </button>
                  </div>
                  {errors.employeeCode && (
                    <span className={styles.errorMessage}>{errors.employeeCode}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="firstName">First Name *</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="John"
                    required
                  />
                  {errors.firstName && (
                    <span className={styles.errorMessage}>{errors.firstName}</span>
                  )}
                </div>
              </div>

              {/* Row 2: Last Name & Email */}
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="lastName">Last Name *</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Doe"
                    required
                  />
                  {errors.lastName && (
                    <span className={styles.errorMessage}>{errors.lastName}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john.doe@company.com"
                    required
                  />
                  {errors.email && (
                    <span className={styles.errorMessage}>{errors.email}</span>
                  )}
                </div>
              </div>

              {/* Row 3: National ID & Job Title */}
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="nationalId">National ID *</label>
                  <input
                    type="text"
                    id="nationalId"
                    name="nationalId"
                    value={formData.nationalId}
                    onChange={handleChange}
                    placeholder="e.g., 123-456-789"
                    required
                  />
                  {errors.nationalId && (
                    <span className={styles.errorMessage}>{errors.nationalId}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="jobTitle">Job Title *</label>
                  <input
                    type="text"
                    id="jobTitle"
                    name="jobTitle"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    placeholder="e.g., Software Developer"
                    required
                  />
                  {errors.jobTitle && (
                    <span className={styles.errorMessage}>{errors.jobTitle}</span>
                  )}
                </div>
              </div>

              {/* Row 4: Department & Date of Birth */}
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="departmentId">Department *</label>
                  {isDepartmentsLoading ? (
                    <select disabled>
                      <option>Loading departments...</option>
                    </select>
                  ) : (
                    <select
                      id="departmentId"
                      name="departmentId"
                      value={formData.departmentId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select a department</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name} ({dept.code})
                        </option>
                      ))}
                    </select>
                  )}
                  {errors.departmentId && (
                    <span className={styles.errorMessage}>{errors.departmentId}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="dateOfBirth">Date of Birth</label>
                  <input
                    type="date"
                    id="dateOfBirth"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Row 5: Date of Hire */}
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="dateOfHire">Date of Hire</label>
                  <input
                    type="date"
                    id="dateOfHire"
                    name="dateOfHire"
                    value={formData.dateOfHire}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Row 6: Address */}
              <div className={styles.formGroup}>
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street address, city, state, zip code"
                  style={{ minHeight: '80px' }}
                />
              </div>

              {/* Form Actions */}
              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => navigate('/hr/employees')}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating...' : 'Create Employee'}
                </button>
              </div>
            </form>
          </CardBody>
        </Card>

        {/* Info Section */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Information</h2>
          </CardHeader>
          <CardBody className={styles.infoBox}>
            <p>
              <strong>📌 Important:</strong> When you create an employee, their record will be
              marked as pending admin approval. Once approved by an admin:
            </p>
            <ul>
              <li>✓ A user account will be created automatically</li>
              <li>✓ Default password will be sent to their email</li>
              <li>✓ Employee will be able to login and access the system</li>
              <li>✓ You can assign managers and upload documents after approval</li>
            </ul>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
