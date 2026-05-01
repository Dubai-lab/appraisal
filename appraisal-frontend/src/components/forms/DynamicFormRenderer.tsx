/**
 * DynamicFormRenderer.tsx
 * Renders forms based on template design with client-side validation
 */

import { useState } from 'react';
import styles from './forms.module.css';
import type { FormQuestion, FormTemplate } from '../../types/form-template.types';

interface FormResponse {
  [questionId: string]: string | number | string[] | File[];
}

interface DynamicFormRendererProps {
  template: FormTemplate;
  onSubmit: (responses: FormResponse) => void;
  onSaveDraft?: (responses: FormResponse) => void;
  isReadOnly?: boolean;
  initialResponses?: FormResponse;
}

export const DynamicFormRenderer = ({
  template,
  onSubmit,
  onSaveDraft,
  isReadOnly = false,
  initialResponses = {},
}: DynamicFormRendererProps) => {
  const [responses, setResponses] = useState<FormResponse>(initialResponses);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    template.questions.forEach((question: FormQuestion) => {
      const value = responses[question.id];

      // Check required fields
      if (question.required) {
        if (
          value === undefined ||
          value === null ||
          (typeof value === 'string' && value.trim() === '') ||
          (Array.isArray(value) && value.length === 0)
        ) {
          newErrors[question.id] = `${question.label} is required`;
        }
      }

      // Type-specific validation
      if (value && question.type === 'number') {
        if (isNaN(Number(value))) {
          newErrors[question.id] = `${question.label} must be a valid number`;
        }
      }

      if (value && question.type === 'rating') {
        const numValue = Number(value);
        if (isNaN(numValue) || numValue < 1 || numValue > 5) {
          newErrors[question.id] = `${question.label} must be a rating between 1 and 5`;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResponseChange = (questionId: string, value: string | number | string[]) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[questionId]) {
      setErrors((prev) => ({
        ...prev,
        [questionId]: '',
      }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(responses);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    setIsSubmitting(true);
    try {
      if (onSaveDraft) {
        await onSaveDraft(responses);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderQuestion = (question: FormQuestion) => {
    const value = responses[question.id] || '';
    const error = errors[question.id];
    const isError = !!error;

    // Filter out File[] from baseProps - only for non-file inputs
    const getStringValue = () => {
      if (Array.isArray(value) && value.length > 0 && value[0] instanceof File) {
        return '';
      }
      return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
    };

    const baseProps = {
      value: getStringValue(),
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        handleResponseChange(question.id, e.target.value),
      disabled: isReadOnly,
      className: `${styles.input} ${isError ? styles.inputError : ''}`,
    };

    return (
      <div key={question.id} className={styles.formField}>
        <label className={styles.label}>
          {question.label}
          {question.required && <span className={styles.required}>*</span>}
        </label>

        {question.helpText && (
          <div className={styles.helpText}>{question.helpText}</div>
        )}

        {question.type === 'text' && (
          <input
            {...baseProps}
            type="text"
            placeholder={`Enter ${question.label.toLowerCase()}`}
          />
        )}

        {question.type === 'textarea' && (
          <textarea
            {...baseProps}
            placeholder={`Enter ${question.label.toLowerCase()}`}
            rows={4}
            className={`${styles.textarea} ${isError ? styles.textareaError : ''}`}
          />
        )}

        {question.type === 'number' && (
          <input
            {...baseProps}
            type="number"
            placeholder="Enter a number"
          />
        )}

        {question.type === 'rating' && (
          <div className={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                onClick={() => handleResponseChange(question.id, rating.toString())}
                disabled={isReadOnly}
                className={`${styles.ratingButton} ${
                  Number(value) === rating ? styles.ratingButtonActive : ''
                }`}
                type="button"
              >
                {rating}
              </button>
            ))}
            {value && (
              <span style={{ marginLeft: '1rem', color: '#6b7280' }}>
                Rating: {typeof value === 'string' || typeof value === 'number' ? value : ''}/5
              </span>
            )}
          </div>
        )}

        {question.type === 'select' && (
          <select
            {...baseProps}
            className={`${styles.input} ${isError ? styles.inputError : ''}`}
            defaultValue=""
          >
            <option value="">Select an option...</option>
            {question.options?.map((option: string, index: number) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        )}

        {question.type === 'checkbox' && (
          <div className={styles.checkboxGroup}>
            {question.options?.map((option: string, index: number) => {
              const currentValue = responses[question.id];
              const isChecked = Array.isArray(currentValue) && 
                !(currentValue as unknown[]).some(v => v instanceof File) &&
                (currentValue as string[]).includes(option);
              return (
                <label key={index} className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    value={option}
                    checked={isChecked}
                    onChange={(e) => {
                      const currentValues: string[] = Array.isArray(responses[question.id]) && 
                        !(responses[question.id] as unknown[]).some((v: unknown) => v instanceof File)
                        ? (responses[question.id] as string[]) 
                        : [];
                      const newValues = e.target.checked
                        ? [...currentValues, option]
                        : currentValues.filter((v: string) => v !== option);
                      handleResponseChange(question.id, newValues);
                    }}
                    disabled={isReadOnly}
                    style={{ marginRight: '0.5rem' }}
                  />
                  {option}
                </label>
              );
            })}
          </div>
        )}

        {error && <div className={styles.errorMessage}>{error}</div>}
      </div>
    );
  };

  return (
    <div className={styles.dynamicFormRenderer}>
      <div className={styles.formHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <img
            src="/logo.png"
            alt="University Logo"
            style={{ height: '50px', width: 'auto' }}
          />
          <div>
            <h2 style={{ margin: '0 0 0.25rem 0' }}>{template.name}</h2>
            {template.description && <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>{template.description}</p>}
          </div>
        </div>
      </div>

      <form className={styles.formContent}>
        {template.questions.map((question: FormQuestion) => renderQuestion(question))}
      </form>

      {!isReadOnly && (
        <div className={styles.formActions}>
          {onSaveDraft && (
            <button
              className={styles.secondaryButton}
              onClick={handleSaveDraft}
              disabled={isSubmitting}
            >
              Save Draft
            </button>
          )}
          <button
            className={styles.primaryButton}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      )}
    </div>
  );
};
