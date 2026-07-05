import { Hono } from "hono";
import { db } from "../db";
import { users, shops } from "../db/schema";
import { eq } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";

type Env = {
  Variables: {
    userId: string;
    adminUser: any;
  };
};

const app = new Hono<Env>();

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

app.use("*", authMiddleware);
app.use("*", adminCheck);

// GET /admin/users — List all users
app.get("/users", async (c) => {
  try {
    const list = await db.select().from(users);
    return c.json(list);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

// PUT /admin/users/:id/premium — Toggle premium subscription status
app.put("/users/:id/premium", async (c) => {
  const id = c.req.param("id") as string;
  const body = await c.req.json();

  try {
    const updated = await db
      .update(users)
      .set({
        isPremium: body.isPremium,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    if (updated.length === 0) {
      return c.json({ error: "User not found" }, 404);
    }
    return c.json(updated[0]);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

// PUT /admin/users/:id/ban — Toggle ban user account status
app.put("/users/:id/ban", async (c) => {
  const id = c.req.param("id") as string;
  const body = await c.req.json();

  try {
    const updated = await db
      .update(users)
      .set({
        isBanned: body.isBanned,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    if (updated.length === 0) {
      return c.json({ error: "User not found" }, 404);
    }
    return c.json(updated[0]);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

// GET /admin/shops — List all shops
app.get("/shops", async (c) => {
  try {
    const list = await db.select().from(shops);
    return c.json(list);
  } catch (err) {
    return c.json({ error: `${err}` }, 500);
  }
});

export default app;
