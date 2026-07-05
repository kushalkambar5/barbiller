import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  decimal,
  integer,
  pgEnum,
  unique,
} from "drizzle-orm/pg-core";

// Enums
export const userRoleEnum = pgEnum("user_role", ["app_admin", "shop_owner"]);
export const shopMemberRoleEnum = pgEnum("shop_member_role", [
  "owner",
  "manager",
  "worker",
  "accountant",
]);
export const taxTypeEnum = pgEnum("tax_type", [
  "gst_inclusive",
  "gst_exclusive",
  "no_tax",
]);
export const pendingProductStatusEnum = pgEnum("pending_product_status", [
  "pending",
  "approved",
  "rejected",
]);

// 1. Users
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkId: varchar("clerk_id", { length: 255 }).unique().notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  name: varchar("name", { length: 255 }).notNull(),
  avatarUrl: text("avatar_url"),
  role: userRoleEnum("role").default("shop_owner").notNull(),
  isPremium: boolean("is_premium").default(false).notNull(),
  isBanned: boolean("is_banned").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 2. Shops
export const shops = pgTable("shops", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id")
    .references(() => users.id)
    .unique()
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  gstNumber: varchar("gst_number", { length: 15 }),
  addressLine1: text("address_line_1").notNull(),
  addressLine2: text("address_line_2"),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }).notNull(),
  pincode: varchar("pincode", { length: 6 }).notNull(),
  phone: varchar("phone", { length: 15 }).notNull(),
  email: varchar("email", { length: 255 }),
  logoUrl: text("logo_url"),
  currency: varchar("currency", { length: 3 }).default("INR").notNull(),
  taxType: taxTypeEnum("tax_type").default("gst_exclusive").notNull(),
  defaultTaxRate: decimal("default_tax_rate", { precision: 5, scale: 2 })
    .default("18.00")
    .notNull(),
  invoiceTemplate: varchar("invoice_template", { length: 50 })
    .default("normal")
    .notNull(),
  invoicePrefix: varchar("invoice_prefix", { length: 10 }).default("INV-"),
  invoiceCounter: integer("invoice_counter").default(0).notNull(),
  footerText: text("footer_text"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. Shop Members
export const shopMembers = pgTable("shop_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  shopId: uuid("shop_id")
    .references(() => shops.id)
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  role: shopMemberRoleEnum("role").default("worker").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

// 4. Global Products
export const globalProducts = pgTable("global_products", {
  id: uuid("id").primaryKey().defaultRandom(),
  barcode: varchar("barcode", { length: 50 }).unique().notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  brand: varchar("brand", { length: 100 }),
  category: varchar("category", { length: 100 }),
  imageUrl: text("image_url"),
  mrp: decimal("mrp", { precision: 10, scale: 2 }),
  weight: varchar("weight", { length: 50 }),
  unit: varchar("unit", { length: 20 }).default("piece").notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }),
  hsnCode: varchar("hsn_code", { length: 8 }),
  isVerified: boolean("is_verified").default(false).notNull(),
  submittedBy: uuid("submitted_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 5. Shop Products (Inventory cached locally)
export const shopProducts = pgTable(
  "shop_products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopId: uuid("shop_id")
      .references(() => shops.id)
      .notNull(),
    globalProductId: uuid("global_product_id").references(
      () => globalProducts.id
    ),
    barcode: varchar("barcode", { length: 50 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    sellingPrice: decimal("selling_price", { precision: 10, scale: 2 }).notNull(),
    purchasePrice: decimal("purchase_price", { precision: 10, scale: 2 }),
    taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).notNull(),
    stockQuantity: integer("stock_quantity").default(0).notNull(),
    minStockAlert: integer("min_stock_alert"),
    unit: varchar("unit", { length: 20 }).default("piece").notNull(),
    category: varchar("category", { length: 100 }),
    imageUrl: text("image_url"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    unq: unique().on(t.shopId, t.barcode),
  })
);

// 6. Bills
export const bills = pgTable(
  "bills",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopId: uuid("shop_id")
      .references(() => shops.id)
      .notNull(),
    billNumber: varchar("bill_number", { length: 20 }).notNull(),
    createdBy: uuid("created_by")
      .references(() => users.id)
      .notNull(),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
    taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).notNull(),
    discountAmount: decimal("discount_amount", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
    notes: text("notes"),
    templateUsed: varchar("template_used", { length: 50 })
      .default("normal")
      .notNull(),
    outputType: varchar("output_type", { length: 10 })
      .default("printed")
      .notNull(),
    localId: varchar("local_id", { length: 50 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    unqNum: unique().on(t.shopId, t.billNumber),
    unqLocal: unique().on(t.shopId, t.localId),
  })
);

// 7. Bill Items
export const billItems = pgTable("bill_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  billId: uuid("bill_id")
    .references(() => bills.id)
    .notNull(),
  productId: uuid("product_id")
    .references(() => shopProducts.id)
    .notNull(),
  productName: varchar("product_name", { length: 255 }).notNull(),
  barcode: varchar("barcode", { length: 50 }).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 3 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).notNull(),
  discount: decimal("discount", { precision: 10, scale: 2 })
    .default("0.00")
    .notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
});

// 8. Pending Products
export const pendingProducts = pgTable("pending_products", {
  id: uuid("id").primaryKey().defaultRandom(),
  barcode: varchar("barcode", { length: 50 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }),
  photoUrl: text("photo_url"),
  submittedBy: uuid("submitted_by")
    .references(() => users.id)
    .notNull(),
  shopId: uuid("shop_id")
    .references(() => shops.id)
    .notNull(),
  status: pendingProductStatusEnum("status").default("pending").notNull(),
  adminNotes: text("admin_notes"),
  globalProductId: uuid("global_product_id").references(() => globalProducts.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
