# Site-wide Motion System — Design Spec

**Date:** 2026-09-12  
**Status:** Approved for implementation (user: approach A, no further questions)

## Goal

Add a subtle, editorial 3D-style motion system to Brothers Shop that feels modern and premium without WebGL. First surfaces: homepage and product listing.

## Approach

**CSS + Framer Motion depth** (Approach A from brainstorming):

- Shared motion primitives under `client/components/motion/`
- Perspective tilt, scroll reveals, soft stagger — not Three.js
- Respect `prefers-reduced-motion`
- No motion on cart/checkout; Header untouched in v1

## Components

| Component | Behavior |
|-----------|----------|
| `MotionConfig` / tokens | Shared durations (0.45–0.6s), soft ease-out, small distances (12–24px); reduced-motion → instant |
| `Reveal` | Fade + slight `y` on viewport enter, `once: true` |
| `HeroMotion` | One-shot load sequence: eyebrow → title → subtitle → CTAs → trust stats |
| `StaggerGrid` | Children stagger 40–60ms on first paint / filter change |
| `TiltCard` | Desktop hover ~4–6° perspective + scale ~1.01; off on touch / reduced motion |

## Surfaces (v1)

1. **Home** (`HomeClient.tsx`) — hero entrance, section reveals, featured + category grids, card tilt
2. **Product listing** (`ProductsClient.tsx`) — grid stagger + card tilt; filters stay calm
3. **Out of scope** — WebGL, product detail viewer, cart/checkout motion, Header animation

## Constraints

- Single new dependency: `framer-motion`
- Client components only; keep SSR/metadata intact
- Match existing navy/camel editorial tone — subtle, not flashy
- Preserve existing image hover `scale-105` where present

## Success criteria

- Homepage and `/product` feel polished and cohesive
- Reduced-motion users see no entrance/tilt animations
- Mobile/touch: no tilt interference with taps
- Bundle impact limited to Framer Motion on client routes that use it
