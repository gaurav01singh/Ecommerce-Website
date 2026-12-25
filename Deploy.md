Here is a step-by-step guide you can send directly to **Gaurav Kumar Singh** for his **Vercel Dashboard** (`vercel.com` → team `gaurav-kumar-singhs-projects-0b6e8077`):

---

### 1. Backend API Project (`ecommerce-website`)

* **Live URL:** `https://ecommerce-website-beta-inky.vercel.app`
* **Where to go:** Vercel Dashboard → **`ecommerce-website`** → **Settings**
  * **General → Root Directory:** Keep as `.` (repo root — uses [vercel.json](file:///home/ahmad10raza/Documents/Mastering/Ecommerce-Website/vercel.json) pointing to `server/server.js`).
  * **Environment Variables** (Settings → Environment Variables):
    * `MONGO_URL` = `mongodb+srv://Gaurav:<password>@cluster0.yicvjtb.mongodb.net/ecommerce`
    * `JWT_ACCESS_SECRET` = `<strong-random-secret>`
    * `JWT_REFRESH_SECRET` = `<strong-random-secret>`
    * `CLIENT_URL` = `<your-shopyshop-public-url>` *(e.g. `https://<shopyshop-domain>.vercel.app` — needed for CORS)*
    * `ADMIN_URL` = `<your-admin-public-url>` *(e.g. `https://<admin-domain>.vercel.app` — needed for CORS)*
    * *(Optional for production media/email/payments)*: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `GOOGLE_CLIENT_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE`
  * **Deployment Protection:** Settings → Deployment Protection → ensure **Vercel Authentication** is **Disabled** (currently public and returning `200 OK`).

---

### 2. Frontend Storefront Project (`shopyshop`)

* **Where to go:** Vercel Dashboard → **`shopyshop`** → **Settings**
  1. **General → Root Directory:** `client`
  2. **Build & Development Settings:** Uses [client/vercel.json](file:///home/ahmad10raza/Documents/Mastering/Ecommerce-Website/client/vercel.json) (`Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
  3. **Deployment Protection (Required so normal users can open it):**
     * Go to **Settings → Deployment Protection** → **Disable** *Vercel Authentication* (and save).
  4. **Environment Variables** (Settings → Environment Variables):
     * `VITE_API_BASE_URL` = `https://ecommerce-website-beta-inky.vercel.app/api/v1`
     * `VITE_ADMIN_URL` = `<your-admin-public-url>` *(powers the `Admin Panel` button in the header)*
     * *(Optional)*: `VITE_GOOGLE_CLIENT_ID`, `VITE_RAZORPAY_KEY_ID`, `VITE_PAYPAL_CLIENT_ID`
  5. **Find / Set Public URL:**
     * Go to **Settings → Domains** to see (or customize) the public `https://<shopyshop-domain>.vercel.app` URL.
  6. **Redeploy:** Go to **Deployments** → click **`...`** on the latest deployment → **Redeploy** (so the new `VITE_*` env vars are baked into the Vite build).

---

### 3. Admin Panel Project (New 3rd Vercel Project)

* **Where to go:** Vercel Dashboard → **Add New → Project** → Import **`gaurav01singh/Ecommerce-Website`**
  1. **Project Name:** e.g. `shopyshop-admin`
  2. **Root Directory:** `admin`
  3. **Framework Preset:** `Vite` (`Build Command: npm run build`, `Output Directory: dist`)
  4. **Environment Variables:**
     * `VITE_API_BASE_URL` = `https://ecommerce-website-beta-inky.vercel.app/api/v1`
     * `VITE_CLIENT_URL` = `<your-shopyshop-public-url>` *(powers the `View Storefront` link in the Admin sidebar)*
  5. Click **Deploy**, then copy the generated `https://<admin-domain>.vercel.app` URL.

---

### 4. Final Sync (After All 3 URLs Are Ready)

1. Update `CLIENT_URL` and `ADMIN_URL` in **`ecommerce-website`** → **Settings → Environment Variables** and **Redeploy** `ecommerce-website` so CORS allows both live frontends.
2. On GitHub (`https://github.com/gaurav01singh/Ecommerce-Website`), click the gear icon next to **About** and update **Website** from the old 404 link to your public `shopyshop` Storefront URL.
