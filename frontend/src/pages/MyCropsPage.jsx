import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Plus, Sprout } from 'lucide-react';
import { deleteUserCrop, fetchMyCrops } from '../api/crops';
import { parseApiError } from '../api/client';
import UserCropCard from '../components/UserCropCard';
import AddCropSheet from '../components/AddCropSheet';
import ConfirmDialog from '../components/ConfirmDialog';
import { Button, Card, EmptyState, ErrorState, SkeletonCard, useToast } from '../components/ui';
import { FadeUpItem, StaggerGroup } from '../components/MotionPrimitives';

export default function MyCropsPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(null);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [addedBanner, setAddedBanner] = useState(false);

  const [cropToDelete, setCropToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const loadCrops = useCallback(async () => {
    setLoading(true);
    setErrorState(null);
    try {
      const list = await fetchMyCrops();
      setCrops(list);
    } catch (error) {
      setErrorState(parseApiError(error, t));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadCrops();
  }, [loadCrops]);

  const handleAdded = () => {
    setSheetOpen(false);
    setAddedBanner(true);
    showToast({ message: t('myCrops.addedSuccess'), tone: 'success' });
    loadCrops();
  };

  const handleConfirmDelete = async () => {
    if (!cropToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteUserCrop(cropToDelete.id);
      setCropToDelete(null);
      await loadCrops();
    } catch (error) {
      setDeleteError(parseApiError(error, t));
      setCropToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="editorial-hero font-heading font-semibold text-text">
            {t('myCrops.title')}
          </h1>
          <p className="mt-1 text-base text-muted">{t('myCrops.subtitle')}</p>
        </div>

        <Button onClick={() => setSheetOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('myCrops.addCrop')}</span>
        </Button>
      </header>

      {addedBanner && (
        <Card
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 border-accent/40 bg-accent-soft px-4 py-3 text-sm"
        >
          <span className="inline-flex items-center gap-2 font-semibold text-accent">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('myCrops.addedSuccess')}</span>
          </span>
          <Link
            to="/today"
            className="inline-flex items-center gap-1.5 font-semibold text-accent underline"
          >
            <span>{t('myCrops.seeTodaysAdvice')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Card>
      )}

      {deleteError?.message && (
        <ErrorState
          message={deleteError.message}
          isNetworkError={deleteError.isNetworkError}
        />
      )}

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
          onRetry={loadCrops}
        />
      )}

      {!loading && !errorState && crops.length === 0 && (
        <EmptyState
          icon={Sprout}
          title={t('myCrops.emptyTitle')}
          description={t('myCrops.emptyBody')}
          actionLabel={t('myCrops.addFirstCrop')}
          onAction={() => setSheetOpen(true)}
        />
      )}

      {!loading && !errorState && crops.length > 0 && (
        <StaggerGroup className="grid gap-4 md:grid-cols-2">
          {crops.map((item) => (
            <FadeUpItem key={item.id}>
              <UserCropCard
                userCrop={item}
                onRequestDelete={(uc) => setCropToDelete(uc)}
              />
            </FadeUpItem>
          ))}
        </StaggerGroup>
      )}

      <AddCropSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onAdded={handleAdded}
      />

      <ConfirmDialog
        open={Boolean(cropToDelete)}
        title={t('myCrops.confirmDeleteTitle')}
        message={t('myCrops.confirmDeleteBody', {
          name: cropToDelete?.crop?.name || '',
        })}
        cancelLabel={t('myCrops.cancel')}
        confirmLabel={t('myCrops.confirmDelete')}
        loadingLabel={t('myCrops.deleting')}
        loading={deleting}
        onCancel={() => setCropToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
