import { motion, useReducedMotion } from 'framer-motion';

export function Card({
  as: Tag = 'div',
  interactive = false,
  className = '',
  children,
  ...rest
}) {
  const prefersReducedMotion = useReducedMotion();
  const baseClasses =
    '@container theme-transition rounded-[10px] border border-border bg-surface text-text shadow-sm';

  if (interactive && !prefersReducedMotion) {
    const MotionTag = motion[Tag] || motion.div;
    return (
      <MotionTag
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`${baseClasses} ${className}`.trim()}
        {...rest}
      >
        {children}
      </MotionTag>
    );
  }

  return (
    <Tag className={`${baseClasses} ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}

export function CardHeader({ className = '', children }) {
  return <div className={`border-b border-border px-5 py-4 ${className}`.trim()}>{children}</div>;
}

export function CardTitle({ as: Tag = 'h3', className = '', children }) {
  return (
    <Tag className={`font-heading text-lg font-semibold leading-snug text-text ${className}`.trim()}>
      {children}
    </Tag>
  );
}

export function CardDescription({ className = '', children }) {
  return <p className={`mt-1 text-sm text-muted ${className}`.trim()}>{children}</p>;
}

export function CardContent({ className = '', children }) {
  return <div className={`p-5 ${className}`.trim()}>{children}</div>;
}

export default Card;
