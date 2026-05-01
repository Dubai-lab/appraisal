/**
 * useFormTemplatesApi.ts
 * React Query hooks for form template API endpoints
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../axiosConfig';
import type { FormTemplate } from '../../types/form-template.types';

interface FormQuestionInput {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'rating' | 'checkbox' | 'select';
  required: boolean;
  options?: string[];
  order?: number;
  helpText?: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: string;
    errorMessage?: string;
  };
}

interface CreateFormTemplateDto {
  name: string;
  description?: string;
  questions: FormQuestionInput[];
}

interface UpdateFormTemplateDto {
  name?: string;
  description?: string;
  questions?: FormQuestionInput[];
}

/**
 * Create a new form template for a cycle
 */
export const useCreateFormTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      cycleId,
      data,
    }: {
      cycleId: string;
      data: CreateFormTemplateDto;
    }) => {
      const response = await apiClient.post(
        `/form-templates/cycle/${cycleId}`,
        data
      );
      return response.data;
    },
    onSuccess: (_, { cycleId }) => {
      // Invalidate templates query for this cycle
      queryClient.invalidateQueries({
        queryKey: ['formTemplates', cycleId],
      });
    },
  });
};

/**
 * Get all form templates for a specific cycle
 */
export const useGetFormTemplatesByCycle = (cycleId: string | null) => {
  return useQuery<FormTemplate[], Error>({
    queryKey: ['formTemplates', cycleId],
    queryFn: async () => {
      if (!cycleId) {
        return [];
      }
      const response = await apiClient.get(
        `/form-templates/cycle/${cycleId}`
      );
      return response.data;
    },
    enabled: !!cycleId,
  });
};

/**
 * Get a single form template by ID
 */
export const useGetFormTemplate = (templateId: string | null) => {
  return useQuery<FormTemplate, Error>({
    queryKey: ['formTemplate', templateId],
    queryFn: async () => {
      if (!templateId) {
        throw new Error('Template ID is required');
      }
      const response = await apiClient.get(`/form-templates/${templateId}`);
      return response.data;
    },
    enabled: !!templateId,
  });
};

/**
 * Get a single form template with cycle details
 */
export const useGetFormTemplateWithCycle = (templateId: string | null) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return useQuery<FormTemplate & { cycle: any }, Error>({
    queryKey: ['formTemplate', templateId, 'withCycle'],
    queryFn: async () => {
      if (!templateId) {
        throw new Error('Template ID is required');
      }
      const response = await apiClient.get(
        `/form-templates/${templateId}/with-cycle`
      );
      return response.data;
    },
    enabled: !!templateId,
  });
};

/**
 * Update a form template
 */
export const useUpdateFormTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      templateId,
      data,
    }: {
      templateId: string;
      data: UpdateFormTemplateDto;
    }) => {
      const response = await apiClient.patch(
        `/form-templates/${templateId}`,
        data
      );
      return response.data;
    },
    onSuccess: (_, { templateId }) => {
      // Invalidate template queries
      queryClient.invalidateQueries({
        queryKey: ['formTemplate', templateId],
      });
    },
  });
};

/**
 * Delete a form template
 */
export const useDeleteFormTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (templateId: string) => {
      await apiClient.delete(`/form-templates/${templateId}`);
    },
    onSuccess: () => {
      // Invalidate all template queries
      queryClient.invalidateQueries({
        queryKey: ['formTemplates'],
      });
      queryClient.invalidateQueries({
        queryKey: ['formTemplate'],
      });
    },
  });
};
