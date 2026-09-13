'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Children, isValidElement, type ReactNode } from 'react';
import { motionTokens } from './tokens';

interface HeroMotionProps {
  children: ReactNode;
}

/** Delay step between each hero child, in seconds. */
const HERO_STEP = 0.09;

/**
 * One-shot load sequence for a hero: each direct child fades/drifts in with
 * an increasing delay (eyebrow -> title -> subtitle -> CTAs -> stats, etc).
 * Renders children as-is, with no animation, when reduced motion is on.
 */
export function HeroMotion({ children }: HeroMotionProps) {
  const prefersReducedMotion = useReducedMotion();
  const items = Children.toArray(children);

  if (prefersReducedMotion) {
    return <>{items}</>;
  }

  return (
    <>
      {items.map((child, index) => (
        <motion.div
          key={isValidElement(child) && child.key !== null ? child.key : index}
          initial={{ opacity: 0, y: motionTokens.y }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: motionTokens.duration,
            ease: motionTokens.ease,
            delay: index * HERO_STEP,
          }}
        >
          {child}
        </motion.div>
      ))}
    </>
  );
}
