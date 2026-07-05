import { Hono } from "hono";
import { db } from "../db";
import { shopProducts } from "../db/schema";
import { eq, and, gt } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";
import { rbacMiddleware } from "../middleware/rbac";

type Env = {
  Variables: {
    userId: string;
    sessionClaims: any;
    dbUser: any;
    memberRole: string;
  };
};

const app = new Hono<Env>();

// GET /shops/:shopId/products — List/Sync products
app.get(
  "/shops/:shopId/products",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "worker", "accountant"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const updatedAfterStr = c.req.query("updated_after");

    try {
      if (updatedAfterStr) {
        // Delta sync
        const updatedAfter = new Date(updatedAfterStr);
        const list = await db
          .select()
          .from(shopProducts)
          .where(
            and(
              eq(shopProducts.shopId, shopId),
              gt(shopProducts.updatedAt, updatedAfter)
            )
          );
        return c.json(list);
      } else {
        // Full list
        const list = await db
          .select()
          .from(shopProducts)
          .where(eq(shopProducts.shopId, shopId));
        return c.json(list);
      }
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

// POST /shops/:shopId/products — Add product
app.post(
  "/shops/:shopId/products",
  authMiddleware,
  rbacMiddleware(["owner", "manager"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const body = await c.req.json();

    try {
      const inserted = await db
        .insert(shopProducts)
        .values({
          shopId,
          globalProductId: body.globalProductId,
          barcode: body.barcode,
          name: body.name,
          sellingPrice: body.sellingPrice,
          purchasePrice: body.purchasePrice,
          taxRate: body.taxRate,
          stockQuantity: body.stockQuantity || 0,
          minStockAlert: body.minStockAlert,
          unit: body.unit || "piece",
          category: body.category,
          imageUrl: body.imageUrl,
        })
        .returning();

      return c.json(inserted[0], 201);
    } catch (err) {
      return c.json({ error: `Failed to add product: ${err}` }, 500);
    }
  }
);

// PUT /shops/:shopId/products/:id — Update product
app.put(
  "/shops/:shopId/products/:id",
  authMiddleware,
  rbacMiddleware(["owner", "manager"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const id = c.req.param("id") as string;
    const body = await c.req.json();

    try {
      const updated = await db
        .update(shopProducts)
        .set({
          name: body.name,
          sellingPrice: body.sellingPrice,
          purchasePrice: body.purchasePrice,
          taxRate: body.taxRate,
          stockQuantity: body.stockQuantity,
          minStockAlert: body.minStockAlert,
          unit: body.unit,
          category: body.category,
          imageUrl: body.imageUrl,
          isActive: body.isActive,
          updatedAt: new Date(),
        })
        .where(and(eq(shopProducts.id, id), eq(shopProducts.shopId, shopId)))
        .returning();

      if (updated.length === 0) {
        return c.json({ error: "Product not found" }, 404);
      }
      return c.json(updated[0]);
    } catch (err) {
      return c.json({ error: `Failed to update product: ${err}` }, 500);
    }
  }
);

// DELETE /shops/:shopId/products/:id — Delete product
app.delete(
  "/shops/:shopId/products/:id",
  authMiddleware,
  rbacMiddleware(["owner"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const id = c.req.param("id") as string;

    try {
      await db
        .delete(shopProducts)
        .where(and(eq(shopProducts.id, id), eq(shopProducts.shopId, shopId)));
      return c.json({ success: true });
    } catch (err) {
      return c.json({ error: `Failed to delete product: ${err}` }, 500);
    }
  }
);

// GET /shops/:shopId/products/barcode/:code — Barcode Lookup
app.get(
  "/shops/:shopId/products/barcode/:code",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "worker"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const code = c.req.param("code") as string;

    try {
      const list = await db
        .select()
        .from(shopProducts)
        .where(
          and(eq(shopProducts.shopId, shopId), eq(shopProducts.barcode, code))
        )
        .limit(1);

      if (list.length === 0) {
        return c.json({ error: "Product not found in this shop" }, 404);
      }
      return c.json(list[0]);
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

export default app;
