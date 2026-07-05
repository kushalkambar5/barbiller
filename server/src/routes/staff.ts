import { Hono } from "hono";
import { db } from "../db";
import { shopMembers, users } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";
import { rbacMiddleware } from "../middleware/rbac";

type Env = {
  Variables: {
    userId: string;
    dbUser: any;
    memberRole: string;
  };
};

const app = new Hono<Env>();

// GET /shops/:shopId/members — List all staff members
app.get(
  "/shops/:shopId/members",
  authMiddleware,
  rbacMiddleware(["owner", "manager"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    try {
      const list = await db
        .select({
          id: shopMembers.id,
          userId: shopMembers.userId,
          role: shopMembers.role,
          isActive: shopMembers.isActive,
          joinedAt: shopMembers.joinedAt,
          userName: users.name,
          userEmail: users.email,
        })
        .from(shopMembers)
        .innerJoin(users, eq(shopMembers.userId, users.id))
        .where(eq(shopMembers.shopId, shopId));

      return c.json(list);
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

// POST /shops/:shopId/members — Add new staff member
app.post(
  "/shops/:shopId/members",
  authMiddleware,
  rbacMiddleware(["owner"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const body = await c.req.json(); // email and role

    try {
      // 1. Find user in db by email
      const targetUser = await db
        .select()
        .from(users)
        .where(eq(users.email, body.email))
        .limit(1);

      if (targetUser.length === 0) {
        return c.json(
          { error: "User with this email has not registered on BarBiller yet" },
          404
        );
      }

      const user = targetUser[0];

      // 2. Check if already a member
      const existing = await db
        .select()
        .from(shopMembers)
        .where(
          and(eq(shopMembers.shopId, shopId), eq(shopMembers.userId, user.id))
        )
        .limit(1);

      if (existing.length > 0) {
        return c.json({ error: "User is already a member of this shop" }, 400);
      }

      // 3. Insert membership
      const inserted = await db
        .insert(shopMembers)
        .values({
          shopId,
          userId: user.id,
          role: body.role || "worker",
        })
        .returning();

      return c.json(inserted[0], 201);
    } catch (err) {
      return c.json({ error: `Failed to add staff member: ${err}` }, 500);
    }
  }
);

// PUT /shops/:shopId/members/:memberId — Update role/status
app.put(
  "/shops/:shopId/members/:memberId",
  authMiddleware,
  rbacMiddleware(["owner"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const memberId = c.req.param("memberId") as string;
    const body = await c.req.json();

    try {
      const updated = await db
        .update(shopMembers)
        .set({
          role: body.role,
          isActive: body.isActive,
        })
        .where(
          and(eq(shopMembers.id, memberId), eq(shopMembers.shopId, shopId))
        )
        .returning();

      if (updated.length === 0) {
        return c.json({ error: "Member not found" }, 404);
      }
      return c.json(updated[0]);
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

// DELETE /shops/:shopId/members/:memberId — Remove member
app.delete(
  "/shops/:shopId/members/:memberId",
  authMiddleware,
  rbacMiddleware(["owner"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const memberId = c.req.param("memberId") as string;

    try {
      await db
        .delete(shopMembers)
        .where(
          and(eq(shopMembers.id, memberId), eq(shopMembers.shopId, shopId))
        );
      return c.json({ success: true });
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

export default app;
