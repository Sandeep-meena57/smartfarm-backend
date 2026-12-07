import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, MessageSquare, Search, Trash2, TrendingUp, X } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import AdminQueryItem from '../components/AdminQueryItem';
import PriceForm from '../components/PriceForm';
import ConfirmDialog from '../components/ConfirmDialog';
import AdminCropsTab from '../components/AdminCropsTab';
import AdminFertilizersTab from '../components/AdminFertilizersTab';
import AdminPestAlertsTab from '../components/AdminPestAlertsTab';
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  SkeletonCard,
  Tabs,
  useToast,
} from '../components/ui';
import { deleteQuery, fetchAllQueries } from '../api/queries';
import { deleteMarketPrice, fetchMarketPrices } from '../api/prices';
import { parseApiError } from '../api/client';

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

function AdminQuestionsTab() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [queries, setQueries] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const [queryToDelete, setQueryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadQueries = useCallback(
    async (pageNum, { append = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setErrorState(null);

      try {
        const data = await fetchAllQueries(pageNum, 20);
        const content = Array.isArray(data?.content) ? data.content : [];
        setQueries((prev) => {
          if (!append) return content;
          const seen = new Set(prev.map((q) => q.id));
          return [...prev, ...content.filter((q) => !seen.has(q.id))];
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
    loadQueries(0);
  }, [loadQueries]);

  const filteredQueries = useMemo(() => {
    if (filter === 'UNANSWERED') {
      return queries.filter((q) => !q.answers || !q.answers.trim());
    }
    if (filter === 'ANSWERED') {
      return queries.filter((q) => Boolean(q.answers && q.answers.trim()));
    }
    return queries;
  }, [queries, filter]);

  const handleAnswered = (updatedQuery) => {
    setQueries((prev) => prev.map((q) => (q.id === updatedQuery.id ? updatedQuery : q)));
    const msg = t('admin.questions.answeredSuccess');
    setStatusMessage(msg);
    showToast({ message: msg, tone: 'success' });
  };

  const handleConfirmDelete = async () => {
    if (!queryToDelete) return;
    setDeleting(true);
    setErrorState(null);
    try {
      await deleteQuery(queryToDelete.id);
      setQueries((prev) => prev.filter((q) => q.id !== queryToDelete.id));
      setQueryToDelete(null);
      const msg = t('admin.questions.deletedSuccess');
      setStatusMessage(msg);
      showToast({ message: msg, tone: 'success' });
    } catch (error) {
      setErrorState(parseApiError(error, t));
      setQueryToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card as="header" className="p-5">
        <h1 className="font-heading text-2xl font-semibold text-text">
          {t('admin.questions.title')}
        </h1>
        <p className="mt-0.5 text-sm text-muted">{t('admin.questions.subtitle')}</p>

        <div className="mt-3">
          <Tabs
            layoutId="admin-questions-filter"
            activeId={filter}
            onChange={setFilter}
            items={[
              { id: 'ALL', label: t('admin.questions.filterAll') },
              { id: 'UNANSWERED', label: t('admin.questions.filterUnanswered') },
              { id: 'ANSWERED', label: t('admin.questions.filterAnswered') },
            ]}
          />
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
          onRetry={() => loadQueries(0)}
        />
      )}

      {!loading && !errorState && filteredQueries.length === 0 && (
        <EmptyState icon={MessageSquare} title={t('admin.questions.empty')} />
      )}

      {!loading && !errorState && filteredQueries.length > 0 && (
        <div className="space-y-3">
          {filteredQueries.map((q) => (
            <AdminQueryItem
              key={q.id}
              query={q}
              onAnswered={handleAnswered}
              onRequestDelete={(item) => setQueryToDelete(item)}
            />
          ))}

          {hasMore && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => loadQueries(page + 1, { append: true })}
              loading={loadingMore}
            >
              {loadingMore ? t('askExpert.loadingMore') : t('askExpert.loadMore')}
            </Button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(queryToDelete)}
        title={t('admin.questions.confirmDeleteTitle')}
        message={t('admin.questions.confirmDeleteBody')}
        cancelLabel={t('admin.questions.cancel')}
        confirmLabel={t('admin.questions.confirmDelete')}
        loadingLabel={t('admin.questions.deleting')}
        loading={deleting}
        onCancel={() => setQueryToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

function AdminPricesTab() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const locale = getLocale(i18n.language);

  const [searchInput, setSearchInput] = useState('');
  const [activeCropFilter, setActiveCropFilter] = useState('');

  const [records, setRecords] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const [editingItem, setEditingItem] = useState(null);
  const [priceToDelete, setPriceToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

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
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...content.filter((p) => !seen.has(p.id))];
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

  const handleSaved = (_savedItem, isEdit) => {
    const msg = isEdit ? t('admin.prices.updatedSuccess') : t('admin.prices.addedSuccess');
    setStatusMessage(msg);
    showToast({ message: msg, tone: 'success' });
    if (isEdit) {
      setEditingItem(null);
    }
    loadPrices(0, activeCropFilter);
  };

  const handleConfirmDelete = async () => {
    if (!priceToDelete) return;
    setDeleting(true);
    setErrorState(null);
    try {
      await deleteMarketPrice(priceToDelete.id);
      setRecords((prev) => prev.filter((p) => p.id !== priceToDelete.id));
      setPriceToDelete(null);
      const msg = t('admin.prices.deletedSuccess');
      setStatusMessage(msg);
      showToast({ message: msg, tone: 'success' });
    } catch (error) {
      setErrorState(parseApiError(error, t));
      setPriceToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveCropFilter(searchInput.trim());
  };

  const handleClear = () => {
    setSearchInput('');
    setActiveCropFilter('');
  };

  const columns = [
    {
      key: 'cropName',
      label: t('admin.prices.cropNameLabel'),
      render: (item) => <span className="font-semibold text-text">{item.cropName}</span>,
    },
    {
      key: 'pricePerKg',
      label: t('admin.prices.pricePerKgLabel'),
      numeric: true,
      render: (item) => (
        <span className="font-semibold text-accent">
          {t('prices.perKg', { price: formatMoney(item.pricePerKg) })}
        </span>
      ),
    },
    {
      key: 'perQuintal',
      label: t('prices.perQuintal', { price: '' }).replace('Rs  ', '').trim(),
      numeric: true,
      render: (item) => (
        <span className="text-muted">
          {t('prices.perQuintal', { price: formatMoney(Number(item.pricePerKg) * 100) })}
        </span>
      ),
    },
    {
      key: 'date',
      label: t('admin.prices.dateLabel'),
      render: (item) => (
        <span className="text-muted">{item.date ? formatDate(item.date, locale) : '-'}</span>
      ),
    },
    {
      key: 'actions',
      label: t('admin.prices.editBtn'),
      align: 'right',
      render: (item) => (
        <div className="inline-flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditingItem(item)}>
            {t('admin.prices.editBtn')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPriceToDelete(item)}
            className="text-danger hover:bg-danger-soft"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('admin.prices.deleteBtn')}</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Card as="header" className="p-5">
        <h1 className="font-heading text-2xl font-semibold text-text">
          {t('admin.prices.title')}
        </h1>
        <p className="mt-0.5 text-sm text-muted">{t('admin.prices.subtitle')}</p>

        <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-wrap gap-2">
          <div className="min-w-0 flex-1">
            <Input
              id="admin-price-search"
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

      <PriceForm onSaved={handleSaved} />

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
        <div className="space-y-4">
          <DataTable
            columns={columns}
            rows={records}
            isRowExpanded={(item) => editingItem?.id === item.id}
            renderExpandedRow={() => (
              <PriceForm
                initialItem={editingItem}
                onSaved={handleSaved}
                onCancel={() => setEditingItem(null)}
              />
            )}
            renderMobileCard={(item) => (
              <Card className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-text">
                      {item.cropName}
                    </h3>
                    <p className="text-sm font-semibold text-accent tabular-nums">
                      {t('prices.perKg', { price: formatMoney(item.pricePerKg) })}
                      <span className="ml-2 font-normal text-muted">
                        ({t('prices.perQuintal', { price: formatMoney(Number(item.pricePerKg) * 100) })})
                      </span>
                    </p>
                    {item.date && (
                      <p className="mt-0.5 text-xs text-muted">
                        {formatDate(item.date, locale)}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setEditingItem(item)}>
                      {t('admin.prices.editBtn')}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPriceToDelete(item)}
                      className="text-danger hover:bg-danger-soft"
                    >
                      {t('admin.prices.deleteBtn')}
                    </Button>
                  </div>
                </div>
              </Card>
            )}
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
        </div>
      )}

      <ConfirmDialog
        open={Boolean(priceToDelete)}
        title={t('admin.prices.confirmDeleteTitle')}
        message={t('admin.prices.confirmDeleteBody', { crop: priceToDelete?.cropName || '' })}
        cancelLabel={t('admin.prices.cancelEdit')}
        confirmLabel={t('admin.prices.confirmDelete')}
        loadingLabel={t('admin.prices.deleting')}
        loading={deleting}
        onCancel={() => setPriceToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('questions');
  const prefersReducedMotion = useReducedMotion();

  return (
    <AdminLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
        >
          {activeTab === 'questions' && <AdminQuestionsTab />}
          {activeTab === 'prices' && <AdminPricesTab />}
          {activeTab === 'crops' && <AdminCropsTab />}
          {activeTab === 'fertilizers' && <AdminFertilizersTab />}
          {activeTab === 'pestAlerts' && <AdminPestAlertsTab />}
        </motion.div>
      </AnimatePresence>
    </AdminLayout>
  );
}
