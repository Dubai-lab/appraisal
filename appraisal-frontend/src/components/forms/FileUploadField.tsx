import React, { useState, useRef, useCallback } from 'react';
import type { Attachment } from '../../types/attachment.types';
import {
  useUploadAttachment,
  useGetAttachments,
  useDeleteAttachment,
  useDownloadAttachment,
} from '../../api/hooks/useAttachmentsApi';
import styles from './FileUploadField.module.css';

interface FileUploadFieldProps {
  ownerType: string;
  ownerId: string;
  onFilesUploaded?: (attachments: Attachment[]) => void;
  maxFiles?: number;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
  'image/gif',
  'text/plain',
];

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  ownerType,
  ownerId,
  onFilesUploaded,
  maxFiles = 5,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useUploadAttachment();
  const { data: attachments = [] } = useGetAttachments(ownerType, ownerId);
  const deleteMutation = useDeleteAttachment();
  const download = useDownloadAttachment();

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `${file.name} exceeds 10MB limit`;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `${file.name} has unsupported file type`;
    }
    return null;
  };

  const handleUpload = useCallback(
    async (files: FileList) => {
      const newErrors: string[] = [];
      const validFiles: File[] = [];

      // Validate all files first
      for (let i = 0; i < files.length; i++) {
        const error = validateFile(files[i]);
        if (error) {
          newErrors.push(error);
        } else {
          validFiles.push(files[i]);
        }
      }

      // Check if we've reached max files
      if (attachments.length + validFiles.length > maxFiles) {
        newErrors.push(
          `Cannot upload more than ${maxFiles} files total (currently have ${attachments.length})`
        );
      }

      setUploadErrors(newErrors);

      // Upload valid files
      for (const file of validFiles) {
        try {
          await uploadMutation.mutateAsync({
            file,
            ownerType,
            ownerId,
          });
        } catch (error) {
          newErrors.push(
            `Failed to upload ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`
          );
          setUploadErrors([...newErrors]);
        }
      }

      // Clear input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      if (onFilesUploaded && validFiles.length > 0) {
        onFilesUploaded(attachments);
      }
    },
    [attachments, ownerId, ownerType, uploadMutation, maxFiles, onFilesUploaded]
  );

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleUpload(e.target.files);
    }
  };

  const getFileIcon = (contentType?: string): string => {
    if (!contentType) return '📄';
    if (contentType.includes('pdf')) return '📕';
    if (contentType.includes('word') || contentType.includes('document'))
      return '📘';
    if (contentType.includes('sheet') || contentType.includes('excel'))
      return '📗';
    if (contentType.includes('image')) return '🖼️';
    return '📄';
  };

  return (
    <div className={styles.container}>
      <div className={styles.uploadSection}>
        <h3 className={styles.title}>Supporting Documents (Optional)</h3>
        <p className={styles.subtitle}>
          Attach PDFs, documents, or images to support your self-review
        </p>

        {attachments.length < maxFiles && (
          <div
            className={`${styles.dropZone} ${dragActive ? styles.active : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className={styles.dropContent}>
              <span className={styles.dropIcon}>📁</span>
              <p className={styles.dropText}>
                Drag files here or click to browse
              </p>
              <p className={styles.dropSubtext}>
                Max 10MB per file • PDF, Word, Excel, Images, Text
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className={styles.fileInput}
              onChange={handleChange}
              accept={ALLOWED_TYPES.join(',')}
              disabled={attachments.length >= maxFiles}
            />
          </div>
        )}

        {uploadErrors.length > 0 && (
          <div className={styles.errorsList}>
            {uploadErrors.map((error, idx) => (
              <div key={idx} className={styles.errorItem}>
                ⚠️ {error}
              </div>
            ))}
          </div>
        )}

        {uploadMutation.isPending && (
          <div className={styles.uploadingMessage}>
            ⏳ Uploading files...
          </div>
        )}

        {attachments.length > 0 && (
          <div className={styles.filesList}>
            <h4 className={styles.filesTitle}>
              Attached Files ({attachments.length}/{maxFiles})
            </h4>
            <ul className={styles.filesUl}>
              {attachments.map((attachment) => (
                <li key={attachment.id} className={styles.fileItem}>
                  <div className={styles.fileInfo}>
                    <span className={styles.fileIcon}>
                      {getFileIcon(attachment.contentType)}
                    </span>
                    <div className={styles.fileDetails}>
                      <button
                        type="button"
                        className={styles.fileName}
                        onClick={() =>
                          download(attachment.id, attachment.fileName)
                        }
                      >
                        {attachment.fileName}
                      </button>
                      <span className={styles.fileUploader}>
                        Uploaded by {attachment.uploadedBy?.firstName}{' '}
                        {attachment.uploadedBy?.lastName} •{' '}
                        {new Date(attachment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={() => deleteMutation.mutate(attachment.id)}
                    disabled={deleteMutation.isPending}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
