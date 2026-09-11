# Translation Guide - Brothers Shop

## Overview
This document tracks the translation work needed to complete multilingual support (English, Arabic, French) across the entire website.

## Status Summary
- ✅ **Phase 1 — Cart page** (`app/cart/page.tsx`): fully translated, both summaries, modal, trust badges, mobile bar
- ✅ **Phase 2 — Home page** (`app/HomeClient.tsx`): fully translated, including the categories / reviews / FAQ data arrays
- ✅ **Locale parity**: 466 keys in each of en/ar/fr, key sets identical, all three files parse
- ⏳ **Phase 3 — Pending**: Product detail trust badges, Size guide modal, `ProductDetailClient.tsx`, `ProductGallery.tsx` (see *Remaining Inventory*)
- ⚠️ **Needs a human**: native review of the Arabic/French prose added in Phase 2, and a browser pass in all three languages (RTL especially) — neither is machine-verifiable

### Locale Parity
`en/common.json` was missing four `cart.*` keys that `ar` and `fr` already had, so `t('cart.item')`, `t('cart.items')`, `t('cart.calculatedAtCheckout')` and `t('cart.exclShipping')` rendered the raw key string in English. Added:

```json
"calculatedAtCheckout": "Calculated at checkout",
"exclShipping": "Excl. shipping",
"item": "item",
"items": "items"
```

**Lesson:** when adding a key, add it to all three files in the same pass. A missing key does not throw — it silently renders the key path, which is easy to miss if you only test one language.

### `fr/common.json` was invalid JSON (fixed)

More serious: the French file **would not parse at all**, so French was fully broken — not just missing strings.

Cause: the `cart` block had been replaced with a newer version, but the *old* block's body was left behind underneath it. The result was a premature `}` closing `cart`, ~31 orphaned key/value pairs sitting at root level, then a stray `},` that closed the root object early — everything after it (`checkout` onward) was outside the JSON.

Fix: deleted the orphaned duplicate. All 31 keys already existed in the newer block above it, so no translation was lost.

Two things to know about this repair:
- The discarded older block used nicer French typography — curly apostrophes (`l’article`) and guillemets (`« {{name}} »`) — where the surviving block uses straight ASCII quotes (`l'article`, `\"{{name}}\"`). Worth a typography pass on the French file at some point.
- Four strings had two different translations; the surviving (newer) wording won:

  | Key | Kept | Discarded |
  |-----|------|-----------|
  | `orderSummary` | Récapitulatif | Résumé de la commande |
  | `proceedToCheckout` | Passer la commande | Passer à la caisse |
  | `emptyCartMessage` | Il semble que vous n'ayez… | Vous n'avez pas encore ajouté… |
  | `maxQuantity` | C'est tout ce que nous avons en stock | C'est tout notre stock disponible |

  If a native speaker prefers any of the discarded variants, they're recoverable from git history.

**Current state — verified:** all three files parse, 466 keys each, key sets identical. (394 at the time of this repair; Phase 2 added 67 keys and a few cart strays since.)

---

## Translation Keys Completed

### Product Detail
- `productDetail.orderNow` - "Order Now" / "اطلب الآن" / "Commander maintenant"

### Cart Page (Keys added to all 3 language files)
- `cart.title` - "Shopping Cart"
- `cart.item` / `cart.items` - "item" / "items"
- `cart.clearCart` - "Clear Cart"
- `cart.freeShippingUnlocked` - "🎉 Free Shipping Unlocked!"
- `cart.addMoreForFreeShipping` - "Add {{amount}} more for free shipping"
- `cart.addMoreItems` - "Add more items"
- `cart.orderSummary` - "Order Summary"
- `cart.subtotal` - "Subtotal"
- `cart.shipping` - "Shipping"
- `cart.total` - "Total"
- `cart.price` - "Price"
- `cart.itemTotal` - "Total"
- `cart.calculatedAtCheckout` - "Calculated at checkout"
- `cart.exclShipping` - "Excl. shipping"
- `cart.removeThisItem` - "Remove This Item?"
- `cart.clearYourEntireCart` - "Clear Your Entire Cart?"

---

## Components Needing Updates

### 1. Shopping Cart Page (`client/app/cart/page.tsx`)

#### Status: Partially Updated ✓

**Completed:**
- ✅ Line 162: "Order Summary" → `t('cart.orderSummary')`
- ✅ Line 212: "Shopping Cart" → `t('cart.title')`
- ✅ Line 214: "item"/"items" → `t('cart.item')`/`t('cart.items')`
- ✅ Line 221: "Clear Cart" → `t('cart.clearCart')`
- ✅ Line 232: "Free Shipping Unlocked!" → `t('cart.freeShippingUnlocked')`

**Still Need Updates:**
```typescript
// Line 235-236: "Add {amount} more for free shipping"
// Current:
Add <span className="text-navy font-bold">{formatDA(freeShippingLeft)}</span>{' '}
more for free shipping

// Should be:
{t('cart.addMoreForFreeShipping').replace('{{amount}}', formatDA(freeShippingLeft))}

// Line 363: "Total"
<p className="text-xs text-gray-400">Total</p>
// Should be:
<p className="text-xs text-gray-400">{t('cart.itemTotal')}</p>

// Line 378: "Add more items"
Add more items
// Should be:
{t('cart.addMoreItems')}

// Line 386: "Order Summary"
Order Summary
// Should be:
{t('cart.orderSummary')}

// Line 428: "Subtotal"
<span className="text-gray-600">Subtotal</span>
// Should be:
<span className="text-gray-600">{t('cart.subtotal')}</span>

// Line 432: "Shipping"
<span className="text-gray-600">Shipping</span>
// Should be:
<span className="text-gray-600">{t('cart.shipping')}</span>

// Line 433: "Calculated at checkout"
<span className="text-gray-500 text-xs">Calculated at checkout</span>
// Should be:
<span className="text-gray-500 text-xs">{t('cart.calculatedAtCheckout')}</span>

// Line 439: "Total"
<span className="text-lg font-bold text-navy">Total</span>
// Should be:
<span className="text-lg font-bold text-navy">{t('cart.total')}</span>

// Line 441: "Excl. shipping"
<p className="text-xs text-gray-400">Excl. shipping</p>
// Should be:
<p className="text-xs text-gray-400">{t('cart.exclShipping')}</p>

// Line 482: "Total"
<p className="text-xs text-gray-500">Total</p>
// Should be:
<p className="text-xs text-gray-500">{t('cart.total')}</p>

// Line 504: Modal titles
{confirmModal.type === 'clear' ? 'Clear Your Entire Cart?' : 'Remove This Item?'}
// Should be:
{confirmModal.type === 'clear' ? t('cart.clearYourEntireCart') : t('cart.removeThisItem')}

// Line 517: "Cancel"
Cancel
// Should be:
{t('cart.cancel')}

// Line 529: "Remove"
Remove
// Should be:
{t('cart.confirm')}
```

#### Missed Block: Mobile Collapsible Summary (lines 183–203)

The section above only covers the desktop summary. There is a **second, separate summary** for mobile inside the collapsible `isSummaryOpen` panel, with its own duplicate strings. All five are still hardcoded:

| Line | Hardcoded | Replace with |
|------|-----------|--------------|
| 186 | `Subtotal` | `{t('cart.subtotal')}` |
| 190 | `Shipping` | `{t('cart.shipping')}` |
| 191 | `Calculated at checkout` | `{t('cart.calculatedAtCheckout')}` |
| 194 | `Total` | `{t('cart.total')}` |
| 201 | `Order Now` | `{t('productDetail.orderNow')}` |

> Note the line numbers in this file shift as you edit. Re-grep before each change rather than trusting the numbers:
> ```bash
> grep -n "Subtotal\|Shipping\|Total\|Order Now" client/app/cart/page.tsx
> ```

---

### 2. Home Page (`client/app/HomeClient.tsx`)

**Hardcoded Text Found:**

```typescript
// Product cards - Quick add button (mobile)
"Quick add" // Needs translation key

// Featured Products section
"New arrivals for 2026" // Line ~149
"Handpicked this season" // Line ~202
"Featured pieces" // Line ~206

// Why shop with us section
"Our promise" // Line ~344
"Considered from thread to doorstep" // Line ~347
"Fast delivery" // Line ~358
"Free shipping on orders over 10,000 DZD..." // Line ~360
"Premium quality" // Line ~368
"Authentic menswear crafted..." // Line ~370
"Easy returns" // Line ~379
"A 30-day, no-questions exchange policy..." // Line ~381

// Shop by category
"Shop by category" // Line ~392
"Find your style" // Line ~396

// Customer reviews
"Customer reviews" // Line ~435
"Worn and trusted across Algeria" // Line ~439

// FAQ
"Questions, answered" // Line ~502
"Everything you need to know" // Line ~506
"Common questions about..." // Line ~509

// Closing section
"About Brothers Shop" // Line ~537
"Premium men's clothing, made for Algeria" // Line ~541
```

**Suggested Translation Keys to Add:**

```json
{
  "homepage": {
    "newArrivals": "New arrivals for 2026",
    "handpicked": "Handpicked this season",
    "ourPromise": "Our promise",
    "consideredQuality": "Considered from thread to doorstep",
    "fastDelivery": "Fast delivery",
    "fastDeliveryText": "Free shipping on orders over 10,000 DZD. Delivered to all 58 wilayas within 24-72h.",
    "premiumQuality": "Premium quality",
    "premiumQualityText": "Authentic menswear crafted with the finest materials, made to last well beyond the season.",
    "easyReturns": "Easy returns",
    "easyReturnsText": "A 30-day, no-questions exchange policy. Shop with complete confidence.",
    "shopByCategory": "Shop by category",
    "findYourStyle": "Find your style",
    "browseCollection": "Browse a curated collection of premium men's clothing, organized by category.",
    "customerReviews": "Customer reviews",
    "trustedAcrossAlgeria": "Worn and trusted across Algeria",
    "questionsAnswered": "Questions, answered",
    "everythingYouNeed": "Everything you need to know",
    "commonQuestions": "Common questions about ordering, shipping, and returns at Brothers Shop Algeria.",
    "aboutBrothersShop": "About Brothers Shop",
    "premiumForAlgeria": "Premium men's clothing, made for Algeria",
    "quickAdd": "Quick add"
  }
}
```

---

### 3. Product Detail Page - Additional (`client/components/product/ProductActions.tsx`)

**Hardcoded Text Found:**

```typescript
// Line ~148: "Only {stock} items left in stock — order soon!"
"Only {stock} items left in stock — order soon!"

// Line ~154: "In Stock & Ready to Ship"
"In Stock & Ready to Ship ({stock} available)"

// Trust Badges (Lines ~226-245)
"58 Wilayas"
"Fast Doorstep Delivery"
"100% Quality"
"Premium Algerian Menswear"
"Easy Returns"
"30-Day Hassle Free"

// Size Guide Modal (Lines ~263-327)
"Menswear Size Guide"
"All measurements are in centimeters (cm)..."
"Chest (cm)"
"Waist (cm)"
"Length (cm)"
"Got it"
```

**Suggested Translation Keys:**

```json
{
  "productDetail": {
    "stockWarning": "Only {{stock}} items left in stock — order soon!",
    "inStockReady": "In Stock & Ready to Ship ({{stock}} available)",
    "allWilayas": "58 Wilayas",
    "fastDelivery": "Fast Doorstep Delivery",
    "qualityGuarantee": "100% Quality",
    "premiumMenswear": "Premium Algerian Menswear",
    "easyReturns": "Easy Returns",
    "hassleFree": "30-Day Hassle Free",
    "measurementsNote": "All measurements are in centimeters (cm). If you are between sizes, we recommend ordering the larger size.",
    "chest": "Chest (cm)",
    "waist": "Waist (cm)",
    "length": "Length (cm)",
    "gotIt": "Got it"
  }
}
```

---

## Remaining Inventory (full sweep, non-admin)

Verified by sweeping `client/app/**/page.tsx` and `client/components/**` for files that import a translation hook (`useTranslation` / `useLanguage`) versus those that don't.

### Already wired up — no work needed
| Area | Files |
|------|-------|
| Common chrome | `Header.tsx`, `Footer.tsx`, `LanguageSwitcher.tsx` |
| Static pages | `AboutClient`, `ContactClient`, `FaqsClient`, `PrivacyClient`, `SizeGuideClient`, `ShippingReturnsClient` |
| Commerce | `ProductsClient.tsx`, `app/checkout/page.tsx`, `app/order-confirmation/[id]/page.tsx` |

All eight static pages under `app/` (`about`, `contact`, `faqs`, `privacy`, `shipping-returns`, `size-guide`, `product`, `product/[slug]`) are **thin server wrappers** — they only export `metadata` and render a `*Client` component. Don't add `useTranslation` to them; they're server components. Page copy lives in the `*Client` file, and metadata is a separate concern (see below).

### 4. `components/product/ProductDetailClient.tsx` — no hook at all

Needs `useTranslation` added, then:

| Line | Hardcoded | Suggested key |
|------|-----------|---------------|
| 59 | `Home` | `nav.home` (already exists) |
| 170 | `Premium tailored fit designed for modern comfort` | `productDetail.featureFit` |
| 176 | `High durability stitching built to last` | `productDetail.featureStitching` |
| 182 | `Original design by Brothers Shop` | `productDetail.featureOriginal` |
| 228 | `Price` | `cart.price` (already exists) |

### 5. `components/product/ProductGallery.tsx` — no hook at all

| Line | Hardcoded | Suggested key |
|------|-----------|---------------|
| 55 | `No image available` | `productDetail.noImage` |
| 77 | `aria-label="Previous image"` | `productDetail.previousImage` |
| 84 | `aria-label="Next image"` | `productDetail.nextImage` |
| 126 | `aria-label="Close zoom"` | `productDetail.closeZoom` |

The three `aria-label`s are screen-reader-only but still user-facing — an Arabic or French screen reader will announce English. Worth doing, lower priority than visible copy.

### Not covered by this guide
- **Admin routes** (`app/admin/**`, `app/admin-login`) — excluded by design; internal-only, English acceptable.
- **SEO metadata** — every static page wrapper exports a hardcoded English `title`/`description`. Translating these needs per-locale metadata (`generateMetadata` + locale param), which is a larger architectural change than swapping `t()` calls. Tracked separately, not in this guide's scope.

---

### Phase 1: Complete Cart Page ✅ DONE
- [x] Add the 4 missing `cart.*` keys to `en/common.json`
- [x] Repair invalid `fr/common.json`
- [x] Update remaining hardcoded text in the desktop summary (`cart/page.tsx`)
- [x] Update the mobile collapsible summary block
- [x] Trust badges, mobile checkout bar, confirmation modal, "Qty" label, item-count label
- [x] Fix `addMoreForFreeShipping` interpolation bug (see below)
- [x] Verified: `tsc --noEmit` clean, 35/35 referenced keys resolve, 399 keys × 3 at parity
- [ ] Manual browser pass: switch to each language on the cart page, confirm RTL for Arabic

**Extra bug found and fixed during Phase 1:** line ~235 passed a **JSX element** as an i18next interpolation value:

```tsx
// Broken — i18next stringifies values, so this rendered "[object Object]"
{t('cart.addMoreForFreeShipping', {
  amount: <span className="text-navy font-bold">{formatDA(freeShippingLeft)}</span>
})}
```

Fixed with `<Trans>`, which is the correct pattern for embedded markup. The three locale strings now carry a `<bold>` marker:

```tsx
<Trans
  i18nKey="cart.addMoreForFreeShipping"
  values={{ amount: formatDA(freeShippingLeft) }}
  components={{ bold: <span className="text-navy font-bold" /> }}
/>
```

```json
"addMoreForFreeShipping": "Add <bold>{{amount}}</bold> more for free shipping"
```

**Rule going forward:** `t()` returns a string. If a translated sentence needs inline markup, use `<Trans>` with a named marker — never pass JSX into `values`.

New keys added in this phase: `cart.qty`, `cart.secureSafeCheckout`, `cart.fastDeliveryWilayas`, `cart.easyExchange`, `cart.clearConfirmBody`.

### Phase 2: Home Page ✅ DONE
- [x] Add all homepage translation keys to en/ar/fr common.json (67 new keys each)
- [x] Update HomeClient.tsx to use translation keys
- [x] Extract the three hardcoded data arrays (`categories`, `reviews`, `faqs`) into keyed lookups
- [x] Convert the three closing SEO paragraphs to `<Trans>`
- [x] Verified: `tsc --noEmit` clean, `next lint` clean, 74/74 keys resolve in all 3 locales, 466 keys × 3 at parity
- [ ] ⚠️ **Native-speaker review of the Arabic and French prose** (see below)
- [ ] Manual browser pass in all three languages

**Scope was ~3× the original estimate.** The guide listed ~20 heading strings. The file actually held ~65, because three data arrays were hardcoded inside the component body:

| Array | Content | Handling |
|-------|---------|----------|
| `categories` | 6 × title + description | Array keeps `slug` + `image`; copy moves to `homepage.categories.<slug>.*` |
| `reviews` | 3 × quote + product + wilaya | Array keeps `id` + `avatar` + `name` + `rating`; copy moves to `homepage.reviews.<id>.*` |
| `faqs` | 6 × question + long answer | Array replaced by `faqIds` string list; copy moves to `homepage.faqs.<id>.*` |

The pattern: **keep structural/non-linguistic data in the component, move every human-readable string to the locale files.** Image paths, slugs, ratings and reviewer names stay in code — slugs because they're URL parameters, names because they're proper nouns.

Lookups use template literals, e.g. `t(\`homepage.categories.${cat.slug}.title\`)`. Note this means a typo'd slug fails silently at runtime rather than at compile time — the key-resolution check in *Verifying Locale Parity* expands these dynamic keys explicitly for that reason.

#### ⚠️ Arabic and French prose needs a native pass

Per the decision to translate everything now, the following were translated by Claude and are **competent but not native brand copy**. They should be reviewed by a native speaker before they're treated as final:

- `homepage.faqs.q1–q6` (`a` fields especially — long informational prose)
- `homepage.closingP1–P3` (SEO copy, and the text search engines will index)
- `homepage.reviews.r1–r3` (`text` fields — these read as customer voice, so tone matters most here)
- `homepage.premiumQualityText`, `easyReturnsText`, `browseCollection`, `consideredQuality`

Shorter UI labels (buttons, headings, stat captions) are low-risk and unlikely to need changes.

One deliberate choice worth knowing: **the reviews are now translated**, so an Arabic visitor sees Arabic testimonials attributed to Ahmed B., Karim M. and Said R. That's consistent with the rest of the page, but they are presented as customer words. If you later add real reviews, the usual convention is to show them in the language the customer actually wrote in.

### Phase 3: Product Detail ✅ DONE
- [x] Add product detail translation keys (product detail, gallery, trust cards, tabs, care copy, size guide)
- [x] Update `ProductActions.tsx` — stock warnings, quantity aria-labels, trust cards, size-guide modal
- [x] Update Size Guide modal
- [x] Update trust badges
- [x] Add `useTranslation` to `ProductDetailClient.tsx` and translate breadcrumb, stock, tabs, features, shipping, care and mobile bar
- [x] Add `useTranslation` to `ProductGallery.tsx` and translate empty state, thumbnail alt text and carousel/lightbox aria-labels
- [x] Verified: `tsc --noEmit` clean; product components lint with one pre-existing `no-explicit-any` warning at `ProductDetailClient.tsx:161`
- [x] Verified: 51 distinct product-component translation keys resolve in all 3 locales
- [ ] Manual browser pass in all three languages, especially Arabic RTL

### Phase 4: Testing
- [ ] Test all pages in English
- [ ] Test all pages in Arabic (check RTL)
- [ ] Test all pages in French
- [ ] Verify no hardcoded English remains
- [x] Verify all three locale files have identical key sets (see script below)

---

## Verifying Locale Parity

Both bugs above were silent. This check catches them — it validates that each file parses **and** that the three key sets are identical. Run it from `client/public/locales`:

```bash
node -e "
const walk=(o,p='')=>Object.entries(o).flatMap(([k,v])=>
  typeof v==='object'&&v!==null?walk(v,p+k+'.'):[p+k]);
const L={};
for(const l of ['en','ar','fr']){
  try{ L[l]=new Set(walk(JSON.parse(require('fs').readFileSync('./'+l+'/common.json','utf8')))); }
  catch(e){ console.log('INVALID JSON in '+l+': '+e.message); process.exit(1); }
  console.log(l+': '+L[l].size+' keys, JSON valid');
}
let bad=0;
for(const a of ['en','ar','fr']) for(const b of ['en','ar','fr']){
  if(a>=b) continue;
  const m=[...L[a]].filter(k=>!L[b].has(k));
  const x=[...L[b]].filter(k=>!L[a].has(k));
  if(m.length){ bad++; console.log('  in '+a+' but missing from '+b+': '+m.join(', ')); }
  if(x.length){ bad++; console.log('  in '+b+' but missing from '+a+': '+x.join(', ')); }
}
console.log(bad? 'PARITY: FAIL' : 'PARITY: OK - all three key sets identical');
"
```

Expected output when healthy:

```
en: 394 keys, JSON valid
ar: 394 keys, JSON valid
fr: 394 keys, JSON valid
PARITY: OK - all three key sets identical
```

It walks nested objects, so it catches a key missing at any depth. Worth running before every commit that touches a locale file — and it's a good pre-commit hook candidate.

---

## How to Add Translations

### Step 1: Add to English (en/common.json)
```json
"newKey": "English text here"
```

### Step 2: Add to Arabic (ar/common.json)
```json
"newKey": "النص العربي هنا"
```

### Step 3: Add to French (fr/common.json)
```json
"newKey": "Texte français ici"
```

### Step 4: Update Component
```typescript
// Before:
<div>Hardcoded Text</div>

// After:
<div>{t('section.newKey')}</div>
```

---

## Quick Reference

### Files to Update
1. `client/public/locales/en/common.json` - English translations
2. `client/public/locales/ar/common.json` - Arabic translations
3. `client/public/locales/fr/common.json` - French translations
4. `client/app/cart/page.tsx` - Cart page (desktop **and** mobile summaries)
5. `client/app/HomeClient.tsx` - Home page component
6. `client/components/product/ProductActions.tsx` - Product actions component
7. `client/components/product/ProductDetailClient.tsx` - needs hook added
8. `client/components/product/ProductGallery.tsx` - needs hook added

### Testing Language Switch
- English: Click language switcher, select 🇬🇧
- Arabic: Click language switcher, select 🇸🇦 (should switch to RTL)
- French: Click language switcher, select 🇫🇷

---

Last Updated: 2026-09-11
Status: Phases 1 and 2 done — cart page and home page fully translated, locale files at parity (466 keys × 3), `tsc` and `next lint` clean. Phase 3 (product detail) not started. Outstanding human tasks: native review of the Phase 2 Arabic/French prose, and a browser pass in all three languages including Arabic RTL.
