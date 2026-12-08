import { useTranslation } from 'react-i18next';
import { Calendar, Sprout, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from './ui';

function getLocale(lang) {
  if (lang?.startsWith('hi')) return 'hi-IN';
  if (lang?.startsWith('mr')) return 'mr-IN';
  if (lang?.startsWith('pa')) return 'pa-IN';
  return 'en-IN';
}

function formatDate(dateStr, locale) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

function computeProgress(sowingDate, growthDurationDays) {
  if (!sowingDate || !growthDurationDays || growthDurationDays <= 0) {
    return null;
  }
  const parts = sowingDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }
  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sownMid = new Date(parts[0], parts[1] - 1, parts[2]);
  const daysSinceSowing = Math.round((todayMid - sownMid) / 86400000);
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((daysSinceSowing * 100) / growthDurationDays))
  );
  const daysToHarvest = growthDurationDays - daysSinceSowing;
  return { progressPercent, daysToHarvest };
}

export default function UserCropCard({ userCrop, onRequestDelete }) {
  const { t, i18n } = useTranslation();
  const locale = getLocale(i18n.language);

  const crop = userCrop.crop || {};
  const progressInfo = computeProgress(userCrop.sowingDate, crop.growthDurationDays);
  const isOverdue = progressInfo && progressInfo.daysToHarvest < 0;
  const absDays = progressInfo ? Math.abs(progressInfo.daysToHarvest) : 0;

  return (
    <Card as="article" interactive className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-2 text-accent">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-xl font-semibold text-text">{crop.name}</h2>
              {crop.category && <Badge tone="neutral">{crop.category}</Badge>}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="font-semibold text-accent tabular-nums">
                {t('today.acres', { count: userCrop.areaInAcres })}
              </span>
              {userCrop.sowingDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('myCrops.sownOn')}: {formatDate(userCrop.sowingDate, locale)}
                </span>
              )}
            </div>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRequestDelete(userCrop)}
          className="text-danger hover:bg-danger-soft"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>{t('myCrops.delete')}</span>
        </Button>
      </div>

      {userCrop.notes && (
        <p className="mt-3 rounded-[6px] border border-border bg-surface-2/50 px-3 py-2 text-sm text-text">
          <span className="font-medium text-muted">{t('myCrops.notes')}:</span> {userCrop.notes}
        </p>
      )}

      {progressInfo && (
        <div className="mt-4 border-t border-border pt-3.5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-muted">{t('today.progressLabel')}</span>
            <div className="flex items-center gap-3 tabular-nums">
              <span className={`font-semibold ${isOverdue ? 'text-danger' : 'text-accent'}`}>
                {isOverdue
                  ? t('today.overdueBy', { count: absDays })
                  : t('today.daysToHarvest', { count: absDays })}
              </span>
              <span className="font-semibold text-text">{progressInfo.progressPercent}%</span>
            </div>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-[6px] bg-surface-2">
            <div
              className={`h-full transition-all ${isOverdue ? 'bg-danger' : 'bg-accent'}`}
              style={{ width: `${progressInfo.progressPercent}%` }}
            />
          </div>
        </div>
      )}
    </Card>
  );
}
