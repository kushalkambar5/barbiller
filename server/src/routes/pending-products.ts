import { Hono } from "hono";
import { db } from "../db";
import { pendingProducts, globalProducts, users } from "../db/schema";
import { eq } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";

type Env = {
  Variables: {
    userId: string;
    adminUser: any;
  };
};

const app = new Hono<Env>();

// POST /pending-products — Submit new product for verification
app.post("/", authMiddleware, async (c) => {
  const clerkId = c.get("userId") as string;
  const body = await c.req.json();

  try {
    // 1. Find user in db
    const userList = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId))
      .limit(1);

    if (userList.length === 0) {
      return c.json({ error: "User profile not found" }, 404);
    }
    const user = userList[0];

    const inserted = await db
      .insert(pendingProducts)
      .values({
        barcode: body.barcode,
        name: body.name,
        price: body.price,
        photoUrl: body.photoUrl,
        submittedBy: user.id,
        shopId: body.shopId,
      })
      .returning();

    return c.json(inserted[0], 201);
  } catch (err) {
    return c.json({ error: `Submission failed: ${err}` }, 500);
  }
});

// ADMIN ONLY CHECK MIDDLEWARE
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

// GET /admin/pending-products — List all pending products
app.get("/admin/pending-products", authMiddleware, adminCheck, async (c) => {
  try {
    const list = await db
      .select()
      .from(pendingProducts)
      .where(eq(pendingProducts.status, "pending"));
    return c.json(list);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

// PUT /admin/pending-products/:id/approve — Approve product
app.put("/admin/pending-products/:id/approve", authMiddleware, adminCheck, async (c) => {
  const id = c.req.param("id") as string;
  const body = await c.req.json(); // Option to edit details before approving

  try {
    const result = await db.transaction(async (tx) => {
      // 1. Fetch pending product
      const pendingList = await tx
        .select()
        .from(pendingProducts)
        .where(eq(pendingProducts.id, id))
        .limit(1);

      if (pendingList.length === 0) {
        throw new Error("Pending product not found");
      }
      const pending = pendingList[0];

      // 2. Insert into global DB
      const insertedGlobal = await tx
        .insert(globalProducts)
        .values({
          barcode: pending.barcode,
          name: body.name || pending.name,
          brand: body.brand,
          category: body.category,
          imageUrl: pending.photoUrl,
          mrp: body.mrp || pending.price,
          unit: body.unit || "piece",
          taxRate: body.taxRate || "18.00",
          isVerified: true,
          submittedBy: pending.submittedBy,
        })
        .returning();

      const globalProduct = insertedGlobal[0];

      // 3. Mark as approved
      const updated = await tx
        .update(pendingProducts)
        .set({
          status: "approved",
          globalProductId: globalProduct.id,
          adminNotes: body.adminNotes,
          updatedAt: new Date(),
        })
        .where(eq(pendingProducts.id, id))
        .returning();

      return updated[0];
    });

    return c.json(result);
  } catch (err) {
    return c.json({ error: `Approval failed: ${err}` }, 500);
  }
});

// PUT /admin/pending-products/:id/reject — Reject product
app.put("/admin/pending-products/:id/reject", authMiddleware, adminCheck, async (c) => {
  const id = c.req.param("id") as string;
  const body = await c.req.json();

  try {
    const updated = await db
      .update(pendingProducts)
      .set({
        status: "rejected",
        adminNotes: body.adminNotes,
        updatedAt: new Date(),
      })
      .where(eq(pendingProducts.id, id))
      .returning();

    if (updated.length === 0) {
      return c.json({ error: "Pending product not found" }, 404);
    }
    return c.json(updated[0]);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

export default app;
