'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

export type ThreeDTiltProps = React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number; // degrees
  perspective?: number; // px
  glare?: boolean;
  glareStrength?: number; // 0..1
  glareRgb?: string; // css rgb string e.g. "198,156,109"
  disabled?: boolean;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function ThreeDTilt({
  children,
  className,
  maxTilt = 10,
  perspective = 900,
  glare = true,
  glareStrength = 0.22,
  glareRgb = '198,156,109',
  disabled = false,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  style,
  ...rest
}: ThreeDTiltProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const glintRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({
    rotX: 0,
    rotY: 0,
    xPct: 50,
    yPct: 50,
    active: false,
  });

  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    setEnabled(!disabled && !reduced && !coarse);
  }, [disabled]);

  const tiltVars = useMemo(() => {
    const safeTilt = clamp(maxTilt, 0, 25);
    const safeStrength = clamp(glareStrength, 0, 1);
    return {
      '--tilt-max': `${safeTilt}deg`,
      '--glint-alpha': String(safeStrength),
      '--glint-rgb': glareRgb,
    } as React.CSSProperties;
  }, [glareRgb, glareStrength, maxTilt]);

  const applyTransform = () => {
    const el = containerRef.current;
    const glint = glintRef.current;
    if (!el || !enabled) return;

    const { rotX, rotY, xPct, yPct, active } = targetRef.current;

    el.style.transform = `perspective(${perspective}px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`;

    if (glare && glint) {
      glint.style.opacity = active ? '1' : '0';
      glint.style.setProperty('--glint-x', `${xPct}%`);
      glint.style.setProperty('--glint-y', `${yPct}%`);
      glint.style.setProperty('--glint-alpha', String(clamp(glareStrength, 0, 1)));
    }
  };

  const scheduleApply = () => {
    if (rafRef.current != null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      applyTransform();
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (!enabled) return;
    const el = containerRef.current;
    if (!el) return;

    // Only respond to mouse-like pointers
    if (e.pointerType && e.pointerType !== 'mouse') return;

    const rect = el.getBoundingClientRect();
    const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);

    const rotY = (px - 0.5) * (maxTilt * 2);
    const rotX = -(py - 0.5) * (maxTilt * 2);

    targetRef.current.rotX = clamp(rotX, -maxTilt, maxTilt);
    targetRef.current.rotY = clamp(rotY, -maxTilt, maxTilt);
    targetRef.current.xPct = px * 100;
    targetRef.current.yPct = py * 100;
    targetRef.current.active = true;

    scheduleApply();
  };

  const handlePointerLeaveInternal = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    if (!enabled) return;

    targetRef.current.active = false;
    targetRef.current.rotX = 0;
    targetRef.current.rotY = 0;

    const el = containerRef.current;
    if (el) {
      // Reset immediately (feels better than waiting for RAF)
      el.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateZ(0)`;
    }

    if (glintRef.current && glare) {
      glintRef.current.style.opacity = '0';
    }
  };

  const handlePointerEnterInternal = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerEnter?.(e);
    if (!enabled) return;
    targetRef.current.active = true;
    scheduleApply();
  };

  return (
    <div
      ref={containerRef}
      className={`three-d-tilt ${className ?? ''}`}
      style={{
        perspective: `${perspective}px`,
        transformStyle: 'preserve-3d',
        ...tiltVars,
        ...style,
      }}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnterInternal}
      onPointerLeave={handlePointerLeaveInternal}
      {...rest}
    >
      {glare && (
        <div
          ref={glintRef}
          className="tilt-glint"
          style={
            {
              opacity: 0,
              '--glint-x': '50%',
              '--glint-y': '50%',
              '--glint-alpha': clamp(glareStrength, 0, 1),
              '--glint-rgb': glareRgb,
            } as React.CSSProperties
          }
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
}
