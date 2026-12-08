import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = forwardRef(function Select(
  { id, label, error, className = '', wrapperClassName = '', children, ...rest },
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
        <select
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          className={`theme-transition min-h-[44px] w-full appearance-none rounded-[6px] border border-border bg-surface py-2.5 pl-3.5 pr-10 text-base text-text focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-70 ${
            error ? 'border-danger' : ''
          } ${className}`.trim()}
          {...rest}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
});

export default Select;
