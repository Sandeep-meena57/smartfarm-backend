import { useTranslation } from 'react-i18next';
import { Sprout } from 'lucide-react';
import { Badge, Card } from './ui';
import AdviceCard from './AdviceCard';

export default function CropCard({ crop }) {
  const { t } = useTranslation();
  const progress = Math.max(0, Math.min(100, crop.progressPercent ?? 0));
  const stageLabel = crop.stage
    ? t(`today.stages.${crop.stage}`, { defaultValue: crop.stage })
    : '';

  const hasDays = crop.daysToHarvest !== null && crop.daysToHarvest !== undefined;
  const isOverdue = hasDays && crop.daysToHarvest < 0;
  const absDays = hasDays ? Math.abs(crop.daysToHarvest) : 0;

  return (
    <Card as="article" interactive className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-border bg-surface-2 text-accent">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-semibold text-text">{crop.cropName}</h3>
            <p className="text-xs font-medium text-muted tabular-nums">
              {t('today.acres', { count: crop.areaInAcres })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {stageLabel && <Badge tone="accent">{stageLabel}</Badge>}
          {hasDays && (
            <Badge tone={isOverdue ? 'danger' : 'neutral'} className="tabular-nums">
              {isOverdue
                ? t('today.overdueBy', { count: absDays })
                : t('today.daysToHarvest', { count: absDays })}
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-xs text-muted">
          <span>{t('today.progressLabel')}</span>
          <span className="font-semibold tabular-nums text-text">{progress}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-[6px] bg-surface-2">
          <div
            className={`h-full transition-all ${isOverdue ? 'bg-danger' : 'bg-accent'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {Array.isArray(crop.advice) && crop.advice.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3.5">
          {crop.advice.map((card, idx) => (
            <AdviceCard key={`${crop.userCropId}-${card.type}-${idx}`} card={card} />
          ))}
        </div>
      )}
    </Card>
  );
}
