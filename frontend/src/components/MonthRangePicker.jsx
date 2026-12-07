import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Select } from './ui';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function normalizeMonth(token) {
  if (!token) return '';
  const trimmed = token.trim().slice(0, 3).toLowerCase();
  return MONTHS.find((m) => m.toLowerCase() === trimmed) || '';
}

export function splitSeasonRange(value) {
  if (!value || !value.trim()) {
    return { from: '', to: '' };
  }
  const parts = value.split('-');
  if (parts.length === 2) {
    return {
      from: normalizeMonth(parts[0]),
      to: normalizeMonth(parts[1]),
    };
  }
  const single = normalizeMonth(parts[0]);
  return { from: single, to: single };
}

export default function MonthRangePicker({ idPrefix, label, value, onChange, onValidityChange }) {
  const { t } = useTranslation();
  const [fromMonth, setFromMonth] = useState(() => splitSeasonRange(value).from);
  const [toMonth, setToMonth] = useState(() => splitSeasonRange(value).to);

  useEffect(() => {
    const parsed = splitSeasonRange(value);
    setFromMonth(parsed.from);
    setToMonth(parsed.to);
  }, [value]);

  const updateMonths = (nextFrom, nextTo) => {
    setFromMonth(nextFrom);
    setToMonth(nextTo);

    const incomplete = Boolean(nextFrom) !== Boolean(nextTo);
    if (onValidityChange) {
      onValidityChange(!incomplete);
    }

    if (nextFrom && nextTo) {
      onChange(`${nextFrom}-${nextTo}`);
    } else if (!nextFrom && !nextTo) {
      onChange('');
    }
  };

  const incomplete = Boolean(fromMonth) !== Boolean(toMonth);

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-text">{label}</span>
      <div className="grid grid-cols-2 gap-2">
        <Select
          id={`${idPrefix}-from`}
          aria-label={`${label} ${t('admin.crops.monthFrom')}`}
          value={fromMonth}
          onChange={(e) => updateMonths(e.target.value, toMonth)}
        >
          <option value="">{t('admin.crops.monthFrom')}</option>
          {MONTHS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>

        <Select
          id={`${idPrefix}-to`}
          aria-label={`${label} ${t('admin.crops.monthTo')}`}
          value={toMonth}
          onChange={(e) => updateMonths(fromMonth, e.target.value)}
        >
          <option value="">{t('admin.crops.monthTo')}</option>
          {MONTHS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>
      </div>
      {incomplete && (
        <p className="mt-1 text-xs font-medium text-danger">
          {t('admin.crops.seasonIncomplete')}
        </p>
      )}
    </div>
  );
}
