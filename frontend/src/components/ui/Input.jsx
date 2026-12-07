import { forwardRef } from 'react';

const baseFieldClass =
  'theme-transition w-full rounded-[6px] border border-border bg-surface px-3.5 py-2.5 text-base text-text placeholder:text-muted/75 focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-70';

export const Input = forwardRef(function Input(
  { id, label, error, hint, rightSlot, className = '', wrapperClassName = '', ...rest },
  ref
) {
  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          className={`min-h-[44px] ${baseFieldClass} ${rightSlot ? 'pr-11' : ''} ${
            error ? 'border-danger' : ''
          } ${className}`.trim()}
          {...rest}
        />
        {rightSlot && (
          <div className="absolute right-1 top-1/2 -translate-y-1/2">{rightSlot}</div>
        )}
      </div>
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { id, label, error, hint, rows = 3, className = '', wrapperClassName = '', ...rest },
  ref
) {
  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`${baseFieldClass} ${error ? 'border-danger' : ''} ${className}`.trim()}
        {...rest}
      />
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
});

export default Input;
