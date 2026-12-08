import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bug, CheckCircle2, MapPin } from 'lucide-react';
import { fetchDistricts } from '../api/auth';
import { fetchCatalogCrops } from '../api/crops';
import { fetchPestAlerts } from '../api/alerts';
import { parseApiError } from '../api/client';
import PestAlertForm from './PestAlertForm';
import { Badge, Button, Card, EmptyState, ErrorState, Select, SkeletonCard, useToast } from './ui';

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

export default function AdminPestAlertsTab() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const locale = getLocale(i18n.language);

  const [districts, setDistricts] = useState([]);
  const [cropNames, setCropNames] = useState([]);
  const [regionFilter, setRegionFilter] = useState('');

  const [alerts, setAlerts] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    fetchDistricts()
      .then((list) => setDistricts(Array.isArray(list) ? list : []))
      .catch(() => {});
    fetchCatalogCrops()
      .then((list) => setCropNames(list.map((c) => c.name).filter(Boolean)))
      .catch(() => {});
  }, []);

  const loadAlerts = useCallback(
    async (pageNum, region, { append = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setErrorState(null);

      try {
        const data = await fetchPestAlerts({ page: pageNum, size: 20, region });
        const content = Array.isArray(data?.content) ? data.content : [];
        setAlerts((prev) => {
          if (!append) return content;
          const seen = new Set(prev.map((a) => a.id));
          return [...prev, ...content.filter((a) => !seen.has(a.id))];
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
    loadAlerts(0, regionFilter);
  }, [regionFilter, loadAlerts]);

  const handleCreated = () => {
    const msg = t('admin.pestAlerts.addedSuccess');
    setStatusMessage(msg);
    showToast({ message: msg, tone: 'success' });
    loadAlerts(0, regionFilter);
  };

  return (
    <div className="space-y-4">
      <Card as="header" className="p-5">
        <h1 className="font-heading text-2xl font-semibold text-text">
          {t('admin.pestAlerts.title')}
        </h1>
        <p className="mt-0.5 text-sm text-muted">{t('admin.pestAlerts.subtitle')}</p>

        <div className="mt-4">
          <Select
            id="alert-region-filter"
            label={t('admin.pestAlerts.filterRegionLabel')}
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
          >
            <option value="">{t('admin.pestAlerts.allRegions')}</option>
            {districts.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[6px] border border-accent/35 bg-accent-soft px-4 py-3 text-sm font-medium text-accent"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      <PestAlertForm
        districts={districts}
        cropNames={cropNames}
        onCreated={handleCreated}
      />

      {loading && (
        <div className="space-y-3">
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </div>
      )}

      {!loading && errorState && (
        <ErrorState
          message={errorState.message}
          isNetworkError={errorState.isNetworkError}
          retryLabel={t('errors.retry')}
          onRetry={() => loadAlerts(0, regionFilter)}
        />
      )}

      {!loading && !errorState && alerts.length === 0 && (
        <EmptyState icon={Bug} title={t('admin.pestAlerts.empty')} />
      )}

      {!loading && !errorState && alerts.length > 0 && (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <Card
              key={alert.id}
              as="article"
              className="border-l-2 border-l-danger p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-danger/30 bg-danger-soft text-danger">
                    <Bug className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-base font-semibold text-text">
                    {alert.pestName}
                  </h3>
                  {alert.cropAffected && <Badge tone="accent">{alert.cropAffected}</Badge>}
                  {alert.region && (
                    <Badge tone="amber">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      <span>{alert.region}</span>
                    </Badge>
                  )}
                </div>
                {alert.date && (
                  <span className="text-xs font-medium text-muted">
                    {formatDate(alert.date, locale)}
                  </span>
                )}
              </div>
              {alert.description && (
                <p className="mt-2 text-sm leading-relaxed text-muted">{alert.description}</p>
              )}
            </Card>
          ))}

          {hasMore && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => loadAlerts(page + 1, regionFilter, { append: true })}
              loading={loadingMore}
            >
              {loadingMore ? t('prices.loadingMore') : t('prices.loadMore')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
