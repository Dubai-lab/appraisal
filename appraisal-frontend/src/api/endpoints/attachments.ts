/**
 * Attachments API Endpoints
 * Handles file upload and attachment management
 */

import type { Attachment } from '../../types/attachment.types';
import api from '../axiosConfig';

const attachmentsApi = {
  // Upload a file for a review or other owner
  upload: (
    file: File,
    ownerType: string,
    ownerId: string,
    label?: string,
  ): Promise<Attachment> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('ownerType', ownerType);
    formData.append('ownerId', ownerId);
    if (label) {
      formData.append('label', label);
    }

    return api
      .post('/attachments/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((res) => res.data);
  },

  // Get all attachments for an owner
  getByOwner: (ownerType: string, ownerId: string): Promise<Attachment[]> =>
    api
      .get(`/attachments/${ownerType}/${ownerId}`)
      .then((res) => res.data),

  // Download an attachment
  download: async (id: string, fileName: string) => {
    try {
      const response = await api.get(`/attachments/download/${id}`, {
        responseType: 'blob',
      });

      // Create a blob URL directly from response.data (which is already a Blob)
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      throw error;
    }
  },

  // Delete an attachment
  delete: (id: string): Promise<{ message: string }> =>
    api.delete(`/attachments/${id}`).then((res) => res.data),
};

export default attachmentsApi;
