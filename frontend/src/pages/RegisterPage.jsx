import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { fetchDistricts } from '../api/auth';
import { parseApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Button, Card, ErrorState, Input, Select } from '../components/ui';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [district, setDistrict] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState(
    i18n.language?.startsWith('hi') ? 'hi' : 'en'
  );

  const [districts, setDistricts] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [districtsError, setDistrictsError] = useState(null);

  const [clientErrors, setClientErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'ADMIN' ? '/admin' : '/today', { replace: true });
    }
  }, [user, navigate]);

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

  const validateClient = () => {
    const errs = {};
    if (!name.trim()) {
      errs.name = t('auth.nameRequired');
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errs.email = t('auth.emailRequired');
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errs.email = t('auth.emailInvalid');
    }
    if (!password) {
      errs.password = t('auth.passwordRequired');
    } else if (password.length < 6) {
      errs.password = t('auth.passwordMinLength');
    }
    return errs;
  };

  const performRegister = async () => {
    const errs = validateClient();
    if (Object.keys(errs).length > 0) {
      setClientErrors(errs);
      return;
    }

    setSubmitting(true);
    setClientErrors({});
    setErrorState(null);
    try {
      const me = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        district: district || undefined,
        preferredLanguage: preferredLanguage === 'hi' ? 'hi' : 'en',
      });
      navigate(me?.role === 'ADMIN' ? '/admin' : '/today', { replace: true });
    } catch (error) {
      setErrorState(parseApiError(error, t));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performRegister();
  };

  const nameError = clientErrors.name || errorState?.fieldErrors?.name;
  const emailError = clientErrors.email || errorState?.fieldErrors?.email;
  const passwordError = clientErrors.password || errorState?.fieldErrors?.password;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-text"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{t('auth.loginLink')}</span>
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="mb-5 border-b border-border pb-4">
          <h1 className="font-heading text-2xl font-semibold text-text">
            {t('auth.registerTitle')}
          </h1>
          <p className="mt-1 text-sm text-muted">{t('auth.registerSubtitle')}</p>
          <p className="mt-1 text-xs font-medium text-accent">{t('auth.registerMicrocopy')}</p>
        </div>

        {errorState?.message && (
          <div className="mb-5">
            <ErrorState
              message={errorState.message}
              isNetworkError={errorState.isNetworkError}
              retryLabel={errorState.isNetworkError ? t('errors.retry') : undefined}
              onRetry={errorState.isNetworkError ? performRegister : undefined}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            id="reg-name"
            type="text"
            autoComplete="name"
            label={t('auth.name')}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (clientErrors.name) {
                setClientErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            placeholder={t('auth.namePlaceholder')}
            error={nameError}
          />

          <Input
            id="reg-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            label={t('auth.email')}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (clientErrors.email) {
                setClientErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder={t('auth.emailPlaceholder')}
            error={emailError}
          />

          <Input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            label={t('auth.password')}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (clientErrors.password) {
                setClientErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            placeholder={t('auth.passwordPlaceholder')}
            error={passwordError}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-muted hover:text-text"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
          />

          <div>
            <Select
              id="reg-district"
              label={t('auth.district')}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              disabled={districtsLoading}
              error={errorState?.fieldErrors?.district}
            >
              <option value="">
                {districtsLoading ? t('auth.districtsLoading') : t('auth.districtPlaceholder')}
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
                  {districtsError.isNetworkError ? districtsError.message : t('auth.districtsFailed')}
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

          <div>
            <span className="mb-1.5 block text-sm font-medium text-text">
              {t('auth.preferredLanguage')}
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

          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            {submitting ? t('auth.creatingAccount') : t('auth.createAccount')}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="font-semibold text-accent underline">
            {t('auth.loginLink')}
          </Link>
        </p>
      </Card>
    </div>
  );
}
