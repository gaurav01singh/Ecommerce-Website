# Design System & Visual Theme (`DESIGN.md`)

## 1. Brand Aesthetic
- **Vibe:** Crisp, conversion-focused modern retail (inspired by Zara/ASOS clarity + Stripe-grade Admin Dashboard).
- **Layout Philosophy:** High-contrast typography, generous whitespace on product cards, subtle borders over heavy drop shadows, and smooth micro-interactions (image hover zoom, slide-over cart/category drawers).

## 2. Color Palette (Tailwind / CSS Variables)

### Storefront Theme (Light Mode Default)
- **Primary Brand Accent:** `#E11D48` (Rose 600 — CTAs, active badges, sale tags, Add to Cart)
- **Primary Hover:** `#BE123C` (Rose 700)
- **Secondary / Dark Ink:** `#0F172A` (Slate 900 — headings, primary nav, footer background)
- **Body Text:** `#334155` (Slate 700)
- **Muted Text:** `#64748B` (Slate 500 — old prices, metadata, breadcrumbs)
- **Page Background:** `#FFFFFF` (Pure White)
- **Surface / Card Subtle BG:** `#F8FAFC` (Slate 50 — product image frames, filter sidebar)
- **Borders:** `#E2E8F0` (Slate 200)
- **Success / In Stock:** `#10B981` (Emerald 500)
- **Warning / Rating Star:** `#F59E0B` (Amber 500)
- **Destructive / Discount:** `#EF4444` (Red 500)

### Admin Dashboard Theme
- **Sidebar Background:** `#0F172A` (Slate 900) with `#94A3B8` inactive links and `#FFFFFF` + `#E11D48` left indicator for active links
- **Main Canvas Background:** `#F1F5F9` (Slate 100)
- **Card / Table Surface:** `#FFFFFF` with `1px solid #E2E8F0` border and `rounded-xl`
- **Status Pills:**
  - `Pending`: Amber (`bg-amber-50 text-amber-700 border-amber-200`)
  - `Confirmed`: Blue (`bg-blue-50 text-blue-700 border-blue-200`)
  - `Delivered`: Emerald (`bg-emerald-50 text-emerald-700 border-emerald-200`)
  - `Cancelled`: Red (`bg-red-50 text-red-700 border-red-200`)

## 3. Typography
- **Display / Headings:** `Plus Jakarta Sans` (Weights: 600, 700, 800)
- **Body / UI:** `Inter` (Weights: 400, 500, 600)
- **Prices & Numeric KPIs:** `tabular-nums` enabled so prices and dashboard counters align cleanly.

## 4. Key Component Specifications
- **Header:** Sticky (`top-0 z-40`), white with `backdrop-blur-md bg-white/90`, bottom border `#E2E8F0`. Left: Category Drawer trigger + Dynamic Logo. Center: Rounded-full Search Bar. Right: Account, Wishlist (badge count), Cart (badge count).
- **Hero Slider:** Full-width rounded-2xl container (`aspect-[21/9]` desktop, `aspect-[16/10]` mobile), autoplay with subtle dot indicators and glassmorphic prev/next arrows.
- **Product Card:**
  - `aspect-[3/4]` image container with `overflow-hidden bg-slate-50 rounded-xl`.
  - Hovering scales image `scale-105` smoothly (`duration-300`) and reveals quick-action icons (Wishlist heart, Quick Zoom).
  - Below image: Category label (11px uppercase muted), 2-line clamped title, star rating row, bold current price + muted strikethrough old price, full-width "Add to Cart" button on hover/bottom.
- **Product Detail Page (PDP):**
  - 2-column grid (`55%` image gallery with interactive lens/hover zoom + thumbnail strip, `45%` sticky product info panel).
  - Clear size pills (`S`, `M`, `L`, `XL` or variant chips), stock indicator pill, quantity stepper, primary "Add to Cart" + secondary "Add to Wishlist" buttons.
  - Tabbed bottom section: Description | Customer Reviews (star distribution + review form).
- **Admin Data Tables:** Sticky header row, checkbox column for bulk select/delete, inline search + category filter bar, pagination footer, and confirmation modal before any delete action.

## 5. Responsive Breakpoints
- **Mobile (`< 640px`):** 2-column product grid, slide-out filter drawer on PLP, collapsible sidebar drawer in Admin.
- **Tablet (`640px–1024px`):** 3-column product grid.
- **Desktop (`> 1024px`):** 4-column product grid (5-column on wide home carousels), persistent 260px sidebar in Admin.
