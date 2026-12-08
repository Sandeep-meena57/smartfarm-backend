import { AlertCircle, RotateCcw, Sprout, WifiOff } from 'lucide-react';
import Card from './Card';
import Button from './Button';

export function EmptyState({
  icon: Icon = Sprout,
  title,
  description,
  actionLabel,
  onAction,
  actionNode,
  className = '',
}) {
  return (
    <Card className={`p-8 text-center ${className}`.trim()}>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] border border-border bg-surface-2 text-accent">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      {title && (
        <h2 className="mt-4 font-heading text-xl font-semibold text-text">{title}</h2>
      )}
      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
          {description}
        </p>
      )}
      {(actionLabel && onAction) && (
        <div className="mt-5">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
      {actionNode && <div className="mt-5">{actionNode}</div>}
    </Card>
  );
}

export function ErrorState({
  message,
  isNetworkError = false,
  retryLabel,
  onRetry,
  className = '',
}) {
  const Icon = isNetworkError ? WifiOff : AlertCircle;
  return (
    <Card
      role="alert"
      className={`p-6 text-center ${
        isNetworkError ? 'border-accent-2/50' : 'border-danger/45'
      } ${className}`.trim()}
    >
      <div
        className={`mx-auto flex h-11 w-11 items-center justify-center rounded-[10px] border ${
          isNetworkError
            ? 'border-accent-2/35 bg-accent-2-soft text-accent-2'
            : 'border-danger/30 bg-danger-soft text-danger'
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-base font-medium text-text">{message}</p>
      {onRetry && retryLabel && (
        <div className="mt-4">
          <Button variant="secondary" onClick={onRetry}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{retryLabel}</span>
          </Button>
        </div>
      )}
    </Card>
  );
}
