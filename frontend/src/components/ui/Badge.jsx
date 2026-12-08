const TONE_CLASSES = {
  neutral: 'border-border bg-surface-2 text-text',
  accent: 'border-accent/30 bg-accent-soft text-accent',
  amber: 'border-accent-2/35 bg-accent-2-soft text-text',
  danger: 'border-danger/30 bg-danger-soft text-danger',
  info: 'border-info/30 bg-info-soft text-info',
};

export default function Badge({ tone = 'neutral', className = '', children }) {
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 text-xs font-medium ${toneClass} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
