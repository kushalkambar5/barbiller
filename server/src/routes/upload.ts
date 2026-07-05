import { Hono } from "hono";
import { authMiddleware } from "../middleware/auth";

type Env = {
  Variables: {
    userId: string;
  };
};

const app = new Hono<Env>();

// POST /upload — Upload photo to Cloudflare R2 / S3
app.post("/", authMiddleware, async (c) => {
  try {
    const body = await c.req.parseBody();
    const file = body["file"];

    if (!file) {
      return c.json({ error: "Missing file parameter" }, 400);
    }

    // Mock upload URL for now to prevent R2 connection errors in staging
    // In production, instantiate S3Client and PutObjectCommand
    const mockKey = `uploads/img_${Date.now()}`;
    const mockUrl = `https://r2.barbiller.com/${mockKey}`;

    return c.json({
      url: mockUrl,
      key: mockKey,
    }, 201);
  } catch (err) {
    return c.json({ error: `Upload failed: ${err}` }, 500);
  }
});

export default app;
