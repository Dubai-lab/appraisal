/**
 * EmployeeDirectoryPage.tsx
 * HR page for viewing all employees with filtering, searching, and editing capabilities
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useHR } from '../../hooks/useHR';
import { useNotification } from '../../hooks/useNotification';
import { useNavigate } from 'react-router-dom';
import type { Employee } from '../../types/employee.types';
import styles from './hr.module.css';

interface EmployeeRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  employeeCode: string;
  department: string;
  jobTitle?: string;
  approvalStatus: string;
  createdAt: string;
}

export const EmployeeDirectoryPage = () => {
  const navigate = useNavigate();
  const { getAllEmployees, searchEmployees } = useHR();
  const { addNotification } = useNotification();

  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDepartment, setFilterDepartment] = useState<string>('');
  const [departments, setDepartments] = useState<string[]>([]);

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setIsLoading(true);
        const result = await getAllEmployees({
          approvalStatus: filterStatus === 'all' ? undefined : filterStatus,
          departmentId: filterDepartment || undefined,
          take: 100,
        });

        const employeeList = Array.isArray(result) ? result : (result.data || []);
        const mappedEmployees: EmployeeRow[] = employeeList.map((emp: Employee) => ({
          id: emp.id,
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          employeeCode: emp.employeeCode,
          department: emp.department?.name || 'N/A',
          jobTitle: emp.jobTitle || 'N/A',
          approvalStatus: emp.approvalStatus,
          createdAt: new Date(emp.createdAt).toLocaleDateString(),
        }));

        setEmployees(mappedEmployees);

        // Extract unique departments
        const uniqueDepts = [...new Set(mappedEmployees.map((e) => e.department))];
        setDepartments(uniqueDepts as string[]);
      } catch (error) {
        console.error('Error loading employees:', error);
        addNotification('Failed to load employees', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadEmployees();
  }, [filterStatus, filterDepartment, getAllEmployees, addNotification]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      const result = await getAllEmployees({ take: 100 });
      const employeeList = Array.isArray(result) ? result : (result.data || []);
      const mapped = employeeList.map((emp: Employee) => ({
        id: emp.id,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        employeeCode: emp.employeeCode,
        department: emp.department?.name || 'N/A',
        jobTitle: emp.jobTitle || 'N/A',
        approvalStatus: emp.approvalStatus,
        createdAt: new Date(emp.createdAt).toLocaleDateString(),
      }));
      setEmployees(mapped);
      return;
    }

    try {
      setIsLoading(true);
      const results = await searchEmployees(searchTerm);
      const mapped: EmployeeRow[] = results.map((emp: Employee) => ({
        id: emp.id,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        employeeCode: emp.employeeCode,
        department: emp.department?.name || 'N/A',
        jobTitle: emp.jobTitle || 'N/A',
        approvalStatus: emp.approvalStatus,
        createdAt: new Date(emp.createdAt).toLocaleDateString(),
      }));
      setEmployees(mapped);
    } catch (error) {
      console.error('Error searching employees:', error);
      addNotification('Search failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'approved':
        return '#10b981';
      case 'pending':
        return '#f59e0b';
      case 'rejected':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Employee Directory</h1>
            <p>View and manage all employees across departments</p>
          </div>
          <button
            className={styles.primaryButton}
            onClick={() => navigate('/hr/employees/new')}
          >
            + Create Employee
          </button>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardBody>
            <div className={styles.filterSection}>
              <form onSubmit={handleSearch} className={styles.filterRow}>
                <div className={styles.formGroup} style={{ flex: 1 }}>
                  <input
                    type="text"
                    placeholder="Search by name, email, or employee code..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.searchInput}
                  />
                </div>
                <button type="submit" className={styles.primaryButton}>
                  Search
                </button>
              </form>

              <div className={styles.filterRow}>
                <div className={styles.formGroup}>
                  <label>Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className={styles.selectInput}
                  >
                    <option value="all">All Statuses</option>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Department</label>
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className={styles.selectInput}
                  >
                    <option value="">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Employees Table */}
        <Card>
          <CardHeader>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Employees</h2>
              <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>Total: {employees.length} employee{employees.length !== 1 ? 's' : ''}</p>
            </div>
          </CardHeader>
          <CardBody>
            {isLoading ? (
              <div className={styles.loadingState}>
                <p>Loading employees...</p>
              </div>
            ) : employees.length > 0 ? (
              <div className={styles.employeeTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Employee Code</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Job Title</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Added Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => (
                      <tr key={employee.id}>
                        <td>
                          <span className={styles.badge}>{employee.employeeCode}</span>
                        </td>
                        <td>
                          <strong>
                            {employee.firstName} {employee.lastName}
                          </strong>
                        </td>
                        <td>{employee.email}</td>
                        <td>{employee.jobTitle}</td>
                        <td>{employee.department}</td>
                        <td>
                          <span
                            className={styles.statusBadge}
                            style={{
                              backgroundColor: `${getStatusColor(employee.approvalStatus)}20`,
                              color: getStatusColor(employee.approvalStatus),
                            }}
                          >
                            {employee.approvalStatus.charAt(0).toUpperCase() +
                              employee.approvalStatus.slice(1)}
                          </span>
                        </td>
                        <td>{employee.createdAt}</td>
                        <td>
                          <button
                            className={styles.viewButton}
                            onClick={() =>
                              navigate(`/hr/employees/${employee.id}`, {
                                state: { employee },
                              })
                            }
                          >
                            View
                          </button>
                          <button
                            className={styles.viewButton}
                            onClick={() =>
                              navigate(`/hr/employees/${employee.id}/update-department`)
                            }
                            style={{ marginLeft: '0.5rem', backgroundColor: '#2196F3' }}
                          >
                            Transfer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>📭 No employees found</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
