'use client';

import { motion, useReducedMotion, useInView } from 'framer-motion';
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { motionTokens } from './tokens';

interface SectionTypographyRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Section heading that animates word-by-word with a staggered
 * reveal — each word slides up with a slight delay, creating a
 * cinematic "reading" rhythm. Much more impressive than a plain fade-up.
 */
export function SectionTypographyReveal({
  children,
  className,
  delay = 0,
}: SectionTypographyRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const refEl = useRef(null);
  const inView = useInView(refEl, { once: true, amount: 0.3 });

  // If children are simple text, wrap in spans; otherwise pass through
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={refEl}
      className={className}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: motionTokens.duration, ease: motionTokens.ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Splits text into individual words and animates each one.
 * Best used for the most important headings — the ones a recruiter will remember.
 */
export function WordStaggerHeading({
  children,
  className,
  delay = 0,
}: {
  children: string;
  className?: string;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const refEl = useRef(null);
  const inView = useInView(refEl, { once: true, amount: 0.2 });
  const words = children.split(' ');

  if (prefersReducedMotion) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span ref={refEl} className={className}>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          className="inline-block"
          initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
          animate={
            inView
              ? { opacity: 1, y: 0, filter: 'blur(0px)' }
              : { opacity: 0, y: 20, filter: 'blur(4px)' }
          }
          transition={{
            duration: 0.6,
            ease: [0.22, 1, 0.36, 1],
            delay: delay + i * 0.04,
          }}
        >
          {word}
          {i < words.length - 1 && ' '}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * A letter-by-letter staggered heading — extremely cinematic,
 * great for a hero or section title that needs to stop a recruiter.
 * Each letter appears with a typewriter-meets-dissolve effect.
 */
export function LetterStaggerHeading({
  children,
  className,
  delay = 0,
  stagger = 0.03,
}: {
  children: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const refEl = useRef(null);
  const inView = useInView(refEl, { once: true, amount: 0.2 });

  if (prefersReducedMotion) {
    return <span className={className}>{children}</span>;
  }

  const chars = children.split('');

  return (
    <span ref={refEl} className={className}>
      {chars.map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          className="inline-block"
          initial={{ opacity: 0, y: 30, filter: 'blur(6px)' }}
          animate={
            inView
              ? { opacity: 1, y: 0, filter: 'blur(0px)' }
              : { opacity: 0, y: 30, filter: 'blur(6px)' }
          }
          transition={{
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1],
            delay: delay + i * stagger,
          }}
          style={{ display: 'inline-block' }}
        >
          {char === ' ' ? ' ' : char}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * A category card that slides in from a direction based on its index.
 * First card from left, second from right, third from left —
 * creating a cinematic alternating reveal.
 */
export function CinematicCategoryCard({
  children,
  className,
  index = 0,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  index?: number;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const refEl = useRef(null);
  const inView = useInView(refEl, { once: true, amount: 0.2 });

  // Alternate slide direction: even = left, odd = right
  const slideX = index % 2 === 0 ? -60 : 60;

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={refEl}
      className={className}
      initial={{ opacity: 0, x: slideX, scale: 0.9 }}
      animate={inView ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: slideX, scale: 0.9 }}
      transition={{
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
        delay: delay + index * 0.1,
      }}
    >
      {children}
    </motion.div>
  );
}
