import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock } from 'lucide-react';
import { Badge, Card } from './ui';

function getLocale(lang) {
  if (lang?.startsWith('hi')) return 'hi-IN';
  if (lang?.startsWith('mr')) return 'mr-IN';
  if (lang?.startsWith('pa')) return 'pa-IN';
  return 'en-IN';
}

function formatDateTime(value, locale) {
  if (!value) return '';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(dt);
}

export default function QueryCard({ query }) {
  const { t, i18n } = useTranslation();
  const locale = getLocale(i18n.language);
  const hasAnswer = Boolean(query.answers && query.answers.trim());

  return (
    <Card as="article" className="p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[6px] border border-border bg-surface-2/40 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              {t('askExpert.farmerNoteLabel')}
            </span>
            {query.askedAt && (
              <span className="text-xs text-muted">{formatDateTime(query.askedAt, locale)}</span>
            )}
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-text">
            {query.questions}
          </p>
        </div>

        {hasAnswer ? (
          <div className="rounded-[6px] border border-accent/35 bg-accent-soft p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <Badge tone="accent">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('askExpert.expertReply')}</span>
              </Badge>
            </div>
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-text">
              {query.answers}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-[6px] border border-accent-2/35 bg-accent-2-soft px-4 py-3 text-sm font-medium text-text">
            <Clock className="h-4 w-4 shrink-0 text-accent-2" aria-hidden="true" />
            <span>{t('askExpert.waitingReply')}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
