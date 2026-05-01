/**
 * useForm Hook
 * Custom hook for managing form state and validation
 */

import { useState, useCallback } from 'react';

interface UseFormProps<T> {
  initialValues: T;
  validate?: (values: T) => Record<string, string>;
  onSubmit?: (values: T) => void;
}

interface UseFormReturn<T> {
  values: T;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  setValues: (values: Partial<T>) => void;
  setFieldValue: <K extends keyof T>(field: K, value: T[K]) => void;
  setFieldTouched: (field: keyof T, touched: boolean) => void;
  resetForm: () => void;
  handleSubmit: (onSubmit: (values: T) => Promise<void> | void) => (e: React.FormEvent) => Promise<void>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useForm = <T extends Record<string, any>>({
  initialValues,
  validate,
  onSubmit,
}: UseFormProps<T>): UseFormReturn<T> => {
  const [values, setValuesState] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouchedState] = useState<Record<string, boolean>>({});

  const setValues = useCallback((newValues: Partial<T>) => {
    setValuesState((prev) => ({ ...prev, ...newValues }));
    if (validate) {
      const newErrors = validate({ ...values, ...newValues });
      setErrors(newErrors);
    }
  }, [values, validate]);

  const setFieldValue = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      const update: Partial<T> = {};
      update[field] = value;
      setValues(update);
    },
    [setValues],
  );

  const setFieldTouched = useCallback((field: keyof T, isTouched: boolean) => {
    setTouchedState((prev) => ({ ...prev, [field]: isTouched }));
  }, []);

  const resetForm = useCallback(() => {
    setValuesState(initialValues);
    setErrors({});
    setTouchedState({});
  }, [initialValues]);

  const handleSubmit = useCallback(
    (submitHandler: (values: T) => Promise<void> | void) =>
      async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate on submit
        if (validate) {
          const newErrors = validate(values);
          setErrors(newErrors);

          if (Object.keys(newErrors).length > 0) {
            return;
          }
        }

        // Mark all fields as touched
        const allTouched = Object.keys(values).reduce(
          (acc, key) => {
            acc[key] = true;
            return acc;
          },
          {} as Record<string, boolean>,
        );
        setTouchedState(allTouched);

        try {
          await submitHandler(values);
          onSubmit?.(values);
        } catch (error) {
          console.error('Form submission error:', error);
        }
      },
    [values, validate, onSubmit],
  );

  return {
    values,
    errors,
    touched,
    setValues,
    setFieldValue,
    setFieldTouched,
    resetForm,
    handleSubmit,
  };
};
