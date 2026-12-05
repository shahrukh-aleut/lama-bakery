const sequelize = require("../config/database");

const User = require("./User")(sequelize);
const Product = require("./Product")(sequelize);
const ProductImage = require("./ProductImage")(sequelize);
const ProductVariant = require("./ProductVariant")(sequelize);
const Address = require("./Address")(sequelize);
const Cart = require("./Cart")(sequelize);
const CartItem = require("./CartItem")(sequelize);
const Wishlist = require("./Wishlist")(sequelize);
const Order = require("./Order")(sequelize);
const OrderItem = require("./OrderItem")(sequelize);
const Payment = require("./Payment")(sequelize);
const Coupon = require("./Coupon")(sequelize);
const CouponUsage = require("./CouponUsage")(sequelize);
const OrderStatusHistory = require("./OrderStatusHistory")(sequelize);
const Notification = require("./Notification")(sequelize);
const AdminActivityLog = require("./AdminActivityLog")(sequelize);
const LoginOtp = require("./LoginOtp")(sequelize);
const ProductImageFile = require("./ProductImageFile")(sequelize);
const OrderCounter = require("./OrderCounter")(sequelize);

ProductImage.hasOne(ProductImageFile, { foreignKey: "productImageId", as: "file", onDelete: "CASCADE" });
ProductImageFile.belongsTo(ProductImage, { foreignKey: "productImageId", as: "image" });

User.hasMany(Address, { foreignKey: "user_id", as: "addresses", onDelete: "CASCADE" });
Address.belongsTo(User, { foreignKey: "user_id", as: "user" });

User.hasOne(Cart, { foreignKey: "user_id", as: "cart", onDelete: "CASCADE" });
Cart.belongsTo(User, { foreignKey: "user_id", as: "user" });

Cart.hasMany(CartItem, { foreignKey: "cart_id", as: "items", onDelete: "CASCADE" });
CartItem.belongsTo(Cart, { foreignKey: "cart_id", as: "cart" });

User.hasMany(Wishlist, { foreignKey: "user_id", as: "wishlist", onDelete: "CASCADE" });
Wishlist.belongsTo(User, { foreignKey: "user_id", as: "user" });

Product.hasMany(ProductImage, { foreignKey: "product_id", as: "images", onDelete: "CASCADE" });
ProductImage.belongsTo(Product, { foreignKey: "product_id", as: "product" });

Product.hasMany(ProductVariant, { foreignKey: "product_id", as: "variants", onDelete: "CASCADE" });
ProductVariant.belongsTo(Product, { foreignKey: "product_id", as: "product" });

Wishlist.belongsTo(Product, { foreignKey: "product_id", as: "product" });
Product.hasMany(Wishlist, { foreignKey: "product_id", as: "wishlists", onDelete: "CASCADE" });

CartItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
CartItem.belongsTo(ProductVariant, { foreignKey: "product_variant_id", as: "variant" });
ProductVariant.hasMany(CartItem, { foreignKey: "product_variant_id", as: "cartItems" });

User.hasMany(Order, { foreignKey: "user_id", as: "orders", onDelete: "CASCADE" });
Order.belongsTo(User, { foreignKey: "user_id", as: "user" });
Order.belongsTo(Address, { foreignKey: "address_id", as: "address" });

Order.hasMany(OrderItem, { foreignKey: "order_id", as: "items", onDelete: "CASCADE" });
OrderItem.belongsTo(Order, { foreignKey: "order_id", as: "order" });
OrderItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
OrderItem.belongsTo(ProductVariant, { foreignKey: "product_variant_id", as: "variant" });

Order.hasMany(Payment, { foreignKey: "order_id", as: "payments", onDelete: "CASCADE" });
Payment.belongsTo(Order, { foreignKey: "order_id", as: "order" });
Payment.belongsTo(User, { foreignKey: "user_id", as: "user" });

Coupon.hasMany(CouponUsage, { foreignKey: "coupon_id", as: "usages", onDelete: "CASCADE" });
CouponUsage.belongsTo(Coupon, { foreignKey: "coupon_id", as: "coupon" });
CouponUsage.belongsTo(User, { foreignKey: "user_id", as: "user" });
CouponUsage.belongsTo(Order, { foreignKey: "order_id", as: "order" });

Order.hasMany(OrderStatusHistory, { foreignKey: "order_id", as: "statusHistory", onDelete: "CASCADE" });
OrderStatusHistory.belongsTo(Order, { foreignKey: "order_id", as: "order" });
OrderStatusHistory.belongsTo(User, { foreignKey: "changed_by", as: "changedByUser" });

User.hasMany(Notification, { foreignKey: "user_id", as: "notifications", onDelete: "CASCADE" });
Notification.belongsTo(User, { foreignKey: "user_id", as: "user" });

User.hasMany(AdminActivityLog, { foreignKey: "admin_id", as: "activityLogs" });
AdminActivityLog.belongsTo(User, { foreignKey: "admin_id", as: "admin" });

const db = {
  sequelize,
  Sequelize: sequelize.Sequelize,
  User,
  Product,
  ProductImage,
  ProductVariant,
  Address,
  Cart,
  CartItem,
  Wishlist,
  Order,
  OrderItem,
  Payment,
  Coupon,
  CouponUsage,
  OrderStatusHistory,
  Notification,
  AdminActivityLog,
  LoginOtp,
  ProductImageFile,
  OrderCounter,
};

module.exports = db;