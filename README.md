# Lama Bakery

Online shop for Lama Bakery, Gwalior.

| Folder | What it is | Run locally |
|---|---|---|
| [website](website) | React + Vite storefront and admin pages | `npm install` then `npm run dev` |
| [backend](backend) | Node.js + Express API with PostgreSQL | `npm install` then `npm run dev` |

See [backend/README.md](backend/README.md) for settings, database setup, WhatsApp and online payment.

## Hosting on Vercel

Two projects from this repository, each with its own **Root Directory**.

**API** (Root Directory `backend`): set `NODE_ENV=production`, `postgresql_api` (database connection string), `JWT_SECRET` (32+ random characters), `FIREBASE_PROJECT_ID` and `CLIENT_URL` (the website address). Add the SMTP, Razorpay and WhatsApp settings when available.

**Website** (Root Directory `website`): set `VITE_API_URL` to `https://<api-address>/api/v1`.

Add the website's domain under Firebase Authentication > Settings > Authorized domains, or Google sign-in will not work there.
