import { motion, useReducedMotion } from 'framer-motion';

export default function Tabs({ items = [], activeId, onChange, layoutId = 'tabs-underline', className = '' }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="tablist"
      className={`flex flex-wrap items-center gap-1 border-b border-border ${className}`.trim()}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`relative inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 text-sm font-medium transition-colors ${
              isActive ? 'text-accent' : 'text-muted hover:text-text'
            }`}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{item.label}</span>
            {isActive && (
              <motion.span
                layoutId={prefersReducedMotion ? undefined : layoutId}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
