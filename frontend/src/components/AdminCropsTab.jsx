import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Plus, Sprout, Trash2, X } from 'lucide-react';
import { deleteCrop, fetchAdminCrops } from '../api/crops';
import { parseApiError } from '../api/client';
import CropForm from './CropForm';
import ConfirmDialog from './ConfirmDialog';
import {
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  SkeletonCard,
  useToast,
} from './ui';

export default function AdminCropsTab() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [crops, setCrops] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [cropToDelete, setCropToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCrops = useCallback(
    async (pageNum, { append = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setErrorState(null);

      try {
        const data = await fetchAdminCrops(pageNum, 20);
        const content = Array.isArray(data?.content) ? data.content : [];
        setCrops((prev) => {
          if (!append) return content;
          const seen = new Set(prev.map((c) => c.id));
          return [...prev, ...content.filter((c) => !seen.has(c.id))];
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
    loadCrops(0);
  }, [loadCrops]);

  const filteredCrops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return crops;
    return crops.filter((c) => (c.name || '').toLowerCase().includes(q));
  }, [crops, searchQuery]);

  const handleSaved = (_saved, isEdit) => {
    const msg = isEdit ? t('admin.crops.updatedSuccess') : t('admin.crops.addedSuccess');
    setStatusMessage(msg);
    showToast({ message: msg, tone: 'success' });
    setActionError(null);
    if (isEdit) {
      setEditingCrop(null);
    } else {
      setShowAddForm(false);
    }
    loadCrops(0);
  };

  const handleConfirmDelete = async () => {
    if (!cropToDelete) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteCrop(cropToDelete.id);
      setCrops((prev) => prev.filter((c) => c.id !== cropToDelete.id));
      setCropToDelete(null);
      const msg = t('admin.crops.deletedSuccess');
      setStatusMessage(msg);
      showToast({ message: msg, tone: 'success' });
    } catch (error) {
      const parsed = parseApiError(error, t);
      const status = error.response?.status;
      if (!parsed.isNetworkError && (status === 409 || status === 500 || status === 400)) {
        setActionError({ ...parsed, message: t('admin.crops.deleteFkError') });
      } else {
        setActionError(parsed);
      }
      setCropToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: t('admin.crops.nameLabel'),
      render: (crop) => (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-text">{crop.name}</span>
          {crop.popular && <Badge tone="amber">{t('admin.crops.popularBadge')}</Badge>}
        </div>
      ),
    },
    {
      key: 'category',
      label: t('admin.crops.categoryLabel'),
      render: (crop) => <span className="text-muted">{crop.category || '-'}</span>,
    },
    {
      key: 'season',
      label: t('admin.crops.plantingSeasonLabel'),
      render: (crop) => (
        <span className="text-muted">
          {[crop.plantingSeason, crop.harvestSeason].filter(Boolean).join(' / ') || '-'}
        </span>
      ),
    },
    {
      key: 'duration',
      label: t('admin.crops.durationLabel'),
      numeric: true,
      render: (crop) => (
        <span className="font-medium text-text">
          {crop.growthDurationDays
            ? t('admin.crops.daysUnit', { count: crop.growthDurationDays })
            : '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: t('admin.crops.editBtn'),
      align: 'right',
      render: (crop) => (
        <div className="inline-flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setShowAddForm(false);
              setEditingCrop(crop);
            }}
          >
            {t('admin.crops.editBtn')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCropToDelete(crop)}
            className="text-danger hover:bg-danger-soft"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('admin.crops.deleteBtn')}</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Card as="header" className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-text">
              {t('admin.crops.title')}
            </h1>
            <p className="mt-0.5 text-sm text-muted">{t('admin.crops.subtitle')}</p>
          </div>
          <Button
            variant={showAddForm ? 'secondary' : 'primary'}
            onClick={() => {
              setEditingCrop(null);
              setShowAddForm((prev) => !prev);
            }}
          >
            {showAddForm ? (
              <>
                <X className="h-4 w-4" aria-hidden="true" />
                <span>{t('admin.crops.cancel')}</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t('admin.crops.openAddBtn')}</span>
              </>
            )}
          </Button>
        </div>

        <div className="mt-4">
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('admin.crops.searchPlaceholder')}
            aria-label={t('admin.crops.searchPlaceholder')}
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

      {actionError?.message && (
        <ErrorState
          message={actionError.message}
          isNetworkError={actionError.isNetworkError}
        />
      )}

      {showAddForm && (
        <CropForm onSaved={handleSaved} onCancel={() => setShowAddForm(false)} />
      )}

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
          onRetry={() => loadCrops(0)}
        />
      )}

      {!loading && !errorState && filteredCrops.length === 0 && (
        <EmptyState icon={Sprout} title={t('admin.crops.empty')} />
      )}

      {!loading && !errorState && filteredCrops.length > 0 && (
        <div className="space-y-4">
          <DataTable
            columns={columns}
            rows={filteredCrops}
            isRowExpanded={(crop) => editingCrop?.id === crop.id}
            renderExpandedRow={() => (
              <CropForm
                initialCrop={editingCrop}
                onSaved={handleSaved}
                onCancel={() => setEditingCrop(null)}
              />
            )}
            renderMobileCard={(crop) => (
              <Card className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-semibold text-text">{crop.name}</h3>
                      {crop.category && <Badge tone="accent">{crop.category}</Badge>}
                      {crop.popular && <Badge tone="amber">{t('admin.crops.popularBadge')}</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {[
                        crop.plantingSeason && `${t('admin.crops.plantingSeasonLabel')}: ${crop.plantingSeason}`,
                        crop.harvestSeason && `${t('admin.crops.harvestSeasonLabel')}: ${crop.harvestSeason}`,
                        crop.growthDurationDays && t('admin.crops.daysUnit', { count: crop.growthDurationDays }),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setShowAddForm(false);
                        setEditingCrop(crop);
                      }}
                    >
                      {t('admin.crops.editBtn')}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCropToDelete(crop)}
                      className="text-danger hover:bg-danger-soft"
                    >
                      {t('admin.crops.deleteBtn')}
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
              onClick={() => loadCrops(page + 1, { append: true })}
              loading={loadingMore}
            >
              {loadingMore ? t('prices.loadingMore') : t('prices.loadMore')}
            </Button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cropToDelete)}
        title={t('admin.crops.confirmDeleteTitle')}
        message={t('admin.crops.confirmDeleteBody', { name: cropToDelete?.name || '' })}
        cancelLabel={t('admin.crops.cancel')}
        confirmLabel={t('admin.crops.confirmDelete')}
        loadingLabel={t('admin.crops.deleting')}
        loading={deleting}
        onCancel={() => setCropToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
