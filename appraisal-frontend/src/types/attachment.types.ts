/**
 * Attachment TypeScript Types
 */

export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  contentType?: string;
  uploadedBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: Date;
}

export interface UploadAttachmentRequest {
  file: File;
  ownerType: string;
  ownerId: string;
  label?: string;
}
