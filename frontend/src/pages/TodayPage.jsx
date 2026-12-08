import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  MapPin,
  RefreshCw,
  Sprout,
  TrendingDown,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import { fetchToday } from '../api/today';
import { fetchMarketPrices } from '../api/prices';
import { parseApiError } from '../api/client';
import { readTodayCache, saveTodayCache } from '../api/todayCache';
import { useAuth } from '../context/AuthContext';
import { Badge, Button, Card, EmptyState, ErrorState, SkeletonCard } from '../components/ui';
import { FadeUpItem, StaggerGroup } from '../components/MotionPrimitives';
import PriceTrendChart from '../components/charts/PriceTrendChart';
import WeatherScene from '../components/WeatherScene';
import AdviceCard from '../components/AdviceCard';
import CropCard from '../components/CropCard';

function getGreetingKey() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'today.greetingMorning';
  if (hour >= 12 && hour < 17) return 'today.greetingAfternoon';
  if (hour >= 17 && hour < 21) return 'today.greetingEvening';
  return 'today.greetingNight';
}

function getLocale(lang) {
  if (lang?.startsWith('hi')) return 'hi-IN';
  if (lang?.startsWith('mr')) return 'mr-IN';
  if (lang?.startsWith('pa')) return 'pa-IN';
  return 'en-IN';
}

function formatOfflineTime(isoStr, locale) {
  if (!isoStr) return '';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return isoStr;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(dt);
}

function formatMoney(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

function extractMandiPulse(records) {
  if (!Array.isArray(records) || records.length === 0) return null;
  const byCrop = new Map();
  for (const item of records) {
    const key = (item.cropName || '').trim().toLowerCase();
    if (!key) continue;
    if (!byCrop.has(key)) byCrop.set(key, []);
    byCrop.get(key).push(item);
  }
  const groups = Array.from(byCrop.values()).map((items) => {
    const sortedAsc = [...items].sort((a, b) =>
      String(a.date || '').localeCompare(String(b.date || ''))
    );
    const latest = sortedAsc[sortedAsc.length - 1];
    const dateMap = new Map();
    for (const entry of sortedAsc) {
      const d = entry.date || '';
      if (!dateMap.has(d)) dateMap.set(d, []);
      dateMap.get(d).push(Number(entry.pricePerKg));
    }
    const points = Array.from(dateMap.entries()).map(([date, vals]) => {
      const avg = vals.reduce((acc, v) => acc + v, 0) / vals.length;
      return { date, pricePerKg: avg, pricePerQuintal: avg * 100 };
    });
    return { latest, points };
  });

  groups.sort((a, b) =>
    String(b.latest.date || '').localeCompare(String(a.latest.date || ''))
  );
  return groups[0] || null;
}

function getHeroRecommendation(data, isHindi, fallback) {
  if (!data) return fallback;
  const firstAlert = data.alerts?.[0];
  if (firstAlert) {
    const msg = isHindi ? firstAlert.messageHi || firstAlert.message : firstAlert.message;
    if (msg) return msg;
  }
  const firstAdvice = data.crops?.find((c) => c.advice?.length > 0)?.advice?.[0];
  if (firstAdvice) {
    const msg = isHindi ? firstAdvice.messageHi || firstAdvice.message : firstAdvice.message;
    if (msg) return msg;
  }
  return fallback;
}

export default function TodayPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isHindi = i18n.language?.startsWith('hi');
  const locale = getLocale(i18n.language);

  const [data, setData] = useState(null);
  const [mandiRecords, setMandiRecords] = useState([]);
  const [offlineUpdatedAt, setOfflineUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [missingLocation, setMissingLocation] = useState(false);

  const loadToday = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorState(null);
      setMissingLocation(false);

      try {
        const result = await fetchToday();
        setData(result);
        setOfflineUpdatedAt(null);
        saveTodayCache(user?.id, result);
      } catch (error) {
        if (error.response?.status === 400) {
          setOfflineUpdatedAt(null);
          setMissingLocation(true);
        } else {
          const parsed = parseApiError(error, t);
          if (parsed.isNetworkError) {
            const cached = readTodayCache(user?.id);
            if (cached?.data) {
              setData(cached.data);
              setOfflineUpdatedAt(cached.updatedAt);
              setErrorState(null);
            } else {
              setErrorState(parsed);
            }
          } else {
            setErrorState(parsed);
          }
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [t, user?.id]
  );

  useEffect(() => {
    loadToday(false);
    fetchMarketPrices({ page: 0, size: 15 })
      .then((res) => {
        if (Array.isArray(res?.content)) {
          setMandiRecords(res.content);
        }
      })
      .catch(() => {});
  }, [loadToday]);

  const districtDisplay = data?.district || user?.district || t('today.districtNotSet');
  const greetingText = t(getGreetingKey(), { name: user?.name || '' });
  const heroRecommendation = getHeroRecommendation(data, isHindi, t('today.noRecommendation'));
  const mandiPulse = useMemo(() => extractMandiPulse(mandiRecords), [mandiRecords]);

  const mandiTrendDown =
    mandiPulse && mandiPulse.points.length >= 2
      ? mandiPulse.points[mandiPulse.points.length - 1].pricePerKg <
        mandiPulse.points[0].pricePerKg
      : false;

  return (
    <div className="space-y-6">
      {/* Editorial Hero Briefing */}
      <header className="border-b border-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <span>{t('today.diarySubtitle')}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-accent">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{districtDisplay}</span>
            </span>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadToday(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{refreshing ? t('today.refreshing') : t('today.refresh')}</span>
          </Button>
        </div>

        <p className="mt-4 text-sm font-medium text-muted">{greetingText}</p>
        <h1 className="editorial-hero mt-1 max-w-4xl font-heading font-semibold text-text">
          {heroRecommendation}
        </h1>
      </header>

      {offlineUpdatedAt && !loading && (
        <Card
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 border-accent-2/50 bg-accent-2-soft px-4 py-3 text-sm"
        >
          <span className="inline-flex items-center gap-2 font-medium text-text">
            <WifiOff className="h-4 w-4 shrink-0 text-accent-2" aria-hidden="true" />
            <span>
              {t('today.offlineBanner', {
                time: formatOfflineTime(offlineUpdatedAt, locale),
              })}
            </span>
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadToday(true)}
            disabled={refreshing}
          >
            {t('errors.retry')}
          </Button>
        </Card>
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <SkeletonCard lines={4} className="md:col-span-7" />
          <SkeletonCard lines={4} className="md:col-span-5" />
          <SkeletonCard lines={3} className="md:col-span-5" />
          <SkeletonCard lines={3} className="md:col-span-4" />
          <SkeletonCard lines={3} className="md:col-span-3" />
        </div>
      )}

      {!loading && missingLocation && (
        <EmptyState
          icon={MapPin}
          title={t('today.missingLocationTitle')}
          description={t('today.missingLocationBody')}
          actionNode={
            <Link
              to="/profile"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-accent bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
            >
              <span>{t('today.goToProfile')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      )}

      {!loading && errorState && (
        <ErrorState
          message={errorState.message}
          isNetworkError={errorState.isNetworkError}
          retryLabel={t('errors.retry')}
          onRetry={() => loadToday(false)}
        />
      )}

      {!loading && !missingLocation && !errorState && data && (
        <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Tile 1 (Largest): Recommendation & Crop Guidance (first on mobile & desktop) */}
          <FadeUpItem className="order-1 md:order-1 md:col-span-7">
            <Card className="h-full p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {t('today.recommendationTitle')}
                  </p>
                  <h2 className="mt-0.5 font-heading text-xl font-semibold text-text">
                    {t('today.cropsTitle')}
                  </h2>
                </div>
                <Link
                  to="/my-crops"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>{t('today.viewAllCrops')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {Array.isArray(data.crops) && data.crops.length > 0 ? (
                <div className="space-y-4">
                  {data.crops.map((crop) => (
                    <CropCard key={crop.userCropId} crop={crop} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Sprout}
                  title={t('today.noCropsTitle')}
                  description={t('today.noCropsBody')}
                  actionNode={
                    <Link
                      to="/my-crops"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-accent bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
                    >
                      <span>{t('today.goToMyCrops')}</span>
                    </Link>
                  }
                />
              )}
            </Card>
          </FadeUpItem>

          {/* Tile 2: District Weather (3rd on mobile after alerts, 2nd on desktop) */}
          <FadeUpItem className="order-3 md:order-2 md:col-span-5">
            <WeatherScene weather={data.weather} />
          </FadeUpItem>

          {/* Tile 3: Mandi Price Trend (4th on mobile, 3rd on desktop) */}
          <FadeUpItem className="order-4 md:order-3 md:col-span-5">
            <Card interactive className="flex h-full flex-col justify-between p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {t('today.mandiTileTitle')}
                  </p>
                  {mandiPulse ? (
                    <>
                      <h3 className="mt-1 font-heading text-lg font-semibold text-text">
                        {mandiPulse.latest.cropName}
                      </h3>
                      <div className="mt-1 flex items-baseline gap-2.5">
                        <span className="font-heading tabular-nums text-2xl font-semibold text-text">
                          {t('prices.perKg', { price: formatMoney(mandiPulse.latest.pricePerKg) })}
                        </span>
                        <span className="text-xs text-muted tabular-nums">
                          {t('prices.perQuintal', {
                            price: formatMoney(Number(mandiPulse.latest.pricePerKg) * 100),
                          })}
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-muted">{t('today.mandiEmpty')}</p>
                  )}
                </div>

                {mandiPulse && (
                  <Badge tone={mandiTrendDown ? 'danger' : 'accent'}>
                    {mandiTrendDown ? (
                      <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{t('prices.trendLabel')}</span>
                  </Badge>
                )}
              </div>

              {mandiPulse && mandiPulse.points.length >= 1 && (
                <div className="mt-3">
                  <PriceTrendChart points={mandiPulse.points} compact height={110} />
                </div>
              )}

              <div className="mt-3 border-t border-border pt-3">
                <Link
                  to="/prices"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                >
                  <span>{t('today.viewAllPrices')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          </FadeUpItem>

          {/* Tile 4: Crop Calendar (5th on mobile, 4th on desktop) */}
          <FadeUpItem className="order-5 md:order-4 md:col-span-4">
            <Card className="flex h-full flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {t('today.cropCalendarTitle')}
                  </p>
                  <Calendar className="h-4 w-4 text-muted" aria-hidden="true" />
                </div>

                {Array.isArray(data.crops) && data.crops.length > 0 ? (
                  <ul className="mt-3 divide-y divide-border">
                    {data.crops.slice(0, 4).map((crop) => {
                      const progress = Math.max(0, Math.min(100, crop.progressPercent ?? 0));
                      const hasDays = crop.daysToHarvest !== null && crop.daysToHarvest !== undefined;
                      const isOverdue = hasDays && crop.daysToHarvest < 0;
                      return (
                        <li key={`cal-${crop.userCropId}`} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-medium text-text">{crop.cropName}</span>
                            {hasDays && (
                              <span
                                className={`text-xs font-semibold tabular-nums ${
                                  isOverdue ? 'text-danger' : 'text-accent'
                                }`}
                              >
                                {isOverdue
                                  ? t('today.overdueBy', { count: Math.abs(crop.daysToHarvest) })
                                  : t('today.daysToHarvest', { count: crop.daysToHarvest })}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center justify-between text-xs text-muted">
                            <span>
                              {crop.stage
                                ? t(`today.stages.${crop.stage}`, { defaultValue: crop.stage })
                                : t('today.stageLabel')}
                            </span>
                            <span className="tabular-nums">{progress}%</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-muted">{t('today.noCropsTitle')}</p>
                )}
              </div>

              <div className="mt-4 border-t border-border pt-3">
                <Link
                  to="/my-crops"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                >
                  <span>{t('today.viewAllCrops')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          </FadeUpItem>

          {/* Tile 5: Weather & Field Alerts (2nd on mobile right after recommendation, 5th on desktop) */}
          <FadeUpItem className="order-2 md:order-5 md:col-span-3">
            <Card className="h-full p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {t('today.alertsTileTitle')}
                </p>
                <AlertTriangle className="h-4 w-4 text-accent-2" aria-hidden="true" />
              </div>

              {Array.isArray(data.alerts) && data.alerts.length > 0 ? (
                <div className="mt-3 space-y-2.5">
                  {data.alerts.map((alert, idx) => (
                    <AdviceCard key={`alert-${alert.type}-${idx}`} card={alert} />
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {t('today.noRecommendation')}
                </p>
              )}
            </Card>
          </FadeUpItem>
        </StaggerGroup>
      )}
    </div>
  );
}
