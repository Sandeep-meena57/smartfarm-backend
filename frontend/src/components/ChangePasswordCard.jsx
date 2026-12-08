import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { changePasswordRequest } from '../api/auth';
import { parseApiError } from '../api/client';
import { Button, Card, ErrorState, Input, useToast } from './ui';

const INITIAL_VALUES = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

const INITIAL_VISIBILITY = {
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
};

export default function ChangePasswordCard() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [visibility, setVisibility] = useState(INITIAL_VISIBILITY);
  const [clientErrors, setClientErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorState, setErrorState] = useState(null);

  const validate = () => {
    const errors = {};
    if (!values.currentPassword) {
      errors.currentPassword = t('profile.currentPasswordRequired');
    }
    if (!values.newPassword) {
      errors.newPassword = t('profile.newPasswordRequired');
    } else if (values.newPassword.length < 10) {
      errors.newPassword = t('profile.newPasswordMinLength');
    } else if (values.newPassword.length > 72) {
      errors.newPassword = t('profile.newPasswordMaxLength');
    } else if (values.currentPassword && values.newPassword === values.currentPassword) {
      errors.newPassword = t('profile.newPasswordSame');
    }
    if (!values.confirmPassword) {
      errors.confirmPassword = t('profile.confirmPasswordRequired');
    } else if (values.newPassword && values.confirmPassword !== values.newPassword) {
      errors.confirmPassword = t('profile.confirmPasswordMismatch');
    }
    return errors;
  };

  const submitPasswordChange = async () => {
    setSubmitting(true);
    setSuccess(false);
    setErrorState(null);

    try {
      await changePasswordRequest({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setValues(INITIAL_VALUES);
      setVisibility(INITIAL_VISIBILITY);
      setClientErrors({});
      setSuccess(true);
      showToast({ message: t('profile.passwordChangeSuccess'), tone: 'success' });
    } catch (error) {
      setErrorState(parseApiError(error, t));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess(false);
    const errors = validate();
    setClientErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    submitPasswordChange();
  };

  const fields = [
    {
      key: 'currentPassword',
      id: 'profile-current-password',
      label: t('profile.currentPasswordLabel'),
      placeholder: t('profile.currentPasswordPlaceholder'),
      autoComplete: 'current-password',
    },
    {
      key: 'newPassword',
      id: 'profile-new-password',
      label: t('profile.newPasswordLabel'),
      placeholder: t('profile.newPasswordPlaceholder'),
      autoComplete: 'new-password',
      hint: t('profile.newPasswordHint'),
    },
    {
      key: 'confirmPassword',
      id: 'profile-confirm-password',
      label: t('profile.confirmPasswordLabel'),
      placeholder: t('profile.confirmPasswordPlaceholder'),
      autoComplete: 'new-password',
    },
  ];

  return (
    <Card as="section" aria-labelledby="change-password-heading" className="p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-border pb-3">
        <div
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-border bg-surface-2 text-accent"
          aria-hidden="true"
        >
          <Lock className="h-4 w-4" />
        </div>
        <div>
          <h2 id="change-password-heading" className="font-heading text-xl font-semibold text-text">
            {t('profile.changePasswordTitle')}
          </h2>
          <p className="mt-0.5 text-sm text-muted">{t('profile.changePasswordSubtitle')}</p>
        </div>
      </div>

      {success && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-[6px] border border-accent/35 bg-accent-soft px-4 py-3 text-sm font-medium text-accent"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('profile.passwordChangeSuccess')}</span>
        </div>
      )}

      {errorState?.message && (
        <div className="mb-5">
          <ErrorState
            message={errorState.message}
            isNetworkError={errorState.isNetworkError}
            retryLabel={errorState.isNetworkError ? t('errors.retry') : undefined}
            onRetry={errorState.isNetworkError ? submitPasswordChange : undefined}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {fields.map(({ key, id, label, placeholder, autoComplete, hint }) => {
          const isVisible = visibility[key];
          const fieldError = clientErrors[key] || errorState?.fieldErrors?.[key];
          const toggleLabel = `${isVisible ? t('auth.hidePassword') : t('auth.showPassword')}: ${label}`;

          return (
            <Input
              key={key}
              id={id}
              type={isVisible ? 'text' : 'password'}
              autoComplete={autoComplete}
              label={label}
              value={values[key]}
              onChange={(e) => {
                const nextValue = e.target.value;
                setValues((prev) => ({ ...prev, [key]: nextValue }));
                if (clientErrors[key]) {
                  setClientErrors((prev) => ({ ...prev, [key]: undefined }));
                }
                if (errorState) {
                  setErrorState(null);
                }
              }}
              placeholder={placeholder}
              hint={hint}
              error={fieldError}
              rightSlot={
                <button
                  type="button"
                  onClick={() =>
                    setVisibility((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  aria-label={toggleLabel}
                  aria-pressed={isVisible}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] text-muted hover:text-text"
                >
                  {isVisible ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              }
            />
          );
        })}

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          {submitting ? t('profile.changingPassword') : t('profile.changePasswordBtn')}
        </Button>
      </form>
    </Card>
  );
}
