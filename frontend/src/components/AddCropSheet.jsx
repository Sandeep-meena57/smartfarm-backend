import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Sprout } from 'lucide-react';
import { addUserCrop, fetchCatalogCrops } from '../api/crops';
import { parseApiError } from '../api/client';
import { Button, ErrorState, Input, Modal, Textarea } from './ui';

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AddCropSheet({ open, onClose, onAdded }) {
  const { t } = useTranslation();

  const todayStr = useMemo(() => toIsoDate(new Date()), []);
  const maxDateStr = useMemo(() => {
    const dt = new Date();
    dt.setFullYear(dt.getFullYear() + 1);
    return toIsoDate(dt);
  }, []);

  const [catalog, setCatalog] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCropId, setSelectedCropId] = useState(null);
  const [areaInAcres, setAreaInAcres] = useState('');
  const [sowingDate, setSowingDate] = useState(todayStr);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const crops = await fetchCatalogCrops();
      setCatalog(crops);
    } catch (error) {
      setCatalogError(parseApiError(error, t));
    } finally {
      setCatalogLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (open) {
      setSearchQuery('');
      setSelectedCropId(null);
      setAreaInAcres('');
      setSowingDate(todayStr);
      setNotes('');
      setValidationErrors({});
      setSubmitError(null);
      if (catalog.length === 0) {
        loadCatalog();
      }
    }
  }, [open, todayStr, catalog.length, loadCatalog]);

  const filteredCrops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter((item) => (item.name || '').toLowerCase().includes(q));
  }, [catalog, searchQuery]);

  const validateClient = () => {
    const errs = {};
    if (!selectedCropId) {
      errs.cropId = t('myCrops.selectCropRequired');
    }
    const area = Number(areaInAcres);
    if (!areaInAcres || Number.isNaN(area) || area <= 0 || area > 1000) {
      errs.areaInAcres = t('myCrops.areaInvalid');
    }
    if (!sowingDate || sowingDate > maxDateStr) {
      errs.sowingDate = t('myCrops.sowingDateInvalid');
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
    setSubmitError(null);

    try {
      await addUserCrop({
        cropId: selectedCropId,
        areaInAcres: Number(areaInAcres),
        sowingDate,
        notes,
      });
      onAdded();
    } catch (error) {
      const parsed = parseApiError(error, t);
      setSubmitError(parsed);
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
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      title={t('myCrops.sheetTitle')}
      closeLabel={t('myCrops.close')}
      maxWidth="max-w-xl"
    >
      {submitError?.message && (
        <div className="mb-4">
          <ErrorState
            message={submitError.message}
            isNetworkError={submitError.isNetworkError}
            retryLabel={submitError.isNetworkError ? t('errors.retry') : undefined}
            onRetry={submitError.isNetworkError ? performSubmit : undefined}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <Input
            id="crop-search"
            label={t('myCrops.searchCrop')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('myCrops.searchPlaceholder')}
          />

          <div className="mt-2 max-h-52 overflow-y-auto rounded-[6px] border border-border bg-bg p-2">
            {catalogLoading && (
              <p className="py-5 text-center text-sm text-muted">
                {t('myCrops.loadingCatalog')}
              </p>
            )}

            {!catalogLoading && catalogError && (
              <ErrorState
                message={catalogError.message}
                isNetworkError={catalogError.isNetworkError}
                retryLabel={t('errors.retry')}
                onRetry={loadCatalog}
              />
            )}

            {!catalogLoading && !catalogError && filteredCrops.length === 0 && (
              <p className="py-5 text-center text-sm text-muted">
                {t('myCrops.noMatchingCrops')}
              </p>
            )}

            {!catalogLoading && !catalogError && filteredCrops.length > 0 && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {filteredCrops.map((crop) => {
                  const isSelected = selectedCropId === crop.id;
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => {
                        setSelectedCropId(crop.id);
                        if (validationErrors.cropId) {
                          setValidationErrors((prev) => ({ ...prev, cropId: undefined }));
                        }
                      }}
                      aria-pressed={isSelected}
                      className={`theme-transition flex min-h-[58px] flex-col items-start justify-between rounded-[6px] border p-2.5 text-left ${
                        isSelected
                          ? 'border-accent bg-accent text-accent-fg'
                          : 'border-border bg-surface text-text hover:bg-surface-2'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <Sprout className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {isSelected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      </div>
                      <div className="mt-1.5 w-full">
                        <p className="truncate text-xs font-semibold">{crop.name}</p>
                        {crop.category && (
                          <p
                            className={`truncate text-[11px] ${
                              isSelected ? 'opacity-85' : 'text-muted'
                            }`}
                          >
                            {crop.category}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {validationErrors.cropId && (
            <p className="mt-1.5 text-xs font-medium text-danger">{validationErrors.cropId}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="crop-area"
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0.01"
            max="1000"
            label={t('myCrops.areaLabel')}
            value={areaInAcres}
            onChange={(e) => setAreaInAcres(e.target.value)}
            placeholder={t('myCrops.areaPlaceholder')}
            error={validationErrors.areaInAcres}
          />

          <Input
            id="crop-sowing"
            type="date"
            max={maxDateStr}
            label={t('myCrops.sowingDateLabel')}
            value={sowingDate}
            onChange={(e) => setSowingDate(e.target.value)}
            error={validationErrors.sowingDate}
          />
        </div>

        <Textarea
          id="crop-notes"
          rows={2}
          label={t('myCrops.notesLabel')}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('myCrops.notesPlaceholder')}
        />

        <div className="sticky bottom-0 border-t border-border bg-surface pt-3 pb-1 sm:static sm:border-0 sm:bg-transparent sm:pt-0 sm:pb-0">
          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            {submitting ? t('myCrops.submittingAdd') : t('myCrops.submitAdd')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
