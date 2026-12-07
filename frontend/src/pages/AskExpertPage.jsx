import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquare, RefreshCw } from 'lucide-react';
import { fetchMyQueries } from '../api/queries';
import { parseApiError } from '../api/client';
import QueryForm from '../components/QueryForm';
import QueryCard from '../components/QueryCard';
import { Button, EmptyState, ErrorState, SkeletonCard } from '../components/ui';
import { FadeUpItem, StaggerGroup } from '../components/MotionPrimitives';

export default function AskExpertPage() {
  const { t } = useTranslation();

  const [queries, setQueries] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorState, setErrorState] = useState(null);

  const loadPage = useCallback(
    async (pageNum, { append = false, isRefresh = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorState(null);

      try {
        const data = await fetchMyQueries(pageNum, 20);
        const content = Array.isArray(data?.content) ? data.content : [];
        setQueries((prev) => {
          if (!append) return content;
          const existingIds = new Set(prev.map((q) => q.id));
          return [...prev, ...content.filter((q) => !existingIds.has(q.id))];
        });
        setPage(data?.number ?? pageNum);
        setHasMore(data ? !data.last : false);
      } catch (error) {
        setErrorState(parseApiError(error, t));
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [t]
  );

  useEffect(() => {
    loadPage(0);
  }, [loadPage]);

  const handleSubmitted = (created) => {
    if (created && created.id != null) {
      setQueries((prev) => [created, ...prev.filter((q) => q.id !== created.id)]);
    } else {
      loadPage(0, { isRefresh: true });
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="editorial-hero font-heading font-semibold text-text">
            {t('askExpert.title')}
          </h1>
          <p className="mt-1 text-base text-muted">{t('askExpert.subtitle')}</p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => loadPage(0, { isRefresh: true })}
          disabled={loading || refreshing}
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{refreshing ? t('askExpert.refreshing') : t('askExpert.refresh')}</span>
        </Button>
      </header>

      <QueryForm onSubmitted={handleSubmitted} />

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold text-text">
          {t('askExpert.historyTitle')}
        </h2>

        {loading && (
          <div className="space-y-3">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
          </div>
        )}

        {!loading && errorState && (
          <ErrorState
            message={errorState.message}
            isNetworkError={errorState.isNetworkError}
            retryLabel={t('errors.retry')}
            onRetry={() => loadPage(0)}
          />
        )}

        {!loading && !errorState && queries.length === 0 && (
          <EmptyState
            icon={MessageSquare}
            title={t('askExpert.emptyTitle')}
            description={t('askExpert.emptyBody')}
          />
        )}

        {!loading && !errorState && queries.length > 0 && (
          <StaggerGroup className="space-y-4">
            {queries.map((q) => (
              <FadeUpItem key={q.id}>
                <QueryCard query={q} />
              </FadeUpItem>
            ))}

            {hasMore && (
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => loadPage(page + 1, { append: true })}
                loading={loadingMore}
              >
                {loadingMore ? t('askExpert.loadingMore') : t('askExpert.loadMore')}
              </Button>
            )}
          </StaggerGroup>
        )}
      </section>
    </div>
  );
}
