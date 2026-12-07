import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, TrendingUp, X } from 'lucide-react';
import { fetchMarketPrices } from '../api/prices';
import { parseApiError } from '../api/client';
import PriceCard from '../components/PriceCard';
import {
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  SkeletonCard,
  StatTile,
} from '../components/ui';
import { FadeUpItem, StaggerGroup } from '../components/MotionPrimitives';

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
  const parts = String(dateStr).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

function buildLatestGrouped(records) {
  const byCrop = new Map();
  for (const item of records) {
    const key = (item.cropName || '').trim().toLowerCase();
    if (!key) continue;
    if (!byCrop.has(key)) {
      byCrop.set(key, []);
    }
    byCrop.get(key).push(item);
  }

  const summaries = [];
  for (const items of byCrop.values()) {
    const sortedAsc = [...items].sort((a, b) =>
      String(a.date || '').localeCompare(String(b.date || ''))
    );
    const latest = sortedAsc[sortedAsc.length - 1];

    const dateMap = new Map();
    for (const entry of sortedAsc) {
      const d = entry.date || '';
      if (!dateMap.has(d)) {
        dateMap.set(d, []);
      }
      dateMap.get(d).push(Number(entry.pricePerKg));
    }

    const trendPoints = [];
    for (const [date, values] of dateMap.entries()) {
      const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
      trendPoints.push({
        date,
        pricePerKg: avg,
        pricePerQuintal: avg * 100,
      });
    }

    summaries.push({
      latest,
      trendPoints,
    });
  }

  summaries.sort((a, b) =>
    String(b.latest.date || '').localeCompare(String(a.latest.date || ''))
  );
  return summaries;
}

export default function PricesPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocale(i18n.language);

  const [searchInput, setSearchInput] = useState('');
  const [activeCropFilter, setActiveCropFilter] = useState('');

  const [records, setRecords] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorState, setErrorState] = useState(null);

  const loadPrices = useCallback(
    async (pageNum, cropFilter, { append = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setErrorState(null);

      try {
        const data = await fetchMarketPrices({
          page: pageNum,
          size: 20,
          cropName: cropFilter,
        });
        const content = Array.isArray(data?.content) ? data.content : [];
        setRecords((prev) => {
          if (!append) return content;
          const existingIds = new Set(prev.map((p) => p.id));
          return [...prev, ...content.filter((p) => !existingIds.has(p.id))];
        });
        setPage(data?.number ?? pageNum);
        setHasMore(data ? !data.last : false);
      } catch (error) {
        setErrorState(parseApiError(error, t));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [t]
  );

  useEffect(() => {
    loadPrices(0, activeCropFilter);
  }, [activeCropFilter, loadPrices]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveCropFilter(searchInput.trim());
  };

  const handleClear = () => {
    setSearchInput('');
    setActiveCropFilter('');
  };

  const latestGrouped = useMemo(() => buildLatestGrouped(records), [records]);

  const tableColumns = [
    {
      key: 'cropName',
      label: t('admin.prices.cropNameLabel'),
      render: (row) => <span className="font-semibold text-text">{row.cropName}</span>,
    },
    {
      key: 'pricePerKg',
      label: t('admin.prices.pricePerKgLabel'),
      numeric: true,
      render: (row) => (
        <span className="font-semibold text-accent">
          {t('prices.perKg', { price: formatMoney(row.pricePerKg) })}
        </span>
      ),
    },
    {
      key: 'perQuintal',
      label: t('prices.perQuintal', { price: '' }).replace('Rs  ', '').trim(),
      numeric: true,
      render: (row) => (
        <span className="text-muted">
          {t('prices.perQuintal', { price: formatMoney(Number(row.pricePerKg) * 100) })}
        </span>
      ),
    },
    {
      key: 'date',
      label: t('admin.prices.dateLabel'),
      render: (row) => (
        <span className="text-muted">{row.date ? formatDate(row.date, locale) : '-'}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-5">
        <h1 className="editorial-hero font-heading font-semibold text-text">
          {t('prices.title')}
        </h1>
        <p className="mt-1 text-base text-muted">{t('prices.subtitle')}</p>

        <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-wrap gap-2">
          <div className="min-w-0 flex-1">
            <Input
              id="price-crop-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('prices.searchPlaceholder')}
              aria-label={t('prices.searchLabel')}
            />
          </div>
          <Button type="submit">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{t('prices.search')}</span>
          </Button>
          {(searchInput || activeCropFilter) && (
            <Button variant="secondary" onClick={handleClear}>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>{t('prices.clear')}</span>
            </Button>
          )}
        </form>
      </header>

      {loading && (
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      )}

      {!loading && errorState && (
        <ErrorState
          message={errorState.message}
          isNetworkError={errorState.isNetworkError}
          retryLabel={t('errors.retry')}
          onRetry={() => loadPrices(0, activeCropFilter)}
        />
      )}

      {!loading && !errorState && records.length === 0 && (
        <EmptyState
          icon={TrendingUp}
          title={
            activeCropFilter
              ? t('prices.emptySearch', { crop: activeCropFilter })
              : t('prices.emptyTitle')
          }
        />
      )}

      {!loading && !errorState && records.length > 0 && (
        <StaggerGroup className="space-y-8">
          {/* Summary Stat Tiles */}
          <FadeUpItem>
            <div className="grid gap-4 sm:grid-cols-3">
              <StatTile
                label={t('prices.latestTitle')}
                value={latestGrouped.length}
                sublabel={t('admin.crops.title')}
              />
              {latestGrouped[0] && (
                <StatTile
                  highlight
                  label={latestGrouped[0].latest.cropName}
                  value={Number(latestGrouped[0].latest.pricePerKg)}
                  formatter={(n) => `Rs ${formatMoney(n)}`}
                  suffix="/ kg"
                  trend={
                    latestGrouped[0].trendPoints.length >= 2
                      ? latestGrouped[0].trendPoints[latestGrouped[0].trendPoints.length - 1]
                          .pricePerKg < latestGrouped[0].trendPoints[0].pricePerKg
                        ? 'down'
                        : 'up'
                      : 'flat'
                  }
                  sublabel={formatDate(latestGrouped[0].latest.date, locale)}
                />
              )}
              <StatTile
                label={t('prices.allRecordsTitle')}
                value={records.length}
              />
            </div>
          </FadeUpItem>

          <FadeUpItem>
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-semibold text-text">
                {t('prices.latestTitle')}
              </h2>
              <div className="grid gap-4 lg:grid-cols-2">
                {latestGrouped.map(({ latest, trendPoints }) => (
                  <PriceCard
                    key={`latest-${latest.cropName}-${latest.id}`}
                    item={latest}
                    trendPoints={trendPoints}
                    featured
                  />
                ))}
              </div>
            </section>
          </FadeUpItem>

          <FadeUpItem>
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-semibold text-text">
                {t('prices.allRecordsTitle')}
              </h2>
              <DataTable
                columns={tableColumns}
                rows={records}
                renderMobileCard={(item) => <PriceCard item={item} />}
              />

              {hasMore && (
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => loadPrices(page + 1, activeCropFilter, { append: true })}
                  loading={loadingMore}
                >
                  {loadingMore ? t('prices.loadingMore') : t('prices.loadMore')}
                </Button>
              )}
            </section>
          </FadeUpItem>
        </StaggerGroup>
      )}
    </div>
  );
}
