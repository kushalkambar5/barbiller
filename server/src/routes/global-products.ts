import { Hono } from "hono";
import { db } from "../db";
import { globalProducts, users } from "../db/schema";
import { eq, like, or } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";

type Env = {
  Variables: {
    userId: string;
    adminUser: any;
  };
};

const app = new Hono<Env>();

// GET /global-products/barcode/:code — Lookup barcode
app.get("/barcode/:code", authMiddleware, async (c) => {
  const code = c.req.param("code") as string;
  try {
    const list = await db
      .select()
      .from(globalProducts)
      .where(eq(globalProducts.barcode, code))
      .limit(1);

    if (list.length === 0) {
      return c.json({ error: "Product not found in global database" }, 404);
    }
    return c.json(list[0]);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

// GET /global-products/search — Search products
app.get("/search", authMiddleware, async (c) => {
  const query = c.req.query("q") || "";
  try {
    const list = await db
      .select()
      .from(globalProducts)
      .where(
        or(
          like(globalProducts.name, `%${query}%`),
          like(globalProducts.barcode, `%${query}%`)
        )
      )
      .limit(20);
    return c.json(list);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

// ADMIN ONLY MIDDLEWARE FOR MODIFYING GLOBAL DB
const adminCheck = async (c: any, next: any) => {
  const clerkId = c.get("userId") as string;
  const userList = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId))
    .limit(1);

  if (userList.length === 0 || userList[0].role !== "app_admin") {
    return c.json({ error: "Forbidden: App Admin access required" }, 403);
  }
  c.set("adminUser", userList[0]);
  await next();
};

// POST / — Add to global DB
app.post("/", authMiddleware, adminCheck, async (c) => {
  const body = await c.req.json();
  const admin = c.get("adminUser") as any;

  try {
    const inserted = await db
      .insert(globalProducts)
      .values({
        barcode: body.barcode,
        name: body.name,
        brand: body.brand,
        category: body.category,
        imageUrl: body.imageUrl,
        mrp: body.mrp,
        weight: body.weight,
        unit: body.unit || "piece",
        taxRate: body.taxRate,
        hsnCode: body.hsnCode,
        isVerified: true,
        submittedBy: admin.id,
      })
      .returning();

    return c.json(inserted[0], 201);
  } catch (err) {
    return c.json({ error: `Failed to insert global product: ${err}` }, 500);
  }
});

// PUT /:id — Update global DB
app.put("/:id", authMiddleware, adminCheck, async (c) => {
  const id = c.req.param("id") as string;
  const body = await c.req.json();

  try {
    const updated = await db
      .update(globalProducts)
      .set({
        name: body.name,
        brand: body.brand,
        category: body.category,
        imageUrl: body.imageUrl,
        mrp: body.mrp,
        weight: body.weight,
        unit: body.unit,
        taxRate: body.taxRate,
        hsnCode: body.hsnCode,
        isVerified: body.isVerified,
        updatedAt: new Date(),
      })
      .where(eq(globalProducts.id, id))
      .returning();

    if (updated.length === 0) {
      return c.json({ error: "Global product not found" }, 404);
    }
    return c.json(updated[0]);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

// DELETE /:id — Delete global product
app.delete("/:id", authMiddleware, adminCheck, async (c) => {
  const id = c.req.param("id") as string;
  try {
    await db.delete(globalProducts).where(eq(globalProducts.id, id));
    return c.json({ success: true });
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

export default app;
