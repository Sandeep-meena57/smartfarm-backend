import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createCrop, updateCrop } from '../api/crops';
import { parseApiError } from '../api/client';
import MonthRangePicker from './MonthRangePicker';
import { Button, Card, ErrorState, Input, Textarea } from './ui';

function toStr(val) {
  return val === null || val === undefined ? '' : String(val);
}

export default function CropForm({ initialCrop = null, onSaved, onCancel }) {
  const { t } = useTranslation();
  const isEdit = Boolean(initialCrop?.id);

  const [name, setName] = useState(initialCrop?.name || '');
  const [category, setCategory] = useState(initialCrop?.category || '');
  const [idealTempMin, setIdealTempMin] = useState(toStr(initialCrop?.idealTempMin));
  const [idealTempMax, setIdealTempMax] = useState(toStr(initialCrop?.idealTempMax));
  const [idealHumidityMin, setIdealHumidityMin] = useState(toStr(initialCrop?.idealHumidityMin));
  const [idealHumidityMax, setIdealHumidityMax] = useState(toStr(initialCrop?.idealHumidityMax));
  const [soilType, setSoilType] = useState(initialCrop?.soilType || '');
  const [waterRequirement, setWaterRequirement] = useState(initialCrop?.waterRequirement || '');
  const [plantingSeason, setPlantingSeason] = useState(initialCrop?.plantingSeason || '');
  const [harvestSeason, setHarvestSeason] = useState(initialCrop?.harvestSeason || '');
  const [growthDurationDays, setGrowthDurationDays] = useState(toStr(initialCrop?.growthDurationDays));
  const [popular, setPopular] = useState(Boolean(initialCrop?.popular));
  const [description, setDescription] = useState(initialCrop?.description || '');
  const [imageUrl, setImageUrl] = useState(initialCrop?.imageUrl || '');

  const [plantingValid, setPlantingValid] = useState(true);
  const [harvestValid, setHarvestValid] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    setName(initialCrop?.name || '');
    setCategory(initialCrop?.category || '');
    setIdealTempMin(toStr(initialCrop?.idealTempMin));
    setIdealTempMax(toStr(initialCrop?.idealTempMax));
    setIdealHumidityMin(toStr(initialCrop?.idealHumidityMin));
    setIdealHumidityMax(toStr(initialCrop?.idealHumidityMax));
    setSoilType(initialCrop?.soilType || '');
    setWaterRequirement(initialCrop?.waterRequirement || '');
    setPlantingSeason(initialCrop?.plantingSeason || '');
    setHarvestSeason(initialCrop?.harvestSeason || '');
    setGrowthDurationDays(toStr(initialCrop?.growthDurationDays));
    setPopular(Boolean(initialCrop?.popular));
    setDescription(initialCrop?.description || '');
    setImageUrl(initialCrop?.imageUrl || '');
    setPlantingValid(true);
    setHarvestValid(true);
    setValidationErrors({});
    setErrorState(null);
  }, [initialCrop]);

  const validateClient = () => {
    const errs = {};
    if (!name.trim() || name.trim().length > 100) {
      errs.name = t('admin.crops.nameRequired');
    }
    if (!category.trim()) {
      errs.category = t('admin.crops.categoryRequired');
    }

    const tMin = idealTempMin === '' ? null : Number(idealTempMin);
    const tMax = idealTempMax === '' ? null : Number(idealTempMax);
    if (
      (tMin !== null && (Number.isNaN(tMin) || tMin < -10 || tMin > 60)) ||
      (tMax !== null && (Number.isNaN(tMax) || tMax < -10 || tMax > 60)) ||
      (tMin !== null && tMax !== null && tMin > tMax)
    ) {
      errs.tempRange = t('admin.crops.tempRangeInvalid');
    }

    const hMin = idealHumidityMin === '' ? null : Number(idealHumidityMin);
    const hMax = idealHumidityMax === '' ? null : Number(idealHumidityMax);
    if (
      (hMin !== null && (Number.isNaN(hMin) || hMin < 0 || hMin > 100)) ||
      (hMax !== null && (Number.isNaN(hMax) || hMax < 0 || hMax > 100)) ||
      (hMin !== null && hMax !== null && hMin > hMax)
    ) {
      errs.humidityRange = t('admin.crops.humidityRangeInvalid');
    }

    if (growthDurationDays !== '') {
      const dur = Number(growthDurationDays);
      if (Number.isNaN(dur) || dur <= 0 || !Number.isInteger(dur)) {
        errs.growthDurationDays = t('admin.crops.durationInvalid');
      }
    }

    if (!plantingValid) {
      errs.plantingSeason = t('admin.crops.seasonIncomplete');
    }
    if (!harvestValid) {
      errs.harvestSeason = t('admin.crops.seasonIncomplete');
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
      category: category.trim(),
      idealTempMin: idealTempMin === '' ? null : Number(idealTempMin),
      idealTempMax: idealTempMax === '' ? null : Number(idealTempMax),
      idealHumidityMin: idealHumidityMin === '' ? null : Number(idealHumidityMin),
      idealHumidityMax: idealHumidityMax === '' ? null : Number(idealHumidityMax),
      soilType: soilType.trim() || null,
      waterRequirement: waterRequirement.trim() || null,
      plantingSeason: plantingSeason || null,
      harvestSeason: harvestSeason || null,
      growthDurationDays: growthDurationDays === '' ? null : Number(growthDurationDays),
      popular,
      description: description.trim() || null,
      imageUrl: imageUrl.trim() || null,
    };

    try {
      const saved = isEdit
        ? await updateCrop(initialCrop.id, payload)
        : await createCrop(payload);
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
          {isEdit ? t('admin.crops.editTitle') : t('admin.crops.addTitle')}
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
            label={t('admin.crops.nameLabel')}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('admin.crops.namePlaceholder')}
            error={validationErrors.name}
          />

          <Input
            label={t('admin.crops.categoryLabel')}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={t('admin.crops.categoryPlaceholder')}
            error={validationErrors.category}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                label={t('admin.crops.tempMinLabel')}
                value={idealTempMin}
                onChange={(e) => setIdealTempMin(e.target.value)}
              />
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                label={t('admin.crops.tempMaxLabel')}
                value={idealTempMax}
                onChange={(e) => setIdealTempMax(e.target.value)}
              />
            </div>
            {(validationErrors.tempRange ||
              validationErrors.idealTempMin ||
              validationErrors.idealTempMax ||
              validationErrors.tempRangeValid) && (
              <p className="mt-1 text-xs font-medium text-danger">
                {validationErrors.tempRange ||
                  validationErrors.idealTempMin ||
                  validationErrors.idealTempMax ||
                  validationErrors.tempRangeValid}
              </p>
            )}
          </div>

          <div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                label={t('admin.crops.humidityMinLabel')}
                value={idealHumidityMin}
                onChange={(e) => setIdealHumidityMin(e.target.value)}
              />
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                label={t('admin.crops.humidityMaxLabel')}
                value={idealHumidityMax}
                onChange={(e) => setIdealHumidityMax(e.target.value)}
              />
            </div>
            {(validationErrors.humidityRange ||
              validationErrors.idealHumidityMin ||
              validationErrors.idealHumidityMax ||
              validationErrors.humidityRangeValid) && (
              <p className="mt-1 text-xs font-medium text-danger">
                {validationErrors.humidityRange ||
                  validationErrors.idealHumidityMin ||
                  validationErrors.idealHumidityMax ||
                  validationErrors.humidityRangeValid}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label={t('admin.crops.soilTypeLabel')}
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            placeholder={t('admin.crops.soilTypePlaceholder')}
          />

          <Input
            label={t('admin.crops.waterReqLabel')}
            value={waterRequirement}
            onChange={(e) => setWaterRequirement(e.target.value)}
            placeholder={t('admin.crops.waterReqPlaceholder')}
          />

          <Input
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            label={t('admin.crops.durationLabel')}
            value={growthDurationDays}
            onChange={(e) => setGrowthDurationDays(e.target.value)}
            error={validationErrors.growthDurationDays}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <MonthRangePicker
              idPrefix={isEdit ? `edit-plant-${initialCrop.id}` : 'add-plant'}
              label={t('admin.crops.plantingSeasonLabel')}
              value={plantingSeason}
              onChange={setPlantingSeason}
              onValidityChange={setPlantingValid}
            />
            {validationErrors.plantingSeason && (
              <p className="mt-1 text-xs font-medium text-danger">
                {validationErrors.plantingSeason}
              </p>
            )}
          </div>

          <div>
            <MonthRangePicker
              idPrefix={isEdit ? `edit-harvest-${initialCrop.id}` : 'add-harvest'}
              label={t('admin.crops.harvestSeasonLabel')}
              value={harvestSeason}
              onChange={setHarvestSeason}
              onValidityChange={setHarvestValid}
            />
            {validationErrors.harvestSeason && (
              <p className="mt-1 text-xs font-medium text-danger">
                {validationErrors.harvestSeason}
              </p>
            )}
          </div>
        </div>

        <Input
          type="url"
          label={t('admin.crops.imageUrlLabel')}
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder={t('admin.crops.imageUrlPlaceholder')}
        />

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-medium text-text">
              {t('admin.crops.descriptionLabel')}
            </label>
            <span className="text-xs text-muted tabular-nums">
              {t('admin.crops.charCount', { count: description.length })}
            </span>
          </div>
          <Textarea
            rows={3}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('admin.crops.descriptionPlaceholder')}
            error={validationErrors.description}
          />
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-medium text-text">
          <input
            type="checkbox"
            checked={popular}
            onChange={(e) => setPopular(e.target.checked)}
            className="h-4 w-4 rounded-[6px] border border-border accent-accent"
          />
          <span>{t('admin.crops.popularLabel')}</span>
        </label>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={submitting}>
            {submitting
              ? isEdit
                ? t('admin.crops.savingEdit')
                : t('admin.crops.savingAdd')
              : isEdit
              ? t('admin.crops.saveEdit')
              : t('admin.crops.saveAdd')}
          </Button>
          {onCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={submitting}>
              {t('admin.crops.cancel')}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
