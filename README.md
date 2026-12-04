# ZunoTech Innovation Challenge – Official Hackathon Platform

Official hackathon web platform for **ZunoTech Software Solutions**, built for `https://hackathon.zunotechsoftware.com`.

## Architecture & Stack

- **Frontend (`frontend/`)**: React 19, Vite, JavaScript, Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`) with lazy loading and WebGL fallback, Framer Motion, Lucide React, and custom CSS variables (no Tailwind CSS).
- **Backend (`backend/`)**: Node.js, Express.js, MySQL / TiDB Cloud Serverless (`mysql2` with TLS), JWT (separate secrets for Participant & Admin roles), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `zod`, `multer` 2.x with magic-byte validation, Razorpay server-side order/signature/webhook verification, and `nodemailer`.
- **File Storage**: S3 / Cloudflare R2 (`STORAGE_DRIVER=s3`) or private server directory (`STORAGE_DRIVER=local`), served exclusively via authenticated download endpoints.

---

## Local Development Setup

### 1. Database Setup (MySQL 8.0+ or TiDB Cloud)
1. Copy `backend/.env.example` to `backend/.env` and configure `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, JWT secrets, and Razorpay test keys (`rzp_test_...`).
2. Run schema migrations and initial seed:
```bash
cd backend
npm install
npm run migrate
npm run seed
```

### 2. Start Backend API
```bash
cd backend
npm run dev
```
API listens on `http://localhost:5000`.

### 3. Start Frontend
1. Copy `frontend/.env.example` to `frontend/.env` (`VITE_API_URL=http://localhost:5000/api`).
2. Run Vite dev server:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## Cloud Deployment: TiDB Cloud + Render + Vercel

### Step 1: Database on TiDB Cloud Serverless (Free Tier)
1. Create a **TiDB Cloud Serverless** cluster in a region close to your Render service (e.g., Singapore / Mumbai / AWS `ap-southeast-1`).
2. Note your TiDB connection details:
   - `DB_HOST`: e.g. `gateway01.<region>.prod.aws.tidbcloud.com`
   - `DB_PORT`: `4000`
   - `DB_USER`: `<prefix>.root`
   - `DB_PASSWORD`: your TiDB cluster password
   - `DB_NAME`: `zunotech_hackathon`
   - `DB_SSL`: `true`
   - `DB_SSL_REJECT_UNAUTHORIZED`: `true`

### Step 2: File Storage (Important for Render)
Render's local filesystem is ephemeral and resets on deploys/restarts. For production PPT/prototype uploads, configure an S3-compatible bucket (e.g., **Cloudflare R2** free 10 GB tier or **AWS S3**) and set `STORAGE_DRIVER=s3` along with `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY`.

### Step 3: Backend API on Render
1. Push this repository to GitHub/GitLab.
2. In Render, create a **New Web Service** (or import the root [render.yaml](file:///c:/Users/ASUS/Desktop/ZunoTech_Hackathon/render.yaml) Blueprint):
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm run start:render` (idempotently runs `migrate.js` + `seed.js` against TiDB before starting Express!)
   - **Health Check Path**: `/api/health`
3. Set all environment variables (`APP_ORIGIN=https://hackathon.zunotechsoftware.com`, `PUBLIC_URL=https://hackathon.zunotechsoftware.com`, TiDB vars, strong `JWT_ADMIN_SECRET` & `JWT_PARTICIPANT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, Razorpay keys, S3/R2 vars, and SMTP vars).
4. Optional Custom API Subdomain: Map `api.hackathon.zunotechsoftware.com` in Render **Custom Domains** and add the CNAME record in your DNS provider.

### Step 4: Frontend on Vercel
1. In Vercel, import the repository and set:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
2. Add Environment Variable in Vercel:
   - `VITE_API_URL=https://api.hackathon.zunotechsoftware.com/api` (or `https://<your-render-service>.onrender.com/api`)
3. [frontend/vercel.json](file:///c:/Users/ASUS/Desktop/ZunoTech_Hackathon/frontend/vercel.json) handles SPA routing (`/register`, `/dashboard`, `/admin`, `/policies/*`) and security headers automatically.
4. In Vercel **Project Settings → Domains**, add `hackathon.zunotechsoftware.com` and configure the `CNAME` record in your DNS provider.

### Step 5: Razorpay Webhook Configuration
In the Razorpay Dashboard (**Developers → Webhooks**):
- Webhook URL: `https://api.hackathon.zunotechsoftware.com/api/webhooks/razorpay` (or your Render URL + `/api/webhooks/razorpay`)
- Secret: must match `RAZORPAY_WEBHOOK_SECRET` in Render
- Active Events: `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`

---

## Testing & Verification

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Lint & Production Build
```bash
cd frontend
npm run lint
npm run build
```
