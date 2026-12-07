import { useTranslation } from 'react-i18next';
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, Sun } from 'lucide-react';

function resolveIcon(condition) {
  const text = (condition || '').toLowerCase();
  if (text.includes('thunder') || text.includes('storm')) return CloudLightning;
  if (text.includes('rain') || text.includes('drizzle') || text.includes('shower')) return CloudRain;
  if (text.includes('fog') || text.includes('mist') || text.includes('haze')) return CloudFog;
  if (text.includes('partly') || text.includes('patchy')) return CloudSun;
  if (text.includes('cloud') || text.includes('overcast')) return Cloud;
  return Sun;
}

function getLocale(lang) {
  if (lang?.startsWith('hi')) return 'hi-IN';
  if (lang?.startsWith('mr')) return 'mr-IN';
  if (lang?.startsWith('pa')) return 'pa-IN';
  return 'en-IN';
}

function formatShortDate(dateStr, locale) {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(parsed);
}

export default function ForecastStrip({ days = [] }) {
  const { t, i18n } = useTranslation();
  const locale = getLocale(i18n.language);

  if (!days.length) {
    return null;
  }

  return (
    <div className="mt-4 border-t border-border pt-3.5">
      <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
        {t('today.nextDays')}
      </h3>

      <div className="space-y-2">
        {days.slice(0, 4).map((day) => {
          const Icon = resolveIcon(day.condition);
          return (
            <div
              key={day.date}
              className="flex items-center justify-between gap-2 rounded-[6px] border border-border bg-surface-2/40 px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="truncate font-medium text-text">
                  {formatShortDate(day.date, locale)}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-3 tabular-nums">
                <span className="inline-flex items-center gap-1 text-muted">
                  <Droplets className="h-3.5 w-3.5 text-info" aria-hidden="true" />
                  {day.chanceOfRain}%
                </span>
                <span className="font-semibold text-text">
                  {Math.round(day.minTempC)}° / {Math.round(day.maxTempC)}°C
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
