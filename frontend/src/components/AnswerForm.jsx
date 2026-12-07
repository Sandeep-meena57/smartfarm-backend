import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { answerQuery } from '../api/queries';
import { parseApiError } from '../api/client';
import { Button, ErrorState, Textarea } from './ui';

const MAX_ANSWER_LENGTH = 2000;

export default function AnswerForm({ queryId, initialAnswer = '', onSaved, onCancel }) {
  const { t } = useTranslation();

  const [answers, setAnswers] = useState(initialAnswer || '');
  const [saving, setSaving] = useState(false);
  const [clientError, setClientError] = useState(null);
  const [errorState, setErrorState] = useState(null);

  const performSave = async () => {
    const trimmed = answers.trim();
    if (!trimmed) {
      setClientError(t('admin.questions.answerRequired'));
      return;
    }

    setSaving(true);
    setClientError(null);
    setErrorState(null);

    try {
      const updated = await answerQuery(queryId, trimmed);
      onSaved(updated);
    } catch (error) {
      setErrorState(parseApiError(error, t));
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performSave();
  };

  const fieldError = clientError || errorState?.fieldErrors?.answers;

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-3 rounded-[6px] border border-border bg-surface-2/40 p-4"
      noValidate
    >
      {errorState?.message && !errorState?.fieldErrors?.answers && (
        <ErrorState
          message={errorState.message}
          isNetworkError={errorState.isNetworkError}
          retryLabel={errorState.isNetworkError ? t('errors.retry') : undefined}
          onRetry={errorState.isNetworkError ? performSave : undefined}
        />
      )}

      <div className="flex items-center justify-between gap-2">
        <label htmlFor={`answer-${queryId}`} className="text-sm font-medium text-text">
          {t('admin.questions.answerLabel')}
        </label>
        <span
          className={`text-xs font-medium tabular-nums ${
            answers.length >= MAX_ANSWER_LENGTH ? 'text-danger' : 'text-muted'
          }`}
        >
          {t('admin.questions.charCount', { count: answers.length })}
        </span>
      </div>

      <Textarea
        id={`answer-${queryId}`}
        rows={3}
        maxLength={MAX_ANSWER_LENGTH}
        value={answers}
        onChange={(e) => {
          setAnswers(e.target.value);
          if (clientError) setClientError(null);
        }}
        placeholder={t('admin.questions.answerPlaceholder')}
        error={fieldError}
      />

      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" loading={saving}>
          {saving ? t('admin.questions.savingAnswer') : t('admin.questions.saveAnswer')}
        </Button>
        <Button variant="secondary" size="sm" onClick={onCancel} disabled={saving}>
          {t('admin.questions.cancel')}
        </Button>
      </div>
    </form>
  );
}
