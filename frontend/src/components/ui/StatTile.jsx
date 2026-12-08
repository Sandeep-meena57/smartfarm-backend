import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import Card from './Card';

export default function StatTile({
  label,
  value,
  formatter = (n) => String(Math.round(n)),
  suffix = '',
  sublabel = '',
  trend = null, // 'up' | 'down' | 'flat' | null
  trendLabel = '',
  highlight = false,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const isNumeric = typeof value === 'number' && !Number.isNaN(value);
  const [displayValue, setDisplayValue] = useState(() =>
    isNumeric && !prefersReducedMotion ? 0 : value
  );

  useEffect(() => {
    if (!isNumeric) {
      setDisplayValue(value);
      return undefined;
    }
    if (prefersReducedMotion) {
      setDisplayValue(value);
      return undefined;
    }
    const controls = animate(0, value, {
      duration: 0.35,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplayValue(latest),
    });
    return () => controls.stop();
  }, [value, isNumeric, prefersReducedMotion]);

  const TrendIcon =
    trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : trend === 'flat' ? Minus : null;
  const trendColor =
    trend === 'up'
      ? 'text-accent'
      : trend === 'down'
      ? 'text-danger'
      : 'text-muted';

  return (
    <Card
      interactive
      className={`p-4 sm:p-5 ${highlight ? 'border-accent/40' : ''} ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-muted">{label}</span>
        {TrendIcon && (
          <span className={`inline-flex items-center gap-1 text-xs font-medium ${trendColor}`}>
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {trendLabel && <span>{trendLabel}</span>}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-heading tabular-nums text-2xl font-semibold leading-none text-text sm:text-3xl">
          {isNumeric ? formatter(displayValue) : value}
        </span>
        {suffix && <span className="text-sm font-medium text-muted">{suffix}</span>}
      </div>

      {sublabel && <p className="mt-1.5 text-xs text-muted">{sublabel}</p>}
    </Card>
  );
}
