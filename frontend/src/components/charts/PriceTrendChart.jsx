import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

function readThemeChartColors() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      accent: '#2F6B3F',
      danger: '#B33A2B',
      border: '#E2DCCB',
      surface: '#FBF9F4',
      text: '#1C2A1F',
      muted: '#5E6B60',
    };
  }
  const styles = window.getComputedStyle(document.documentElement);
  const getVar = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;
  return {
    accent: getVar('--accent', '#2F6B3F'),
    danger: getVar('--danger', '#B33A2B'),
    border: getVar('--border', '#E2DCCB'),
    surface: getVar('--surface', '#FBF9F4'),
    text: getVar('--text', '#1C2A1F'),
    muted: getVar('--muted', '#5E6B60'),
  };
}

function formatMoney(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

function getLocale(lang) {
  if (lang?.startsWith('hi')) return 'hi-IN';
  if (lang?.startsWith('mr')) return 'mr-IN';
  if (lang?.startsWith('pa')) return 'pa-IN';
  return 'en-IN';
}

function formatShortDate(dateStr, locale) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
  }).format(dt);
}

function CustomPriceTooltip({ active, payload, colors, t, locale }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        color: colors.text,
      }}
      className="rounded-[6px] border px-3 py-2 text-xs shadow-md"
    >
      <p style={{ color: colors.muted }} className="font-medium">
        {formatShortDate(point.date, locale) || t('prices.latestTitle')}
      </p>
      <p className="mt-1 font-semibold tabular-nums">
        {t('prices.perKg', { price: formatMoney(point.pricePerKg) })}
      </p>
      <p style={{ color: colors.muted }} className="tabular-nums">
        {t('prices.perQuintal', { price: formatMoney(point.pricePerQuintal) })}
      </p>
    </div>
  );
}

export default function PriceTrendChart({
  points = [],
  compact = false,
  height = 148,
}) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const gradientId = useId().replace(/:/g, '');
  const [colors, setColors] = useState(() => readThemeChartColors());
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 639px)').matches
      : false
  );

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setColors(readThemeChartColors());
    });
    return () => window.cancelAnimationFrame(id);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!Array.isArray(points) || points.length === 0) {
    return null;
  }

  const locale = getLocale(i18n.language);

  const data = points.map((pt, idx) => {
    const kg = typeof pt === 'object' && pt !== null ? Number(pt.pricePerKg) : Number(pt);
    const quintal =
      typeof pt === 'object' && pt !== null && pt.pricePerQuintal !== undefined
        ? Number(pt.pricePerQuintal)
        : kg * 100;
    return {
      idx,
      date: typeof pt === 'object' && pt !== null ? pt.date || '' : '',
      label:
        typeof pt === 'object' && pt !== null && pt.date
          ? formatShortDate(pt.date, locale)
          : `#${idx + 1}`,
      pricePerKg: kg,
      pricePerQuintal: quintal,
    };
  });

  const first = data[0]?.pricePerKg ?? 0;
  const last = data[data.length - 1]?.pricePerKg ?? 0;
  const strokeColor = last < first ? colors.danger : colors.accent;

  return (
    <div style={{ width: '100%', height }} className="min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={
            compact
              ? { top: 6, right: 6, left: 6, bottom: 2 }
              : { top: 10, right: 10, left: isMobile ? -16 : -10, bottom: 0 }
          }
        >
          <defs>
            <linearGradient id={`grad-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity={0.2} />
              <stop offset="100%" stopColor={strokeColor} stopOpacity={0.01} />
            </linearGradient>
          </defs>

          {!compact && (
            <CartesianGrid
              vertical={false}
              stroke={colors.border}
              strokeDasharray="3 3"
              strokeOpacity={0.7}
            />
          )}

          {!compact && (
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: colors.muted, fontSize: isMobile ? 10 : 11 }}
              tickCount={isMobile ? 3 : 6}
              minTickGap={isMobile ? 34 : 20}
            />
          )}

          {!compact && (
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: colors.muted, fontSize: isMobile ? 10 : 11 }}
              tickCount={isMobile ? 3 : 5}
              domain={['auto', 'auto']}
              width={isMobile ? 38 : 48}
            />
          )}

          <Tooltip
            content={<CustomPriceTooltip colors={colors} t={t} locale={locale} />}
            cursor={{ stroke: colors.border, strokeWidth: 1 }}
            trigger="hover"
          />

          <Area
            type="monotone"
            dataKey="pricePerKg"
            stroke={strokeColor}
            strokeWidth={1.85}
            fill={`url(#grad-${gradientId})`}
            dot={data.length <= 12 ? { r: isMobile ? 3.5 : 3, fill: strokeColor, strokeWidth: 0 } : false}
            activeDot={{ r: 5, fill: strokeColor, stroke: colors.surface, strokeWidth: 1.5 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
