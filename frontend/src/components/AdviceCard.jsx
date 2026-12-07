import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Bug,
  CloudRain,
  Droplets,
  Info,
  Snowflake,
  Sun,
  Wheat,
} from 'lucide-react';

const SEVERITY_MAP = {
  INFO: {
    border: 'border-border border-l-2 border-l-info',
    bg: 'bg-info-soft',
    iconColor: 'text-info',
  },
  WARNING: {
    border: 'border-border border-l-2 border-l-accent-2',
    bg: 'bg-accent-2-soft',
    iconColor: 'text-accent-2',
  },
  CRITICAL: {
    border: 'border-danger/35 border-l-2 border-l-danger',
    bg: 'bg-danger-soft',
    iconColor: 'text-danger',
  },
};

function resolveAdviceIcon(type) {
  switch (type) {
    case 'IRRIGATION':
      return Droplets;
    case 'HEAT':
      return Sun;
    case 'COLD':
      return Snowflake;
    case 'RAIN':
      return CloudRain;
    case 'HARVEST':
      return Wheat;
    case 'DISEASE_RISK':
      return Bug;
    default:
      return Info;
  }
}

export default function AdviceCard({ card }) {
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const isHindi = i18n.language?.startsWith('hi');
  const text = (isHindi ? card.messageHi || card.message : card.message) || '';
  const isLong = text.length > 100;
  const style = SEVERITY_MAP[card.severity] || SEVERITY_MAP.INFO;
  const Icon = card.severity === 'CRITICAL' ? AlertTriangle : resolveAdviceIcon(card.type);

  return (
    <div className={`theme-transition rounded-[6px] border ${style.border} ${style.bg}`}>
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex min-h-[44px] w-full items-start gap-3 p-3.5 text-left"
      >
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} aria-hidden="true" />

        <div className="min-w-0 flex-1">
          {card.title && (
            <h4 className="font-heading text-sm font-semibold text-text">{card.title}</h4>
          )}
          <p
            className={`mt-0.5 text-sm leading-relaxed text-text ${
              !expanded && isLong ? 'line-clamp-2' : ''
            }`}
          >
            {text}
          </p>
          {isLong && (
            <span className="mt-1 inline-block text-xs font-semibold text-accent underline">
              {expanded ? t('today.showLess') : t('today.readMore')}
            </span>
          )}
        </div>
      </button>
    </div>
  );
}
