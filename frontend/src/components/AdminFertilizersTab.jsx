import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, FlaskConical, Trash2 } from 'lucide-react';
import { fetchCatalogCrops } from '../api/crops';
import { deleteFertilizer, fetchFertilizers } from '../api/fertilizers';
import { parseApiError } from '../api/client';
import FertilizerForm from './FertilizerForm';
import ConfirmDialog from './ConfirmDialog';
import {
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  Select,
  SkeletonCard,
  useToast,
} from './ui';

export default function AdminFertilizersTab() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [cropNames, setCropNames] = useState([]);
  const [cropFilter, setCropFilter] = useState('');

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const [editingItem, setEditingItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCatalogCrops()
      .then((list) => {
        const names = list.map((c) => c.name).filter(Boolean);
        setCropNames(names);
      })
      .catch(() => {});
  }, []);

  const loadFertilizers = useCallback(
    async (pageNum, crop, { append = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setErrorState(null);

      try {
        const data = await fetchFertilizers({ page: pageNum, size: 20, cropName: crop });
        const content = Array.isArray(data?.content) ? data.content : [];
        setItems((prev) => {
          if (!append) return content;
          const seen = new Set(prev.map((f) => f.id));
          return [...prev, ...content.filter((f) => !seen.has(f.id))];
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
    loadFertilizers(0, cropFilter);
  }, [cropFilter, loadFertilizers]);

  const handleSaved = (_saved, isEdit) => {
    const msg = isEdit
      ? t('admin.fertilizers.updatedSuccess')
      : t('admin.fertilizers.addedSuccess');
    setStatusMessage(msg);
    showToast({ message: msg, tone: 'success' });
    if (isEdit) {
      setEditingItem(null);
    }
    loadFertilizers(0, cropFilter);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    setErrorState(null);
    try {
      await deleteFertilizer(itemToDelete.id);
      setItems((prev) => prev.filter((f) => f.id !== itemToDelete.id));
      setItemToDelete(null);
      const msg = t('admin.fertilizers.deletedSuccess');
      setStatusMessage(msg);
      showToast({ message: msg, tone: 'success' });
    } catch (error) {
      setErrorState(parseApiError(error, t));
      setItemToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: t('admin.fertilizers.nameLabel'),
      render: (item) => <span className="font-semibold text-text">{item.name}</span>,
    },
    {
      key: 'crop',
      label: t('admin.fertilizers.cropLabel'),
      render: (item) =>
        item.recommendedForCrop ? (
          <Badge tone="accent">{item.recommendedForCrop}</Badge>
        ) : (
          <span className="text-muted">-</span>
        ),
    },
    {
      key: 'usage',
      label: t('admin.fertilizers.usageLabel'),
      render: (item) => (
        <span className="block max-w-md text-muted">{item.usageInstruction}</span>
      ),
    },
    {
      key: 'actions',
      label: t('admin.fertilizers.editBtn'),
      align: 'right',
      render: (item) => (
        <div className="inline-flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditingItem(item)}>
            {t('admin.fertilizers.editBtn')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setItemToDelete(item)}
            className="text-danger hover:bg-danger-soft"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('admin.fertilizers.deleteBtn')}</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Card as="header" className="p-5">
        <h1 className="font-heading text-2xl font-semibold text-text">
          {t('admin.fertilizers.title')}
        </h1>
        <p className="mt-0.5 text-sm text-muted">{t('admin.fertilizers.subtitle')}</p>

        <div className="mt-4">
          <Select
            id="fert-crop-filter"
            label={t('admin.fertilizers.filterLabel')}
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
          >
            <option value="">{t('admin.fertilizers.allCrops')}</option>
            {cropNames.map((c) => (
              <option key={c} value={c}>
                {c}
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

      <FertilizerForm cropNames={cropNames} onSaved={handleSaved} />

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
          onRetry={() => loadFertilizers(0, cropFilter)}
        />
      )}

      {!loading && !errorState && items.length === 0 && (
        <EmptyState icon={FlaskConical} title={t('admin.fertilizers.empty')} />
      )}

      {!loading && !errorState && items.length > 0 && (
        <div className="space-y-4">
          <DataTable
            columns={columns}
            rows={items}
            isRowExpanded={(item) => editingItem?.id === item.id}
            renderExpandedRow={() => (
              <FertilizerForm
                initialItem={editingItem}
                cropNames={cropNames}
                onSaved={handleSaved}
                onCancel={() => setEditingItem(null)}
              />
            )}
            renderMobileCard={(item) => (
              <Card className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-semibold text-text">{item.name}</h3>
                      {item.recommendedForCrop && (
                        <Badge tone="accent">{item.recommendedForCrop}</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted">{item.usageInstruction}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setEditingItem(item)}>
                      {t('admin.fertilizers.editBtn')}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setItemToDelete(item)}
                      className="text-danger hover:bg-danger-soft"
                    >
                      {t('admin.fertilizers.deleteBtn')}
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
              onClick={() => loadFertilizers(page + 1, cropFilter, { append: true })}
              loading={loadingMore}
            >
              {loadingMore ? t('prices.loadingMore') : t('prices.loadMore')}
            </Button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(itemToDelete)}
        title={t('admin.fertilizers.confirmDeleteTitle')}
        message={t('admin.fertilizers.confirmDeleteBody', { name: itemToDelete?.name || '' })}
        cancelLabel={t('admin.fertilizers.cancel')}
        confirmLabel={t('admin.fertilizers.confirmDelete')}
        loadingLabel={t('admin.fertilizers.deleting')}
        loading={deleting}
        onCancel={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
