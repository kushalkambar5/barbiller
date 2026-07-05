import { Context, Next } from "hono";
import { db } from "../db";
import { shopMembers, users } from "../db/schema";
import { eq, and } from "drizzle-orm";

export const rbacMiddleware = (allowedRoles: string[]) => {
  return async (c: Context, next: Next) => {
    const clerkId = c.get("userId");
    const shopId = c.req.param("shopId");

    if (!clerkId) {
      return c.json({ error: "Unauthorized: Missing user info" }, 401);
    }

    try {
      // 1. Find user in db by clerkId
      const userList = await db
        .select()
        .from(users)
        .where(eq(users.clerkId, clerkId))
        .limit(1);

      if (userList.length === 0) {
        return c.json({ error: "User profile not found" }, 404);
      }

      const user = userList[0];
      
      // If user is Platform Admin, bypass role checks
      if (user.role === "app_admin") {
        c.set("dbUser", user);
        await next();
        return;
      }

      if (!shopId) {
        // If no shopId in route, just inject dbUser
        c.set("dbUser", user);
        await next();
        return;
      }

      // 2. Check shop member role
      const memberList = await db
        .select()
        .from(shopMembers)
        .where(
          and(
            eq(shopMembers.shopId, shopId),
            eq(shopMembers.userId, user.id),
            eq(shopMembers.isActive, true)
          )
        )
        .limit(1);

      if (memberList.length === 0) {
        return c.json(
          { error: "Forbidden: You are not a member of this shop" },
          403
        );
      }

      const memberRole = memberList[0].role;

      if (!allowedRoles.includes(memberRole)) {
        return c.json(
          { error: `Forbidden: Requires role(s): ${allowedRoles.join(", ")}` },
          403
        );
      }

      c.set("dbUser", user);
      c.set("memberRole", memberRole);

      await next();
    } catch (err) {
      return c.json({ error: `Internal Server Error: ${err}` }, 500);
    }
  };
};
