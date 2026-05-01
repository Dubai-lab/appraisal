import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import attachmentsApi from '../endpoints/attachments';
import { useCallback } from 'react';

/**
 * Hook for uploading attachments
 */
export const useUploadAttachment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      file,
      ownerType,
      ownerId,
      label,
    }: {
      file: File;
      ownerType: string;
      ownerId: string;
      label?: string;
    }) => attachmentsApi.upload(file, ownerType, ownerId, label),
    onSuccess: (_, variables) => {
      // Invalidate attachments query for this owner
      queryClient.invalidateQueries({
        queryKey: ['attachments', variables.ownerType, variables.ownerId],
      });
    },
  });
};

/**
 * Hook for fetching attachments by owner
 */
export const useGetAttachments = (ownerType: string, ownerId: string) => {
  return useQuery({
    queryKey: ['attachments', ownerType, ownerId],
    queryFn: () => attachmentsApi.getByOwner(ownerType, ownerId),
    enabled: !!ownerType && !!ownerId,
  });
};

/**
 * Hook for deleting attachments
 */
export const useDeleteAttachment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (attachmentId: string) => attachmentsApi.delete(attachmentId),
    onSuccess: () => {
      // Invalidate all attachments queries
      queryClient.invalidateQueries({
        queryKey: ['attachments'],
      });
    },
  });
};

/**
 * Hook for downloading attachments
 */
export const useDownloadAttachment = () => {
  return useCallback(
    (attachmentId: string, fileName: string) => {
      attachmentsApi.download(attachmentId, fileName);
    },
    []
  );
};
