import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, LogOut, MapPin } from 'lucide-react';
import { fetchDistricts, updateProfileRequest } from '../api/auth';
import { parseApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { setAppLanguage } from '../i18n';
import { Badge, Button, Card, ErrorState, Input, Select, useToast } from '../components/ui';
import ChangePasswordCard from '../components/ChangePasswordCard';

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'F';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user, updateUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [soilType, setSoilType] = useState(user?.soilType || '');
  const [preferredLanguage, setPreferredLanguage] = useState(
    user?.preferredLanguage === 'hi' || i18n.language?.startsWith('hi') ? 'hi' : 'en'
  );

  const [districts, setDistricts] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [districtsError, setDistrictsError] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setDistrict(user.district || '');
      setSoilType(user.soilType || '');
      if (user.preferredLanguage === 'en' || user.preferredLanguage === 'hi') {
        setPreferredLanguage(user.preferredLanguage);
      }
    }
  }, [user]);

  const loadDistricts = useCallback(async () => {
    setDistrictsLoading(true);
    setDistrictsError(null);
    try {
      const list = await fetchDistricts();
      setDistricts(Array.isArray(list) ? list : []);
    } catch (error) {
      setDistrictsError(parseApiError(error, t));
    } finally {
      setDistrictsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadDistricts();
  }, [loadDistricts]);

  const performSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    setErrorState(null);

    try {
      const payload = {
        name: name.trim(),
        preferredLanguage: preferredLanguage === 'hi' ? 'hi' : 'en',
      };
      if (district) {
        payload.district = district;
      }
      if (soilType.trim()) {
        payload.soilType = soilType.trim();
      }

      const updated = await updateProfileRequest(payload);
      updateUser(updated);

      if (updated?.preferredLanguage === 'en' || updated?.preferredLanguage === 'hi') {
        await setAppLanguage(updated.preferredLanguage);
      }
      setSaveSuccess(true);
      showToast({ message: t('profile.saveSuccess'), tone: 'success' });
    } catch (error) {
      setErrorState(parseApiError(error, t));
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performSave();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card as="section" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-2 font-heading text-xl font-semibold text-accent"
              aria-hidden="true"
            >
              {getInitials(user?.name)}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t('profile.idCardLabel')}
              </p>
              <h1 className="font-heading text-2xl font-semibold text-text">
                {user?.name || t('profile.title')}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                <span className="inline-flex items-center gap-1 text-accent">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {user?.district || t('today.districtNotSet')}
                </span>
                {user?.email && <span className="break-all">· {user.email}</span>}
              </div>
            </div>
          </div>

          {user?.role && <Badge tone="amber">{user.role}</Badge>}
        </div>
      </Card>

      <Card as="section" className="p-5 sm:p-6">
        <div className="mb-5 border-b border-border pb-3">
          <h2 className="font-heading text-xl font-semibold text-text">{t('profile.title')}</h2>
          <p className="mt-0.5 text-sm text-muted">{t('profile.subtitle')}</p>
        </div>

        {saveSuccess && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-[6px] border border-accent/35 bg-accent-soft px-4 py-3 text-sm font-medium text-accent"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('profile.saveSuccess')}</span>
          </div>
        )}

        {errorState?.message && (
          <div className="mb-5">
            <ErrorState
              message={errorState.message}
              isNetworkError={errorState.isNetworkError}
              retryLabel={errorState.isNetworkError ? t('errors.retry') : undefined}
              onRetry={errorState.isNetworkError ? performSave : undefined}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            id="profile-name"
            label={t('profile.nameLabel')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errorState?.fieldErrors?.name}
          />

          <div>
            <Select
              id="profile-district"
              label={t('profile.districtLabel')}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              disabled={districtsLoading}
              error={errorState?.fieldErrors?.district}
            >
              <option value="">
                {districtsLoading ? t('auth.districtsLoading') : t('profile.districtPlaceholder')}
              </option>
              {districts.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </Select>
            {districtsError && (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-[6px] border border-accent-2/40 bg-accent-2-soft px-3 py-2 text-xs text-text">
                <span>
                  {districtsError.isNetworkError
                    ? districtsError.message
                    : t('auth.districtsFailed')}
                </span>
                <button
                  type="button"
                  onClick={loadDistricts}
                  className="font-semibold text-accent underline"
                >
                  {t('errors.retry')}
                </button>
              </div>
            )}
          </div>

          <Input
            id="profile-soil"
            label={t('profile.soilTypeLabel')}
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            placeholder={t('profile.soilTypePlaceholder')}
            error={errorState?.fieldErrors?.soilType}
          />

          <div>
            <span className="mb-1.5 block text-sm font-medium text-text">
              {t('profile.preferredLanguageLabel')}
            </span>
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant={preferredLanguage === 'en' ? 'primary' : 'secondary'}
                onClick={() => setPreferredLanguage('en')}
              >
                {t('language.english')}
              </Button>
              <Button
                type="button"
                variant={preferredLanguage === 'hi' ? 'primary' : 'secondary'}
                onClick={() => setPreferredLanguage('hi')}
              >
                {t('language.hindi')}
              </Button>
            </div>
            {errorState?.fieldErrors?.preferredLanguage && (
              <p className="mt-1 text-xs font-medium text-danger">
                {errorState.fieldErrors.preferredLanguage}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" loading={saving}>
            {saving ? t('profile.saving') : t('profile.saveChanges')}
          </Button>
        </form>
      </Card>

      <ChangePasswordCard />

      <Card as="section" className="p-4">
        <Button
          variant="ghost"
          className="w-full text-danger hover:bg-danger-soft"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{t('profile.logout')}</span>
        </Button>
      </Card>
    </div>
  );
}
