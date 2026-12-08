import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { addMarketPrice, updateMarketPrice } from '../api/prices';
import { parseApiError } from '../api/client';
import { Button, Card, ErrorState, Input } from './ui';

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatMoney(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

export default function PriceForm({ initialItem = null, onSaved, onCancel }) {
  const { t } = useTranslation();
  const isEdit = Boolean(initialItem?.id);
  const maxDate = useMemo(() => todayIso(), []);

  const [cropName, setCropName] = useState(initialItem?.cropName || '');
  const [pricePerKg, setPricePerKg] = useState(
    initialItem?.pricePerKg !== undefined && initialItem?.pricePerKg !== null
      ? String(initialItem.pricePerKg)
      : ''
  );
  const [date, setDate] = useState(initialItem?.date || maxDate);

  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    setCropName(initialItem?.cropName || '');
    setPricePerKg(
      initialItem?.pricePerKg !== undefined && initialItem?.pricePerKg !== null
        ? String(initialItem.pricePerKg)
        : ''
    );
    setDate(initialItem?.date || maxDate);
    setValidationErrors({});
    setErrorState(null);
  }, [initialItem, maxDate]);

  const parsedPrice = Number(pricePerKg);
  const showQuintalPreview =
    pricePerKg !== '' && !Number.isNaN(parsedPrice) && parsedPrice > 0 && parsedPrice < 100000;

  const validateClient = () => {
    const errs = {};
    if (!cropName.trim()) {
      errs.cropName = t('admin.prices.cropNameRequired');
    }
    if (
      pricePerKg === '' ||
      Number.isNaN(parsedPrice) ||
      parsedPrice <= 0 ||
      parsedPrice >= 100000
    ) {
      errs.pricePerKg = t('admin.prices.priceInvalid');
    }
    if (!date || date > maxDate) {
      errs.date = t('admin.prices.dateInvalid');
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
      cropName: cropName.trim(),
      pricePerKg: parsedPrice,
      date,
    };

    try {
      const saved = isEdit
        ? await updateMarketPrice(initialItem.id, payload)
        : await addMarketPrice(payload);
      if (!isEdit) {
        setCropName('');
        setPricePerKg('');
        setDate(maxDate);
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
          {isEdit ? t('admin.prices.editTitle') : t('admin.prices.addTitle')}
        </h2>

        {errorState?.message && Object.keys(errorState.fieldErrors || {}).length === 0 && (
          <ErrorState
            message={errorState.message}
            isNetworkError={errorState.isNetworkError}
            retryLabel={errorState.isNetworkError ? t('errors.retry') : undefined}
            onRetry={errorState.isNetworkError ? performSubmit : undefined}
          />
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            id={isEdit ? `edit-crop-${initialItem.id}` : 'add-crop'}
            label={t('admin.prices.cropNameLabel')}
            value={cropName}
            onChange={(e) => setCropName(e.target.value)}
            placeholder={t('admin.prices.cropNamePlaceholder')}
            error={validationErrors.cropName}
          />

          <Input
            id={isEdit ? `edit-price-${initialItem.id}` : 'add-price'}
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            max="99999.99"
            label={t('admin.prices.pricePerKgLabel')}
            value={pricePerKg}
            onChange={(e) => setPricePerKg(e.target.value)}
            placeholder={t('admin.prices.pricePerKgPlaceholder')}
            hint={
              showQuintalPreview
                ? t('admin.prices.liveQuintal', { price: formatMoney(parsedPrice * 100) })
                : undefined
            }
            error={validationErrors.pricePerKg}
          />

          <Input
            id={isEdit ? `edit-date-${initialItem.id}` : 'add-date'}
            type="date"
            max={maxDate}
            label={t('admin.prices.dateLabel')}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            error={validationErrors.date}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={submitting}>
            {submitting
              ? isEdit
                ? t('admin.prices.updating')
                : t('admin.prices.adding')
              : isEdit
              ? t('admin.prices.updateBtn')
              : t('admin.prices.addBtn')}
          </Button>
          {isEdit && onCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={submitting}>
              {t('admin.prices.cancelEdit')}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
