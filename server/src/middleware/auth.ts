import { Context, Next } from "hono";
import { verifyToken } from "@clerk/backend";

export const authMiddleware = async (c: Context, next: Next) => {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized: Missing authorization header" }, 401);
  }

  const token = authHeader.substring(7);

  try {
    // Verify token using Clerk standalone verifyToken helper
    const sessionClaims = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    });
    
    // Inject user info into context
    c.set("userId", sessionClaims.sub);
    c.set("sessionClaims", sessionClaims);

    await next();
  } catch (err) {
    return c.json({ error: `Unauthorized: Invalid token: ${err}` }, 401);
  }
};
