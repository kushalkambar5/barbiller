import { Hono } from "hono";
import { db } from "../db";
import { bills, billItems } from "../db/schema";
import { eq, and, sql } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";
import { rbacMiddleware } from "../middleware/rbac";

type Env = {
  Variables: {
    userId: string;
    dbUser: any;
  };
};

const app = new Hono<Env>();

// GET /shops/:shopId/analytics/revenue — Revenue metrics
app.get(
  "/shops/:shopId/analytics/revenue",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "accountant"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    try {
      // Aggregate revenue daily for the last 30 days
      const result = await db
        .select({
          date: sql`DATE(${bills.createdAt})`.mapWith(String),
          revenue: sql`SUM(${bills.totalAmount})`.mapWith(Number),
          tax: sql`SUM(${bills.taxAmount})`.mapWith(Number),
          count: sql`COUNT(${bills.id})`.mapWith(Number),
        })
        .from(bills)
        .where(eq(bills.shopId, shopId))
        .groupBy(sql`DATE(${bills.createdAt})`)
        .orderBy(sql`DATE(${bills.createdAt})`);

      return c.json(result);
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

// GET /shops/:shopId/analytics/top-products — Top Selling Products
app.get(
  "/shops/:shopId/analytics/top-products",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "accountant"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    try {
      const result = await db
        .select({
          productName: billItems.productName,
          barcode: billItems.barcode,
          totalQty: sql`SUM(${billItems.quantity})`.mapWith(Number),
          totalRevenue: sql`SUM(${billItems.total})`.mapWith(Number),
        })
        .from(billItems)
        .innerJoin(bills, eq(billItems.billId, bills.id))
        .where(eq(bills.shopId, shopId))
        .groupBy(billItems.productName, billItems.barcode)
        .orderBy(sql`SUM(${billItems.total}) DESC`)
        .limit(5);

      return c.json(result);
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

// GET /shops/:shopId/analytics/gst — GST reports
app.get(
  "/shops/:shopId/analytics/gst",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "accountant"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    try {
      // Group tax collected by rate slab (0%, 5%, 12%, 18%, 28%)
      const result = await db
        .select({
          taxRate: billItems.taxRate,
          taxableValue: sql`SUM(${billItems.unitPrice} * ${billItems.quantity})`.mapWith(Number),
          taxAmount: sql`SUM(${billItems.taxAmount})`.mapWith(Number),
        })
        .from(billItems)
        .innerJoin(bills, eq(billItems.billId, bills.id))
        .where(eq(bills.shopId, shopId))
        .groupBy(billItems.taxRate)
        .orderBy(billItems.taxRate);

      return c.json(result);
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

export default app;
