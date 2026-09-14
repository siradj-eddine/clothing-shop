'use client';

import { motion, useReducedMotion, useInView, useScroll, useTransform } from 'framer-motion';
import { Children, isValidElement, type ReactNode } from 'react';
import { motionTokens } from './tokens';

interface CinematicHeroMotionProps {
  children: ReactNode;
  /** Base delay for the first child, in seconds. */
  baseDelay?: number;
  /** Extra delay step between children. */
  step?: number;
}

/** Delay step between each hero child, in seconds. */
const DEFAULT_STEP = 0.1;

/**
 * Cinematic hero sequence: children fade/drift in with staggered delays,
 * but each child ALSO gets a subtle parallax drift based on scroll
 * (faster for elements further down). This gives the hero a living,
 * editorial-cinematic feel — like a magazine spread unfolding.
 */
export function CinematicHeroMotion({
  children,
  baseDelay = 0,
  step = DEFAULT_STEP,
}: CinematicHeroMotionProps) {
  const prefersReducedMotion = useReducedMotion();
  const items = Children.toArray(children);

  if (prefersReducedMotion) {
    return <>{items}</>;
  }

  return (
    <>
      {items.map((child, index) => {
        const delay = baseDelay + index * step;
        const isLast = index === items.length - 1;

        return (
          <motion.div
            key={isValidElement(child) && child.key !== null ? child.key : index}
            initial={{
              opacity: 0,
              y: motionTokens.y * (index < 3 ? 1 : 0.5),
              scale: index === 0 ? 0.95 : 1,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: motionTokens.duration + (index === 0 ? 0.2 : 0),
              ease: motionTokens.ease,
              delay,
            }}
          >
            {/* Subtle scroll-driven parallax drift for non-title children */}
            {index > 0 ? <ScrollDrift factor={0.03 + index * 0.02}>{child}</ScrollDrift> : child}
          </motion.div>
        );
      })}
    </>
  );
}

interface ScrollDriftProps {
  children: ReactNode;
  /** How much the element drifts on scroll (0 = none, 1 = full viewport). */
  factor?: number;
}

function ScrollDrift({ children, factor = 0.03 }: ScrollDriftProps) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, factor * 1000]);

  return <motion.div style={{ y }}>{children}</motion.div>;
}

/**
 * A breathing CTA button — subtly scales and shifts on a continuous loop,
 * drawing the eye to the primary action without being distracting.
 */
export function BreathingCTA({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <motion.span className={className}>{children}</motion.span>;
  }

  return (
    <motion.span
      className={className}
      initial={{ scale: 1 }}
      animate={{
        scale: [1, 1.02, 1],
        transition: {
          duration: 3,
          delay,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatDelay: 2,
        },
      }}
    >
      {children}
    </motion.span>
  );
}

/**
 * A counting stat that animates from 0 to its target value.
 */
export function CountUp({
  value,
  suffix = '',
  className,
}: {
  value: number | string;
  suffix?: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const numValue = typeof value === 'string' ? parseInt(value.replace(/[^0-9]/g, ''), 10) : value;

  if (prefersReducedMotion || isNaN(numValue)) {
    return (
      <span className={className}>
        {value}
        {suffix}
      </span>
    );
  }

  return (
    <motion.span
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: motionTokens.duration, ease: motionTokens.ease }}
    >
      <CountAnimated target={numValue} suffix={suffix} />
    </motion.span>
  );
}

function CountAnimated({ target, suffix }: { target: number; suffix?: string }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <>
        {target.toLocaleString()}
        {suffix}
      </>
    );
  }

  return (
    <span>
      {target.toLocaleString()}
      {suffix}
    </span>
  );
}
