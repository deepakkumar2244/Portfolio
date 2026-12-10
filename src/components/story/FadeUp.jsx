import { motion, useReducedMotion } from 'framer-motion';

export default function FadeUp({
  children, delay = 0, duration = 0.7, y = 24,
  className, style, as = 'div', once = true,
}) {
  const Tag = motion[as];
  const reducedMotion = useReducedMotion();

  return (
    <Tag
      className={className}
      style={style}
      initial={reducedMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.2 }}
      transition={reducedMotion ? { duration: 0 } : { duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
