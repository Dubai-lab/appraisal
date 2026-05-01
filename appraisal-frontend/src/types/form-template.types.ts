/**
 * form-template.types.ts
 * Type definitions for form template system
 */

export interface FormQuestion {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'rating' | 'checkbox' | 'select';
  required: boolean;
  order: number;
  options?: string[];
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

export interface FormTemplate {
  id: string;
  cycleId: string;
  name: string;
  description: string;
  questions: FormQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

export interface FormSubmission {
  id: string;
  templateId: string;
  employeeId: string;
  cycleId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  responses: Record<string, any>;
  status: 'draft' | 'submitted' | 'reviewed';
  submittedAt?: Date;
  draftSavedAt?: Date;
}
