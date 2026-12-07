import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, Trash2 } from 'lucide-react';
import AnswerForm from './AnswerForm';
import { Badge, Button, Card } from './ui';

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

export default function AdminQueryItem({ query, onAnswered, onRequestDelete }) {
  const { t, i18n } = useTranslation();
  const locale = getLocale(i18n.language);
  const [editing, setEditing] = useState(false);

  const hasAnswer = Boolean(query.answers && query.answers.trim());
  const farmerName = query.user?.name || t('admin.questions.unknownFarmer');
  const farmerEmail = query.user?.email;

  const handleSaved = (updatedQuery) => {
    setEditing(false);
    onAnswered(updatedQuery);
  };

  return (
    <Card as="article" className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <p className="font-heading text-base font-semibold text-text">{farmerName}</p>
          {farmerEmail && <p className="text-xs text-muted">{farmerEmail}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasAnswer ? (
            <Badge tone="accent">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('admin.questions.filterAnswered')}</span>
            </Badge>
          ) : (
            <Badge tone="amber">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('admin.questions.filterUnanswered')}</span>
            </Badge>
          )}
          {query.askedAt && (
            <span className="text-xs text-muted">{formatDateTime(query.askedAt, locale)}</span>
          )}
        </div>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-[6px] border border-border bg-surface-2/40 p-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {t('askExpert.farmerNoteLabel')}
          </p>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-text">
            {query.questions}
          </p>
        </div>

        {hasAnswer ? (
          <div className="rounded-[6px] border border-accent/35 bg-accent-soft p-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              {t('askExpert.expertReply')}
            </p>
            <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-text">
              {query.answers}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-[6px] border border-accent-2/35 bg-accent-2-soft px-3 py-2.5 text-sm font-medium text-text">
            <Clock className="h-4 w-4 shrink-0 text-accent-2" aria-hidden="true" />
            <span>{t('askExpert.waitingReply')}</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setEditing((prev) => !prev)}>
          {hasAnswer ? t('admin.questions.editAnswerBtn') : t('admin.questions.answerBtn')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRequestDelete(query)}
          className="text-danger hover:bg-danger-soft"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>{t('admin.questions.deleteBtn')}</span>
        </Button>
      </div>

      {editing && (
        <AnswerForm
          queryId={query.id}
          initialAnswer={query.answers || ''}
          onSaved={handleSaved}
          onCancel={() => setEditing(false)}
        />
      )}
    </Card>
  );
}
