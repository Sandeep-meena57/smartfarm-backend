import { useTranslation } from 'react-i18next';
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, Sun, Wind } from 'lucide-react';
import { Card } from '../ui';
import ForecastStrip from './ForecastStrip';

function resolveWeatherIcon(condition) {
  const text = (condition || '').toLowerCase();
  if (text.includes('thunder') || text.includes('storm')) return CloudLightning;
  if (text.includes('rain') || text.includes('drizzle') || text.includes('shower')) return CloudRain;
  if (text.includes('fog') || text.includes('mist') || text.includes('haze')) return CloudFog;
  if (text.includes('partly') || text.includes('patchy')) return CloudSun;
  if (text.includes('cloud') || text.includes('overcast')) return Cloud;
  return Sun;
}

export default function WeatherScene({ weather }) {
  const { t } = useTranslation();

  if (!weather) {
    return null;
  }

  const WeatherIcon = resolveWeatherIcon(weather.condition);
  const windSpeed =
    weather.windKph ??
    weather.windSpeed ??
    weather.nextDays?.[0]?.maxWindKph ??
    null;

  return (
    <Card className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              {t('today.weatherTileTitle')}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-heading tabular-nums text-4xl font-semibold leading-none text-text">
                {Math.round(weather.currentTempC)}°C
              </span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-text">{weather.condition}</p>
          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-2 text-accent">
            <WeatherIcon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-border pt-3.5 text-sm">
          <div className="flex items-center gap-2 rounded-[6px] border border-border bg-surface-2/50 px-3 py-2">
            <Droplets className="h-4 w-4 shrink-0 text-info" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] text-muted">{t('today.humidity')}</p>
              <p className="font-semibold tabular-nums text-text">{weather.humidity}%</p>
            </div>
          </div>

          {windSpeed !== null && windSpeed !== undefined && (
            <div className="flex items-center gap-2 rounded-[6px] border border-border bg-surface-2/50 px-3 py-2">
              <Wind className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[11px] text-muted">{t('today.wind')}</p>
                <p className="truncate font-semibold tabular-nums text-text">
                  {t('today.windUnit', { speed: Math.round(windSpeed) })}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <ForecastStrip days={weather.nextDays || []} />
    </Card>
  );
}
