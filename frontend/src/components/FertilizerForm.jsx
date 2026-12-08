import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createFertilizer, updateFertilizer } from '../api/fertilizers';
import { parseApiError } from '../api/client';
import { Button, Card, ErrorState, Input, Select, Textarea } from './ui';

export default function FertilizerForm({
  initialItem = null,
  cropNames = [],
  onSaved,
  onCancel,
}) {
  const { t } = useTranslation();
  const isEdit = Boolean(initialItem?.id);

  const [name, setName] = useState(initialItem?.name || '');
  const [recommendedForCrop, setRecommendedForCrop] = useState(
    initialItem?.recommendedForCrop || ''
  );
  const [usageInstruction, setUsageInstruction] = useState(
    initialItem?.usageInstruction || ''
  );

  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    setName(initialItem?.name || '');
    setRecommendedForCrop(initialItem?.recommendedForCrop || '');
    setUsageInstruction(initialItem?.usageInstruction || '');
    setValidationErrors({});
    setErrorState(null);
  }, [initialItem]);

  const validateClient = () => {
    const errs = {};
    if (!name.trim()) {
      errs.name = t('admin.fertilizers.nameRequired');
    }
    if (!usageInstruction.trim()) {
      errs.usageInstruction = t('admin.fertilizers.usageRequired');
    }
    return errs;
  };

  const performSubmit = async () => {
    const clientErrs = validateClient();
    if (Object.keys(clientErrs).length > 0) {
      setValidationErrors(clientErrs);
      return;
    }

    setSubmitting(true);
    setValidationErrors({});
    setErrorState(null);

    const payload = {
      name: name.trim(),
      recommendedForCrop: recommendedForCrop.trim() || null,
      usageInstruction: usageInstruction.trim(),
    };

    try {
      const saved = isEdit
        ? await updateFertilizer(initialItem.id, payload)
        : await createFertilizer(payload);
      if (!isEdit) {
        setName('');
        setRecommendedForCrop('');
        setUsageInstruction('');
      }
      onSaved(saved, isEdit);
    } catch (error) {
      const parsed = parseApiError(error, t);
      setErrorState(parsed);
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setValidationErrors(parsed.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performSubmit();
  };

  return (
    <Card className="p-5">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <h2 className="font-heading text-lg font-semibold text-text">
          {isEdit ? t('admin.fertilizers.editTitle') : t('admin.fertilizers.addTitle')}
        </h2>

        {errorState?.message && Object.keys(errorState.fieldErrors || {}).length === 0 && (
          <ErrorState
            message={errorState.message}
            isNetworkError={errorState.isNetworkError}
            retryLabel={errorState.isNetworkError ? t('errors.retry') : undefined}
            onRetry={errorState.isNetworkError ? performSubmit : undefined}
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={t('admin.fertilizers.nameLabel')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('admin.fertilizers.namePlaceholder')}
            error={validationErrors.name}
          />

          <Select
            label={t('admin.fertilizers.cropLabel')}
            value={recommendedForCrop}
            onChange={(e) => setRecommendedForCrop(e.target.value)}
          >
            <option value="">{t('admin.fertilizers.cropPlaceholder')}</option>
            {cropNames.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>

        <Textarea
          rows={2}
          label={t('admin.fertilizers.usageLabel')}
          value={usageInstruction}
          onChange={(e) => setUsageInstruction(e.target.value)}
          placeholder={t('admin.fertilizers.usagePlaceholder')}
          error={validationErrors.usageInstruction}
        />

        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={submitting}>
            {submitting
              ? isEdit
                ? t('admin.fertilizers.savingEdit')
                : t('admin.fertilizers.savingAdd')
              : isEdit
              ? t('admin.fertilizers.saveEdit')
              : t('admin.fertilizers.saveAdd')}
          </Button>
          {isEdit && onCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={submitting}>
              {t('admin.fertilizers.cancel')}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
