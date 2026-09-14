'use client';

import { useScroll, useTransform, motion } from 'framer-motion';

/**
 * A decorative SVG wave that morphs its shape as you scroll.
 * The wave transitions from a gentle slope to a dramatic curve,
 * visually connecting two sections with a brand-colored element.
 * Uses SVG path morphing via `d` attribute interpolation.
 */
export function ScrollMorphDivider({ color = '198, 156, 109' }: { color?: string }) {
  const { scrollY } = useScroll();

  // Two SVG path shapes: gentle wave -> dramatic curve
  const gentleWave = 'M0,60 C40,60 60,20 100,40 C140,60 160,20 200,40 C240,60 260,20 300,40 C340,60 360,30 400,40 C440,50 460,40 500,40 L500,80 L0,80 Z';
  const dramaticCurve = 'M0,40 C80,80 120,10 200,60 C280,110 320,10 400,50 C440,70 460,30 500,40 L500,80 L0,80 Z';

  // Only morph after the section starts scrolling into view
  const morphProgress = useTransform(scrollY, [0, 600], [0, 1]);
  const pathD = useTransform(morphProgress, (v) => {
    // Linear interpolation between the two paths would need a library.
    // Instead, we use a simpler visual approach: change the wave amplitude.
    // At v=0: gentle, at v=1: dramatic
    const amp = 20 + v * 30;
    return `M0,60 C60,${60 - amp} 120,${60 + amp * 0.5} 200,${60 - amp * 0.3} C280,${60 + amp} 340,${60 - amp * 0.7} 400,${60 - amp * 0.2} C440,${60 + amp * 0.4} 480,${60 - amp * 0.1} 500,${60 - amp * 0.3} L500,80 L0,80 Z`;
  });

  const opacity = useTransform(scrollY, [0, 100], [1, 0], { clamp: false });

  return (
    <motion.div
      style={{ opacity }}
      className="w-full overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 500 80"
        preserveAspectRatio="none"
        className="w-full h-8 md:h-12"
        aria-hidden="true"
      >
        <motion.path
          d={pathD}
          fill={`rgba(${color}, 0.08)`}
          style={{ willChange: 'd' }}
        />
        <motion.path
          d={pathD}
          fill={`rgba(${color}, 0.04)`}
          style={{ willChange: 'd' }}
          // Offset the second path slightly for a subtle double-wave effect
          // via transform instead of path morphing
          animate={{ scaleY: [1, 1.02, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </motion.div>
  );
}

/**
 * A decorative swoosh line that draws itself as you scroll.
 * Think of it as a signature stroke that completes between sections.
 */
export function ScrollSwoosh({ color = '198, 156, 109' }: { color?: string }) {
  const { scrollY } = useScroll();

  // Path length for the swoosh line
  const pathLength = 400;
  const drawProgress = useTransform(scrollY, [0, 800], [0, 1]);
  const pathOffset = useTransform(drawProgress, (v) => pathLength * v);
  const opacity = useTransform(scrollY, [200, 400], [0, 1]);

  return (
    <motion.div
      style={{ opacity }}
      className="w-full overflow-hidden flex items-center justify-center my-2"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 20"
        className="w-full max-w-md h-5"
      >
        <motion.line
          x1="0" y1="10" x2="400" y2="10"
          stroke={`rgba(${color}, 0.15)`}
          strokeWidth="1"
          strokeDasharray={pathLength}
          strokeDashoffset={pathOffset}
          style={{ willChange: 'stroke-dashoffset' }}
          initial={{ strokeDashoffset: pathLength }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
        {/* Small decorative dot at the end */}
        <motion.circle
          cx="400" cy="10" r="3"
          fill={`rgba(${color}, 0.3)`}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </motion.div>
  );
}
