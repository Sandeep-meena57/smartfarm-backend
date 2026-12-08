import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'border border-accent bg-accent text-accent-fg hover:bg-accent-hover shadow-sm',
  secondary:
    'border border-border bg-surface text-text hover:bg-surface-2 shadow-sm',
  ghost:
    'border border-transparent bg-transparent text-text hover:bg-surface-2',
  danger:
    'border border-danger bg-danger text-danger-fg hover:opacity-90 shadow-sm',
};

const SIZE_CLASSES = {
  sm: 'min-h-[38px] px-3 py-1.5 text-sm',
  md: 'min-h-[44px] px-4 py-2 text-sm sm:text-base',
  lg: 'min-h-[48px] px-5 py-2.5 text-base',
};

export default function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  const vClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`theme-transition inline-flex items-center justify-center gap-2 rounded-[6px] font-semibold tracking-tight disabled:cursor-not-allowed disabled:opacity-55 ${vClass} ${sClass} ${className}`.trim()}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
