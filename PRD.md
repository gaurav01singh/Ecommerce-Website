# Product Requirements Document (`PRD.md`)

## 1. Customer Storefront (`/client`)

### 1.1 Home Page
- **Dynamic Header:** Displays logo fetched from SiteSettings API, category navigation menu, slide-out category drawer, and live search bar (navigates to filtered listing).
- **Hero Slider:** Fetches active slides from `/api/slides`.
- **Category Strip:** Displays all categories with image + name; clicking routes to `/products?category=<slug>`.
- **Popular Products:** Tabbed filter bar by category; clicking a tab fetches/filters products for that category without page reload.
- **Promotional Banners:** Two distinct dynamic banner sections (`bannerSet1`, `bannerSet2`) controlled from Admin.
- **Blog Section:** Displays latest blog cards (thumbnail, title, excerpt, date) with a blog detail modal/page.

### 1.2 Product Listing Page (`/products`)
- **Sidebar Filters:**
  - Multi-select Category checkboxes (combinable, e.g., Fashion + Electronics; unchecking updates results immediately).
  - Price Range slider (min/max).
  - Rating filter (4★ & up, 3★ & up, etc.).
- **Sorting & Search:** Sort by Featured, Price Low-High, Price High-Low, Rating; supports `?search=` query param.

### 1.3 Product Detail Page (`/product/:id`)
- Interactive image gallery with zoom-on-hover.
- Displays title, brand/category, description, old price, current price, discount %, and available stock count.
- Size selector (required before adding to cart if product has sizes).
- Actions: Add to Cart, Add/Remove Wishlist.
- Reviews: List of existing reviews + form for authenticated users to submit a 1–5 star rating and comment.

### 1.4 Authentication & Account
- **Register:** Name, Email, Password → creates unverified user → emails 6-digit OTP → redirects to `/verify-otp`.
- **OTP Verification:** Validates 6-digit code (with "Resend OTP" cooldown) → marks email verified → allows login.
- **Login:** Email/Password OR Google OAuth button.
- **Account Pages:**
  - `/my-account/addresses`: Add new address (label: Home/Office, full address, landmark, city, pincode, phone), edit existing, delete, set default.
  - `/my-list`: Wishlist items with quick "Move to Cart" and remove buttons.
  - `/my-orders`: List of placed orders showing items, total, payment method, and real-time order status badge.

### 1.5 Cart & Checkout
- **Cart (`/cart`):** Displays added items, allows changing **size** and **quantity** inline, removing items, and shows subtotal/shipping/total.
- **Checkout (`/checkout`):**
  - Step 1: Select or add a delivery address.
  - Step 2: Choose Payment Method:
    1. **Razorpay** (opens Razorpay checkout modal in test mode, verifies signature on backend).
    2. **PayPal** (PayPal Smart Buttons in sandbox mode, captures order on backend).
    3. **Cash on Delivery (COD)** (places order directly with `paymentStatus: 'COD_PENDING'`).
  - Step 3: Order Confirmation screen + clears user's cart + creates Order record.

---

## 2. Admin Panel (`/admin`)

### 2.1 Dashboard (`/`)
- 4 KPI Cards: Total Users, Total Orders, Total Products, Total Categories.
- Product Quick-Management Table: Search, filter by category, single delete, and **multi-select bulk delete**.
- Recent Orders Table with quick status dropdown.
- Analytics Charts: Monthly **Total Sales** bar/area chart and **Total Users** growth chart.

### 2.2 Management Modules
- **Home Slides (`/slides`):** Upload new slide image + optional link/title; list and delete slides.
- **Categories (`/categories`):** Create category (name + image upload), edit, delete.
- **Products (`/products`):** Create/Edit product (name, description, category, oldPrice, price, stock, sizes array, multi-image upload, isFeatured), search, filter, single & bulk delete.
- **Users (`/users`):** Read-only searchable table of registered users (name, email, verified badge, join date).
- **Orders (`/orders`):** View all orders with customer/address details and update status (`Pending` → `Confirmed` → `Shipped` → `Delivered`). Changes must immediately reflect in Customer's `My Orders`.
- **Banners (`/banners`):** Manage Banner Set 1 and Banner Set 2 (upload image, title, target link, banner slot).
- **Blogs (`/blogs`):** Create, edit, and delete blog posts (title, cover image, content).
- **Logo / Site Settings (`/settings`):** Upload and update the storefront logo dynamically.

