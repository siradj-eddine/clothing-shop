'use client';

import { motion, useReducedMotion } from 'framer-motion';

interface ShineSweepProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * A shimmering light sweep that passes over the card on hover.
 * Creates a premium "luxury brand" feel — like light reflecting
 * off silk or premium fabric. Uses a CSS gradient overlay
 * that translates across the card.
 */
export function ShineSweep({ children, className = '' }: ShineSweepProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={`relative overflow-hidden ${className}`}
      whileHover={{ scale: 1.005 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}

      {/* Shine overlay */}
      {!prefersReducedMotion && (
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-inherit"
          initial={{ x: '-100%' }}
          whileHover={{ x: '100%' }}
          transition={{
            duration: 0.7,
            ease: 'easeInOut',
          }}
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)',
            zIndex: 2,
          }}
        />
      )}
    </motion.div>
  );
}

/**
 * An enhanced TiltCard with integrated shine sweep and
 * a "bounce" effect on the add-to-cart action.
 */
export function EnhancedTiltCard({
  children,
  className,
  onAddToCart,
}: {
  children: React.ReactNode;
  className?: string;
  onAddToCart?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <ShineSweep>{children}</ShineSweep>
    </motion.div>
  );
}

/**
 * A button that morphs from "Add" icon to "Checkmark" icon
 * with a satisfying spring animation when clicked.
 */
export function CartMorphButton({
  isAdding,
  className = '',
  children,
}: {
  isAdding: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <button className={className}>{children}</button>;
  }

  return (
    <motion.button
      className={className}
      animate={isAdding ? { scale: [1, 0.9, 1.1, 1] } : { scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {isAdding ? (
        <motion.span
          initial={{ rotate: -90, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: 'backOut' }}
        >
          <span className="material-symbols-outlined text-[18px]">check_circle</span>
        </motion.span>
      ) : (
        <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
      )}
    </motion.button>
  );
}
