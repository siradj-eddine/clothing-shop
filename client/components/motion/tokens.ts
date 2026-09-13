/**
 * Shared tokens for the site-wide editorial motion system.
 * Keep every primitive reading from these values so timing/distance stays
 * consistent (and easy to tune in one place) across Reveal, HeroMotion,
 * StaggerGrid, and TiltCard.
 */
export const motionTokens = {
  /** Base entrance/reveal duration, in seconds. */
  duration: 0.5,
  /** Faster duration for smaller/secondary movements. */
  durationFast: 0.35,
  /** Soft editorial ease-out (cubic-bezier). */
  ease: [0.22, 1, 0.36, 1] as const,
  /** Vertical travel distance for entrances, in px. */
  y: 18,
  /** Delay between staggered children, in seconds. */
  stagger: 0.05,
  /** Max tilt rotation for TiltCard, in degrees. */
  tiltMax: 5,
} as const;

export type MotionTokens = typeof motionTokens;
