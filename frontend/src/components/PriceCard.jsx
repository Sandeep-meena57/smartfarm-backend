import { useTranslation } from 'react-i18next';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Badge, Card } from './ui';
import PriceTrendChart from './charts/PriceTrendChart';

function formatMoney(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

function getLocale(lang) {
  if (lang?.startsWith('hi')) return 'hi-IN';
  if (lang?.startsWith('mr')) return 'mr-IN';
  if (lang?.startsWith('pa')) return 'pa-IN';
  return 'en-IN';
}

function formatDate(dateStr, locale) {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export default function PriceCard({ item, trendPoints, featured = false }) {
  const { t, i18n } = useTranslation();
  const locale = getLocale(i18n.language);

  const perKgFormatted = formatMoney(item.pricePerKg);
  const perQuintalFormatted = formatMoney(Number(item.pricePerKg) * 100);
  const hasTrend = Array.isArray(trendPoints) && trendPoints.length >= 1;
  const isDown =
    hasTrend &&
    trendPoints.length >= 2 &&
    trendPoints[trendPoints.length - 1].pricePerKg < trendPoints[0].pricePerKg;

  return (
    <Card as="article" interactive className={featured ? 'p-4 @sm:p-5' : 'p-4'}>
      <div className="flex flex-col gap-3 @sm:flex-row @sm:items-start @sm:justify-between">
        <div>
          <h3 className="font-heading text-lg font-semibold text-text sm:text-xl">
            {item.cropName}
          </h3>
          {(item.marketName || item.mandiName) && (
            <p className="text-xs text-muted">{item.marketName || item.mandiName}</p>
          )}
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1 tabular-nums">
            <span className="font-heading text-2xl font-semibold text-accent">
              {t('prices.perKg', { price: perKgFormatted })}
            </span>
            <span className="text-sm font-medium text-muted">
              {t('prices.perQuintal', { price: perQuintalFormatted })}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasTrend && trendPoints.length >= 2 && (
            <Badge tone={isDown ? 'danger' : 'accent'}>
              {isDown ? (
                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{t('prices.trendLabel')}</span>
            </Badge>
          )}
          {item.date && <Badge tone="neutral">{formatDate(item.date, locale)}</Badge>}
        </div>
      </div>

      {hasTrend && (
        <div className="mt-4 border-t border-border pt-3">
          <div className="mb-1 flex items-center justify-between text-xs text-muted">
            <span>{t('prices.trendLabel')}</span>
            <span>{t('prices.tapPointHint')}</span>
          </div>
          <PriceTrendChart points={trendPoints} height={140} />
        </div>
      )}
    </Card>
  );
}
