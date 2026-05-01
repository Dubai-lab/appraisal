import React, { useState, useRef, useCallback } from 'react';
import type { FormQuestion } from '../../types/form-template.types';
import {
  useUploadAttachment,
  useGetAttachments,
  useDeleteAttachment,
  useDownloadAttachment,
} from '../../api/hooks/useAttachmentsApi';

interface QuestionFileUploadProps {
  question?: FormQuestion; // Optional - can be used for form questions or just attachments
  value?: string[]; // Array of attachment IDs
  onChange?: (attachmentIds: string[]) => void;
  questionAttachments?: string[]; // Alternative prop name for attachments
  onAttachmentsChange?: (attachmentIds: string[]) => void;
  ownerType: string;
  ownerId: string;
  disabled?: boolean;
}

export const QuestionFileUpload: React.FC<QuestionFileUploadProps> = ({
  question,
  value,
  onChange,
  questionAttachments,
  onAttachmentsChange,
  ownerType,
  ownerId,
  disabled = false,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useUploadAttachment();
  const deleteMutation = useDeleteAttachment();
  const download = useDownloadAttachment();

  // Use provided attachment handlers or fall back to value/onChange
  const attachments = questionAttachments ?? value ?? [];
  const handleAttachmentChange = onAttachmentsChange ?? onChange ?? (() => {});

  // Get all attachments for this owner, then filter by those associated with this question
  const { data: allAttachments = [] } = useGetAttachments(ownerType, ownerId);
  const attachmentFiles = allAttachments.filter(att => attachments.includes(att.id));

  // Get validation rules with safe defaults (for attachments, not strict like form questions)
  const acceptedTypes: string[] = [];  // Allow any files for attachments
  const maxFileSize = 100 * 1024 * 1024; // 100MB default for attachments
  const maxFiles = 10; // 10 files max for attachments

  const getAcceptedMimeTypes = (): string[] => {
    // Accept common document types
    return [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'image/jpeg',
      'image/png',
      'image/gif',
      'text/plain'
    ];
  };

  const validateFile = (file: File): string | null => {
    if (file.size > maxFileSize) {
      return `${file.name} exceeds ${Math.round(maxFileSize / 1024 / 1024)}MB limit`;
    }

    const acceptedMimes = getAcceptedMimeTypes();
    if (acceptedMimes.length > 0 && !acceptedMimes.includes(file.type)) {
      return `${file.name} has unsupported file type. Accepted: ${acceptedTypes.join(', ')}`;
    }

    return null;
  };

  const handleUpload = useCallback(
    // eslint-disable-next-line react-hooks/exhaustive-deps
    async (files: FileList) => {
      const newErrors: string[] = [];
      const validFiles: File[] = [];

      // Check if we've reached max files
      if (attachments.length + files.length > maxFiles) {
        newErrors.push(
          `Cannot upload more than ${maxFiles} files (currently have ${attachments.length})`
        );
        setUploadErrors(newErrors);
        return;
      }

      // Validate all files first
      for (let i = 0; i < files.length; i++) {
        const error = validateFile(files[i]);
        if (error) {
          newErrors.push(error);
        } else {
          validFiles.push(files[i]);
        }
      }

      setUploadErrors(newErrors);

      // Upload valid files
      const uploadedIds: string[] = [];
      for (const file of validFiles) {
        try {
          const response = await uploadMutation.mutateAsync({
            file,
            ownerType,
            ownerId,
            label: question ? `${question.label} - ${file.name}` : file.name,
          });
          uploadedIds.push(response.id);
        } catch (error) {
          newErrors.push(
            `Failed to upload ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`
          );
          setUploadErrors([...newErrors]);
        }
      }

      // Update the value with new attachment IDs
      if (uploadedIds.length > 0) {
        const newValue = [...attachments, ...uploadedIds];
        handleAttachmentChange(newValue);
      }

      // Clear input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attachments.length, maxFiles, attachments, handleAttachmentChange, uploadMutation, ownerType, ownerId, question?.label]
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

  const handleDelete = async (attachmentId: string) => {
    try {
      await deleteMutation.mutateAsync(attachmentId);
      // Remove from value
      const newValue = attachments.filter(id => id !== attachmentId);
      handleAttachmentChange(newValue);
    } catch (error) {
      console.error('Failed to delete attachment:', error);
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

  const acceptedMimes = getAcceptedMimeTypes();

  return (
    <div style={{ marginBottom: '1rem' }}>
      {/* Help text */}
      {question?.helpText && (
        <p
          style={{
            margin: '0 0 0.5rem 0',
            color: '#6b7280',
            fontSize: '0.875rem',
          }}
        >
          {question.helpText}
        </p>
      )}

      {/* Validation info */}
      <div
        style={{
          marginBottom: '0.5rem',
          fontSize: '0.75rem',
          color: '#6b7280',
        }}
      >
        {acceptedTypes.length > 0 && (
          <div>Accepted types: {acceptedTypes.join(', ')}</div>
        )}
        <div>
          Max size: {Math.round(maxFileSize / 1024 / 1024)}MB per file • Max files: {maxFiles}
        </div>
      </div>

      {/* Upload area */}
      {attachmentFiles.length < maxFiles && (
        <div
          style={{
            border: `2px dashed ${dragActive ? '#3b82f6' : disabled ? '#9ca3af' : '#d1d5db'}`,
            borderRadius: '0.5rem',
            padding: '1rem',
            textAlign: 'center',
            cursor: disabled ? 'not-allowed' : 'pointer',
            backgroundColor: dragActive ? '#eff6ff' : disabled ? '#f3f4f6' : '#f9fafb',
            transition: 'all 0.2s',
            opacity: disabled ? 0.6 : 1,
          }}
          onDragEnter={disabled ? undefined : handleDrag}
          onDragLeave={disabled ? undefined : handleDrag}
          onDragOver={disabled ? undefined : handleDrag}
          onDrop={disabled ? undefined : handleDrop}
          onClick={disabled ? undefined : () => fileInputRef.current?.click()}
        >
          <div style={{ color: disabled ? '#9ca3af' : '#6b7280', marginBottom: '0.5rem' }}>
            {disabled ? '💡 Save as draft first to upload files' : '📎 Drag & drop files here or click to browse'}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
            {attachmentFiles.length}/{maxFiles} files uploaded
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            style={{ display: 'none' }}
            onChange={handleChange}
            accept={acceptedMimes.join(',')}
            disabled={disabled}
          />
        </div>
      )}

      {/* Upload errors */}
      {uploadErrors.length > 0 && (
        <div style={{ marginTop: '0.5rem' }}>
          {uploadErrors.map((error, idx) => (
            <div
              key={idx}
              style={{
                color: '#ef4444',
                fontSize: '0.75rem',
                marginBottom: '0.25rem',
              }}
            >
              ⚠️ {error}
            </div>
          ))}
        </div>
      )}

      {/* Uploaded files */}
      {attachmentFiles.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <div
            style={{
              fontSize: '0.875rem',
              fontWeight: '600',
              marginBottom: '0.5rem',
              color: '#1f2937',
            }}
          >
            Uploaded Files:
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {attachmentFiles.map((attachment) => (
              <li
                key={attachment.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.5rem',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '0.25rem',
                  marginBottom: '0.25rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  <span style={{ marginRight: '0.5rem' }}>
                    {getFileIcon(attachment.contentType)}
                  </span>
                  <button
                    type="button"
                    onClick={() => download(attachment.id, attachment.fileName)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#3b82f6',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      fontSize: '0.875rem',
                    }}
                  >
                    {attachment.fileName}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(attachment.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ef4444',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    padding: '0 0.25rem',
                  }}
                  disabled={deleteMutation.isPending}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {uploadMutation.isPending && (
        <div
          style={{
            marginTop: '0.5rem',
            color: '#6b7280',
            fontSize: '0.875rem',
          }}
        >
          ⏳ Uploading files...
        </div>
      )}
    </div>
  );
};