# Site-wide Motion System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a subtle editorial CSS/Framer Motion depth system to the homepage and product listing.

**Architecture:** Shared client primitives under `client/components/motion/` (`Reveal`, `HeroMotion`, `StaggerGrid`, `TiltCard`, tokens). Wire into `HomeClient` and `ProductsClient`. No WebGL; cart/checkout/Header untouched.

**Tech Stack:** Next.js 14, React 18, Tailwind, `framer-motion`

**Spec:** `docs/superpowers/specs/2026-09-12-sitewide-motion-design.md`

## Global Constraints

- Single new dependency: `framer-motion`
- Respect `prefers-reduced-motion` (no entrance/tilt/stagger)
- Touch / coarse pointer: disable tilt
- Subtle editorial only (4–6° tilt, 12–24px travel, 0.45–0.6s)
- Do not animate cart, checkout, or Header in v1

---

### Task 1: Install framer-motion + motion tokens/primitives

**Files:**
- Modify: `client/package.json` (via npm install)
- Create: `client/components/motion/tokens.ts`
- Create: `client/components/motion/Reveal.tsx`
- Create: `client/components/motion/HeroMotion.tsx`
- Create: `client/components/motion/StaggerGrid.tsx`
- Create: `client/components/motion/TiltCard.tsx`
- Create: `client/components/motion/index.ts`

**Interfaces:**
- Produces:
  - `motionTokens` — durations/easings/distances
  - `Reveal({ children, className?, delay?: number })`
  - `HeroMotion({ children })` — staggers direct children
  - `StaggerGrid({ children, className?, key?: string|number })`
  - `TiltCard({ children, className? })`

- [ ] **Step 1: Install dependency**

```bash
cd client && npm install framer-motion
```

- [ ] **Step 2: Create tokens + components**

Implement tokens with:
- `duration: 0.5`, `durationFast: 0.35`
- `ease: [0.22, 1, 0.36, 1]`
- `y: 18`, `stagger: 0.05`
- `tiltMax: 5`

`Reveal`: `motion.div` with `initial={{ opacity: 0, y }}`, `whileInView={{ opacity: 1, y: 0 }}`, `viewport={{ once: true, margin: '-40px' }}`, honor reduced motion via `useReducedMotion()`.

`HeroMotion`: wrap children; each child `motion.div` with increasing delay; if reduced motion, render plain fragment.

`StaggerGrid`: `motion.div` container with `staggerChildren`; each child wrapped in `motion.div` variants; remount via `key` when filters change.

`TiltCard`: track mouse relative to card; apply `rotateX/rotateY` max ±5° and `scale: 1.01` on hover; disable when `useReducedMotion()` or `(pointer: coarse)`.

- [ ] **Step 3: Export barrel**

`index.ts` re-exports all four components + tokens.

- [ ] **Step 4: Commit**

```bash
git add client/package.json client/package-lock.json client/components/motion
git commit -m "$(cat <<'EOF'
feat: add shared Framer Motion depth primitives

EOF
)"
```

---

### Task 2: Wire motion into homepage

**Files:**
- Modify: `client/app/HomeClient.tsx`

**Interfaces:**
- Consumes: `Reveal`, `HeroMotion`, `StaggerGrid`, `TiltCard` from `@/components/motion`

- [ ] **Step 1: Import motion primitives**

- [ ] **Step 2: Wrap hero content in `HeroMotion`**

Wrap the eyebrow, h1, subtitle, CTA row, and trust `dl` as sequenced children.

- [ ] **Step 3: Wrap section headers / blocks in `Reveal`**

Featured header, why-shop header + three promise cards, category header, reviews header + figures, FAQ header + details, closing section.

- [ ] **Step 4: Wrap featured + category grids in `StaggerGrid` + `TiltCard`**

Each product card and category `Link` wrapped in `TiltCard` inside `StaggerGrid`.

- [ ] **Step 5: Smoke-check types**

```bash
cd client && npx tsc --noEmit
```

Expected: no new errors from motion files / HomeClient.

- [ ] **Step 6: Commit**

```bash
git add client/app/HomeClient.tsx
git commit -m "$(cat <<'EOF'
feat(home): apply editorial scroll and hero motion

EOF
)"
```

---

### Task 3: Wire motion into product listing

**Files:**
- Modify: `client/components/product/ProductsClient.tsx`

**Interfaces:**
- Consumes: `StaggerGrid`, `TiltCard`, `Reveal`

- [ ] **Step 1: Find product grid markup and wrap cards**

Wrap the products grid in `StaggerGrid` with `key={`${currentPage}-${selectedCategory}-${sortBy}-${searchQuery}`}` so filter/page changes restagger once.

Wrap each product card root in `TiltCard`.

- [ ] **Step 2: Optional Reveal on listing header**

If a page title/header exists above the grid, wrap it in `Reveal`. Leave filter sidebar static.

- [ ] **Step 3: Type-check**

```bash
cd client && npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add client/components/product/ProductsClient.tsx
git commit -m "$(cat <<'EOF'
feat(products): add grid stagger and card tilt

EOF
)"
```

---

### Task 4: Verify

**Files:** none new

- [ ] **Step 1: Lint changed files**

```bash
cd client && npx eslint components/motion app/HomeClient.tsx components/product/ProductsClient.tsx --max-warnings 0
```

- [ ] **Step 2: Manual checklist (dev server)**

- Home hero sequences on load
- Sections reveal once on scroll
- Product cards / categories tilt on desktop hover only
- `/product` grid staggers; filters restagger once
- With OS reduced-motion: no tilt/entrance
- Cart/checkout unchanged

- [ ] **Step 3: Final commit if fixes needed**
