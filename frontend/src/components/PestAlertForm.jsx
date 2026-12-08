import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createPestAlert } from '../api/alerts';
import { parseApiError } from '../api/client';
import { Button, Card, ErrorState, Input, Select, Textarea } from './ui';

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function PestAlertForm({ districts = [], cropNames = [], onCreated }) {
  const { t } = useTranslation();
  const defaultDate = useMemo(() => todayIso(), []);

  const [region, setRegion] = useState('');
  const [pestName, setPestName] = useState('');
  const [cropAffected, setCropAffected] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(defaultDate);

  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [errorState, setErrorState] = useState(null);

  const validateClient = () => {
    const errs = {};
    if (!region.trim()) errs.region = t('admin.pestAlerts.regionRequired');
    if (!pestName.trim()) errs.pestName = t('admin.pestAlerts.pestNameRequired');
    if (!cropAffected.trim()) errs.cropAffected = t('admin.pestAlerts.cropAffectedRequired');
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
      region: region.trim(),
      pestName: pestName.trim(),
      cropAffected: cropAffected.trim(),
      description: description.trim() || null,
      date: date || defaultDate,
    };

    try {
      const created = await createPestAlert(payload);
      setRegion('');
      setPestName('');
      setCropAffected('');
      setDescription('');
      setDate(defaultDate);
      onCreated(created);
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
          {t('admin.pestAlerts.addTitle')}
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
          <Select
            label={t('admin.pestAlerts.regionLabel')}
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            error={validationErrors.region}
          >
            <option value="">{t('admin.pestAlerts.regionPlaceholder')}</option>
            {districts.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </Select>

          <Select
            label={t('admin.pestAlerts.cropAffectedLabel')}
            value={cropAffected}
            onChange={(e) => setCropAffected(e.target.value)}
            error={validationErrors.cropAffected}
          >
            <option value="">{t('admin.pestAlerts.cropAffectedPlaceholder')}</option>
            {cropNames.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={t('admin.pestAlerts.pestNameLabel')}
            value={pestName}
            onChange={(e) => setPestName(e.target.value)}
            placeholder={t('admin.pestAlerts.pestNamePlaceholder')}
            error={validationErrors.pestName}
          />

          <Input
            type="date"
            label={t('admin.pestAlerts.dateLabel')}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-medium text-text">
              {t('admin.pestAlerts.descriptionLabel')}
            </label>
            <span className="text-xs text-muted tabular-nums">
              {t('admin.pestAlerts.charCount', { count: description.length })}
            </span>
          </div>
          <Textarea
            rows={3}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('admin.pestAlerts.descriptionPlaceholder')}
            error={validationErrors.description}
          />
        </div>

        <Button type="submit" loading={submitting}>
          {submitting ? t('admin.pestAlerts.savingAdd') : t('admin.pestAlerts.saveAdd')}
        </Button>
      </form>
    </Card>
  );
}
