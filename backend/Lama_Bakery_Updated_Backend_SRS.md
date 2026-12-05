# LAMA BAKERY
# Complete Backend Development Requirement Document

**Project:** Lama Bakery – E-commerce Website & Admin Management System  
**Document Type:** Backend Software Requirements Specification (SRS) + Technical Architecture  
**Backend:** Node.js + Express.js  
**Database:** PostgreSQL  
**ORM:** Sequelize  
**Authentication:** JWT + bcrypt  
**API Architecture:** REST API  
**API Documentation:** Swagger / OpenAPI

---

# 1. Project Overview

Lama Bakery is an e-commerce platform designed to sell bakery products, cakes and other food items online.

The system will have two main interfaces:

1. **Customer Website:** Customers can register, log in, browse bakery products, search and filter products, add products to their cart, manage their wishlist, place orders and view their own order history. Customers do not get a live order-tracking feature.
2. **Admin Panel:** Administrators can manage products, predefined product categories through product forms, stock, customers, orders, payments, coupons, sales reports and business analytics. There is no separate Category Management Module.

The backend must provide secure authentication, authorization, database management, inventory control, order processing and payment integration.

# 2. Technology Stack

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Backend Framework | Express.js |
| Database | PostgreSQL |
| ORM | Sequelize |
| Authentication | JWT |
| Password Hashing | bcrypt |
| API Architecture | REST API |
| API Documentation | Swagger / OpenAPI |
| Request Validation | Zod / Joi |
| Security | Helmet, CORS, Rate Limiting |
| File Upload | Multer |
| Image Storage | Cloudinary |
| Email Service | Nodemailer / SMTP |
| Google Authentication | Google OAuth 2.0 |
| Payment Gateway | Razorpay |
| WhatsApp | WhatsApp Cloud API |
| Logging | Winston |
| Environment | dotenv |

# 3. User Roles & Permissions

The system will support role-based access control (RBAC).

### 3.1 Admin

Admin has complete access to the management system.

Permissions:
- Access admin dashboard.
- Manage products and select from predefined product categories while creating or editing a product.
- Manage inventory and stock.
- Manage all customer orders.
- Manage customers.
- View and verify payment records.
- Create and manage coupons.
- View sales reports and analytics.
- Manage order statuses.
- Manage delivery information.

### 3.2 Customer

Customers can access only their own account and shopping information.

Permissions:
- Register and log in.
- Browse products and categories.
- Search and filter products.
- View product details.
- Add products to cart.
- Add products to wishlist.
- Place orders.
- Make online payments or choose COD.
- View their own order history.
- Update their profile and delivery addresses.
- View their own order history and order details. A separate customer-facing live order-tracking feature is not included.

**Important:** Customers must never access admin APIs or other customers' private information.

# 4. Authentication & Authorization System

Authentication must be implemented securely using JWT and bcrypt.

## 4.1 Customer Registration

Registration fields:

- Full Name
- Email Address
- Mobile Number
- Password
- Confirm Password

Backend process:

1. Receive registration request.
2. Validate all required fields.
3. Check whether the email already exists.
4. Validate password strength.
5. Hash the password using bcrypt.
6. Store customer details in PostgreSQL.
7. Generate an email verification token.
8. Send an email verification link.
9. Activate the account after successful verification.

API:

`POST /api/v1/auth/register`

Example request:

```json
{
  "name": "John Doe",
  "email": "john@gmail.com",
  "phone": "9876543210",
  "password": "StrongPassword@123"
}
```

Example response:

```json
{
  "success": true,
  "message": "Registration successful. Please verify your email."
}
```

## 4.2 Customer Login

Customers can log in using email and password.

API:

`POST /api/v1/auth/login`

Backend process:

1. Validate email and password.
2. Find the user in PostgreSQL.
3. Verify the password using bcrypt.compare().
4. Check account status and email verification.
5. Generate one standard JWT.
6. Return the JWT and safe user information.

## 4.3 Admin Login

API:

`POST /api/v1/admin/auth/login`

Admin authentication must be separate from customer registration.

Security requirements:

- Admin accounts must be created through a secure admin provisioning process.
- Never allow public admin registration.
- Admin password must be hashed using bcrypt.
- Apply login rate limiting.
- Use secure session/token management.
- Log admin login activity.
- Support account locking after repeated failed attempts.
- Enforce ADMIN role on every admin endpoint.

## 4.4 Google Login

Use Google OAuth 2.0 for customer authentication.

API:

`POST /api/v1/auth/google`

Process:

1. Customer selects Continue with Google.
2. Frontend obtains a Google ID token.
3. Backend verifies the ID token using Google's authentication library.
4. Validate token audience, issuer and expiration.
5. Retrieve verified Google account information.
6. Find an existing customer by Google ID or verified email.
7. Create a new customer if necessary.
8. Generate one application JWT.
9. Return the customer authentication response.

Do not trust Google profile information directly from the frontend without server-side token verification.

## 4.5 JWT Authentication – Single Token

Use one standard JWT for both customer and admin authentication. Do not implement separate access tokens and refresh tokens.

**JWT Token**
- Generate one signed JWT after successful customer or admin login.
- Include the authenticated user's ID and role in the token payload.
- Use a configurable expiration time, for example `7d`, based on the business security policy.
- Send the token to the frontend in the login response.
- The frontend sends it with protected API requests using `Authorization: Bearer <token>`.
- Backend middleware verifies the signature, issuer, audience and expiration on every protected request.
- When the token expires, the user must log in again to receive a new JWT.
- Keep the JWT signing secret only in backend environment variables. Never expose it to the frontend.

Example:

```javascript
const token = jwt.sign(
  {
    userId: user.id,
    role: user.role
  },
  process.env.JWT_SECRET,
  {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    issuer: "lama-bakery",
    audience: "lama-bakery-api"
  }
);
```

**Token handling requirements**
- Use HTTPS in production.
- Prefer secure, HttpOnly, SameSite cookies for browser-based sessions, with appropriate CSRF protection; if the application uses Bearer headers, protect token storage against XSS and never expose the signing secret.
- Do not store passwords or JWT secrets in the browser.
- Return only the JWT and safe user profile fields; never return password hashes.
- Enforce ADMIN role on every admin endpoint and CUSTOMER ownership checks on customer endpoints.
- Provide a logout endpoint or client-side logout flow that clears the stored token. With a stateless single-JWT design, logout does not invalidate a copied token before its expiry unless a server-side denylist is deliberately added.

## 4.6 Password Hashing

Use bcrypt with an appropriate work factor (for example, 12 rounds, benchmarked on the production server).

Example:

```javascript
const bcrypt = require("bcrypt");

const saltRounds = 12;

const hashedPassword = await bcrypt.hash(
  password,
  saltRounds
);
```

Password verification:

```javascript
const isValid = await bcrypt.compare(
  enteredPassword,
  user.password
);
```

Security rules:

- Never store plain-text passwords.
- Never return password hashes in API responses.
- Never log passwords.
- Never send passwords through email.
- Use password reset tokens with expiration.
- Invalidate existing sessions when a password is reset.
- Validate password strength on the backend.

# 5. Customer Management Module

Admin can manage customer accounts.

Features:

- View all customers.
- Search customers by name, email or phone.
- View individual customer profiles.
- View customer order history.
- View total orders and purchase amounts.
- Activate or deactivate accounts.
- View customer registration date.

APIs:

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/admin/customers | Get all customers |
| GET | /api/v1/admin/customers/:id | Customer details |
| PATCH | /api/v1/admin/customers/:id/status | Update account status |
| GET | /api/v1/admin/customers/:id/orders | Customer order history |
| GET | /api/v1/customer/profile | Get own profile |
| PUT | /api/v1/customer/profile | Update own profile |

# 6. Product Management Module

Admin can manage all bakery products.

## 6.1 Product Features

- Add new bakery products.
- Edit existing products.
- Delete or archive products.
- Upload multiple product images.
- Manage product names and descriptions.
- Select a category from the predefined bakery category list while adding or editing a product.
- Manage product availability.
- Manage featured products.
- Manage product weight variants in grams and kilograms.
- Set a separate selling price and stock quantity for each weight variant.
- Do not provide regular-price and discounted-price fields.
- Do not maintain ingredients or allergens.

**Predefined product categories**

Examples include Birthday Cakes, Wedding Cakes, Chocolate Cakes, Red Velvet Cakes, Pastries, Cupcakes, Cookies, Bread and Desserts. These values are maintained as application-level predefined options, not through a separate category CRUD module.

**Weight variant examples**

- 100 g
- 250 g
- 500 g
- 1 kg (stored as 1000 grams)

Each variant should have its own `weight_grams`, `price`, SKU (if required), availability and stock quantity. The frontend may display a friendly label such as `500 g`, while the database stores the numeric weight in grams.

**Product fields**

- Product ID
- Product Name
- Slug
- Description
- Category (predefined value)
- Product Images
- Product Status
- Featured Status
- Created Date
- Updated Date

**Product variant fields**

- Variant ID
- Product ID
- Weight in Grams
- Selling Price
- SKU (optional, unique when provided)
- Stock Quantity / Inventory Reference
- Variant Status
- Created Date
- Updated Date

The product's displayed price should come from its available weight variants. Do not calculate or display a sale price or discount.

APIs:

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/admin/products | Add product |
| GET | /api/v1/products | Get active products |
| GET | /api/v1/products/:slug | Product details |
| GET | /api/v1/admin/products | Admin product list |
| PUT | /api/v1/admin/products/:id | Update product |
| DELETE | /api/v1/admin/products/:id | Archive product |
| PATCH | /api/v1/admin/products/:id/status | Update product status |
| POST | /api/v1/admin/products/:id/images | Upload images |

Product deletion should generally use soft deletion to preserve historical order records.

# 7. Predefined Product Categories (No Separate Management Module)

Lama Bakery will not have a separate Category Management Module in the admin panel.

Categories are predefined application-level values. Admin users can select one of these values when creating or editing a product, but cannot create, edit or delete category records through separate category screens or APIs.

**Predefined category examples**
- Birthday Cakes
- Wedding Cakes
- Chocolate Cakes
- Red Velvet Cakes
- Pastries
- Cupcakes
- Cookies
- Bread
- Desserts

**Implementation requirements**
- Store the selected category as a validated category value on the product record (for example, a string or database enum).
- Validate category values against the predefined list on the backend.
- Provide category options to the frontend through product configuration or a read-only configuration endpoint if needed.
- Do not create a `categories` database table solely for CRUD management.
- Do not create category create, update or delete APIs.
- Do not show category management in the admin navigation or dashboard.
- Category-based product filtering and category labels on the customer website must continue to work.
- Best-selling category analytics may group products by their predefined category value.

# 8. Product Search & Filtering

Customers can search and filter bakery products.

Features:

- Search by product name.
- Search/filter by the product's predefined category value.
- Filter by minimum and maximum price.
- Filter by availability.
- Filter featured products.
- Sort by price low to high.
- Sort by price high to low.
- Sort by newest products.
- Pagination.

API:

`GET /api/v1/products`

Example:

```text
/api/v1/products?search=chocolate
&category=cakes
&minPrice=200
&maxPrice=1500
&sort=price_asc
&page=1
&limit=12
```

Backend requirements:

- Use parameterized queries.
- Validate pagination and sorting inputs.
- Add appropriate PostgreSQL indexes.
- Return total results and pagination metadata.

# 9. Shopping Cart Module

Customers can add products to their shopping cart.

Features:

- Add to cart.
- Update product quantity.
- Remove products.
- View cart.
- Clear cart.
- Calculate subtotal.
- Calculate discount.
- Calculate delivery charges.
- Calculate final amount.

APIs:

| Method | Endpoint |
|---|---|
| POST | /api/v1/cart/items |
| GET | /api/v1/cart |
| PUT | /api/v1/cart/items/:id |
| DELETE | /api/v1/cart/items/:id |
| DELETE | /api/v1/cart/clear |

Important backend rules:

- Validate product availability.
- Validate product quantity.
- Recalculate prices on the server.
- Never trust prices submitted by the frontend.
- Recheck stock during checkout.
- Use database transactions during order creation.

# 10. Wishlist Module

Customers can save their favourite products.

Features:

- Add product to wishlist.
- Remove product from wishlist.
- View wishlist.
- Prevent duplicate wishlist entries.
- Move wishlist products to cart.

APIs:

| Method | Endpoint |
|---|---|
| POST | /api/v1/wishlist/:productId |
| GET | /api/v1/wishlist |
| DELETE | /api/v1/wishlist/:productId |

# 11. Customer Profile & Address Management

Customer profile fields:

- Customer Name
- Email
- Phone Number
- Profile Image
- Registration Date

Address management (required for Delivery orders; optional/not required for Pickup orders):

- Full Name
- Mobile Number
- House / Building
- Street / Area
- City
- State
- Pincode
- Address Type (Home / Office / Other)
- Default Address

APIs:

| Method | Endpoint |
|---|---|
| GET | /api/v1/customer/profile |
| PUT | /api/v1/customer/profile |
| POST | /api/v1/customer/addresses |
| GET | /api/v1/customer/addresses |
| PUT | /api/v1/customer/addresses/:id |
| DELETE | /api/v1/customer/addresses/:id |

Customers must only be able to access and modify their own addresses.

# 12. Order Management Module

This is one of the most important modules.

## 12.1 Customer Order Placement

The checkout must support two order types:

- **DELIVERY:** The order is delivered to the customer's selected saved or newly entered delivery address. Address validation and delivery availability checks are required.
- **PICKUP:** The customer collects the order from the bakery. A delivery address and delivery charge must not be required for pickup orders. The backend should retain pickup instructions or pickup location details when configured.

The selected order type must be saved with the order and shown in the admin order details. The admin must be able to distinguish Delivery from Pickup when processing orders.



Checkout process:

1. Customer opens the cart.
2. Selects a delivery address.
3. Selects a delivery date and time slot, if available.
4. Applies a coupon if available.
5. Selects payment method.
6. Backend validates product availability.
7. Backend calculates the final order amount.
8. Backend creates an order.
9. Backend reserves stock.
10. Payment is processed or COD is selected.
11. Order confirmation is generated.

API:

`POST /api/v1/orders`

Example request:

```json
{
  "orderType": "DELIVERY",
  "addressId": 1,
  "paymentMethod": "RAZORPAY",
  "couponCode": "WELCOME10",
  "deliveryDate": "2026-12-01",
  "deliverySlot": "10:00-12:00",
  "notes": "Please write Happy Birthday"
}
```

The backend must obtain product variant IDs and quantities from the customer's cart or validate submitted items against the database. It must verify that each selected weight variant is active and in stock. It must independently calculate all prices and totals.

## 12.2 Order Status Management

Order statuses:

1. PENDING
2. CONFIRMED
3. PROCESSING
4. READY_FOR_DELIVERY
5. OUT_FOR_DELIVERY
6. DELIVERED
7. CANCELLED

Additional payment statuses:

- PENDING
- PAID
- FAILED
- REFUNDED
- PARTIALLY_REFUNDED

Admin can update order statuses according to allowed business transitions.

APIs:

| Method | Endpoint |
|---|---|
| GET | /api/v1/admin/orders |
| GET | /api/v1/admin/orders/:id |
| PATCH | /api/v1/admin/orders/:id/status |
| GET | /api/v1/customer/orders |
| GET | /api/v1/customer/orders/:id |
| POST | /api/v1/customer/orders/:id/cancel |

Important rules:

- Customers can view only their own order history and order details.
- Customers can cancel only eligible orders.
- Delivered orders cannot be cancelled.
- Admin status changes must be logged.
- Order details must preserve the original product name, price and quantity.
- Stock restoration must happen correctly when an eligible order is cancelled.
- Refunds must be processed through the payment gateway when applicable.

# 13. Stock & Inventory Management

Admin can manage product stock.

Features:

- Add stock.
- Reduce stock.
- Update stock.
- View available stock.
- View reserved stock.
- Low-stock alerts.
- Out-of-stock notifications.
- Stock movement history.
- Stock adjustment records.

Recommended inventory fields:

- Product Variant ID
- Physical Quantity
- Reserved Quantity
- Low Stock Threshold
- Last Updated

Inventory calculations:

Available Stock = Physical Stock - Reserved Stock

Example:

Physical Stock = 50  
Reserved Stock = 10  
Available Stock = 40

Important backend rules:

- Prevent negative stock.
- Use PostgreSQL transactions.
- Lock inventory rows during concurrent checkout.
- Use atomic stock updates.
- Prevent duplicate stock deduction.
- Maintain inventory transaction history.

For example, use Sequelize transactions with PostgreSQL row-level locking (`SELECT FOR UPDATE`) when creating orders.

# 14. Payment Management

The system should support multiple payment methods.

Payment methods:

1. Razorpay – UPI, Credit Card, Debit Card and Net Banking.
2. Cash on Delivery (COD).

## 14.1 Razorpay Integration

Payment workflow:

1. Customer places an order.
2. Backend creates a Razorpay order.
3. Razorpay returns an order ID.
4. Frontend opens Razorpay Checkout.
5. Customer completes payment.
6. Frontend sends payment details to backend.
7. Backend verifies Razorpay payment signature.
8. Backend verifies payment status with Razorpay when necessary.
9. Backend marks payment as successful.
10. Backend confirms the order and finalizes reserved stock.

APIs:

| Method | Endpoint |
|---|---|
| POST | /api/v1/payments/razorpay/create-order |
| POST | /api/v1/payments/razorpay/verify |
| POST | /api/v1/webhooks/razorpay |
| GET | /api/v1/customer/payments/:orderId |
| GET | /api/v1/admin/payments |

Security:

- Store Razorpay credentials in environment variables.
- Never expose the Razorpay secret key to the frontend.
- Verify payment signatures on the backend.
- Verify webhook signatures using the raw request body.
- Process webhooks idempotently.
- Never mark an order paid based only on frontend confirmation.

## 14.2 Cash on Delivery

COD workflow:

1. Customer selects COD.
2. Backend validates COD availability.
3. Order is created with payment status PENDING.
4. Order is confirmed according to business rules.
5. Admin processes the order.
6. Payment is marked PAID when collected and verified.

# 15. Coupon & Discount Management

Admin can create and manage discount coupons.

Coupon fields:

- Coupon Code
- Discount Type (Percentage / Fixed Amount)
- Discount Value
- Minimum Order Amount
- Maximum Discount
- Start Date
- Expiry Date
- Usage Limit
- Per-Customer Usage Limit
- Active / Inactive Status

Example:

Coupon: WELCOME10  
Discount: 10%  
Minimum Order: ₹500  
Maximum Discount: ₹200

APIs:

| Method | Endpoint |
|---|---|
| POST | /api/v1/admin/coupons |
| GET | /api/v1/admin/coupons |
| PUT | /api/v1/admin/coupons/:id |
| DELETE | /api/v1/admin/coupons/:id |
| POST | /api/v1/coupons/validate |

Coupon validation must happen on the backend.

Prevent expired coupons, duplicate usage, invalid minimum orders and usage-limit violations.

Coupon redemption must be recorded transactionally when an order is successfully placed according to the payment and reservation rules.

# 16. Admin Dashboard & Sales Overview

Admin dashboard should display real-time or near-real-time business statistics.

Dashboard metrics:

- Total Revenue
- Total Orders
- Pending Orders
- Confirmed Orders
- Processing Orders
- Delivered Orders
- Cancelled Orders
- Total Customers
- Total Products
- Low Stock Products
- Out-of-Stock Products
- Total Online Payments
- Total COD Orders

Sales analytics:

- Daily Sales
- Weekly Sales
- Monthly Sales
- Yearly Sales
- Best-Selling Products
- Best-Selling Categories
- Recent Orders
- Recent Customers
- Revenue Trends
- Payment Method Breakdown

APIs:

| Method | Endpoint |
|---|---|
| GET | /api/v1/admin/dashboard/overview |
| GET | /api/v1/admin/dashboard/sales |
| GET | /api/v1/admin/dashboard/revenue |
| GET | /api/v1/admin/dashboard/top-products |
| GET | /api/v1/admin/dashboard/recent-orders |
| GET | /api/v1/admin/dashboard/inventory |

Reports should use verified successful payments and clearly distinguish gross sales, discounts, refunds and net revenue.

# 17. Email Notifications

Use Nodemailer with an SMTP provider.

Email notifications:

- Registration confirmation.
- Email verification.
- Password reset.
- Order confirmation.
- Payment confirmation.
- Order status updates by email may be sent as notifications; do not provide a live customer-facing tracking screen or tracking timeline.
- Order cancellation.
- Refund confirmation.

Email templates should contain:

- Customer Name
- Order ID
- Product Details
- Total Amount
- Payment Method
- Order Status
- Delivery Information

# 18. Database Design – PostgreSQL

Use normalized relational database tables.

## 18.1 Main Database Tables

### 1. users

| Column | Type |
|---|---|
| id | UUID (Primary Key) |
| name | VARCHAR(150) |
| email | VARCHAR(255), UNIQUE |
| phone | VARCHAR(20) |
| password_hash | TEXT, NULLABLE for Google-only accounts |
| google_id | VARCHAR(255), UNIQUE |
| role | ENUM |
| email_verified | BOOLEAN |
| status | ENUM |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

Roles: ADMIN, CUSTOMER.

### 2. products

| Column | Type |
|---|---|
| id | UUID (Primary Key) |
| name | VARCHAR(200) |
| slug | VARCHAR(220), UNIQUE |
| description | TEXT |
| category | VARCHAR(80), validated predefined value |
| is_featured | BOOLEAN |
| is_active | BOOLEAN |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

Product records do not contain `regular_price` or `sale_price`. Pricing belongs to each weight variant.

### 4. product_variants

| Column | Type |
|---|---|
| id | UUID (Primary Key) |
| product_id | UUID (Foreign Key) |
| weight_grams | INTEGER |
| price | DECIMAL(10,2) |
| sku | VARCHAR(100), UNIQUE, NULLABLE |
| is_active | BOOLEAN |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

Examples: 100, 250, 500 and 1000 grams. Add a unique constraint on `(product_id, weight_grams)` so the same product cannot have duplicate weight options. Store prices as the final selling prices for the selected weight; no discount-price field is required.

### 3. product_images

| Column | Type |
|---|---|
| id | UUID |
| product_id | UUID |
| image_url | TEXT |
| is_primary | BOOLEAN |
| display_order | INTEGER |

### 5. inventory

| Column | Type |
|---|---|
| id | UUID |
| product_variant_id | UUID, UNIQUE |
| physical_stock | INTEGER |
| reserved_stock | INTEGER |
| low_stock_threshold | INTEGER |
| updated_at | TIMESTAMP |

### 6. inventory_transactions

| Column | Type |
|---|---|
| id | UUID |
| product_variant_id | UUID |
| order_id | UUID, NULLABLE |
| transaction_type | VARCHAR(50) |
| quantity | INTEGER |
| reference | TEXT |
| created_by | UUID |
| created_at | TIMESTAMP |

### 7. addresses

| Column | Type |
|---|---|
| id | UUID |
| user_id | UUID |
| full_name | VARCHAR(150) |
| phone | VARCHAR(20) |
| address_line | TEXT |
| city | VARCHAR(100) |
| state | VARCHAR(100) |
| pincode | VARCHAR(10) |
| address_type | VARCHAR(30) |
| is_default | BOOLEAN |

### 8. carts

| Column | Type |
|---|---|
| id | UUID |
| user_id | UUID, UNIQUE |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

### 9. cart_items

| Column | Type |
|---|---|
| id | UUID |
| cart_id | UUID |
| product_variant_id | UUID |
| quantity | INTEGER |
| created_at | TIMESTAMP |

### 10. wishlists

| Column | Type |
|---|---|
| id | UUID |
| user_id | UUID |
| product_id | UUID |
| created_at | TIMESTAMP |

Create a unique constraint on (user_id, product_id).

### 11. orders

| Column | Type |
|---|---|
| id | UUID |
| order_number | VARCHAR(50), UNIQUE |
| user_id | UUID |
| order_type | VARCHAR(20) (DELIVERY / PICKUP) |
| address_id | UUID, NULLABLE |
| order_status | VARCHAR(50) |
| payment_status | VARCHAR(50) |
| payment_method | VARCHAR(50) |
| subtotal | DECIMAL(10,2) |
| discount_amount | DECIMAL(10,2) |
| delivery_charge | DECIMAL(10,2) |
| tax_amount | DECIMAL(10,2) |
| total_amount | DECIMAL(10,2) |
| coupon_id | UUID, NULLABLE |
| delivery_date | DATE |
| delivery_slot | VARCHAR(50) |
| notes | TEXT |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

### 12. order_items

| Column | Type |
|---|---|
| id | UUID |
| order_id | UUID |
| product_id | UUID, NULLABLE |
| product_variant_id | UUID, NULLABLE |
| weight_grams | INTEGER, NULLABLE |
| product_name | VARCHAR(200) |
| product_sku | VARCHAR(100) |
| quantity | INTEGER |
| unit_price | DECIMAL(10,2) |
| weight_grams | INTEGER |
| subtotal | DECIMAL(10,2) |

Store product and selected weight-variant snapshots (product name, weight in grams, unit price and quantity) so historical orders remain correct even if products or variants are later updated or archived.

### 13. payments

| Column | Type |
|---|---|
| id | UUID |
| order_id | UUID |
| user_id | UUID |
| payment_gateway | VARCHAR(50) |
| gateway_order_id | VARCHAR(255) |
| gateway_payment_id | VARCHAR(255) |
| amount | DECIMAL(10,2) |
| currency | VARCHAR(10) |
| payment_status | VARCHAR(50) |
| payment_method | VARCHAR(50) |
| paid_at | TIMESTAMP |

### 14. coupons

| Column | Type |
|---|---|
| id | UUID |
| code | VARCHAR(50), UNIQUE |
| discount_type | VARCHAR(30) |
| discount_value | DECIMAL(10,2) |
| minimum_order_amount | DECIMAL(10,2) |
| maximum_discount | DECIMAL(10,2) |
| usage_limit | INTEGER |
| per_user_limit | INTEGER |
| start_date | TIMESTAMP |
| expiry_date | TIMESTAMP |
| is_active | BOOLEAN |

### 15. coupon_usages

| Column | Type |
|---|---|
| id | UUID |
| coupon_id | UUID |
| user_id | UUID |
| order_id | UUID |
| created_at | TIMESTAMP |

### 16. order_status_history

| Column | Type |
|---|---|
| id | UUID |
| order_id | UUID |
| previous_status | VARCHAR(50) |
| new_status | VARCHAR(50) |
| changed_by | UUID |
| notes | TEXT |
| created_at | TIMESTAMP |

### 17. notifications

| Column | Type |
|---|---|
| id | UUID |
| user_id | UUID |
| title | VARCHAR(200) |
| message | TEXT |
| type | VARCHAR(50) |
| is_read | BOOLEAN |
| created_at | TIMESTAMP |

### 18. admin_activity_logs

| Column | Type |
|---|---|
| id | UUID |
| admin_id | UUID |
| action | VARCHAR(150) |
| entity_type | VARCHAR(100) |
| entity_id | UUID |
| metadata | JSONB |
| ip_address | VARCHAR(50) |
| created_at | TIMESTAMP |

All tables should include appropriate primary keys, foreign keys, constraints and timestamps. Use database migrations rather than manually changing production schemas.

# 19. Database Relationships

The database does not contain a separately managed `categories` table or a `refresh_tokens` table. Product category values are validated against the predefined application list. A product can have multiple weight variants, and each cart/order line references the selected variant.

Main relationships:

- Users → Orders (One-to-Many)
- Users → Addresses (One-to-Many)
- - Users → Cart (One-to-One)
- Carts → Cart Items (One-to-Many)
- Product Variants → Cart Items (One-to-Many; cart items must retain the selected weight variant)
- Users → Wishlists (One-to-Many)
- Product records store one validated predefined category value; no category table relationship is required.
- Products → Product Images (One-to-Many)
- Product Variants → Inventory (One-to-One, where inventory is maintained per weight variant)
- Product Variants → Inventory Transactions (One-to-Many)
- Orders → Order Items (One-to-Many)
- Orders → Payments (One-to-Many)
- Coupons → Coupon Usages (One-to-Many)
- Orders → Order Status History (One-to-Many)

# 20. Recommended Backend Folder Structure

```text
lama-bakery-backend/
│
├── src/
│   ├── config/
│   │   ├── database.js
│   │   ├── jwt.js
│   │   ├── cloudinary.js
│   │   └── swagger.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Category.js
│   │   ├── Product.js
│   │   ├── ProductImage.js
│   │   ├── Inventory.js
│   │   ├── InventoryTransaction.js
│   │   ├── Address.js
│   │   ├── Cart.js
│   │   ├── CartItem.js
│   │   ├── Wishlist.js
│   │   ├── Order.js
│   │   ├── OrderItem.js
│   │   ├── Payment.js
│   │   ├── Coupon.js
│   │   ├── CouponUsage.js
│   │   ├── Notification.js
│   │   └── index.js
│   │
│   ├── migrations/
│   ├── seeders/
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── admin.controller.js
│   │   ├── product.controller.js
│   │   ├── │   │   ├── cart.controller.js
│   │   ├── wishlist.controller.js
│   │   ├── order.controller.js
│   │   ├── inventory.controller.js
│   │   ├── payment.controller.js
│   │   ├── coupon.controller.js
│   │   └── dashboard.controller.js
│   │
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── order.service.js
│   │   ├── inventory.service.js
│   │   ├── payment.service.js
│   │   ├── email.service.js
│   │   └── notification.service.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── admin.routes.js
│   │   ├── product.routes.js
│   │   ├── │   │   ├── cart.routes.js
│   │   ├── wishlist.routes.js
│   │   ├── order.routes.js
│   │   ├── payment.routes.js
│   │   ├── coupon.routes.js
│   │   └── dashboard.routes.js
│   │
│   ├── middlewares/
│   │   ├── authenticate.js
│   │   ├── authorize.js
│   │   ├── validate.js
│   │   ├── errorHandler.js
│   │   ├── rateLimiter.js
│   │   └── upload.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── product.validator.js
│   │   ├── order.validator.js
│   │   └── payment.validator.js
│   │
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── password.js
│   │   ├── ApiResponse.js
│   │   └── ApiError.js
│   │
│   └── app.js
│
├── .env
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

# 21. API Response Standard

All APIs should follow a consistent response structure.

Success:

```json
{
  "success": true,
  "message": "Product fetched successfully",
  "data": {},
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 100,
    "totalPages": 9
  }
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

Use correct HTTP status codes:

- 200 – Successful request
- 201 – Resource created
- 400 – Invalid request
- 401 – Unauthorized
- 403 – Forbidden
- 404 – Resource not found
- 409 – Conflict
- 422 – Validation error
- 429 – Too many requests
- 500 – Internal server error

Never expose stack traces, database credentials or sensitive internal information in production responses.

# 22. Security Requirements

Security is a mandatory part of this project.

### Authentication Security
- Single standard JWT token.
- bcrypt password hashing.
- Secure password reset.
- Google OAuth token verification.
- JWT signature verification and expiration.
- Admin role verification.

### API Security
- Helmet security headers.
- CORS allowlist.
- Rate limiting.
- Request validation.
- SQL injection protection.
- Parameterized queries.
- XSS protection through safe input handling and output encoding.
- CSRF protection for cookie-based authentication.
- Secure file upload validation.
- Maximum upload size restrictions.

### Database Security
- Use environment variables for database credentials.
- Use a restricted database application user.
- Apply foreign key constraints.
- Use transactions for financial and inventory operations.
- Encrypt database connections using TLS.
- Keep automated database backups.
- Never expose database credentials to the frontend.

### Payment Security
- Server-side payment verification.
- Razorpay webhook signature verification.
- Idempotent payment processing.
- Duplicate transaction prevention.
- Payment and order reconciliation.

### Privacy
- Never expose customer passwords or token hashes.
- Customers can only access their own records.
- Admin actions must be logged.
- Avoid storing unnecessary customer information.

# 23. Environment Variables

Example `.env.example`:

```env
NODE_ENV=development
PORT=5000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lama_bakery
DB_USER=postgres
DB_PASSWORD=your_database_password

# JWT
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id

# Email
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_email
SMTP_PASSWORD=your_email_app_password

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Razorpay
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

# Frontend
CLIENT_URL=http://localhost:5173
```

Never commit the actual `.env` file to GitHub.

# 24. Important Business Logic & Workflows

## Workflow 1: Customer Registration and Login

Customer Registration → Input Validation → Email Verification → Password Hashing → PostgreSQL → JWT Authentication → Customer Dashboard.

## Workflow 2: Product Management

Admin Login → Admin Dashboard → Add/Edit Product → Upload Product Images → Select Category → Set Price → Configure Inventory → Save Product.

## Workflow 3: Order Placement

Customer Login → Browse Products → Select Weight Variant → Add to Cart → Checkout → Choose Delivery or Pickup → Address/Pickup Details → Coupon Validation → Stock Validation → Payment Selection → Order Creation → Order Confirmation.

## Workflow 4: Online Payment

Checkout → Create Razorpay Order → Payment Checkout → Payment Verification → Webhook Confirmation → Update Payment Status → Confirm Order.

## Workflow 5: COD Order

Checkout → Select COD → Validate COD Eligibility → Create Order → Reserve Stock → Admin Confirms → Processing → Delivery → Payment Collection → Mark Payment as Paid.

## Workflow 6: Inventory Management

New Stock Entry → Update Physical Stock → Inventory Transaction → Recalculate Available Stock → Low Stock Alert.

## Workflow 7: Order Cancellation

Cancellation Request → Validate Order Status → Process Cancellation → Release Reserved Stock or Restore Deducted Stock → Initiate Refund if Applicable → Update Order History.

All operations that modify orders, payments, inventory or coupon usage must be transaction-safe and protected against duplicate requests.

# 25. Performance & Scalability

For product variants, index `product_id`, `(product_id, weight_grams)` and inventory foreign keys. Product listing and category filtering must use the predefined category value stored on the product record.

The backend should follow these practices:

- PostgreSQL indexes on frequently queried columns.
- Pagination for product and customer lists.
- Database connection pooling.
- Optimized Sequelize queries.
- Avoid unnecessary database queries.
- Use image CDN storage through Cloudinary.
- Cache frequently accessed product/category data where useful.
- Add database backups.
- Use structured application logging.
- Support horizontal scaling where required.

# 26. Testing Requirements

Use Jest and Supertest for backend testing.

Test cases:

**Authentication**
- Customer registration.
- Duplicate email registration.
- Valid and invalid login.
- Password hashing.
- Google token verification.
- Expired JWT.
- - Unauthorized admin access.

**Products**
- Create product.
- Update product.
- Delete/archive product.
- Product search.
- Category filtering.
- Price filtering.

**Cart**
- Add product.
- Update quantity.
- Remove product.
- Prevent invalid quantities.
- Prevent checkout of unavailable products.

**Orders**
- Place order.
- Validate order amount.
- Prevent overselling.
- Cancel eligible order.
- Prevent unauthorized order access.
- Validate order status transitions.

**Payments**
- Razorpay order creation.
- Payment signature verification.
- Invalid webhook signature.
- Duplicate webhook processing.
- Refund handling.

**Inventory**
- Stock addition.
- Stock reduction.
- Low-stock alerts.
- Concurrent order attempts.
- Stock restoration after cancellation.

# 27. Development Phases

| Phase | Development Work |
|---|---|
| Phase 1 | Backend Setup, PostgreSQL, Sequelize |
| Phase 2 | Customer Authentication, Admin Login, JWT |
| Phase 3 | Product Management with predefined categories |
| Phase 4 | Customer Profile & Address |
| Phase 5 | Cart & Wishlist |
| Phase 6 | Inventory Management |
| Phase 7 | Order Management |
| Phase 8 | Razorpay & COD Integration |
| Phase 9 | Coupon & Discount Management |
| Phase 10 | Admin Dashboard & Analytics |
| Phase 11 | Email Notifications |
| Phase 12 | Security, Testing & Deployment |

# 28. Final Project Deliverables

The completed backend must include:

The completed backend must include:

1. Complete Node.js + Express.js application.
2. PostgreSQL database with Sequelize models.
3. Database migrations and seeders.
4. Secure customer registration and login.
5. Separate admin authentication.
6. Google OAuth authentication.
7. Single JWT token generation and verification.
8. bcrypt password hashing.
9. Product and category APIs.
10. Inventory and stock management.
11. Cart and wishlist APIs.
12. Customer profile and address management.
13. Complete order management.
14. Razorpay payment integration.
15. Cash on Delivery support.
16. Coupon and discount management.
17. Admin dashboard APIs.
18. Sales reports and analytics.
19. Email notifications.
20. Swagger API documentation.
21. Input validation and error handling.
22. Security middleware and RBAC.
23. Unit and integration tests.
24. Production-ready deployment configuration.

# 29. Final Development Instructions

Build the backend using clean, modular and maintainable architecture.

Important development rules:

- Use Node.js and Express.js for all backend APIs.
- Use PostgreSQL as the primary database.
- Use Sequelize ORM for database operations.
- Use one standard JWT token for authentication; do not implement access/refresh token pairs.
- Use bcrypt for password hashing.
- Implement proper role-based access control.
- Keep admin and customer authorization separate.
- Do not build a separate Category Management Module; use validated predefined categories in product forms.
- Store product weight variants in grams and maintain a selling price and stock quantity for each variant.
- Support both Delivery and Pickup order types.
- Do not build customer-facing live order tracking; customers can view their own order history and details.
- Use database transactions for order creation, payment updates and inventory operations.
- Never trust prices, discounts, payment status or roles submitted by the frontend.
- Validate all incoming API requests.
- Use consistent API responses.
- Implement proper error handling.
- Create migrations for all database tables.
- Add Swagger documentation for every API.
- Do not create category CRUD endpoints or refresh-token endpoints.
- Follow secure coding practices.
- Keep the backend ready for future WhatsApp Cloud API integration.

**Final Goal:** Develop a secure, scalable and production-ready backend for Lama Bakery that supports complete e-commerce operations, customer management, admin management, product inventory, order processing, online payments and business analytics.