import { useTranslation } from 'react-i18next';
import { Moon, Sprout, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const THEME_ITEMS = [
  { id: 'light', key: 'theme.light', Icon: Sun },
  { id: 'dark', key: 'theme.dark', Icon: Moon },
  { id: 'earth', key: 'theme.earth', Icon: Sprout },
];

export default function ThemeSwitcher({ showLabels = false, className = '' }) {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label={t('theme.label')}
      className={`inline-flex items-center rounded-[6px] border border-border bg-surface-2 p-0.5 ${className}`.trim()}
    >
      {THEME_ITEMS.map(({ id, key, Icon }) => {
        const isActive = theme === id;
        const label = t(key);
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-label={label}
            aria-pressed={isActive}
            title={label}
            className={`theme-transition inline-flex min-h-[38px] min-w-[38px] items-center justify-center gap-1.5 rounded-[6px] px-2 text-xs font-medium ${
              isActive
                ? 'bg-surface text-accent shadow-sm'
                : 'text-muted hover:text-text'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {showLabels && <span className="hidden sm:inline">{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
