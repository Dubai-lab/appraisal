/**
 * FormBuilder.tsx
 * HR interface for designing custom appraisal forms with drag-and-drop
 */

import { useState } from 'react';
import styles from './forms.module.css';
import type { FormQuestion, FormTemplate } from '../../types/form-template.types';

interface FormBuilderProps {
  cycleId?: string;
  initialTemplate?: FormTemplate;
  onSave: (template: FormTemplate) => void;
  onCancel: () => void;
}

export const FormBuilder = ({
  cycleId,
  initialTemplate,
  onSave,
  onCancel,
}: FormBuilderProps) => {
  const [templateName, setTemplateName] = useState(initialTemplate?.name || '');
  const [templateDescription, setTemplateDescription] = useState(
    initialTemplate?.description || ''
  );
  const [questions, setQuestions] = useState<FormQuestion[]>(
    initialTemplate?.questions || []
  );
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<Partial<FormQuestion>>({
    type: 'textarea',
    required: false,
    order: questions.length + 1,
  });

  const questionTypes = [
    { value: 'text', label: 'Short Text' },
    { value: 'textarea', label: 'Long Text' },
    { value: 'number', label: 'Number' },
    { value: 'rating', label: 'Rating (1-5)' },
    { value: 'checkbox', label: 'Checkbox' },
    { value: 'select', label: 'Dropdown' },
  ];

  const presetQuestions = [
    {
      label: 'What are your key achievements and accomplishments during this appraisal period?',
      type: 'textarea' as const,
      required: true,
      helpText: 'Describe your major contributions, projects completed, and successes.',
    },
    {
      label: 'What challenges did you face and how did you overcome them?',
      type: 'textarea' as const,
      required: false,
      helpText: 'Discuss any obstacles encountered and the solutions implemented.',
    },
    {
      label: 'What are your professional development goals for the next period?',
      type: 'textarea' as const,
      required: false,
      helpText: 'Outline skills you want to develop and training you would like to pursue.',
    },
    {
      label: 'How do you rate your overall performance during this period?',
      type: 'rating' as const,
      required: true,
      helpText: 'Rate yourself on a scale of 1-5, where 5 is excellent.',
    },
    {
      label: 'What support do you need from your manager to improve your performance?',
      type: 'textarea' as const,
      required: false,
      helpText: 'Identify areas where you need guidance, resources, or feedback.',
    },
  ];

  const handleAddQuestion = () => {
    setCurrentQuestion({
      id: `q-${Math.random().toString(36).substr(2, 9)}`,
      label: '',
      type: 'textarea',
      required: false,
      order: questions.length + 1,
      options: [],
    });
    setEditingQuestionId(null);
    setShowQuestionForm(true);
  };

  const handleAddPresetQuestion = (preset: typeof presetQuestions[0]) => {
    const newQuestion: FormQuestion = {
      // eslint-disable-next-line react-hooks/purity
      id: `q-${Math.random().toString(36).substr(2, 9)}`,
      label: preset.label,
      type: preset.type,
      required: preset.required,
      order: questions.length + 1,
      options: [],
      helpText: preset.helpText,
      validation: {},
    };
    setQuestions([...questions, newQuestion]);
  };

  const handleEditQuestion = (question: FormQuestion) => {
    setCurrentQuestion(question);
    setEditingQuestionId(question.id);
    setShowQuestionForm(true);
  };

  const handleSaveQuestion = () => {
    console.log('[FormBuilder.handleSaveQuestion] Current question:', currentQuestion);
    console.log('[FormBuilder.handleSaveQuestion] Label value:', currentQuestion.label);
    console.log('[FormBuilder.handleSaveQuestion] Label trim:', currentQuestion.label?.trim());
    
    if (!currentQuestion.label?.trim()) {
      alert('Question label is required');
      return;
    }

    if (
      (currentQuestion.type === 'select' || currentQuestion.type === 'checkbox') &&
      (!currentQuestion.options || currentQuestion.options.length === 0)
    ) {
      alert('Please add at least one option for this question type');
      return;
    }

    if (editingQuestionId) {
      setQuestions(
        questions.map((q) => {
          if (q.id === editingQuestionId) {
            // Preserve all fields when editing
            return {
              id: editingQuestionId,
              label: currentQuestion.label || q.label,
              type: (currentQuestion.type || q.type) as FormQuestion['type'],
              required: currentQuestion.required ?? q.required,
              order: q.order, // Keep original order
              options: currentQuestion.options ?? q.options,
              helpText: currentQuestion.helpText ?? q.helpText,
              validation: currentQuestion.validation ?? q.validation,
            };
          }
          return q;
        })
      );
    } else {
      const newQuestion: FormQuestion = {
        id: currentQuestion.id || `q-${Math.random().toString(36).substr(2, 9)}`,
        label: currentQuestion.label || '',
        type: (currentQuestion.type || 'textarea') as FormQuestion['type'],
        required: currentQuestion.required || false,
        order: questions.length + 1,
        options: currentQuestion.options || [],
        helpText: currentQuestion.helpText,
        validation: currentQuestion.validation,
      };
      console.log('[FormBuilder.handleSaveQuestion] Creating new question:', newQuestion);
      setQuestions([...questions, newQuestion]);
    }

    setShowQuestionForm(false);
    setCurrentQuestion({ type: 'textarea', required: false });
  };

  const handleDeleteQuestion = (id: string) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      setQuestions(questions.filter((q) => q.id !== id));
    }
  };

  const handleMoveQuestion = (index: number, direction: 'up' | 'down') => {
    const newQuestions = [...questions];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newQuestions.length) return;

    [newQuestions[index], newQuestions[targetIndex]] = [
      newQuestions[targetIndex],
      newQuestions[index],
    ];

    setQuestions(
      newQuestions.map((q, i) => ({
        ...q,
        order: i + 1,
      }))
    );
  };

  const handleSaveTemplate = () => {
    if (!templateName.trim()) {
      alert('Template name is required');
      return;
    }

    if (questions.length === 0) {
      alert('Please add at least one question to the form');
      return;
    }

    console.log('[FormBuilder.handleSaveTemplate] Final questions before save:', questions);
    questions.forEach((q, i) => {
      console.log(`[FormBuilder.handleSaveTemplate] Q${i+1}:`, { id: q.id, label: q.label, type: q.type });
    });

    const template: FormTemplate = {
      id: initialTemplate?.id || `tpl-${Math.random().toString(36).substr(2, 9)}`,
      cycleId: cycleId || '',
      name: templateName,
      description: templateDescription,
      questions,
      createdAt: initialTemplate?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    console.log('[FormBuilder.handleSaveTemplate] Final template:', template);
    onSave(template);
  };

  const handleAddOption = () => {
    const newOptions = [...(currentQuestion.options || [])];
    newOptions.push('');
    setCurrentQuestion({
      ...currentQuestion,
      options: newOptions,
    });
  };

  const handleUpdateOption = (index: number, value: string) => {
    const newOptions = [...(currentQuestion.options || [])];
    newOptions[index] = value;
    setCurrentQuestion({
      ...currentQuestion,
      options: newOptions,
    });
  };

  const handleRemoveOption = (index: number) => {
    const newOptions = (currentQuestion.options || []).filter((_: string, i: number) => i !== index);
    setCurrentQuestion({
      ...currentQuestion,
      options: newOptions,
    });
  };

  return (
    <div className={styles.formBuilder}>
      <div className={styles.builderHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <img
            src="/logo.png"
            alt="University Logo"
            style={{ height: '40px', width: 'auto' }}
          />
          <div>
            <h2 style={{ margin: 0 }}>📋 Form Template Builder</h2>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem' }}>Design the appraisal form questions for this cycle</p>
          </div>
        </div>
      </div>

      <div className={styles.builderContent}>
        {/* Template Info Section */}
        <div className={styles.builderSection}>
          <h3>Template Information</h3>
          <div className={styles.formGroup}>
            <label>Template Name *</label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g., 2025 Annual Appraisal Form"
              className={styles.input}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Description</label>
            <textarea
              value={templateDescription}
              onChange={(e) => setTemplateDescription(e.target.value)}
              placeholder="Add instructions or notes for the form..."
              className={styles.textarea}
              rows={3}
            />
          </div>
        </div>

        {/* Questions Section */}
        <div className={styles.builderSection}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
            }}
          >
            <h3>Form Questions ({questions.length})</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <select
                onChange={(e) => {
                  const index = parseInt(e.target.value);
                  if (index >= 0) {
                    handleAddPresetQuestion(presetQuestions[index]);
                  }
                  e.target.value = '';
                }}
                style={{
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '0.9rem',
                }}
              >
                <option value="">+ Add Preset Question</option>
                {presetQuestions.map((preset, index) => (
                  <option key={index} value={index}>
                    {preset.label.substring(0, 50)}...
                  </option>
                ))}
              </select>
              <button
                className={styles.primaryButton}
                onClick={handleAddQuestion}
                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
              >
                + Custom Question
              </button>
            </div>
          </div>

          {questions.length > 0 ? (
            <div className={styles.questionsList}>
              {questions.map((question, index) => (
                <div key={question.id} className={styles.questionCard}>
                  <div className={styles.questionHeader}>
                    <div style={{ flex: 1 }}>
                      <div className={styles.questionTitle}>
                        <strong>Q{index + 1}:</strong> {question.label}
                        {question.required && (
                          <span style={{ color: '#ef4444', marginLeft: '0.25rem' }}>*</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                        Type: {questionTypes.find((t) => t.value === question.type)?.label}
                        {question.options && question.options.length > 0 && (
                          <span> • {question.options.length} options</span>
                        )}
                      </div>
                    </div>
                    <div className={styles.questionActions}>
                      {index > 0 && (
                        <button
                          onClick={() => handleMoveQuestion(index, 'up')}
                          title="Move up"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '1.2rem',
                          }}
                        >
                          ⬆️
                        </button>
                      )}
                      {index < questions.length - 1 && (
                        <button
                          onClick={() => handleMoveQuestion(index, 'down')}
                          title="Move down"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '1.2rem',
                          }}
                        >
                          ⬇️
                        </button>
                      )}
                      <button
                        className={styles.editButton}
                        onClick={() => handleEditQuestion(question)}
                      >
                        Edit
                      </button>
                      <button
                        className={styles.deleteButton}
                        onClick={() => handleDeleteQuestion(question.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '2rem',
                border: '2px dashed #e5e7eb',
                borderRadius: '0.5rem',
                color: '#6b7280',
              }}
            >
              <p>No questions added yet. Click "Add Question" to get started.</p>
            </div>
          )}
        </div>

        {/* Question Editor Modal */}
        {showQuestionForm && (
          <div className={styles.modalOverlay} onClick={() => setShowQuestionForm(false)}>
            <div
              className={styles.modalContent}
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '600px' }}
            >
              <h3>
                {editingQuestionId ? 'Edit Question' : 'Add New Question'}
              </h3>

              <div className={styles.formGroup}>
                <label>Question Label *</label>
                <input
                  type="text"
                  value={currentQuestion.label || ''}
                  onChange={(e) =>
                    setCurrentQuestion({ ...currentQuestion, label: e.target.value })
                  }
                  placeholder="e.g., What are your key achievements?"
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Question Type *</label>
                <select
                  value={currentQuestion.type || 'text'}
                  onChange={(e) => {
                    const newType = e.target.value as FormQuestion['type'];
                    console.log('[FormBuilder] Type changed to:', newType);
                    setCurrentQuestion({
                      ...currentQuestion,
                      type: newType,
                      options:
                        newType === 'select' || newType === 'checkbox'
                          ? currentQuestion.options || ['']
                          : [],
                    });
                  }}
                  className={styles.input}
                >
                  {questionTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {(currentQuestion.type === 'select' || currentQuestion.type === 'checkbox') && (
                <div className={styles.formGroup}>
                  <label>Options *</label>
                  <div style={{ marginBottom: '0.5rem' }}>
                    {(currentQuestion.options || []).map((option: string, index: number) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          gap: '0.5rem',
                          marginBottom: '0.5rem',
                        }}
                      >
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => handleUpdateOption(index, e.target.value)}
                          placeholder={`Option ${index + 1}`}
                          className={styles.input}
                          style={{ flex: 1 }}
                        />
                        <button
                          onClick={() => handleRemoveOption(index)}
                          className={styles.deleteButton}
                          style={{ padding: '0.5rem 1rem' }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleAddOption}
                    className={styles.secondaryButton}
                    style={{ marginTop: '0.5rem' }}
                  >
                    + Add Option
                  </button>
                </div>
              )}

              <div className={styles.formGroup}>
                <label>Help Text</label>
                <textarea
                  value={currentQuestion.helpText || ''}
                  onChange={(e) =>
                    setCurrentQuestion({
                      ...currentQuestion,
                      helpText: e.target.value,
                    })
                  }
                  placeholder="Optional: Help text to guide respondents"
                  className={styles.textarea}
                  rows={2}
                />
              </div>

              <div className={styles.formGroup}>
                <label>
                  <input
                    type="checkbox"
                    checked={currentQuestion.required || false}
                    onChange={(e) =>
                      setCurrentQuestion({
                        ...currentQuestion,
                        required: e.target.checked,
                      })
                    }
                    style={{ marginRight: '0.5rem' }}
                  />
                  Make this question required
                </label>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button
                  className={styles.secondaryButton}
                  onClick={() => setShowQuestionForm(false)}
                >
                  Cancel
                </button>
                <button
                  className={styles.primaryButton}
                  onClick={handleSaveQuestion}
                >
                  {editingQuestionId ? 'Update' : 'Add'} Question
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className={styles.builderFooter}>
        <button className={styles.secondaryButton} onClick={onCancel}>
          Cancel
        </button>
        <button className={styles.primaryButton} onClick={handleSaveTemplate}>
          Save Template
        </button>
      </div>
    </div>
  );
};
