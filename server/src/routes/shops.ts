import { Hono } from "hono";
import { db } from "../db";
import { shops, shopMembers, users } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";
import { rbacMiddleware } from "../middleware/rbac";

type Env = {
  Variables: {
    userId: string;
    sessionClaims: any;
    dbUser: any;
  };
};

const app = new Hono<Env>();

// GET /user — Retrieve current user profile and their associated shops
app.get("/user", authMiddleware, async (c) => {
  const clerkId = c.get("userId") as string;

  try {
    // 1. Find user in db by clerkId
    const userList = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId))
      .limit(1);

    if (userList.length === 0) {
      // If user is not yet in our DB, we return an empty shops list and the clerk claims
      const email = (c.get("sessionClaims") as any)?.email || "unknown@barbiller.com";
      const name = (c.get("sessionClaims") as any)?.name || "New Owner";
      return c.json({
        user: { clerkId, email, name, role: "shop_owner", isPremium: false, isBanned: false },
        shops: [],
      });
    }

    const user = userList[0];

    // 2. Find all shops the user belongs to
    const memberShops = await db
      .select({
        id: shops.id,
        ownerId: shops.ownerId,
        name: shops.name,
        gstNumber: shops.gstNumber,
        addressLine1: shops.addressLine1,
        addressLine2: shops.addressLine2,
        city: shops.city,
        state: shops.state,
        pincode: shops.pincode,
        phone: shops.phone,
        email: shops.email,
        logoUrl: shops.logoUrl,
        currency: shops.currency,
        taxType: shops.taxType,
        defaultTaxRate: shops.defaultTaxRate,
        invoiceTemplate: shops.invoiceTemplate,
        invoicePrefix: shops.invoicePrefix,
        invoiceCounter: shops.invoiceCounter,
        footerText: shops.footerText,
        createdAt: shops.createdAt,
        updatedAt: shops.updatedAt,
        role: shopMembers.role,
      })
      .from(shopMembers)
      .innerJoin(shops, eq(shopMembers.shopId, shops.id))
      .where(and(eq(shopMembers.userId, user.id), eq(shopMembers.isActive, true)));

    return c.json({
      user,
      shops: memberShops,
    });
  } catch (err) {
    return c.json({ error: `Failed to retrieve user info: ${err}` }, 500);
  }
});

// POST / — Create shop during onboarding
app.post("/", authMiddleware, async (c) => {

  const clerkId = c.get("userId") as string;
  const body = await c.req.json();

  try {
    // 1. Get or create user in our db
    let userList = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId))
      .limit(1);

    let user;
    if (userList.length === 0) {
      const email = (c.get("sessionClaims") as any)?.email || "unknown@barbiller.com";
      const name = (c.get("sessionClaims") as any)?.name || "New Owner";

      const insertedUser = await db
        .insert(users)
        .values({
          clerkId,
          email,
          name,
          role: "shop_owner",
        })
        .returning();
      user = insertedUser[0];
    } else {
      user = userList[0];
    }

    // 2. Create the shop
    const insertedShop = await db
      .insert(shops)
      .values({
        ownerId: user.id,
        name: body.name,
        gstNumber: body.gstNumber,
        addressLine1: body.addressLine1,
        addressLine2: body.addressLine2,
        city: body.city,
        state: body.state,
        pincode: body.pincode,
        phone: body.phone,
        email: body.email,
        taxType: body.taxType || "gst_exclusive",
        defaultTaxRate: body.defaultTaxRate || "18.00",
        invoiceTemplate: body.invoiceTemplate || "normal",
      })
      .returning();

    const shop = insertedShop[0];

    // 3. Add user as owner member
    await db.insert(shopMembers).values({
      shopId: shop.id,
      userId: user.id,
      role: "owner",
    });

    return c.json(shop, 201);
  } catch (err) {
    return c.json({ error: `Failed to create shop: ${err}` }, 500);
  }
});

// GET /:shopId — Get shop profile
app.get("/:shopId", authMiddleware, rbacMiddleware(["owner", "manager", "worker", "accountant"]), async (c) => {
  const shopId = c.req.param("shopId") as string;
  try {
    const list = await db.select().from(shops).where(eq(shops.id, shopId)).limit(1);
    if (list.length === 0) {
      return c.json({ error: "Shop not found" }, 404);
    }
    return c.json(list[0]);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

// PUT /:shopId — Update shop profile
app.put("/:shopId", authMiddleware, rbacMiddleware(["owner"]), async (c) => {
  const shopId = c.req.param("shopId") as string;
  const body = await c.req.json();
  try {
    const updated = await db
      .update(shops)
      .set({
        name: body.name,
        gstNumber: body.gstNumber,
        addressLine1: body.addressLine1,
        addressLine2: body.addressLine2,
        city: body.city,
        state: body.state,
        pincode: body.pincode,
        phone: body.phone,
        email: body.email,
        logoUrl: body.logoUrl,
        taxType: body.taxType,
        defaultTaxRate: body.defaultTaxRate,
        invoiceTemplate: body.invoiceTemplate,
        invoicePrefix: body.invoicePrefix,
        invoiceCounter: body.invoiceCounter,
        footerText: body.footerText,
        updatedAt: new Date(),
      })
      .where(eq(shops.id, shopId))
      .returning();

    return c.json(updated[0]);
  } catch (err) {
    return c.json({ error: `Update failed: ${err}` }, 500);
  }
});

export default app;
