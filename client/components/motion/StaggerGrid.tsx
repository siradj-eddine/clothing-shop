'use client';

import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { Children, type ReactNode } from 'react';
import { motionTokens } from './tokens';

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
}

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: motionTokens.stagger },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: motionTokens.y },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: motionTokens.duration, ease: motionTokens.ease },
  },
};

/**
 * Staggers the entrance of its direct children (e.g. a grid of product
 * cards) the first time the grid scrolls into view.
 *
 * Pass a `key` on the `<StaggerGrid>` element itself — not a prop this
 * component reads, but React's own remount mechanism — built from whatever
 * makes the list "new" (page/category/sort/search signature). Remounting
 * resets the reveal so filter or page changes restagger once.
 */
export function StaggerGrid({ children, className }: StaggerGridProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
    >
      {Children.map(children, (child) => (
        <motion.div variants={itemVariants}>{child}</motion.div>
      ))}
    </motion.div>
  );
}
