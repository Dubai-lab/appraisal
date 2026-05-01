/**
 * DocumentsUploadPage.tsx
 * HR page for uploading employee documents like contracts, IDs, certificates, and CVs
 */

import { useState, useRef } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useHR } from '../../hooks/useHR';
import { useNotification } from '../../hooks/useNotification';
import { useNavigate, useParams } from 'react-router-dom';
import styles from './hr.module.css';

interface DocumentType {
  name: string;
  description: string;
  icon: string;
}

const DOCUMENT_TYPES: DocumentType[] = [
  { name: 'Employment Contract', description: 'Employee contract document', icon: '📄' },
  { name: 'National ID', description: 'Copy of national ID', icon: '🪪' },
  { name: 'Certificate', description: 'Academic or professional certificate', icon: '🎓' },
  { name: 'CV/Resume', description: 'Curriculum Vitae or Resume', icon: '📋' },
  { name: 'Other', description: 'Other supporting documents', icon: '📎' },
];

interface SelectedFile {
  file: File;
  name: string;
  type: string;
}

export const DocumentsUploadPage = () => {
  const navigate = useNavigate();
  const { id: employeeId } = useParams<{ id: string }>();
  const { uploadDocuments } = useHR();
  const { addNotification } = useNotification();

  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const files = e.currentTarget.files;
    if (!files) return;

    const newFiles: SelectedFile[] = Array.from(files).map((file) => ({
      file,
      name: file.name,
      type: docType,
    }));

    setSelectedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedFiles.length === 0) {
      addNotification('Please select at least one file to upload', 'error');
      return;
    }

    if (!employeeId) {
      addNotification('Employee ID is required', 'error');
      return;
    }

    try {
      setIsLoading(true);
      const files = selectedFiles.map((sf) => sf.file);
      await uploadDocuments(employeeId, files);

      // Reset form
      setSelectedFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Navigate back
      setTimeout(() => {
        navigate(`/hr/employees/${employeeId}`);
      }, 1500);
    } catch (error) {
      console.error('Error uploading documents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div>
          <h1 className={styles.pageTitle}>Upload Employee Documents</h1>
          <p className={styles.pageSubtitle}>
            Upload supporting documents for employee record verification
          </p>
        </div>

        {/* Document Types Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {DOCUMENT_TYPES.map((docType) => (
            <Card key={docType.name}>
              <CardBody>
                <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{docType.icon}</div>
                  <h3 style={{ margin: '0.5rem 0', fontSize: '1rem', fontWeight: '600', color: '#1f2937' }}>
                    {docType.name}
                  </h3>
                  <p style={{ margin: '0.25rem 0 1rem 0', color: '#6b7280', fontSize: '0.9rem' }}>
                    {docType.description}
                  </p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => handleFileSelect(e, docType.name)}
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    style={{ display: 'none' }}
                    id={`file-${docType.name}`}
                  />
                  <label htmlFor={`file-${docType.name}`} style={{ cursor: 'pointer' }}>
                    <button
                      type="button"
                      className={styles.primaryButton}
                      onClick={() => document.getElementById(`file-${docType.name}`)?.click()}
                      style={{ width: '100%' }}
                    >
                      Select File
                    </button>
                  </label>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        {/* Selected Files */}
        {selectedFiles.length > 0 && (
          <Card>
            <CardHeader>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Selected Files</h2>
                <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>{selectedFiles.length} file(s) selected</p>
              </div>
            </CardHeader>
            <CardBody>
              <div className={styles.fileList}>
                {selectedFiles.map((sf, index) => (
                  <div key={index} className={styles.fileItem}>
                    <div>
                      <div className={styles.fileName}>
                        <strong>{sf.type}</strong>: {sf.name}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.25rem' }}>
                        {(sf.file.size / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => handleRemoveFile(index)}
                    >
                      ✕ Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Upload Form */}
              <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.cancelBtn}
                    onClick={() => navigate(`/hr/employees/${employeeId}`)}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={isLoading || selectedFiles.length === 0}
                  >
                    {isLoading ? 'Uploading...' : `Upload ${selectedFiles.length} File(s)`}
                  </button>
                </div>
              </form>
            </CardBody>
          </Card>
        )}

        {/* Info Card */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Document Requirements</h2>
          </CardHeader>
          <CardBody className={styles.infoBox}>
            <p>
              <strong>📋 Accepted File Types:</strong>
            </p>
            <ul>
              <li>PDF documents (.pdf)</li>
              <li>Word documents (.doc, .docx)</li>
              <li>Images (.jpg, .jpeg, .png)</li>
            </ul>
            <p style={{ marginTop: '1rem' }}>
              <strong>💾 File Size Limit:</strong> Maximum 10MB per file
            </p>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
