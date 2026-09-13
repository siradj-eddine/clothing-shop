'use client';

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { motionTokens } from './tokens';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

const SPRING = { stiffness: 300, damping: 30 };

/**
 * Desktop-hover perspective tilt: rotates toward the cursor within
 * `motionTokens.tiltMax` degrees and scales up slightly. Disabled outright
 * (renders a plain div) for touch/coarse pointers and reduced motion, so it
 * never interferes with taps.
 */
export function TiltCard({ children, className }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isCoarsePointer, setIsCoarsePointer] = useState(true);

  useEffect(() => {
    const mql = window.matchMedia('(pointer: coarse)');
    setIsCoarsePointer(mql.matches);
    const handleChange = (e: MediaQueryListEvent) => setIsCoarsePointer(e.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useSpring(1, SPRING);
  const rotateX = useSpring(
    useTransform(y, [-0.5, 0.5], [motionTokens.tiltMax, -motionTokens.tiltMax]),
    SPRING
  );
  const rotateY = useSpring(
    useTransform(x, [-0.5, 0.5], [-motionTokens.tiltMax, motionTokens.tiltMax]),
    SPRING
  );

  const disabled = prefersReducedMotion || isCoarsePointer;

  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseEnter = () => scale.set(1.01);

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    scale.set(1);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX, rotateY, scale, transformPerspective: 800 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  );
}
