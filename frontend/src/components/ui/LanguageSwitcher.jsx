import { useTranslation } from 'react-i18next';
import { ChevronDown, Languages } from 'lucide-react';
import { setAppLanguage, SUPPORTED_LANGUAGES } from '../../i18n';

export default function LanguageSwitcher({ fullWidth = false, className = '' }) {
  const { t, i18n } = useTranslation();
  const current = SUPPORTED_LANGUAGES.find((l) => i18n.language?.startsWith(l.code))?.code || 'en';

  return (
    <div
      className={`relative inline-flex items-center ${fullWidth ? 'w-full' : ''} ${className}`.trim()}
    >
      <Languages
        className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted"
        aria-hidden="true"
      />
      <select
        aria-label={t('language.switchLabel')}
        value={current}
        onChange={(e) => setAppLanguage(e.target.value)}
        className={`theme-transition min-h-[44px] appearance-none rounded-[6px] border border-border bg-surface py-2 pl-8 pr-7 text-base font-medium text-text hover:bg-surface-2 focus:border-accent focus:outline-none sm:text-sm ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeLabel}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted"
        aria-hidden="true"
      />
    </div>
  );
}
