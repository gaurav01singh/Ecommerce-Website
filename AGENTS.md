# Project Rules & Engineering Standards

## Tech Stack (Strict)
- **Frontend (Storefront & Admin):** React 19 + Vite + Tailwind CSS v4 + React Router + Axios + Lucide React + Recharts (for Admin charts)
- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **Auth:** JWT (Access + Refresh tokens in HTTP-only cookies) + Email OTP (Nodemailer) + Google OAuth
- **Media:** Cloudinary for all image uploads (products, slides, banners, blogs, logo)
- **Payments:** Razorpay, PayPal, and Cash on Delivery (COD)

## Monorepo Layout
- `/client` — Customer-facing e-commerce storefront (Vite + React)
- `/admin` — Admin dashboard (Vite + React)
- `/server` — Express REST API + Mongoose models

## Non-Negotiable Rules
1. **Plan First:** Before modifying or creating more than 3 files, outline the file list and API contract.
2. **Design Fidelity:** Always follow `DESIGN.md` for colors, spacing, typography, and component states. Never use generic unstyled HTML elements.
3. **No Hardcoded Data:** Every homepage section (slides, categories, banners, products, blogs, logo) must be fetched from `/server` APIs. Provide a seed script (`server/seed.js`) for sample data.
4. **Validation & Error Handling:** Validate all API inputs (using Zod or Express middleware), return consistent JSON `{ success, message, data }`, and show toast notifications on the frontend for every mutation.
5. **Security:** Never hardcode secrets or API keys. Use `.env.example` files in `/server`, `/client`, and `/admin`. Hash passwords with `bcrypt` and expire OTPs after 10 minutes.
6. **Verify Before Done:** After finishing any phase, run `npm run build` in the affected app(s) and fix all console/lint/build errors before reporting completion.
