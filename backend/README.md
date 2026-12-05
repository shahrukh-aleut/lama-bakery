# Lama Bakery — Backend

Production-ready REST backend for the **Lama Bakery** e-commerce and admin management system.

- **Runtime:** Node.js (>=18)
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Sequelize
- **Auth:** Email OTP / Google for customers, password (bcrypt) for admin, single JWT (no refresh tokens)
- **Validation:** Zod
- **Docs:** Swagger / OpenAPI 3
- **Payments:** Razorpay + COD
- **Uploads:** Multer, stored in PostgreSQL
- **Email:** Nodemailer / SMTP
- **Logging:** Winston
- **Tests:** Jest + Supertest

## Key business decisions

- **Single JWT** — one token for both customers and admins. No access/refresh split, no refresh-token table.
- **Two categories only** — `CAKES` and `ACCESSORIES`. No category table, no category CRUD.
  - Cakes are sold as **1, 2 and 3 Pound** variants, each with its own price. `weight_grams` stores 454, 907 and 1361.
  - Accessories use a single **price** on the product and a purchase **quantity**.
- **No inventory / stock module.** Availability is controlled purely by `is_active` flags on products and cake variants. No stock fields, no stock deduction, no low-stock alerts.

## Project structure

```
backend/
├── server.js                # entry point (connects DB, starts server)
├── .sequelizerc
├── src/
│   ├── app.js               # express app (helmet, cors, routes, errors)
│   ├── config/              # env, database, jwt, cloudinary, razorpay, swagger
│   ├── models/              # Sequelize models + index.js (associations)
│   ├── migrations/          # schema migrations
│   ├── seeders/             # admin, products, coupons
│   ├── controllers/         # HTTP handlers
│   ├── services/            # business logic
│   ├── routes/              # route definitions (index mounts under /api/v1)
│   ├── middlewares/         # auth, authorize, validate, errorHandler, rateLimiter, upload
│   ├── validators/          # Zod schemas
│   ├── docs/openapi.js      # OpenAPI 3 spec
│   └── utils/               # ApiError, ApiResponse, logger, helpers
├── tests/                   # unit + gated integration tests
└── package.json
```

## Getting started

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in your values (PostgreSQL, JWT secret, Razorpay, Cloudinary, SMTP, Firebase project id).

### 3. Create the database

```bash
createdb lama_bakery        # or use your Postgres GUI
```

### 4. Run migrations and seeders

```bash
npm run migrate
npm run seed                # creates admin user, demo products, coupons
```

The admin account is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` (the password needs at least 12 characters). To change it later, edit `ADMIN_PASSWORD` and run `npm run admin:password`.

### 5. Start the server

```bash
npm run dev                 # development with nodemon
npm start                   # production
```

- API base: `http://localhost:5000/api/v1`
- Swagger UI: `http://localhost:5000/api-docs`
- Health check: `http://localhost:5000/health`

## Products and photos

Photos are stored in the database: bytes in `product_image_files`, one row per `product_images` entry, served from `http://localhost:5000/images/db/<id>`. There is no image folder: a database backup includes every photo.

```bash
npm run seed:admin          # admin account
```

Add products and upload their photos at `/admin/products` on the website. Use `npm run seed` only if you also want the demo products (without photos) and demo coupons.

## Switching on WhatsApp order messages

The code is ready and stays off until the two keys are set.

1. In Meta for Developers, create an app with the WhatsApp product, add a phone number and a payment method.
2. Create a permanent (system user) access token.
3. Create **Utility** templates and wait for approval. Body variables, in order:
   - `order_confirmation`: {{1}} name, {{2}} order number, {{3}} total in rupees.
     Example: `Namaste {{1}}, aapka order {{2}} mil gaya hai. Total amount Rs {{3}} hai. Dhanyavaad, Lama Bakery.`
   - Optional status template: {{1}} name, {{2}} order number, {{3}} new status.
     Example: `Namaste {{1}}, aapke order {{2}} ka status ab {{3}} hai. Lama Bakery.`
4. Fill `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` (and `WHATSAPP_STATUS_TEMPLATE` if used). `WHATSAPP_TEMPLATE_LANGUAGE` must match the language chosen for the template.
5. Restart the backend. Checkout then shows a "WhatsApp updates" tick; messages go only to customers who tick it.

Failures are written to the log and never block an order.

## Switching on online payment (Razorpay)

1. Get the API **Key Id** and **Key Secret** from the Razorpay dashboard (use test keys first).
2. Set automatic payment capture in the dashboard.
3. Add a webhook to `https://<your-domain>/api/v1/webhooks/razorpay` for the events `payment.captured` and `order.paid`, with a secret you choose.
4. Fill `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`, then restart the backend.

Checkout then offers online payment next to cash. Cancelling a paid order from the admin page refunds it; customers cannot cancel a paid order themselves. The webhook needs a public address, so it does not reach `localhost`.

## API overview

All endpoints are under `/api/v1`. See Swagger UI for the full reference.

### Public
- `POST /auth/otp/request`, `POST /auth/otp/verify`, `POST /auth/google`
- `GET /products`, `GET /products/categories`, `GET /products/:slug`
- `POST /webhooks/razorpay`

### Customer (Bearer token, role CUSTOMER)
- `GET/PUT /customer/profile`
- `GET/POST/PUT/DELETE /customer/addresses`
- `GET/POST /customer/orders`, `GET /customer/orders/:id`, `POST /customer/orders/:id/cancel`
- `GET /cart`, `POST /cart/items`, `PUT/DELETE /cart/items/:id`, `DELETE /cart/clear`
- `GET/POST/DELETE /wishlist`
- `POST /coupons/validate`
- `POST /customer/payments/razorpay/create-order`, `POST /customer/payments/razorpay/verify`
- `GET /customer/notifications`

### Admin (Bearer token, role ADMIN)
- `POST /admin/auth/login`, `POST /admin/auth/forgot-password`, `POST /admin/auth/reset-password`, `POST /admin/auth/change-password`
- `GET /admin/dashboard/{overview,sales,revenue,top-products,top-categories,recent-orders}`
- `GET /admin/customers`, `GET /admin/customers/:id`, `PATCH /admin/customers/:id/status`
- `GET/POST/PUT/DELETE /admin/products`, `POST /admin/products/:id/images`, `POST /admin/products/:id/variants`, `PUT/DELETE /admin/products/variants/:variantId`
- `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status`
- `GET /admin/payments`, `POST /admin/payments/:id/refund`
- `GET/POST/PUT/DELETE /admin/coupons`
- `GET /admin/activity-logs`

## Authentication

### Customers: passwordless (email OTP)

No customer password is ever stored. The database rejects a password on any non-admin row.

1. `POST /auth/otp/request` with `{ "email": "name@gmail.com" }`
2. `POST /auth/otp/verify` with `{ "email": "name@gmail.com", "otp": "123456", "name": "Optional" }` returns `{ token, user, isNewUser }`. The account is created on first login.

OTP rules: 6 digits, valid 10 minutes, single use, 5 wrong attempts, 60 second resend cooldown, 5 sends per email per hour. Only a keyed hash of the code is stored.

Google sign-in is also available to customers, through Firebase Authentication. The website runs the Firebase Google popup and posts the Firebase ID token to `POST /auth/google` as `{ "idToken": "..." }`. Set `FIREBASE_PROJECT_ID` in `.env` to the same project the website uses, and enable the Google provider in the Firebase console.

### Admin: email and password

`POST /admin/auth/login`. Passwords are stored as bcrypt hashes. Admins cannot sign in through OTP or Google.

### Sending OTP emails through Gmail

Turn on 2-Step Verification for the sending Google account, create an App Password, then set in `.env`:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=yourshop@gmail.com
SMTP_PASSWORD=your_16_character_app_password
MAIL_FROM="Lama Bakery <yourshop@gmail.com>"
```

With SMTP unset and `NODE_ENV=development`, the OTP is printed in the server log. In production the request fails instead.

### Token

A single JWT is returned on login (customer or admin). Send it on protected requests:

```
Authorization: Bearer <token>
```

Token payload: `{ userId, role }`, signed with `JWT_SECRET`, `expiresIn` from `JWT_EXPIRES_IN`.

## Orders & payments

Checkout flow: cart → choose DELIVERY/PICKUP → (address for delivery) → payment method → server recalculates prices/totals → order created → Razorpay verification (signature) or COD.

- Prices, discounts, stock-equivalent availability and payment status are always computed/validated on the server; client input is never trusted.
- Payment verification checks the Razorpay HMAC signature; webhooks verify the raw-body signature and are processed idempotently.

## Testing

```bash
npm test                    # unit tests (no DB required)
RUN_DB_TESTS=true npm test  # also runs integration tests (requires Postgres)
```

## Deployment notes

- Set `NODE_ENV=production`, use strong `JWT_SECRET`, `COOKIE_SECRET`, and DB credentials.
- Enable TLS (`DB_SSL=true`) for managed Postgres.
- Configure real SMTP, Cloudinary, Razorpay, and Firebase settings.
- Put the app behind HTTPS; the server sets `trust proxy` for correct rate limiting.
- Run migrations as a release step; never edit the production schema by hand.

## Scripts

| Script | Description |
|---|---|
| `npm start` | Start server |
| `npm run dev` | Start with nodemon |
| `npm run migrate` | Run migrations |
| `npm run migrate:undo` | Revert all migrations |
| `npm run seed` | Run seeders |
| `npm run db:setup` | Migrate + seed |
| `npm test` | Run Jest tests |