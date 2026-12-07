import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CloudSun, Eye, EyeOff, Sprout, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { parseApiError } from '../api/client';
import { Button, Card, ErrorState, Input } from '../components/ui';
import { FadeUpItem, StaggerGroup } from '../components/MotionPrimitives';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { t } = useTranslation();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const emailInputRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'ADMIN' ? '/admin' : '/today', { replace: true });
    }
  }, [user, navigate]);

  const validateClient = () => {
    const errs = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errs.email = t('auth.emailRequired');
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errs.email = t('auth.emailInvalid');
    }
    if (!password) {
      errs.password = t('auth.passwordRequired');
    }
    return errs;
  };

  const performLogin = async () => {
    const errs = validateClient();
    if (Object.keys(errs).length > 0) {
      setClientErrors(errs);
      return;
    }

    setSubmitting(true);
    setClientErrors({});
    setErrorState(null);
    try {
      const me = await login({ email: email.trim(), password });
      navigate(me?.role === 'ADMIN' ? '/admin' : '/today', { replace: true });
    } catch (error) {
      setErrorState(parseApiError(error, t));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin();
  };

  const handleFocusLogin = () => {
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    }
  };

  const emailError = clientErrors.email || errorState?.fieldErrors?.email;
  const passwordError = clientErrors.password || errorState?.fieldErrors?.password;

  return (
    <StaggerGroup className="grid items-start gap-8 lg:grid-cols-12">
      {/* Editorial Welcome Column */}
      <FadeUpItem className="space-y-6 lg:col-span-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            {t('appName')} · {t('today.diarySubtitle')}
          </p>
          <h1 className="editorial-hero mt-2 font-heading font-semibold text-text">
            {t('auth.welcomeHeadline')}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
            {t('auth.welcomeSubheadline')}
          </p>
        </div>

        <div className="grid gap-4 border-y border-border py-6 sm:grid-cols-3">
          <div className="space-y-1.5">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-surface text-accent">
              <CloudSun className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-sm font-semibold text-text">
              {t('auth.benefitWeatherTitle')}
            </h2>
            <p className="text-xs leading-relaxed text-muted">{t('auth.benefitWeatherBody')}</p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-surface text-accent">
              <Sprout className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-sm font-semibold text-text">
              {t('auth.benefitCropTitle')}
            </h2>
            <p className="text-xs leading-relaxed text-muted">{t('auth.benefitCropBody')}</p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-surface text-accent">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-sm font-semibold text-text">
              {t('auth.benefitMandiTitle')}
            </h2>
            <p className="text-xs leading-relaxed text-muted">{t('auth.benefitMandiBody')}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button onClick={handleFocusLogin}>{t('auth.signIn')}</Button>
          <Link
            to="/register"
            className="theme-transition inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-border bg-surface px-4 py-2 text-sm font-semibold text-text shadow-sm hover:bg-surface-2 sm:text-base"
          >
            {t('auth.createAccount')}
          </Link>
        </div>
      </FadeUpItem>

      {/* Sign In Card */}
      <FadeUpItem className="lg:col-span-5">
        <Card className="p-6 sm:p-7">
          <div className="mb-5 border-b border-border pb-4">
            <h2 className="font-heading text-2xl font-semibold text-text">
              {t('auth.loginTitle')}
            </h2>
            <p className="mt-1 text-sm text-muted">{t('auth.loginSubtitle')}</p>
            <p className="mt-1 text-xs font-medium text-accent">{t('auth.loginMicrocopy')}</p>
          </div>

          {errorState?.message && (
            <div className="mb-5">
              <ErrorState
                message={errorState.message}
                isNetworkError={errorState.isNetworkError}
                retryLabel={errorState.isNetworkError ? t('errors.retry') : undefined}
                onRetry={errorState.isNetworkError ? performLogin : undefined}
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              ref={emailInputRef}
              id="login-email"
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
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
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

            <Button type="submit" size="lg" className="w-full" loading={submitting}>
              {submitting ? t('auth.signingIn') : t('auth.signIn')}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="font-semibold text-accent underline">
              {t('auth.registerLink')}
            </Link>
          </p>
        </Card>
      </FadeUpItem>
    </StaggerGroup>
  );
}
