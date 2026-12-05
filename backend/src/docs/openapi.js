module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Lama Bakery API",
    version: "1.0.0",
    description:
      "REST API for the Lama Bakery e-commerce and admin management system. Authentication uses a single JWT sent as `Authorization: Bearer <token>`.",
  },
  servers: [
    { url: "/api/v1", description: "Base API path" },
  ],
  tags: [
    { name: "Auth" },
    { name: "Customer" },
    { name: "Products" },
    { name: "Cart" },
    { name: "Wishlist" },
    { name: "Coupons" },
    { name: "Webhooks" },
    { name: "Admin - Auth" },
    { name: "Admin - Dashboard" },
    { name: "Admin - Customers" },
    { name: "Admin - Products" },
    { name: "Admin - Orders" },
    { name: "Admin - Payments" },
    { name: "Admin - Coupons" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Validation failed" },
          errors: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string" },
                message: { type: "string" },
              },
            },
          },
        },
      },
      OtpRequestInput: {
        type: "object",
        required: ["email"],
        properties: { email: { type: "string", format: "email", example: "john@gmail.com" } },
      },
      OtpVerifyInput: {
        type: "object",
        required: ["email", "otp"],
        properties: {
          email: { type: "string", format: "email", example: "john@gmail.com" },
          otp: { type: "string", example: "123456" },
          name: { type: "string", description: "Used only when a new account is created", example: "John Doe" },
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", format: "password" },
        },
      },
      GoogleInput: {
        type: "object",
        required: ["idToken"],
        properties: { idToken: { type: "string", description: "Firebase ID token from the Google popup" } },
      },
      AddressInput: {
        type: "object",
        required: ["fullName", "phone", "addressLine", "city", "state", "pincode"],
        properties: {
          fullName: { type: "string" },
          phone: { type: "string" },
          addressLine: { type: "string" },
          landmark: { type: "string" },
          city: { type: "string" },
          state: { type: "string" },
          pincode: { type: "string" },
          addressType: { type: "string", enum: ["HOME", "OFFICE", "OTHER"] },
          isDefault: { type: "boolean" },
        },
      },
      VariantInput: {
        type: "object",
        required: ["weightGrams", "price"],
        properties: {
          weightGrams: { type: "integer", example: 454, description: "454 = 1 Pound, 907 = 2 Pound, 1361 = 3 Pound" },
          price: { type: "number", example: 449 },
          sku: { type: "string" },
          isActive: { type: "boolean" },
        },
      },
      ProductInput: {
        type: "object",
        required: ["name", "category"],
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          category: { type: "string", enum: ["CAKES", "ACCESSORIES"] },
          price: {
            type: "number",
            description: "Required for ACCESSORIES, ignored for CAKES",
          },
          isFeatured: { type: "boolean" },
          isActive: { type: "boolean" },
          variants: {
            type: "array",
            description: "Required for CAKES (weight variants, stored in grams, shown in pounds)",
            items: { $ref: "#/components/schemas/VariantInput" },
          },
        },
      },
      CartAddInput: {
        type: "object",
        required: ["productId"],
        properties: {
          productId: { type: "string", format: "uuid" },
          productVariantId: {
            type: "string",
            format: "uuid",
            description: "Required for CAKES, must be omitted for ACCESSORIES",
          },
          quantity: { type: "integer", default: 1 },
        },
      },
      OrderCreateInput: {
        type: "object",
        required: ["orderType", "paymentMethod"],
        properties: {
          orderType: { type: "string", enum: ["DELIVERY", "PICKUP"] },
          addressId: { type: "string", format: "uuid", description: "Required for DELIVERY" },
          paymentMethod: { type: "string", enum: ["RAZORPAY", "COD"] },
          couponCode: { type: "string" },
          deliveryDate: { type: "string", example: "2026-12-01" },
          deliverySlot: { type: "string", example: "10:00-12:00" },
          pickupLocation: { type: "string" },
          customerNote: { type: "string" },
          whatsappOptIn: { type: "boolean", description: "Customer asked for WhatsApp updates" },
          items: {
            type: "array",
            description: "Optional; if omitted the current cart is used",
            items: {
              type: "object",
              properties: {
                productId: { type: "string", format: "uuid" },
                productVariantId: { type: "string", format: "uuid" },
                quantity: { type: "integer" },
              },
            },
          },
        },
      },
      UpdateOrderStatusInput: {
        type: "object",
        required: ["status"],
        properties: {
          status: {
            type: "string",
            enum: [
              "PENDING",
              "CONFIRMED",
              "PROCESSING",
              "READY_FOR_DELIVERY",
              "OUT_FOR_DELIVERY",
              "DELIVERED",
              "CANCELLED",
            ],
          },
          notes: { type: "string" },
        },
      },
      RazorpayVerifyInput: {
        type: "object",
        required: ["razorpayOrderId", "razorpayPaymentId", "razorpaySignature"],
        properties: {
          razorpayOrderId: { type: "string" },
          razorpayPaymentId: { type: "string" },
          razorpaySignature: { type: "string" },
        },
      },
      CouponInput: {
        type: "object",
        required: ["code", "discountType", "discountValue", "expiryDate"],
        properties: {
          code: { type: "string", example: "WELCOME10" },
          discountType: { type: "string", enum: ["PERCENTAGE", "FIXED"] },
          discountValue: { type: "number", example: 10 },
          minimumOrderAmount: { type: "number", example: 500 },
          maximumDiscount: { type: "number", example: 200 },
          usageLimit: { type: "integer" },
          perUserLimit: { type: "integer", default: 1 },
          startDate: { type: "string", format: "date-time" },
          expiryDate: { type: "string", format: "date-time" },
          isActive: { type: "boolean" },
        },
      },
    },
    responses: {
      Unauthorized: {
        description: "Authentication required or invalid token",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: { success: false, message: "Authentication required. No token provided." },
          },
        },
      },
      Forbidden: {
        description: "Insufficient permissions",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: { success: false, message: "You do not have permission to perform this action" },
          },
        },
      },
      Validation: {
        description: "Validation error",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
          },
        },
      },
    },
  },
  paths: {
    "/auth/otp/request": {
      post: {
        tags: ["Auth"],
        summary: "Customer login step 1: email a 6-digit OTP",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/OtpRequestInput" } } } },
        responses: { 200: { description: "OTP sent" }, 422: { $ref: "#/components/responses/Validation" }, 429: { description: "Cooldown or hourly limit reached" }, 500: { description: "Email could not be sent" } },
      },
    },
    "/auth/otp/verify": {
      post: {
        tags: ["Auth"],
        summary: "Customer login step 2: verify OTP (creates the account on first login)",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/OtpVerifyInput" } } } },
        responses: { 200: { description: "Returns token, user and isNewUser" }, 401: { description: "Invalid or expired OTP" }, 403: { description: "Account inactive or admin account" }, 429: { description: "Too many wrong attempts" } },
      },
    },
    "/auth/google": {
      post: {
        tags: ["Auth"],
        summary: "Google login",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/GoogleInput" } } },
        },
        responses: { 200: { description: "Returns token and user" }, 401: { description: "Invalid Google token" } },
      },
    },
    "/auth/me": {
      get: { tags: ["Auth"], summary: "Current user profile", security: [{ bearerAuth: [] }], responses: { 200: { description: "Profile" }, 401: { $ref: "#/components/responses/Unauthorized" } } },
    },
    "/customer/profile": {
      get: { tags: ["Customer"], summary: "Get own profile", security: [{ bearerAuth: [] }], responses: { 200: { description: "Profile" }, 401: { $ref: "#/components/responses/Unauthorized" } } },
      put: { tags: ["Customer"], summary: "Update own profile", security: [{ bearerAuth: [] }], requestBody: { content: { "application/json": { schema: { type: "object", properties: { name: { type: "string" }, phone: { type: "string" }, profileImage: { type: "string" } } } } } }, responses: { 200: { description: "Updated" } } },
    },
    "/customer/addresses": {
      get: { tags: ["Customer"], summary: "List addresses", security: [{ bearerAuth: [] }], responses: { 200: { description: "Addresses" } } },
      post: { tags: ["Customer"], summary: "Add address", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AddressInput" } } } }, responses: { 201: { description: "Created" }, 422: { $ref: "#/components/responses/Validation" } } },
    },
    "/customer/addresses/{id}": {
      put: { tags: ["Customer"], summary: "Update address", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/AddressInput" } } } }, responses: { 200: { description: "Updated" } } },
      delete: { tags: ["Customer"], summary: "Delete address", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Deleted" } } },
    },
    "/customer/orders": {
      get: { tags: ["Customer"], summary: "List own orders", security: [{ bearerAuth: [] }], parameters: [{ name: "page", in: "query", schema: { type: "integer" } }, { name: "status", in: "query", schema: { type: "string" } }], responses: { 200: { description: "Orders" } } },
      post: { tags: ["Customer"], summary: "Place order", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/OrderCreateInput" } } } }, responses: { 201: { description: "Order created" }, 400: { description: "Cart empty or invalid items" }, 422: { $ref: "#/components/responses/Validation" } } },
    },
    "/config": {
      get: { tags: ["Products"], summary: "Which optional features are switched on", responses: { 200: { description: "onlinePayment and whatsappUpdates flags" } } },
    },
    "/customer/orders/quote": {
      post: { tags: ["Customer"], summary: "Calculate totals for the current cart", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["orderType"], properties: { orderType: { type: "string", enum: ["DELIVERY", "PICKUP"] }, couponCode: { type: "string" } } } } } }, responses: { 200: { description: "Subtotal, discount, delivery, tax and total" }, 400: { description: "Cart empty or coupon invalid" } } },
    },
    "/customer/orders/{id}": {
      get: { tags: ["Customer"], summary: "Get own order", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Order" }, 404: { description: "Not found" } } },
    },
    "/customer/orders/{id}/cancel": {
      post: { tags: ["Customer"], summary: "Cancel eligible order", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Cancelled" }, 400: { description: "Not cancellable" } } },
    },
    "/customer/payments/razorpay/create-order": {
      post: { tags: ["Customer"], summary: "Create Razorpay order for an order", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["orderId"], properties: { orderId: { type: "string" } } } } } }, responses: { 201: { description: "Razorpay order" }, 409: { description: "Already paid" } } },
    },
    "/customer/payments/razorpay/verify": {
      post: { tags: ["Customer"], summary: "Verify Razorpay payment signature", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/RazorpayVerifyInput" } } } }, responses: { 200: { description: "Verified" }, 400: { description: "Verification failed" } } },
    },
    "/customer/notifications": {
      get: { tags: ["Customer"], summary: "List notifications", security: [{ bearerAuth: [] }], responses: { 200: { description: "Notifications" } } },
    },
    "/products": {
      get: {
        tags: ["Products"],
        summary: "List active products (search, filter, sort, paginate)",
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string", enum: ["CAKES", "ACCESSORIES"] } },
          { name: "minPrice", in: "query", schema: { type: "number" } },
          { name: "maxPrice", in: "query", schema: { type: "number" } },
          { name: "isFeatured", in: "query", schema: { type: "boolean" } },
          { name: "sort", in: "query", schema: { type: "string", enum: ["price_asc", "price_desc", "newest", "name_asc"] } },
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
        ],
        responses: { 200: { description: "Products with pagination" } },
      },
    },
    "/products/categories": {
      get: { tags: ["Products"], summary: "List predefined categories", responses: { 200: { description: "CAKES, ACCESSORIES" } } },
    },
    "/products/{slug}": {
      get: { tags: ["Products"], summary: "Product details by slug", parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Product" }, 404: { description: "Not found" } } },
    },
    "/cart": {
      get: { tags: ["Cart"], summary: "Get cart", security: [{ bearerAuth: [] }], responses: { 200: { description: "Cart" } } },
    },
    "/cart/items": {
      post: { tags: ["Cart"], summary: "Add item to cart", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/CartAddInput" } } } }, responses: { 201: { description: "Cart" }, 400: { description: "Unavailable product/variant" } } },
    },
    "/cart/items/{id}": {
      put: { tags: ["Cart"], summary: "Update cart item quantity", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { content: { "application/json": { schema: { type: "object", required: ["quantity"], properties: { quantity: { type: "integer" } } } } } }, responses: { 200: { description: "Cart" } } },
      delete: { tags: ["Cart"], summary: "Remove cart item", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Cart" } } },
    },
    "/cart/clear": {
      delete: { tags: ["Cart"], summary: "Clear cart", security: [{ bearerAuth: [] }], responses: { 200: { description: "Cart cleared" } } },
    },
    "/wishlist": {
      get: { tags: ["Wishlist"], summary: "List wishlist", security: [{ bearerAuth: [] }], responses: { 200: { description: "Wishlist" } } },
    },
    "/wishlist/{productId}": {
      post: { tags: ["Wishlist"], summary: "Add to wishlist", security: [{ bearerAuth: [] }], parameters: [{ name: "productId", in: "path", required: true, schema: { type: "string" } }], responses: { 201: { description: "Added" } } },
      delete: { tags: ["Wishlist"], summary: "Remove from wishlist", security: [{ bearerAuth: [] }], parameters: [{ name: "productId", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Removed" } } },
    },
    "/coupons/available": {
      get: { tags: ["Coupons"], summary: "Offers the signed-in customer can use", security: [{ bearerAuth: [] }], responses: { 200: { description: "Active coupons" } } },
    },
    "/coupons/validate": {
      post: { tags: ["Coupons"], summary: "Validate coupon against cart subtotal", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["code", "subtotal"], properties: { code: { type: "string" }, subtotal: { type: "number" } } } } } }, responses: { 200: { description: "Valid coupon" }, 400: { description: "Invalid/expired coupon" } } },
    },
    "/webhooks/razorpay": {
      post: { tags: ["Webhooks"], summary: "Razorpay webhook (signature verified)", responses: { 200: { description: "Received" }, 401: { description: "Invalid signature" } } },
    },
    "/admin/auth/login": {
      post: { tags: ["Admin - Auth"], summary: "Admin login", requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/LoginInput" } } } }, responses: { 200: { description: "Token and admin user" }, 401: { $ref: "#/components/responses/Unauthorized" } } },
    },
    "/admin/auth/forgot-password": {
      post: { tags: ["Admin - Auth"], summary: "Request admin password reset", requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["email"], properties: { email: { type: "string" } } } } } }, responses: { 200: { description: "Reset email sent if the admin exists" } } },
    },
    "/admin/auth/reset-password": {
      post: { tags: ["Admin - Auth"], summary: "Reset admin password", requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["token", "password", "confirmPassword"], properties: { token: { type: "string" }, password: { type: "string" }, confirmPassword: { type: "string" } } } } } }, responses: { 200: { description: "Password reset" }, 400: { description: "Invalid token" } } },
    },
    "/admin/auth/change-password": {
      post: { tags: ["Admin - Auth"], summary: "Change admin password", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["currentPassword", "newPassword"], properties: { currentPassword: { type: "string" }, newPassword: { type: "string" } } } } } }, responses: { 200: { description: "Password changed" }, 403: { $ref: "#/components/responses/Forbidden" } } },
    },
    "/admin/dashboard/summary": {
      get: { tags: ["Admin - Dashboard"], summary: "Totals, previous-period comparison, daily series, categories, top products and recent orders", security: [{ bearerAuth: [] }], parameters: [{ name: "days", in: "query", schema: { type: "integer", enum: [7, 30, 90, 365] } }], responses: { 200: { description: "Dashboard data" } } },
    },
    "/admin/dashboard/overview": {
      get: { tags: ["Admin - Dashboard"], summary: "Dashboard overview metrics", security: [{ bearerAuth: [] }], responses: { 200: { description: "Overview" }, 403: { $ref: "#/components/responses/Forbidden" } } },
    },
    "/admin/dashboard/sales": {
      get: { tags: ["Admin - Dashboard"], summary: "Sales grouped by day/week/month/year", security: [{ bearerAuth: [] }], parameters: [{ name: "group", in: "query", schema: { type: "string", enum: ["day", "week", "month", "year"] } }], responses: { 200: { description: "Sales" } } },
    },
    "/admin/dashboard/revenue": {
      get: { tags: ["Admin - Dashboard"], summary: "Revenue trend", security: [{ bearerAuth: [] }], parameters: [{ name: "days", in: "query", schema: { type: "integer" } }], responses: { 200: { description: "Revenue trend" } } },
    },
    "/admin/dashboard/top-products": {
      get: { tags: ["Admin - Dashboard"], summary: "Best-selling products", security: [{ bearerAuth: [] }], responses: { 200: { description: "Top products" } } },
    },
    "/admin/dashboard/top-categories": {
      get: { tags: ["Admin - Dashboard"], summary: "Best-selling categories", security: [{ bearerAuth: [] }], responses: { 200: { description: "Top categories" } } },
    },
    "/admin/dashboard/recent-orders": {
      get: { tags: ["Admin - Dashboard"], summary: "Recent orders", security: [{ bearerAuth: [] }], responses: { 200: { description: "Recent orders" } } },
    },
    "/admin/customers": {
      get: { tags: ["Admin - Customers"], summary: "List customers", security: [{ bearerAuth: [] }], parameters: [{ name: "search", in: "query", schema: { type: "string" } }, { name: "page", in: "query", schema: { type: "integer" } }], responses: { 200: { description: "Customers" } } },
    },
    "/admin/customers/{id}": {
      get: { tags: ["Admin - Customers"], summary: "Customer details", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Customer" } } },
    },
    "/admin/customers/{id}/status": {
      patch: { tags: ["Admin - Customers"], summary: "Activate/deactivate customer", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["status"], properties: { status: { type: "string", enum: ["ACTIVE", "INACTIVE", "BLOCKED"] } } } } } }, responses: { 200: { description: "Updated" } } },
    },
    "/admin/products": {
      get: { tags: ["Admin - Products"], summary: "List all products", security: [{ bearerAuth: [] }], responses: { 200: { description: "Products" } } },
      post: { tags: ["Admin - Products"], summary: "Create product (cake with weight variants or accessory with price)", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ProductInput" } } } }, responses: { 201: { description: "Created" }, 422: { $ref: "#/components/responses/Validation" } } },
    },
    "/admin/products/{id}": {
      put: { tags: ["Admin - Products"], summary: "Update product", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/ProductInput" } } } }, responses: { 200: { description: "Updated" } } },
      delete: { tags: ["Admin - Products"], summary: "Archive product", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Archived" } } },
    },
    "/admin/products/{id}/status": {
      patch: { tags: ["Admin - Products"], summary: "Update product active status", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { content: { "application/json": { schema: { type: "object", required: ["isActive"], properties: { isActive: { type: "boolean" } } } } } }, responses: { 200: { description: "Updated" } } },
    },
    "/admin/products/{id}/images": {
      post: { tags: ["Admin - Products"], summary: "Upload product images (multipart, field: images)", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { content: { "multipart/form-data": { schema: { type: "object", properties: { images: { type: "array", items: { type: "string", format: "binary" } } } } } } }, responses: { 201: { description: "Uploaded" } } },
    },
    "/admin/products/{id}/images/{imageId}/primary": {
      patch: { tags: ["Admin - Products"], summary: "Make a photo the main one", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }, { name: "imageId", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Updated" }, 404: { description: "Not found" } } },
    },
    "/admin/products/{id}/variants": {
      post: { tags: ["Admin - Products"], summary: "Add cake weight variant", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/VariantInput" } } } }, responses: { 201: { description: "Variant added" } } },
    },
    "/admin/products/variants/{variantId}": {
      put: { tags: ["Admin - Products"], summary: "Update weight variant", security: [{ bearerAuth: [] }], parameters: [{ name: "variantId", in: "path", required: true, schema: { type: "string" } }], requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/VariantInput" } } } }, responses: { 200: { description: "Updated" } } },
      delete: { tags: ["Admin - Products"], summary: "Delete weight variant", security: [{ bearerAuth: [] }], parameters: [{ name: "variantId", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Deleted" } } },
    },
    "/admin/orders": {
      get: { tags: ["Admin - Orders"], summary: "List all orders (filter by status/type/payment)", security: [{ bearerAuth: [] }], responses: { 200: { description: "Orders" } } },
    },
    "/admin/orders/{id}": {
      get: { tags: ["Admin - Orders"], summary: "Order details", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Order" } } },
    },
    "/admin/orders/{id}/status": {
      patch: { tags: ["Admin - Orders"], summary: "Update order status (validated transitions)", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateOrderStatusInput" } } } }, responses: { 200: { description: "Updated" }, 400: { description: "Invalid transition" } } },
    },
    "/admin/payments": {
      get: { tags: ["Admin - Payments"], summary: "List payments", security: [{ bearerAuth: [] }], responses: { 200: { description: "Payments" } } },
    },
    "/admin/payments/{id}/refund": {
      post: { tags: ["Admin - Payments"], summary: "Refund a paid payment via Razorpay", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Refund processed" }, 400: { description: "Cannot refund" } } },
    },
    "/admin/coupons": {
      get: { tags: ["Admin - Coupons"], summary: "List coupons", security: [{ bearerAuth: [] }], responses: { 200: { description: "Coupons" } } },
      post: { tags: ["Admin - Coupons"], summary: "Create coupon", security: [{ bearerAuth: [] }], requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/CouponInput" } } } }, responses: { 201: { description: "Created" }, 409: { description: "Code exists" } } },
    },
    "/admin/coupons/{id}": {
      put: { tags: ["Admin - Coupons"], summary: "Update coupon", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/CouponInput" } } } }, responses: { 200: { description: "Updated" } } },
      delete: { tags: ["Admin - Coupons"], summary: "Delete coupon", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Deleted" } } },
    },
  },
};