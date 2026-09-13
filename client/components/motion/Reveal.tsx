'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { motionTokens } from './tokens';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Extra delay before this reveal starts, in seconds. */
  delay?: number;
}

/**
 * Fades a block in with a slight upward drift the first time it scrolls
 * into view. Renders statically (no animation) when the user prefers
 * reduced motion, so it never blocks content or layout.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: motionTokens.y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: motionTokens.duration, ease: motionTokens.ease, delay }}
    >
      {children}
    </motion.div>
  );
}
