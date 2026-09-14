'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  driftX: number;
  driftY: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  shape: 'circle' | 'diamond' | 'line';
}

interface FloatingParticlesProps {
  /** Number of particles to render. */
  count?: number;
  /** Area coverage in percentage. */
  area?: number;
  /** Color in rgb format (e.g. "198,156,109"). */
  color?: string;
  /** Size range for particles. */
  minSize?: number;
  maxSize?: number;
  /** Whether particles respond to mouse movement. */
  mouseReactive?: boolean;
  /** Speed of drift (seconds per cycle). */
  driftSpeed?: number;
  className?: string;
}

/**
 * Lightweight, GPU-accelerated floating particles.
 * Uses CSS transforms and requestAnimationFrame for smooth drift.
 * Particles are small, semi-transparent shapes that evoke fabric
 * textures or light dust — fitting for a premium clothing brand.
 */
export default function FloatingParticles({
  count = 18,
  color = '198,156,109',
  minSize = 2,
  maxSize = 6,
  mouseReactive = true,
  driftSpeed = 20,
  className = '',
}: FloatingParticlesProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const rafRef = useRef<number | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);

  if (prefersReducedMotion) return null;

  // Initialize particles
  useEffect(() => {
    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: minSize + Math.random() * (maxSize - minSize),
      opacity: 0.08 + Math.random() * 0.18,
      driftX: (Math.random() - 0.5) * 0.3,
      driftY: (Math.random() - 0.5) * 0.2 - 0.1,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 0.5,
      color,
      shape: (['circle', 'diamond', 'line'] as const)[Math.floor(Math.random() * 3)],
    }));
    setParticles(newParticles);
  }, [count, color, minSize, maxSize]);

  // Mouse tracking
  useEffect(() => {
    if (!mouseReactive || !containerRef.current) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = containerRef.current!.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseReactive]);

  // Animation loop using requestAnimationFrame for smooth drift
  useEffect(() => {
    if (particles.length === 0) return;

    const animate = () => {
      setParticles((prev) =>
        prev.map((p) => {
          const mouseInfluence = mouseReactive ? 0.0008 : 0;
          const newX = p.x + p.driftX * 0.01 + (mouseRef.current.x - 0.5) * mouseInfluence;
          const newY = p.y + p.driftY * 0.01 + (mouseRef.current.y - 0.5) * mouseInfluence;
          const newRotation = p.rotation + p.rotationSpeed * 0.1;

          // Wrap around
          const wrappedX = ((newX % 100) + 100) % 100;
          const wrappedY = ((newY % 100) + 100) % 100;

          return { ...p, x: wrappedX, y: wrappedY, rotation: newRotation };
        })
      );
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [particles.length, mouseReactive]);

  if (particles.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {particles.map((p) => (
        <motion.div
          key={p.id}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            rotate: `${p.rotation}deg`,
          }}
          className="absolute will-change-transform"
          initial={false}
          animate={{
            scale: [1, 1 + (Math.sin(p.id * 1.7) * 0.2), 1],
          }}
          transition={{
            duration: driftSpeed + p.id * 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {p.shape === 'circle' && (
            <div className="w-full h-full rounded-full bg-[radial-gradient(circle,_rgba(var(--glint-rgb,_198,156,109),_0.6)_0%,_rgba(var(--glint-rgb,_198,156,109),_0)_70%)]" />
          )}
          {p.shape === 'diamond' && (
            <div
              className="w-full h-full bg-[rgba(var(--glint-rgb,_198,156,109),_0.4)]"
              style={{
                clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                transform: 'rotate(45deg)',
              }}
            />
          )}
          {p.shape === 'line' && (
            <div
              className="h-full bg-[rgba(var(--glint-rgb,_198,156,109),_0.3)]"
              style={{
                width: `${p.size * 3}px`,
                borderRadius: `${p.size}px`,
                transform: `rotate(${p.rotation}deg)`,
              }}
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}
